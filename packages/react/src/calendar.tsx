"use client";
// A diretiva aqui NÃO vem de um hook nosso — este arquivo não chama nenhum. Vem do motor: o
// `react-day-picker` usa estado e NÃO publica `"use client"` no dist dele (medido em
// 06/08/2026, junto com `recharts` e `@tanstack/react-table`, que também não publicam; o
// `@base-ui/react` publica). Sem a diretiva, o módulo seria de servidor e o motor quebraria
// dentro dele. É o caso que a regra "tem hook? leva diretiva" não enxerga, e por isso o
// check 26 do validate.py também olha para essas três importações.
//
// Lote 4 do BUILDING.md (01/08/2026). SUBPATH PRÓPRIO, como ./chart, ./data-grid e ./qrcode: o
// único componente que precisa do `react-day-picker`, que é peer OPCIONAL.
//
// O MOTOR, e por que este: o Base UI — que já é dependência dura daqui — **não tem** calendário
// nem campo de data. Medido em 01/08/2026 na lista de exports do 1.6.0, que é a versão mais
// recente. Então o motor era decisão aberta, e a resposta é a mesma de uma das referências: react-day-picker.
//
// O que foi medido antes de escolher (o registro completo está no REFERENCES.md):
//   • renderiza no SERVIDOR — 8618 bytes, <table> de verdade, 42 células. Ao contrário do
//     Recharts, então o catálogo não precisa de prerender nenhum;
//   • a semântica já vem certa: role="grid"/"gridcell", aria-selected, <button> por dia,
//     o mês em role="status" aria-live, e <thead aria-hidden> com <th scope="col">;
//   • tem API de tema PRÓPRIA (`classNames`), que é o que permite manter todo nome `rdp-*`
//     fora do nosso CSS — mesma saída da pele do CodeEditor, que vem pelo EditorView.theme.
//
// O que NÃO entrou: o motor headless que outra das referências escolheu. Trazer um segundo motor
// headless para conviver com o Base UI é criar padrão paralelo, que o protocolo proíbe.
//
// ~~E o que NÃO se constrói aqui: um `DatePicker`. Aquela mesma referência não tem componente-raiz para isso e
// diz por quê — seletor de data é composição de Popover com calendário, e a Aurea já tem os
// dois. A composição está registrada como PATTERN, que é o veículo da casa para isso.~~
// 13/10/2026 (ADR-0068): o `DatePicker` ENTRA, e mora aqui. A referência principal tem a peça (a frase
// acima falava de outra referência), o nativo da Aurea já tem um `DatePicker`, e quase todo sistema do
// mercado entrega o seletor de data como componente — deixado como padrão, cada app refazia o foco, a
// janela e a leitura da data, e cada um saía diferente. Escolha do Victor: *"data B"*. Mora neste arquivo
// pelo mesmo motivo do `Calendar`: o motor de calendário é dependência OPCIONAL, e só este caminho o puxa.
import React from "react";
import {DayPicker, type DateRange, type DayPickerLocale} from "react-day-picker";
import {Popover as BasePopover} from "@base-ui/react/popover";
import {cx, useAureaStrings, usePortalContainer, controlesRotulaveis, useDeslize} from "./internal.js";
import {TimeField} from "./date-field.js";
import {TextoQueTroca, entrarDeLado, podeAnimar, tempoDaFolha, crescerDoGatilho} from "./vida-client.js";
import {peleDoEixo, type Responsive} from "./pure.js";
import {Icon, type IconName} from "./system.js";
import type {FieldSize} from "./markup.js";

export type CalendarProps = React.ComponentProps<typeof DayPicker> & {label?: string};

// Só TRÊS nomes são renomeados, e é de propósito. Todo o resto da pele é escrito contra ELEMENTO
// (`.calendar table`, `.calendar th`, `.calendar td button`) e contra os `data-*` que o motor já
// emite (`data-selected`, `data-today`, `data-outside`, `data-disabled`, `data-hidden`) — e
// atributo não é classe, então o check 15 nem os vê. Renomear os 21 nomes do motor encheria o
// core de superfície que ninguém usa.
// Os três que sobram são os que não dão para alcançar por elemento: a raiz (é o escopo de tudo),
// o embrulho dos meses (é o `position:relative` que a navegação usa de âncora) e o rótulo do mês
// (um <span> solto no meio de <div>s).
// O lote 139 acrescenta as três do INTERVALO (`range_start`, `range_middle`, `range_end`): o motor marca as pontas e o meio
// só por classe (não há `data-*` para elas), e o desenho do intervalo precisa delas.
const NOMES = {months: "calendar-months", month_caption: "calendar-caption",
  range_start: "calendar-range-start", range_middle: "calendar-range-middle", range_end: "calendar-range-end"};

// ── O CALENDÁRIO COM VIDA (o lote 139, o 1.0-G, a onda 3; ADR-0096) ─────────────────────────────────────────────────
// • O MÊS NOVO ENTRA DO LADO para onde se andou (o seguinte da direita, o anterior da esquerda), com a mola suave — o
//   `entrarDeLado` das abas (lote 136);
// • o NOME DO MÊS troca só nas letras que mudam, que sobem do borrão (o `TextoQueTroca`);
// • a ESCOLHA DESLIZA de um dia ao outro do mesmo mês, com a mola firme (o `useDeslize`, como está) — só na escolha de
//   um dia; no intervalo, a faixa é a resposta.
// Em repouso, o HTML é o do motor. Com menos movimento, nada se move.
// O lote 148: no intervalo, as PONTAS deslizam de um dia ao outro (o `useDeslize`, uma vez para cada ponta) — `inicio` e
// `fim` são as chaves delas.
type Vida = {passo: number; lado: number; chave: string; inicio: string; fim: string};
const VidaDoCalendario = React.createContext<Vida | null>(null);
function GradeComVida(props: React.TableHTMLAttributes<HTMLTableElement>) {
  const vida = React.useContext(VidaDoCalendario);
  const ref = React.useRef<HTMLTableElement>(null);
  const passo = React.useRef(vida?.passo ?? 0);
  React.useLayoutEffect(() => {
    if (!vida || vida.passo === passo.current) return;
    passo.current = vida.passo;
    const rtl = ref.current?.closest("[dir]")?.getAttribute("dir") === "rtl";
    entrarDeLado(ref.current, rtl ? -vida.lado : vida.lado, 0);
  }, [vida?.passo]);
  useDeslize(ref, "td[data-selected]:not([data-outside]) > button", vida?.chave ?? "");
  useDeslize(ref, "td.calendar-range-start:not([data-outside]) > button", vida?.inicio ?? "");
  useDeslize(ref, "td.calendar-range-tip:not([data-outside]) > button", vida?.fim ?? "");
  return <table ref={ref} {...props} />;
}
function NomeDoMes({children, ...props}: React.HTMLAttributes<HTMLSpanElement>) {
  return <span {...props}>{typeof children === "string" ? <TextoQueTroca>{children}</TextoQueTroca> : children}</span>;
}
const chaveDaEscolha = (mode: unknown, sel: unknown) => mode === "single" && sel instanceof Date ? sel.toDateString() : "";
const pontasDe = (mode: unknown, sel: unknown) => {
  const r = mode === "range" ? sel as DateRange | undefined : undefined;
  // a ponta que anda é a do FIM; antes de ele ser escolhido, é a do começo (o dia do primeiro clique)
  return {inicio: r?.from?.toDateString() ?? "", fim: (r?.to ?? r?.from)?.toDateString() ?? ""};
};
// A FAIXA QUE ESTICA COM O MOUSE (o lote 148): com a primeira ponta escolhida e a segunda ainda não, a faixa vai da ponta
// até o dia sob o mouse (ou com o foco do teclado), e acompanha cada dia por onde ele passa. Três marcas do motor: o meio, a
// ponta de cima e a de baixo da prévia. Só desenho: a escolha continua sendo o clique.
// E a marca da ponta que anda (`calendar-range-tip`): o fim, ou o começo enquanto não há fim — o motor só marca o fim quando
// ele existe.
const PREVIA = {"calendar-preview-middle": "calendar-preview-middle", "calendar-preview-start": "calendar-preview-start", "calendar-preview-end": "calendar-preview-end",
  "calendar-range-tip": "calendar-range-tip"};

export function Calendar({label, className, classNames, ...props}: CalendarProps) {
  const p = props as CalendarProps & {month?: Date; onMonthChange?: (m: Date) => void; selected?: unknown; onSelect?: (...a: unknown[]) => void};
  // QUEM GUARDA A ESCOLHA (o conserto do lote 148, a pergunta do Victor: *"Sim, nesta leva"*). O motor (`react-day-picker`
  // 10) decide pelo `onSelect`: com ele, quem guarda é quem o passou; sem ele, o motor guarda, partindo do `selected`. O
  // `Calendar` sempre passava o `onSelect` dele (o movimento precisa saber da escolha), e sem o `onSelect` do APP ninguém
  // guardava: o calendário solto não escolhia nada, em nenhum modo. Agora, sem o `onSelect` do app, o `Calendar` guarda a
  // escolha — partindo do `selected`, como o motor faria —, e o app que passa o `onSelect` continua guardando.
  const doApp = typeof p.onSelect === "function";
  const [solta, setSolta] = React.useState<unknown>(p.selected);
  const escolha = doApp ? p.selected : solta;
  const [vida, setVida] = React.useState<Vida>({passo: 0, lado: 0, chave: chaveDaEscolha(p.mode, escolha), ...pontasDe(p.mode, escolha)});
  const faixa = p.mode === "range" ? escolha as DateRange | undefined : undefined;
  const [sobre, setSobre] = React.useState<Date | undefined>(undefined);
  const saida = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(() => () => { if (saida.current) clearTimeout(saida.current); }, []);
  const previa = faixa?.from && !faixa.to && sobre && sobre.toDateString() !== faixa.from.toDateString()
    ? (sobre < faixa.from ? [sobre, faixa.from] : [faixa.from, sobre]) : null;
  // O mês que está na tela ao montar, pela mesma ordem do motor: o `month` do app, o `defaultMonth`, o dia escolhido, hoje.
  const mesAtual = React.useRef<Date | undefined>(p.month ?? (p as {defaultMonth?: Date}).defaultMonth
    ?? (escolha instanceof Date ? escolha : (escolha as {from?: Date} | undefined)?.from) ?? new Date());
  const aoMudarMes = (m: Date) => {
    const de = mesAtual.current; mesAtual.current = m;
    const lado = de ? Math.sign((m.getFullYear() - de.getFullYear()) * 12 + m.getMonth() - de.getMonth()) : 0;
    if (lado) setVida((v) => ({...v, passo: v.passo + 1, lado}));
    p.onMonthChange?.(m);
  };
  // A escolha (a do app, ou a que o `Calendar` guarda) muda a chave que faz deslizar.
  const chaveDaVez = chaveDaEscolha(p.mode, escolha);
  const {inicio, fim} = pontasDe(p.mode, escolha);
  React.useLayoutEffect(() => { setVida((v) => v.chave === chaveDaVez && v.inicio === inicio && v.fim === fim ? v : {...v, chave: chaveDaVez, inicio, fim}); }, [chaveDaVez, inicio, fim]);
  const aoEscolher = (...a: unknown[]) => {
    if (!doApp) setSolta(a[0]);
    p.onSelect?.(...a);
  };
  const q = props as {modifiers?: object; modifiersClassNames?: object; onDayMouseEnter?: (...a: unknown[]) => void;
    onDayMouseLeave?: (...a: unknown[]) => void; onDayFocus?: (...a: unknown[]) => void};
  const passar = (d: Date) => { if (saida.current) { clearTimeout(saida.current); saida.current = null; } setSobre(d); };
  const sair = () => { if (saida.current) clearTimeout(saida.current); saida.current = setTimeout(() => { saida.current = null; setSobre(undefined); }, 0); };
  const comPrevia = p.mode === "range" ? {
    modifiers: {...q.modifiers, ...(previa ? {"calendar-preview-middle": {after: previa[0], before: previa[1]},
      "calendar-preview-start": previa[0], "calendar-preview-end": previa[1]} : null),
      ...(faixa?.from ? {"calendar-range-tip": faixa.to ?? faixa.from} : null)},
    modifiersClassNames: {...PREVIA, ...q.modifiersClassNames},
    onDayMouseEnter: (d: Date, ...r: unknown[]) => { passar(d); q.onDayMouseEnter?.(d, ...r); },
    onDayMouseLeave: (d: Date, ...r: unknown[]) => { sair(); q.onDayMouseLeave?.(d, ...r); },
    onDayFocus: (d: Date, ...r: unknown[]) => { passar(d); q.onDayFocus?.(d, ...r); },
  } : null;
  const grade = <VidaDoCalendario.Provider value={vida}><DayPicker
    // Grade cheia por padrão, como naquela referência: mês com buraco nas pontas treme ao trocar de mês.
    showOutsideDays
    {...props}
    {...(p.mode ? {selected: escolha, onSelect: aoEscolher} : null) as object}
    {...comPrevia as object}
    onMonthChange={aoMudarMes}
    components={{MonthGrid: GradeComVida, CaptionLabel: NomeDoMes, ...props.components}}
    classNames={{...NOMES, root: cx("calendar", className), ...classNames}}
  /></VidaDoCalendario.Provider>;
  // O motor já nomeia a GRADE com o mês ("August 2026"). O que ele não sabe é para que serve
  // ESTE calendário — "de" e "até" lado a lado soariam os dois "August 2026". É o que `label`
  // resolve, e só quando é preciso: dentro de um Popover quem diz o assunto é o gatilho, e um
  // grupo a mais só acrescentaria ruído.
  // O invólucro existe porque o `role` do DayPicker é tipado como "application" | "dialog" — o
  // motor não deixa a raiz dele ser um `group`, e nenhum dos dois papéis dele serve aqui.
  return label ? <div role="group" aria-label={label}>{grade}</div> : grade;
}

// ── DatePicker (0.32.0, ADR-0068) ─────────────────────────────────────────────────────────────────────
// O MESMO NOME e as mesmas props do `DatePicker` do nativo (`value`, `onChange`, `minimumDate`,
// `maximumDate`, `disabled`, `size`, `format`, `placeholder`, `icon`), com a pele de campo da web: o
// gatilho é o campo do `Select` com o calendário no lugar da seta, e a janela é o `.popover` com o
// `Calendar` dentro. O INTERVALO é variação (`range`), e não peça à parte: o motor já escolhe intervalo.
//
// O que fica de fora, de propósito: digitar a data por partes (o campo de dia, mês e ano separados da
// referência) — fica para depois, por decisão do Victor; e a hora (o `mode="time"` do nativo), que na web
// será o campo de hora quando ele entrar.
//
// Fechar ao escolher: a data única fecha no clique. O intervalo fecha no SEGUNDO clique de cada abertura —
// o motor devolve início e fim já no primeiro (o mesmo dia nas duas pontas), então "os dois preenchidos"
// não diz que a pessoa terminou. O foco volta ao gatilho (o motor da janela cuida), e o calendário abre
// com o foco no dia escolhido (ou hoje), para quem vem pelo teclado.
// A base é `interface` (exportada), e não `type`: o leitor da API (`build-api-surface`) só segue a base de
// `base & (a | b)` quando ela é interface — medido em 13/10/2026: com `type`, o `size` e as outras sumiam.
export interface DatePickerBase {
  minimumDate?: Date;
  maximumDate?: Date;
  disabled?: boolean;
  size?: Responsive<FieldSize>;
  /** A língua do campo E do calendário: o objeto de `react-day-picker/locale` (`import {ptBR} from
   *  "react-day-picker/locale"`), o mesmo que o `Calendar` recebe. Padrão: inglês, o padrão do motor. */
  locale?: DayPickerLocale;
  /** Como a data vira texto no gatilho. Padrão: dia, mês curto e ano na língua do `locale` (sem ele, inglês). */
  format?: (d: Date) => string;
  /** O texto do gatilho vazio. Padrão: a frase `datePlaceholder` (ou `dateRangePlaceholder` no intervalo). */
  placeholder?: string;
  /** O ícone no fim do gatilho. Padrão: `calendar`; `false` tira. */
  icon?: IconName | false;
  /** Vai no formulário como `aaaa-mm-dd`; no intervalo, `aaaa-mm-dd/aaaa-mm-dd` (o intervalo da ISO 8601). */
  name?: string;
  id?: string;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  /** O inválido (0.65.0): o gatilho fica vermelho como os outros campos e o leitor de tela ouve "inválido". Dentro de
   *  um `Field` com `error`, chega sozinho — o `Field` já o mandava, e o `DatePicker` jogava fora. */
  "aria-invalid"?: boolean | "true" | "false";
}
export type DatePickerProps = DatePickerBase & (
  // `null` é o VAZIO que o app controla (é com ele que se limpa). `undefined` limpa igual DEPOIS de o app ter mandado um
  // valor; sem nunca ter mandado, a peça guarda a escolha.
  // `onValueChange` é o nome das outras escolhas; `onChange` continua valendo, como apelido. Com os dois, rodam os dois.
  {range?: false; mode?: "date"; value?: Date | null; defaultValue?: Date | null; onValueChange?: (d: Date) => void;
    /** @deprecated Use `onValueChange`. */
    onChange?: (d: Date) => void} |
  {range: true; mode?: "date"; value?: DateRange | null; defaultValue?: DateRange | null; onValueChange?: (r: DateRange) => void;
    /** @deprecated Use `onValueChange`. */
    onChange?: (r: DateRange) => void} |
  /** `mode="time"` (o lote 139 — o nome do nativo): a HORA, digitada por partes (o `TimeField`), sem calendário. O valor
   *  é um `Date`: a hora e o minuto mudam, o dia fica o do `value` (ou o de hoje). */
  {range?: false; mode: "time"; value?: Date | null; defaultValue?: Date | null; onValueChange?: (d: Date) => void;
    /** @deprecated Use `onValueChange`. */
    onChange?: (d: Date) => void});

// A data do formulário pela data LOCAL: `toISOString` passa por UTC e, à noite no Brasil, daria o dia seguinte. O ano vai
// com quatro algarismos, como no `DateField`: o ano 26 é "0026".
const dataIso = (d: Date) => `${String(d.getFullYear()).padStart(4, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
// A língua vem do `locale`, a MESMA que o calendário usa, e nunca do ambiente: com a língua do ambiente, o
// servidor escrevia "12 de ago. de 2026" e o navegador "Aug 12, 2026" — medido em 13/10/2026, erro de
// hidratação 418 no catálogo. Sem `locale`, inglês, como o motor (a regra da casa do `agents.tsx`: padrão fixo).
const formatoPadrao = (d: Date, locale?: DayPickerLocale) =>
  d.toLocaleDateString(locale?.code ?? "en-US", {day: "numeric", month: "short", year: "numeric"});

const horaDe = (d: Date | null | undefined) => d ? `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}` : undefined;
/** `undefined` DEPOIS de um valor é o app limpando, como o `null`: o que a peça guardou enquanto estava solta sai junto.
 *  A comparação é só "o app manda ou não", para um objeto novo a cada desenho não contar como mudança. */
function useLimpaComUndefined(doApp: unknown, limpar: () => void) {
  const manda = doApp !== undefined;
  const [mandava, setMandava] = React.useState(manda);
  if (manda !== mandava) {
    setMandava(manda);
    if (!manda) limpar();
  }
}
/** O `DatePicker mode="time"`: o `TimeField`, com o valor em `Date` como no nativo. O nome do `Field` chega pelo `<label for>`. */
function HoraDoDatePicker(props: DatePickerProps & {mode: "time"}) {
  const {value, defaultValue, onValueChange, onChange, locale, disabled, size, name, id, className} = props;
  const auto = React.useId(), meuId = id ?? auto;
  const [rotulo, setRotulo] = React.useState<string>();
  React.useLayoutEffect(() => {
    const l = typeof document === "undefined" ? null : document.querySelector<HTMLLabelElement>(`label[for="${CSS.escape(meuId)}"]`);
    setRotulo(l?.id || undefined);
  }, [meuId]);
  const [interno, setInterno] = React.useState<Date | undefined>(defaultValue ?? undefined);
  useLimpaComUndefined(value, () => setInterno(undefined));
  const base = value !== undefined ? value : interno;
  return <TimeField {...{limparSempre: true}} id={meuId} locale={locale?.code} disabled={disabled} size={size} name={name} className={className}
    value={value !== undefined ? horaDe(value) ?? null : undefined} defaultValue={horaDe(defaultValue) ?? null}
    aria-label={props["aria-label"]} aria-labelledby={props["aria-labelledby"] ?? rotulo}
    aria-describedby={props["aria-describedby"]} aria-invalid={props["aria-invalid"]}
    onValueChange={h => {
      if (!h) return;
      const [hh, mm] = h.split(":").map(Number);
      const d = new Date(base ?? new Date()); d.setHours(hh, mm, 0, 0);
      if (value === undefined) setInterno(d);
      onValueChange?.(d);
      onChange?.(d);
    }} />;
}
export function DatePicker(props: DatePickerProps) {
  return props.mode === "time" ? <HoraDoDatePicker {...props as DatePickerProps & {mode: "time"}} /> : <DataDoDatePicker {...props} />;
}
function DataDoDatePicker(props: DatePickerProps) {
  const {minimumDate, maximumDate, disabled, size, locale, format, placeholder, icon = "calendar", name, id, className,
    "aria-label": ariaLabel, "aria-labelledby": ariaLabelledby, "aria-describedby": ariaDescribedby,
    "aria-invalid": ariaInvalid} = props;
  const s = useAureaStrings();
  const portal = usePortalContainer();
  const [aberta, setAberta] = React.useState(false);
  const cliques = React.useRef(0);
  // o começo do intervalo é o dia clicado, guardado aqui: num app que responde atrasado, o valor ainda é o antigo no 2º clique
  const comeco = React.useRef<Date | undefined>(undefined);
  const gatilho = React.useRef<HTMLButtonElement>(null);
  const [idDoRotulo, setIdDoRotulo] = React.useState<string>();
  const [interno, setInterno] = React.useState<Date | DateRange | undefined>(props.defaultValue ?? undefined);
  useLimpaComUndefined(props.value, () => setInterno(undefined));
  // O `null` do app vence o que a peça guardou (limpa); daqui para baixo, o vazio é um só.
  const valor = (props.value !== undefined ? props.value : interno) ?? undefined;
  const formatar = format ?? ((d: Date) => formatoPadrao(d, locale));
  // FECHA UM INSTANTE DEPOIS DE ESCOLHER (o lote 139): o tempo base da folha, para a escolha que desliza assentar à vista
  // antes de a janela sair. Com menos movimento (ou sem a folha), fecha na hora, como antes.
  const fechar = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(() => () => { if (fechar.current) clearTimeout(fechar.current); }, []);
  const fecharDepois = () => {
    const el = gatilho.current;
    const tempo = podeAnimar(el) ? tempoDaFolha(el, "base", "standard") : null;
    if (!tempo) { setAberta(false); return; }
    if (fechar.current) clearTimeout(fechar.current);
    fechar.current = setTimeout(() => { fechar.current = null; setAberta(false); }, tempo.duration);
  };

  let texto: string | undefined;
  let campo: string | undefined;
  if (props.range) {
    const r = valor as DateRange | undefined;
    if (r?.from) texto = r.to && r.to.getTime() !== r.from.getTime() ? `${formatar(r.from)} – ${formatar(r.to)}` : formatar(r.from);
    if (r?.from) campo = `${dataIso(r.from)}/${dataIso(r.to ?? r.from)}`;
  } else {
    const d = valor as Date | undefined;
    if (d) { texto = formatar(d); campo = dataIso(d); }
  }
  const vazio = texto === undefined;
  // O lote 148: a data que fica DEPOIS chega de baixo; a que fica ANTES, de cima (as partes que mudam, o `TextoQueTroca`).
  const momento = props.range ? (valor as DateRange | undefined)?.from?.getTime() : (valor as Date | undefined)?.getTime();
  const fimDoIntervalo = props.range ? (valor as DateRange | undefined)?.to?.getTime() : undefined;
  const direcao = React.useRef<{t?: number; f?: number; s: 1 | -1}>({t: momento, f: fimDoIntervalo, s: 1});
  if (momento !== direcao.current.t || fimDoIntervalo !== direcao.current.f) {
    const d = direcao.current;
    const antes = d.t !== momento ? d.t : d.f, agora = d.t !== momento ? momento : fimDoIntervalo;
    if (antes !== undefined && agora !== undefined) d.s = agora < antes ? -1 : 1;
    d.t = momento; d.f = fimDoIntervalo;
  }
  // A JANELA DO INTERVALO CRESCE DO GATILHO (o lote 148): ao abrir, ela se revela a partir da caixa do campo, com a mola suave.
  // A janela só existe depois de o motor montá-la: quem começa o recorte é o `ref` dela, quando ela entra na página.
  const intervalo = React.useRef(!!props.range); intervalo.current = !!props.range;
  const janela = React.useCallback((el: HTMLDivElement | null) => el && intervalo.current ? crescerDoGatilho(el, gatilho.current) : undefined, []);

  const limites = [minimumDate && {before: minimumDate}, maximumDate && {after: maximumDate}].filter(Boolean) as Array<{before: Date} | {after: Date}>;
  const comum = {
    disabled: limites.length ? limites : undefined,
    startMonth: minimumDate, endMonth: maximumDate, locale,
    defaultMonth: props.range ? (valor as DateRange | undefined)?.from : (valor as Date | undefined),
    autoFocus: true,
  };
  // O intervalo é NOSSO, pelo dia clicado (o 2º argumento do motor), e não o que o motor calcula: o dele
  // ESTENDE o intervalo que já existe — com 1 a 3 escolhido, clicar 15 e 20 dava 1 a 20. Aqui, cada
  // abertura começa um intervalo novo: o 1º clique é uma ponta, o 2º a outra, em qualquer ordem.
  const calendario = props.range
    ? <Calendar {...comum} mode="range" selected={valor as DateRange | undefined} onSelect={(_: DateRange | undefined, dia: Date) => {
        cliques.current += 1;
        const inicio = comeco.current;
        const r: DateRange = cliques.current === 1 || !inicio ? {from: dia, to: undefined}
          : dia < inicio ? {from: dia, to: inicio} : {from: inicio, to: dia};
        comeco.current = r.from;
        if (props.value === undefined) setInterno(r);
        props.onValueChange?.(r);
        props.onChange?.(r);
        if (cliques.current >= 2) fecharDepois();
      }} />
    : <Calendar {...comum} mode="single" selected={valor as Date | undefined} onSelect={(d: Date | undefined) => {
        if (!d) return;
        if (props.value === undefined) setInterno(d);
        props.onValueChange?.(d);
        props.onChange?.(d);
        fecharDepois();
      }} />;

  // O foco PRESO na janela (0.65.0): o Tab dá a volta dentro do calendário, e a janela não fecha sozinha — como a
  // janela de cor (`ColorPicker`) e a referência. Medido em 14/10/2026: sem isso, 6 Tabs fechavam a janela e levavam o
  // foco a um link da página. Aprovado pelo Victor olhando a bancada (*"ok pode seguir"*).
  return <BasePopover.Root modal="trap-focus" open={aberta} onOpenChange={(o) => {
      // O `<label for>` que nomeia o gatilho (o do `Field` tem `id`), pela ligação do próprio navegador.
      if (o) { cliques.current = 0; setIdDoRotulo(gatilho.current?.labels?.[0]?.id || undefined); }
      setAberta(o);
    }}>
    <BasePopover.Trigger ref={gatilho} disabled={disabled} id={id} aria-label={ariaLabel} aria-labelledby={ariaLabelledby}
      aria-describedby={ariaDescribedby} aria-invalid={ariaInvalid === true || ariaInvalid === "true" ? true : undefined}
      className={cx("select", "select-trigger", "date-picker-trigger", peleDoEixo("select", size), className)}>
      {/* `lang` com o `locale`, como o motor faz na raiz do calendário: o leitor de tela pronuncia a data na
          língua dela, e não na da página (WCAG 3.1.2, a língua das partes). */}
      <span className="select-value" data-placeholder={vazio ? "" : undefined} lang={vazio ? undefined : locale?.code}>
        {/* O lote 139: a data nova troca só nas partes que mudam (sobem do borrão); o vazio e a primeira data, não. */}
        {texto !== undefined ? <TextoQueTroca sentido={direcao.current.s}>{texto}</TextoQueTroca> : placeholder ?? (props.range ? s.dateRangePlaceholder : s.datePlaceholder)}
      </span>
      {icon !== false && <Icon name={icon} />}
    </BasePopover.Trigger>
    {name && <input type="hidden" name={name} value={campo ?? ""} disabled={disabled} />}
    <BasePopover.Portal container={portal}>
      <BasePopover.Positioner className="positioner" side="bottom" align="start" sideOffset={6}>
        {/* A janela é um diálogo e precisa de NOME (o axe pegou): o rótulo do campo, por `aria-labelledby`, como
            faz a biblioteca de acessibilidade em que a referência se apoia (a janela da referência, montada sem o
            diálogo, sai sem nome). Sem rótulo, o `aria-label` do campo ou a frase de escolher. Medido em
            13/10/2026: sem o `id` do rótulo, dentro do `Field` a janela saía "Pick a date". */}
        <BasePopover.Popup ref={janela} className="popover date-picker-popover" aria-labelledby={ariaLabelledby ?? idDoRotulo}
          aria-label={(ariaLabelledby ?? idDoRotulo) ? undefined
            : ariaLabel ?? (props.range ? s.dateRangePlaceholder : s.datePlaceholder)}>
          {calendario}
          {/* O motor só prende o foco com um `Popover.Close` DENTRO da janela (`@base-ui/react` 1.6.0, `PopoverPopup`:
              `modal !== false && hasClosePart`; a documentação do `modal` diz o mesmo) — sem ele, o `trap-focus` não
              fazia nada (medido em 11/11/2026: o Tab saía do dia, voltava ao gatilho e a janela fechava). Invisível e
              fora do Tab, como o da janela de cor: quem usa teclado tem o Esc; o leitor de tela por toque tem a saída. */}
          <BasePopover.Close className="sr-only" tabIndex={-1}>{s.close}</BasePopover.Close>
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  </BasePopover.Root>;
}
// O `Field` nomeia o gatilho com `<label for>`: o `id` que ele injeta vai para o botão (ver `internal.tsx`).
controlesRotulaveis.add(DatePicker);
