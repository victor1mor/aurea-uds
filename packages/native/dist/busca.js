import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Animated, Easing, FlatList, Modal, PanResponder, Platform, Pressable, TextInput, View, useWindowDimensions, } from "react-native";
import { IconButton } from "./actions.js";
import { larguraPedida, canto, cantosDeCima, criarFolha, estadoAcessivel, preenchimento, fundoDeCampo, bordaDeFoco, dentroDaBorda, semAnelDaWeb, contornoDeErro } from "./estilos.js";
import { useNaSuperficie } from "./superficie.js";
import { useMaisContraste } from "./contraste.js";
import { Spinner } from "./feedback.js";
import { Icon } from "./icon.js";
import { KeyboardAvoiding, alturaDoTamanho, indicadorDaEscolhida, respiroDoTamanho, PONTA_DO_ICONE, recuoDoBotaoNaPonta, useCampo, Label, useAvisoDeMudanca, } from "./inputs.js";
import { useReduceMotion, driverNativo } from "./movimento.js";
import { useSobeQuandoMuda, useEntradaQueAssenta, estiloDaCascata, useMarcaQueEntra } from "./vida.js";
import { RecuoDaFolha } from "./screen.js";
import { Text } from "./text.js";
import { useAureaStrings, useAureaTokens, useTokensDoApp, ForaDaMarca, usePeleSobreAMarca } from "./theme.js";
const fonteDoTamanho = (t, s) => s === "sm" ? t.size.textSm : s === "lg" ? t.size.textLg : t.size.textBase;
const ESPERA_PADRAO = 250;
const ANTECEDENCIA_DE_PAGINA = 0.5;
const folha = criarFolha((t) => ({
    caixa: {
        width: "100%", minWidth: 0,
        borderWidth: t.size.borderWidth, borderColor: "transparent",
        ...canto(t.size.radiusControl),
        flexDirection: "row", alignItems: "center",
    },
    invalido: contornoDeErro(t),
    desabilitado: { opacity: t.size.opacityDisabled },
    acoes: { flexDirection: "row", alignItems: "center", gap: t.size.space05 },
    gatilho: { flex: 1, minWidth: 0, height: "100%", flexDirection: "row", alignItems: "center" },
    setaToque: { minHeight: t.size.targetMin, minWidth: t.size.space6, marginHorizontal: -t.size.space1, alignItems: "center", justifyContent: "center" },
    fundoDaLista: { flex: 1, justifyContent: "flex-end", backgroundColor: "#00000080" },
    fundoDeToque: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 },
    lista: {
        maxHeight: "90%",
        ...cantosDeCima(t.size.radiusSheet),
        backgroundColor: t.color.popover, borderWidth: t.size.borderWidth, borderColor: "transparent",
    },
    puxadorArea: { alignItems: "center", paddingVertical: t.size.space2 },
    puxador: { width: t.size.space10, height: t.size.space1, ...canto(t.size.radiusFull),
        backgroundColor: t.color.borderStrong },
    grupo: {
        flexDirection: "row", alignItems: "center", gap: t.size.space2,
        margin: t.size.space3,
        paddingHorizontal: dentroDaBorda(t, t.size.space3),
        borderWidth: t.size.borderWidth, borderColor: "transparent",
        ...canto(t.size.radiusControl), backgroundColor: preenchimento(t, 2),
    },
    campoDeTexto: { flex: 1, minWidth: 0, paddingVertical: 0, textAlignVertical: "center" },
    opcao: {
        minHeight: t.size.touchControlHMd, flexDirection: "row", alignItems: "center", gap: t.size.space2,
        paddingHorizontal: dentroDaBorda(t, t.size.space4), paddingVertical: t.size.space3,
    },
    textoDaOpcao: { flex: 1, minWidth: 0 },
    opcaoEscolhida: { backgroundColor: t.color.surface3 ?? t.color.muted },
    vazio: { paddingHorizontal: t.size.space4, paddingVertical: t.size.space5, alignItems: "center" },
    carregando: { paddingVertical: t.size.space4, alignItems: "center" },
}));
export function Combobox({ items, value: doApp, defaultValue, label, onValueChange, onSearchChange, searchDelay = ESPERA_PADRAO, loading, onEndReached, placeholder, searchPlaceholder, empty, clearable = true, draggable = true, disabled, size, chevron = "caret-down", searchIcon = "magnifying-glass", searchKeyboardType, style, testID, }) {
    const t = useAureaTokens();
    const naSuperficie = useNaSuperficie();
    const maisContraste = useMaisContraste();
    const s = folha(t);
    const tf = useTokensDoApp();
    const sf = folha(tf);
    const altoDaTela = useWindowDimensions().height;
    const peleDaMarca = usePeleSobreAMarca();
    const strings = useAureaStrings();
    const campo = useCampo();
    const tam = size ?? campo?.size ?? "md";
    const inativo = disabled ?? campo?.disabled;
    const [interno, setInterno] = React.useState(defaultValue ?? null);
    const value = doApp !== undefined ? doApp : defaultValue !== undefined ? interno : undefined;
    const mexeu = useAvisoDeMudanca(doApp);
    const escolher = (v) => {
        if (doApp === undefined)
            setInterno(v);
        mexeu();
        onValueChange?.(v);
    };
    const rotulo = campo?.label ?? (typeof label === "string" ? label : undefined);
    const [aberto, setAberto] = React.useState(false);
    const [texto, setTexto] = React.useState("");
    const reduzir = useReduceMotion();
    const sobe = useSobeQuandoMuda(value?.label ?? null);
    const comX = clearable && value != null && !inativo;
    const x = useMarcaQueEntra(!!comX);
    const entrada = useEntradaQueAssenta(aberto);
    const relogio = React.useRef(null);
    const cancelar = React.useCallback(() => {
        if (relogio.current != null) {
            clearTimeout(relogio.current);
            relogio.current = null;
        }
    }, []);
    React.useEffect(() => cancelar, [cancelar]);
    const buscaAtual = React.useRef(onSearchChange);
    React.useEffect(() => { buscaAtual.current = onSearchChange; }, [onSearchChange]);
    const digitar = React.useCallback((v) => {
        setTexto(v);
        if (!buscaAtual.current)
            return;
        cancelar();
        if (searchDelay <= 0) {
            buscaAtual.current(v);
            return;
        }
        relogio.current = setTimeout(() => {
            relogio.current = null;
            buscaAtual.current?.(v);
        }, searchDelay);
    }, [cancelar, searchDelay]);
    const fechar = React.useCallback(() => {
        cancelar();
        setAberto(false);
        setTexto("");
    }, [cancelar]);
    const arrasto = React.useRef(new Animated.Value(0)).current;
    const altura = React.useRef(0);
    React.useEffect(() => { if (!aberto)
        arrasto.setValue(0); }, [aberto, arrasto]);
    const ajuste = React.useRef(new Animated.Value(0)).current;
    const alturaVista = React.useRef(null);
    React.useEffect(() => { if (!aberto) {
        alturaVista.current = null;
        ajuste.setValue(0);
    } }, [aberto, ajuste]);
    const aoMedirFolha = (h) => {
        altura.current = h;
        const antes = alturaVista.current;
        alturaVista.current = h;
        if (antes == null || reduzir !== false || Math.abs(h - antes) < 0.5)
            return;
        ajuste.stopAnimation();
        ajuste.setValue(h - antes);
        Animated.spring(ajuste, { toValue: 0, ...t.spring.springSmooth, useNativeDriver: driverNativo() }).start();
    };
    const gestos = React.useMemo(() => PanResponder.create({
        onMoveShouldSetPanResponder: (_e, g) => draggable && g.dy > 6,
        onPanResponderMove: (_e, g) => { if (g.dy > 0)
            arrasto.setValue(g.dy); },
        onPanResponderRelease: (_e, g) => {
            const limiar = Math.max(80, altura.current / 3);
            if (g.dy > limiar || g.vy > 1.2) {
                fechar();
                return;
            }
            if (reduzir !== false) {
                arrasto.setValue(0);
                return;
            }
            Animated.timing(arrasto, {
                toValue: 0, duration: t.size.durationSlow, useNativeDriver: driverNativo(),
                easing: Easing.bezier(...t.easing.easeEmphasized),
            }).start();
        },
    }), [draggable, fechar, arrasto, reduzir, t.size.durationSlow, t.easing.easeEmphasized]);
    const filtrados = React.useMemo(() => {
        if (onSearchChange)
            return items;
        const alvo = dobrar(texto.trim());
        if (!alvo)
            return items;
        return items.filter((i) => dobrar(i.label).includes(alvo));
    }, [items, texto, onSearchChange]);
    const nada = !loading && filtrados.length === 0;
    const comRotulo = (caixa) => label == null ? caixa : (_jsxs(View, { style: [{ gap: t.size.space2 }, style], children: [typeof label === "string" ? _jsx(Label, { children: label }) : label, caixa] }));
    return (_jsxs(_Fragment, { children: [comRotulo(_jsxs(View, { style: [
                    s.caixa,
                    fundoDeCampo(t, naSuperficie, maisContraste),
                    { height: alturaDoTamanho(t, tam), gap: t.size.space3,
                        paddingStart: dentroDaBorda(t, respiroDoTamanho(t, tam)), paddingEnd: dentroDaBorda(t, PONTA_DO_ICONE(t)) },
                    campo?.invalido && s.invalido,
                    peleDaMarca,
                    inativo && s.desabilitado,
                    label == null && style,
                ], children: [_jsx(Pressable, { testID: testID, onPress: inativo ? undefined : () => setAberto(true), disabled: inativo, accessibilityRole: "button", accessibilityLabel: rotulo, accessibilityHint: campo?.hint, accessibilityValue: { text: value?.label }, ...estadoAcessivel({ disabled: !!inativo, expanded: aberto }), style: s.gatilho, children: _jsx(Animated.View, { style: [{ flex: 1, minWidth: 0 }, sobe], children: _jsx(Text, { size: tam === "sm" ? "xs" : tam === "lg" ? "lg" : "md", tone: value ? "default" : "subtle", numberOfLines: 1, children: value?.label ?? placeholder ?? "" }) }) }), _jsxs(View, { style: s.acoes, children: [comX && (_jsx(Animated.View, { style: { opacity: x.interpolate({ inputRange: [0, 0.5], outputRange: [0, 1], extrapolate: "clamp" }),
                                    transform: [{ scale: x.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }] }, children: _jsx(IconButton, { name: "x", label: strings.comboboxClear, appearance: "ghost", size: "sm", onPress: () => escolher(null), testID: testID ? `${testID}-limpar` : undefined }) })), chevron && (_jsx(Pressable, { accessible: Platform.OS === "web", role: Platform.OS === "web" ? "button" : undefined, accessibilityLabel: Platform.OS === "web" ? strings.comboboxOpen : undefined, disabled: inativo, style: s.setaToque, onPress: inativo ? undefined : () => setAberto(true), testID: testID ? `${testID}-seta` : undefined, children: _jsx(Icon, { name: chevron, size: "sm", color: t.color.subtleForeground }) }))] })] })), _jsx(ForaDaMarca, { children: _jsx(Modal, { visible: aberto, transparent: true, animationType: reduzir !== false ? "none" : "slide", statusBarTranslucent: true, navigationBarTranslucent: true, onRequestClose: fechar, children: _jsxs(KeyboardAvoiding, { style: sf.fundoDaLista, children: [_jsx(Pressable, { style: sf.fundoDeToque, onPress: fechar, accessible: false, testID: testID ? `${testID}-fundo` : undefined }), _jsxs(Animated.View, { style: [sf.lista, { transform: [{ translateY: Animated.add(arrasto, ajuste) }] }], onAccessibilityEscape: fechar, onLayout: (e) => aoMedirFolha(e.nativeEvent.layout.height), children: [_jsx(View, { pointerEvents: "none", accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", style: { position: "absolute", left: 0, right: 0, top: "100%", height: altoDaTela, backgroundColor: tf.color.popover } }), _jsx(View, { style: sf.puxadorArea, ...(draggable ? gestos.panHandlers : null), accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", children: _jsx(View, { style: sf.puxador }) }), _jsxs(View, { style: [sf.grupo, { height: alturaDoTamanho(t, tam) }], ...(draggable ? gestos.panHandlers : null), children: [searchIcon && _jsx(Icon, { name: searchIcon, size: "sm", color: tf.color.subtleForeground }), _jsx(TextInput, { testID: testID ? `${testID}-busca` : undefined, value: texto, onChangeText: digitar, placeholder: searchPlaceholder ?? strings.comboboxSearch, placeholderTextColor: tf.color.subtleForeground, 
                                                autoFocus: true, autoCorrect: false, autoCapitalize: "none", 
                                                accessibilityRole: "search", role: Platform.OS === "web" ? "searchbox" : undefined, accessibilityLabel: searchPlaceholder ?? strings.comboboxSearch, 
                                                returnKeyType: "search", keyboardType: searchKeyboardType, style: [
                                                    sf.campoDeTexto,
                                                    { fontSize: fonteDoTamanho(t, tam), fontFamily: tf.font.ui[400],
                                                        color: tf.color.foreground },
                                                ] }), texto.length > 0 && (_jsx(IconButton, { name: "x", label: strings.searchClear, appearance: "ghost", size: "sm", onPress: () => digitar(""), testID: testID ? `${testID}-busca-limpar` : undefined }))] }), loading && (_jsx(View, { style: sf.carregando, children: _jsx(Spinner, { size: "sm", label: strings.comboboxLoading }) })), nada && (_jsx(View, { style: sf.vazio, children: typeof empty === "string" || empty == null
                                            ? _jsx(Text, { size: "sm", tone: "muted", children: empty ?? strings.comboboxEmpty })
                                            : empty })), _jsx(FlatList, { data: filtrados, keyExtractor: (i) => i.value, keyboardShouldPersistTaps: "handled", onEndReached: onEndReached, onEndReachedThreshold: ANTECEDENCIA_DE_PAGINA, renderItem: ({ item, index }) => (_jsx(Animated.View, { style: estiloDaCascata(entrada, index, tf.size.space1), children: _jsxs(Pressable, { disabled: item.disabled, onPress: () => { escolher(item); fechar(); }, accessibilityRole: "menuitem", ...estadoAcessivel({
                                                    selected: item.value === value?.value, disabled: !!item.disabled,
                                                }), accessibilityHint: item.description, style: [
                                                    sf.opcao,
                                                    item.value === value?.value && sf.opcaoEscolhida,
                                                    item.disabled && sf.desabilitado,
                                                ], children: [_jsxs(View, { style: sf.textoDaOpcao, children: [_jsx(Text, { size: "md", weight: 500, children: item.label }), item.description != null && (_jsx(Text, { size: "xs", tone: "muted", children: item.description }))] }), item.value === value?.value && indicadorDaEscolhida(tf)] }) })) }), _jsx(RecuoDaFolha, { comTeclado: true })] })] }) }) })] }));
}
const TEM_NORMALIZE = (() => {
    try {
        return "é".normalize("NFD").length === 2;
    }
    catch {
        return false;
    }
})();
const dobrar = (v) => {
    const minusculo = v.toLowerCase();
    return TEM_NORMALIZE
        ? minusculo.normalize("NFD").replace(/[̀-ͯ]/g, "")
        : minusculo;
};
export function SearchField({ value, onChangeText, onSearchChange, searchDelay = ESPERA_PADRAO, placeholder, disabled, size, icon = "magnifying-glass", clearable = true, onSubmit, width, style, testID, }) {
    const t = useAureaTokens();
    const naSuperficie = useNaSuperficie();
    const maisContraste = useMaisContraste();
    const s = folha(t);
    const peleDaMarca = usePeleSobreAMarca();
    const strings = useAureaStrings();
    const campo = useCampo();
    const tam = size ?? campo?.size ?? "md";
    const inativo = disabled ?? campo?.disabled;
    const [focado, setFocado] = React.useState(false);
    const [interno, setInterno] = React.useState("");
    const texto = value ?? interno;
    const mexeu = useAvisoDeMudanca(value);
    const comX = clearable && texto.length > 0 && !inativo;
    const x = useMarcaQueEntra(comX);
    const relogio = React.useRef(null);
    const cancelar = React.useCallback(() => {
        if (relogio.current != null) {
            clearTimeout(relogio.current);
            relogio.current = null;
        }
    }, []);
    React.useEffect(() => cancelar, [cancelar]);
    const buscaAtual = React.useRef(onSearchChange);
    React.useEffect(() => { buscaAtual.current = onSearchChange; }, [onSearchChange]);
    const digitar = React.useCallback((v) => {
        setInterno(v);
        mexeu();
        onChangeText?.(v);
        if (!buscaAtual.current)
            return;
        cancelar();
        if (searchDelay <= 0) {
            buscaAtual.current(v);
            return;
        }
        relogio.current = setTimeout(() => {
            relogio.current = null;
            buscaAtual.current?.(v);
        }, searchDelay);
    }, [cancelar, mexeu, onChangeText, searchDelay]);
    return (_jsxs(View, { testID: testID, style: [
            s.caixa,
            fundoDeCampo(t, naSuperficie, maisContraste),
            { height: alturaDoTamanho(t, tam), paddingHorizontal: dentroDaBorda(t, respiroDoTamanho(t, tam)),
                gap: t.size.space2 },
            campo?.invalido && s.invalido,
            focado && bordaDeFoco(t, maisContraste, respiroDoTamanho(t, tam)),
            focado && campo?.invalido && s.invalido,
            peleDaMarca,
            peleDaMarca && focado && { borderWidth: t.size.borderWidth * 2 },
            comX && { paddingHorizontal: undefined,
                paddingStart: respiroDoTamanho(t, tam) - (focado ? t.size.focusWidth : t.size.borderWidth),
                paddingEnd: recuoDoBotaoNaPonta(t, focado ? t.size.focusWidth : t.size.borderWidth) },
            inativo && s.desabilitado,
            width != null && { width: larguraPedida(t, width), flexGrow: 0, flexShrink: 0 },
            style,
        ], children: [icon && _jsx(Icon, { name: icon, size: "sm", color: peleDaMarca?.color ?? t.color.subtleForeground }), _jsx(TextInput, { testID: testID ? `${testID}-campo` : undefined, 
                value: texto, onChangeText: digitar, placeholder: placeholder, placeholderTextColor: peleDaMarca?.color ?? t.color.subtleForeground, editable: !inativo, autoCorrect: false, autoCapitalize: "none", returnKeyType: "search", onSubmitEditing: onSubmit, onFocus: () => setFocado(true), onBlur: () => setFocado(false), accessibilityRole: "search", role: Platform.OS === "web" ? "searchbox" : undefined, accessibilityLabel: campo?.label ?? placeholder, accessibilityHint: campo?.hint, ...estadoAcessivel({ disabled: !!inativo }), style: [
                    s.campoDeTexto,
                    { fontSize: fonteDoTamanho(t, tam), fontFamily: t.font.ui[400],
                        color: t.color.foreground },
                    width === "auto" && { flexGrow: 0, flexShrink: 1, flexBasis: 10 * t.remInDp },
                    semAnelDaWeb(),
                ] }), comX && (_jsx(Animated.View, { style: { opacity: x.interpolate({ inputRange: [0, 0.5], outputRange: [0, 1], extrapolate: "clamp" }),
                    transform: [{ scale: x.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }] }, children: _jsx(IconButton, { name: "x", label: strings.searchClear, appearance: "ghost", size: "sm", onPress: () => digitar(""), testID: testID ? `${testID}-limpar` : undefined }) }))] }));
}
