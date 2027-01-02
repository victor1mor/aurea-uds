"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from "react";
import { DayPicker } from "react-day-picker";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { cx, useAureaStrings, usePortalContainer, controlesRotulaveis, useDeslize } from "./internal.js";
import { TimeField } from "./date-field.js";
import { TextoQueTroca, entrarDeLado, podeAnimar, tempoDaFolha, crescerDoGatilho } from "./vida-client.js";
import { peleDoEixo } from "./pure.js";
import { Icon } from "./system.js";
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
    return { inicio: r?.from?.toDateString() ?? "", fim: (r?.to ?? r?.from)?.toDateString() ?? "" };
};
const PREVIA = { "calendar-preview-middle": "calendar-preview-middle", "calendar-preview-start": "calendar-preview-start", "calendar-preview-end": "calendar-preview-end",
    "calendar-range-tip": "calendar-range-tip" };
export function Calendar({ label, className, classNames, ...props }) {
    const p = props;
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
        , { 
            showOutsideDays: true, ...props, ...(p.mode ? { selected: escolha, onSelect: aoEscolher } : null), ...comPrevia, onMonthChange: aoMudarMes, components: { MonthGrid: GradeComVida, CaptionLabel: NomeDoMes, ...props.components }, classNames: { ...NOMES, root: cx("calendar", className), ...classNames } }) });
    return label ? _jsx("div", { role: "group", "aria-label": label, children: grade }) : grade;
}
const dataIso = (d) => `${String(d.getFullYear()).padStart(4, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const formatoPadrao = (d, locale) => d.toLocaleDateString(locale?.code ?? "en-US", { day: "numeric", month: "short", year: "numeric" });
const horaDe = (d) => d ? `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}` : undefined;
function useLimpaComUndefined(doApp, limpar) {
    const manda = doApp !== undefined;
    const [mandava, setMandava] = React.useState(manda);
    if (manda !== mandava) {
        setMandava(manda);
        if (!manda)
            limpar();
    }
}
function HoraDoDatePicker(props) {
    const { value, defaultValue, onValueChange, onChange, locale, disabled, size, name, id, className } = props;
    const auto = React.useId(), meuId = id ?? auto;
    const [rotulo, setRotulo] = React.useState();
    React.useLayoutEffect(() => {
        const l = typeof document === "undefined" ? null : document.querySelector(`label[for="${CSS.escape(meuId)}"]`);
        setRotulo(l?.id || undefined);
    }, [meuId]);
    const [interno, setInterno] = React.useState(defaultValue ?? undefined);
    useLimpaComUndefined(value, () => setInterno(undefined));
    const base = value !== undefined ? value : interno;
    return _jsx(TimeField, { limparSempre: true, id: meuId, locale: locale?.code, disabled: disabled, size: size, name: name, className: className, value: value !== undefined ? horaDe(value) ?? null : undefined, defaultValue: horaDe(defaultValue) ?? null, "aria-label": props["aria-label"], "aria-labelledby": props["aria-labelledby"] ?? rotulo, "aria-describedby": props["aria-describedby"], "aria-invalid": props["aria-invalid"], onValueChange: h => {
            if (!h)
                return;
            const [hh, mm] = h.split(":").map(Number);
            const d = new Date(base ?? new Date());
            d.setHours(hh, mm, 0, 0);
            if (value === undefined)
                setInterno(d);
            onValueChange?.(d);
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
    const comeco = React.useRef(undefined);
    const gatilho = React.useRef(null);
    const [idDoRotulo, setIdDoRotulo] = React.useState();
    const [interno, setInterno] = React.useState(props.defaultValue ?? undefined);
    useLimpaComUndefined(props.value, () => setInterno(undefined));
    const valor = (props.value !== undefined ? props.value : interno) ?? undefined;
    const formatar = format ?? ((d) => formatoPadrao(d, locale));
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
    const calendario = props.range
        ? _jsx(Calendar, { ...comum, mode: "range", selected: valor, onSelect: (_, dia) => {
                cliques.current += 1;
                const inicio = comeco.current;
                const r = cliques.current === 1 || !inicio ? { from: dia, to: undefined }
                    : dia < inicio ? { from: dia, to: inicio } : { from: inicio, to: dia };
                comeco.current = r.from;
                if (props.value === undefined)
                    setInterno(r);
                props.onValueChange?.(r);
                props.onChange?.(r);
                if (cliques.current >= 2)
                    fecharDepois();
            } })
        : _jsx(Calendar, { ...comum, mode: "single", selected: valor, onSelect: (d) => {
                if (!d)
                    return;
                if (props.value === undefined)
                    setInterno(d);
                props.onValueChange?.(d);
                props.onChange?.(d);
                fecharDepois();
            } });
    return _jsxs(BasePopover.Root, { modal: "trap-focus", open: aberta, onOpenChange: (o) => {
            if (o) {
                cliques.current = 0;
                setIdDoRotulo(gatilho.current?.labels?.[0]?.id || undefined);
            }
            setAberta(o);
        }, children: [_jsxs(BasePopover.Trigger, { ref: gatilho, disabled: disabled, id: id, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledby, "aria-describedby": ariaDescribedby, "aria-invalid": ariaInvalid === true || ariaInvalid === "true" ? true : undefined, className: cx("select", "select-trigger", "date-picker-trigger", peleDoEixo("select", size), className), children: [_jsx("span", { className: "select-value", "data-placeholder": vazio ? "" : undefined, lang: vazio ? undefined : locale?.code, children: texto !== undefined ? _jsx(TextoQueTroca, { sentido: direcao.current.s, children: texto }) : placeholder ?? (props.range ? s.dateRangePlaceholder : s.datePlaceholder) }), icon !== false && _jsx(Icon, { name: icon })] }), name && _jsx("input", { type: "hidden", name: name, value: campo ?? "", disabled: disabled }), _jsx(BasePopover.Portal, { container: portal, children: _jsx(BasePopover.Positioner, { className: "positioner", side: "bottom", align: "start", sideOffset: 6, children: _jsxs(BasePopover.Popup, { ref: janela, className: "popover date-picker-popover", "aria-labelledby": ariaLabelledby ?? idDoRotulo, "aria-label": (ariaLabelledby ?? idDoRotulo) ? undefined
                            : ariaLabel ?? (props.range ? s.dateRangePlaceholder : s.datePlaceholder), children: [calendario, _jsx(BasePopover.Close, { className: "sr-only", tabIndex: -1, children: s.close })] }) }) })] });
}
controlesRotulaveis.add(DatePicker);
