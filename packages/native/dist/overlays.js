import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Animated, Modal, PanResponder, Pressable, ScrollView, View, useWindowDimensions, } from "react-native";
import { breakpoints } from "@aurea-uds/tokens/native";
import { SafeAreaInsetsContext, initialWindowMetrics } from "react-native-safe-area-context";
import { Button } from "./actions.js";
import { canto, cantosDaBarra, cantosDeCima, criarFolha, dentroDaBorda, misturaOpaca } from "./estilos.js";
import { Icon } from "./icon.js";
import { FundoEmVolta, NaSuperficie } from "./superficie.js";
import { CloseButton } from "./actions.js";
import { RecuoDaFolha } from "./screen.js";
import { KeyboardAvoiding } from "./inputs.js";
import { Text } from "./text.js";
import { useAureaStrings, useTokensDoApp, ForaDaMarca } from "./theme.js";
import { useReduceMotion, driverNativo } from "./movimento.js";
import { alturaDaParada, comResistencia, escolherParada, estiloQueAssenta, useEntradaQueAssenta, useJanelaQueNasce, useSobeQuandoMuda } from "./vida.js";
const folha = criarFolha((t) => ({
    fundo: { flex: 1, backgroundColor: t.color.overlay },
    fundoDeToque: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 },
    semCor: { backgroundColor: "transparent" },
    veu: { backgroundColor: t.color.overlay },
    corpoQueAparece: { flexShrink: 1, minHeight: 0 },
    centro: { flex: 1, alignItems: "center", justifyContent: "center", padding: t.size.space5 },
    acimaDoTeclado: { flex: 1 },
    superficie: {
        width: "100%", maxWidth: 560, padding: dentroDaBorda(t, t.size.space5),
        borderWidth: t.size.borderWidth, borderColor: "transparent",
        ...canto(t.size.radiusCard),
        flexShrink: 1,
        backgroundColor: t.color.popover,
        ...(t.shadowLayers.shadowLg ? { boxShadow: [...t.shadowLayers.shadowLg] } : null),
    },
    confirmar: {},
    cabecalho: {
        flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between",
        gap: t.size.space4, marginBottom: t.size.space4,
    },
    titulo: { flex: 1 },
    tituloDaJanela: { marginBottom: t.size.space2 },
    fechar: {
        position: "absolute",
        top: t.size.space4 - t.size.borderWidth, right: t.size.space4 - t.size.borderWidth,
    },
    tituloComFechar: { paddingRight: t.size.touchControlHSm },
    fecharDaGaveta: { top: t.size.space4, right: t.size.space4 },
    corpo: { gap: 14 },
    rolagemComAnel: { margin: -(t.size.focusWidth + t.size.focusOffset) },
    anelDaRolagem: { padding: t.size.focusWidth + t.size.focusOffset },
    rodape: {
        flexDirection: "row", justifyContent: "flex-end", gap: t.size.space2,
        marginTop: t.size.space5,
    },
    gaveta: {
        position: "absolute", top: 0, bottom: 0, width: "92%", maxWidth: 480, padding: t.size.space5,
        backgroundColor: t.color.surface1,
        ...(t.shadowLayers.shadowLg ? { boxShadow: [...t.shadowLayers.shadowLg] } : null),
    },
    gavetaDireita: { right: 0, borderLeftWidth: t.size.borderWidth, borderLeftColor: "transparent" },
    gavetaEsquerda: { left: 0, borderRightWidth: t.size.borderWidth, borderRightColor: "transparent" },
    folhaBaixo: {
        position: "absolute", left: 0, right: 0, bottom: 0,
        maxHeight: "90%",
        paddingHorizontal: t.size.space5, paddingTop: t.size.space2, paddingBottom: t.size.space5,
        backgroundColor: t.color.popover,
        ...cantosDeCima(t.size.radiusSheet),
        borderTopWidth: t.size.borderWidth, borderTopColor: "transparent",
        ...(t.shadowLayers.shadowLg ? { boxShadow: [...t.shadowLayers.shadowLg] } : null),
    },
    gavetaVertical: {
        position: "absolute", left: 0, right: 0, maxHeight: "85%", paddingHorizontal: t.size.space5,
        backgroundColor: t.color.popover,
        ...(t.shadowLayers.shadowLg ? { boxShadow: [...t.shadowLayers.shadowLg] } : null),
    },
    gavetaBaixo: {
        bottom: 0, paddingTop: t.size.space2, paddingBottom: t.size.space5,
        ...cantosDeCima(t.size.radiusSheet), borderTopWidth: t.size.borderWidth, borderTopColor: "transparent",
    },
    gavetaCima: {
        top: 0, paddingBottom: t.size.space2,
        ...cantosDaBarra(0, t.size.radiusSheet), borderBottomWidth: t.size.borderWidth, borderBottomColor: "transparent",
    },
    selo: {
        alignSelf: "flex-start", alignItems: "center", justifyContent: "center",
        width: t.size.space10, height: t.size.space10, ...canto(t.size.radiusFull), marginBottom: t.size.space3,
    },
    emCima: { justifyContent: "flex-start" },
    embaixo: { justifyContent: "flex-end" },
    inteira: { maxWidth: "100%", flex: 1, alignSelf: "stretch" },
    folhaSemPuxador: { paddingTop: t.size.space5 },
    puxadorArea: { alignItems: "center", paddingVertical: t.size.space2 },
    puxador: { width: t.size.space10, height: t.size.space1, ...canto(t.size.radiusFull), backgroundColor: t.color.borderStrong },
}));
const naoAtravessa = { onStartShouldSetResponder: () => true };
const LARGURAS = { xs: 320, sm: 384, md: 448, lg: 512, xl: breakpoints.breakpointLg };
const SEM_RECUO = { top: 0, right: 0, bottom: 0, left: 0 };
const useAreaDoSistema = () => React.useContext(SafeAreaInsetsContext) ?? initialWindowMetrics?.insets ?? SEM_RECUO;
function useLugarDaJanela(t, s, placement, inteira) {
    const { width } = useWindowDimensions();
    const area = useAreaDoSistema();
    const lugar = placement === "auto" ? (width < breakpoints.breakpointSm ? "bottom" : "center") : placement ?? "center";
    if (inteira)
        return { paddingTop: t.size.space5 + area.top, paddingBottom: t.size.space5 + area.bottom };
    if (lugar === "top")
        return [s.emCima, { paddingTop: t.size.space5 + area.top }];
    if (lugar === "bottom")
        return [s.embaixo, { paddingBottom: t.size.space5 + area.bottom }];
    return null;
}
function SeloDaJanela({ t, s, icon, tom }) {
    const [fundo, tinta] = tom === "neutral" ? [t.color.secondary, t.color.foreground]
        : tom === "brand" ? [misturaOpaca(t.color.primary, t.color.secondary, 0.1), t.color.primaryEmphasis]
            : [t.color[`${tom}Bg`], t.color[`${tom}400`]];
    return (_jsx(View, { collapsable: false, style: [s.selo, { backgroundColor: fundo }], accessible: false, importantForAccessibility: "no-hide-descendants", accessibilityElementsHidden: true, children: _jsx(Icon, { name: icon, size: "md", color: tinta }) }));
}
const nada = () => { };
export function Dialog({ open, title, children, footer, onClose, scroll = true, origin, size, dismissible = true, icon, iconTone = "neutral", placement, style, testID, }) {
    const t = useTokensDoApp();
    const s = folha(t);
    const Corpo = scroll ? ScrollView : View;
    const inteira = size === "full";
    const lugar = useLugarDaJanela(t, s, placement, inteira);
    const fechar = dismissible ? onClose : undefined;
    const oX = _jsx(CloseButton, { onPress: onClose, disabled: !dismissible });
    const nasce = useJanelaQueNasce(origin, open);
    const corpo = (_jsx(Corpo, { ...(scroll ? { style: s.rolagemComAnel, contentContainerStyle: [s.corpo, s.anelDaRolagem], keyboardShouldPersistTaps: "handled" }
            : { style: [s.corpo, s.corpoQueAparece, inteira && { flexGrow: 1 }] }), children: _jsx(NaSuperficie.Provider, { value: true, children: _jsx(FundoEmVolta.Provider, { value: "cartao", children: children }) }) }));
    const entrada = useEntradaQueAssenta(open);
    const sobe = useSobeQuandoMuda(typeof title === "string" || typeof title === "number" ? title : null);
    return (_jsx(ForaDaMarca, { children: _jsx(Modal, { visible: nasce.visivel, transparent: true, animationType: nasce.ativa ? "none" : "fade", statusBarTranslucent: true, navigationBarTranslucent: true, onRequestClose: dismissible ? onClose : nada, testID: testID, children: _jsxs(KeyboardAvoiding, { style: nasce.ativa ? undefined : s.fundo, pointerEvents: nasce.saindo ? "none" : "auto", children: [nasce.ativa ? _jsx(Animated.View, { style: [s.fundoDeToque, s.veu, nasce.estiloDoVeu], pointerEvents: "none" }) : null, _jsx(Pressable, { style: s.fundoDeToque, onPress: fechar, accessible: false, testID: testID ? `${testID}-fundo` : undefined }), _jsx(View, { style: [s.centro, lugar], pointerEvents: "box-none", children: _jsxs(Animated.View, { ref: nasce.superficie, onLayout: nasce.aoMedir, onAccessibilityEscape: fechar, style: [s.superficie, size && size !== "full" && { maxWidth: LARGURAS[size] }, inteira && s.inteira,
                                nasce.estiloDaJanela ?? estiloQueAssenta(entrada, { sobe: t.size.space2, escala: 0.96 }), style], children: [icon ? (origin ? _jsx(Animated.View, { style: nasce.estiloDoConteudo, children: _jsx(SeloDaJanela, { t: t, s: s, icon: icon, tom: iconTone }) })
                                    : _jsx(SeloDaJanela, { t: t, s: s, icon: icon, tom: iconTone })) : null, _jsx(Animated.View, { style: [sobe, nasce.estiloDoConteudo], children: _jsx(Text, { size: "lg", weight: 500, font: "heading", accessibilityRole: "header", style: [s.tituloDaJanela, s.tituloComFechar], children: title }) }), origin ? _jsx(Animated.View, { style: [s.fechar, nasce.estiloDoConteudo], children: oX })
                                    : _jsx(View, { style: s.fechar, children: oX }), origin ? _jsx(Animated.View, { style: [s.corpoQueAparece, inteira && { flexGrow: 1 }, nasce.estiloDoConteudo], children: corpo }) : corpo, footer ? (origin ? _jsx(Animated.View, { style: [s.rodape, nasce.estiloDoConteudo], children: footer })
                                    : _jsx(View, { style: s.rodape, children: footer })) : null] }) })] }) }) }));
}
export function ConfirmDialog({ open, title, description, confirmLabel, cancelLabel, destructive, onConfirm, onCancel, icon, iconTone, placement, testID, }) {
    const t = useTokensDoApp();
    const s = folha(t);
    const lugar = useLugarDaJanela(t, s, placement, false);
    const strings = useAureaStrings();
    const entrada = useEntradaQueAssenta(open);
    const sobe = useSobeQuandoMuda(typeof title === "string" || typeof title === "number" ? title : null);
    return (_jsx(ForaDaMarca, { children: _jsx(Modal, { visible: open, transparent: true, animationType: "fade", statusBarTranslucent: true, navigationBarTranslucent: true, onRequestClose: onCancel, testID: testID, children: _jsx(KeyboardAvoiding, { style: s.fundo, children: _jsx(View, { style: [s.centro, lugar], children: _jsxs(Animated.View, { ...naoAtravessa, onAccessibilityEscape: onCancel, style: [s.superficie, s.confirmar, estiloQueAssenta(entrada, { sobe: t.size.space2, escala: 0.96 })], children: [icon ? _jsx(SeloDaJanela, { t: t, s: s, icon: icon, tom: iconTone ?? (destructive ? "danger" : "neutral") }) : null, _jsx(Animated.View, { style: sobe, children: _jsx(Text, { size: "lg", weight: 500, font: "heading", accessibilityRole: "header", style: s.tituloDaJanela, children: title }) }), _jsx(View, { style: s.corpo, children: typeof description === "string"
                                    ? _jsx(Text, { size: "md", tone: "muted", children: description })
                                    : description }), _jsxs(View, { style: s.rodape, children: [_jsx(Button, { appearance: "outline", onPress: onCancel, testID: testID ? `${testID}-cancelar` : undefined, children: cancelLabel ?? strings.confirmCancel }), _jsx(Button, { appearance: "solid", tone: destructive ? "danger" : "brand", onPress: onConfirm, testID: testID ? `${testID}-confirmar` : undefined, children: confirmLabel ?? strings.confirmProceed })] })] }) }) }) }) }));
}
function useParadas(snapPoints, defaultSnapPoint, tela) {
    const chave = snapPoints?.join(",") ?? "";
    return React.useMemo(() => {
        if (!snapPoints?.length)
            return null;
        const alturas = snapPoints.map((v) => alturaDaParada(v, tela));
        const maior = Math.max(...alturas);
        const inicial = alturaDaParada(defaultSnapPoint ?? snapPoints[0], tela);
        return { maior, deslocamentos: alturas.map((h) => maior - h), inicial: Math.max(0, maior - inicial) };
    }, [chave, defaultSnapPoint, tela]);
}
export function Drawer({ open, title, children, onClose, side = "right", footer, snapPoints, defaultSnapPoint, scroll = true, style, testID, }) {
    const t = useTokensDoApp();
    const s = folha(t);
    const strings = useAureaStrings();
    const reduzir = useReduceMotion();
    const progresso = React.useRef(new Animated.Value(0)).current;
    const Corpo = scroll ? ScrollView : View;
    const vertical = side === "top" || side === "bottom";
    const sentido = side === "right" || side === "bottom" ? 1 : -1;
    const { height: tela } = useWindowDimensions();
    const area = useAreaDoSistema();
    const paradas = useParadas(vertical ? snapPoints : undefined, defaultSnapPoint, tela);
    const base = React.useRef(0);
    const arrasto = React.useRef(new Animated.Value(0)).current;
    const tamanho = React.useRef(0);
    const gestos = React.useMemo(() => PanResponder.create({
        onMoveShouldSetPanResponder: (_e, g) => {
            const d = (vertical ? g.dy : g.dx) * sentido, atravessado = vertical ? g.dx : g.dy;
            if (reduzir !== false && !paradas)
                return false;
            if (vertical)
                return d > 6 ? d > Math.abs(atravessado) : paradas != null && base.current > 0 && d < -6;
            return Math.abs(d) > 6 && Math.abs(d) > Math.abs(atravessado);
        },
        onPanResponderTerminationRequest: () => false,
        onPanResponderMove: (_e, g) => {
            const d = base.current + (vertical ? g.dy : g.dx) * sentido;
            arrasto.setValue(sentido * (d > 0 ? d : -comResistencia(-d, t.size.space6)));
        },
        onPanResponderRelease: (_e, g) => {
            const d = (vertical ? g.dy : g.dx) * sentido, vel = vertical ? g.vy : g.vx, v = vel * sentido;
            const fecha = (ate) => Animated.spring(arrasto, { toValue: sentido * ate, velocity: vel, ...t.spring.springFirm,
                useNativeDriver: driverNativo(), overshootClamping: true }).start(() => onClose());
            const volta = (ate) => Animated.spring(arrasto, { toValue: sentido * ate, velocity: vel, ...t.spring.springSmooth,
                useNativeDriver: driverNativo() }).start();
            if (paradas) {
                const alvo = escolherParada(base.current + d, v, paradas.deslocamentos, paradas.maior, t.size.durationSlow);
                if (alvo === paradas.maior) {
                    if (reduzir !== false) {
                        onClose();
                        return;
                    }
                    fecha(paradas.maior);
                    return;
                }
                base.current = alvo;
                if (reduzir !== false) {
                    arrasto.setValue(sentido * alvo);
                    return;
                }
                volta(alvo);
                return;
            }
            if (d > Math.max(t.size.space20, tamanho.current / 3) || v > 0.5) {
                fecha(tamanho.current || 480);
                return;
            }
            volta(0);
        },
    }), [reduzir, vertical, sentido, paradas, arrasto, onClose, t.size.space6, t.size.space20, t.size.durationSlow, t.spring.springFirm, t.spring.springSmooth]);
    React.useLayoutEffect(() => { if (open) {
        base.current = paradas?.inicial ?? 0;
        arrasto.setValue(sentido * base.current);
    } }, [open, arrasto]);
    React.useEffect(() => {
        if (!open) {
            progresso.setValue(0);
            return;
        }
        if (reduzir !== false) {
            progresso.setValue(1);
            return;
        }
        const laco = Animated.spring(progresso, { toValue: 1, ...t.spring.springSmooth, useNativeDriver: driverNativo() });
        laco.start();
        return () => laco.stop();
    }, [open, reduzir, progresso, t.spring.springSmooth]);
    const desloca = progresso.interpolate({
        inputRange: [0, 1],
        outputRange: [sentido * (vertical ? tela : 480), 0],
    });
    const posicao = Animated.add(desloca, arrasto);
    const puxador = vertical ? (_jsx(View, { style: s.puxadorArea, accessible: false, importantForAccessibility: "no-hide-descendants", children: _jsx(View, { style: s.puxador }) })) : null;
    return (_jsx(ForaDaMarca, { children: _jsx(Modal, { visible: open, transparent: true, animationType: "none", statusBarTranslucent: true, navigationBarTranslucent: true, onRequestClose: onClose, testID: testID, children: _jsxs(KeyboardAvoiding, { style: s.fundo, children: [_jsx(Pressable, { style: s.fundoDeToque, onPress: onClose, accessible: false, testID: testID ? `${testID}-fundo` : undefined }), _jsx(View, { style: s.acimaDoTeclado, pointerEvents: "box-none", children: _jsxs(Animated.View, { ...gestos.panHandlers, onAccessibilityEscape: onClose, onLayout: (e) => { tamanho.current = vertical ? e.nativeEvent.layout.height : e.nativeEvent.layout.width; }, style: [
                                vertical ? s.gavetaVertical : s.gaveta,
                                side === "right" ? s.gavetaDireita : side === "left" ? s.gavetaEsquerda : side === "bottom" ? s.gavetaBaixo
                                    : [s.gavetaCima, { paddingTop: t.size.space5 + area.top }],
                                paradas && { height: paradas.maior, maxHeight: paradas.maior },
                                { transform: [vertical ? { translateY: posicao } : { translateX: posicao }] }, style,
                            ], children: [side === "bottom" ? puxador : null, _jsx(Text, { size: "lg", weight: 500, font: "heading", accessibilityRole: "header", style: [s.tituloDaJanela, s.tituloComFechar], children: title }), _jsx(View, { style: [s.fechar, s.fecharDaGaveta, side === "top" && { top: t.size.space4 + area.top }], children: _jsx(CloseButton, { label: strings.close, onPress: onClose }) }), _jsx(Corpo, { ...(scroll ? { style: s.rolagemComAnel, contentContainerStyle: [s.corpo, s.anelDaRolagem], keyboardShouldPersistTaps: "handled" }
                                        : { style: [s.corpo, footer != null && !vertical && { flexGrow: 1 }] }), children: _jsx(NaSuperficie.Provider, { value: true, children: _jsx(FundoEmVolta.Provider, { value: "cartao", children: children }) }) }), footer ? _jsx(View, { style: s.rodape, children: footer }) : null, side === "bottom" ? _jsx(RecuoDaFolha, {}) : side === "top" ? puxador : null] }) })] }) }) }));
}
export function BottomSheet({ open, title, children, onClose, grabber = true, draggable = true, snapPoints, defaultSnapPoint, scroll = true, style, testID, }) {
    const t = useTokensDoApp();
    const s = folha(t);
    const reduzir = useReduceMotion();
    const arrasto = React.useRef(new Animated.Value(0)).current;
    const altura = React.useRef(0);
    const [alturaDaFolha, setAlturaDaFolha] = React.useState(0);
    const Corpo = scroll ? ScrollView : View;
    const { height: tela } = useWindowDimensions();
    const paradas = useParadas(snapPoints, defaultSnapPoint, tela);
    const base = React.useRef(0);
    React.useLayoutEffect(() => { if (open) {
        base.current = paradas?.inicial ?? 0;
        arrasto.setValue(base.current);
    } }, [open, arrasto]);
    const gestos = React.useMemo(() => PanResponder.create({
        onMoveShouldSetPanResponder: (_e, g) => draggable && (g.dy > 6 || (paradas != null && base.current > 0 && g.dy < -6)),
        onPanResponderMove: (_e, g) => {
            const y = base.current + g.dy;
            arrasto.setValue(y > 0 ? y : -comResistencia(-y, t.size.space6));
        },
        onPanResponderRelease: (_e, g) => {
            if (paradas) {
                const alvo = escolherParada(base.current + g.dy, g.vy, paradas.deslocamentos, paradas.maior, t.size.durationSlow);
                if (alvo === paradas.maior) {
                    if (reduzir !== false) {
                        onClose();
                        return;
                    }
                    Animated.spring(arrasto, { toValue: paradas.maior, velocity: g.vy, ...t.spring.springFirm,
                        useNativeDriver: driverNativo(), overshootClamping: true }).start(() => onClose());
                    return;
                }
                base.current = alvo;
                if (reduzir !== false) {
                    arrasto.setValue(alvo);
                    return;
                }
                Animated.spring(arrasto, { toValue: alvo, velocity: g.vy, ...t.spring.springSmooth, useNativeDriver: driverNativo() }).start();
                return;
            }
            const limiar = Math.max(80, altura.current / 3);
            if (g.dy > limiar || g.vy > 1.2) {
                if (reduzir !== false || !altura.current) {
                    onClose();
                    return;
                }
                Animated.spring(arrasto, { toValue: altura.current, velocity: g.vy, ...t.spring.springFirm,
                    useNativeDriver: driverNativo(), overshootClamping: true }).start(() => onClose());
                return;
            }
            if (reduzir !== false) {
                arrasto.setValue(0);
                return;
            }
            Animated.spring(arrasto, { toValue: 0, velocity: g.vy, ...t.spring.springSmooth, useNativeDriver: driverNativo() }).start();
        },
    }), [draggable, onClose, arrasto, reduzir, paradas, t.spring.springFirm, t.spring.springSmooth, t.size.space6, t.size.durationSlow]);
    const veu = alturaDaFolha > 0
        ? arrasto.interpolate({ inputRange: [0, alturaDaFolha], outputRange: [1, 0.3], extrapolate: "clamp" }) : 1;
    return (_jsx(ForaDaMarca, { children: _jsx(Modal, { visible: open, transparent: true, animationType: reduzir !== false ? "none" : "slide", statusBarTranslucent: true, navigationBarTranslucent: true, onRequestClose: onClose, testID: testID, children: _jsxs(KeyboardAvoiding, { style: [s.fundo, s.semCor], children: [_jsx(Animated.View, { pointerEvents: "none", style: [s.fundoDeToque, s.veu, { opacity: veu }] }), _jsx(Pressable, { style: s.fundoDeToque, onPress: onClose, accessible: false, testID: testID ? `${testID}-fundo` : undefined }), _jsx(View, { style: s.acimaDoTeclado, pointerEvents: "box-none", children: _jsxs(Animated.View, { ...naoAtravessa, ...gestos.panHandlers, onAccessibilityEscape: onClose, onLayout: (e) => { altura.current = e.nativeEvent.layout.height; setAlturaDaFolha(altura.current); }, style: [s.folhaBaixo, !grabber && s.folhaSemPuxador, paradas && { height: paradas.maior, maxHeight: paradas.maior },
                                { transform: [{ translateY: arrasto }] }, style], children: [grabber ? (_jsx(View, { style: s.puxadorArea, accessible: false, importantForAccessibility: "no-hide-descendants", children: _jsx(View, { style: s.puxador }) })) : null, title ? (_jsx(View, { style: s.cabecalho, children: _jsx(Text, { size: "lg", weight: 500, font: "heading", accessibilityRole: "header", style: s.titulo, children: title }) })) : null, _jsx(Corpo, { ...(scroll ? { style: s.rolagemComAnel, contentContainerStyle: [s.corpo, s.anelDaRolagem], keyboardShouldPersistTaps: "handled" } : { style: s.corpo }), children: _jsx(NaSuperficie.Provider, { value: true, children: _jsx(FundoEmVolta.Provider, { value: "cartao", children: children }) }) }), _jsx(RecuoDaFolha, {})] }) })] }) }) }));
}
