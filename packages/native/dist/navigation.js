import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Animated, Easing, Modal, Pressable, ScrollView, View, useWindowDimensions, } from "react-native";
import { SafeAreaInsetsContext, initialWindowMetrics } from "react-native-safe-area-context";
import { useAnotarBottomNav } from "./barranav.js";
import { Avatar, Badge, coresDaCategoria } from "./display.js";
import { juntarAvisos, canto, comOpacidade, criarFolha, estadoAcessivel, fioDoEscolhido, misturaOpaca, aroDoEstilo, fundoDaPele, marcaDoEstilo, peleDoAtual, preenchimento, dentroDaBorda } from "./estilos.js";
import { marcaHC, useRegraDoAltoContraste } from "./altocontraste.js";
import { NaSuperficie } from "./superficie.js";
import { Icon } from "./icon.js";
import { Card } from "./layout.js";
import { FilaRolante } from "./rolagem.js";
import { IndicadorQueDesliza, useFilaQueDesliza } from "./deslize.js";
import { driverNativo, useReduceMotion, textoDeNo, useAnuncioNoIPhone } from "./movimento.js";
import { useAlturaQueSegue, useEntradaDeLado, useSobeQuandoMuda } from "./vida.js";
import { Text } from "./text.js";
import { ForaDaMarca, useAureaStrings, useAureaTokens, useDirecaoRtl, useTokensDoApp } from "./theme.js";
import { IconButton } from "./actions.js";
import { abrirEndereco } from "./endereco.js";
import { breakpoints } from "@aurea-uds/tokens/native";
const SEM_RECUO = { top: 0, right: 0, bottom: 0, left: 0 };
const BOLINHA = 32;
const folha = criarFolha((t) => ({
    topo: {
        flexDirection: "row", alignItems: "center", justifyContent: "space-between",
        gap: t.size.space4, minHeight: t.size.topbarHeight,
    },
    marcaDoTopo: { flexShrink: 1, minWidth: 0 },
    topo_floating: {
        marginHorizontal: t.size.space4, marginTop: t.size.space4,
        paddingVertical: dentroDaBorda(t, t.size.space2), paddingHorizontal: dentroDaBorda(t, t.size.space4),
        borderWidth: t.size.borderWidth, borderColor: "transparent",
        ...canto(t.size.radiusCard), backgroundColor: t.color.card,
    },
    topo_flush: { paddingVertical: t.size.space2, paddingHorizontal: t.size.space5,
        backgroundColor: t.color.background },
    topo_recuo_page: { paddingHorizontal: t.size.space4 },
    topo_recuo_none: { paddingHorizontal: 0 },
    topo_pill: {
        alignSelf: "center", marginTop: t.size.space4, justifyContent: "flex-start",
        gap: t.size.space2, padding: dentroDaBorda(t, t.size.space2),
        borderWidth: t.size.borderWidth, borderColor: "transparent",
        ...canto(t.size.radiusControl), backgroundColor: t.color.card,
    },
    topoEmColuna: { flexDirection: "column", alignItems: "stretch", justifyContent: "flex-start", gap: t.size.space1 },
    linhaDoTopo: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: t.size.space4 },
    paraOFim: { marginStart: "auto" },
    linksDoTopo: { flexDirection: "row", alignItems: "center", gap: t.size.space4 },
    linkDoTopo: { minHeight: t.size.targetMin, justifyContent: "center" },
    linkDoMenu: { alignSelf: "stretch", alignItems: "flex-start" },
    acoesDoTopo: { flexDirection: "row", alignItems: "center", gap: t.size.space2 },
    acoesDoTopoSm: { gap: t.size.space1 + t.size.space05 },
    pilulaLarga: {
        alignSelf: "stretch", marginTop: 0, backgroundColor: "transparent", borderWidth: 0,
        paddingTop: t.size.space3 + t.size.space05, paddingHorizontal: t.size.space4, paddingBottom: 0,
    },
    capsulaLarga: {
        minHeight: t.size.topbarHeight, gap: t.size.space3, paddingLeft: t.size.space5, paddingRight: t.size.space2,
        ...canto(t.size.radiusControl), backgroundColor: t.color.card,
        ...(t.shadowLayers.shadowMd ? { boxShadow: [...t.shadowLayers.shadowMd] } : null),
    },
    divisoriaDoTopo: { position: "absolute", left: 0, right: 0, bottom: 0, height: t.size.borderWidth, backgroundColor: t.color.border },
    faixaDasAreas: { flexDirection: "row", alignItems: "center", gap: t.size.space4 },
    areasRolam: { flexGrow: 1, flexShrink: 1, minWidth: 0 },
    areas: { flexDirection: "row", alignItems: "flex-end", gap: t.size.space1 },
    area: {
        minHeight: t.size.targetMin, flexDirection: "row", alignItems: "flex-end", gap: t.size.space2,
        paddingHorizontal: t.size.space1, paddingBottom: t.size.space2 + t.size.focusWidth,
    },
    fioDaArea: { position: "absolute", left: 0, right: 0, bottom: 0, height: t.size.focusWidth, backgroundColor: t.color.primary },
    foraDoMenu: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 },
    menuDoTopo: { position: "absolute", backgroundColor: t.color.background },
    mioloDoMenu: { padding: t.size.space4, gap: t.size.space2 },
    divisaoDoMenu: { marginTop: t.size.space2, height: t.size.borderWidth, backgroundColor: preenchimento(t, 2) },
    acoesDoMenu: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: t.size.space2, paddingTop: t.size.space2 },
    barra: {
        flexDirection: "row", gap: t.size.space1, padding: t.size.space1,
        borderWidth: t.size.borderWidth, borderColor: "transparent",
    },
    barra_flutuante: {
        position: "absolute", bottom: 0, zIndex: t.size.zSticky, margin: t.size.space4,
        ...canto(t.size.radiusControl), backgroundColor: t.color.card,
        boxShadow: [...t.shadowLayers.shadowMd],
    },
    barra_edge: {
        position: "relative", margin: 0, paddingHorizontal: 0, ...canto(0), backgroundColor: t.color.background,
        borderWidth: 0, borderTopWidth: t.size.borderWidth,
    },
    barra_cheia: { left: 0, right: 0 },
    barra_content: { alignSelf: "center" },
    aba: {
        flex: 1, minWidth: 0, alignItems: "center", justifyContent: "center",
        gap: 0, minHeight: t.size.controlHLg,
        paddingHorizontal: t.size.space1, paddingVertical: t.size.space05,
        ...canto(t.size.radiusControl),
    },
    aba_content: {
        flexGrow: 0, flexShrink: 1, flexBasis: "auto",
        minWidth: t.size.controlHLg, paddingHorizontal: t.size.space3,
    },
    marca: { position: "relative", alignItems: "center", justifyContent: "center",
        width: t.size.space8, height: t.size.space8, ...canto(t.size.radiusControl) },
    marcaRedonda: { width: t.size.iconLg + t.size.space1, height: t.size.iconLg + t.size.space1,
        marginVertical: -t.size.space05, ...canto(t.size.radiusFull) },
    contador: { position: "absolute", top: -t.size.space05, right: -t.size.space05 },
    aba_disco: { paddingHorizontal: 0, paddingVertical: 0 },
    disco: {
        alignItems: "center", justifyContent: "center", gap: 0,
        minWidth: 56, maxWidth: "100%", ...canto(t.size.radiusFull),
        paddingHorizontal: t.size.space2, paddingVertical: t.size.space05,
    },
    marcaCapsula: { width: 56, height: t.size.iconLg + t.size.space1, marginVertical: -t.size.space05, ...canto(t.size.radiusFull) },
    contadorCapsula: { right: (56 - (t.size.iconLg + t.size.space1)) / 2 - t.size.space05 },
    aba_capsula_content: { paddingHorizontal: t.size.space1 },
    aba_expande: {
        flexDirection: "row", gap: t.size.space2, paddingVertical: 0, paddingHorizontal: 0,
        minHeight: t.size.targetMin, minWidth: t.size.targetMin,
    },
    aba_expande_outro_content: { flexGrow: 0, flexShrink: 0, flexBasis: "auto", width: t.size.targetMin },
    aba_expande_escolhido: {
        flexGrow: 0, flexShrink: 0, flexBasis: "auto",
        width: t.size.iconLg + t.size.space2 + t.size.space20 + t.size.space3 * 2,
        paddingHorizontal: t.size.space3, backgroundColor: t.color.primary,
    },
    marcaExpande: { width: t.size.iconLg },
    rotuloEscondido: { position: "absolute", opacity: 0 },
    lista: { gap: t.size.space05 },
    linha: {
        flexDirection: "row", alignItems: "center", gap: t.size.space3, width: "100%",
        paddingHorizontal: t.size.space4,
        ...canto(t.size.radiusCard - t.size.space1),
    },
    linhaMiolo: {
        flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: t.size.space3,
        paddingVertical: t.size.space4,
    },
    linhaTexto: { flex: 1, minWidth: 0 },
    sinais: { flexDirection: "row", alignItems: "center", gap: t.size.space1 },
    listaGrande: { gap: t.size.space1 },
    linhaGrande: { paddingHorizontal: t.size.space2, gap: t.size.space4, ...canto(t.size.radiusControl) },
    linhaMioloGrande: { paddingVertical: t.size.space2, gap: t.size.space4, minHeight: t.size.space10 + 2 * t.size.space2 },
    circuloDaLinha: {
        width: t.size.space10, height: t.size.space10, alignItems: "center", justifyContent: "center",
        ...canto(t.size.radiusFull), backgroundColor: preenchimento(t, 2),
    },
    abas: {
        flexDirection: "row", gap: t.size.space1, paddingHorizontal: t.size.space1,
        ...canto(t.size.radiusControl),
        backgroundColor: t.color.muted,
    },
    toqueDaAba: { paddingVertical: t.size.space1, justifyContent: "center" },
    abaDeTab: {
        flexDirection: "row", alignItems: "center", justifyContent: "center",
        gap: t.size.space1 + t.size.space05,
        paddingHorizontal: t.size.space3, paddingVertical: t.size.space1 + t.size.space05,
        ...canto(t.size.radiusControl),
    },
    abaDeTabAtiva: { backgroundColor: t.color.primary },
    abasSecundarias: {
        flexDirection: "row", gap: t.size.space1,
        borderBottomWidth: t.size.borderWidth, borderColor: "transparent",
    },
    filaSecundariaComFio: { borderBottomWidth: t.size.borderWidth, borderColor: preenchimento(t, 2) },
    abasSecundariasSemBorda: { borderBottomWidth: 0 },
    abaSecundaria: {
        flexGrow: 1,
        alignItems: "center", justifyContent: "center", minHeight: t.size.targetMin ?? 44,
        paddingHorizontal: t.size.space3, paddingVertical: t.size.space2 + t.size.space05,
    },
    fioDaAba: fioDoEscolhido(t),
    painel: { marginTop: t.size.space2 },
    raizEmPe: { flexDirection: "row", alignItems: "flex-start", gap: t.size.space2 },
    abasEmPe: { flexDirection: "column", alignItems: "stretch", gap: 0, ...canto(t.size.radiusLg) },
    abasEmPeSecundarias: { flexDirection: "column", alignItems: "stretch", borderBottomWidth: 0 },
    abaEmPe: { alignItems: "flex-start" },
    fioDaAbaEmPe: { left: t.size.space3, right: t.size.space3 },
    ladoDoPainel: { flex: 1, minWidth: 0 },
    painelEmPe: { marginTop: 0 },
    trilha: { flexDirection: "row" },
    trilhaComNomeEmbaixo: { flexWrap: "wrap" },
    reguaDosNomes: { position: "absolute", top: 0, start: 0, end: 0, height: 0, overflow: "hidden", opacity: 0, alignItems: "flex-start" },
    linhaDoNomeAtual: { width: "100%", alignItems: "flex-start" },
    nomeAtual: { alignItems: "center" },
    passo: { flex: 1, alignItems: "center" },
    passoItem: { flex: 1 },
    passoDentro: { alignItems: "center" },
    bolinha: {
        width: BOLINHA, height: BOLINHA, marginBottom: t.size.space2,
        alignItems: "center", justifyContent: "center", ...canto(t.size.radiusFull),
        borderWidth: t.size.borderWidth, borderColor: "transparent",
        backgroundColor: misturaOpaca(t.color.foreground, t.color.background, 0.2),
    },
    trilhaEmPe: { flexDirection: "column" },
    passoEmPe: { flexDirection: "row", alignItems: "flex-start", gap: t.size.space3, paddingBottom: t.size.space6 },
    passoEmPeUltimo: { paddingBottom: 0 },
    bolinhaEmPe: { marginBottom: 0 },
    textoEmPe: { flex: 1, minWidth: 0 },
    nomeEmPe: { minHeight: BOLINHA, justifyContent: "center" },
    linhaEmPe: {
        position: "absolute", top: BOLINHA, bottom: 0, start: BOLINHA / 2 - t.size.borderWidth, width: t.size.borderWidth * 2,
    },
    linhaDeitada: {
        position: "absolute", top: BOLINHA / 2 - t.size.borderWidth, start: "50%", width: "100%", height: t.size.borderWidth * 2,
    },
    caminho: { flexDirection: "row", flexWrap: "wrap", rowGap: t.size.space2 },
    trilhoDoCaminho: {
        position: "absolute", top: (t.size.controlHXl + t.size.space1 + t.size.space05 - t.size.space2) / 2,
        height: t.size.space2, ...canto(t.size.radiusFull), backgroundColor: preenchimento(t, 2),
    },
    celulaDoCaminho: {
        height: t.size.controlHXl + t.size.space1 + t.size.space05, paddingHorizontal: t.size.space05,
        alignItems: "center", justifyContent: "center",
    },
    toqueDoCaminho: { ...canto(t.size.radiusFull) },
    bolinhaDoCaminho: {
        width: t.size.controlHXl, height: t.size.controlHXl, alignItems: "center", justifyContent: "center",
        ...canto(t.size.radiusFull), backgroundColor: t.color.card, boxShadow: [...t.shadowLayers.shadowSm],
    },
    bolinhaDoCaminhoAtual: {
        width: t.size.controlHXl + t.size.space1 + t.size.space05, height: t.size.controlHXl + t.size.space1 + t.size.space05,
        backgroundColor: t.color.foreground,
    },
    pontaDoCaminho: {
        height: t.size.controlHXl, minWidth: t.size.controlHXl, paddingHorizontal: t.size.space3,
        alignItems: "center", justifyContent: "center", ...canto(t.size.radiusFull),
    },
    barraDeEtapas: { flexDirection: "row", alignItems: "center", gap: t.size.space4 },
    partesDaBarra: { flex: 1, flexDirection: "row", gap: t.size.space1 + t.size.space05 },
    barraEmPilha: { gap: t.size.space3 },
    topoDaBarra: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: t.size.space4 },
    partesEmLinha: { flexDirection: "row", gap: t.size.space1 + t.size.space05 },
    itemDaBarra: { flex: 1 },
    toqueDaBarra: { minHeight: t.size.targetMin, justifyContent: "center" },
    parteDaBarra: { height: t.size.space3, ...canto(t.size.radiusFull), backgroundColor: preenchimento(t, 2) },
}));
export function BottomNav({ items, current, variant = "floating", indicator = "capsule", width = "full", label, currentStyle, style, ...rest }) {
    const t = useAureaTokens();
    const s = folha(t);
    const strings = useAureaStrings();
    const inset = React.useContext(SafeAreaInsetsContext) ?? initialWindowMetrics?.insets ?? SEM_RECUO;
    const redondo = indicator.startsWith("circle");
    const disco = indicator === "circle-bold";
    const capsula = indicator === "capsule";
    const expande = indicator === "expand";
    const anotar = useAnotarBottomNav();
    const flutua = variant !== "edge";
    const justa = flutua && width === "content";
    const pele = peleDoAtual(t, currentStyle);
    const naBarra = !!pele?.barra;
    const pinta = (p) => [fundoDaPele(p), p.aro ? { boxShadow: [aroDoEstilo(t, p.aro)] } : null];
    return (_jsx(View, { accessibilityLabel: label ?? strings.bottomNavLabel, 
        onLayout: anotar == null ? undefined : (e) => anotar(flutua ? e.nativeEvent.layout.height + t.size.space4 * 2 + inset.bottom : 0), style: [
            s.barra, flutua ? [s.barra_flutuante, justa ? s.barra_content : s.barra_cheia] : s.barra_edge,
            naBarra && { backgroundColor: t.color.primary },
            flutua
                ? { paddingBottom: t.size.space1, marginBottom: t.size.space4 + inset.bottom }
                : { paddingBottom: Math.max(t.size.space1, inset.bottom) },
            style,
        ], ...marcaDoEstilo("currentStyle", currentStyle), ...rest, children: items.map((it) => {
            const ativo = it.id === current;
            const pintaPele = ativo && pele != null && indicator !== "none";
            const nomeForaDaForma = (redondo && !disco) || capsula;
            const corDoTexto = !ativo ? (naBarra ? t.color.primaryForeground : t.color.mutedForeground)
                : pintaPele ? (nomeForaDaForma ? (naBarra ? t.color.primaryForeground : t.color.foreground) : pele.letra)
                    : naBarra ? t.color.primaryForeground
                        : indicator === "none" ? t.color.primaryEmphasis
                            : indicator === "circle-bold" || indicator === "expand" ? t.color.primaryMark
                                : indicator === "subtle" || indicator === "pill" ? t.color.primaryEmphasis
                                    : redondo ? t.color.primaryEmphasis
                                        : t.color.foreground;
            const corDoIcone = pintaPele ? pele.letra : ativo && capsula ? t.color.primaryMark : corDoTexto;
            const nomeVisivel = !expande || ativo;
            const marca = (_jsxs(View, { collapsable: false, style: [
                    s.marca, redondo && !disco ? s.marcaRedonda : { height: t.size.iconLg },
                    capsula && s.marcaCapsula, expande && s.marcaExpande,
                    ativo && !pintaPele && indicator === "circle" && { backgroundColor: comOpacidade(t.color.primary, 0.14) },
                    ativo && !pintaPele && indicator === "circle-raised" && {
                        backgroundColor: t.color.popover, boxShadow: [...t.shadowLayers.shadowMd],
                    },
                    ativo && !pintaPele && indicator === "circle-outline" && {
                        borderWidth: t.size.borderWidth, borderColor: "transparent",
                        backgroundColor: comOpacidade(t.color.primary, 0.10),
                    },
                    ativo && !pintaPele && capsula && { backgroundColor: t.color.primary },
                    pintaPele && nomeForaDaForma && pinta(pele),
                ], children: [it.icon && _jsx(Icon, { name: it.icon, size: "lg", color: corDoIcone, weight: ativo ? "fill" : undefined }), it.badge != null && it.badge !== false && (_jsx(View, { style: [s.contador, capsula && s.contadorCapsula], children: typeof it.badge === "number"
                            ? _jsx(Badge, { tone: "danger", emphasis: "solid", size: "xs", count: it.badge })
                            : _jsx(Badge, { tone: "danger", emphasis: "solid", size: "xs", dot: true }) }))] }));
            const rotulo = typeof it.label === "string"
                ? (nomeVisivel
                    ? _jsx(Text, { type: expande ? "body-sm" : "body-xs", weight: ativo && pele?.negrito ? 600 : 500, numberOfLines: 1, style: [{ color: corDoTexto, lineHeight: (expande ? t.size.textSm : t.size.textXs) + t.size.space1 },
                            expande && { flexShrink: 1 }], children: it.label })
                    : null)
                : (nomeVisivel ? it.label : _jsx(View, { style: s.rotuloEscondido, children: it.label }));
            return (_jsx(Pressable, { onPress: it.onPress, disabled: it.disabled, 
                accessibilityRole: "link", accessibilityLabel: !nomeVisivel && typeof it.label === "string" ? it.label : undefined, ...estadoAcessivel({ selected: ativo, disabled: !!it.disabled }, "link"), style: [
                    s.aba, justa && s.aba_content,
                    indicator === "subtle" && { ...canto(t.size.radiusCard - t.size.space1) },
                    ativo && !pintaPele && (indicator === "subtle" || indicator === "pill")
                        && { backgroundColor: comOpacidade(t.color.primary, 0.12) },
                    disco && s.aba_disco,
                    capsula && justa && s.aba_capsula_content,
                    it.disabled && { opacity: t.size.opacityDisabled },
                    expande && s.aba_expande,
                    expande && !ativo && justa && s.aba_expande_outro_content,
                    expande && ativo && s.aba_expande_escolhido,
                    pintaPele && (indicator === "subtle" || indicator === "pill" || expande) && pinta(pele),
                ], children: disco
                    ? _jsxs(View, { collapsable: false, style: [s.disco, ativo && !pintaPele && { backgroundColor: t.color.primary },
                            pintaPele && pinta(pele)], children: [marca, rotulo] })
                    : _jsxs(_Fragment, { children: [marca, rotulo] }) }, it.id));
        }) }));
}
export function Header({ variant = "floating", inset = "bar", brand, children, style, items, current, actions, maxWidth, itemsJustify = "end", size = "md", divider, menuActions, navLabel, menuLabel, tabs, currentTab, tabsLabel, tabsEnd, ...rest }) {
    const t = useAureaTokens();
    const s = folha(t);
    const strings = useAureaStrings();
    const { width: W } = useWindowDimensions();
    const estreito = W < breakpoints.breakpointMd;
    const site = !!items && items.length > 0;
    const comAbas = !!tabs && tabs.length > 0;
    const [menu, setMenu] = React.useState(null);
    const barra = React.useRef(null);
    React.useEffect(() => { if (!estreito)
        setMenu(null); }, [estreito]);
    const alternarMenu = () => {
        if (menu) {
            setMenu(null);
            return;
        }
        const no = barra.current;
        if (no?.measureInWindow)
            no.measureInWindow((x, y, width, height) => setMenu({ x, y, width, height }));
        else
            setMenu({ x: 0, y: 0, width: W, height: t.size.topbarHeight });
    };
    const altura = size === "sm" ? t.size.space12 + t.size.space2 : t.size.topbarHeight;
    const contida = maxWidth != null;
    const contido = contida ? {
        width: "100%", alignSelf: "center", paddingHorizontal: estreito ? t.size.space4 : t.size.space8,
        maxWidth: maxWidth === "full" ? undefined : LARGURAS_DA_BARRA[maxWidth],
    } : null;
    const pilulaLarga = contida && variant === "pill";
    const naSuperficie = (no) => variant === "flush" ? no : _jsx(NaSuperficie.Provider, { value: true, children: no });
    const miolo = (_jsxs(_Fragment, { children: [brand != null && _jsx(View, { style: [s.marcaDoTopo, comAbas && { justifyContent: "center", minHeight: altura }], children: brand }), site && !estreito
                ? _jsx(View, { accessibilityLabel: navLabel ?? strings.headerNavLabel, style: [s.linksDoTopo, itemsJustify === "end" ? s.paraOFim : { marginStart: t.size.space4 }], children: items.map((it) => _jsx(LinkDoTopo, { item: it, atual: it.id === current }, it.id)) })
                : null, naSuperficie(children), actions != null
                ? _jsx(View, { style: [s.acoesDoTopo, size === "sm" && s.acoesDoTopoSm, (!site || estreito || itemsJustify === "start") && s.paraOFim], children: naSuperficie(actions) })
                : null, site && estreito
                ? _jsx(View, { style: actions == null ? s.paraOFim : null, children: _jsx(IconButton, { name: menu ? "x" : "list", label: menuLabel ?? strings.headerMenuLabel, onPress: alternarMenu, ...estadoAcessivel({ expanded: !!menu }) }) })
                : null] }));
    return (_jsxs(View, { ref: barra, collapsable: false, style: [
            s.topo, s[`topo_${variant}`],
            variant === "flush" && inset !== "bar" && s[`topo_recuo_${inset}`],
            size === "sm" && { minHeight: altura },
            (comAbas || contida) && s.topoEmColuna,
            comAbas && { paddingTop: 0, paddingBottom: 0, borderBottomWidth: 0 },
            contida && { paddingHorizontal: 0 },
            pilulaLarga && s.pilulaLarga,
            style,
        ], ...rest, children: [divider && variant === "flush" ? _jsx(View, { pointerEvents: "none", style: s.divisoriaDoTopo }) : null, comAbas || contida ? (_jsxs(_Fragment, { children: [_jsx(View, { style: [s.linhaDoTopo, { minHeight: comAbas ? altura : undefined }, contido,
                            pilulaLarga && s.capsulaLarga], children: miolo }), comAbas ? (_jsxs(View, { style: [s.faixaDasAreas, contido], children: [_jsx(ScrollView, { horizontal: true, showsHorizontalScrollIndicator: false, keyboardShouldPersistTaps: "handled", style: s.areasRolam, accessibilityLabel: tabsLabel ?? strings.headerTabsLabel, contentContainerStyle: [s.areas, !estreito && { gap: t.size.space3 }], children: tabs.map((aba) => _jsx(AreaDoTopo, { aba: aba, atual: aba.id === currentTab }, aba.id)) }), tabsEnd != null && !estreito ? _jsx(View, { children: tabsEnd }) : null] })) : null] })) : miolo, menu && site ? (_jsx(MenuDoTopo, { caixa: menu, fechar: () => setMenu(null), nome: navLabel ?? strings.headerNavLabel, menuActions: menuActions, children: items.map((it) => _jsx(LinkDoTopo, { item: it, atual: it.id === current, noMenu: true, fechar: () => setMenu(null) }, it.id)) })) : null] }));
}
const LARGURAS_DA_BARRA = {
    sm: breakpoints.breakpointSm, md: breakpoints.breakpointMd, lg: breakpoints.breakpointLg, xl: breakpoints.breakpointXl,
    "2xl": breakpoints.breakpoint2xl,
};
function LinkDoTopo({ item, atual, noMenu = false, fechar }) {
    const t = useAureaTokens();
    const s = folha(t);
    return (_jsx(Pressable, { onPress: () => { juntarAvisos(item.onPress, item.onClick)?.(); abrirEndereco(item.href); fechar?.(); }, accessibilityRole: item.href ? "link" : "button", ...estadoAcessivel({ selected: atual }, item.href ? "link" : undefined), style: [s.linkDoTopo, noMenu && s.linkDoMenu], children: typeof item.label === "string"
            ? _jsx(Text, { size: "sm", weight: atual ? 500 : 400, style: { color: atual ? t.color.primaryEmphasis : t.color.mutedForeground }, children: item.label })
            : item.label }));
}
function AreaDoTopo({ aba, atual }) {
    const t = useAureaTokens();
    const s = folha(t);
    return (_jsxs(Pressable, { onPress: () => { aba.onPress?.(); abrirEndereco(aba.href); }, accessibilityRole: aba.href ? "link" : "button", ...estadoAcessivel({ selected: atual }, aba.href ? "link" : undefined), style: s.area, children: [aba.icon != null ? _jsx(View, { accessible: false, importantForAccessibility: "no-hide-descendants", children: aba.icon }) : null, typeof aba.label === "string"
                ? _jsx(Text, { size: "sm", weight: 500, style: { color: atual ? t.color.foreground : t.color.mutedForeground }, children: aba.label })
                : aba.label, atual ? _jsx(View, { style: s.fioDaArea }) : null] }));
}
function MenuDoTopo({ caixa, fechar, nome, menuActions, children }) {
    const t = useTokensDoApp();
    const s = folha(t);
    const { height: H } = useWindowDimensions();
    const topo = caixa.y + caixa.height;
    return (_jsx(ForaDaMarca, { children: _jsxs(Modal, { visible: true, transparent: true, animationType: "fade", statusBarTranslucent: true, navigationBarTranslucent: true, onRequestClose: fechar, children: [_jsx(Pressable, { style: s.foraDoMenu, onPress: fechar, accessible: false }), _jsx(View, { accessibilityLabel: nome, onAccessibilityEscape: fechar, style: [s.menuDoTopo, { top: topo, left: caixa.x, width: caixa.width, maxHeight: H - topo - t.size.space8 }], children: _jsxs(ScrollView, { keyboardShouldPersistTaps: "handled", contentContainerStyle: s.mioloDoMenu, children: [children, menuActions != null ? (_jsxs(_Fragment, { children: [_jsx(View, { style: s.divisaoDoMenu }), _jsx(View, { style: s.acoesDoMenu, children: menuActions })] })) : null] }) })] }) }));
}
export function Topbar(props) {
    return _jsx(Header, { ...props });
}
export function NavList({ items, chevron = "caret-right", size = "md", currentLabel, style, ...rest }) {
    const t = useAureaTokens();
    const grande = size === "lg";
    const espelhar = useDirecaoRtl() && chevron === "caret-right";
    const s = folha(t);
    return (_jsx(View, { accessibilityRole: "list", style: [s.lista, grande && s.listaGrande, style], ...rest, children: items.map((it) => {
            const temAcao = typeof it.onPress === "function";
            const valorEhTexto = typeof it.value === "string" || typeof it.value === "number";
            const miolo = (_jsxs(_Fragment, { children: [it.avatar
                        ? _jsx(Avatar, { source: it.avatar.source, fallback: it.avatar.fallback })
                        : it.icon && (grande ? (_jsx(View, { style: [s.circuloDaLinha, it.tone && { backgroundColor: coresDaCategoria(t)[it.tone][1] }], children: _jsx(Icon, { name: it.icon, size: "md", color: it.tone ? coresDaCategoria(t)[it.tone][0] : t.color.foreground }) })) : _jsx(Icon, { name: it.icon, size: "md", color: t.color.foreground })), _jsxs(View, { style: s.linhaTexto, children: [typeof it.label === "string"
                                ? _jsx(Text, { size: grande ? "lg" : "sm", weight: grande ? 600 : 500, numberOfLines: 1, children: it.label }) : it.label, it.description != null && (typeof it.description === "string"
                                ? _jsx(Text, { size: "xs", tone: "muted", numberOfLines: 1, children: it.description })
                                : it.description)] }), it.indicators && it.indicators.length > 0 && (_jsx(View, { style: s.sinais, children: it.indicators.map((x) => (_jsx(View, { accessibilityLabel: x.label, children: _jsx(Icon, { name: x.icon, size: "sm", color: t.color.mutedForeground }) }, x.label))) })), valorEhTexto && _jsx(Text, { size: "sm", tone: "muted", children: it.value }), it.current && currentLabel != null
                        ? _jsx(Badge, { tone: "primary", emphasis: "solid", children: currentLabel })
                        : temAcao && chevron && (espelhar
                            ? _jsx(View, { style: { transform: [{ scaleX: -1 }] }, children: _jsx(Icon, { name: chevron, size: "sm", color: t.color.mutedForeground }) })
                            : _jsx(Icon, { name: chevron, size: "sm", color: t.color.mutedForeground }))] }));
            return (_jsxs(View, { role: "listitem", style: [s.linha, grande && s.linhaGrande, it.current && { backgroundColor: preenchimento(t, 2) },
                    it.disabled && { opacity: t.size.opacityDisabled }], children: [temAcao ? (_jsx(Pressable, { onPress: it.onPress, disabled: it.disabled, accessibilityRole: "link", ...estadoAcessivel({ disabled: !!it.disabled, selected: it.current || undefined }, "link"), style: [s.linhaMiolo, grande && s.linhaMioloGrande], children: miolo })) : (_jsx(View, { accessible: true, ...estadoAcessivel({ disabled: !!it.disabled, selected: it.current || undefined }, "link"), style: [s.linhaMiolo, grande && s.linhaMioloGrande], children: miolo })), !valorEhTexto && it.value != null ? it.value : null] }, it.id));
        }) }));
}
function NotaQueSobe({ texto, children }) {
    const estilo = useSobeQuandoMuda(texto);
    return _jsx(Animated.View, { style: estilo, children: children });
}
function QuadroDaEtapa({ atual, rtl, children }) {
    const t = useAureaTokens();
    const antes = React.useRef(atual);
    const lado = React.useRef(0);
    if (antes.current !== atual) {
        lado.current = antes.current < 0 || atual < 0 ? 0 : (atual > antes.current ? 1 : -1) * (rtl ? -1 : 1);
        antes.current = atual;
    }
    const entrada = useEntradaDeLado(atual, lado.current);
    const altura = useAlturaQueSegue(atual);
    return (_jsx(View, { style: [{ marginTop: t.size.space4 }, altura.estilo], children: _jsx(Animated.View, { onLayout: altura.aoMedir, style: entrada, children: children }, atual) }));
}
const acesa = (st) => st === "done" || st === "active";
function useEtapasVivas(estados) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const vidas = React.useRef([]);
    while (vidas.current.length < estados.length) {
        vidas.current.push({ linha: new Animated.Value(1), bolinha: new Animated.Value(1), visto: new Animated.Value(1) });
    }
    const antes = React.useRef(null);
    const chave = estados.join(",");
    React.useLayoutEffect(() => {
        const velhos = antes.current;
        antes.current = estados;
        if (!velhos || reduzir !== false)
            return;
        const anims = [];
        let k = 0;
        estados.forEach((st, n) => {
            const era = velhos[n];
            if (era === st)
                return;
            const acendeu = acesa(st) && !acesa(era);
            const espera = Animated.delay(acendeu ? (k++) * t.size.durationFast : 0);
            const v = vidas.current[n];
            if (acendeu && n > 0) {
                const linha = vidas.current[n - 1].linha;
                linha.setValue(0);
                anims.push(Animated.sequence([espera, Animated.spring(linha, { toValue: 1, ...t.spring.springSmooth, useNativeDriver: driverNativo() })]));
            }
            if (st === "active") {
                v.bolinha.setValue(0.8);
                anims.push(Animated.sequence([espera, Animated.spring(v.bolinha, { toValue: 1, ...t.spring.springFirm, useNativeDriver: driverNativo() })]));
            }
            if (st === "done") {
                v.visto.setValue(0);
                anims.push(Animated.sequence([espera, Animated.timing(v.visto, { toValue: 1, duration: t.size.durationSlow * 1.4,
                        easing: Easing.bezier(...t.easing.easeEmphasized), useNativeDriver: driverNativo() })]));
            }
        });
        if (!anims.length)
            return;
        const a = Animated.parallel(anims);
        a.start();
        return () => {
            a.stop();
            for (const v of vidas.current) {
                v.linha.setValue(1);
                v.bolinha.setValue(1);
                v.visto.setValue(1);
            }
        };
    }, [chave]);
    return vidas.current;
}
export function Stepper({ items, label, variant = "default", orientation = "horizontal", leading, trailing, startContent: inicioAntigo, endContent: fimAntigo, doneIcon = "check", errorIcon = "x-circle", style, children, ...rest }) {
    const startContent = leading ?? inicioAntigo, endContent = trailing ?? fimAntigo;
    const t = useAureaTokens();
    const s = folha(t);
    const strings = useAureaStrings();
    const rtl = useDirecaoRtl();
    const vidas = useEtapasVivas(items.map((it) => it.state ?? "default"));
    const [largura, setLargura] = React.useState(0);
    const [medidas, setMedidas] = React.useState({});
    const janela = useWindowDimensions().width;
    useAnuncioNoIPhone(variant === "bar" ? textoDeNo(endContent) : "");
    if (variant === "path") {
        const comPontas = (startContent != null ? 1 : 0) + (endContent != null ? 1 : 0);
        const colunas = items.length + comPontas;
        const estreito = largura > 0 && largura <= breakpoints.breakpointXs;
        const celula = { width: `${100 / (estreito ? Math.min(4, colunas) : colunas)}%` };
        const ponta = (conteudo, comeco) => (_jsx(View, { role: "listitem", style: [s.celulaDoCaminho, celula], children: _jsx(View, { style: [s.pontaDoCaminho, { backgroundColor: comeco ? t.color.primary : misturaOpaca(t.color.foreground, t.color.background, 0.2) }], children: typeof conteudo === "string" || typeof conteudo === "number"
                    ? _jsx(Text, { size: "xs", font: "code", style: { color: comeco ? t.color.primaryForeground : t.color.foreground }, children: conteudo })
                    : conteudo }) }));
        return (_jsxs(View, { accessibilityRole: "list", accessibilityLabel: label ?? strings.stepperLabel, onLayout: (e) => setLargura(e.nativeEvent.layout.width), style: [s.caminho, style], ...rest, children: [!estreito && colunas > 1 && (_jsx(View, { pointerEvents: "none", style: [s.trilhoDoCaminho, { start: `${50 / colunas}%`, end: `${50 / colunas}%` }] })), startContent != null && ponta(startContent, true), items.map((it, n) => {
                    const st = it.state ?? "default";
                    const atual = st === "active";
                    const marca = st === "error" && errorIcon
                        ? _jsx(Icon, { name: errorIcon, size: "sm", color: t.color.danger400 ?? t.color.destructive })
                        : _jsx(Text, { size: "sm", font: "code", weight: 600, style: { color: atual ? t.color.background : t.color.foreground }, children: n + 1 });
                    const bolinha = (_jsx(Animated.View, { style: [s.bolinhaDoCaminho, atual && s.bolinhaDoCaminhoAtual, { transform: [{ scale: vidas[n].bolinha }] }], children: marca }));
                    const nome = typeof it.label === "string" ? it.label : undefined;
                    const apagada = it.disabled ? { opacity: t.size.opacityDisabled } : null;
                    return it.onPress ? (_jsx(View, { role: "listitem", style: [s.celulaDoCaminho, celula, apagada], children: _jsx(Pressable, { onPress: it.disabled ? undefined : it.onPress, disabled: it.disabled, accessibilityRole: "button", accessibilityLabel: nome, ...estadoAcessivel({ selected: atual, disabled: it.disabled || undefined }, "step"), style: s.toqueDoCaminho, children: bolinha }) }, n)) : (_jsx(View, { role: "listitem", accessible: true, accessibilityLabel: nome, ...estadoAcessivel({ selected: atual }, "step"), style: [s.celulaDoCaminho, celula, apagada], children: bolinha }, n));
                }), endContent != null && ponta(endContent, false)] }));
    }
    if (variant === "bar") {
        const emPilha = janela < breakpoints.breakpointMd;
        const nome = startContent != null && (typeof startContent === "string"
            ? _jsx(Text, { size: "sm", weight: 600, numberOfLines: 1, children: startContent }) : startContent);
        const conta = endContent != null && (_jsx(View, { accessibilityLiveRegion: "polite", children: typeof endContent === "string" || typeof endContent === "number"
                ? _jsx(Text, { size: "xs", font: "code", weight: 600, numberOfLines: 1, children: endContent }) : endContent }));
        const lista = (_jsx(View, { accessibilityRole: "list", accessibilityLabel: label ?? strings.stepperLabel, style: emPilha ? s.partesEmLinha : s.partesDaBarra, children: items.map((it, n) => {
                const st = it.state ?? "default";
                const parte = _jsx(View, { style: [s.parteDaBarra, st === "done" && { backgroundColor: t.color.success400 }] });
                const nome = typeof it.label === "string" ? it.label : undefined;
                const estiloDoItem = [s.itemDaBarra, it.disabled && { opacity: t.size.opacityDisabled }];
                if (!it.onPress)
                    return (_jsx(View, { role: "listitem", style: estiloDoItem, accessible: true, accessibilityLabel: nome, ...estadoAcessivel({ selected: st === "active" }, "step"), children: _jsx(View, { style: s.toqueDaBarra, children: parte }) }, n));
                return (_jsx(View, { role: "listitem", style: estiloDoItem, children: _jsx(Pressable, { onPress: it.disabled ? undefined : it.onPress, disabled: it.disabled, accessibilityRole: "button", accessibilityLabel: nome, ...estadoAcessivel({ selected: st === "active", disabled: it.disabled || undefined }, "step"), style: s.toqueDaBarra, children: parte }) }, n));
            }) }));
        if (emPilha)
            return (_jsxs(View, { style: [s.barraEmPilha, style], ...rest, children: [(nome || conta) && _jsxs(View, { style: s.topoDaBarra, children: [nome, conta] }), lista] }));
        return (_jsxs(View, { style: [s.barraDeEtapas, style], ...rest, children: [nome, lista, conta] }));
    }
    const emPe = orientation === "vertical";
    const comQuadro = children != null;
    const colunaLargura = items.length ? largura / items.length : 0;
    const rotulos = emPe ? [] : items.flatMap((it, n) => [
        typeof it.label === "string" ? { chave: `n${n}`, texto: it.label, nota: false } : null,
        typeof it.optional === "string" ? { chave: `o${n}`, texto: it.optional, nota: true } : null,
    ].filter((r) => r != null));
    const palavra = (texto) => texto.split(/\s+/).reduce((a, b) => (b.length > a.length ? b : a), "");
    const ocupa = (n) => Math.min(colunaLargura, Math.max(medidas[`in${n}`] ?? 0, medidas[`io${n}`] ?? 0));
    const nomesNaoCabem = !emPe && colunaLargura > 0
        && (rotulos.some((r) => (medidas[`p${r.chave}`] ?? 0) > colunaLargura + 0.5)
            || items.some((_, n) => n + 1 < items.length && ocupa(n) && ocupa(n + 1)
                && colunaLargura - (ocupa(n) + ocupa(n + 1)) / 2 < t.size.space2));
    const atualDaLinha = [
        items.findIndex((it) => it.state === "error"), items.findIndex((it) => it.state === "active"),
        items.findIndex((it) => (it.state ?? "default") !== "done"), items.length - 1,
    ].find((n) => n >= 0) ?? 0;
    const parteDoPasso = nomesNaoCabem
        ? { flexGrow: 0, flexShrink: 0, flexBasis: `${Math.floor(1000000 / items.length) / 10000}%` } : null;
    const medir = (chave) => (e) => {
        const w = Math.ceil(e.nativeEvent.layout.width);
        setMedidas((m) => (m[chave] === w ? m : { ...m, [chave]: w }));
    };
    const escondidoDeTodos = { pointerEvents: "none", "aria-hidden": true,
        accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants" };
    const trilha = (_jsxs(View, { accessibilityRole: "list", accessibilityLabel: label ?? strings.stepperLabel, onLayout: emPe ? undefined : (e) => setLargura(e.nativeEvent.layout.width), style: [emPe ? s.trilhaEmPe : s.trilha, nomesNaoCabem && s.trilhaComNomeEmbaixo, comQuadro ? null : style], ...(comQuadro ? null : rest), children: [!emPe && rotulos.length > 0 && (_jsx(View, { ...escondidoDeTodos, style: s.reguaDosNomes, children: rotulos.map((r) => (_jsxs(React.Fragment, { children: [_jsx(Text, { size: r.nota ? "xs" : "sm", weight: r.nota ? undefined : 600, onLayout: medir(`p${r.chave}`), children: palavra(r.texto) }), _jsx(Text, { size: r.nota ? "xs" : "sm", weight: r.nota ? undefined : 600, onLayout: medir(`i${r.chave}`), children: r.texto })] }, r.chave))) })), items.map((it, n) => {
                const st = it.state ?? "default";
                const perigo = t.color.danger400 ?? t.color.destructive;
                const acesa = st === "done" || st === "active";
                const cor = st === "error" ? perigo : st === "done" ? t.color.primaryForeground
                    : t.color.foreground;
                const corDoNome = st === "error" ? perigo : acesa ? t.color.foreground : t.color.subtleForeground;
                const apagada = it.disabled ? { opacity: t.size.opacityDisabled } : null;
                const peso = it.disabled ? t.size.opacityDisabled : 1;
                const ultimo = n === items.length - 1;
                const proximo = items[n + 1]?.state;
                const encher = (eixo) => ({
                    transformOrigin: eixo === "y" ? "top" : rtl ? "right" : "left",
                    transform: [eixo === "y" ? { scaleY: vidas[n].linha } : { scaleX: vidas[n].linha }],
                });
                const linha = emPe && !ultimo ? (_jsx(Animated.View, { pointerEvents: "none", style: [s.linhaEmPe, {
                            backgroundColor: proximo === "done" || proximo === "active" ? t.color.primary : t.color.border,
                        }, encher("y")] })) : null;
                const alinhar = emPe ? "auto" : "center";
                const falta = (sinal) => vidas[n].visto.interpolate({ inputRange: [0, 1], outputRange: [sinal * t.size.iconSm, 0] });
                const sentido = rtl ? 1 : -1;
                const visto = (glifo) => (_jsx(View, { style: { width: t.size.iconSm, overflow: "hidden" }, children: _jsx(Animated.View, { style: { overflow: "hidden", transform: [{ translateX: falta(sentido) }] }, children: _jsx(Animated.View, { style: { transform: [{ translateX: falta(-sentido) }] }, children: _jsx(Icon, { name: glifo, size: "sm", color: cor }) }) }) }));
                const dentroDaBolinha = st === "done" && doneIcon
                    ? visto(doneIcon)
                    : st === "error" && errorIcon
                        ? _jsx(Icon, { name: errorIcon, size: "sm", color: cor })
                        : _jsx(Text, { size: "sm", weight: 600, style: { color: cor }, children: n + 1 });
                const bolinha = (_jsx(Animated.View, { style: [
                        s.bolinha, emPe && s.bolinhaEmPe,
                        it.disabled && { backgroundColor: misturaOpaca(t.color.foreground, t.color.background, 0.2 * peso) },
                        st === "error" && { borderColor: "transparent", backgroundColor: t.color.dangerBg },
                        st === "done" && { backgroundColor: misturaOpaca(t.color.primary, t.color.background, peso) },
                        st === "active" && { borderColor: "transparent", backgroundColor: t.color.surface1,
                            boxShadow: [{ offsetX: 0, offsetY: 0, blurRadius: 0, spreadDistance: t.size.space1,
                                    color: comOpacidade(t.color.primary, 0.14 * peso) }] },
                        { transform: [{ scale: vidas[n].bolinha }] },
                    ], children: apagada ? _jsx(View, { style: apagada, children: dentroDaBolinha }) : dentroDaBolinha }));
                const nome = typeof it.label === "string"
                    ? _jsx(Text, { size: "sm", weight: 600, align: alinhar, style: [{ color: corDoNome }, apagada], children: it.label })
                    : apagada ? _jsx(View, { style: apagada, children: it.label }) : it.label;
                const notaCrua = it.optional != null && (typeof it.optional === "string"
                    ? _jsx(NotaQueSobe, { texto: it.optional, children: _jsx(Text, { size: "xs", tone: "muted", align: alinhar, children: it.optional }) })
                    : it.optional);
                const nota = apagada && notaCrua ? _jsx(View, { style: apagada, children: notaCrua }) : notaCrua;
                const miolo = emPe ? (_jsxs(_Fragment, { children: [linha, bolinha, _jsxs(View, { style: s.textoEmPe, children: [_jsx(View, { style: s.nomeEmPe, children: nome }), nota] })] })) : nomesNaoCabem ? (_jsxs(_Fragment, { children: [bolinha, typeof it.label === "string" ? null : _jsx(View, { style: s.rotuloEscondido, children: it.label })] })) : (_jsxs(_Fragment, { children: [bolinha, nome, nota] }));
                const nomeFalado = nomesNaoCabem && typeof it.label === "string"
                    ? [st === "done" ? it.label : `${n + 1} ${it.label}`, typeof it.optional === "string" ? it.optional : null]
                        .filter(Boolean).join(", ")
                    : undefined;
                const passoEmPe = emPe ? [s.passoEmPe, ultimo && s.passoEmPeUltimo] : null;
                const linhaDeitada = !emPe && !ultimo ? (_jsx(Animated.View, { pointerEvents: "none", style: [s.linhaDeitada, {
                            backgroundColor: proximo === "done" || proximo === "active" ? t.color.primary : t.color.border,
                        }, items[n + 1]?.disabled ? { opacity: t.size.opacityDisabled } : null, encher("x")] })) : null;
                return it.onPress ? (_jsxs(View, { role: "listitem", style: [emPe ? null : s.passoItem, parteDoPasso], children: [linhaDeitada, _jsx(Pressable, { onPress: it.disabled ? undefined : it.onPress, disabled: it.disabled, accessibilityRole: "button", accessibilityLabel: nomeFalado, ...estadoAcessivel({ selected: st === "active", disabled: it.disabled || undefined }, "step"), style: emPe ? passoEmPe : s.passoDentro, children: miolo })] }, n)) : (_jsxs(View, { role: "listitem", accessible: true, accessibilityLabel: nomeFalado, ...estadoAcessivel({ selected: st === "active" }, "step"), style: [emPe ? passoEmPe : s.passo, parteDoPasso], children: [linhaDeitada, miolo] }, n));
            }), nomesNaoCabem && (() => {
                const it = items[atualDaLinha];
                const larguraDoNome = Math.min(largura, Math.max(medidas[`in${atualDaLinha}`] ?? 0, medidas[`io${atualDaLinha}`] ?? 0) + 1);
                const comeco = Math.max(0, Math.min(largura - larguraDoNome, colunaLargura * (atualDaLinha + 0.5) - larguraDoNome / 2));
                const cor = it.state === "error" ? (t.color.danger400 ?? t.color.destructive)
                    : it.state === "done" || it.state === "active" ? t.color.foreground : t.color.subtleForeground;
                return (_jsx(View, { ...escondidoDeTodos, style: s.linhaDoNomeAtual, children: _jsxs(View, { style: [s.nomeAtual, { width: larguraDoNome, marginStart: comeco }, it.disabled ? { opacity: t.size.opacityDisabled } : null], children: [typeof it.label === "string" ? _jsx(Text, { size: "sm", weight: 600, align: "center", style: { color: cor }, children: it.label }) : it.label, it.optional != null && (typeof it.optional === "string"
                                ? _jsx(Text, { size: "xs", tone: "muted", align: "center", children: it.optional }) : it.optional)] }) }));
            })()] }));
    if (!comQuadro)
        return trilha;
    return (_jsxs(View, { style: style, ...rest, children: [trilha, _jsx(QuadroDaEtapa, { atual: items.findIndex((it) => it.state === "active"), rtl: rtl, children: children })] }));
}
export function Tabs({ tabs, value, onValueChange, onChange: onChangeAntigo, label, justify, variant = "primary", panel = "card", orientation = "horizontal", style, ...rest }) {
    const onChange = juntarAvisos(onValueChange, onChangeAntigo);
    const t = useAureaTokens();
    useRegraDoAltoContraste();
    const s = folha(t);
    const strings = useAureaStrings();
    const aberta = tabs.find((it) => it.id === value);
    const rtl = useDirecaoRtl();
    const indice = tabs.findIndex((it) => it.id === value);
    const indiceAntes = React.useRef(indice);
    const lado = React.useRef(0);
    const emPe = orientation === "vertical";
    if (indiceAntes.current !== indice) {
        lado.current = indiceAntes.current < 0 || indice < 0 ? 0 : (indice > indiceAntes.current ? 1 : -1) * (rtl && !emPe ? -1 : 1);
        indiceAntes.current = indice;
    }
    const entradaDeLado = useEntradaDeLado(value, lado.current);
    const entrada = emPe
        ? { opacity: entradaDeLado.opacity, transform: [{ translateY: entradaDeLado.transform[0].translateX }] }
        : entradaDeLado;
    const altura = useAlturaQueSegue(value);
    const secundaria = variant === "secondary";
    const comFio = secundaria && !emPe;
    const fila = useFilaQueDesliza(value, secundaria ? 0 : t.size.space1);
    const embrulharNaCapsula = (conteudo, ativa) => secundaria ? conteudo.props.children : (_jsx(View, { ...marcaHC(ativa ? "escolhida" : "desligada"), style: [s.abaDeTab, emPe && { justifyContent: "flex-start" }, ativa && !fila.pronto && s.abaDeTabAtiva], children: conteudo }));
    const lista = (_jsxs(View, { accessibilityRole: "tablist", accessibilityLabel: label ?? strings.tabsLabel, style: secundaria
            ? [s.abasSecundarias, emPe ? s.abasEmPeSecundarias : { flexGrow: 1 }, comFio && s.abasSecundariasSemBorda]
            : [s.abas, emPe && s.abasEmPe], children: [_jsx(IndicadorQueDesliza, { alvo: fila.alvo, aoFicarPronto: fila.aoFicarPronto, style: secundaria ? undefined : [canto(t.size.radiusControl), s.abaDeTabAtiva], children: secundaria ? _jsx(View, { style: [s.fioDaAba, emPe && s.fioDaAbaEmPe] }) : null }), tabs.map((it) => {
                const ativa = it.id === value;
                return (_jsxs(Pressable, { ...(secundaria ? marcaHC(ativa ? "escolhida" : "desligada") : null), onLayout: fila.medir(it.id), onPress: it.disabled ? undefined : () => onChange?.(it.id), disabled: it.disabled, accessibilityRole: "tab", ...estadoAcessivel({ selected: ativa, disabled: !!it.disabled }), accessibilityLabel: typeof it.label === "string" ? it.label : undefined, style: [
                        secundaria ? s.abaSecundaria : s.toqueDaAba,
                        secundaria && emPe && s.abaEmPe,
                        it.disabled && { opacity: t.size.opacityDisabled },
                    ], children: [embrulharNaCapsula(_jsx(_Fragment, { children: typeof it.label === "string"
                                ? _jsx(Text, { size: "sm", weight: secundaria ? (ativa ? 600 : 400) : 500, 
                                    style: { color: !ativa ? t.color.mutedForeground
                                            : secundaria ? t.color.foreground : t.color.primaryForeground }, children: it.label })
                                : it.label }), ativa), ativa && secundaria && !fila.pronto && _jsx(View, { style: [s.fioDaAba, emPe && s.fioDaAbaEmPe] })] }, it.id));
            })] }));
    return (_jsxs(View, { style: emPe ? [s.raizEmPe, style] : style, ...rest, children: [emPe ? lista : (_jsx(FilaRolante, { justify: justify, fill: secundaria || undefined, style: comFio ? s.filaSecundariaComFio : undefined, marca: comFio ? { dataSet: { aureaLine: "tabs" } } : undefined, children: lista })), aberta ? (_jsx(View, { style: [altura.estilo, emPe && s.ladoDoPainel], children: _jsx(Animated.View, { onLayout: altura.aoMedir, style: entrada, children: panel === "plain" ? (_jsx(View, { accessibilityLabel: typeof aberta.label === "string" ? aberta.label : undefined, style: [s.painel, emPe && s.painelEmPe], children: aberta.content })) : (_jsx(Card, { variant: "inset", accessibilityLabel: typeof aberta.label === "string" ? aberta.label : undefined, style: [s.painel, emPe && s.painelEmPe], children: aberta.content })) }, aberta.id) })) : null] }));
}
