import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Animated, Easing, Pressable, ScrollView, View, useWindowDimensions, } from "react-native";
import { breakpoints } from "@aurea-uds/tokens/native";
import { canto, comOpacidade, criarFolha, estadoAcessivel, preenchimento, REACAO_AO_TOQUE } from "./estilos.js";
import { NaSuperficie } from "./superficie.js";
import { GrupoDeEsqueleto, Skeleton, useFaseDoEsqueleto } from "./feedback.js";
import { Icon } from "./icon.js";
import { driverNativo, useReduceMotion } from "./movimento.js";
import { Text } from "./text.js";
import { useAlturaQueAbre } from "./vida.js";
import { useAureaTokens } from "./theme.js";
const folha = criarFolha((t) => ({
    accordion: { flexDirection: "column" },
    accordionSurface: { ...canto(t.size.radiusCard), backgroundColor: t.color.card, boxShadow: [...t.shadowLayers.shadowSm] },
    gatilho: {
        flexDirection: "row", alignItems: "center", justifyContent: "space-between",
        paddingVertical: t.size.space4, paddingHorizontal: t.size.space3, gap: t.size.space4,
        ...canto(t.size.radiusControl),
    },
    gatilhoSurface: { paddingHorizontal: t.size.space5 },
    titulo: { flex: 1, minWidth: 0 },
    seta: { alignItems: "center", justifyContent: "center" },
    resposta: { paddingHorizontal: t.size.space3, paddingBottom: t.size.space4 },
    respostaSurface: { paddingHorizontal: t.size.space5 },
    fio: { height: t.size.borderWidth, backgroundColor: t.color.border },
    fioSurface: { marginHorizontal: t.size.space3 },
    inativo: { opacity: t.size.opacityDisabled },
    mais: { width: t.size.space8, height: t.size.space8, alignItems: "center", justifyContent: "center",
        ...canto(t.size.radiusFull) },
    gatilhoLg: { minHeight: t.size.space12 + t.size.space3, gap: t.size.space3 + t.size.space05, paddingVertical: 0,
        paddingHorizontal: 0, paddingStart: t.size.space5 + t.size.space05, paddingEnd: t.size.space4 },
    respostaLg: { paddingHorizontal: t.size.space5 + t.size.space05, paddingBottom: t.size.space5 },
    deLado: { flexDirection: "row", gap: t.size.space3, flexGrow: 1 },
    deLadoEmPilha: { flexDirection: "column", gap: t.size.space3 },
    cartaoDeLado: { flexBasis: t.size.space24 + t.size.space2, flexShrink: 1, minWidth: 0,
        ...canto(t.size.radiusCard), backgroundColor: t.color.card },
    cartaoEmPilha: { ...canto(t.size.radiusCard), backgroundColor: t.color.card },
    cartaoApertado: { boxShadow: [...t.shadowLayers.shadowMd] },
    gatilhoDeLado: { flexGrow: 1, flexDirection: "column", alignItems: "flex-start", justifyContent: "space-between",
        gap: t.size.space3, padding: t.size.space5, ...canto(t.size.radiusCard) },
    gatilhoDeLadoAberto: { flexGrow: 0, flexDirection: "row", alignItems: "center", gap: t.size.space4,
        paddingBottom: t.size.space2 },
    gatilhoEmPilha: { flexDirection: "row", alignItems: "center", justifyContent: "flex-start" },
    respostaDeLado: { flex: 1, minHeight: 0 },
    recheioDeLado: { paddingTop: t.size.space3, paddingHorizontal: t.size.space6, paddingBottom: t.size.space6 },
    recheioEmPilha: { padding: t.size.space3 },
    superficieDaLista: { ...canto(t.size.radiusCard), backgroundColor: t.color.card, boxShadow: [...t.shadowLayers.shadowSm],
        paddingHorizontal: t.size.space5, paddingVertical: t.size.space3 },
    fioDeCimaNaSuperficie: { left: 0, right: 0 },
    fioDaEsquerdaNaSuperficie: { top: 0, bottom: 0 },
    miolo: { position: "relative", flexGrow: 1, flexShrink: 1 },
    fioDeCima: { position: "absolute", top: 0, left: t.size.radiusCard, right: t.size.radiusCard,
        height: t.size.borderWidth, ...canto(t.size.radiusControl), backgroundColor: t.color.border },
    fioDeBaixo: { position: "absolute", bottom: 0, left: t.size.radiusCard, right: t.size.radiusCard,
        height: t.size.borderWidth, ...canto(t.size.radiusControl), backgroundColor: t.color.border },
    fioDaEsquerda: { position: "absolute", left: 0, top: t.size.radiusCard, bottom: t.size.radiusCard,
        width: t.size.borderWidth, ...canto(t.size.radiusControl), backgroundColor: t.color.border },
    fioDaDireita: { position: "absolute", right: 0, top: t.size.radiusCard, bottom: t.size.radiusCard,
        width: t.size.borderWidth, ...canto(t.size.radiusControl), backgroundColor: t.color.border },
    raizDoToque: { overflow: "hidden" },
    camada: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
    onda: { position: "absolute", top: 0, left: 0 },
}));
function useLevarA(valor, destino, semMovimento, criar) {
    const ultimo = React.useRef(destino);
    const corrente = React.useRef(null);
    React.useEffect(() => () => corrente.current?.stop(), []);
    React.useEffect(() => {
        if (ultimo.current === destino)
            return;
        ultimo.current = destino;
        corrente.current?.stop();
        corrente.current = null;
        if (semMovimento) {
            valor.setValue(destino);
            return;
        }
        const a = criar(destino);
        a.start();
        corrente.current = a;
    }, [valor, destino, semMovimento]);
}
const SAIDA_SUAVE = Easing.bezier(0, 0, 0.58, 1);
const MOLA_DA_SETA = { damping: 140, stiffness: 1000, mass: 4 };
export function Accordion({ items, variant = "default", multiple = false, defaultValue, value, onValueChange, indicator = "chevron", size = "md", orientation = "vertical", style, testID, }) {
    if (orientation === "horizontal") {
        return _jsx(AccordionDeLado, { items: items, defaultValue: defaultValue, value: value, onValueChange: onValueChange, style: style, testID: testID });
    }
    return _jsx(AccordionEmPe, { items: items, variant: variant, multiple: multiple, defaultValue: defaultValue, value: value, onValueChange: onValueChange, indicator: indicator, size: size, style: style, testID: testID });
}
function AccordionEmPe({ items, variant, multiple, defaultValue, value, onValueChange, indicator, size, style, testID, }) {
    const t = useAureaTokens();
    const s = folha(t);
    const [interno, setInterno] = React.useState(defaultValue ?? []);
    const abertos = value !== undefined ? value : interno;
    const surface = variant === "surface";
    const alternar = (id) => {
        const aberto = abertos.includes(id);
        const novo = multiple
            ? (aberto ? abertos.filter((x) => x !== id) : [...abertos, id])
            : (aberto ? [] : [id]);
        if (value === undefined)
            setInterno(novo);
        onValueChange?.(novo);
    };
    const corpo = (_jsx(View, { testID: testID, style: [s.accordion, surface && s.accordionSurface, style], children: items.map((item, i) => (_jsxs(React.Fragment, { children: [i > 0 ? _jsx(View, { style: [s.fio, surface && s.fioSurface] }) : null, _jsx(ItemDoAccordion, { item: item, aberto: abertos.includes(item.id), surface: surface, indicator: indicator, grande: size === "lg", onAlternar: alternar, testID: testID ? `${testID}-${item.id}` : undefined })] }, item.id))) }));
    return surface ? _jsx(NaSuperficie.Provider, { value: true, children: corpo }) : corpo;
}
const NIVEL_DO_ITEM = { "aria-level": 3 };
function ItemDoAccordion({ item, aberto, surface, indicator, grande, onAlternar, testID }) {
    const t = useAureaTokens();
    const s = folha(t);
    const reduzir = useReduceMotion();
    const inativo = !!item.disabled;
    const giro = React.useRef(new Animated.Value(aberto ? 1 : 0)).current;
    useLevarA(giro, aberto ? 1 : 0, reduzir !== false, (destino) => Animated.spring(giro, { toValue: destino, ...MOLA_DA_SETA, useNativeDriver: driverNativo() }));
    const altura = useAlturaQueAbre(aberto);
    const realce = surface ? t.color.secondary : comOpacidade(t.color.foreground, 0.03);
    const emTexto = (n) => typeof n === "string" || typeof n === "number";
    return (_jsxs(View, { children: [_jsx(View, { accessibilityRole: "header", ...NIVEL_DO_ITEM, children: _jsxs(Pressable, { testID: testID, disabled: inativo, 
                    onPress: () => { if (!inativo)
                        onAlternar(item.id); }, accessibilityRole: "button", ...estadoAcessivel({ expanded: aberto, disabled: inativo }), style: ({ pressed }) => [
                        s.gatilho, surface && s.gatilhoSurface, grande && s.gatilhoLg,
                        pressed && !aberto && { backgroundColor: realce },
                        inativo && s.inativo,
                    ], children: [_jsx(View, { style: s.titulo, children: emTexto(item.title) ? _jsx(Text, { size: "sm", weight: grande ? 600 : 500, children: item.title }) : item.title }), indicator === "plus" ? _jsx(MaisQueGira, { aberto: aberto }) : (_jsx(Animated.View, { style: [s.seta, { transform: [{ rotate: giro.interpolate({
                                                inputRange: [0, 1], outputRange: ["0deg", "-180deg"],
                                            }) }] }], children: _jsx(Icon, { name: "caret-down", size: "sm", color: t.color.foreground }) }))] }) }), altura.montado ? (_jsx(View, { style: altura.caixa, children: _jsx(View, { testID: testID ? `${testID}-content` : undefined, onLayout: altura.aoMedir, importantForAccessibility: aberto ? undefined : "no-hide-descendants", accessibilityElementsHidden: aberto ? undefined : true, style: [s.resposta, surface && s.respostaSurface, grande && s.respostaLg, altura.conteudo], children: emTexto(item.content)
                        ? _jsx(Text, { size: "sm", tone: "muted", leading: "relaxed", children: item.content })
                        : item.content }) })) : null] }));
}
function MaisQueGira({ aberto }) {
    const t = useAureaTokens();
    const s = folha(t);
    const reduzir = useReduceMotion();
    const p = React.useRef(new Animated.Value(aberto ? 1 : 0)).current;
    useLevarA(p, aberto ? 1 : 0, reduzir !== false, (destino) => Animated.timing(p, {
        toValue: destino, duration: t.size.durationBase, easing: Easing.bezier(...t.easing.easeStandard), useNativeDriver: driverNativo(false),
    }));
    return (_jsx(Animated.View, { testID: "aurea-accordion-mais", style: [s.mais, {
                backgroundColor: p.interpolate({ inputRange: [0, 1], outputRange: [preenchimento(t, 2), t.color.primary] }),
                transform: [{ rotate: p.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "45deg"] }) }],
            }], children: _jsx(Icon, { name: "plus", size: "sm", color: aberto ? t.color.primaryForeground : t.color.foreground }) }));
}
function AccordionDeLado({ items, defaultValue, value, onValueChange, style, testID }) {
    const t = useAureaTokens();
    const s = folha(t);
    const janela = useWindowDimensions().width;
    const [largura, setLargura] = React.useState(null);
    const emPilha = (largura ?? janela) < breakpoints.breakpointMd;
    const primeiro = items.find((i) => !i.disabled)?.id;
    const [interno, setInterno] = React.useState(defaultValue ?? (primeiro != null ? [primeiro] : []));
    const abertos = value !== undefined ? value : interno;
    const abrir = (id) => {
        if (abertos.includes(id))
            return;
        if (value === undefined)
            setInterno([id]);
        onValueChange?.([id]);
    };
    return (_jsx(View, { testID: testID, onLayout: (e) => setLargura(e.nativeEvent.layout.width), style: [emPilha ? s.deLadoEmPilha : s.deLado, style], children: items.map((item) => (_jsx(ItemDeLado, { item: item, aberto: abertos.includes(item.id), emPilha: emPilha, onAbrir: abrir, testID: testID ? `${testID}-${item.id}` : undefined }, item.id))) }));
}
function ItemDeLado({ item, aberto, emPilha, onAbrir, testID }) {
    const t = useAureaTokens();
    const s = folha(t);
    const reduzir = useReduceMotion();
    const inativo = !!item.disabled;
    const [apertado, setApertado] = React.useState(false);
    const cresce = React.useRef(new Animated.Value(aberto ? 1 : 0)).current;
    useLevarA(cresce, aberto ? 1 : 0, reduzir !== false, (destino) => Animated.timing(cresce, {
        toValue: destino, duration: 2 * t.size.durationSlow, easing: Easing.bezier(...t.easing.easeEmphasized),
        useNativeDriver: driverNativo(false),
    }));
    const emTexto = (n) => typeof n === "string" || typeof n === "number";
    const resposta = emTexto(item.content) ? _jsx(Text, { size: "sm", leading: "normal", children: item.content }) : item.content;
    return (_jsxs(Animated.View, { style: [emPilha ? s.cartaoEmPilha : [s.cartaoDeLado, { flexGrow: cresce }],
            apertado && !aberto && s.cartaoApertado], children: [_jsx(View, { accessibilityRole: "header", ...NIVEL_DO_ITEM, style: emPilha ? undefined : (aberto ? null : { flexGrow: 1 }), children: _jsx(Pressable, { testID: testID, disabled: inativo, 
                    onPress: () => { if (!inativo)
                        onAbrir(item.id); }, onPressIn: () => setApertado(true), onPressOut: () => setApertado(false), accessibilityRole: "button", ...estadoAcessivel({ expanded: aberto, disabled: inativo }), style: [s.gatilhoDeLado, aberto && s.gatilhoDeLadoAberto, emPilha && s.gatilhoEmPilha, inativo && s.inativo], children: emTexto(item.title) ? _jsx(Text, { size: "sm", weight: 500, children: item.title }) : item.title }) }), aberto ? (emPilha
                ? _jsx(View, { testID: testID ? `${testID}-content` : undefined, style: s.recheioEmPilha, children: resposta })
                : _jsx(ScrollView, { keyboardShouldPersistTaps: "handled", testID: testID ? `${testID}-content` : undefined, style: s.respostaDeLado, contentContainerStyle: s.recheioDeLado, children: resposta })) : null] }));
}
const AVISO_DE_ROLAGEM = 16;
export function ScrollShadow({ children, orientation, visibility = "auto", disabled, isEnabled: isEnabledAntigo, variant = "surface", style, testID, }) {
    const isEnabled = disabled === undefined ? isEnabledAntigo ?? true : !disabled;
    const t = useAureaTokens();
    const s = folha(t);
    const reduzir = useReduceMotion();
    const filho = React.isValidElement(children) ? children : null;
    const p = filho?.props ?? {};
    const horizontal = orientation ? orientation === "horizontal" : !!p.horizontal;
    const invertido = !!p.inverted;
    const medidas = React.useRef({ deslocamento: 0, visivel: 0, conteudo: 0 });
    const [mais, setMais] = React.useState({ antes: false, depois: false });
    const recalcular = () => {
        const { deslocamento, visivel, conteudo } = medidas.current;
        const folga = t.size.borderWidth;
        const antes = deslocamento > folga;
        const depois = visivel > 0 && conteudo - (deslocamento + visivel) > folga;
        setMais((a) => (a.antes === antes && a.depois === depois ? a : { antes, depois }));
    };
    const comecoPode = visibility !== "none" && visibility !== "bottom" && visibility !== "right";
    const fimPode = visibility !== "none" && visibility !== "top" && visibility !== "left";
    const noComeco = isEnabled && comecoPode && (invertido ? mais.depois : mais.antes);
    const noFim = isEnabled && fimPode && (invertido ? mais.antes : mais.depois);
    const opComeco = React.useRef(new Animated.Value(0)).current;
    const opFim = React.useRef(new Animated.Value(0)).current;
    const esmaecer = (v) => (destino) => 
    Animated.timing(v, { toValue: destino, duration: destino ? t.size.durationBase : t.size.durationFast,
        easing: Easing.bezier(...t.easing.easeStandard), useNativeDriver: driverNativo() });
    useLevarA(opComeco, noComeco ? 1 : 0, reduzir !== false, esmaecer(opComeco));
    useLevarA(opFim, noFim ? 1 : 0, reduzir !== false, esmaecer(opFim));
    if (!filho)
        return null;
    const rolador = React.cloneElement(filho, {
        scrollEventThrottle: p.scrollEventThrottle ?? AVISO_DE_ROLAGEM,
        onLayout: (e) => {
            const { width, height } = e.nativeEvent.layout;
            medidas.current.visivel = horizontal ? width : height;
            recalcular();
            p.onLayout?.(e);
        },
        onContentSizeChange: (w, h) => {
            medidas.current.conteudo = horizontal ? w : h;
            recalcular();
            p.onContentSizeChange?.(w, h);
        },
        onScroll: (e) => {
            const { contentOffset, layoutMeasurement, contentSize } = e.nativeEvent;
            const m = medidas.current;
            m.deslocamento = horizontal ? contentOffset.x : contentOffset.y;
            if (layoutMeasurement)
                m.visivel = horizontal ? layoutMeasurement.width : layoutMeasurement.height;
            if (contentSize)
                m.conteudo = horizontal ? contentSize.width : contentSize.height;
            recalcular();
            if (typeof p.onScroll === "function")
                p.onScroll(e);
        },
    });
    const decorativo = {
        pointerEvents: "none",
        accessibilityElementsHidden: true,
        importantForAccessibility: "no-hide-descendants",
    };
    const superficie = variant === "surface";
    const noLado = superficie && (horizontal ? s.fioDaEsquerdaNaSuperficie : s.fioDeCimaNaSuperficie);
    const fios = (_jsxs(_Fragment, { children: [_jsx(Animated.View, { ...decorativo, testID: testID ? `${testID}-start` : undefined, style: [horizontal ? s.fioDaEsquerda : s.fioDeCima, noLado, { opacity: opComeco }] }), _jsx(Animated.View, { ...decorativo, testID: testID ? `${testID}-end` : undefined, style: [horizontal ? s.fioDaDireita : s.fioDeBaixo, noLado, { opacity: opFim }] })] }));
    if (!superficie) {
        return _jsxs(View, { testID: testID, style: style, children: [rolador, fios] });
    }
    return (_jsx(View, { testID: testID, style: [s.superficieDaLista, style], children: _jsxs(View, { style: s.miolo, children: [_jsx(NaSuperficie.Provider, { value: true, children: rolador }), fios] }) }));
}
function SkeletonGroupRaiz({ children, loading, isLoading: isLoadingAntigo, isSkeletonOnly = false, animation = "pulse", style, testID, }) {
    const isLoading = loading ?? isLoadingAntigo ?? true;
    const fase = useFaseDoEsqueleto(isLoading && animation === "pulse");
    const contador = React.useRef(0);
    contador.current = 0;
    const valor = React.useMemo(() => ({ isLoading, animation, fase, vez: () => contador.current++ }), [isLoading, animation, fase]);
    if (isSkeletonOnly && !isLoading)
        return null;
    return (_jsx(GrupoDeEsqueleto.Provider, { value: valor, children: _jsx(View, { testID: testID, style: style, children: children }) }));
}
export const SkeletonGroup = Object.assign(SkeletonGroupRaiz, { Item: Skeleton });
const ESCALA_PRESSIONADA = 0.985;
const LARGURA_DE_REFERENCIA = 300;
const DURACAO_DA_ESCALA = 300;
const OPACIDADE_DO_REALCE = 0.1;
const DURACAO_DO_REALCE = 200;
const FATOR_DO_RAIO = 1.25;
const DIAGONAL_DE_REFERENCIA = 450;
const DURACAO_DA_ONDA = 1000;
const DURACAO_MINIMA_DA_ONDA = 750;
const alvoDaEscala = (escala, largura) => 1 - (1 - escala) * (largura > 0 ? LARGURA_DE_REFERENCIA / largura : 1);
const Toque = React.createContext(null);
function useToque(peca) {
    const v = React.useContext(Toque);
    if (!v)
        throw new Error(`Aurea ${peca}: use it inside a PressableFeedback.`);
    return v;
}
const criarPressionavel = () => Animated.createAnimatedComponent(Pressable);
let pressionavelAnimado = null;
function PressableFeedbackRaiz({ children, disabled, isDisabled: isDisabledAntigo, animation = true, scale = ESCALA_PRESSIONADA, style, onLayout, onPressIn, onPressOut, accessibilityRole, accessibilityState, ...resto }) {
    const isDisabled = disabled ?? isDisabledAntigo ?? false;
    const s = folha(useAureaTokens());
    const reduzir = useReduceMotion();
    const [pressionado, setPressionado] = React.useState(false);
    const [medida, setMedida] = React.useState({ largura: 0, altura: 0 });
    const tudoParado = animation === "disable-all";
    const comEscala = animation !== false && !tudoParado;
    const escala = React.useRef(new Animated.Value(1)).current;
    useLevarA(escala, pressionado && comEscala ? alvoDaEscala(scale, medida.largura) : 1, reduzir !== false, (destino) => Animated.timing(escala, {
        toValue: destino, duration: DURACAO_DA_ESCALA, easing: SAIDA_SUAVE, useNativeDriver: driverNativo(),
    }));
    const contexto = React.useMemo(() => ({ pressionado, largura: medida.largura, altura: medida.altura, tudoParado }), [pressionado, medida, tudoParado]);
    const Raiz = (pressionavelAnimado ??= criarPressionavel());
    return (_jsx(Toque.Provider, { value: contexto, children: _jsx(Raiz, { ...resto, disabled: isDisabled, accessibilityRole: accessibilityRole ?? "button", ...estadoAcessivel({ ...accessibilityState, disabled: isDisabled }), onLayout: (e) => {
                const { width, height } = e.nativeEvent.layout;
                setMedida((m) => (m.largura === width && m.altura === height ? m : { largura: width, altura: height }));
                onLayout?.(e);
            }, onPressIn: (e) => { setPressionado(true); onPressIn?.(e); }, onPressOut: (e) => { setPressionado(false); onPressOut?.(e); }, style: [s.raizDoToque, isDisabled && REACAO_AO_TOQUE.inerte,
                comEscala && { transform: [{ scale: escala }] }, style], children: children }) }));
}
function EscalaDoToque({ children, scale = ESCALA_PRESSIONADA, animation = true, style, testID }) {
    const toque = useToque("PressableFeedback.Scale");
    const reduzir = useReduceMotion();
    const ligado = animation && !toque.tudoParado;
    const valor = React.useRef(new Animated.Value(1)).current;
    useLevarA(valor, toque.pressionado && ligado ? alvoDaEscala(scale, toque.largura) : 1, reduzir !== false, (destino) => Animated.timing(valor, {
        toValue: destino, duration: DURACAO_DA_ESCALA, easing: SAIDA_SUAVE, useNativeDriver: driverNativo(),
    }));
    return (_jsx(Animated.View, { testID: testID, style: [ligado && { transform: [{ scale: valor }] }, style], children: children }));
}
function RealceDoToque({ color, opacity = OPACIDADE_DO_REALCE, animation = true, style, testID }) {
    const t = useAureaTokens();
    const s = folha(t);
    const toque = useToque("PressableFeedback.Highlight");
    const reduzir = useReduceMotion();
    const ligado = animation && !toque.tudoParado;
    const valor = React.useRef(new Animated.Value(0)).current;
    useLevarA(valor, toque.pressionado && ligado ? opacity : 0, reduzir !== false, (destino) => Animated.timing(valor, { toValue: destino, duration: DURACAO_DO_REALCE, useNativeDriver: driverNativo() }));
    if (!ligado)
        return null;
    return (_jsx(Animated.View, { testID: testID, pointerEvents: "none", accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", style: [s.camada, { backgroundColor: color ?? t.color.foreground, opacity: valor }, style] }));
}
function OndaDoToque({ color, opacity = OPACIDADE_DO_REALCE, animation = true, style, testID }) {
    const t = useAureaTokens();
    const s = folha(t);
    const toque = useToque("PressableFeedback.Ripple");
    const reduzir = useReduceMotion();
    const ligado = animation && !toque.tudoParado;
    const camadas = React.useRef([0, 1].map(() => ({
        x: new Animated.Value(0), y: new Animated.Value(0), progresso: new Animated.Value(0), viva: false, animacao: null,
    }))).current;
    const ativa = React.useRef(0);
    React.useEffect(() => () => camadas.forEach((c) => c.animacao?.stop()), [camadas]);
    const diagonal = Math.hypot(toque.largura, toque.altura);
    const raio = diagonal * FATOR_DO_RAIO;
    const duracao = Math.min(Math.max(DURACAO_DA_ONDA * (diagonal > 0 ? diagonal / DIAGONAL_DE_REFERENCIA : 1), DURACAO_MINIMA_DA_ONDA), DURACAO_DA_ONDA * 2);
    const levar = (c, destino) => {
        c.animacao?.stop();
        c.animacao = null;
        if (reduzir !== false) {
            c.progresso.setValue(destino);
            return;
        }
        const a = Animated.timing(c.progresso, { toValue: destino, duration: duracao, useNativeDriver: driverNativo() });
        a.start();
        c.animacao = a;
    };
    const tocou = (e) => {
        if (!ligado)
            return;
        const anterior = camadas[ativa.current];
        if (anterior.viva) {
            anterior.viva = false;
            levar(anterior, 2);
        }
        ativa.current = 1 - ativa.current;
        const nova = camadas[ativa.current];
        nova.animacao?.stop();
        nova.x.setValue(e.nativeEvent.locationX - raio);
        nova.y.setValue(e.nativeEvent.locationY - raio);
        nova.progresso.setValue(0);
        nova.viva = true;
        levar(nova, 1);
    };
    const soltou = () => {
        const c = camadas[ativa.current];
        if (ligado && c.viva) {
            c.viva = false;
            levar(c, 2);
        }
    };
    if (!ligado)
        return null;
    return (_jsx(View, { testID: testID, accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", onTouchStart: tocou, onTouchEnd: soltou, onTouchCancel: soltou, style: [s.camada, style], children: camadas.map((c, i) => (_jsx(Animated.View, { pointerEvents: "none", style: [s.onda, {
                    width: raio * 2, height: raio * 2, ...canto(raio), backgroundColor: color ?? t.color.foreground,
                    opacity: c.progresso.interpolate({ inputRange: [0, 1, 2], outputRange: [0, opacity, 0] }),
                    transform: [
                        { translateX: c.x }, { translateY: c.y },
                        { scale: c.progresso.interpolate({ inputRange: [0, 1, 2], outputRange: [0, 1, 1] }) },
                    ],
                }] }, i))) }));
}
export const PressableFeedback = Object.assign(PressableFeedbackRaiz, {
    Scale: EscalaDoToque,
    Highlight: RealceDoToque,
    Ripple: OndaDoToque,
});
