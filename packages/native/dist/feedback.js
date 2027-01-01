import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Animated, Easing, View } from "react-native";
import { Button, CloseButton } from "./actions.js";
import { canto, comOpacidade, criarFolha, estadoAcessivel, letraDoToken, misturaNoOklab, preenchimento as textoNoFundo } from "./estilos.js";
import { useFundoEmVolta } from "./superficie.js";
import { Icon } from "./icon.js";
import { IconeEmMoldura } from "./moldura.js";
import { AnelQueGira } from "./giro.js";
import { useReduceMotion, driverNativo, jaNaTela, textoDeNo, useAnuncioNoIPhone } from "./movimento.js";
import { animarMola, NumeroQueRola, useAlturaQueSegue, useCaixaQueAbre, useCaixaQueFecha, useSobeQuandoMuda } from "./vida.js";
import { gravidadeDoEstado } from "./strings.js";
import { Text } from "./text.js";
import { useAureaStrings, useAureaTokens } from "./theme.js";
const cinzaDeCarga = (t) => (t.brand === "ember" && t.theme === "dark" ? t.color.secondaryHover : t.color.surface3);
const folha = criarFolha((t) => ({
    esqueleto: { ...canto(7), backgroundColor: cinzaDeCarga(t) },
    trilho: { height: t.size.space2, ...canto(t.size.radiusFull), backgroundColor: cinzaDeCarga(t), overflow: "hidden" },
    preenchimento: { height: "100%", ...canto(t.size.radiusFull), backgroundColor: t.color.primary },
    campoProgresso: { gap: t.size.space1 },
    apoioProgresso: { alignSelf: "flex-end" },
    cabecaProgresso: { flexDirection: "row", alignItems: "flex-end", gap: t.size.space1 },
    nomeProgresso: { flex: 1, minWidth: 0 },
    apoioNaLinha: { marginLeft: "auto" },
    trilho_sm: { height: t.size.space1 }, trilho_md: {}, trilho_lg: { height: t.size.space3 },
    algarismos: { fontVariant: ["tabular-nums"] },
    alerta: {
        flexDirection: "row", alignItems: "flex-start", gap: t.size.space3,
        padding: t.size.space3,
        ...canto(t.size.radiusCard),
        backgroundColor: t.color.card, boxShadow: [...t.shadowLayers.shadowSm],
    },
    grupoDoAlerta: {
        flex: 1, minWidth: 0,
        flexDirection: "row", alignItems: "flex-start", gap: t.size.space3,
    },
    corpoDoAlerta: { flex: 1, gap: 2 },
    alertaSuave: { backgroundColor: "transparent", boxShadow: [] },
    alertaComAcao: { flexWrap: "wrap" },
    acaoDoAlerta: {
        width: "100%", flexDirection: "row", alignItems: "center", gap: t.size.space2,
        paddingLeft: t.size.iconMd + t.size.space3,
    },
    vazio: {
        alignItems: "center", gap: t.size.space3,
        paddingVertical: t.size.space10, paddingHorizontal: t.size.space6,
    },
    vazioTextos: { alignItems: "center", gap: t.size.space3 },
    regiao: { gap: t.size.space3 },
}));
export function Spinner({ size = "md", label, decorative, style, testID }) {
    const t = useAureaTokens();
    const strings = useAureaStrings();
    const lado = size === "xl" ? t.size.space10 : size === "lg" ? t.size.iconXl : size === "md" ? t.size.iconLg : t.size.iconSm;
    const acessibilidade = decorative
        ? { accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants" }
        : { accessible: true, accessibilityRole: "progressbar",
            accessibilityLabel: label ?? strings.loading };
    return _jsx(AnelQueGira, { lado: lado, cor: t.color.foreground, acessibilidade: acessibilidade, style: style, testID: testID });
}
export const GrupoDeEsqueleto = React.createContext(null);
export function usePulsoDoEsqueleto(ativo) {
    const reduzir = useReduceMotion();
    const opacidade = React.useRef(new Animated.Value(1)).current;
    React.useEffect(() => {
        if (!ativo || reduzir !== false) {
            opacidade.setValue(1);
            return;
        }
        const laco = Animated.loop(Animated.sequence([
            Animated.timing(opacidade, { toValue: 0.55, duration: 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: driverNativo() }),
            Animated.timing(opacidade, { toValue: 1, duration: 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: driverNativo() }),
        ]));
        laco.start();
        return () => laco.stop();
    }, [ativo, opacidade, reduzir]);
    return opacidade;
}
export function useFaseDoEsqueleto(ativo) {
    const reduzir = useReduceMotion();
    const fase = React.useRef(new Animated.Value(0)).current;
    React.useEffect(() => {
        if (!ativo || reduzir !== false) {
            fase.setValue(0);
            return;
        }
        const laco = Animated.loop(Animated.timing(fase, { toValue: 1, duration: 2000, easing: Easing.linear, useNativeDriver: driverNativo() }));
        laco.start();
        return () => laco.stop();
    }, [ativo, fase, reduzir]);
    return fase;
}
export function ondaDoEsqueleto(fase, vez, passo) {
    const atrasada = Animated.modulo(Animated.add(fase, 1 - Math.min(vez, 5) * passo), 1);
    return atrasada.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0.55, 1], easing: Easing.inOut(Easing.ease) });
}
export function Skeleton({ width, height, radius, style, testID, loading, isLoading: isLoadingAntigo, children, animation }) {
    const isLoading = loading ?? isLoadingAntigo;
    const t = useAureaTokens();
    const s = folha(t);
    const reduzir = useReduceMotion();
    const grupo = React.useContext(GrupoDeEsqueleto);
    const carregando = isLoading ?? grupo?.isLoading ?? true;
    const pulsa = (animation ?? grupo?.animation ?? "pulse") === "pulse";
    const vez = React.useRef(null);
    if (vez.current === null && grupo)
        vez.current = grupo.vez();
    const fase = pulsa && grupo?.animation === "pulse" ? grupo.fase : null;
    const passo = t.size.durationBase / 2000;
    const doGrupo = React.useMemo(() => fase ? ondaDoEsqueleto(fase, vez.current ?? 0, passo) : null, [fase, passo]);
    const proprio = usePulsoDoEsqueleto(carregando && pulsa && !doGrupo);
    const montado = React.useRef(false);
    const entrada = React.useMemo(() => new Animated.Value(montado.current && reduzir === false ? 0 : 1), [carregando]);
    React.useEffect(() => { montado.current = true; }, []);
    React.useEffect(() => {
        if (carregando || reduzir !== false) {
            entrada.setValue(1);
            return;
        }
        const a = Animated.spring(entrada, { toValue: 1, ...t.spring.springSmooth, useNativeDriver: driverNativo() });
        a.start();
        return () => a.stop();
    }, [entrada]);
    const comTroca = isLoading !== undefined || grupo != null;
    const altura = useAlturaQueSegue(carregando);
    if (!carregando) {
        const chegando = _jsx(Animated.View, { style: { opacity: entrada, transform: [{ translateY: entrada.interpolate({ inputRange: [0, 1], outputRange: [t.size.space1, 0] }) }] }, children: children });
        return comTroca ? _jsx(View, { style: altura.estilo, children: _jsx(View, { onLayout: altura.aoMedir, children: chegando }) }) : chegando;
    }
    const caixa = (_jsx(Animated.View, { testID: testID, onLayout: comTroca ? altura.aoMedir : undefined, accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", style: [
            s.esqueleto,
            { width: width ?? "100%", height: height ?? t.size.space4 },
            radius != null && { ...canto(radius) },
            { opacity: doGrupo ?? proprio },
            style,
        ] }));
    return caixa;
}
const COR_DO_TOM = {
    brand: "primary", neutral: "mutedForeground", success: "success",
    warning: "warning", danger: "destructive", info: "info",
};
export function Progress({ value, label, detail, tone = "brand", showLabel = false, showValue = false, size = "md", style, testID }) {
    const t = useAureaTokens();
    const s = folha(t);
    const reduzir = useReduceMotion();
    const semTotal = value == null || Number.isNaN(value);
    const pct = semTotal ? undefined : Math.max(0, Math.min(100, value));
    const cor = letraDoToken(t, COR_DO_TOM[tone]);
    const noInset = useFundoEmVolta() === "inset" && { backgroundColor: textoNoFundo(t, 2) };
    const [mostrado, setMostrado] = React.useState(pct);
    const atual = React.useRef(pct);
    React.useEffect(() => {
        const de = atual.current;
        if (pct == null || de == null || reduzir !== false || Math.abs(de - pct) < 0.01) {
            atual.current = pct;
            setMostrado(pct);
            return;
        }
        return animarMola(de, pct, t.spring.springFirm, (x) => { atual.current = x; setMostrado(x); }, { eps: 0.05 });
    }, [pct, reduzir, t.spring.springFirm]);
    const largo = mostrado == null ? pct : Math.round(mostrado * 100) / 100;
    const temApoio = detail != null && detail !== false && detail !== "";
    const emTexto = temApoio && (typeof detail === "string" || typeof detail === "number") ? String(detail) : undefined;
    const nome = showLabel && !!label;
    const porCento = showValue && !temApoio && pct != null ? `${Math.round(pct)}%` : undefined;
    const trilho = [s.trilho, s[`trilho_${size}`], noInset];
    const [largura, setLargura] = React.useState(0);
    const corrida = React.useRef(new Animated.Value(0)).current;
    const corre = semTotal && reduzir === false && largura > 0;
    React.useEffect(() => {
        if (!corre)
            return;
        corrida.setValue(0);
        const laco = Animated.loop(Animated.timing(corrida, {
            toValue: 1, duration: 1500, easing: Easing.bezier(0.65, 0, 0.35, 1), useNativeDriver: driverNativo(),
        }));
        laco.start();
        return () => laco.stop();
    }, [corrida, corre, largura]);
    const pedaco = largura * 0.4;
    const preenchimento = !semTotal
        ? _jsx(View, { style: [s.preenchimento, { width: `${largo}%`, backgroundColor: cor }] })
        : corre
            ? _jsx(Animated.View, { style: [s.preenchimento, { width: pedaco, backgroundColor: cor },
                    { transform: [{ translateX: corrida.interpolate({ inputRange: [0, 1], outputRange: [-pedaco, pedaco * 3.5] }) }] }] })
            : _jsx(View, { style: [s.preenchimento, { width: "100%", backgroundColor: cor, opacity: t.size.opacityDisabled }] });
    const valor = semTotal
        ? (emTexto != null ? { text: emTexto } : undefined)
        : { min: 0, max: 100, now: pct, ...(emTexto != null && { text: `${pct}%, ${emTexto}` }) };
    const papel = {
        testID, accessible: true, accessibilityRole: "progressbar",
        accessibilityLabel: label, accessibilityValue: valor,
    };
    const medir = semTotal ? (e) => setLargura(e.nativeEvent.layout.width) : undefined;
    if (!temApoio && !nome && porCento == null) {
        return _jsx(View, { ...papel, onLayout: medir, style: [...trilho, style], children: preenchimento });
    }
    const letraDoApoio = (x, noLugar) => _jsx(Text, { type: "body-sm", weight: 500, tone: "muted", style: [noLugar, s.algarismos], children: x });
    const noLugar = nome ? s.apoioNaLinha : s.apoioProgresso;
    const apoio = emTexto != null ? letraDoApoio(emTexto, noLugar)
        : temApoio ? _jsx(View, { style: noLugar, children: detail })
            : porCento != null
                ? _jsx(View, { style: noLugar, children: _jsx(NumeroQueRola, { linha: t.size.textSm * t.size.leadingNormal, render: (x) => letraDoApoio(x, {}), children: porCento }) })
                : null;
    return (_jsxs(View, { ...papel, style: [s.campoProgresso, style], children: [nome
                ? _jsxs(View, { style: s.cabecaProgresso, children: [_jsx(Text, { type: "body-sm", weight: 500, style: s.nomeProgresso, children: label }), apoio] })
                : apoio, _jsx(View, { onLayout: medir, style: trilho, children: preenchimento })] }));
}
export const ALERT_ICONS = {
    neutral: "info",
    brand: "info",
    info: "info",
    success: "check-circle",
    warning: "warning",
    danger: "x-circle",
};
export const ICONE_DA_VARIANTE = ALERT_ICONS;
export function Alert({ variant, tone, state, title, icon, onDismiss, appearance, action, children, style, 
accessibilityLabel, accessibilityHint, ...rest }) {
    const t = useAureaTokens();
    const s = folha(t);
    const strings = useAureaStrings();
    const v = tone ?? variant ?? (state ? gravidadeDoEstado(state) : "neutral");
    const corDoIcone = v === "success" ? (t.color.success400 ?? t.color.success)
        : v === "warning" ? (t.color.warning400 ?? t.color.warning)
            : v === "danger" ? (t.color.danger400 ?? t.color.destructive)
                : v === "neutral" ? t.color.foreground
                    : v === "brand" ? t.color.link
                        : (t.color.info400 ?? t.color.info);
    const suave = appearance === "soft" && t.brand !== "ember";
    const corDoTituloSuave = suave && v !== "neutral" ? misturaNoOklab(corDoIcone, t.color.foreground, 0.75) : undefined;
    const fundoEmVolta = useFundoEmVolta();
    const [chegouDepois] = React.useState(jaNaTela);
    useAnuncioNoIPhone(accessibilityLabel
        ?? [textoDeNo(title), textoDeNo(children ?? (state ? strings.universalState[state] : null))].filter(Boolean).join(". "), { urgente: v === "danger", aoNascer: v === "danger" || chegouDepois });
    const caixa = useCaixaQueFecha();
    const abre = useCaixaQueAbre();
    const fracao = caixa.fracao ?? abre.fracao;
    const reduzir = useReduceMotion();
    const troca = React.useRef(new Animated.Value(1)).current;
    const tomAntes = React.useRef(v);
    React.useEffect(() => {
        if (tomAntes.current === v)
            return;
        tomAntes.current = v;
        if (reduzir !== false)
            return;
        troca.setValue(0);
        const a = Animated.timing(troca, { toValue: 1, duration: t.size.durationSlow, easing: Easing.bezier(...t.easing.easeEmphasized), useNativeDriver: driverNativo() });
        a.start();
        return () => a.stop();
    }, [v]);
    const descida = t.size.space1 + t.size.space05;
    return (_jsxs(View
    , { 
        accessibilityLiveRegion: v === "danger" ? "assertive" : "polite", style: [s.alerta, !suave && fundoEmVolta === "cartao" && { backgroundColor: textoNoFundo(t, 1) }, suave && [s.alertaSuave, { backgroundColor: comOpacidade(corDoIcone, 0.14) }],
            action != null && s.alertaComAcao, style, abre.estilo, caixa.estilo,
            fracao != null && { paddingVertical: t.size.space3 * fracao }], ...rest, onLayout: (e) => { abre.aoMedir(e); caixa.aoMedir(e); rest.onLayout?.(e); }, children: [_jsxs(View, { accessible: true, accessibilityLabel: accessibilityLabel, accessibilityHint: accessibilityHint, ...(v === "danger" ? { accessibilityRole: "alert" } : null), style: s.grupoDoAlerta, children: [_jsx(Animated.View, { style: { opacity: troca, transform: [{ scale: troca.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }] }, children: _jsx(Icon, { name: icon ?? ICONE_DA_VARIANTE[v], size: "md", color: corDoIcone, weight: icon ? undefined : "fill" }) }), _jsxs(Animated.View, { style: [s.corpoDoAlerta, { opacity: troca, transform: [{ translateY: troca.interpolate({ inputRange: [0, 1], outputRange: [descida, 0] }) }] }], children: [title != null && (suave
                                ? _jsx(Text, { size: "base", weight: 700, style: corDoTituloSuave ? { color: corDoTituloSuave } : undefined, children: title })
                                : _jsx(Text, { size: "base", weight: 500, tone: v === "neutral" || v === "brand" ? undefined : v, style: v === "brand" ? { color: corDoIcone } : undefined, children: title })), children != null
                                ? (typeof children === "string" ? _jsx(Text, { size: suave ? "base" : "xs", tone: suave ? undefined : "muted", children: children }) : children)
                                : state ? _jsx(Text, { size: suave ? "base" : "xs", tone: suave ? undefined : "muted", children: strings.universalState[state] }) : null] })] }), onDismiss ? _jsx(CloseButton, { label: strings.close, onPress: () => caixa.fechar(onDismiss) }) : null, action != null ? _jsx(View, { style: s.acaoDoAlerta, children: action }) : null] }));
}
export function EmptyState({ icon = "file", title, description, action, state, framed = true, style, testID, }) {
    const t = useAureaTokens();
    const s = folha(t);
    const strings = useAureaStrings();
    const desc = description ?? (state ? strings.universalState[state] : null);
    const chave = typeof title === "string" && (desc == null || typeof desc === "string") ? `${title}\u0000${desc ?? ""}` : null;
    const sobe = useSobeQuandoMuda(chave);
    const altura = useAlturaQueSegue(chave);
    const textos = (_jsxs(_Fragment, { children: [typeof title === "string"
                ? _jsx(Text, { size: "base", weight: 600, font: "heading", leading: "tight", align: "center", children: title })
                : title, desc != null && (typeof desc === "string"
                ? _jsx(Text, { size: "sm", tone: "muted", align: "center", children: desc })
                : desc)] }));
    return (_jsxs(View, { testID: testID, style: [s.vazio, style], children: [framed
                ? _jsx(IconeEmMoldura, { icon: icon, moldura: t.size.space16, glifo: t.size.iconXl })
                : _jsx(Icon, { name: icon, size: t.size.iconXl, color: t.color.mutedForeground }), chave == null ? textos : (_jsx(View, { style: altura.estilo, children: _jsx(Animated.View, { onLayout: altura.aoMedir, style: [s.vazioTextos, sobe], children: textos }, chave) })), action] }));
}
class BarreiraDeErro extends React.Component {
    state = { quebrou: false };
    static getDerivedStateFromError() { return { quebrou: true }; }
    componentDidCatch(erro, info) { this.props.onCatch?.(erro, info); }
    tentar = () => this.setState({ quebrou: false });
    render() { return this.state.quebrou ? this.props.falha(this.tentar) : this.props.children; }
}
export function DataState({ catchErrors, onCatch, ...props }) {
    const t = useAureaTokens();
    const s = folha(t);
    const strings = useAureaStrings();
    if (!catchErrors)
        return _jsx(CorpoDoDataState, { ...props });
    return (_jsx(BarreiraDeErro, { onCatch: onCatch, falha: (tentar) => (_jsxs(View, { style: [s.regiao, props.style], children: [_jsx(Alert, { variant: "danger", children: props.message ?? strings.dataCrashed }), _jsx(View, { style: { alignSelf: "flex-start" }, children: _jsx(Button, { tone: "neutral", size: "sm", onPress: tentar, children: strings.dataRetry }) })] })), children: _jsx(CorpoDoDataState, { ...props }) }));
}
function CorpoDoDataState({ state, message, skeleton, emptyTitle, emptyIcon, action, children, style, ...rest }) {
    const t = useAureaTokens();
    const s = folha(t);
    const strings = useAureaStrings();
    const conteudo = () => (typeof children === "function" ? children() : children);
    const caixa = (dentro, ocupado) => (_jsx(View, { ...estadoAcessivel(ocupado ? { busy: true } : undefined), style: [s.regiao, style], ...rest, children: dentro }));
    if (state === "loading")
        return caixa(skeleton ?? _jsx(Skeleton, { height: t.size.space8 }), true);
    if (state === "error") {
        return caixa(_jsx(Alert, { variant: "danger", children: message ?? strings.dataError }));
    }
    if (state === "empty") {
        return caixa(_jsx(EmptyState, { icon: emptyIcon, title: emptyTitle ?? strings.dataEmpty, description: message, action: action }));
    }
    if (state) {
        return caixa(_jsxs(_Fragment, { children: [_jsx(Alert, { variant: gravidadeDoEstado(state), state: state, children: message }), conteudo()] }));
    }
    return caixa(conteudo());
}
