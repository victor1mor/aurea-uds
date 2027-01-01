import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Animated, Pressable, StyleSheet, View } from "react-native";
import { driverNativo, useReduceMotion } from "./movimento.js";
import { canto, comOpacidade, criarFolha, peleDoCartao, peleDoCartaoEscolhido, REACAO_AO_TOQUE, estadoAcessivel } from "./estilos.js";
import { FundoEmVolta, NaSuperficie } from "./superficie.js";
import { Text } from "./text.js";
import { useAltoContraste, useAureaTheme, useAureaTokens, SobreAMarca, TemaDentro } from "./theme.js";
const folha = criarFolha((t) => ({
    separador: { backgroundColor: t.color.border },
    separadorH: { height: t.size.borderWidth, width: "100%" },
    separadorV: { width: t.size.borderWidth, alignSelf: "stretch", minHeight: t.size.space5 },
    separadorRotulado: { flexDirection: "row", alignItems: "center", gap: t.size.space3, width: "100%" },
    separadorPedaco: { flex: 1, height: t.size.borderWidth, backgroundColor: t.color.border },
    stack: { flexDirection: "column", gap: t.size.space4 },
    cluster: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: t.size.space3 },
    clusterSemQuebra: { flexWrap: "nowrap" },
    grid: { flexDirection: "row", flexWrap: "wrap", gap: t.size.space4 },
    cardBase: peleDoCartao(t),
    card_base: { boxShadow: [...t.shadowLayers.shadowSm] },
    card_raised: { boxShadow: [...t.shadowLayers.shadowLg] },
    card_interactive: { borderColor: "transparent", boxShadow: [...t.shadowLayers.shadowSm] },
    card_inset: { backgroundColor: t.color.secondary, borderColor: "transparent" },
    card_outline: { backgroundColor: "transparent", borderColor: comOpacidade(t.color.foreground, 0.1) },
    card_selected: { ...peleDoCartaoEscolhido(t), boxShadow: [...t.shadowLayers.shadowSm] },
    card_danger: { borderColor: "transparent", backgroundColor: t.color.dangerBg, boxShadow: [...t.shadowLayers.shadowSm] },
    card_brand: { backgroundColor: t.color.primary, borderColor: "transparent" },
    card_contrast: { borderColor: "transparent", boxShadow: [...t.shadowLayers.shadowSm] },
    contrasteNoEscuro: { borderColor: "transparent" },
    comTraco: { paddingTop: t.size.cardPad + t.size.accentWidth - t.size.borderWidth },
    tracoCamada: {
        position: "absolute", top: -t.size.borderWidth, left: -t.size.borderWidth,
        right: -t.size.borderWidth, bottom: -t.size.borderWidth,
        ...canto(t.size.radiusCard), overflow: "hidden",
    },
    traco: {
        position: "absolute", top: t.size.accentWidth - t.size.radiusCard, left: -t.size.radiusCard,
        right: -t.size.radiusCard, bottom: -t.size.radiusCard * 2,
        borderWidth: t.size.radiusCard, ...canto(t.size.radiusCard * 2),
    },
    acaoDaMarca: { marginTop: t.size.space3 },
}));
function vaoDoGap(gap, medidas) {
    if (gap == null || gap === "normal")
        return false;
    const medida = gap === "tight" ? medidas.space2 : gap === "loose" ? medidas.space6 : medidas[`space${gap}`];
    return medida != null && { gap: medida };
}
const ALINHAR_COLUNA = { start: "flex-start", center: "center", end: "flex-end", stretch: "stretch" };
const JUSTIFICAR_COLUNA = { start: "flex-start", center: "center", end: "flex-end", between: "space-between" };
export function Stack({ align, justify, gap, style, ...rest }) {
    const t = useAureaTokens();
    const s = folha(t);
    return _jsx(View, { style: [s.stack, vaoDoGap(gap, t.size), align != null && { alignItems: ALINHAR_COLUNA[align] },
            justify != null && { justifyContent: JUSTIFICAR_COLUNA[justify] }, style], ...rest });
}
const ALINHAR = { start: "flex-start", center: "center", end: "flex-end", baseline: "baseline" };
const JUSTIFICAR = { start: "flex-start", center: "center", end: "flex-end", between: "space-between" };
export function Cluster({ align, justify, wrap, gap, style, ...rest }) {
    const t = useAureaTokens();
    const s = folha(t);
    return (_jsx(View, { style: [
            s.cluster,
            vaoDoGap(gap, t.size),
            align != null && { alignItems: ALINHAR[align] },
            justify != null && { justifyContent: JUSTIFICAR[justify] },
            wrap === false && s.clusterSemQuebra,
            style,
        ], ...rest }));
}
const REM_DA_COLUNA = { xs: 8, sm: 12, md: 15, lg: 20 };
export function Grid({ minColumnWidth: pedido = 240, columns, gap, style, children, onLayout, ...rest }) {
    const t = useAureaTokens();
    const s = folha(t);
    const minColumnWidth = typeof pedido === "number" ? pedido : REM_DA_COLUNA[pedido] * t.remInDp;
    const [largura, setLargura] = React.useState(null);
    const vaoPedido = vaoDoGap(gap, t.size);
    const plano = (StyleSheet.flatten([s.grid, vaoPedido, style]) ?? {});
    const vao = numero(plano.columnGap) ?? numero(plano.gap) ?? t.size.space4;
    const recuo = (numero(plano.paddingLeft) ?? numero(plano.paddingHorizontal) ?? numero(plano.padding) ?? 0)
        + (numero(plano.paddingRight) ?? numero(plano.paddingHorizontal) ?? numero(plano.padding) ?? 0)
        + (numero(plano.borderLeftWidth) ?? numero(plano.borderWidth) ?? 0)
        + (numero(plano.borderRightWidth) ?? numero(plano.borderWidth) ?? 0);
    const celula = React.useMemo(() => {
        const fixas = columns != null && columns > 0 ? Math.max(1, Math.floor(columns)) : null;
        if (largura == null || largura <= 0) {
            if (fixas)
                return { flexGrow: 1, flexShrink: 1, flexBasis: `${Math.floor(90 / fixas)}%`, maxWidth: `${100 / fixas}%`, minWidth: 0 };
            return { flexGrow: 0, flexShrink: 1, flexBasis: minColumnWidth, minWidth: minColumnWidth, maxWidth: "100%" };
        }
        const colunas = fixas ?? Math.max(1, Math.floor((largura + vao) / (minColumnWidth + vao)));
        const coluna = (largura - vao * (colunas - 1)) / colunas;
        return { flexGrow: 1, flexShrink: 1, flexBasis: Math.floor(coluna), maxWidth: coluna, minWidth: 0 };
    }, [largura, minColumnWidth, columns, vao]);
    return (_jsx(View, { style: [s.grid, vaoPedido, style], ...rest, onLayout: (e) => { setLargura(e.nativeEvent.layout.width - recuo); onLayout?.(e); }, children: React.Children.map(children, (filho) => {
            if (!React.isValidElement(filho))
                return filho;
            const proprio = filho.props.style;
            const estica = React.cloneElement(filho, { style: [{ flexGrow: 1 }, proprio] });
            return _jsx(View, { style: celula, children: estica });
        }) }));
}
const numero = (v) => (typeof v === "number" ? v : undefined);
const respiroDoSeparador = (t, spacing, vertical) => {
    if (!spacing || spacing === "none")
        return null;
    const v = spacing === "tight" ? t.size.space2 : spacing === "loose" ? t.size.space6 : t.size.space4;
    return vertical ? { marginHorizontal: v } : { marginVertical: v };
};
export function Separator({ orientation = "horizontal", label, spacing = "none", style, ...rest }) {
    const t = useAureaTokens();
    const s = folha(t);
    if (label != null) {
        return (_jsxs(View, { style: [s.separadorRotulado, respiroDoSeparador(t, spacing, false), style], ...rest, children: [_jsx(View, { style: s.separadorPedaco }), typeof label === "string"
                    ? _jsx(Text, { size: "sm", tone: "muted", children: label })
                    : label, _jsx(View, { style: s.separadorPedaco })] }));
    }
    return (_jsx(View, { style: [s.separador, orientation === "vertical" ? s.separadorV : s.separadorH, respiroDoSeparador(t, spacing, orientation === "vertical"), style], ...rest }));
}
export function Card(props) {
    if (props.variant === "contrast") {
        return (_jsx(NaSuperficie.Provider, { value: true, children: _jsx(FundoEmVolta.Provider, { value: "cartao", children: _jsx(TemaDentro, { tema: "dark", children: _jsx(SobreAMarca.Provider, { value: null, children: _jsx(CorpoDoCartao, { ...props }) }) }) }) }));
    }
    if (props.variant === "outline")
        return _jsx(CorpoDoCartao, { ...props });
    if (props.variant === "inset")
        return _jsx(FundoEmVolta.Provider, { value: "inset", children: _jsx(CorpoDoCartao, { ...props }) });
    const fundo = props.variant === "danger" ? "erro" : props.variant === "selected" || props.variant === "brand" ? "outro" : "cartao";
    return (_jsx(NaSuperficie.Provider, { value: true, children: _jsx(FundoEmVolta.Provider, { value: fundo, children: _jsx(CorpoDoCartao, { ...props }) }) }));
}
const criarPressionavel = () => Animated.createAnimatedComponent(Pressable);
let pressionavelAnimado = null;
const COR_DO_TRACO = {
    brand: "primary", success: "success", info: "info", warning: "warning", danger: "destructive",
};
const MARCA_DO_TRACO = { dataSet: { aureaAccent: "true" } };
function marcaDoCartao(outline, alto) {
    if (!outline && !alto)
        return null;
    return { dataSet: { ...(outline ? { aureaCard: "outline" } : null), ...(alto ? { aureaContrast: "high" } : null) } };
}
function CorpoDoCartao({ variant, accent, style, ...rest }) {
    const t = useAureaTokens();
    const { theme: temaDoApp } = useAureaTheme();
    const s = folha(t);
    const { action, children, onPress, disabled, lift, ...resto } = rest;
    const levanta = !!lift && onPress != null && !disabled;
    const reduzir = useReduceMotion();
    const [levantado, setLevantado] = React.useState(false);
    const sobe = React.useRef(new Animated.Value(0)).current;
    React.useEffect(() => {
        if (!levanta)
            return;
        if (reduzir !== false) {
            sobe.setValue(0);
            return;
        }
        const a = Animated.spring(sobe, { toValue: levantado ? 1 : 0, ...t.spring.springFirm, useNativeDriver: driverNativo() });
        a.start();
        return () => a.stop();
    }, [levantado, levanta, reduzir]);
    const contorno = variant === "contrast" && temaDoApp === "dark" ? s.contrasteNoEscuro : null;
    const altoContraste = useAltoContraste() ? { borderColor: t.color.inputStrong } : null;
    const traco = accent == null ? null : (_jsx(View, { pointerEvents: "none", collapsable: false, style: s.tracoCamada, children: _jsx(View, { style: [s.traco, { borderColor: t.color[COR_DO_TRACO[accent]] }], ...MARCA_DO_TRACO }) }));
    if (onPress != null && levanta) {
        const pele = variant ?? "interactive";
        const Raiz = (pressionavelAnimado ??= criarPressionavel());
        return (_jsxs(Raiz, { onPress: onPress, onPressIn: () => setLevantado(true), onPressOut: () => setLevantado(false), accessibilityRole: "button", ...estadoAcessivel({ disabled: false }), style: [
                s.cardBase, s[`card_${pele}`], contorno, altoContraste, traco != null && s.comTraco,
                levantado && { boxShadow: [...t.shadowLayers.shadowMd] },
                { transform: [{ translateY: sobe.interpolate({ inputRange: [0, 1], outputRange: [0, -t.size.space1] }) }] },
                style,
            ], ...marcaDoCartao(pele === "outline", altoContraste != null), ...resto, children: [traco, children] }));
    }
    if (onPress != null) {
        const pele = variant ?? "interactive";
        return (_jsxs(Pressable, { onPress: onPress, disabled: disabled, accessibilityRole: "button", ...estadoAcessivel({ disabled: !!disabled }), style: ({ pressed: tocando }) => [
                s.cardBase, s[`card_${pele}`], contorno, altoContraste, traco != null && s.comTraco,
                tocando && REACAO_AO_TOQUE.pressionado, disabled && REACAO_AO_TOQUE.inerte,
                style,
            ], ...marcaDoCartao(pele === "outline", altoContraste != null), ...resto, children: [traco, children] }));
    }
    const corpo = (_jsxs(_Fragment, { children: [traco, children, action != null && _jsx(View, { style: s.acaoDaMarca, children: action })] }));
    const pele = (_jsx(View, { style: [s.cardBase, s[`card_${variant ?? "base"}`], contorno, altoContraste, traco != null && s.comTraco, style], ...marcaDoCartao(variant === "outline", altoContraste != null), ...resto, children: corpo }));
    return variant === "brand"
        ? _jsx(SobreAMarca.Provider, { value: { tinta: t.color.primaryForeground, fundo: t.color.primary }, children: pele })
        : pele;
}
