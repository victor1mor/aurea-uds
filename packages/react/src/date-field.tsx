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

function Segmento({parte, valor, locale, periodos, desativado, invalido, aoMudar, aoAndar, aoSair, rtl, primeiro}: {
  parte: Parte; valor: number | null | undefined; locale: string; periodos: [string, string]; desativado?: boolean;
  invalido?: boolean; aoMudar: (v: number | null, completa: boolean, sentido: number, digitando?: boolean) => void;
  aoAndar: (d: 1 | -1) => void; aoSair?: () => void;
  rtl: boolean; primeiro?: React.Ref<HTMLSpanElement>}) {
  const ref = React.useRef<HTMLSpanElement | null>(null);
  const texto = React.useRef<HTMLSpanElement | null>(null);
  const digitado = React.useRef("");
  const sentido = React.useRef(0);
  useRolar(texto, valor, sentido);
  const {tipo, min, max} = parte;
  const passo = (d: 1 | -1) => {
    digitado.current = "";
    const de = valor ?? (d > 0 ? max : min);
    // O ANO VAZIO parte do ano de hoje, como no campo de data do navegador (dando a volta, a seta dava 0001 ou 9999).
    const novo = valor == null && tipo === "year" ? Math.min(max, Math.max(min, new Date().getFullYear()))
      : de + d > max ? min : de + d < min ? max : de + d;
    sentido.current = d;
    aoMudar(novo, false, d);
  };
  const aoTeclar = (e: React.KeyboardEvent<HTMLSpanElement>) => {
    if (desativado) return;
    const frente = rtl ? "ArrowLeft" : "ArrowRight", tras = rtl ? "ArrowRight" : "ArrowLeft";
    if (e.key === "ArrowUp") { e.preventDefault(); passo(1); }
    else if (e.key === "ArrowDown") { e.preventDefault(); passo(-1); }
    else if (e.key === "Home") { e.preventDefault(); digitado.current = ""; aoMudar(min, false, 0); }
    else if (e.key === "End") { e.preventDefault(); digitado.current = ""; aoMudar(max, false, 0); }
    else if (e.key === frente) { e.preventDefault(); aoAndar(1); }
    else if (e.key === tras) { e.preventDefault(); aoAndar(-1); }
    else if (e.key === "Backspace" || e.key === "Delete") {
      e.preventDefault();
      const resto = digitado.current ? digitado.current.slice(0, -1) : "";
      digitado.current = resto;
      aoMudar(resto ? Number(resto) : null, false, 0, true);
      if (!resto && valor == null && e.key === "Backspace") aoAndar(-1);
    } else if (tipo === "dayPeriod" && /^[ap]$/i.test(e.key)) {
      e.preventDefault();
      const alvo = e.key.toLowerCase() === periodos[0].charAt(0).toLowerCase() ? 0 : 1;
      aoMudar(alvo, true, 0);
    } else if (tipo !== "dayPeriod" && /^\d$/.test(e.key)) {
      e.preventDefault();
      let s = digitado.current + e.key;
      if (Number(s) > max) s = e.key;
      digitado.current = s;
      const n = Number(s);
      const cheia = s.length >= String(max).length || n * 10 > max;
      if (cheia) digitado.current = "";
      // Enquanto digita, o zero de quem só começou (o "0" do "05") fica como texto; o valor entra quando dá número.
      aoMudar(n >= min || !cheia ? (n === 0 && min > 0 ? null : n) : min, cheia, 0, !cheia);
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
    aria-label={nome} aria-valuemin={min} aria-valuemax={max} aria-valuenow={valor ?? undefined}
    aria-valuetext={falado ?? ""} aria-disabled={desativado || undefined} aria-invalid={invalido || undefined}
    inputMode={tipo === "dayPeriod" ? undefined : "numeric"} onKeyDown={aoTeclar}
    onBlur={() => { digitado.current = ""; aoSair?.(); }}>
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
function CampoPorPartes({hora, hora12, valores, aoMudar, aoSairDoAno, campo, props}: {
  hora: boolean; hora12?: boolean; valores: Valores; aoMudar: (v: Valores, digitandoOAno: boolean) => void;
  aoSairDoAno?: () => void; campo: string; props: Comum}) {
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
      : <Segmento key={p.parte.tipo} parte={p.parte.tipo === "day" ? {...p.parte,
            // com o ano ainda em digitação, o dia escrito pode passar do fim do mês do ano da vez: o máximo o acompanha
            max: Math.max(diasNoMes(valores.year ?? null, valores.month ?? null), valores.year != null ? valores.day ?? 0 : 0)} : p.parte}
          valor={valores[p.parte.tipo]} locale={locale} periodos={periodos} desativado={disabled} invalido={invalido} rtl={rtl}
          aoSair={p.parte.tipo === "year" ? aoSairDoAno : undefined}
          aoMudar={(v, completa, _sentido, digitando) => {
            aoMudar({...valores, [p.parte.tipo]: v}, p.parte.tipo === "year" && !!digitando);
            if (completa) andar(segmentos()[partes.indexOf(p.parte)] ?? null, 1);
          }}
          aoAndar={d => andar(segmentos()[partes.indexOf(p.parte)] ?? null, d)} />)}
    {name && <input type="hidden" name={name} value={campo} />}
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
  const [interno, setInterno] = React.useState<Valores>(() => daData(props.defaultValue));
  const controlado = props.value !== undefined;
  const [partesDoControlado, setPartesDoControlado] = React.useState<Valores>(() => daData(props.value));
  const ultimo = React.useRef(props.value);
  if (controlado && props.value !== ultimo.current) {
    ultimo.current = props.value;
    const de = daData(props.value);
    // O app que devolve a data que acabou de receber, no meio da digitação do ano, não apaga o dia escrito; uma data
    // DIFERENTE da que está na tela manda em tudo.
    const tela = queExiste(partesDoControlado);
    const eco = !!props.value && tela.day === de.day && tela.month === de.month && tela.year === de.year;
    if (!eco && (props.value || Object.values(partesDoControlado).every(v => v != null))) setPartesDoControlado(de);
  }
  const valores = controlado ? partesDoControlado : interno;
  const guardar = controlado ? setPartesDoControlado : setInterno;
  const mudar = (v: Valores, digitandoOAno: boolean) => {
    const {day, month, year} = queExiste(v);
    const completa = day != null && month != null && year != null;
    // ENQUANTO SE DIGITA O ANO, o dia na tela fica o que a pessoa escreveu (no "2" de 2024 o ano vale 2, e o 29/02 descia
    // para 28 para sempre). O app e o formulário recebem sempre uma data que existe; o dia se acerta com os quatro
    // algarismos, ao sair do ano ou na primeira mudança que não seja digitar o ano.
    guardar(digitandoOAno ? v : queExiste(v));
    const antes = valores.day != null && valores.month != null && valores.year != null;
    if (completa) props.onChange?.(dataDe(year!, month!, day!));
    else if (antes) props.onChange?.(null);
  };
  // Pela função do estado: a saída do ano pode vir no mesmo toque de tecla que o completou (ano antes do mês), com os
  // valores deste desenho já velhos.
  const aoSairDoAno = () => guardar(queExiste);
  const {day, month, year} = queExiste(valores);
  const campo = day != null && month != null && year != null
    ? `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}` : "";
  return <CampoPorPartes hora={false} valores={valores} aoMudar={mudar} aoSairDoAno={aoSairDoAno} campo={campo} props={props} />;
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
  const [interno, setInterno] = React.useState<Valores>(() => daHora(props.defaultValue, em12));
  const controlado = props.value !== undefined;
  const [partesDoControlado, setPartesDoControlado] = React.useState<Valores>(() => daHora(props.value, em12));
  const ultimo = React.useRef(props.value);
  if (controlado && props.value !== ultimo.current) {
    ultimo.current = props.value;
    if (props.value || (partesDoControlado.hour != null && partesDoControlado.minute != null)) setPartesDoControlado(daHora(props.value, em12));
  }
  const valores = controlado ? partesDoControlado : interno;
  const texto = (v: Valores) => {
    if (v.hour == null || v.minute == null || (em12 && v.dayPeriod == null)) return null;
    const h = em12 ? (v.hour % 12) + (v.dayPeriod ? 12 : 0) : v.hour;
    return `${String(h).padStart(2, "0")}:${String(v.minute).padStart(2, "0")}`;
  };
  const mudar = (v: Valores) => {
    if (controlado) setPartesDoControlado(v); else setInterno(v);
    const agora = texto(v), antes = texto(valores);
    if (agora) props.onChange?.(agora);
    else if (antes) props.onChange?.(null);
  };
  return <CampoPorPartes hora hora12={props.hourCycle ? props.hourCycle === 12 : undefined} valores={valores} aoMudar={mudar}
    campo={texto(valores) ?? ""} props={{...props, locale}} />;
}

// Dentro de um `Field`, o rótulo, a dica, a frase de erro e o inválido chegam ao grupo das partes (`aria-labelledby`,
// `aria-describedby`, `aria-invalid`), como no `NumberField` e no `FileInput` — o grupo não é rotulável por `<label for>`.
controlesQueRecebemOErro.add(DateField);
controlesQueRecebemOErro.add(TimeField);
