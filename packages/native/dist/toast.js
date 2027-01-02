import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Animated, Easing, PanResponder, View } from "react-native";
import { SafeAreaInsetsContext, initialWindowMetrics } from "react-native-safe-area-context";
import { CloseButton } from "./actions.js";
import { canto, criarFolha, dentroDaBorda } from "./estilos.js";
import { Icon } from "./icon.js";
import { ICONE_DA_VARIANTE } from "./feedback.js";
import { useReduceMotion, driverNativo, textoDeNo, useAnuncioNoIPhone } from "./movimento.js";
import { comResistencia } from "./vida.js";
import { Text } from "./text.js";
import { AvisosContext, useAureaStrings, useAureaTokens, useLugarDosAvisos } from "./theme.js";
const SEM_RECUO = { top: 0, right: 0, bottom: 0, left: 0 };
const folha = criarFolha((t) => ({
    hospedeiro: { flex: 1 },
    pilha: {
        position: "absolute", left: 0, right: 0, bottom: 0,
        paddingHorizontal: 22, gap: 10,
        zIndex: t.size.zToast,
    },
    areaDaPilha: { position: "relative", width: "100%" },
    naPilha: { position: "absolute", bottom: 0, right: 0, transformOrigin: "bottom" },
    pilhaEmCima: { position: "absolute", left: 0, right: 0, top: 0, paddingHorizontal: 22, gap: 10, zIndex: t.size.zToast },
    naPilhaEmBaixo: { position: "absolute", bottom: 0, transformOrigin: "bottom" },
    naPilhaEmCima: { position: "absolute", top: 0, transformOrigin: "top" },
    noFim: { right: 0, alignSelf: "flex-end" },
    noMeio: { alignSelf: "center" },
    noComeco: { alignSelf: "flex-start" },
    aviso: {
        flexDirection: "row", alignItems: "center", gap: 11, padding: dentroDaBorda(t, t.size.space4),
        maxWidth: 360, width: "100%", alignSelf: "flex-end",
        borderWidth: t.size.borderWidth, borderColor: "transparent",
        ...canto(t.size.radiusCard),
        backgroundColor: t.color.popover,
        ...(t.shadowLayers.shadowMd ? { boxShadow: [...t.shadowLayers.shadowMd] } : null),
    },
    texto: { flex: 1, minWidth: 0, gap: 2 },
    grupo: { flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: 11 },
}));
const DURACAO_PADRAO = 5000;
const Ctx = AvisosContext;
export function useToast() {
    const v = React.useContext(Ctx);
    if (!v) {
        throw new Error("useToast() needs a <ToastHost> above it in the tree. " +
            "Put <ToastHost> inside <AureaProvider>, around the app.");
    }
    return v;
}
export function ToastHost({ children, max = 3, duration = DURACAO_PADRAO, offset = 0, style, testID, }) {
    const t = useAureaTokens();
    const s = folha(t);
    const inset = React.useContext(SafeAreaInsetsContext) ?? initialWindowMetrics?.insets ?? SEM_RECUO;
    const emCima = !!useLugarDosAvisos()?.startsWith("top");
    const [avisos, setAvisos] = React.useState([]);
    const proximo = React.useRef(0);
    const relogios = React.useRef(new Map()).current;
    const close = React.useCallback((id) => {
        const r = relogios.get(id);
        if (r) {
            clearTimeout(r);
            relogios.delete(id);
        }
        setAvisos((atual) => atual.filter((a) => a.id !== id));
    }, [relogios]);
    const add = React.useCallback((entrada) => {
        const id = `aurea-toast-${proximo.current++}`;
        const aviso = { ...entrada, id };
        setAvisos((atual) => {
            const proxima = [...atual, aviso];
            const excedentes = proxima.slice(0, Math.max(0, proxima.length - max));
            for (const e of excedentes) {
                const r = relogios.get(e.id);
                if (r) {
                    clearTimeout(r);
                    relogios.delete(e.id);
                }
            }
            return proxima.slice(-max);
        });
        const ms = entrada.duration ?? duration;
        if (ms > 0)
            relogios.set(id, setTimeout(() => close(id), ms));
        return id;
    }, [max, duration, close, relogios]);
    React.useEffect(() => () => {
        for (const r of relogios.values())
            clearTimeout(r);
        relogios.clear();
    }, [relogios]);
    const gerente = React.useMemo(() => ({ add, close, toasts: avisos }), [add, close, avisos]);
    const [aberta, setAberta] = React.useState(false);
    const [alturas, setAlturas] = React.useState({});
    React.useEffect(() => { if (avisos.length < 2)
        setAberta(false); }, [avisos.length]);
    const medir = React.useCallback((id, h) => setAlturas((a) => (a[id] === h ? a : { ...a, [id]: h })), []);
    const n = avisos.length;
    const ponta = t.size.space3 + t.size.space05;
    const vao = t.size.space3;
    const daFrente = [...avisos].reverse();
    const alturaDaFrente = daFrente[0] ? (alturas[daFrente[0].id] ?? 0) : 0;
    const deslocamentos = [];
    let soma = 0;
    daFrente.forEach((a, k) => { deslocamentos.push(aberta ? soma + vao * k : ponta * k); soma += alturas[a.id] ?? 0; });
    const alturaDaArea = n === 0 ? 0 : aberta ? soma + vao * (n - 1) : alturaDaFrente + ponta * (n - 1);
    return (_jsx(Ctx.Provider, { value: gerente, children: _jsxs(View, { style: [s.hospedeiro, style], testID: testID, children: [children, avisos.length > 0 ? (_jsx(View, { pointerEvents: "box-none", style: emCima
                        ? [s.pilhaEmCima, { paddingTop: Math.max(22, inset.top) + offset }]
                        : [s.pilha, { paddingBottom: Math.max(22, inset.bottom) + offset }], testID: testID ? `${testID}-pilha` : undefined, children: _jsx(View, { pointerEvents: "box-none", style: [s.areaDaPilha, { height: alturaDaArea }], children: avisos.map((a, i) => {
                            const k = n - 1 - i;
                            return _jsx(Toast, { toast: a, onClose: () => close(a.id), pilha: {
                                    deslocamento: deslocamentos[k] ?? 0, escala: aberta ? 1 : 1 - 0.05 * k,
                                    atras: !aberta && k > 0, alturaPresa: !aberta && k > 0 ? alturaDaFrente : null,
                                    aoMedir: (h) => medir(a.id, h), aoTocarAtras: () => setAberta(true),
                                } }, a.id);
                        }) }) })) : null] }) }));
}
export function Toast({ toast, onClose, stack, pilha: pilhaAntiga }) {
    const pilha = stack ?? pilhaAntiga;
    const t = useAureaTokens();
    const s = folha(t);
    const strings = useAureaStrings();
    const reduzir = useReduceMotion();
    const entrada = React.useRef(new Animated.Value(0)).current;
    const lugar = useLugarDosAvisos();
    const emCima = !!lugar?.startsWith("top");
    const lado = lugar === undefined ? undefined : lugar.endsWith("-start") ? "noComeco" : lugar.endsWith("-end") ? "noFim" : "noMeio";
    const sentido = emCima ? 1 : -1;
    const tipo = toast.type ?? "info";
    useAnuncioNoIPhone([textoDeNo(toast.title), textoDeNo(toast.description)].filter(Boolean).join(". "), { urgente: tipo === "danger", aoNascer: true });
    const visto = React.useRef(new Animated.Value(0)).current;
    const desenha = tipo === "success" && toast.icon == null;
    React.useEffect(() => {
        if (reduzir === null)
            return;
        if (reduzir) {
            entrada.setValue(1);
            visto.setValue(1);
            return;
        }
        const laco = Animated.parallel([
            Animated.spring(entrada, { toValue: 1, ...t.spring.springSmooth, useNativeDriver: driverNativo() }),
            Animated.timing(visto, { toValue: 1, duration: t.size.durationSlow, delay: t.size.durationFast,
                easing: Easing.bezier(...t.easing.easeEmphasized), useNativeDriver: driverNativo() }),
        ]);
        laco.start();
        return () => laco.stop();
    }, [reduzir, entrada, visto, t.spring.springSmooth, t.size.durationSlow, t.size.durationFast, t.easing.easeEmphasized]);
    const corDoIcone = tipo === "success" ? (t.color.success400 ?? t.color.success)
        : tipo === "warning" ? (t.color.warning400 ?? t.color.warning)
            : tipo === "danger" ? (t.color.danger400 ?? t.color.destructive)
                : (t.color.info400 ?? t.color.info);
    const deslocamento = pilha?.deslocamento ?? 0, escala = pilha?.escala ?? 1, atras = pilha?.atras ?? false;
    const subida = React.useRef(new Animated.Value(sentido * deslocamento)).current;
    const tamanho = React.useRef(new Animated.Value(escala)).current;
    const visivel = React.useRef(new Animated.Value(atras ? 0 : 1)).current;
    React.useEffect(() => {
        if (reduzir !== false) {
            subida.setValue(sentido * deslocamento);
            tamanho.setValue(escala);
            visivel.setValue(atras ? 0 : 1);
            return;
        }
        const a = Animated.parallel([
            Animated.spring(subida, { toValue: sentido * deslocamento, ...t.spring.springSmooth, useNativeDriver: driverNativo() }),
            Animated.spring(tamanho, { toValue: escala, ...t.spring.springSmooth, useNativeDriver: driverNativo() }),
            Animated.timing(visivel, { toValue: atras ? 0 : 1, duration: t.size.durationBase, easing: Easing.bezier(...t.easing.easeStandard), useNativeDriver: driverNativo() }),
        ]);
        a.start();
        return () => a.stop();
    }, [deslocamento, escala, atras, reduzir, sentido]);
    const arrasto = React.useRef(new Animated.Value(0)).current;
    const largura = React.useRef(0);
    const fecharRef = React.useRef(onClose);
    fecharRef.current = onClose;
    const gestos = React.useMemo(() => PanResponder.create({
        onMoveShouldSetPanResponder: (_e, g) => reduzir === false && !atras && Math.abs(g.dx) > 6 && Math.abs(g.dx) > Math.abs(g.dy),
        onPanResponderTerminationRequest: () => false,
        onPanResponderMove: (_e, g) => { arrasto.setValue(g.dx > 0 ? g.dx : -comResistencia(-g.dx, t.size.space6)); },
        onPanResponderRelease: (_e, g) => {
            if (g.dx > t.size.space20 || g.vx > 0.5) {
                Animated.spring(arrasto, { toValue: (largura.current || 360) + t.size.space6, velocity: g.vx, ...t.spring.springFirm,
                    useNativeDriver: driverNativo(), overshootClamping: true }).start(() => fecharRef.current());
                return;
            }
            Animated.spring(arrasto, { toValue: 0, velocity: g.vx, ...t.spring.springSmooth, useNativeDriver: driverNativo() }).start();
        },
    }), [reduzir, atras, arrasto, t.size.space6, t.size.space20, t.spring.springFirm, t.spring.springSmooth]);
    const glifo = toast.icon === false ? null : (toast.icon ?? ICONE_DA_VARIANTE[tipo]);
    return (_jsx(Animated.View, { accessibilityLiveRegion: tipo === "danger" ? "assertive" : "polite", ...(pilha ? gestos.panHandlers : null), ...(atras ? { onStartShouldSetResponder: () => true, onResponderRelease: () => pilha?.aoTocarAtras() } : null), onLayout: (e) => { largura.current = e.nativeEvent.layout.width; if (pilha && pilha.alturaPresa == null)
            pilha.aoMedir(e.nativeEvent.layout.height); }, style: [
            s.aviso,
            lado ? s[lado] : null,
            pilha && (lado === undefined ? s.naPilha : [emCima ? s.naPilhaEmCima : s.naPilhaEmBaixo, lado === "noFim" && s.noFim]),
            pilha?.alturaPresa != null && { height: pilha.alturaPresa, overflow: "hidden" },
            { opacity: entrada.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: "clamp" }), transform: [
                    { translateX: arrasto },
                    { translateY: Animated.add(subida, entrada.interpolate({ inputRange: [0, 1], outputRange: [-sentido * t.size.space3, 0] })) },
                    { scale: Animated.multiply(tamanho, entrada.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] })) },
                ] },
        ], testID: `toast-${toast.id}`, children: _jsxs(Animated.View, { style: [s.grupo, { opacity: visivel }], children: [_jsxs(View, { accessible: true, ...(tipo === "danger" ? { accessibilityRole: "alert" } : null), style: s.grupo, children: [glifo ? (desenha
                            ? _jsxs(View, { style: { width: t.size.iconMd, height: t.size.iconMd, overflow: "hidden" }, children: [_jsx(Icon, { name: glifo, size: "md", color: corDoIcone, weight: "fill" }), _jsx(Animated.View, { pointerEvents: "none", style: { position: "absolute", top: 0, bottom: 0, left: 0, width: t.size.iconMd,
                                            backgroundColor: t.color.popover, transform: [{ translateX: visto.interpolate({ inputRange: [0, 1], outputRange: [0, t.size.iconMd] }) }] } })] })
                            : _jsx(Icon, { name: glifo, size: "md", color: corDoIcone, weight: toast.icon ? undefined : "fill" })) : null, _jsxs(View, { style: s.texto, children: [_jsx(Text, { size: "base", weight: 500, style: { color: corDoIcone }, children: toast.title }), toast.description != null
                                    ? (typeof toast.description === "string"
                                        ? _jsx(Text, { size: "xs", tone: "muted", children: toast.description })
                                        : toast.description)
                                    : null] })] }), toast.action, _jsx(CloseButton, { label: strings.dismissNotification, onPress: onClose })] }) }));
}
