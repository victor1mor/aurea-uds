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
import {juntarToque, peleDoEixo, type Responsive} from "./pure.js";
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

/** QUEM MANDA NA TELA: a pessoa enquanto digita, o app quando troca o valor por conta própria. O campo anota tudo o que mandou
 *  desde que o foco entrou (`mandados`, com o `null` também) e quantos o app já devolveu (`voltaram`). Quando o valor do app muda:
 *  1. é um dos que ainda não voltaram → é a resposta, na hora ou atrasada: a tela e os algarismos ficam como estão;
 *  2. falta uma resposta e veio OUTRA coisa, ou ela veio no rastro da tecla ou da resposta (o app que acerta num efeito) → o app
 *     recusou ou acertou: digitando, a tela fica como a pessoa escreveu e se acerta com o app ao sair do campo (o formulário
 *     leva desde já o do app, até ele devolver o que se escreveu); com seta, Home ou End, a data aparece na hora. Se o valor
 *     do app é o MESMO de antes (só o objeto é novo: o app que redesenha ao marcar "salvando"), a resposta ainda pode vir;
 *  3. não falta nada, e ele volta de novo um que já tinha voltado → é a segunda resposta (o app que grava na hora e confirma com
 *     o servidor): a tela fica, e se acerta ao sair se ele parar aí;
 *  4. a mesma data num objeto novo → com o foco dentro, nada; com o foco fora, vale a do app;
 *  5. o resto → o app trocou por conta própria: a tela é a dele, e os algarismos recomeçam.
 *  Quando o valor do app vai para a tela, o assunto acabou: o campo esquece o que mandou (senão a resposta atrasada, depois de
 *  o valor velho ter aparecido, parece a segunda resposta e não aparece).
 *  Tudo em ESTADO: um desenho que o React joga fora (Suspense, `startTransition`) não deixa rastro. */
type Memoria = {tela: Valores; objeto: unknown; chave: string | null | undefined; mandados: (string | null)[]; voltaram: number;
  rastro: number; digitando: boolean; difere: boolean; emUso: boolean; trocas: number};
/** Quanto dura o rastro de uma tecla ou de uma resposta, em ms: o tempo de o efeito do app rodar. */
const RASTRO = 50;
function useMemoria({objeto, chave: bruta, daProp, comeco, texto}: {objeto: unknown; chave: string | null | undefined;
  daProp: () => Valores; comeco: () => Valores; texto: (v: Valores) => string | null}) {
  const [m, setM] = React.useState<Memoria>(() => ({tela: comeco(), objeto, chave: bruta, mandados: [], voltaram: 0, rastro: 0,
    digitando: false, difere: false, emUso: false, trocas: 0}));
  const algarismos = React.useRef("");
  // `undefined` DEPOIS de um valor é o app limpando, como o `null`; sem nunca ter mandado valor, a peça guarda o dela.
  const chave = bruta === undefined && m.chave !== undefined ? null : bruta;
  if (objeto !== m.objeto) {
    const veio = chave ?? null, i = m.mandados.indexOf(veio, m.voltaram), falta = m.voltaram < m.mandados.length;
    const doApp: Memoria = {...m, objeto, chave, tela: daProp(), mandados: [], voltaram: 0, difere: false};
    setM(i >= 0 ? {...m, objeto, chave, voltaram: i + 1, rastro: m.rastro + 1, difere: false}
      : falta ? (chave && !m.digitando ? doApp
        : {...m, objeto, chave, voltaram: chave === m.chave ? m.voltaram : m.mandados.length, difere: true})
      : m.mandados.includes(veio) ? {...m, objeto, chave, difere: veio !== texto(m.tela)}
      : m.rastro ? (chave && !m.digitando ? doApp : {...m, objeto, chave, difere: true})
      : chave && chave === m.chave && m.emUso ? {...m, objeto}
      : {...doApp, trocas: m.trocas + 1});
  }
  React.useLayoutEffect(() => { algarismos.current = ""; }, [m.trocas]);
  React.useEffect(() => {
    if (!m.rastro) return;
    const fim = setTimeout(() => setM(x => ({...x, rastro: 0})), RASTRO);
    return () => clearTimeout(fim);
  }, [m.rastro]);
  return {tela: m.tela, algarismos,
    campo: (m.difere ? m.chave : texto(m.tela)) ?? "",
    /** A tecla: o que fica na tela e o que se manda ao app (`undefined`: nada). O `difere` não muda aqui: o app que recusa
     *  de novo devolve o mesmo valor, sem desenho nenhum, e o formulário continua levando o dele. */
    escrever: (tela: Valores, digitando: boolean, mandou: string | null | undefined) => setM(x =>
      ({...x, tela, digitando, rastro: x.rastro + 1, mandados: mandou === undefined ? x.mandados : [...x.mandados, mandou]})),
    entrar: () => setM(x => x.emUso ? x : {...x, emUso: true}),
    /** Refaz as partes que estão na tela, sem tecla nem valor novo (o relógio que troca). */
    refazer: (f: (v: Valores) => Valores) => setM(x => ({...x, tela: f(x.tela)})),
    sair: () => setM(x => ({...x, emUso: false, mandados: [], voltaram: 0, rastro: 0, difere: false,
      tela: x.difere && (x.chave || texto(x.tela)) ? daProp() : queExiste(x.tela)}))};
}

/** A tecla do AM/PM: a primeira letra do nome na língua, quando as duas diferem (em albanês a manhã é `p.d.`). No resto, A é a
 *  manhã e P a tarde: em coreano, japonês e chinês o nome não começa por elas. */
function periodoDaTecla(tecla: string, [manha, tarde]: [string, string]): number | undefined {
  const k = tecla.toLowerCase(), m = manha.charAt(0).toLowerCase(), t = tarde.charAt(0).toLowerCase();
  if (m !== t && (k === m || k === t)) return k === m ? 0 : 1;
  return k === "a" ? 0 : k === "p" ? 1 : undefined;
}

// ── O TECLADO DA TELA ────────────────────────────────────────────────────────────────────────────────────────────────
// Cada parte é `contentEditable` (é o que faz o teclado do celular abrir), no jeito da biblioteca de acessibilidade do
// mercado: a tecla física continua no `onKeyDown`, que a cancela; o que não veio por ela chega pelo `beforeinput`, e o HTML
// que o React desenhou nunca muda.

/** Onde a parte está. No servidor e na hidratação ela não é editável: o que se escrevesse antes de o React ligar os avisos
 *  entraria no HTML dela. No iPhone e no iPad o VoiceOver não alcança o `spinbutton`: lá ela é um campo de texto. */
type Onde = "servidor" | "ios" | "outro";
const nadaAvisa = () => () => {};
const ondeEstou = (): Onde => /^(iPhone|iPad|iPod)/.test(navigator.platform)
  || (/^Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1) ? "ios" : "outro";
const noServidor = (): Onde => "servidor";

/** O cursor RECOLHIDO no fim da parte: sem ele o navegador não entrega o texto nem o apagar, e sobre texto selecionado o
 *  Android abre composição. Ao entrar, sempre; depois, só se a seleção está dentro da parte e saiu do lugar. A seleção é a
 *  da raiz da parte (um shadow root) ou a da janela dela (um `iframe`). */
function recolher(el: HTMLElement, sempre: boolean) {
  const raiz = el.getRootNode() as Node & {getSelection?: () => Selection | null};
  const s = raiz.getSelection?.() ?? el.ownerDocument.getSelection();
  if (!s || (!sempre && (!el.contains(s.anchorNode)
    || (s.isCollapsed && s.anchorNode === el && s.anchorOffset === el.childNodes.length)))) return;
  s.collapse(el, el.childNodes.length);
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
  // O TEXTO que chega à parte, venha de onde vier. Os algarismos entram um a um até a parte encher, e o que sobra não vaza
  // para a vizinha; o AM/PM aceita o nome inteiro ou a letra.
  const escrever = (entrada: string) => {
    if (tipo === "dayPeriod") {
      const nomeado = periodos.findIndex(p => p.toLowerCase() === entrada.toLowerCase());
      const periodo = nomeado >= 0 ? nomeado : periodoDaTecla(entrada, periodos);
      if (periodo !== undefined) aoMudar(periodo, true, 0);
      return;
    }
    if (!/^\d+$/.test(entrada)) return;
    let s = algarismos.current, n = 0, cheia = false;
    for (const d of entrada) {
      s += d;
      if (Number(s) > max) s = d;
      n = Number(s);
      cheia = s.length >= String(max).length || n * 10 > max;
      if (cheia) break;
    }
    algarismos.current = cheia ? "" : s;
    // Enquanto digita, o zero de quem só começou (o "0" do "05") fica como texto; o valor entra quando dá número.
    aoMudar(n >= min || !cheia ? (n === 0 && min > 0 ? null : n) : min, cheia, 0, true);
  };
  const apagar = (paraTras: boolean) => {
    const resto = algarismos.current.slice(0, -1);
    algarismos.current = resto;
    // O zero que sobra é vazio, como ao digitar: não há dia 0, mês 0 nem ano 0.
    aoMudar(resto && (Number(resto) >= min) ? Number(resto) : null, false, 0, true);
    if (!resto && valor == null && paraTras) aoAndar(-1);
  };
  const aoTeclar = (e: React.KeyboardEvent<HTMLSpanElement>) => {
    if (desativado) return;
    // Com Ctrl, Cmd ou Alt é atalho, não digitação (o AltGr escreve).
    const atalho = (e.ctrlKey || e.metaKey || e.altKey) && !e.getModifierState("AltGraph");
    const frente = rtl ? "ArrowLeft" : "ArrowRight", tras = rtl ? "ArrowRight" : "ArrowLeft";
    if (e.key === "ArrowUp") { e.preventDefault(); passo(1); }
    else if (e.key === "ArrowDown") { e.preventDefault(); passo(-1); }
    else if (e.key === "Home") { e.preventDefault(); algarismos.current = ""; aoMudar(min, false, 0); }
    else if (e.key === "End") { e.preventDefault(); algarismos.current = ""; aoMudar(limite, false, 0); }
    else if (e.key === frente) { e.preventDefault(); aoAndar(1); }
    else if (e.key === tras) { e.preventDefault(); aoAndar(-1); }
    else if (e.key === "Backspace" || e.key === "Delete") { e.preventDefault(); apagar(e.key === "Backspace"); }
    else if (!atalho && (tipo === "dayPeriod" ? periodoDaTecla(e.key, periodos) !== undefined : /^\d$/.test(e.key))) {
      e.preventDefault();
      escrever(e.key);
    }
  };
  const nome = nomeDaParte(locale, tipo);
  const mostra = valor == null ? vazioDe(tipo) : tipo === "dayPeriod" ? periodos[valor] : comZeros(valor, tipo);
  const falado = valor == null ? undefined : tipo === "dayPeriod" ? periodos[valor] : String(valor);
  const juntar = (el: HTMLSpanElement | null) => {
    ref.current = el;
    if (typeof primeiro === "function") primeiro(el); else if (primeiro) (primeiro as React.RefObject<HTMLSpanElement | null>).current = el;
  };

  const onde = React.useSyncExternalStore(nadaAvisa, ondeEstou, noServidor);
  const editavel = !desativado && onde !== "servidor";
  const ios = onde === "ios";
  // O texto da composição que a parte já recebeu, e se o teclado começou outra desde então.
  const composto = React.useRef({dado: "", nova: false});
  const esquecer = () => { composto.current = {dado: "", nova: false}; };
  const soltar = React.useRef<() => void>(undefined);
  const entrar = (el: HTMLSpanElement) => {
    soltar.current?.();
    const doc = el.ownerDocument;
    const vigiar = () => recolher(el, false);
    doc.addEventListener("selectionchange", vigiar);
    soltar.current = () => doc.removeEventListener("selectionchange", vigiar);
    recolher(el, true);
  };
  React.useEffect(() => () => soltar.current?.(), []);
  // A página do servidor: o foco que chegou antes de o React ligar os avisos.
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (editavel && el && (el.getRootNode() as Document).activeElement === el) entrar(el);
  }, [editavel]);
  // Os avisos do próprio navegador (o `onBeforeInput` do React não diz o `inputType`), refeitos a cada desenho.
  const desenhado = React.useRef(mostra);
  React.useLayoutEffect(() => {
    desenhado.current = mostra;
    const el = ref.current, filho = texto.current;
    if (!editavel || !el || !filho) return;
    // O que o teclado conseguiu mexer no HTML volta: o `<span>` que rola, e só ele, com o texto do React.
    const restaurar = () => {
      if (el.childNodes.length !== 1 || el.firstChild !== filho) el.replaceChildren(filho);
      if (filho.textContent !== desenhado.current) filho.textContent = desenhado.current;
    };
    // Devolver o HTML encerra a composição, e há dois teclados: o que guarda o que já compôs manda tudo de novo ("1",
    // "12": entra só o que é novo) e o que recomeça manda só o último ("1", "2"). O mesmo texto de novo é outra tecla se
    // veio numa composição nova, e é só a confirmação se não veio. A que encolhe é o apagar do teclado.
    const daComposicao = (dado: string) => {
      const {dado: antes, nova} = composto.current;
      composto.current = {dado, nova: false};
      if (dado.length < antes.length && antes.startsWith(dado)) return apagar(true);
      const novo = dado.length > antes.length && dado.startsWith(antes) ? dado.slice(antes.length) : dado !== antes || nova ? dado : "";
      if (novo) escrever(novo);
    };
    const antesDeEntrar = (e: InputEvent) => {
      // A composição não se cancela: entra pelo `input`, depois de o HTML voltar.
      if (e.inputType === "insertCompositionText") return;
      e.preventDefault();
      // O fim da composição (no Safari) repete o que ela já entregou.
      if (e.inputType === "insertFromComposition") return daComposicao(e.data ?? "");
      if (e.inputType.startsWith("delete")) {
        // recortar, arrastar e o desfazer da composição não são o apagar
        if (/^delete(Content|Word|SoftLine|HardLine|EntireSoftLine)/.test(e.inputType)) apagar(e.inputType !== "deleteContentForward");
        return;
      }
      const chegou = (e.data ?? e.dataTransfer?.getData("text/plain") ?? "").trim();
      if (chegou) escrever(chegou);
    };
    const depoisDeEntrar = (e: Event) => {
      restaurar();
      const {inputType, data} = e as InputEvent;
      if (inputType === "insertCompositionText") daComposicao(data ?? "");
    };
    const comecar = () => { composto.current.nova = true; };
    const terminar = () => { esquecer(); restaurar(); };
    el.addEventListener("beforeinput", antesDeEntrar);
    el.addEventListener("input", depoisDeEntrar);
    el.addEventListener("compositionstart", comecar);
    el.addEventListener("compositionend", terminar);
    return () => {
      el.removeEventListener("beforeinput", antesDeEntrar);
      el.removeEventListener("input", depoisDeEntrar);
      el.removeEventListener("compositionstart", comecar);
      el.removeEventListener("compositionend", terminar);
    };
  });

  return <span ref={juntar} role={ios ? "textbox" : "spinbutton"} tabIndex={desativado ? -1 : 0}
    className={cx("date-field-segment", tipo === "year" && "date-field-segment-year")}
    data-type={tipo} data-placeholder={valor == null ? "" : undefined}
    aria-label={nome} aria-valuemin={ios ? undefined : min} aria-valuemax={ios ? undefined : limite}
    aria-valuenow={ios ? undefined : valor ?? undefined} aria-valuetext={ios ? undefined : falado ?? ""}
    aria-disabled={desativado || undefined} aria-invalid={invalido || undefined}
    inputMode={tipo === "dayPeriod" ? undefined : "numeric"} onKeyDown={aoTeclar}
    contentEditable={editavel || undefined} suppressContentEditableWarning spellCheck={false} autoCorrect="off" autoCapitalize="off"
    onFocus={e => { if (editavel) entrar(e.currentTarget); }}
    onBlur={() => { algarismos.current = ""; esquecer(); soltar.current?.(); }}>
    {/* No iPhone o valor do campo de texto é o texto dele: os traços do vazio são desenho. */}
    <span ref={texto} className="date-field-value" aria-hidden={ios && valor == null ? true : undefined}>{mostra}</span>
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
function CampoPorPartes({hora, hora12, valores, algarismos, aoMudar, aoEntrar, aoSairDoCampo, campo, props}: {
  hora: boolean; hora12?: boolean; valores: Valores; algarismos: React.RefObject<string>;
  aoMudar: (v: Valores, digitando: boolean, fechouOAno: boolean) => void; aoEntrar: () => void; aoSairDoCampo: () => void; campo: string;
  props: Comum}) {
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
    onFocus={aoEntrar} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) aoSairDoCampo(); }}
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
            // O ano com os quatro algarismos: aí o dia se acerta na tela. Para o app continua sendo digitação, e não uma seta.
            aoMudar({...valores, [p.parte.tipo]: v}, !!digitando, !!digitando && p.parte.tipo === "year" && completa);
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
  /** Chamado com a data quando as três partes estão preenchidas, e com `null` quando alguma é apagada. O mesmo nome
   *  das outras escolhas. */
  onValueChange?: (date: Date | null) => void;
  /** @deprecated Use `onValueChange`. Continua valendo; com os dois, rodam os dois. */
  onChange?: (date: Date | null) => void;
}
const daData = (d: Date | null | undefined): Valores => d ? {day: d.getDate(), month: d.getMonth() + 1, year: d.getFullYear()} : {};
/**
 * A data digitada por partes — dia, mês e ano, na ordem da língua. As setas sobem e descem a parte (e ela rola), os números
 * entram e o foco pula para a próxima parte quando a de agora está cheia. É a peça para quem SABE a data (nascimento,
 * vencimento); para escolher num calendário, o `DatePicker`.
 */
export function DateField(props: DateFieldProps) {
  const texto = (v: Valores) => {
    const {day, month, year} = queExiste(v);
    return day != null && month != null && year != null
      ? `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}` : null;
  };
  // UMA memória só, controlado ou não: o que está na tela.
  const {tela, algarismos, campo, escrever, entrar, sair} = useMemoria({objeto: props.value, texto,
    chave: props.value ? texto(daData(props.value)) : props.value, daProp: () => daData(props.value),
    comeco: () => daData(props.value !== undefined ? props.value : props.defaultValue)});
  const mudar = (v: Valores, digitando: boolean, fechouOAno: boolean) => {
    const existe = queExiste(v), agora = texto(existe), avisa = agora !== null || texto(tela) !== null;
    // ENQUANTO SE DIGITA, a tela guarda o que a pessoa escreveu: o mês e o ano que estão nela podem ser os de antes (o
    // "31" por cima de 15/04 descia para 30, e o "29/02/2024" por cima de 2026 para 28). O app e o formulário recebem
    // sempre uma data que existe; o dia se acerta com o ano inteiro, ao sair do campo ou na primeira seta.
    const avisar = juntarToque(props.onValueChange, props.onChange);
    escrever(digitando && !fechouOAno ? v : existe, digitando, avisa && avisar ? agora : undefined);
    if (avisa) avisar?.(agora ? dataDe(existe.year!, existe.month!, existe.day!) : null);
  };
  return <CampoPorPartes hora={false} valores={tela} algarismos={algarismos} aoMudar={mudar} aoEntrar={entrar}
    aoSairDoCampo={sair} campo={campo} props={props} />;
}

// ── TimeField ──────────────────────────────────────────────────────────────────────────────────────────────────────────
export interface TimeFieldProps extends Comum {
  /** A hora como `hh:mm` (24 horas), o mesmo valor do `Input type="time"`. Controlado. `null` = vazio. */
  value?: string | null;
  defaultValue?: string | null;
  /** Chamado com `hh:mm` quando a hora e o minuto estão preenchidos, e com `null` quando algum é apagado. */
  onValueChange?: (time: string | null) => void;
  /** @deprecated Use `onValueChange`. Continua valendo; com os dois, rodam os dois. */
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
/** As mesmas partes no outro relógio (12 ↔ 24 horas): a hora muda de número, e o AM/PM entra ou sai. Sem o AM/PM não se
 *  sabe qual é a hora de 24, e ela fica vazia. */
function noRelogio(v: Valores, doze: boolean): Valores {
  if (("dayPeriod" in v) === doze) return v;
  const {hour, minute, dayPeriod} = v;
  if (doze) return hour == null ? {minute, dayPeriod: null} : {hour: hour % 12 || 12, minute, dayPeriod: hour >= 12 ? 1 : 0};
  return {hour: hour != null && dayPeriod != null ? (hour % 12) + (dayPeriod ? 12 : 0) : null, minute};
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
  const texto = (v: Valores) => {
    if (v.hour == null || v.minute == null || (em12 && v.dayPeriod == null)) return null;
    const h = em12 ? (v.hour % 12) + (v.dayPeriod ? 12 : 0) : v.hour;
    return `${String(h).padStart(2, "0")}:${String(v.minute).padStart(2, "0")}`;
  };
  // O `DatePicker mode="time"` manda `limparSempre` (de dentro, fora do tipo): lá a hora apagada não chega ao app, e o
  // campo não espera resposta dela — todo `null` dele é um "limpar".
  const {limparSempre} = props as {limparSempre?: boolean};
  // Uma memória só, como no `DateField`.
  // `""` é vazio como o `null`: o app que o guarda e o devolve de novo (depois de confirmar) não pode apagar o que se digita.
  const {tela, algarismos, campo, escrever, entrar, sair, refazer} = useMemoria({objeto: props.value, texto,
    chave: props.value ? texto(daHora(props.value, em12)) : props.value === undefined ? undefined : null,
    daProp: () => daHora(props.value, em12),
    comeco: () => daHora(props.value !== undefined ? props.value : props.defaultValue, em12)});
  // O relógio mudou com a peça na tela (o `hourCycle` ou a língua): as partes se refazem a partir das que estão lá.
  if (("dayPeriod" in tela) !== em12) refazer(v => noRelogio(v, em12));
  const mudar = (v: Valores, digitando: boolean) => {
    const agora = texto(v), avisa = agora !== null || texto(tela) !== null;
    const avisar = juntarToque(props.onValueChange, props.onChange);
    escrever(v, digitando, avisa && avisar && (agora || !limparSempre) ? agora : undefined);
    if (avisa) avisar?.(agora);
  };
  return <CampoPorPartes hora hora12={props.hourCycle ? props.hourCycle === 12 : undefined} valores={tela}
    algarismos={algarismos} aoMudar={mudar} aoEntrar={entrar} aoSairDoCampo={sair} campo={campo} props={{...props, locale}} />;
}

// Dentro de um `Field`, o rótulo, a dica, a frase de erro e o inválido chegam ao grupo das partes (`aria-labelledby`,
// `aria-describedby`, `aria-invalid`), como no `NumberField` e no `FileInput` — o grupo não é rotulável por `<label for>`.
controlesQueRecebemOErro.add(DateField);
controlesQueRecebemOErro.add(TimeField);
