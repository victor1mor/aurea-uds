import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Platform, Pressable, View, useWindowDimensions } from "react-native";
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
    faixa: { position: "absolute", top: 0, bottom: 0, start: 0, end: 0 },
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
export const codigoDaLingua = (l) => (typeof l === "string" ? l : l?.code);
export function CalendarioDoNavegador({ valor, intervalo, eIntervalo, lingua, minimo, maximo, aoEscolher, testID }) {
    const t = useAureaTokens();
    const s = folha(t);
    const rtl = useDirecaoRtl();
    const noAparelho = Platform.OS !== "web";
    const codigo = codigoDaLingua(lingua);
    const primeiroDaSemana = (typeof lingua === "object" && lingua.options?.weekStartsOn) || 0;
    const { width: largura } = useWindowDimensions();
    const lado = noAparelho
        ? Math.max(t.size.controlHMd, Math.min(t.size.targetMin, Math.floor((largura - 2 * t.size.space3 - 2 * t.size.space4) / 7)))
        : t.size.controlHMd;
    const quadrado = noAparelho ? { width: lado, height: lado } : null;
    const de = intervalo?.from && soDia(intervalo.from), ate = intervalo?.to && soDia(intervalo.to);
    const [sobre, setSobre] = React.useState(undefined);
    const saida = React.useRef(null);
    React.useEffect(() => () => { if (saida.current)
        clearTimeout(saida.current); }, []);
    const passar = (d) => { if (saida.current) {
        clearTimeout(saida.current);
        saida.current = null;
    } setSobre(d); };
    const sair = () => { saida.current = setTimeout(() => { saida.current = null; setSobre(undefined); }, 0); };
    const min = minimo && soDia(minimo), max = maximo && soDia(maximo);
    const fora = React.useCallback((d) => (!!min && d < min) || (!!max && d > max), [min?.getTime(), max?.getTime()]);
    const inicial = React.useMemo(() => {
        let d = soDia(valor ?? intervalo?.from ?? new Date());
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
        if (noAparelho)
            return;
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
        Home: () => andar(-((foco.getDay() - primeiroDaSemana + 7) % 7)),
        End: () => andar(6 - ((foco.getDay() - primeiroDaSemana + 7) % 7)),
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
    const comeco = somarDias(mes, -((mes.getDay() - primeiroDaSemana + 7) % 7));
    const semanas = Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, i) => somarDias(comeco, w * 7 + i)));
    const nomeDoMes = maiusculaNoComeco(mes.toLocaleDateString(codigo, { month: "long", year: "numeric" }));
    const diasDaSemana = semanas[0].map((d) => ({
        curto: d.toLocaleDateString(codigo, { weekday: "short" }).replace(/\.$/, ""),
        longo: d.toLocaleDateString(codigo, { weekday: "long" }),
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
    const fundoDaSeta = ({ hovered, pressed }) => [s.seta, quadrado, (hovered || pressed) && { backgroundColor: t.color.secondary }];
    const setaAntes = rtl ? "caret-right" : "caret-left", setaDepois = rtl ? "caret-left" : "caret-right";
    const nomeDaSeta = (passo, alvo) => {
        try {
            return new Intl.RelativeTimeFormat(codigo, { numeric: "auto" }).format(passo, "month");
        }
        catch {
            return alvo.toLocaleDateString(codigo, { month: "long", year: "numeric" });
        }
    };
    const nomeAntes = nomeDaSeta(-1, anterior);
    const nomeDepois = nomeDaSeta(1, seguinte);
    return (_jsxs(View, { testID: testID, children: [_jsxs(View, { style: [s.topo, noAparelho && { height: lado }], children: [_jsx(Text, { size: "sm", weight: 500, style: s.mes, accessibilityLiveRegion: "polite", role: "status", children: nomeDoMes }), _jsxs(View, { style: s.setas, children: [_jsx(Pressable, { role: "button", accessibilityLabel: maiusculaNoComeco(nomeAntes), disabled: semAnterior, "aria-disabled": semAnterior, onPress: () => verMes(anterior), style: fundoDaSeta, testID: testID ? `${testID}-anterior` : undefined, children: _jsx(View, { style: semAnterior ? { opacity: t.size.opacityDisabled } : undefined, children: _jsx(Icon, { name: setaAntes, size: "sm", color: t.color.primaryEmphasis }) }) }), _jsx(Pressable, { role: "button", accessibilityLabel: maiusculaNoComeco(nomeDepois), disabled: semSeguinte, "aria-disabled": semSeguinte, onPress: () => verMes(seguinte), style: fundoDaSeta, testID: testID ? `${testID}-seguinte` : undefined, children: _jsx(View, { style: semSeguinte ? { opacity: t.size.opacityDisabled } : undefined, children: _jsx(Icon, { name: setaDepois, size: "sm", color: t.color.primaryEmphasis }) }) })] })] }), _jsxs(View, { role: "grid", "aria-label": nomeDoMes, style: s.grade, ...aoTeclar, children: [_jsx(View, { role: "row", style: s.linha, children: diasDaSemana.map((d) => (_jsx(View, { role: "columnheader", "aria-label": d.longo, style: [s.diaDaSemana, noAparelho && { width: lado }], children: _jsx(Text, { size: "xs", weight: 500, tone: "muted", "aria-hidden": true, children: d.curto }) }, d.longo))) }), semanas.map((semana, w) => (_jsx(View, { role: "row", style: s.linha, children: semana.map((d, i) => {
                            const inicio = eIntervalo && mesmoDia(d, de), fim = eIntervalo && mesmoDia(d, ate);
                            const meio = !!(eIntervalo && de && ate && d > de && d < ate);
                            const escolhido = eIntervalo ? inicio || fim || meio : mesmoDia(d, valor);
                            const deFora = d.getMonth() !== mes.getMonth();
                            const deHoje = mesmoDia(d, hoje);
                            const bloqueado = fora(d);
                            const focavel = mesmoDia(d, foco);
                            const noMeio = meio && !deFora;
                            const fundo = noMeio ? undefined : escolhido ? (deFora ? t.color.secondary : t.color.primary)
                                : deHoje ? misturaOpaca(t.color.primary, t.color.secondary, 0.1) : undefined;
                            const letra = noMeio ? t.color.foreground : escolhido ? (deFora ? t.color.mutedForeground : t.color.primaryForeground)
                                : deHoje ? t.color.primaryEmphasis : deFora ? t.color.mutedForeground : t.color.foreground;
                            let faixaDaqui;
                            if (eIntervalo && !deFora && de) {
                                let a = de, b = ate;
                                if (!b && sobre && !mesmoDia(sobre, de))
                                    [a, b] = sobre < de ? [sobre, de] : [de, sobre];
                                if (a && b && !mesmoDia(a, b)) {
                                    if (mesmoDia(d, a))
                                        faixaDaqui = "depois";
                                    else if (mesmoDia(d, b))
                                        faixaDaqui = "antes";
                                    else if (d > a && d < b)
                                        faixaDaqui = "inteira";
                                }
                            }
                            const corDaFaixa = faixaDaqui && misturaOpaca(t.color.primary, t.color.secondary, 0.18);
                            return (_jsxs(View, { ...{ role: "gridcell" }, "aria-selected": escolhido, style: [s.celula, quadrado], children: [faixaDaqui === "inteira" && (i === 0 || i === 6) ? (_jsxs(_Fragment, { children: [_jsx(View, { "aria-hidden": true, style: [s.faixa, canto(t.size.radiusFull), { backgroundColor: corDaFaixa }] }), _jsx(View, { "aria-hidden": true, style: [s.faixa, i === 0 ? { start: lado / 2 } : { end: lado / 2 }, { backgroundColor: corDaFaixa }] })] })) : faixaDaqui ? (_jsx(View, { "aria-hidden": true, testID: testID ? `${testID}-faixa-${faixaDaqui}` : undefined, style: [s.faixa, faixaDaqui === "depois" ? { start: lado / 2 } : faixaDaqui === "antes" ? { end: lado / 2 } : null,
                                            { backgroundColor: corDaFaixa }] })) : null, _jsx(Pressable, { ref: (n) => { if (n)
                                            dias.current.set(chave(d), n);
                                        else
                                            dias.current.delete(chave(d)); }, role: "button", focusable: focavel, tabIndex: focavel ? 0 : -1, disabled: bloqueado, "aria-disabled": bloqueado, accessibilityLabel: d.toLocaleDateString(codigo, { weekday: "long", year: "numeric", month: "long", day: "numeric" }), ...(noAparelho ? { accessibilityState: { selected: escolhido, disabled: bloqueado } } : null), "aria-current": deHoje ? "date" : undefined, onPress: () => aoEscolher(d), onFocus: () => { if (!mesmoDia(d, foco))
                                            setFoco(d); if (eIntervalo)
                                            passar(d); }, ...(eIntervalo && !noAparelho ? { onHoverIn: () => passar(d), onHoverOut: sair } : null), testID: testID ? `${testID}-dia-${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` : undefined, style: ({ hovered, pressed }) => [
                                            s.dia, quadrado,
                                            fundo ? { backgroundColor: fundo } : (hovered || pressed) && !bloqueado ? { backgroundColor: t.color.secondary } : null,
                                            escolhido && { borderWidth: t.size.borderWidth, borderColor: "transparent" },
                                            deFora && !escolhido && { opacity: 0.5 },
                                            bloqueado && { opacity: t.size.opacityDisabled },
                                        ], children: _jsx(Text, { size: "sm", weight: 500, numeric: true, font: "ui", style: [{ color: letra }, bloqueado && { textDecorationLine: "line-through" }], children: d.getDate() }) })] }, chave(d)));
                        }) }, w)))] })] }));
}
