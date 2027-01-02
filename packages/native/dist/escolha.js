import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Animated, Easing, PanResponder, Platform, Pressable, TextInput, View, } from "react-native";
import { canto, criarFolha, estadoAcessivel, fundoDeCampo, focoDoCampo, marcaDoControle, contornoDeErro, preenchimento } from "./estilos.js";
import { useFundoEmVolta, useNaSuperficie } from "./superficie.js";
import { useMaisContraste } from "./contraste.js";
import { marcaHC, useRegraDoAltoContraste } from "./altocontraste.js";
import { Icon } from "./icon.js";
import { Label, useAvisoDeMudanca, useCampo } from "./inputs.js";
import Svg, { Defs, LinearGradient, Pattern, Rect, Stop } from "react-native-svg";
import { channelRange, colorName, corToHex, formatChannel, getChannel, hsbToRgb, parseColor, pureHue, setChannel, spaceOf, trackColors } from "./cor.js";
import { driverNativo, useReduceMotion } from "./movimento.js";
import { formatarNumero } from "./numero.js";
import { animarMola, useEntradaNova, useLugarQueDesliza, useMarcaQueEntra, useForcaQueVolta, NumeroQueRola } from "./vida.js";
import { Text } from "./text.js";
import { useAureaStrings, useAureaTokens, usePeleSobreAMarca, useDirecaoRtl } from "./theme.js";
const folha = criarFolha((t) => ({
    desabilitado: { opacity: t.size.opacityDisabled },
    deslizante: { gap: t.size.space2 },
    deslizanteVertical: { height: "100%", alignItems: "center" },
    cabeca: { alignItems: "center" },
    soValor: { flexDirection: "row", justifyContent: "flex-end" },
    trilho: { width: "100%", height: t.size.space5, justifyContent: "center",
        ...canto(t.size.radiusFull), backgroundColor: t.color.secondary },
    trilhoVertical: { width: t.size.space5, height: undefined, flex: 1, minHeight: 10 * t.remInDp,
        justifyContent: "flex-start", alignItems: "center" },
    preenchimento: { position: "absolute", ...canto(t.size.radiusFull), backgroundColor: t.color.controlSelected },
    preenchimentoDeitado: { top: 0, bottom: 0 },
    preenchimentoEmPe: { left: 0, right: 0 },
    alca: { position: "absolute", padding: t.size.space05, ...canto(t.size.radiusFull),
        backgroundColor: t.color.controlSelected },
    alcaDeitada: { width: t.size.space7, height: t.size.space5 },
    alcaEmPe: { width: t.size.space5, height: t.size.space7 },
    trilhoDeCor: { backgroundColor: "transparent" },
    alcaDeCor: { width: t.size.space6, height: t.size.space5, padding: 0, backgroundColor: "transparent", alignItems: "center", justifyContent: "center" },
    disco: { width: t.size.space4, height: t.size.space4, padding: 3 * t.size.borderWidth, ...canto(t.size.radiusFull),
        backgroundColor: "#ffffff", boxShadow: [...t.shadowLayers.shadowMd] },
    miolo: { flex: 1, overflow: "hidden", ...canto(t.size.radiusFull), backgroundColor: "#ffffff" },
    quadro: { position: "absolute", width: "50%", height: "50%", backgroundColor: "#c8c8c8" },
    miolinho: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 },
    bolinha: { flex: 1, ...canto(t.size.radiusFull), backgroundColor: t.color.controlThumb,
        boxShadow: [...t.shadowLayers.shadowSm] },
    codigo: { alignSelf: "flex-start", maxWidth: "100%" },
    casas: { flexDirection: "row", alignItems: "center", gap: t.size.space2 },
    traco: { width: t.size.space1 + t.size.space05, height: t.size.space05, ...canto(t.size.radiusSm), backgroundColor: t.color.borderStrong },
    casa: {
        width: t.size.touchControlHMd, aspectRatio: 1, flexShrink: 1, minWidth: 0,
        alignItems: "center", justifyContent: "center",
        borderWidth: t.size.borderWidth, borderColor: "transparent",
        ...canto(t.size.radiusControl),
    },
    casaAtiva: { borderWidth: t.size.focusWidth },
    casaInvalida: contornoDeErro(t),
    digito: { fontSize: t.size.textLg, lineHeight: t.size.textLg * t.size.textLgLeading,
        fontFamily: t.font.ui[600], color: t.color.foreground },
    ponto: { width: t.size.space2 + t.size.space05, height: t.size.space2 + t.size.space05,
        ...canto(t.size.radiusFull), backgroundColor: t.color.foreground },
    cursor: { width: t.size.space05, height: t.size.textLg, ...canto(t.size.radiusFull),
        backgroundColor: t.color.mutedForeground },
    campoEscondido: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 },
    grupo: { gap: t.size.space3 },
    lista: { width: "100%", flexDirection: "row", flexWrap: "wrap", alignItems: "flex-start", gap: t.size.space2 },
    etiqueta: { flexDirection: "row", alignItems: "center", ...canto(t.size.radiusFull) },
    principal: { flexDirection: "row", alignItems: "center", zIndex: 1 },
    remover: { alignItems: "center", justifyContent: "center", ...canto(t.size.radiusFull) },
}));
const limitar = (v, a, b) => Math.min(Math.max(v, a), b);
function casasDecimais(n) {
    const s = String(n);
    const exp = /e-(\d+)$/.exec(s);
    if (exp)
        return Number(exp[1]);
    const i = s.indexOf(".");
    return i < 0 ? 0 : s.length - i - 1;
}
function noPasso(v, min, max, passo) {
    if (!(passo > 0))
        return limitar(v, min, max);
    const bruto = min + Math.round((v - min) / passo) * passo;
    return limitar(Number(bruto.toFixed(Math.max(casasDecimais(passo), casasDecimais(min)))), min, max);
}
const ehLista = (v) => Array.isArray(v);
const IMPULSO_MINIMO = 900;
const IMPULSO_TEMPO = 0.12;
export function Slider(props) {
    return props.channel
        ? _jsx(SliderDeCor, { ...props })
        : _jsx(SliderDeNumero, { ...props });
}
function corDoTexto(texto, anterior) {
    const nova = texto ? parseColor(texto) : null;
    if (!nova)
        return anterior ?? { h: 0, s: 0, b: 1, a: 1 };
    if (anterior && (nova.s === 0 || nova.b === 0) && !/^\s*hs[lb]/i.test(texto))
        return { ...nova, h: anterior.h, s: nova.b === 0 ? anterior.s : nova.s };
    return nova;
}
function SliderDeCor({ channel, colorSpace, value, defaultValue, onValueChange, onValueCommitted, ...resto }) {
    const strings = useAureaStrings();
    const [interno, setInterno] = React.useState(() => corDoTexto(defaultValue));
    const ultima = React.useRef(interno);
    let cor = interno;
    if (value !== undefined) {
        const chegou = parseColor(value);
        const mesma = chegou !== null && corToHex(chegou) === corToHex(ultima.current);
        cor = mesma ? ultima.current : corDoTexto(value, ultima.current);
    }
    ultima.current = cor;
    const space = spaceOf(channel, colorSpace);
    const { min, max, step } = channelRange(channel);
    const mudarCor = (n) => {
        ultima.current = setChannel(ultima.current, channel, n, space);
        setInterno(ultima.current);
        onValueChange?.(corToHex(ultima.current));
    };
    const falado = (n) => {
        const base = `${strings.colorChannel[channel]} ${formatChannel(channel, n)}`;
        if (channel === "alpha")
            return base;
        return `${base}, ${colorName(hsbToRgb(channel === "hue" ? { h: n, s: 1, b: 1 } : setChannel(cor, channel, n, space)), strings)}`;
    };
    const v = getChannel(cor, channel, space);
    return (_jsx(SliderDeNumero, { ...resto, min: min, max: max, step: step, value: v, onValueChange: mudarCor, onValueCommitted: () => onValueCommitted?.(corToHex(ultima.current)), cor: {
            doApp: value,
            paradas: trackColors(cor, channel, space),
            xadrez: channel === "alpha",
            pino: channel === "hue" ? pureHue(v) : corToHex(channel === "alpha" ? cor : { ...cor, a: 1 }),
            escrito: (n) => formatChannel(channel, n),
            falado,
        } }));
}
function SliderDeNumero({ label, labelHidden, value, defaultValue, onValueChange, onValueCommitted, min = 0, max = 100, step = 1, orientation = "horizontal", disabled, format, locale, showValue = true, thumbLabels, elastic, style, testID, cor, }) {
    const t = useAureaTokens();
    const reduzirMovimento = useReduceMotion();
    const s = folha(t);
    const noInset = useFundoEmVolta() === "inset" && { backgroundColor: preenchimento(t, 2) };
    const strings = useAureaStrings();
    const campo = useCampo();
    const inativo = disabled ?? campo?.disabled ?? false;
    const vertical = orientation === "vertical";
    const faixa = ehLista(value ?? defaultValue);
    const paraLista = (v) => (v === undefined ? [min] : ehLista(v) ? [...v] : [v]).map((n) => limitar(n, min, max));
    const [proprio, setProprio] = React.useState(() => paraLista(defaultValue));
    const valores = value !== undefined ? paraLista(value) : proprio;
    const [trilho, setTrilho] = React.useState(0);
    const [arrastando, setArrastando] = React.useState(null);
    const elastico = !!elastic && !faixa && !vertical && !cor;
    const mexeu = useAvisoDeMudanca(cor ? cor.doApp : value);
    const rtl = useDirecaoRtl();
    const [sobra, setSobra] = React.useState(0);
    const inclinacao = React.useRef(new Animated.Value(0)).current;
    const pararVolta = React.useRef(null);
    React.useEffect(() => () => pararVolta.current?.(), []);
    const LIMITE = 56;
    const borracha = (d) => (1 - 1 / ((d * 0.55) / LIMITE + 1)) * LIMITE;
    const [andando, setAndando] = React.useState(false);
    const pararImpulso = React.useRef(null);
    React.useEffect(() => () => pararImpulso.current?.(), []);
    const [forca, setForca] = React.useState({ i: 0, lado: 0, vez: 0 });
    const alca = cor ? t.size.space6 : t.size.space7;
    const curso = Math.max(0, trilho - alca);
    const fracao = (v) => (max === min ? 0 : (v - min) / (max - min));
    const texto = (v) => (cor ? cor.escrito(v) : formatarNumero(v, locale, format));
    const vivos = React.useRef(valores);
    vivos.current = valores;
    const gesto = React.useRef(null);
    const saida = (lista) => (faixa ? lista : lista[0]);
    const mudar = (i, bruto) => {
        const lista = [...vivos.current];
        const piso = i > 0 ? lista[i - 1] : min;
        const teto = i < lista.length - 1 ? lista[i + 1] : max;
        const v = limitar(noPasso(bruto, min, max, step), piso, teto);
        if (v === lista[i])
            return;
        lista[i] = v;
        vivos.current = lista;
        if (value === undefined)
            setProprio(lista);
        mexeu();
        onValueChange?.(saida(lista));
    };
    const comprometer = () => onValueCommitted?.(saida(vivos.current));
    const sobraViva = React.useRef(0);
    sobraViva.current = sobra;
    const ctl = React.useRef(null);
    ctl.current = {
        inativo,
        pegar: (i) => {
            pararImpulso.current?.();
            pararImpulso.current = null;
            setAndando(false);
            const atual = vivos.current;
            gesto.current = { i, inicio: atual[i], decidir: atual.filter((v) => v === atual[i]).length > 1 };
            setArrastando(i);
        },
        pegarNoTrilho: (e) => {
            pararImpulso.current?.();
            pararImpulso.current = null;
            setAndando(false);
            if (curso <= 0)
                return;
            const bruto = vertical ? e.nativeEvent.locationY : e.nativeEvent.locationX;
            const p = vertical ? trilho - bruto : bruto;
            const alvo = min + limitar((p - alca / 2) / curso, 0, 1) * (max - min);
            let i = 0;
            let melhor = Infinity;
            vivos.current.forEach((v, k) => {
                const d = Math.abs(v - alvo);
                if (d < melhor || (d === melhor && alvo > v)) {
                    melhor = d;
                    i = k;
                }
            });
            gesto.current = { i, inicio: alvo, decidir: false };
            setArrastando(i);
            mudar(i, alvo);
        },
        mover: (g) => {
            const ag = gesto.current;
            if (!ag || curso <= 0)
                return;
            const delta = vertical ? -g.dy : g.dx;
            if (elastico && reduzirMovimento === false) {
                const px = fracao(ag.inicio) * curso + delta;
                setSobra(px < 0 ? -borracha(-px) : px > curso ? borracha(px - curso) : 0);
                Animated.spring(inclinacao, { toValue: Math.max(-24, Math.min(24, -g.vx * 18)), ...t.spring.springElastic, useNativeDriver: driverNativo() }).start();
            }
            if (ag.decidir && delta !== 0) {
                const iguais = vivos.current.flatMap((v, k) => (v === vivos.current[ag.i] ? [k] : []));
                ag.i = delta < 0 ? iguais[0] : iguais[iguais.length - 1];
                ag.decidir = false;
                setArrastando(ag.i);
            }
            mudar(ag.i, ag.inicio + (delta / curso) * (max - min));
        },
        soltar: (vx = 0, vy = 0) => {
            if (!gesto.current)
                return;
            const i = gesto.current.i;
            gesto.current = null;
            setArrastando(null);
            const v = (vertical ? -vy : vx) * 1000;
            if (!faixa && !elastico && reduzirMovimento === false && curso > 0 && Math.abs(v) >= IMPULSO_MINIMO) {
                const de = vivos.current[i];
                const alvo = noPasso(de + (v * IMPULSO_TEMPO / curso) * (max - min), min, max, step);
                if (alvo !== de) {
                    pararImpulso.current?.();
                    setAndando(true);
                    pararImpulso.current = animarMola(de, alvo, t.spring.springSmooth, (x) => mudar(i, x), { eps: step / 20, aoFim: () => {
                            pararImpulso.current = null;
                            setAndando(false);
                            mudar(i, alvo);
                            comprometer();
                        } });
                    return;
                }
            }
            comprometer();
            if (elastico) {
                Animated.spring(inclinacao, { toValue: 0, ...t.spring.springElastic, useNativeDriver: driverNativo() }).start();
                if (sobraViva.current !== 0) {
                    pararVolta.current?.();
                    pararVolta.current = animarMola(sobraViva.current, 0, t.spring.springElastic, (o) => setSobra(o), { v: vx * 1000 * 0.25, eps: 0.05 });
                }
            }
        },
        passo: (i, sentido) => {
            if (inativo)
                return;
            const antes = vivos.current[i];
            mudar(i, antes + sentido * step);
            if (vivos.current[i] !== antes)
                comprometer();
            else if (!elastico && ((sentido > 0 && antes >= max) || (sentido < 0 && antes <= min)))
                setForca((f) => ({ i, lado: sentido, vez: f.vez + 1 }));
        },
    };
    const gestoDoTrilho = React.useMemo(() => PanResponder.create({
        onStartShouldSetPanResponder: () => !ctl.current.inativo,
        onMoveShouldSetPanResponder: () => !ctl.current.inativo,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (e) => ctl.current.pegarNoTrilho(e),
        onPanResponderMove: (_e, g) => ctl.current.mover(g),
        onPanResponderRelease: (_e, g) => ctl.current.soltar(g.vx, g.vy),
        onPanResponderTerminate: () => ctl.current.soltar(),
    }), []);
    const inicioF = valores.length > 1 ? fracao(valores[0]) : 0;
    const fimF = fracao(valores[valores.length - 1]);
    const extensao = Math.max(alca, (fimF - inicioF) * curso + alca);
    const preenchido = vertical
        ? { bottom: inicioF * curso, height: extensao }
        : { left: inicioF * curso, width: extensao };
    const folga = (t.size.targetMin - t.size.space5) / 2;
    const nomeDoGrupo = typeof label === "string" ? label : campo?.label;
    const textoDoValor = valores.map(texto).join(" – ");
    const letraDoValor = (x) => _jsx(Text, { size: "xs", weight: 500, numeric: true, font: "ui", children: x });
    const valorEscrito = showValue ? (arrastando === null && !andando
        ? _jsx(NumeroQueRola, { linha: t.size.textSm * t.size.leadingNormal, render: letraDoValor, children: textoDoValor })
        : letraDoValor(textoDoValor)) : null;
    const sx = trilho > 0 ? (trilho + Math.abs(sobra)) / trilho : 1;
    const sy = 1 - Math.min(0.4, (Math.abs(sobra) / LIMITE) * 0.4);
    const esticado = sobra !== 0
        ? { transformOrigin: sobra < 0 ? "right" : "left", transform: [{ scaleX: sx }, { scaleY: sy }] } : null;
    const trilhoDesenhado = (_jsxs(View, { ...gestoDoTrilho.panHandlers, onLayout: (e) => {
            const { width, height } = e.nativeEvent.layout;
            setTrilho(vertical ? height : width);
        }, hitSlop: vertical ? { left: folga, right: folga } : { top: folga, bottom: folga }, testID: testID ? `${testID}-trilho` : undefined, style: [s.trilho, noInset, vertical && s.trilhoVertical, esticado, cor && s.trilhoDeCor], children: [cor
                ? _jsx(FundoDeCor, { cor: cor, comprimento: trilho, folga: alca / 2, vertical: vertical, rtl: rtl })
                : _jsx(View, { pointerEvents: "none", style: [s.preenchimento, vertical ? s.preenchimentoEmPe : s.preenchimentoDeitado, preenchido] }), valores.map((v, i) => (_jsx(AlcaDoDeslizante, { indice: i, ctl: ctl, vertical: vertical, deslocamento: fracao(v) * curso, arrastando: arrastando === i, inativo: inativo, nome: thumbLabels?.[i] ?? nomeDoGrupo, valorEscrito: texto(v), falado: cor?.falado(v), pino: cor?.pino, porcento: Math.round(fracao(v) * 100), elastico: elastico, contraEscala: sobra !== 0 ? [1 / sx, 1 / sy] : null, inclinacao: inclinacao, forca: forca.i === i ? forca : null, rotulosDasAcoes: [strings.increment, strings.decrement], testID: testID ? `${testID}-alca-${i}` : undefined }, i)))] }));
    return (_jsx(View, { testID: testID, style: [s.deslizante, vertical && s.deslizanteVertical, inativo && s.desabilitado, style], children: vertical ? (_jsxs(_Fragment, { children: [valorEscrito, trilhoDesenhado, !labelHidden && (typeof label === "string" ? _jsx(Text, { size: "sm", weight: 500, children: label }) : label)] })) : (_jsxs(_Fragment, { children: [!labelHidden
                    ? _jsx(Label, { trailing: valorEscrito, style: s.cabeca, children: label })
                    : valorEscrito && _jsx(View, { style: s.soValor, children: valorEscrito }), trilhoDesenhado] })) }));
}
function AlcaDoDeslizante({ indice, ctl, vertical, deslocamento, arrastando, inativo, nome, valorEscrito, porcento, rotulosDasAcoes, testID, elastico = false, contraEscala = null, inclinacao, forca = null, falado, pino, }) {
    const t = useAureaTokens();
    const maisContraste = useMaisContraste();
    const s = folha(t);
    const reduzir = useReduceMotion();
    const escala = React.useRef(new Animated.Value(1)).current;
    React.useEffect(() => {
        const destino = arrastando ? (elastico ? 1.28 : 0.9) : 1;
        if (reduzir !== false) {
            escala.setValue(destino);
            return;
        }
        const a = elastico
            ? Animated.spring(escala, { toValue: destino, ...t.spring.springFirm, useNativeDriver: driverNativo() })
            : Animated.timing(escala, { toValue: destino, duration: t.size.durationFast, useNativeDriver: driverNativo() });
        a.start();
        return () => a.stop();
    }, [arrastando, reduzir, escala, t.size.durationFast, elastico, t.spring.springFirm]);
    const gesto = React.useMemo(() => PanResponder.create({
        onStartShouldSetPanResponder: () => !ctl.current.inativo,
        onMoveShouldSetPanResponder: () => !ctl.current.inativo,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => ctl.current.pegar(indice),
        onPanResponderMove: (_e, g) => ctl.current.mover(g),
        onPanResponderRelease: (_e, g) => ctl.current.soltar(g.vx, g.vy),
        onPanResponderTerminate: () => ctl.current.soltar(),
    }), [ctl, indice]);
    const empurrao = useForcaQueVolta(forca?.vez ?? 0, (forca?.lado ?? 0) * (vertical ? -1 : 1));
    const noEixo = (t.size.targetMin - t.size.space7) / 2;
    const fora = (t.size.targetMin - t.size.space5) / 2;
    return (_jsxs(View, { ...gesto.panHandlers, testID: testID, hitSlop: vertical ? { top: noEixo, bottom: noEixo, left: fora, right: fora }
            : { top: fora, bottom: fora, left: noEixo, right: noEixo }, accessible: true, accessibilityRole: "adjustable", accessibilityLabel: nome, 
        accessibilityValue: { min: 0, max: 100, now: porcento, text: falado ?? valorEscrito }, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": porcento, "aria-valuetext": falado ?? valorEscrito, accessibilityActions: [{ name: "increment", label: rotulosDasAcoes[0] }, { name: "decrement", label: rotulosDasAcoes[1] }], onAccessibilityAction: (e) => {
            const nomeDaAcao = e.nativeEvent.actionName;
            if (nomeDaAcao === "increment")
                ctl.current.passo(indice, 1);
            else if (nomeDaAcao === "decrement")
                ctl.current.passo(indice, -1);
        }, ...estadoAcessivel({ disabled: inativo }), style: [s.alca, vertical ? s.alcaEmPe : s.alcaDeitada, pino != null && s.alcaDeCor, vertical ? { bottom: deslocamento } : { left: deslocamento },
            { transform: [vertical ? { translateY: empurrao } : { translateX: empurrao },
                    ...(contraEscala ? [{ scaleX: contraEscala[0] }, { scaleY: contraEscala[1] }] : [])] }], children: [!elastico && pino == null && _jsx(BolhaDoValor, { ligado: arrastando, texto: valorEscrito, vertical: vertical }), pino != null
                ? (_jsx(View, { testID: testID ? `${testID}-disco` : undefined, style: s.disco, children: _jsxs(View, { style: s.miolo, children: [_jsx(View, { style: [s.quadro, { top: 0, left: 0 }] }), _jsx(View, { style: [s.quadro, { bottom: 0, right: 0 }] }), _jsx(View, { style: [s.miolinho, { backgroundColor: pino }] })] }) }))
                : _jsx(Animated.View, { style: [s.bolinha, maisContraste && { backgroundColor: marcaDoControle(t, t.color.controlThumb, true) },
                        { transform: [{ scale: escala }] }] }), elastico && arrastando && inclinacao
                ? _jsx(Animated.View, { pointerEvents: "none", accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", style: { position: "absolute", bottom: "100%", marginBottom: t.size.space3, alignSelf: "center", minWidth: t.size.space10,
                        alignItems: "center", paddingHorizontal: t.size.space3, paddingVertical: t.size.space1, ...canto(t.size.radiusControl),
                        backgroundColor: t.color.foreground, transformOrigin: "bottom",
                        transform: [{ rotate: inclinacao.interpolate({ inputRange: [-24, 24], outputRange: ["-24deg", "24deg"] }) }] }, children: _jsx(Text, { size: "sm", weight: 600, numeric: true, style: { color: t.color.background }, children: valorEscrito }) })
                : null] }));
}
function FundoDeCor({ cor, comprimento, folga, vertical, rtl }) {
    const t = useAureaTokens();
    const id = React.useId().replace(/[^A-Za-z0-9]/g, "");
    const n = cor.paradas.length - 1;
    const onde = (i) => (comprimento > 2 * folga ? (folga + (comprimento - 2 * folga) * (i / n)) / comprimento : i / n);
    const quadro = t.size.space1;
    const raio = t.size.space5 / 2;
    return (_jsx(View, { pointerEvents: "none", accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }, children: _jsxs(Svg, { width: "100%", height: "100%", children: [_jsxs(Defs, { children: [cor.xadrez && (_jsxs(Pattern, { id: `${id}x`, width: quadro * 2, height: quadro * 2, patternUnits: "userSpaceOnUse", children: [_jsx(Rect, { x: 0, y: 0, width: quadro * 2, height: quadro * 2, fill: "#ffffff" }), _jsx(Rect, { x: 0, y: 0, width: quadro, height: quadro, fill: "#c8c8c8" }), _jsx(Rect, { x: quadro, y: quadro, width: quadro, height: quadro, fill: "#c8c8c8" })] })), _jsx(LinearGradient, { id: `${id}g`, x1: vertical ? "0" : rtl ? "1" : "0", y1: vertical ? "1" : "0", x2: vertical ? "0" : rtl ? "0" : "1", y2: "0", children: cor.paradas.map((p, i) => _jsx(Stop, { offset: onde(i), stopColor: p.cor, stopOpacity: p.alfa }, i)) })] }), cor.xadrez && _jsx(Rect, { x: 0, y: 0, width: "100%", height: "100%", rx: raio, fill: `url(#${id}x)` }), _jsx(Rect, { x: 0, y: 0, width: "100%", height: "100%", rx: raio, fill: `url(#${id}g)` })] }) }));
}
function BolhaDoValor({ ligado, texto, vertical }) {
    const t = useAureaTokens();
    const v = useMarcaQueEntra(ligado);
    if (!ligado)
        return null;
    return (_jsx(Animated.View, { pointerEvents: "none", accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", style: [{ position: "absolute", minWidth: t.size.space10, alignItems: "center", paddingHorizontal: t.size.space3, paddingVertical: t.size.space1,
                ...canto(t.size.radiusControl), backgroundColor: t.color.foreground, transform: [{ scale: v }] },
            vertical ? { left: "100%", marginLeft: t.size.space2, transformOrigin: "left" } : { bottom: "100%", marginBottom: t.size.space3, alignSelf: "center", transformOrigin: "bottom" }], children: _jsx(Text, { size: "sm", weight: 600, numeric: true, style: { color: t.color.background }, children: texto }) }));
}
const soDigitos = (s) => s.replace(/\D/g, "");
function proximoCodigo(anterior, texto, tamanho) {
    const novo = soDigitos(texto);
    if (novo.length > anterior.length + 1) {
        const colado = texto.startsWith(anterior) ? soDigitos(texto.slice(anterior.length)) : novo;
        if (colado.length >= tamanho)
            return colado.slice(0, tamanho);
    }
    return novo.slice(0, tamanho);
}
function DigitoQueSobe({ ordem, aoFim, children }) {
    const t = useAureaTokens();
    const v = React.useRef(new Animated.Value(0)).current;
    React.useEffect(() => {
        const a = Animated.timing(v, { toValue: 1, duration: t.size.durationSlow, delay: Math.min(ordem, 8) * 40,
            easing: Easing.bezier(...t.easing.easeEmphasized), useNativeDriver: driverNativo() });
        a.start(() => aoFim());
        return () => a.stop();
    }, []);
    return _jsx(Animated.View, { style: { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [t.size.space1 + t.size.space05, 0] }) }] }, children: children });
}
function useCasasComVida(valor, mask, invalido) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const antes = React.useRef(valor);
    const [subindo, setSubindo] = React.useState({});
    const vez = React.useRef(0);
    React.useEffect(() => {
        const de = antes.current;
        antes.current = valor;
        if (mask || de === valor || reduzir !== false)
            return;
        const novos = {};
        let ordem = 0;
        for (let i = 0; i < valor.length; i++)
            if (valor[i] !== de[i])
                novos[i] = { ordem: ordem++, vez: ++vez.current };
        if (ordem)
            setSubindo((s) => ({ ...s, ...novos }));
    }, [valor]);
    const terminou = (i, n) => setSubindo((s) => {
        if (s[i]?.vez !== n)
            return s;
        const { [i]: _, ...resto } = s;
        return resto;
    });
    const balanco = React.useRef(new Animated.Value(0)).current;
    const [balancando, setBalancando] = React.useState(false);
    const eraInvalido = React.useRef(invalido);
    React.useEffect(() => {
        const era = eraInvalido.current;
        eraInvalido.current = invalido;
        if (!invalido || era || reduzir !== false)
            return;
        setBalancando(true);
        const a = Animated.sequence([-6, 5, -3, 2, 0].map((x) => Animated.timing(balanco, { toValue: x, duration: t.size.durationSlow / 5,
            easing: Easing.bezier(...t.easing.easeStandard), useNativeDriver: driverNativo() })));
        a.start(() => setBalancando(false));
        return () => a.stop();
    }, [invalido]);
    return { subindo, terminou, balanco: balancando ? { transform: [{ translateX: balanco }] } : null };
}
export function OTPField({ length, value, defaultValue, onValueChange, mask, disabled, label, groupSize, variant, style, testID }) {
    const t = useAureaTokens();
    const naSuperficie = useNaSuperficie();
    const maisContraste = useMaisContraste();
    const s = folha(t);
    const strings = useAureaStrings();
    const campo = useCampo();
    const pele = usePeleSobreAMarca();
    const inativo = disabled ?? campo?.disabled ?? false;
    const invalido = campo?.invalido ?? false;
    const [proprio, setProprio] = React.useState(() => soDigitos(defaultValue ?? "").slice(0, length));
    const valor = value !== undefined ? soDigitos(value).slice(0, length) : proprio;
    const [focado, setFocado] = React.useState(false);
    const campoRef = React.useRef(null);
    const vida = useCasasComVida(valor, mask, invalido);
    const daVez = focado && valor.length < length ? valor.length : -1;
    const lugares = React.useRef([]);
    const anel = useAnelQueDesliza(daVez);
    const mexeu = useAvisoDeMudanca(value);
    const aoDigitar = (texto) => {
        const novo = proximoCodigo(valor, texto, length);
        if (novo === valor)
            return;
        mexeu();
        if (value === undefined)
            setProprio(novo);
        onValueChange?.(novo);
    };
    return (_jsxs(Pressable, { onPress: () => campoRef.current?.focus(), disabled: inativo, accessible: false, testID: testID, style: [s.codigo, inativo && s.desabilitado, style], children: [_jsx(Animated.View, { style: vida.balanco, children: _jsxs(View, { accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", style: s.casas, children: [Array.from({ length }, (_, i) => {
                            const digito = valor[i];
                            const ativa = focado && i === valor.length;
                            const anelChegando = anel.indo != null && anel.indo.para === i;
                            const traco = !!groupSize && groupSize > 0 && (i + 1) % groupSize === 0 && i < length - 1;
                            return (_jsxs(React.Fragment, { children: [_jsx(View, { testID: testID ? `${testID}-casa-${i}` : undefined, onLayout: (e) => { const l = e.nativeEvent.layout; lugares.current[i] = { x: l.x, y: l.y, w: l.width, h: l.height }; }, style: [
                                            s.casa,
                                            fundoDeCampo(t, naSuperficie, maisContraste),
                                            variant === "secondary" && { backgroundColor: t.color.secondary, boxShadow: [] },
                                            ativa && s.casaAtiva,
                                            ativa && !anelChegando && { borderColor: focoDoCampo(t, maisContraste) },
                                            ativa && anelChegando && { borderColor: "transparent" },
                                            invalido && s.casaInvalida,
                                            pele && { borderColor: "transparent", backgroundColor: pele.backgroundColor },
                                        ], children: digito != null
                                            ? (mask
                                                ? _jsx(View, { style: [s.ponto, pele && { backgroundColor: pele.color }] })
                                                : vida.subindo[i]
                                                    ? _jsx(DigitoQueSobe, { ordem: vida.subindo[i].ordem, aoFim: () => vida.terminou(i, vida.subindo[i].vez), children: _jsx(Text, { style: [s.digito, pele && { color: pele.color }], children: digito }) }, vida.subindo[i].vez)
                                                    : _jsx(Text, { style: [s.digito, pele && { color: pele.color }], children: digito }))
                                            : ativa ? _jsx(CursorDoCodigo, { cor: pele?.color }) : null }), traco && _jsx(View, { testID: testID ? `${testID}-traco-${i}` : undefined, style: [s.traco, pele && { backgroundColor: pele.color }] })] }, i));
                        }), anel.indo && lugares.current[anel.indo.de] && lugares.current[anel.indo.para] && (() => {
                            const de = lugares.current[anel.indo.de], para = lugares.current[anel.indo.para];
                            return _jsx(Animated.View, { pointerEvents: "none", style: { position: "absolute", left: de.x, top: de.y, width: de.w, height: de.h,
                                    borderWidth: t.size.focusWidth, ...(pele ? { borderColor: "transparent" } : { borderColor: focoDoCampo(t, maisContraste) }), ...canto(t.size.radiusControl),
                                    transform: [{ translateX: anel.x.interpolate({ inputRange: [0, 1], outputRange: [0, para.x - de.x] }) }] } });
                        })()] }) }), _jsx(TextInput, { ref: campoRef, testID: testID ? `${testID}-campo` : undefined, value: valor, onChangeText: aoDigitar, onFocus: () => setFocado(true), onBlur: () => setFocado(false), editable: !inativo, inputMode: "numeric", textContentType: "oneTimeCode", autoComplete: Platform.OS === "android" ? "sms-otp" : "one-time-code", autoCorrect: false, autoCapitalize: "none", 
                caretHidden: Platform.OS === "ios", accessibilityLabel: label ?? campo?.label, accessibilityHint: campo?.hint, accessibilityValue: { text: `${valor.length} ${strings.positionOf} ${length}` }, ...estadoAcessivel({ disabled: inativo }), "aria-invalid": invalido || undefined, style: [s.campoEscondido, Platform.select({ ios: { opacity: 0.02, color: "transparent" }, default: { opacity: 0 } })] })] }));
}
function useAnelQueDesliza(daVez) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const x = React.useRef(new Animated.Value(0)).current;
    const [indo, setIndo] = React.useState(null);
    const antes = React.useRef(daVez);
    React.useLayoutEffect(() => {
        const era = antes.current;
        antes.current = daVez;
        if (era < 0 || daVez < 0 || era === daVez || reduzir !== false) {
            setIndo(null);
            return;
        }
        setIndo({ de: era, para: daVez });
    }, [daVez]);
    React.useEffect(() => {
        if (!indo)
            return;
        x.setValue(0);
        const a = Animated.spring(x, { toValue: 1, ...t.spring.springFirm, useNativeDriver: driverNativo() });
        a.start(({ finished }) => { if (finished)
            setIndo(null); });
        return () => a.stop();
    }, [indo]);
    return { indo, x };
}
function CursorDoCodigo({ cor }) {
    const t = useAureaTokens();
    const s = folha(t);
    const reduzir = useReduceMotion();
    const opacidade = React.useRef(new Animated.Value(1)).current;
    React.useEffect(() => {
        if (reduzir !== false) {
            opacidade.setValue(1);
            return;
        }
        const laco = Animated.loop(Animated.sequence([
            Animated.timing(opacidade, { toValue: 0, duration: 500, useNativeDriver: driverNativo() }),
            Animated.timing(opacidade, { toValue: 1, duration: 500, useNativeDriver: driverNativo() }),
        ]));
        laco.start();
        return () => laco.stop();
    }, [opacidade, reduzir]);
    return _jsx(Animated.View, { pointerEvents: "none", style: [s.cursor, cor != null && { backgroundColor: cor }, { opacity: opacidade }] });
}
const medidasDaEtiqueta = (t, tamanho) => tamanho === "sm"
    ? { vertical: t.size.space05, lados: t.size.space2, vao: t.size.space1, letra: t.size.textXs, linha: t.size.space4 }
    : tamanho === "lg"
        ? { vertical: t.size.space1 + t.size.space05, lados: t.size.space3, vao: t.size.space1 + t.size.space05,
            letra: t.size.textBase, linha: t.size.space6 }
        : { vertical: t.size.space1, lados: t.size.space2 + t.size.space05, vao: t.size.space1, letra: t.size.textSm,
            linha: t.size.space5 };
function misturar(a, b, pct) {
    const hex = /^#[0-9a-fA-F]{6}$/;
    if (!hex.test(a) || !hex.test(b))
        return b;
    const ca = parseInt(a.slice(1), 16);
    const cb = parseInt(b.slice(1), 16);
    return "#" + [16, 8, 0]
        .map((d) => Math.round(((ca >> d) & 255) * pct + ((cb >> d) & 255) * (1 - pct)).toString(16).padStart(2, "0"))
        .join("");
}
const textoDaEtiqueta = (it) => it.textValue ?? (typeof it.label === "string" ? it.label : "");
function EtiquetaQueChega({ nova, aoMedir, vez, fila, children }) {
    const v = useEntradaNova(nova);
    const lugar = useLugarQueDesliza(aoMedir);
    const eu = React.useRef(null);
    React.useLayoutEffect(() => {
        const no = eu.current, raiz = fila.current;
        if (no?.measureLayout && raiz)
            no.measureLayout(raiz, (x, y, width, height) => lugar.mover({ x, y, width, height }), () => { });
    }, [vez]);
    const transform = nova ? [...lugar.transform, { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] : lugar.transform;
    return _jsx(Animated.View, { ref: eu, onLayout: lugar.aoMedir, style: { opacity: nova ? v : 1, transform }, children: children });
}
function EtiquetaQueSai({ caixa, aoFim, children }) {
    const t = useAureaTokens();
    const v = React.useRef(new Animated.Value(1)).current;
    React.useEffect(() => {
        const a = Animated.timing(v, { toValue: 0, duration: t.size.durationFast, easing: Easing.bezier(...t.easing.easeStandard), useNativeDriver: driverNativo() });
        a.start(() => aoFim());
        return () => a.stop();
    }, []);
    return (_jsx(Animated.View, { pointerEvents: "none", accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", style: { position: "absolute", left: caixa.x, top: caixa.y, width: caixa.width, height: caixa.height,
            opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }, children: children }));
}
function VistoDaEtiqueta({ ligado, cor, icons }) {
    const t = useAureaTokens();
    const v = useMarcaQueEntra(ligado);
    if (!ligado)
        return null;
    return _jsx(Animated.View, { style: { transform: [{ scale: v }] }, children: _jsx(Icon, { name: "check", weight: "bold", size: t.size.space3, color: cor, icons: icons }) });
}
export function TagGroup({ label, labelHidden, description, error, errorMessage: errorMessageAntigo, items, selectionMode = "none", selectedKeys, defaultSelectedKeys, onSelectionChange, onRemove, size = "md", variant = "default", icons, style, testID, }) {
    const errorMessage = error ?? errorMessageAntigo;
    const t = useAureaTokens();
    useRegraDoAltoContraste();
    const s = folha(t);
    const strings = useAureaStrings();
    const [proprio, setProprio] = React.useState(defaultSelectedKeys ?? []);
    const escolhidos = selectedKeys ?? proprio;
    const escolhe = selectionMode !== "none";
    const m = medidasDaEtiqueta(t, size);
    const montado = React.useRef(false);
    React.useEffect(() => { montado.current = true; }, []);
    const reduzir = useReduceMotion();
    const lugares = React.useRef(new Map());
    const antes = React.useRef(items);
    const [saindo, setSaindo] = React.useState([]);
    const fila = React.useRef(null);
    const vez = `${items.map((it) => it.id).join(" ")}|${escolhidos.join(" ")}`;
    React.useLayoutEffect(() => {
        const velhas = antes.current;
        antes.current = items;
        if (velhas === items || reduzir !== false)
            return;
        const ficam = new Set(items.map((it) => it.id));
        const sairam = velhas.flatMap((it) => {
            const caixa = lugares.current.get(it.id);
            return !ficam.has(it.id) && caixa ? [{ it, caixa, escolhida: escolhe && escolhidos.includes(it.id) }] : [];
        });
        if (sairam.length)
            setSaindo((sa) => [...sa, ...sairam]);
    }, [items]);
    const escolher = (it) => {
        if (!escolhe || it.disabled)
            return;
        const ja = escolhidos.includes(it.id);
        const novo = selectionMode === "multiple"
            ? (ja ? escolhidos.filter((x) => x !== it.id) : [...escolhidos, it.id])
            : (ja ? [] : [it.id]);
        if (selectedKeys === undefined)
            setProprio(novo);
        onSelectionChange?.(novo);
    };
    const folgaDoTexto = Math.max(0, (t.size.targetMin - m.linha) / 2);
    const folgaDoX = (t.size.targetMin - t.size.space3) / 2;
    const noInset = useFundoEmVolta() === "inset";
    const fundo = variant === "surface" ? t.color.card : noInset ? preenchimento(t, 2) : t.color.secondary;
    const letra = variant === "surface" ? t.color.cardForeground : t.color.secondaryForeground;
    return (_jsxs(View, { testID: testID, style: [s.grupo, style], children: [!labelHidden && _jsx(Label, { children: errorMessage != null && errorMessage !== false && typeof label === "string"
                    ? _jsx(Text, { size: "sm", weight: 500, tone: "danger", children: label }) : label }), _jsxs(View, { ref: fila, accessibilityRole: "list", accessibilityLabel: typeof label === "string" ? label : undefined, style: s.lista, children: [items.map((it) => {
                        const escolhida = escolhe && escolhidos.includes(it.id);
                        const cor = escolhida ? t.color.primaryEmphasis : letra;
                        const conteudo = (_jsxs(_Fragment, { children: [escolhe && _jsx(VistoDaEtiqueta, { ligado: escolhida, cor: cor, icons: icons }), it.icon != null && _jsx(Icon, { name: it.icon, size: "sm", color: cor, icons: icons }), _jsx(Text, { weight: 500, numberOfLines: 1, style: { fontSize: m.letra, lineHeight: m.linha, color: cor }, children: it.label })] }));
                        const estiloPrincipal = [s.principal, { gap: m.vao }];
                        return (_jsx(EtiquetaQueChega, { nova: montado.current, vez: vez, fila: fila, aoMedir: (c) => { lugares.current.set(it.id, c); }, children: _jsxs(View, { role: "listitem", ...marcaHC(escolhida ? "escolhida" : "desligada"), testID: testID ? `${testID}-${it.id}` : undefined, style: [
                                    s.etiqueta,
                                    { gap: m.vao, paddingVertical: m.vertical, paddingHorizontal: m.lados,
                                        backgroundColor: escolhida ? misturar(t.color.primary, t.color.secondary, 0.1) : fundo },
                                    it.disabled && s.desabilitado,
                                ], children: [escolhe ? (_jsx(Pressable, { onPress: it.disabled ? undefined : () => escolher(it), disabled: it.disabled, accessibilityRole: "button", accessibilityLabel: textoDaEtiqueta(it) || undefined, ...estadoAcessivel({ selected: escolhida, disabled: !!it.disabled }, "button"), hitSlop: { top: folgaDoTexto, bottom: folgaDoTexto, left: m.lados, right: onRemove ? 0 : m.lados }, testID: testID ? `${testID}-${it.id}-escolher` : undefined, style: estiloPrincipal, children: conteudo })) : (_jsx(View, { style: estiloPrincipal, children: conteudo })), onRemove && (_jsx(Pressable, { onPress: it.disabled ? undefined : () => onRemove([it.id]), disabled: it.disabled, accessibilityRole: "button", accessibilityLabel: `${strings.fileRemove} ${textoDaEtiqueta(it)}`.trim(), ...estadoAcessivel({ disabled: !!it.disabled }), hitSlop: folgaDoX, testID: testID ? `${testID}-${it.id}-remover` : undefined, style: s.remover, children: _jsx(Icon, { name: "x", weight: "bold", size: t.size.space3, color: cor, icons: icons }) }))] }) }, it.id));
                    }), saindo.map(({ it, caixa, escolhida }) => {
                        const cor = escolhida ? t.color.primaryEmphasis : letra;
                        return (_jsx(EtiquetaQueSai, { caixa: caixa, aoFim: () => setSaindo((sa) => sa.filter((x) => x.it.id !== it.id)), children: _jsxs(View, { style: [s.etiqueta, { gap: m.vao, paddingVertical: m.vertical, paddingHorizontal: m.lados,
                                        backgroundColor: escolhida ? misturar(t.color.primary, t.color.secondary, 0.1) : fundo }], children: [_jsxs(View, { style: [s.principal, { gap: m.vao }], children: [escolhida && _jsx(Icon, { name: "check", weight: "bold", size: t.size.space3, color: cor, icons: icons }), it.icon != null && _jsx(Icon, { name: it.icon, size: "sm", color: cor, icons: icons }), _jsx(Text, { weight: 500, numberOfLines: 1, style: { fontSize: m.letra, lineHeight: m.linha, color: cor }, children: it.label })] }), onRemove && _jsx(View, { style: s.remover, children: _jsx(Icon, { name: "x", weight: "bold", size: t.size.space3, color: cor, icons: icons }) })] }) }, `saindo-${it.id}`));
                    })] }), description != null && (typeof description === "string"
                ? _jsx(Text, { size: "xs", tone: "muted", children: description }) : description), errorMessage != null && (typeof errorMessage === "string"
                ? _jsx(Text, { size: "xs", tone: "danger", children: errorMessage }) : errorMessage)] }));
}
