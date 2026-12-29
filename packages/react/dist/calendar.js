"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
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
import { DayPicker } from "react-day-picker";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { cx, useAureaStrings, usePortalContainer, controlesRotulaveis, useDeslize } from "./internal.js";
import { TimeField } from "./date-field.js";
import { TextoQueTroca, entrarDeLado, podeAnimar, tempoDaFolha, crescerDoGatilho } from "./vida-client.js";
import { peleDoEixo } from "./pure.js";
import { Icon } from "./system.js";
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
const NOMES = { months: "calendar-months", month_caption: "calendar-caption",
    range_start: "calendar-range-start", range_middle: "calendar-range-middle", range_end: "calendar-range-end" };
const VidaDoCalendario = React.createContext(null);
function GradeComVida(props) {
    const vida = React.useContext(VidaDoCalendario);
    const ref = React.useRef(null);
    const passo = React.useRef(vida?.passo ?? 0);
    React.useLayoutEffect(() => {
        if (!vida || vida.passo === passo.current)
            return;
        passo.current = vida.passo;
        const rtl = ref.current?.closest("[dir]")?.getAttribute("dir") === "rtl";
        entrarDeLado(ref.current, rtl ? -vida.lado : vida.lado, 0);
    }, [vida?.passo]);
    useDeslize(ref, "td[data-selected]:not([data-outside]) > button", vida?.chave ?? "");
    useDeslize(ref, "td.calendar-range-start:not([data-outside]) > button", vida?.inicio ?? "");
    useDeslize(ref, "td.calendar-range-tip:not([data-outside]) > button", vida?.fim ?? "");
    return _jsx("table", { ref: ref, ...props });
}
function NomeDoMes({ children, ...props }) {
    return _jsx("span", { ...props, children: typeof children === "string" ? _jsx(TextoQueTroca, { children: children }) : children });
}
const chaveDaEscolha = (mode, sel) => mode === "single" && sel instanceof Date ? sel.toDateString() : "";
const pontasDe = (mode, sel) => {
    const r = mode === "range" ? sel : undefined;
    // a ponta que anda é a do FIM; antes de ele ser escolhido, é a do começo (o dia do primeiro clique)
    return { inicio: r?.from?.toDateString() ?? "", fim: (r?.to ?? r?.from)?.toDateString() ?? "" };
};
// A FAIXA QUE ESTICA COM O MOUSE (o lote 148): com a primeira ponta escolhida e a segunda ainda não, a faixa vai da ponta
// até o dia sob o mouse (ou com o foco do teclado), e acompanha cada dia por onde ele passa. Três marcas do motor: o meio, a
// ponta de cima e a de baixo da prévia. Só desenho: a escolha continua sendo o clique.
// E a marca da ponta que anda (`calendar-range-tip`): o fim, ou o começo enquanto não há fim — o motor só marca o fim quando
// ele existe.
const PREVIA = { "calendar-preview-middle": "calendar-preview-middle", "calendar-preview-start": "calendar-preview-start", "calendar-preview-end": "calendar-preview-end",
    "calendar-range-tip": "calendar-range-tip" };
export function Calendar({ label, className, classNames, ...props }) {
    const p = props;
    // QUEM GUARDA A ESCOLHA (o conserto do lote 148, a pergunta do Victor: *"Sim, nesta leva"*). O motor (`react-day-picker`
    // 10) decide pelo `onSelect`: com ele, quem guarda é quem o passou; sem ele, o motor guarda, partindo do `selected`. O
    // `Calendar` sempre passava o `onSelect` dele (o movimento precisa saber da escolha), e sem o `onSelect` do APP ninguém
    // guardava: o calendário solto não escolhia nada, em nenhum modo. Agora, sem o `onSelect` do app, o `Calendar` guarda a
    // escolha — partindo do `selected`, como o motor faria —, e o app que passa o `onSelect` continua guardando.
    const doApp = typeof p.onSelect === "function";
    const [solta, setSolta] = React.useState(p.selected);
    const escolha = doApp ? p.selected : solta;
    const [vida, setVida] = React.useState({ passo: 0, lado: 0, chave: chaveDaEscolha(p.mode, escolha), ...pontasDe(p.mode, escolha) });
    const faixa = p.mode === "range" ? escolha : undefined;
    const [sobre, setSobre] = React.useState(undefined);
    const saida = React.useRef(null);
    React.useEffect(() => () => { if (saida.current)
        clearTimeout(saida.current); }, []);
    const previa = faixa?.from && !faixa.to && sobre && sobre.toDateString() !== faixa.from.toDateString()
        ? (sobre < faixa.from ? [sobre, faixa.from] : [faixa.from, sobre]) : null;
    // O mês que está na tela ao montar, pela mesma ordem do motor: o `month` do app, o `defaultMonth`, o dia escolhido, hoje.
    const mesAtual = React.useRef(p.month ?? p.defaultMonth
        ?? (escolha instanceof Date ? escolha : escolha?.from) ?? new Date());
    const aoMudarMes = (m) => {
        const de = mesAtual.current;
        mesAtual.current = m;
        const lado = de ? Math.sign((m.getFullYear() - de.getFullYear()) * 12 + m.getMonth() - de.getMonth()) : 0;
        if (lado)
            setVida((v) => ({ ...v, passo: v.passo + 1, lado }));
        p.onMonthChange?.(m);
    };
    // A escolha (a do app, ou a que o `Calendar` guarda) muda a chave que faz deslizar.
    const chaveDaVez = chaveDaEscolha(p.mode, escolha);
    const { inicio, fim } = pontasDe(p.mode, escolha);
    React.useLayoutEffect(() => { setVida((v) => v.chave === chaveDaVez && v.inicio === inicio && v.fim === fim ? v : { ...v, chave: chaveDaVez, inicio, fim }); }, [chaveDaVez, inicio, fim]);
    const aoEscolher = (...a) => {
        if (!doApp)
            setSolta(a[0]);
        p.onSelect?.(...a);
    };
    const q = props;
    const passar = (d) => { if (saida.current) {
        clearTimeout(saida.current);
        saida.current = null;
    } setSobre(d); };
    const sair = () => { if (saida.current)
        clearTimeout(saida.current); saida.current = setTimeout(() => { saida.current = null; setSobre(undefined); }, 0); };
    const comPrevia = p.mode === "range" ? {
        modifiers: { ...q.modifiers, ...(previa ? { "calendar-preview-middle": { after: previa[0], before: previa[1] },
                "calendar-preview-start": previa[0], "calendar-preview-end": previa[1] } : null),
            ...(faixa?.from ? { "calendar-range-tip": faixa.to ?? faixa.from } : null) },
        modifiersClassNames: { ...PREVIA, ...q.modifiersClassNames },
        onDayMouseEnter: (d, ...r) => { passar(d); q.onDayMouseEnter?.(d, ...r); },
        onDayMouseLeave: (d, ...r) => { sair(); q.onDayMouseLeave?.(d, ...r); },
        onDayFocus: (d, ...r) => { passar(d); q.onDayFocus?.(d, ...r); },
    } : null;
    const grade = _jsx(VidaDoCalendario.Provider, { value: vida, children: _jsx(DayPicker
        // Grade cheia por padrão, como naquela referência: mês com buraco nas pontas treme ao trocar de mês.
        , { 
            // Grade cheia por padrão, como naquela referência: mês com buraco nas pontas treme ao trocar de mês.
            showOutsideDays: true, ...props, ...(p.mode ? { selected: escolha, onSelect: aoEscolher } : null), ...comPrevia, onMonthChange: aoMudarMes, components: { MonthGrid: GradeComVida, CaptionLabel: NomeDoMes, ...props.components }, classNames: { ...NOMES, root: cx("calendar", className), ...classNames } }) });
    // O motor já nomeia a GRADE com o mês ("August 2026"). O que ele não sabe é para que serve
    // ESTE calendário — "de" e "até" lado a lado soariam os dois "August 2026". É o que `label`
    // resolve, e só quando é preciso: dentro de um Popover quem diz o assunto é o gatilho, e um
    // grupo a mais só acrescentaria ruído.
    // O invólucro existe porque o `role` do DayPicker é tipado como "application" | "dialog" — o
    // motor não deixa a raiz dele ser um `group`, e nenhum dos dois papéis dele serve aqui.
    return label ? _jsx("div", { role: "group", "aria-label": label, children: grade }) : grade;
}
// A data do formulário pela data LOCAL: `toISOString` passa por UTC e, à noite no Brasil, daria o dia seguinte. O ano vai
// com quatro algarismos, como no `DateField`: o ano 26 é "0026".
const dataIso = (d) => `${String(d.getFullYear()).padStart(4, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
// A língua vem do `locale`, a MESMA que o calendário usa, e nunca do ambiente: com a língua do ambiente, o
// servidor escrevia "12 de ago. de 2026" e o navegador "Aug 12, 2026" — medido em 13/10/2026, erro de
// hidratação 418 no catálogo. Sem `locale`, inglês, como o motor (a regra da casa do `agents.tsx`: padrão fixo).
const formatoPadrao = (d, locale) => d.toLocaleDateString(locale?.code ?? "en-US", { day: "numeric", month: "short", year: "numeric" });
const horaDe = (d) => d ? `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}` : undefined;
/** `undefined` DEPOIS de um valor é o app limpando, como o `null`: o que a peça guardou enquanto estava solta sai junto.
 *  A comparação é só "o app manda ou não", para um objeto novo a cada desenho não contar como mudança. */
function useLimpaComUndefined(doApp, limpar) {
    const manda = doApp !== undefined;
    const [mandava, setMandava] = React.useState(manda);
    if (manda !== mandava) {
        setMandava(manda);
        if (!manda)
            limpar();
    }
}
/** O `DatePicker mode="time"`: o `TimeField`, com o valor em `Date` como no nativo. O nome do `Field` chega pelo `<label for>`. */
function HoraDoDatePicker(props) {
    const { value, defaultValue, onChange, locale, disabled, size, name, id, className } = props;
    const auto = React.useId(), meuId = id ?? auto;
    const [rotulo, setRotulo] = React.useState();
    React.useLayoutEffect(() => {
        const l = typeof document === "undefined" ? null : document.querySelector(`label[for="${CSS.escape(meuId)}"]`);
        setRotulo(l?.id || undefined);
    }, [meuId]);
    const [interno, setInterno] = React.useState(defaultValue ?? undefined);
    useLimpaComUndefined(value, () => setInterno(undefined));
    const base = value !== undefined ? value : interno;
    return _jsx(TimeField, { limparSempre: true, id: meuId, locale: locale?.code, disabled: disabled, size: size, name: name, className: className, value: value !== undefined ? horaDe(value) ?? null : undefined, defaultValue: horaDe(defaultValue) ?? null, "aria-label": props["aria-label"], "aria-labelledby": props["aria-labelledby"] ?? rotulo, "aria-describedby": props["aria-describedby"], "aria-invalid": props["aria-invalid"], onChange: h => {
            if (!h)
                return;
            const [hh, mm] = h.split(":").map(Number);
            const d = new Date(base ?? new Date());
            d.setHours(hh, mm, 0, 0);
            if (value === undefined)
                setInterno(d);
            onChange?.(d);
        } });
}
export function DatePicker(props) {
    return props.mode === "time" ? _jsx(HoraDoDatePicker, { ...props }) : _jsx(DataDoDatePicker, { ...props });
}
function DataDoDatePicker(props) {
    const { minimumDate, maximumDate, disabled, size, locale, format, placeholder, icon = "calendar", name, id, className, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledby, "aria-describedby": ariaDescribedby, "aria-invalid": ariaInvalid } = props;
    const s = useAureaStrings();
    const portal = usePortalContainer();
    const [aberta, setAberta] = React.useState(false);
    const cliques = React.useRef(0);
    const gatilho = React.useRef(null);
    const [idDoRotulo, setIdDoRotulo] = React.useState();
    const [interno, setInterno] = React.useState(props.defaultValue ?? undefined);
    useLimpaComUndefined(props.value, () => setInterno(undefined));
    // O `null` do app vence o que a peça guardou (limpa); daqui para baixo, o vazio é um só.
    const valor = (props.value !== undefined ? props.value : interno) ?? undefined;
    const formatar = format ?? ((d) => formatoPadrao(d, locale));
    // FECHA UM INSTANTE DEPOIS DE ESCOLHER (o lote 139): o tempo base da folha, para a escolha que desliza assentar à vista
    // antes de a janela sair. Com menos movimento (ou sem a folha), fecha na hora, como antes.
    const fechar = React.useRef(null);
    React.useEffect(() => () => { if (fechar.current)
        clearTimeout(fechar.current); }, []);
    const fecharDepois = () => {
        const el = gatilho.current;
        const tempo = podeAnimar(el) ? tempoDaFolha(el, "base", "standard") : null;
        if (!tempo) {
            setAberta(false);
            return;
        }
        if (fechar.current)
            clearTimeout(fechar.current);
        fechar.current = setTimeout(() => { fechar.current = null; setAberta(false); }, tempo.duration);
    };
    let texto;
    let campo;
    if (props.range) {
        const r = valor;
        if (r?.from)
            texto = r.to && r.to.getTime() !== r.from.getTime() ? `${formatar(r.from)} – ${formatar(r.to)}` : formatar(r.from);
        if (r?.from)
            campo = `${dataIso(r.from)}/${dataIso(r.to ?? r.from)}`;
    }
    else {
        const d = valor;
        if (d) {
            texto = formatar(d);
            campo = dataIso(d);
        }
    }
    const vazio = texto === undefined;
    // O lote 148: a data que fica DEPOIS chega de baixo; a que fica ANTES, de cima (as partes que mudam, o `TextoQueTroca`).
    const momento = props.range ? valor?.from?.getTime() : valor?.getTime();
    const fimDoIntervalo = props.range ? valor?.to?.getTime() : undefined;
    const direcao = React.useRef({ t: momento, f: fimDoIntervalo, s: 1 });
    if (momento !== direcao.current.t || fimDoIntervalo !== direcao.current.f) {
        const d = direcao.current;
        const antes = d.t !== momento ? d.t : d.f, agora = d.t !== momento ? momento : fimDoIntervalo;
        if (antes !== undefined && agora !== undefined)
            d.s = agora < antes ? -1 : 1;
        d.t = momento;
        d.f = fimDoIntervalo;
    }
    // A JANELA DO INTERVALO CRESCE DO GATILHO (o lote 148): ao abrir, ela se revela a partir da caixa do campo, com a mola suave.
    // A janela só existe depois de o motor montá-la: quem começa o recorte é o `ref` dela, quando ela entra na página.
    const intervalo = React.useRef(!!props.range);
    intervalo.current = !!props.range;
    const janela = React.useCallback((el) => el && intervalo.current ? crescerDoGatilho(el, gatilho.current) : undefined, []);
    const limites = [minimumDate && { before: minimumDate }, maximumDate && { after: maximumDate }].filter(Boolean);
    const comum = {
        disabled: limites.length ? limites : undefined,
        startMonth: minimumDate, endMonth: maximumDate, locale,
        defaultMonth: props.range ? valor?.from : valor,
        autoFocus: true,
    };
    // O intervalo é NOSSO, pelo dia clicado (o 2º argumento do motor), e não o que o motor calcula: o dele
    // ESTENDE o intervalo que já existe — com 1 a 3 escolhido, clicar 15 e 20 dava 1 a 20. Aqui, cada
    // abertura começa um intervalo novo: o 1º clique é uma ponta, o 2º a outra, em qualquer ordem.
    const calendario = props.range
        ? _jsx(Calendar, { ...comum, mode: "range", selected: valor, onSelect: (_, dia) => {
                cliques.current += 1;
                const inicio = valor?.from;
                const r = cliques.current === 1 || !inicio ? { from: dia, to: undefined }
                    : dia < inicio ? { from: dia, to: inicio } : { from: inicio, to: dia };
                if (props.value === undefined)
                    setInterno(r);
                props.onChange?.(r);
                if (cliques.current >= 2)
                    fecharDepois();
            } })
        : _jsx(Calendar, { ...comum, mode: "single", selected: valor, onSelect: (d) => {
                if (!d)
                    return;
                if (props.value === undefined)
                    setInterno(d);
                props.onChange?.(d);
                fecharDepois();
            } });
    // O foco PRESO na janela (0.65.0): o Tab dá a volta dentro do calendário, e a janela não fecha sozinha — como a
    // janela de cor (`ColorPicker`) e a referência. Medido em 14/10/2026: sem isso, 6 Tabs fechavam a janela e levavam o
    // foco a um link da página. Aprovado pelo Victor olhando a bancada (*"ok pode seguir"*).
    return _jsxs(BasePopover.Root, { modal: "trap-focus", open: aberta, onOpenChange: (o) => {
            // O `<label for>` que nomeia o gatilho (o do `Field` tem `id`), pela ligação do próprio navegador.
            if (o) {
                cliques.current = 0;
                setIdDoRotulo(gatilho.current?.labels?.[0]?.id || undefined);
            }
            setAberta(o);
        }, children: [_jsxs(BasePopover.Trigger, { ref: gatilho, disabled: disabled, id: id, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledby, "aria-describedby": ariaDescribedby, "aria-invalid": ariaInvalid === true || ariaInvalid === "true" ? true : undefined, className: cx("select", "select-trigger", "date-picker-trigger", peleDoEixo("select", size), className), children: [_jsx("span", { className: "select-value", "data-placeholder": vazio ? "" : undefined, lang: vazio ? undefined : locale?.code, children: texto !== undefined ? _jsx(TextoQueTroca, { sentido: direcao.current.s, children: texto }) : placeholder ?? (props.range ? s.dateRangePlaceholder : s.datePlaceholder) }), icon !== false && _jsx(Icon, { name: icon })] }), name && _jsx("input", { type: "hidden", name: name, value: campo ?? "", disabled: disabled }), _jsx(BasePopover.Portal, { container: portal, children: _jsx(BasePopover.Positioner, { className: "positioner", side: "bottom", align: "start", sideOffset: 6, children: _jsxs(BasePopover.Popup, { ref: janela, className: "popover date-picker-popover", "aria-labelledby": ariaLabelledby ?? idDoRotulo, "aria-label": (ariaLabelledby ?? idDoRotulo) ? undefined
                            : ariaLabel ?? (props.range ? s.dateRangePlaceholder : s.datePlaceholder), children: [calendario, _jsx(BasePopover.Close, { className: "sr-only", tabIndex: -1, children: s.close })] }) }) })] });
}
// O `Field` nomeia o gatilho com `<label for>`: o `id` que ele injeta vai para o botão (ver `internal.tsx`).
controlesRotulaveis.add(DatePicker);
