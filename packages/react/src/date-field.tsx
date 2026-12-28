"use client";
// O CAMPO POR PARTES (o lote 139, 03/12/2026 — as peças aprovadas na D6, 19/10/2026): `DateField` (a data digitada em dia,
// mês e ano) e `TimeField` (a hora em hora e minuto, com o AM/PM quando a língua usa). Um motor só para os dois.
//
// O DESENHO é o do campo de data das referências (a maioria lida no código publicado delas): um grupo com a pele do campo
// (`.input`), e dentro dele cada parte é um `spinbutton` que recebe o foco — as setas sobem e descem (dando a volta), o
// número digitado entra e, quando a parte está cheia, o foco pula para a próxima; Backspace apaga; as setas de lado andam
// entre as partes (invertidas na escrita da direita para a esquerda); Home e End vão ao mínimo e ao máximo. O nome de cada
// parte vem da própria língua (`Intl.DisplayNames`), sem frase nova; a ordem das partes, também (`formatToParts`).
//
// O MOVIMENTO (ADR-0096): a parte que muda pelas setas ROLA — o número novo sobe de baixo quando aumenta e desce de cima
// quando diminui, com a mola firme. O que se digita não rola (a pessoa vê o que escreveu). Com menos movimento, troca.
import React from "react";
import {cx, controlesQueRecebemOErro} from "./internal.js";
import {peleDoEixo, type Responsive} from "./pure.js";
import {molaDoToken, podeAnimar} from "./vida-client.js";
import type {FieldSize} from "./markup.js";

type Tipo = "day" | "month" | "year" | "hour" | "minute" | "dayPeriod";
type Parte = {tipo: Tipo; min: number; max: number};
type Pedaco = {parte: Parte} | {literal: string};

/** As partes e os separadores, na ordem da língua. */
function pedacos(locale: string, hora: boolean, hora12: boolean | undefined): Pedaco[] {
  const opcoes: Intl.DateTimeFormatOptions = hora
    ? {hour: "2-digit", minute: "2-digit", ...(hora12 === undefined ? {} : {hour12: hora12})}
    : {day: "2-digit", month: "2-digit", year: "numeric"};
  const partes = new Intl.DateTimeFormat(locale, opcoes).formatToParts(new Date(2000, 0, 1, 13, 0));
  const doze = hora && partes.some(p => p.type === "dayPeriod");
  const lista: Pedaco[] = [];
  for (const p of partes) {
    const t = p.type as string;
    // O espaço do separador vira o comum: o Node (ICU 72+) escreve o espaço fino (U+202F) antes do AM/PM e o
    // Chromium escreve o comum — o texto da página montada no servidor não batia com o do navegador, e a prévia
    // não hidratava (React #418). Medido em 03/12/2026: Node 78.3 dá " ", o Chromium dá " ".
    if (t === "literal") { lista.push({literal: p.value.replace(/[   ]/g, " ")}); continue; }
    if (t === "day") lista.push({parte: {tipo: "day", min: 1, max: 31}});
    else if (t === "month") lista.push({parte: {tipo: "month", min: 1, max: 12}});
    else if (t === "year") lista.push({parte: {tipo: "year", min: 1, max: 9999}});
    else if (t === "hour") lista.push({parte: {tipo: "hour", min: doze ? 1 : 0, max: doze ? 12 : 23}});
    else if (t === "minute") lista.push({parte: {tipo: "minute", min: 0, max: 59}});
    else if (t === "dayPeriod") lista.push({parte: {tipo: "dayPeriod", min: 0, max: 1}});
  }
  return lista;
}
const diasNoMes = (ano: number | null, mes: number | null) => mes == null ? 31 : new Date(ano ?? 2000, mes, 0).getDate();
/** A data das três partes. O `new Date(ano, …)` soma 1900 a todo ano de 0 a 99 — "26" virava 1926 —; o `setFullYear` não. */
const dataDe = (ano: number, mes: number, dia: number) => {
  const d = new Date(ano, mes - 1, dia);
  d.setFullYear(ano, mes - 1, dia);
  return d;
};
type Valores = Partial<Record<Tipo, number | null>>;
/** A data que EXISTE: o dia que passa do fim do mês (31/02, ou 29/02 fora do ano bissexto) desce ao último dia dele. */
const queExiste = (v: Valores): Valores => v.day != null && v.month != null && v.year != null && v.day > diasNoMes(v.year, v.month)
  ? {...v, day: diasNoMes(v.year, v.month)} : v;
/** A data como texto, para comparar pelo que ela É (o app pode mandar um objeto novo a cada desenho). */
const chaveDe = (v: Valores) => `${v.year}-${v.month}-${v.day}`;
const nomeDaParte = (locale: string, tipo: Tipo) => {
  try { return new Intl.DisplayNames(locale, {type: "dateTimeField"}).of(tipo === "dayPeriod" ? "dayPeriod" : tipo) ?? tipo; }
  catch { return tipo; }
};
const comZeros = (n: number, tipo: Tipo) => tipo === "year" ? String(n).padStart(4, "0") : String(n).padStart(2, "0");
const vazioDe = (tipo: Tipo) => tipo === "year" ? "––––" : "––";

/** A parte que ROLA quando a seta a muda: o número novo entra do lado do sentido, com a mola firme. */
function useRolar(ref: React.RefObject<HTMLElement | null>, chave: unknown, sentido: React.RefObject<number>) {
  const primeira = React.useRef(true);
  React.useLayoutEffect(() => {
    if (primeira.current) { primeira.current = false; return; }
    const el = ref.current, dir = sentido.current; sentido.current = 0;
    if (!dir || !podeAnimar(el)) return;
    const t = molaDoToken(el, "firm"); if (!t) return;
    el.animate([{translate: `0 ${dir * 0.6}lh`, opacity: 0}, {translate: "0 0", opacity: 1}], t);
  }, [chave]);
}

/** Os algarismos que se estão digitando. Eles RECOMEÇAM quando o app troca o valor por conta própria; a resposta dele a
 *  uma tecla (no mesmo desenho) e um valor que o campo já mandou (o app que responde com atraso) não são isso. */
function useDigitacao(doApp: string | null | undefined) {
  const algarismos = React.useRef("");
  const respondendo = React.useRef(false);
  const mandados = React.useRef(new Set<string>());
  React.useLayoutEffect(() => {
    if (!respondendo.current && !(doApp && mandados.current.has(doApp))) algarismos.current = "";
  }, [doApp]);
  React.useLayoutEffect(() => { respondendo.current = false; });
  return {algarismos,
    mandar: (valor: string | null) => { respondendo.current = true; if (valor) mandados.current.add(valor); },
    esquecer: () => mandados.current.clear()};
}

function Segmento({parte, limite = parte.max, valor, locale, periodos, desativado, invalido, algarismos, aoMudar, aoAndar, rtl, primeiro}: {
  parte: Parte; limite?: number; valor: number | null | undefined; locale: string; periodos: [string, string]; desativado?: boolean;
  invalido?: boolean; algarismos: React.RefObject<string>;
  aoMudar: (v: number | null, completa: boolean, sentido: number, digitando?: boolean) => void;
  aoAndar: (d: 1 | -1) => void; rtl: boolean; primeiro?: React.Ref<HTMLSpanElement>}) {
  const ref = React.useRef<HTMLSpanElement | null>(null);
  const texto = React.useRef<HTMLSpanElement | null>(null);
  const sentido = React.useRef(0);
  useRolar(texto, valor, sentido);
  const {tipo, min, max} = parte;
  // `limite` é o máximo que EXISTE (o do mês, no dia): vale para as setas, o End e o leitor de tela. O `max` é o que se
  // DIGITA — o dia aceita até 31 em qualquer mês, porque o mês e o ano da tela podem ainda ser os de antes.
  const passo = (d: 1 | -1) => {
    algarismos.current = "";
    const de = valor ?? (d > 0 ? limite : min);
    // O ANO VAZIO parte do ano de hoje, como no campo de data do navegador (dando a volta, a seta dava 0001 ou 9999).
    const novo = valor == null && tipo === "year" ? Math.min(max, Math.max(min, new Date().getFullYear()))
      : de + d > limite ? min : de + d < min ? limite : de + d;
    sentido.current = d;
    aoMudar(novo, false, d);
  };
  const aoTeclar = (e: React.KeyboardEvent<HTMLSpanElement>) => {
    if (desativado) return;
    const frente = rtl ? "ArrowLeft" : "ArrowRight", tras = rtl ? "ArrowRight" : "ArrowLeft";
    if (e.key === "ArrowUp") { e.preventDefault(); passo(1); }
    else if (e.key === "ArrowDown") { e.preventDefault(); passo(-1); }
    else if (e.key === "Home") { e.preventDefault(); algarismos.current = ""; aoMudar(min, false, 0); }
    else if (e.key === "End") { e.preventDefault(); algarismos.current = ""; aoMudar(limite, false, 0); }
    else if (e.key === frente) { e.preventDefault(); aoAndar(1); }
    else if (e.key === tras) { e.preventDefault(); aoAndar(-1); }
    else if (e.key === "Backspace" || e.key === "Delete") {
      e.preventDefault();
      const resto = algarismos.current.slice(0, -1);
      algarismos.current = resto;
      // O zero que sobra é vazio, como ao digitar: não há dia 0, mês 0 nem ano 0.
      aoMudar(resto && (Number(resto) >= min) ? Number(resto) : null, false, 0, true);
      if (!resto && valor == null && e.key === "Backspace") aoAndar(-1);
    } else if (tipo === "dayPeriod" && /^[ap]$/i.test(e.key)) {
      e.preventDefault();
      const alvo = e.key.toLowerCase() === periodos[0].charAt(0).toLowerCase() ? 0 : 1;
      aoMudar(alvo, true, 0);
    } else if (tipo !== "dayPeriod" && /^\d$/.test(e.key)) {
      e.preventDefault();
      let s = algarismos.current + e.key;
      if (Number(s) > max) s = e.key;
      algarismos.current = s;
      const n = Number(s);
      const cheia = s.length >= String(max).length || n * 10 > max;
      if (cheia) algarismos.current = "";
      // Enquanto digita, o zero de quem só começou (o "0" do "05") fica como texto; o valor entra quando dá número.
      aoMudar(n >= min || !cheia ? (n === 0 && min > 0 ? null : n) : min, cheia, 0, true);
    }
  };
  const nome = nomeDaParte(locale, tipo);
  const mostra = valor == null ? vazioDe(tipo) : tipo === "dayPeriod" ? periodos[valor] : comZeros(valor, tipo);
  const falado = valor == null ? undefined : tipo === "dayPeriod" ? periodos[valor] : String(valor);
  const juntar = (el: HTMLSpanElement | null) => {
    ref.current = el;
    if (typeof primeiro === "function") primeiro(el); else if (primeiro) (primeiro as React.RefObject<HTMLSpanElement | null>).current = el;
  };
  return <span ref={juntar} role="spinbutton" tabIndex={desativado ? -1 : 0} className={cx("date-field-segment", tipo === "year" && "date-field-segment-year")}
    data-type={tipo} data-placeholder={valor == null ? "" : undefined}
    aria-label={nome} aria-valuemin={min} aria-valuemax={limite} aria-valuenow={valor ?? undefined}
    aria-valuetext={falado ?? ""} aria-disabled={desativado || undefined} aria-invalid={invalido || undefined}
    inputMode={tipo === "dayPeriod" ? undefined : "numeric"} onKeyDown={aoTeclar}
    onBlur={() => { algarismos.current = ""; }}>
    <span ref={texto} className="date-field-value">{mostra}</span>
  </span>;
}

interface Comum {
  /** A língua: a ordem das partes, os separadores e o nome de cada parte. Padrão: inglês (`en-US`), como o `DatePicker`. */
  locale?: string;
  disabled?: boolean;
  size?: Responsive<FieldSize>;
  /** Vai no formulário: a data como `aaaa-mm-dd`; a hora como `hh:mm` (o mesmo do `Input type="time"`). Vazio enquanto falta parte. */
  name?: string;
  id?: string;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  /** O inválido: o campo fica vermelho como os outros (ADR-0094). Dentro de um `Field` com `error`, chega sozinho. */
  "aria-invalid"?: boolean | "true" | "false";
}

/** O motor: as partes, o foco entre elas e o valor montado quando todas estão preenchidas. */
function CampoPorPartes({hora, hora12, valores, algarismos, aoMudar, aoSairDoCampo, campo, props}: {
  hora: boolean; hora12?: boolean; valores: Valores; algarismos: React.RefObject<string>;
  aoMudar: (v: Valores, digitando: boolean) => void; aoSairDoCampo: () => void; campo: string; props: Comum}) {
  const {locale = "en-US", disabled, size, name, id, className} = props;
  const lista = React.useMemo(() => pedacos(locale, hora, hora12), [locale, hora, hora12]);
  const periodos = React.useMemo((): [string, string] => {
    const p = (h: number) => new Intl.DateTimeFormat(locale, {hour: "numeric", hour12: true}).formatToParts(new Date(2000, 0, 1, h)).find(x => x.type === "dayPeriod")?.value ?? (h < 12 ? "AM" : "PM");
    return [p(9), p(21)];
  }, [locale]);
  const raiz = React.useRef<HTMLDivElement>(null);
  const [rtl, setRtl] = React.useState(false);
  React.useLayoutEffect(() => { if (raiz.current) setRtl(getComputedStyle(raiz.current).direction === "rtl"); }, []);
  const invalido = props["aria-invalid"] === true || props["aria-invalid"] === "true";
  const segmentos = () => [...(raiz.current?.querySelectorAll<HTMLElement>(".date-field-segment") ?? [])];
  const andar = (de: HTMLElement | null, d: 1 | -1) => {
    const todos = segmentos(), i = de ? todos.indexOf(de) : -1;
    todos[Math.min(todos.length - 1, Math.max(0, i + d))]?.focus();
  };
  const partes = lista.filter((p): p is {parte: Parte} => "parte" in p).map(p => p.parte);
  return <div ref={raiz} role="group" id={id} aria-label={props["aria-label"]} aria-labelledby={props["aria-labelledby"]}
    aria-describedby={props["aria-describedby"]} aria-disabled={disabled || undefined} aria-invalid={invalido || undefined}
    data-disabled={disabled ? "" : undefined}
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) aoSairDoCampo(); }}
    className={cx("input", "date-field", peleDoEixo("input", size), className)}
    onMouseDown={e => {
      // Clicar no campo fora das partes leva o foco à primeira vazia (ou à primeira), como nas referências.
      if (disabled || (e.target as HTMLElement).closest(".date-field-segment")) return;
      e.preventDefault();
      const todos = segmentos();
      (todos.find(s => s.hasAttribute("data-placeholder")) ?? todos[0])?.focus();
    }}>
    {lista.map((p, i) => "literal" in p
      ? <span key={i} className="date-field-literal" aria-hidden="true">{p.literal}</span>
      : <Segmento key={p.parte.tipo} parte={p.parte} algarismos={algarismos}
          limite={p.parte.tipo === "day" ? diasNoMes(valores.year ?? null, valores.month ?? null) : undefined}
          valor={valores[p.parte.tipo]} locale={locale} periodos={periodos} desativado={disabled} invalido={invalido} rtl={rtl}
          aoMudar={(v, completa, _sentido, digitando) => {
            // O ano com os quatro algarismos fecha a digitação: aí o dia se acerta na tela.
            aoMudar({...valores, [p.parte.tipo]: v}, !!digitando && !(p.parte.tipo === "year" && completa));
            if (completa) andar(segmentos()[partes.indexOf(p.parte)] ?? null, 1);
          }}
          aoAndar={d => andar(segmentos()[partes.indexOf(p.parte)] ?? null, d)} />)}
    {/* desligado, o campo não vai no envio do formulário, como o `<input disabled>` */}
    {name && <input type="hidden" name={name} value={campo} disabled={disabled} />}
  </div>;
}

// ── DateField ──────────────────────────────────────────────────────────────────────────────────────────────────────────
export interface DateFieldProps extends Comum {
  /** A data. Controlado: quem guarda é a tela. `null` = vazio. */
  value?: Date | null;
  defaultValue?: Date | null;
  /** Chamado com a data quando as três partes estão preenchidas, e com `null` quando alguma é apagada. */
  onChange?: (date: Date | null) => void;
}
const daData = (d: Date | null | undefined): Valores => d ? {day: d.getDate(), month: d.getMonth() + 1, year: d.getFullYear()} : {};
/**
 * A data digitada por partes — dia, mês e ano, na ordem da língua. As setas sobem e descem a parte (e ela rola), os números
 * entram e o foco pula para a próxima parte quando a de agora está cheia. É a peça para quem SABE a data (nascimento,
 * vencimento); para escolher num calendário, o `DatePicker`.
 */
export function DateField(props: DateFieldProps) {
  const doApp = props.value === undefined ? undefined : props.value === null ? null : chaveDe(daData(props.value));
  // UMA memória só, controlado ou não: o que está na tela.
  const [valores, setValores] = React.useState<Valores>(() => daData(props.value !== undefined ? props.value : props.defaultValue));
  // O valor anterior do app mora em ESTADO: um desenho que o React joga fora (Suspense, `startTransition`) não o anota.
  const [anterior, setAnterior] = React.useState(doApp);
  if (doApp !== anterior) {
    setAnterior(doApp);
    // O app que devolve a data que acabou de receber não apaga o que está escrito (o 31/04 que ainda se digita); uma data
    // DIFERENTE da que está na tela manda em tudo, e o `null` limpa a data que estava completa. `undefined` DEPOIS de uma
    // data é o app limpando, como o `null`; sem nunca ter mandado data, a peça guarda a dela.
    const eco = !!props.value && chaveDe(queExiste(valores)) === doApp;
    const manda = doApp !== undefined || !!anterior;
    if (manda && !eco && (props.value || Object.values(valores).every(v => v != null))) setValores(daData(props.value));
  }
  const {algarismos, mandar, esquecer} = useDigitacao(doApp);
  const mudar = (v: Valores, digitando: boolean) => {
    const existe = queExiste(v);
    const {day, month, year} = existe;
    const completa = day != null && month != null && year != null;
    // ENQUANTO SE DIGITA, a tela guarda o que a pessoa escreveu: o mês e o ano que estão nela podem ser os de antes (o
    // "31" por cima de 15/04 descia para 30, e o "29/02/2024" por cima de 2026 para 28). O app e o formulário recebem
    // sempre uma data que existe; o dia se acerta com o ano inteiro, ao sair do campo ou na primeira seta.
    setValores(digitando ? v : existe);
    const antes = valores.day != null && valores.month != null && valores.year != null;
    if (completa) { mandar(chaveDe(existe)); props.onChange?.(dataDe(year!, month!, day!)); }
    else if (antes) { mandar(null); props.onChange?.(null); }
  };
  const sair = () => { setValores(queExiste); esquecer(); };
  const {day, month, year} = queExiste(valores);
  const campo = day != null && month != null && year != null
    ? `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}` : "";
  return <CampoPorPartes hora={false} valores={valores} algarismos={algarismos} aoMudar={mudar} aoSairDoCampo={sair} campo={campo} props={props} />;
}

// ── TimeField ──────────────────────────────────────────────────────────────────────────────────────────────────────────
export interface TimeFieldProps extends Comum {
  /** A hora como `hh:mm` (24 horas), o mesmo valor do `Input type="time"`. Controlado. `null` = vazio. */
  value?: string | null;
  defaultValue?: string | null;
  /** Chamado com `hh:mm` quando a hora e o minuto estão preenchidos, e com `null` quando algum é apagado. */
  onChange?: (time: string | null) => void;
  /** Força o relógio de 12 horas (com AM/PM) ou o de 24. Padrão: o da língua. */
  hourCycle?: 12 | 24;
}
function daHora(h: string | null | undefined, doze: boolean): Valores {
  const m = h ? /^(\d{1,2}):(\d{2})/.exec(h) : null;
  if (!m) return doze ? {dayPeriod: null} : {};
  const hh = Number(m[1]), mm = Number(m[2]);
  return doze ? {hour: hh % 12 || 12, minute: mm, dayPeriod: hh >= 12 ? 1 : 0} : {hour: hh, minute: mm};
}
const doze = (locale: string, ciclo?: 12 | 24) => ciclo ? ciclo === 12
  : new Intl.DateTimeFormat(locale, {hour: "numeric"}).formatToParts(new Date(2000, 0, 1, 13)).some(p => p.type === "dayPeriod");
/**
 * A hora digitada por partes — hora e minuto (e o AM/PM quando a língua usa). As setas sobem e descem a parte: a hora
 * depois SOBE de baixo, a de antes DESCE de cima. Para escolher a hora num relógio do sistema, o `Input type="time"`.
 */
export function TimeField(props: TimeFieldProps) {
  const locale = props.locale ?? "en-US";
  const em12 = doze(locale, props.hourCycle);
  // Uma memória só e o valor anterior em estado, como no `DateField`.
  const [valores, setValores] = React.useState<Valores>(() => daHora(props.value !== undefined ? props.value : props.defaultValue, em12));
  const [anterior, setAnterior] = React.useState(props.value);
  if (props.value !== anterior) {
    setAnterior(props.value);
    // O `DatePicker mode="time"` manda `limparSempre` (de dentro, fora do tipo): lá a hora apagada não chega ao app, e
    // todo `null` dele é um "limpar" — também o da hora que ficou pela metade. `undefined` DEPOIS de uma hora limpa como
    // o `null`.
    const {limparSempre} = props as {limparSempre?: boolean};
    const manda = props.value !== undefined || !!anterior;
    if (manda && (props.value || limparSempre || (valores.hour != null && valores.minute != null))) setValores(daHora(props.value, em12));
  }
  const {algarismos, mandar, esquecer} = useDigitacao(props.value);
  const texto = (v: Valores) => {
    if (v.hour == null || v.minute == null || (em12 && v.dayPeriod == null)) return null;
    const h = em12 ? (v.hour % 12) + (v.dayPeriod ? 12 : 0) : v.hour;
    return `${String(h).padStart(2, "0")}:${String(v.minute).padStart(2, "0")}`;
  };
  const mudar = (v: Valores) => {
    setValores(v);
    const agora = texto(v), antes = texto(valores);
    if (agora) { mandar(agora); props.onChange?.(agora); }
    else if (antes) { mandar(null); props.onChange?.(null); }
  };
  return <CampoPorPartes hora hora12={props.hourCycle ? props.hourCycle === 12 : undefined} valores={valores} algarismos={algarismos}
    aoMudar={mudar} aoSairDoCampo={esquecer} campo={texto(valores) ?? ""} props={{...props, locale}} />;
}

// Dentro de um `Field`, o rótulo, a dica, a frase de erro e o inválido chegam ao grupo das partes (`aria-labelledby`,
// `aria-describedby`, `aria-invalid`), como no `NumberField` e no `FileInput` — o grupo não é rotulável por `<label for>`.
controlesQueRecebemOErro.add(DateField);
controlesQueRecebemOErro.add(TimeField);
