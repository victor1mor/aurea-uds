import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Animated, Easing, Image, Pressable, View } from "react-native";
import { IconButton, folgaDoToque } from "./actions.js";
import { canto, cantosDaBarra, acentoDoTom, comOpacidade, criarFolha, estadoAcessivel, fioDoAcabamento, fundoDoTom, misturaNoOklab, misturaOpaca, preenchimento, preenchimentoDoTom, dentroDaBorda } from "./estilos.js";
import { useFundoEmVolta } from "./superficie.js";
import { Card } from "./layout.js";
import { gravidadeDoEstado } from "./strings.js";
import { Icon } from "./icon.js";
import { Text } from "./text.js";
import { animarMola, estiloQueAssenta, NumeroQueRola, TextoQueTroca } from "./vida.js";
import { driverNativo, useReduceMotion } from "./movimento.js";
import { SobreAMarca, useAureaStrings, useAureaTokens } from "./theme.js";
import { useTendenciaQueEntra } from "./vida-dados.js";
import { useContagemQueComeca } from "./vida-graficos.js";
const folha = criarFolha((t) => ({
    selo: {
        flexDirection: "row", alignItems: "center", justifyContent: "center", gap: t.size.space1,
        paddingVertical: dentroDaBorda(t, t.size.space1), paddingHorizontal: dentroDaBorda(t, t.size.space3),
        borderWidth: t.size.borderWidth, ...canto(t.size.radiusControl),
        backgroundColor: t.color.secondary, borderColor: "transparent",
    },
    selo_xs: { minHeight: t.size.space4, paddingVertical: 0, paddingHorizontal: t.size.space1, borderWidth: 0 },
    selo_sm: { paddingVertical: dentroDaBorda(t, t.size.space05), paddingHorizontal: dentroDaBorda(t, t.size.space2) },
    selo_md: {},
    selo_lg: { paddingVertical: dentroDaBorda(t, t.size.space1 * 1.5), paddingHorizontal: dentroDaBorda(t, t.size.space4) },
    ponto: { width: t.size.space2, height: t.size.space2, ...canto(t.size.radiusFull) },
    miniatura: { width: t.size.space4, height: t.size.space4, ...canto(t.size.radiusFull), resizeMode: "cover" },
    justo: { alignSelf: "flex-start" },
    ancora: { position: "relative", alignSelf: "flex-start" },
    sobreposto: { position: "absolute", zIndex: 1, paddingVertical: 0, paddingHorizontal: t.size.space05,
        borderWidth: t.size.borderWidth, borderColor: "transparent" },
    estado: { flexDirection: "row", alignItems: "center", gap: t.size.space2 },
    pontoDeEstado: { width: t.size.space2, height: t.size.space2, ...canto(t.size.radiusFull) },
    avatar: {
        alignItems: "center", justifyContent: "center", overflow: "hidden",
        ...canto(t.size.radiusFull), backgroundColor: misturaOpaca(t.color.foreground, t.color.background, 0.2),
        borderWidth: t.size.borderWidth, borderColor: "transparent",
    },
    imagem: { width: "100%", height: "100%" },
    kpi: { gap: t.size.space1 },
    tendencia: { flexDirection: "row", alignItems: "flex-start", gap: t.size.space1 },
    seta: { height: t.size.textBase * t.size.leadingNormal, justifyContent: "center" },
    kpiMarca: { backgroundColor: t.color.primary, borderColor: "transparent", boxShadow: [...t.shadowLayers.shadowMd],
        paddingTop: t.size.space5, paddingHorizontal: t.size.space5, paddingBottom: t.size.space4 },
    barrasCaixa: { marginTop: t.size.space3, paddingTop: t.size.space6, gap: t.size.space1 },
    leitura: { position: "absolute", top: 0, left: 0 },
    barras: { flexDirection: "row", alignItems: "flex-end", gap: t.size.space2 },
    barra: { flex: 1, height: "100%", justifyContent: "flex-end", alignItems: "center", ...canto(t.size.radiusXs) },
    barraCheia: { width: "100%", maxWidth: t.size.space8, ...cantosDaBarra(t.size.radiusFull, t.size.radiusXs) },
    barrasNomes: { flexDirection: "row", gap: t.size.space2 },
    barraNome: { flex: 1, alignItems: "center" },
}));
export const formatBadgeCount = (count, max = 99) => count > max ? `${max}+` : String(count);
export const formatarContagem = formatBadgeCount;
export const LETRA_DO_SELO = (t, size) => size === "lg" ? { fontSize: t.size.textBase, lineHeight: t.size.space6 }
    : size === "md" ? { fontSize: t.size.textSm, lineHeight: t.size.space5 }
        : { fontSize: t.size.textXs, lineHeight: t.size.space4 };
export function Badge({ tone: tomPedido = "neutral", emphasis = "soft", size = "md", dot, count, max = 99, showZero, leading, trailing, fit = "auto", anchor, anchorShape = "square", badgeContent, invisible, ring, image, imageAlt = "", children, style, ...rest }) {
    const tone = tomPedido === "brand" ? "primary" : tomPedido === "running" ? "info" : tomPedido === "paused" ? "warning"
        : tomPedido === "review" ? "violet" : tomPedido;
    const offline = tone === "offline";
    const suave = emphasis === "soft" || emphasis === "flat";
    const t = useAureaTokens();
    const s = folha(t);
    const categoria = ehCategoria(tone) ? coresDaCategoria(t)[tone] : null;
    const acento = categoria ? categoria[0] : offline ? t.color.subtleForeground : acentoDoTom(t, tone);
    const fundo = categoria ? categoria[1] : offline ? preenchimento(t, 1) : fundoDoTom(t, tone);
    const fundoEmVolta = useFundoEmVolta();
    const erroNoErro = fundoEmVolta === "erro" && tone === "danger" && suave;
    const semFundo = (fundoEmVolta === "inset" && tone === "neutral" && suave) || erroNoErro;
    const cheio = categoria ? undefined : offline ? [t.color.mutedForeground, t.color.background] : preenchimentoDoTom(t, tone);
    const pele = emphasis === "solid"
        ? { backgroundColor: cheio ? cheio[0] : acento, borderColor: "transparent" }
        : emphasis === "outline"
            ? { backgroundColor: comOpacidade(acento, 0.16), borderColor: "transparent" }
            : tone === "neutral"
                ? {}
                : { backgroundColor: fundo, borderColor: "transparent" };
    const peleNoFundo = semFundo ? { backgroundColor: preenchimento(t, 2), borderColor: "transparent" } : pele;
    const letra = tone === "neutral" ? t.color.secondaryForeground : acento;
    const corDoTexto = erroNoErro ? misturaNoOklab(acento, t.color.foreground, 0.6)
        : emphasis === "solid" ? (cheio ? cheio[1] : t.color.background)
            : emphasis === "outline" && tone !== "primary" ? misturaOpaca(letra, t.color.foreground, 0.8) : letra;
    const fio = ring && emphasis !== "solid"
        ? { boxShadow: [fioDoAcabamento(t, categoria || offline ? "neutral" : tone, letra)] } : null;
    const marcaDoFio = ring !== undefined ? { dataSet: { ring: String(ring) } } : {};
    const numero = count != null ? formatarContagem(count, max) : undefined;
    const miolo = anchor ? (numero ?? badgeContent) : (numero ?? children);
    const soPonto = !!dot && miolo == null;
    const folga = anchor && React.isValidElement(children) && children.type === IconButton
        ? folgaDoToque(t, children.props.size) : 0;
    const ladoDoPonto = anchor ? t.size.space2 + 2 * t.size.borderWidth : t.size.space2;
    const minimo = soPonto ? ladoDoPonto : MINIMO_PRESO(t, size);
    const [medida, setMedida] = React.useState(null);
    const aoMedir = anchor ? (e) => {
        const { width: w, height: h } = e.nativeEvent.layout;
        if (!medida || medida.w !== w || medida.h !== h)
            setMedida({ w, h });
    } : undefined;
    const [alvo, setAlvo] = React.useState(null);
    const redondo = anchor && anchorShape === "circle";
    const aoMedirOAlvo = redondo ? (e) => {
        const { width: w, height: h } = e.nativeEvent.layout;
        if (!alvo || alvo.w !== w || alvo.h !== h)
            setAlvo({ w, h });
        rest.onLayout?.(e);
    } : rest.onLayout;
    const ehTexto = typeof miolo === "string" || typeof miolo === "number";
    const linhaDaLetra = anchor ? Math.min(LETRA_DO_SELO(t, size).lineHeight, minimo - 2 * t.size.borderWidth) : LETRA_DO_SELO(t, size).lineHeight;
    const letraDoSelo = (x) => _jsx(Text, { weight: 500, style: [LETRA_DO_SELO(t, size),
            anchor && { lineHeight: linhaDaLetra },
            { color: corDoTexto }], children: x });
    const rola = numero != null || typeof miolo === "number";
    const texto = ehTexto ? String(miolo) : "";
    const largura = useLarguraDoSelo(texto, ehTexto, rola);
    const conteudo = (vivo, texto) => _jsxs(_Fragment, { children: [dot && !soPonto && _jsx(View, { style: [s.ponto, { backgroundColor: corDoTexto }] }), !soPonto && image != null && image !== ""
                ? _jsx(Image, { source: typeof image === "string" ? { uri: image } : image, accessible: !!imageAlt, accessibilityLabel: imageAlt || undefined, style: s.miniatura })
                : null, !soPonto && leading, ehTexto
                ? (!vivo ? letraDoSelo(texto)
                    : rola ? _jsx(NumeroQueRola, { linha: linhaDaLetra, render: (x) => letraDoSelo(x), aoTerminar: largura.soltar, children: texto })
                        : _jsx(TextoQueTroca, { render: (x) => letraDoSelo(x), children: texto }))
                : miolo, !soPonto && trailing] });
    const reduzir = useReduceMotion();
    const escondido = !!anchor && (invisible || (count === 0 && !showZero) || (miolo == null && !dot));
    const entrada = React.useRef(new Animated.Value(1)).current;
    const tinha = React.useRef(!escondido);
    const ultimo = React.useRef(null);
    const [saindo, setSaindo] = React.useState(null);
    React.useLayoutEffect(() => {
        const antes = tinha.current;
        tinha.current = !escondido;
        if (!anchor || antes === !escondido)
            return;
        if (!escondido) {
            setSaindo(null);
            if (reduzir !== false) {
                entrada.setValue(1);
                return;
            }
            entrada.setValue(0);
            const a = Animated.spring(entrada, { toValue: 1, ...t.spring.springFirm, useNativeDriver: driverNativo() });
            a.start();
            return () => a.stop();
        }
        if (reduzir === false && ultimo.current)
            setSaindo(ultimo.current);
    }, [escondido]);
    React.useEffect(() => {
        if (!saindo)
            return;
        const a = Animated.timing(entrada, { toValue: 0, duration: t.size.durationFast,
            easing: Easing.bezier(...t.easing.easeStandard), useNativeDriver: driverNativo() });
        a.start(({ finished }) => { if (finished) {
            setSaindo(null);
            entrada.setValue(1);
        } });
        return () => a.stop();
    }, [saindo]);
    const Caixa = (anchor ? Animated.View : View);
    const posicao = anchor ? posicaoDaAncora(anchor, folga, medida?.w ?? minimo, medida?.h ?? minimo, redondo ? alvo : null) : null;
    const selo = (_jsxs(Caixa, { onLayout: (e) => { aoMedir?.(e); largura.aoMedir(e); }, style: [
            s.selo, s[`selo_${size}`], peleNoFundo,
            fit === "content" && !anchor && s.justo,
            anchor && s.sobreposto,
            anchor && { minWidth: minimo, minHeight: minimo },
            posicao && { ...posicao, transform: [...posicao.transform, { scale: entrada }] },
            soPonto && { width: ladoDoPonto, height: ladoDoPonto, minHeight: 0, minWidth: 0, paddingHorizontal: 0, paddingVertical: 0,
                backgroundColor: emphasis === "solid" && cheio ? cheio[0] : acento,
                borderWidth: anchor ? t.size.borderWidth : 0 },
            fio,
            style,
            largura.estilo,
        ], ...marcaDoFio, ...(anchor ? { accessibilityElementsHidden: true,
            importantForAccessibility: "no-hide-descendants" } : rest), children: [conteudo(true, texto), largura.medir
                ? _jsx(View, { pointerEvents: "none", accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", style: { position: "absolute", left: 0, top: 0, width: 10000, opacity: 0, flexDirection: "row" }, children: ["de", "para"].map((k) => (_jsx(View, { onLayout: k === "de" ? largura.aoMedirDe : largura.aoMedirPara, style: [s.selo, s[`selo_${size}`], anchor && s.sobreposto,
                            anchor && { position: "relative", minWidth: minimo, minHeight: minimo }, { alignSelf: "flex-start" }], children: conteudo(false, largura.medir[k]) }, k))) })
                : null] }));
    if (!anchor)
        return selo;
    if (!escondido)
        ultimo.current = selo;
    return _jsxs(View, { style: s.ancora, ...rest, onLayout: aoMedirOAlvo, children: [children, escondido ? saindo : selo] });
}
function useLarguraDoSelo(chave, ativo, segura) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const natural = React.useRef(null);
    const atual = React.useRef(null);
    const andando = React.useRef(false);
    const anterior = React.useRef(chave);
    const medidas = React.useRef({});
    const parar = React.useRef(null);
    const preso = React.useRef(false);
    const [fixa, setFixa] = React.useState(null);
    const [medir, setMedir] = React.useState(null);
    React.useEffect(() => () => parar.current?.(), []);
    React.useLayoutEffect(() => {
        const de = anterior.current;
        anterior.current = chave;
        if (de === chave || !ativo || reduzir !== false || natural.current == null)
            return;
        andando.current = parar.current != null;
        parar.current?.();
        parar.current = null;
        const w = atual.current ?? natural.current;
        atual.current = w;
        setFixa(w);
        medidas.current = {};
        setMedir({ de, para: chave });
        preso.current = segura;
    }, [chave]);
    const fim = (para) => { atual.current = null; parar.current = null; setFixa(preso.current ? para : null); };
    const decidir = () => {
        const { de, para } = medidas.current;
        if (de == null || para == null)
            return;
        setMedir(null);
        const w0 = atual.current;
        const esticado = !andando.current && w0 != null && Math.abs(w0 - de) > 0.5;
        if (w0 == null || esticado) {
            preso.current = false;
            fim(null);
            return;
        }
        if (Math.abs(para - w0) < 0.5) {
            fim(para);
            return;
        }
        parar.current = animarMola(w0, para, t.spring.springSmooth, (x) => { atual.current = x; setFixa(x); }, { eps: 0.2, aoFim: () => fim(para) });
    };
    return {
        estilo: fixa != null ? { width: fixa, overflow: "hidden" } : null,
        aoMedir: (e) => { if (fixa == null)
            natural.current = e.nativeEvent.layout.width; },
        medir,
        aoMedirDe: (e) => { medidas.current.de = e.nativeEvent.layout.width; decidir(); },
        aoMedirPara: (e) => { medidas.current.para = e.nativeEvent.layout.width; decidir(); },
        soltar: () => { preso.current = false; if (parar.current == null && atual.current == null)
            setFixa(null); },
    };
}
export function Chip(props) {
    return _jsx(Badge, { ...props });
}
const CATEGORIAS = new Set(["red", "orange", "green", "teal", "cyan", "blue", "violet", "pink"]);
const ehCategoria = (tom) => CATEGORIAS.has(tom);
export const coresDaCategoria = (t) => ({
    red: [t.color.categoryRed, t.color.categoryRedBg],
    orange: [t.color.categoryOrange, t.color.categoryOrangeBg],
    green: [t.color.categoryGreen, t.color.categoryGreenBg],
    teal: [t.color.categoryTeal, t.color.categoryTealBg],
    cyan: [t.color.categoryCyan, t.color.categoryCyanBg],
    blue: [t.color.categoryBlue, t.color.categoryBlueBg],
    violet: [t.color.categoryViolet, t.color.categoryVioletBg],
    pink: [t.color.categoryPink, t.color.categoryPinkBg],
});
const MINIMO_PRESO = (t, size) => size === "lg" ? t.size.space8 : size === "md" ? t.size.space7 : t.size.space4;
function posicaoDaAncora(anchor, folga, w, h, redondo) {
    const fora = redondo ? 0.5 : 0.25;
    const dentro = 0.14;
    const emCima = anchor === "top-end" || anchor === "top-start";
    const noFim = anchor === "top-end" || anchor === "bottom-end";
    const emX = folga + (redondo ? (redondo.w - 2 * folga) * dentro : 0);
    const emY = folga + (redondo ? (redondo.h - 2 * folga) * dentro : 0);
    return {
        ...(emCima ? { top: emY } : { bottom: emY }),
        ...(noFim ? { right: emX } : { left: emX }),
        transform: [{ translateX: (noFim ? 1 : -1) * w * fora }, { translateY: (emCima ? -1 : 1) * h * fora }],
    };
}
export function Status({ variant: variantAntigo, tone, state, children, style, ...rest }) {
    const variant = tone ?? variantAntigo;
    const t = useAureaTokens();
    const s = folha(t);
    const strings = useAureaStrings();
    const v = variant
        ?? (state ? (state === "offline" ? "offline" : gravidadeDoEstado(state)) : "neutral");
    const cor = v === "online" || v === "success" ? (t.color.success400 ?? t.color.success)
        : v === "away" || v === "warning" ? (t.color.warning400 ?? t.color.warning)
            : v === "busy" || v === "danger" ? (t.color.danger400 ?? t.color.destructive)
                : v === "info" || v === "running" ? (t.color.info400 ?? t.color.info)
                    : v === "offline" ? t.color.subtleForeground
                        : t.color.mutedForeground;
    const rotulo = children ?? (state ? strings.universalState[state] : null);
    return (_jsxs(View, { style: [s.estado, style], ...rest, children: [_jsx(View, { style: [
                    s.pontoDeEstado,
                    v === "offline"
                        ? { backgroundColor: comOpacidade(cor, 0.4) }
                        : { backgroundColor: cor },
                ] }), typeof rotulo === "string"
                ? _jsx(Text, { size: "sm", children: rotulo })
                : rotulo] }));
}
const LADO_DO_AVATAR = (t, size) => size === "sm" ? t.size.space10 : size === "lg" ? t.size.space16 : t.size.space12;
const TOM_DO_AVATAR = {
    brand: "primary", danger: "danger", success: "success", warning: "warning", info: "info",
};
const peleDoAvatar = (t, tone, soft) => {
    if (tone === "neutral")
        return {};
    const tom = TOM_DO_AVATAR[tone];
    const fundo = soft ? fundoDoTom(t, tom) ?? comOpacidade(t.color.primary, 0.14) : t.color.surface3;
    return { fundo, letra: acentoDoTom(t, tom) };
};
const mesmaFoto = (a, b) => {
    if (Object.is(a, b))
        return true;
    if (typeof a !== "object" || typeof b !== "object" || !a || !b)
        return false;
    const chaves = Object.keys(a);
    return chaves.length === Object.keys(b).length
        && chaves.every((k) => mesmaFoto(a[k], b[k]));
};
export const temFoto = (source) => typeof source === "string" ? source !== ""
    : typeof source === "number" || Array.isArray(source) || !!source?.uri;
export function useFalhaDaFoto(source) {
    const [falha, setFalha] = React.useState({ source, falhou: false, vez: 0 });
    const outra = temFoto(source) && !mesmaFoto(source, falha.source);
    const vez = outra ? falha.vez + 1 : falha.vez;
    if (outra)
        setFalha({ source, falhou: false, vez });
    return [!outra && falha.falhou, () => setFalha({ source, falhou: true, vez }), vez];
}
export function Avatar({ source: fonteDoRn, src, alt, fallback, size = "md", tone = "neutral", emphasis = "default", style, testID }) {
    const source = fonteDoRn ?? src;
    const t = useAureaTokens();
    const s = folha(t);
    const [falhou, falhar, vez] = useFalhaDaFoto(source);
    const tem = temFoto(source);
    const reduzir = useReduceMotion();
    const surge = React.useRef(new Animated.Value(1)).current;
    const pedida = React.useRef(0);
    const carregou = React.useRef(false);
    React.useLayoutEffect(() => {
        pedida.current = Date.now();
        carregou.current = false;
        surge.setValue(reduzir === false && tem ? 0 : 1);
    }, [vez, tem]);
    React.useLayoutEffect(() => { if (reduzir === false && tem && !carregou.current)
        surge.setValue(0); }, [reduzir]);
    const chegou = () => {
        carregou.current = true;
        if (reduzir !== false || Date.now() - pedida.current < t.size.durationFast) {
            surge.setValue(1);
            return;
        }
        Animated.timing(surge, { toValue: 1, duration: t.size.durationSlow, easing: Easing.bezier(...t.easing.easeEmphasized),
            useNativeDriver: driverNativo() }).start();
    };
    const lado = LADO_DO_AVATAR(t, size);
    const fonte = !tem ? undefined : typeof source === "string" ? { uri: source } : source;
    const pele = peleDoAvatar(t, tone, emphasis === "soft");
    return (_jsx(View, { testID: testID, accessible: !!alt, accessibilityRole: alt ? "image" : undefined, accessibilityLabel: alt || undefined, style: [s.avatar, { width: lado, height: lado }, pele.fundo ? { backgroundColor: pele.fundo } : null, style], children: fonte && !falhou
            ? _jsx(Animated.Image, { source: fonte, style: [s.imagem, { opacity: surge }], fadeDuration: 0, onLoad: chegou, onError: () => { surge.setValue(1); falhar(); } }, vez)
            : typeof fallback === "string"
                ? _jsx(Text, { weight: 500, style: [LETRA_DO_SELO(t, size), pele.letra ? { color: pele.letra } : null], children: fallback })
                : fallback }));
}
const TOM_DA_DIRECAO = { up: "success", down: "danger", flat: "neutral" };
const PALAVRA_DA_DIRECAO = { up: "Up", down: "Down", flat: "No change" };
const GLIFO_DA_DIRECAO = { up: "trend-up", down: "trend-down", flat: "minus" };
const comoTexto = (n) => typeof n === "string" || typeof n === "number" ? String(n) : null;
export function KPI({ label, value, trend, direction, tone, directionLabel, variant = "card", bars, defaultBar, countUp, style, ...rest }) {
    const t = useAureaTokens();
    const s = folha(t);
    const marca = variant === "brand";
    const tinta = t.color.primaryForeground;
    const tom = direction ? (tone ?? TOM_DA_DIRECAO[direction]) : undefined;
    const cor = marca ? tinta : tom === "success" ? (t.color.success400 ?? t.color.success)
        : tom === "danger" ? (t.color.danger400 ?? t.color.destructive)
            : t.color.mutedForeground;
    const palavra = direction ? (directionLabel ?? PALAVRA_DA_DIRECAO[direction]) : undefined;
    const temTendencia = trend != null && trend !== false && trend !== "";
    const textoDaTendencia = typeof trend === "string" || typeof trend === "number"
        ? _jsx(Text, { size: "sm", tone: direction || marca ? undefined : "muted", style: direction || marca ? { color: cor } : undefined, children: trend })
        : trend;
    const partes = [comoTexto(label), comoTexto(value), palavra ?? "", temTendencia ? comoTexto(trend) : ""];
    const nome = (direction || countUp) && partes.every((p) => p !== null) ? partes.filter(Boolean).join(", ") : undefined;
    const contagem = useContagemQueComeca(comoTexto(value), !!countUp && comoTexto(value) != null);
    const entrada = useTendenciaQueEntra(`${direction ?? ""}|${comoTexto(trend) ?? ""}`, direction);
    const valorDeAntes = React.useRef(value);
    const rotuloDeAntes = React.useRef(label);
    const sentido = React.useRef("up");
    if (rotuloDeAntes.current !== label) {
        sentido.current = sentidoDoNumero(valorDeAntes.current, value) === -1 ? "down" : "up";
        rotuloDeAntes.current = label;
    }
    valorDeAntes.current = value;
    const entradaDoRotulo = useTendenciaQueEntra(typeof label === "string" || typeof label === "number" ? String(label) : "", sentido.current);
    const temBarras = !!bars && bars.length > 0;
    const miolo = (_jsxs(_Fragment, { children: [typeof label === "string"
                ? _jsx(Animated.View, { style: entradaDoRotulo, children: _jsx(Text, { size: "sm", tone: marca ? undefined : "muted", weight: marca ? 600 : undefined, children: label }) })
                : label, typeof value === "string" || typeof value === "number"
                ? _jsx(Animated.View, { style: countUp ? estiloQueAssenta(contagem.entrada, { sobe: t.size.space2 }) : undefined, children: _jsx(NumeroQueRola, { linha: t.size.text3xl * t.size.leadingNormal, render: (x) => _jsx(Text, { size: "3xl", weight: 700, numeric: true, children: x }), children: contagem.texto ?? String(value) }) })
                : value, direction
                ? _jsxs(Animated.View, { style: [s.tendencia, entrada], children: [_jsx(View, { style: s.seta, children: _jsx(Icon, { name: GLIFO_DA_DIRECAO[direction], size: "sm", color: cor }) }), temTendencia && textoDaTendencia] })
                : temTendencia && _jsx(Animated.View, { style: entrada, children: textoDaTendencia })] }));
    const corpo = temBarras
        ? _jsxs(_Fragment, { children: [_jsx(View, { style: s.kpi, accessible: true, accessibilityLabel: nome, children: miolo }), _jsx(BarrasDoKPI, { bars: bars, defaultBar: defaultBar, marca: marca, label: comoTexto(label) })] })
        : miolo;
    const acessivel = temBarras ? {} : { accessible: true, accessibilityLabel: nome };
    if (marca) {
        return (_jsx(SobreAMarca.Provider, { value: { tinta, fundo: t.color.primary }, children: _jsx(Card, { style: [s.kpi, s.kpiMarca, style], ...acessivel, ...rest, children: corpo }) }));
    }
    const Caixa = variant === "plain" ? View : Card;
    return _jsx(Caixa, { style: [s.kpi, style], ...acessivel, ...rest, children: corpo });
}
function BarrasDoKPI({ bars, defaultBar, marca, label }) {
    const t = useAureaTokens();
    const s = folha(t);
    const ultima = bars.length - 1;
    const [escolhida, setEscolhida] = React.useState(() => Math.min(Math.max(defaultBar ?? ultima, 0), ultima));
    const maior = Math.max(...bars.map((b) => b.amount), 1);
    const alto = 2 * t.size.space16;
    const corDaEscolhida = marca ? t.color.controlThumb : t.color.foreground;
    const letraBranca = t.color.primaryForeground.toLowerCase() === t.color.controlThumb.toLowerCase();
    const corDasOutras = !marca ? preenchimento(t, 3)
        : letraBranca ? comOpacidade(t.color.primaryForeground, 0.5) : t.color.primaryForeground;
    const leituraDe = (b) => `${b.label} · ${comoTexto(b.value) ?? ""}`;
    const atual = bars[escolhida];
    return (_jsxs(View, { style: s.barrasCaixa, children: [_jsx(View, { style: s.leitura, accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", children: _jsx(Text, { size: "sm", weight: 600, numeric: true, children: atual ? leituraDe(atual) : "" }) }), _jsx(View, { style: [s.barras, { height: alto }], accessibilityRole: "radiogroup", accessibilityLabel: label ?? undefined, children: bars.map((barra, i) => (_jsx(Pressable, { style: s.barra, onPress: () => setEscolhida(i), accessibilityRole: "radio", accessibilityLabel: leituraDe(barra), ...estadoAcessivel({ checked: i === escolhida }), children: _jsx(View, { style: [s.barraCheia, { height: `${Math.round((barra.amount / maior) * 100)}%`, backgroundColor: i === escolhida ? corDaEscolhida : corDasOutras }], ...{ dataSet: { aureaKpiBar: i === escolhida ? "chosen" : "other" } } }) }, i))) }), _jsx(View, { style: s.barrasNomes, accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", children: bars.map((barra, i) => _jsx(View, { style: s.barraNome, children: _jsx(Text, { size: "xs", numeric: true, children: barra.label }) }, i)) })] }));
}
function sentidoDoNumero(de, para) {
    const n = (v) => typeof v === "number" ? v
        : typeof v === "string" && /\d/.test(v) ? parseFloat((/-\s*\d/.test(v) ? "-" : "") + v.replace(/[^\d.]/g, "")) : NaN;
    const a = n(de), b = n(para);
    return Number.isFinite(a) && Number.isFinite(b) && a !== b ? (b > a ? 1 : -1) : 0;
}
