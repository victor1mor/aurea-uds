import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { PanResponder, Pressable, View } from "react-native";
import Svg, { Circle, ClipPath, Defs, G, Line, Path, Rect, Text as SvgText } from "react-native-svg";
import { canto, criarFolha, estadoAcessivel } from "./estilos.js";
import { Text } from "./text.js";
import { useAureaStrings, useAureaTokens } from "./theme.js";
import { useDadosQueAndam } from "./vida-dados.js";
import { cascata, usePosicaoQueDesliza } from "./vida-graficos.js";
const ALTURA = 220;
const CALHA = { esquerda: 44, direita: 8, topo: 8, baixo: 24 };
const folha = criarFolha((t) => ({
    caixa: { gap: t.size.space2 },
    legenda: {
        flexDirection: "row", flexWrap: "wrap", justifyContent: "center",
        gap: t.size.space1, columnGap: t.size.space4,
    },
    chave: { flexDirection: "row", alignItems: "center", gap: t.size.space2 },
    amostra: {
        flexGrow: 0, flexShrink: 0,
        width: 9, height: 9, ...canto(t.size.radiusSm),
    },
    valores: { gap: t.size.space1 },
    linhaDeValor: { flexDirection: "row", alignItems: "center", gap: t.size.space2 },
    nomeDoValor: { flexShrink: 0, maxWidth: "45%" },
    valor: { flex: 1, minWidth: 0 },
    vazio: { height: ALTURA, alignItems: "center", justifyContent: "center" },
}));
const ORDEM = ["chart2", "chart4", "chart1", "chart5", "chart3"];
function barra(x, y, largura, altura, paraBaixo) {
    const r = Math.min(4, largura / 2, altura);
    const [base, ponta] = paraBaixo ? [y, y + altura] : [y + altura, y];
    const antes = paraBaixo ? ponta - r : ponta + r;
    const sentido = paraBaixo ? 0 : 1;
    return `M${x} ${base}V${antes}A${r} ${r} 0 0 ${sentido} ${x + r} ${ponta}H${x + largura - r}`
        + `A${r} ${r} 0 0 ${sentido} ${x + largura} ${antes}V${base}Z`;
}
function regua(valores, marcas) {
    const cru = valores.filter((v) => Number.isFinite(v));
    if (cru.length === 0)
        return { min: 0, max: 1, passos: [0, 1] };
    let min = Math.min(...cru);
    let max = Math.max(...cru);
    if (min > 0)
        min = 0;
    if (max < 0)
        max = 0;
    if (min === max) {
        max = min + 1;
    }
    const n = Math.max(1, marcas);
    const passos = Array.from({ length: n + 1 }, (_, i) => min + ((max - min) * i) / n);
    return { min, max, passos };
}
const padrao = (v) => Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100);
export function Chart({ labels, series, label, mark = "line", height = ALTURA, yTicks = 4, formatValue = padrao, showLegend, showValues = true, onSelect, selectedIndex, endDot, style, testID, }) {
    const t = useAureaTokens();
    const s = folha(t);
    const strings = useAureaStrings();
    const [tocado, setTocado] = React.useState(null);
    const [larguraMedida, setLargura] = React.useState(0);
    const nome = label ?? strings.chartLabel;
    const selecionado = selectedIndex ?? tocado;
    const comLegenda = series.length >= 2 ? true : (showLegend ?? false);
    const cores = React.useMemo(() => series.map((serie, i) => serie.color ?? t.color[ORDEM[i % ORDEM.length]] ?? t.color.primary), [series, t.color]);
    const todos = React.useMemo(() => series.flatMap((serie) => serie.data.filter((v) => v != null)), [series]);
    const { min, max, passos } = React.useMemo(() => regua(todos, yTicks), [todos, yTicks]);
    const dadosVivos = React.useMemo(() => series.map((serie) => serie.data), [series]);
    const vivo = useDadosQueAndam(dadosVivos, larguraMedida > 0);
    const idDoRecorte = React.useId().replace(/:/g, "");
    const valido = selecionado != null && selecionado >= 0 && selecionado < labels.length ? selecionado : null;
    const cursor = usePosicaoQueDesliza(valido);
    const faixaDoArrasto = React.useRef(null);
    const arrasto = React.useRef({ esquerda: 0, faixa: 0, n: 0, ultimo: -1, tocar: (_) => { } });
    const responder = React.useMemo(() => PanResponder.create({
        onMoveShouldSetPanResponderCapture: (_e, g) => Math.abs(g.dx) > 4 && Math.abs(g.dx) > Math.abs(g.dy),
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
            arrasto.current.ultimo = -1;
            faixaDoArrasto.current?.measureInWindow?.((x) => { arrasto.current.esquerda = x; });
        },
        onPanResponderMove: (_e, g) => {
            const a = arrasto.current;
            if (a.faixa <= 0 || a.n === 0)
                return;
            const i = Math.min(a.n - 1, Math.max(0, Math.floor((g.moveX - a.esquerda) / a.faixa)));
            if (i !== a.ultimo) {
                a.ultimo = i;
                a.tocar(i);
            }
        },
    }), []);
    if (labels.length === 0 || series.length === 0) {
        return (_jsx(View, { style: [s.vazio, style], testID: testID, children: _jsx(Text, { size: "sm", tone: "muted", children: strings.dataEmpty }) }));
    }
    const largura = larguraMedida;
    const areaL = Math.max(0, largura - CALHA.esquerda - CALHA.direita);
    const areaA = Math.max(0, height - CALHA.topo - CALHA.baixo);
    const faixa = labels.length > 0 ? areaL / labels.length : 0;
    const x = (i) => CALHA.esquerda + faixa * i + faixa / 2;
    const escalaDe = vivo.de ? regua(vivo.de.flatMap((d) => d.filter((v) => v != null)), yTicks) : null;
    const eMin = escalaDe ? escalaDe.min + (min - escalaDe.min) * vivo.f : min;
    const eMax = escalaDe ? escalaDe.max + (max - escalaDe.max) * vivo.f : max;
    const y = (v) => CALHA.topo + areaA - ((v - eMin) / (eMax - eMin)) * areaA;
    const naArea = (v) => { const yy = y(v); return yy >= CALHA.topo - 1 && yy <= CALHA.topo + areaA + 1; };
    const caminho = (n, fechar) => {
        const dados = vivo.nascendo ? series[n].data : series[n].data.map((_, i) => vivo.valor(n, i));
        let d = "";
        let aberto = false;
        dados.forEach((v, i) => {
            if (v == null) {
                if (aberto && fechar)
                    d += ` L ${x(i - 1)} ${y(min)} Z`;
                aberto = false;
                return;
            }
            if (!aberto) {
                d += `${fechar ? ` M ${x(i)} ${y(min)} L` : " M"} ${x(i)} ${y(v)}`;
                aberto = true;
            }
            else {
                d += ` L ${x(i)} ${y(v)}`;
            }
        });
        if (aberto && fechar) {
            const ultimo = dados.length - 1 - [...dados].reverse().findIndex((v) => v != null);
            d += ` L ${x(ultimo)} ${y(min)} Z`;
        }
        return d.trim();
    };
    const tocar = (i) => { setTocado(i); onSelect?.(i); };
    arrasto.current = { ...arrasto.current, faixa, n: labels.length, tocar };
    return (_jsxs(View, { style: [s.caixa, style], testID: testID, children: [_jsxs(View, { onLayout: (e) => setLargura(e.nativeEvent.layout.width), style: { height }, children: [largura > 0 ? (_jsx(View, { accessible: true, accessibilityRole: "image", accessibilityLabel: nome, children: _jsxs(Svg, { width: largura, height: height, testID: testID ? `${testID}-svg` : undefined, children: [vivo.nascendo ? (_jsx(Defs, { children: _jsx(ClipPath, { id: idDoRecorte, children: _jsx(Rect, { x: 0, y: 0, width: CALHA.esquerda + areaL * vivo.f + CALHA.direita, height: height }) }) })) : null, _jsx(G, { children: passos.map((v, i) => !naArea(v) ? null : (_jsx(Line, { x1: CALHA.esquerda, y1: y(v), x2: largura - CALHA.direita, y2: y(v), stroke: t.color.border, strokeWidth: t.size.borderWidth }, `g${i}`))) }), _jsxs(G, { children: [passos.map((v, i) => !naArea(v) ? null : (_jsx(SvgText, { x: CALHA.esquerda - 6, y: y(v) + 4, textAnchor: "end", fontSize: t.size.textSm, fontFamily: t.font.ui[400], fill: t.color.mutedForeground, children: formatValue(v) }, `ty${i}`))), labels.map((rotulo, i) => (_jsx(SvgText, { x: x(i), y: height - 6, textAnchor: "middle", fontSize: t.size.textSm, fontFamily: t.font.ui[400], fill: t.color.mutedForeground, children: rotulo }, `tx${i}`)))] }), series.map((serie, n) => {
                                    const marca = serie.mark ?? mark;
                                    const cor = cores[n];
                                    if (marca === "bar") {
                                        const barras = series.filter((z) => (z.mark ?? mark) === "bar").length;
                                        const ordem = series.filter((z) => (z.mark ?? mark) === "bar").indexOf(serie);
                                        const larguraBarra = Math.max(1, (faixa * 0.7) / barras - 2);
                                        return (_jsx(G, { children: serie.data.map((dado, i) => {
                                                const v = vivo.nascendo ? (dado == null ? null : dado * cascata(vivo.f, i, labels.length, t.spring.springSmooth)) : vivo.valor(n, i);
                                                return v == null ? null : (_jsx(Path, { d: barra(x(i) - (faixa * 0.7) / 2 + ordem * (larguraBarra + 2), Math.min(y(v), y(0)), larguraBarra, Math.max(1, Math.abs(y(v) - y(0))), v < 0), fill: cor }, i));
                                            }) }, n));
                                    }
                                    return (_jsxs(G, { clipPath: vivo.nascendo ? `url(#${idDoRecorte})` : undefined, children: [marca === "area" ? (_jsx(Path, { d: caminho(n, true), fill: cor, fillOpacity: 0.15 })) : null, _jsx(Path, { d: caminho(n, false), stroke: cor, strokeWidth: 2, fill: "none", strokeLinecap: "round", strokeLinejoin: "round" }), endDot ? (() => {
                                                const u = serie.data.length - 1 - [...serie.data].reverse().findIndex((d) => d != null);
                                                const vu = u >= 0 && u < serie.data.length ? (vivo.nascendo ? serie.data[u] : vivo.valor(n, u)) : null;
                                                const r = vivo.nascendo ? 4 * Math.min(1, Math.max(0, (vivo.f - 0.85) / 0.15)) : 4;
                                                return vu == null || r <= 0 ? null
                                                    : _jsx(Circle, { cx: x(u), cy: y(vu), r: r, fill: cor, stroke: t.color.card, strokeWidth: 2 });
                                            })() : null] }, n));
                                }), cursor != null && valido != null ? (_jsxs(G, { children: [_jsx(Line, { x1: x(cursor), y1: CALHA.topo, x2: x(cursor), y2: CALHA.topo + areaA, stroke: t.color.borderStrong, strokeWidth: t.size.borderWidth }), series.map((serie, n) => {
                                            const a = Math.floor(cursor), b = Math.min(labels.length - 1, Math.ceil(cursor));
                                            const va = serie.data[a], vb = serie.data[b];
                                            const v = va == null || vb == null ? (cursor === valido ? serie.data[valido] : null) : va + (vb - va) * (cursor - a);
                                            return v == null ? null : (_jsx(Circle, { cx: x(cursor), cy: y(v), r: 4, fill: cores[n], stroke: t.color.card, strokeWidth: 2 }, n));
                                        })] })) : null] }) })) : null, largura > 0 ? (_jsx(View, { ref: (no) => { faixaDoArrasto.current = no; }, ...responder.panHandlers, style: { position: "absolute", left: CALHA.esquerda, top: CALHA.topo,
                            width: areaL, height: areaA, flexDirection: "row" }, children: labels.map((rotulo, i) => (_jsx(Pressable, { onPress: () => tocar(i), accessibilityRole: "button", ...estadoAcessivel({ selected: selecionado === i }, "button"), accessibilityLabel: [
                                rotulo,
                                ...series.map((serie) => {
                                    const v = serie.data[i];
                                    return v == null ? null : `${serie.name}: ${formatValue(v)}`;
                                }).filter(Boolean),
                            ].join(", "), style: { flex: 1 }, testID: testID ? `${testID}-ponto-${i}` : undefined }, i))) })) : null] }), comLegenda ? _jsx(ChartLegend, { series: series, colors: cores }) : null, showValues && selecionado != null && selecionado >= 0 && selecionado < labels.length ? (_jsxs(View, { style: s.valores, children: [_jsx(Text, { size: "sm", weight: 600, children: labels[selecionado] }), series.map((serie, n) => {
                        const v = serie.data[selecionado];
                        return v == null ? null : (_jsxs(View, { style: s.linhaDeValor, children: [_jsx(View, { style: [s.amostra, { backgroundColor: cores[n] }] }), _jsx(Text, { size: "sm", tone: "muted", style: s.nomeDoValor, children: serie.name }), _jsx(Text, { size: "sm", style: s.valor, children: formatValue(v) })] }, n));
                    })] })) : null] }));
}
export function ChartLegend({ series, colors, style, testID }) {
    const t = useAureaTokens();
    const s = folha(t);
    return (_jsx(View, { accessibilityRole: "list", style: [s.legenda, style], testID: testID, children: series.map((serie, n) => (_jsxs(View, { role: "listitem", accessible: true, accessibilityLabel: serie.name, style: s.chave, children: [_jsx(View, { style: [s.amostra, {
                            backgroundColor: serie.color ?? colors?.[n]
                                ?? t.color[ORDEM[n % ORDEM.length]] ?? t.color.primary,
                        }] }), _jsx(Text, { size: "xs", tone: "muted", children: serie.name })] }, n))) }));
}
