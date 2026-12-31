import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Pressable, View } from "react-native";
import { criarFolha, canto, misturaOpaca } from "./estilos.js";
import { Icon } from "./icon.js";
import { Text } from "./text.js";
import { useAureaTokens, useDirecaoRtl } from "./theme.js";
const folha = criarFolha((t) => ({
    topo: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", height: t.size.space6 },
    mes: { paddingStart: t.size.space05 },
    setas: { flexDirection: "row" },
    seta: { width: t.size.space6, height: t.size.space6, alignItems: "center", justifyContent: "center", ...canto(t.size.radiusFull) },
    grade: { marginTop: t.size.space4 },
    linha: { flexDirection: "row" },
    diaDaSemana: { width: t.size.controlHMd, alignItems: "center", paddingBottom: t.size.space2 },
    celula: { width: t.size.controlHMd, height: t.size.controlHMd },
    dia: { width: t.size.controlHMd, height: t.size.controlHMd, alignItems: "center", justifyContent: "center", ...canto(t.size.radiusFull) },
}));
const chave = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const mesmoDia = (a, b) => !!a && !!b && chave(a) === chave(b);
const soDia = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const somarDias = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const somarMeses = (d, n) => {
    const ultimo = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate();
    return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), ultimo));
};
const primeiroDoMes = (d) => new Date(d.getFullYear(), d.getMonth(), 1);
const maiusculaNoComeco = (s) => s.charAt(0).toLocaleUpperCase() + s.slice(1);
export function CalendarioDoNavegador({ valor, minimo, maximo, aoEscolher, testID }) {
    const t = useAureaTokens();
    const s = folha(t);
    const rtl = useDirecaoRtl();
    const min = minimo && soDia(minimo), max = maximo && soDia(maximo);
    const fora = React.useCallback((d) => (!!min && d < min) || (!!max && d > max), [min?.getTime(), max?.getTime()]);
    const inicial = React.useMemo(() => {
        let d = soDia(valor ?? new Date());
        if (min && d < min)
            d = min;
        if (max && d > max)
            d = max;
        return d;
    }, []);
    const [foco, setFoco] = React.useState(inicial);
    const [mes, setMes] = React.useState(primeiroDoMes(inicial));
    const hoje = soDia(new Date());
    const dias = React.useRef(new Map());
    const aberto = React.useRef(false);
    const levarFoco = React.useRef(false);
    React.useEffect(() => {
        const id = setTimeout(() => { aberto.current = true; dias.current.get(chave(foco))?.focus?.(); }, 0);
        return () => clearTimeout(id);
    }, []);
    React.useLayoutEffect(() => {
        if (!levarFoco.current || !aberto.current)
            return;
        levarFoco.current = false;
        dias.current.get(chave(foco))?.focus?.();
    }, [foco, mes]);
    const andarPara = (d) => {
        if (min && d < min)
            d = min;
        if (max && d > max)
            d = max;
        levarFoco.current = true;
        setFoco(d);
        if (d.getMonth() !== mes.getMonth() || d.getFullYear() !== mes.getFullYear())
            setMes(primeiroDoMes(d));
    };
    const andar = (passo) => andarPara(somarDias(foco, passo));
    const teclas = {
        ArrowLeft: () => andar(rtl ? 1 : -1),
        ArrowRight: () => andar(rtl ? -1 : 1),
        ArrowUp: () => andar(-7),
        ArrowDown: () => andar(7),
        Home: () => andar(-foco.getDay()),
        End: () => andar(6 - foco.getDay()),
        PageUp: (shift) => andarPara(somarMeses(foco, shift ? -12 : -1)),
        PageDown: (shift) => andarPara(somarMeses(foco, shift ? 12 : 1)),
    };
    const aoTeclar = {
        onKeyDown: (e) => {
            const tecla = e.key ?? e.nativeEvent?.key;
            const agir = teclas[tecla];
            if (!agir)
                return;
            e.preventDefault();
            agir(!!(e.shiftKey ?? e.nativeEvent?.shiftKey));
        },
    };
    const comeco = somarDias(mes, -mes.getDay());
    const semanas = Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, i) => somarDias(comeco, w * 7 + i)));
    const nomeDoMes = maiusculaNoComeco(mes.toLocaleDateString(undefined, { month: "long", year: "numeric" }));
    const diasDaSemana = semanas[0].map((d) => ({
        curto: d.toLocaleDateString(undefined, { weekday: "short" }).replace(/\.$/, ""),
        longo: d.toLocaleDateString(undefined, { weekday: "long" }),
    }));
    const anterior = somarMeses(mes, -1), seguinte = somarMeses(mes, 1);
    const semAnterior = !!min && new Date(mes.getFullYear(), mes.getMonth(), 0) < min;
    const semSeguinte = !!max && seguinte > max;
    const verMes = (alvo) => {
        setMes(primeiroDoMes(alvo));
        let d = somarMeses(foco, (alvo.getFullYear() - foco.getFullYear()) * 12 + alvo.getMonth() - foco.getMonth());
        if (min && d < min)
            d = min;
        if (max && d > max)
            d = max;
        setFoco(d);
    };
    const fundoDaSeta = ({ hovered, pressed }) => [s.seta, (hovered || pressed) && { backgroundColor: t.color.secondary }];
    const setaAntes = rtl ? "caret-right" : "caret-left", setaDepois = rtl ? "caret-left" : "caret-right";
    const nomeAntes = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" }).format(-1, "month");
    const nomeDepois = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" }).format(1, "month");
    return (_jsxs(View, { testID: testID, children: [_jsxs(View, { style: s.topo, children: [_jsx(Text, { size: "sm", weight: 500, style: s.mes, accessibilityLiveRegion: "polite", role: "status", children: nomeDoMes }), _jsxs(View, { style: s.setas, children: [_jsx(Pressable, { role: "button", accessibilityLabel: maiusculaNoComeco(nomeAntes), disabled: semAnterior, "aria-disabled": semAnterior, onPress: () => verMes(anterior), style: fundoDaSeta, testID: testID ? `${testID}-anterior` : undefined, children: _jsx(View, { style: semAnterior ? { opacity: t.size.opacityDisabled } : undefined, children: _jsx(Icon, { name: setaAntes, size: "sm", color: t.color.primaryEmphasis }) }) }), _jsx(Pressable, { role: "button", accessibilityLabel: maiusculaNoComeco(nomeDepois), disabled: semSeguinte, "aria-disabled": semSeguinte, onPress: () => verMes(seguinte), style: fundoDaSeta, testID: testID ? `${testID}-seguinte` : undefined, children: _jsx(View, { style: semSeguinte ? { opacity: t.size.opacityDisabled } : undefined, children: _jsx(Icon, { name: setaDepois, size: "sm", color: t.color.primaryEmphasis }) }) })] })] }), _jsxs(View, { role: "grid", "aria-label": nomeDoMes, style: s.grade, ...aoTeclar, children: [_jsx(View, { role: "row", style: s.linha, children: diasDaSemana.map((d) => (_jsx(View, { role: "columnheader", "aria-label": d.longo, style: s.diaDaSemana, children: _jsx(Text, { size: "xs", weight: 500, tone: "muted", "aria-hidden": true, children: d.curto }) }, d.longo))) }), semanas.map((semana, w) => (_jsx(View, { role: "row", style: s.linha, children: semana.map((d) => {
                            const escolhido = mesmoDia(d, valor);
                            const deFora = d.getMonth() !== mes.getMonth();
                            const deHoje = mesmoDia(d, hoje);
                            const bloqueado = fora(d);
                            const focavel = mesmoDia(d, foco);
                            const fundo = escolhido ? (deFora ? t.color.secondary : t.color.primary)
                                : deHoje ? misturaOpaca(t.color.primary, t.color.secondary, 0.1) : undefined;
                            const letra = escolhido ? (deFora ? t.color.mutedForeground : t.color.primaryForeground)
                                : deHoje ? t.color.primaryEmphasis : deFora ? t.color.mutedForeground : t.color.foreground;
                            return (_jsx(View, { ...{ role: "gridcell" }, "aria-selected": escolhido, style: s.celula, children: _jsx(Pressable, { ref: (n) => { if (n)
                                        dias.current.set(chave(d), n);
                                    else
                                        dias.current.delete(chave(d)); }, role: "button", focusable: focavel, tabIndex: focavel ? 0 : -1, disabled: bloqueado, "aria-disabled": bloqueado, accessibilityLabel: d.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" }), "aria-current": deHoje ? "date" : undefined, onPress: () => aoEscolher(d), onFocus: () => { if (!mesmoDia(d, foco))
                                        setFoco(d); }, testID: testID ? `${testID}-dia-${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` : undefined, style: ({ hovered, pressed }) => [
                                        s.dia,
                                        fundo ? { backgroundColor: fundo } : (hovered || pressed) && !bloqueado ? { backgroundColor: t.color.secondary } : null,
                                        escolhido && { borderWidth: t.size.borderWidth, borderColor: "transparent" },
                                        deFora && !escolhido && { opacity: 0.5 },
                                        bloqueado && { opacity: t.size.opacityDisabled },
                                    ], children: _jsx(Text, { size: "sm", weight: 500, numeric: true, font: "ui", style: [{ color: letra }, bloqueado && { textDecorationLine: "line-through" }], children: d.getDate() }) }) }, chave(d)));
                        }) }, w)))] })] }));
}
