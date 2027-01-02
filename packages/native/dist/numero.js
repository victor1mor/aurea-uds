import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Animated, PanResponder, Platform, Text as TextoRN, TextInput, View } from "react-native";
import { IconButton } from "./actions.js";
import { Icon } from "./icon.js";
import { canto, criarFolha, estadoAcessivel, fundoDeCampo, bordaDeFoco, semAnelDaWeb, contornoDeErro, preenchimento } from "./estilos.js";
import { useNaSuperficie } from "./superficie.js";
import { useMaisContraste } from "./contraste.js";
import { useAvisoDeMudanca, useCampo, recuoDoBotaoNaPonta } from "./inputs.js";
import { useReduceMotion, driverNativo } from "./movimento.js";
import { NumeroQueRola } from "./vida.js";
import { useAureaStrings, useAureaTokens, usePeleSobreAMarca } from "./theme.js";
const alturaDoTamanho = (t, s) => s === "sm" ? t.size.touchControlHSm : s === "lg" ? t.size.touchControlHLg
    : s === "display" ? t.size.touchControlHLg + t.size.space2 : t.size.touchControlHMd;
const fonteDoTamanho = (t, s) => s === "sm" ? t.size.textSm : s === "lg" ? t.size.textLg
    : s === "display" ? t.size.text3xl : t.size.textBase;
const folha = criarFolha((t) => ({
    grupo: { flexDirection: "row", alignItems: "center", gap: t.size.space1,
        alignSelf: "stretch" },
    grupoLargo: { alignSelf: "stretch" },
    campo: {
        flex: 1, minWidth: t.size.space16, textAlign: "center",
        borderWidth: t.size.borderWidth, borderColor: "transparent",
        ...canto(t.size.radiusControl),
        paddingVertical: 0, textAlignVertical: "center",
    },
    campoLargo: { width: undefined, flex: 1, minWidth: t.size.space16 },
    campoDisplay: { minWidth: t.size.space24 },
    invalido: contornoDeErro(t),
    desabilitado: { opacity: t.size.opacityDisabled },
    noCampo: { position: "absolute", top: 0, bottom: 0, justifyContent: "center", zIndex: 1 },
    alca: { width: t.size.controlHSm, height: t.size.controlHSm, ...canto(t.size.radiusControl),
        alignItems: "center", justifyContent: "center" },
    alcaArrastando: { backgroundColor: preenchimento(t, 2) },
}));
const TEM_INTL = (() => {
    try {
        return typeof Intl !== "undefined" && typeof Intl.NumberFormat === "function";
    }
    catch {
        return false;
    }
})();
const SONDA = 12345.6;
const cacheDeSeparadores = new Map();
export function localeSeparators(locale) {
    const chave = locale ?? "";
    const guardado = cacheDeSeparadores.get(chave);
    if (guardado)
        return guardado;
    let achado = { decimal: ".", group: "," };
    if (TEM_INTL) {
        try {
            const amostra = new Intl.NumberFormat(locale).format(SONDA);
            const naoDigitos = amostra.replace(/\p{Nd}/gu, "");
            if (naoDigitos.length >= 1) {
                achado = {
                    decimal: naoDigitos.slice(-1),
                    group: naoDigitos.length >= 2 ? naoDigitos.slice(0, 1) : "",
                };
            }
        }
        catch {
        }
    }
    cacheDeSeparadores.set(chave, achado);
    return achado;
}
const cacheDosAntigos = new WeakMap();
export function separadoresDoLocale(locale) {
    const novo = localeSeparators(locale);
    let antigo = cacheDosAntigos.get(novo);
    if (!antigo)
        cacheDosAntigos.set(novo, antigo = { decimal: novo.decimal, grupo: novo.group });
    return antigo;
}
const cacheDeFormatos = new Map();
export function formatNumber(n, locale, format) {
    if (TEM_INTL) {
        const chave = `${locale ?? ""}|${format ? JSON.stringify(format) : ""}`;
        try {
            let f = cacheDeFormatos.get(chave);
            if (!f) {
                f = new Intl.NumberFormat(locale, format);
                cacheDeFormatos.set(chave, f);
            }
            return f.format(n);
        }
        catch {
        }
    }
    const { decimal } = localeSeparators(locale);
    return String(n).replace(".", decimal);
}
export const formatarNumero = formatNumber;
export function parseNumber(texto, locale) {
    const { decimal } = localeSeparators(locale);
    const negativo = /-/.test(texto);
    let cru = "";
    for (const c of texto) {
        if (/\p{Nd}/u.test(c))
            cru += c;
        else if (c === decimal)
            cru += ".";
    }
    if (cru === "" || cru === ".")
        return null;
    if (cru.indexOf(".") !== cru.lastIndexOf("."))
        return null;
    const n = Number(cru);
    if (!Number.isFinite(n))
        return null;
    return negativo ? -n : n;
}
export const lerNumero = parseNumber;
const prender = (n, min, max) => {
    let v = n;
    if (min != null && v < min)
        v = min;
    if (max != null && v > max)
        v = max;
    return v;
};
const paraEdicao = (n, locale) => {
    if (n == null)
        return "";
    const { decimal } = localeSeparators(locale);
    return String(n).replace(".", decimal);
};
const SEGURAR = { espera: 400, primeiro: 150, fator: 0.86, maisRapido: 40 };
function picoDaMola({ stiffness: k, damping: c, mass: m }) {
    const w0 = Math.sqrt(k / m), z = c / (2 * Math.sqrt(k * m)), wd = w0 * Math.sqrt(Math.max(1e-6, 1 - z * z));
    const tp = Math.atan(wd / (z * w0)) / wd;
    return Math.exp(-z * w0 * tp) * Math.sin(wd * tp) / wd;
}
export function NumberField({ value, defaultValue, onValueChange, min, max, step = 1, format, locale, disabled, readOnly, size, fullWidth = false, label, placeholder, keyboardType, icons = { increment: "plus", decrement: "minus" }, scrubbable, scrubDirection = "horizontal", style, testID, }) {
    const t = useAureaTokens();
    const naSuperficie = useNaSuperficie();
    const maisContraste = useMaisContraste();
    const s = folha(t);
    const peleDaMarca = usePeleSobreAMarca();
    const strings = useAureaStrings();
    const campo = useCampo();
    const tam = size ?? campo?.size ?? "md";
    const tamDoBotao = tam === "display" ? "lg" : tam;
    const inativo = disabled ?? campo?.disabled;
    const [interno, setInterno] = React.useState(defaultValue ?? null);
    const numero = value !== undefined ? value : interno;
    const [emEdicao, setEmEdicao] = React.useState(null);
    if (__DEV__ && format && format.notation === "compact") {
        console.warn("Aurea NumberField: `notation: \"compact\"` is broken in the engine on both systems " +
            "and is ignored. Format the number in the app if you need " +
            "\"1.2M\" — and test it on a device, not the simulator.");
    }
    const formatoSeguro = React.useMemo(() => {
        if (!format || format.notation !== "compact")
            return format;
        const { notation: _fora, compactDisplay: _fora2, ...resto } = format;
        return resto;
    }, [format]);
    const mexeu = useAvisoDeMudanca(value);
    const emitir = React.useCallback((n) => {
        if (value === undefined)
            setInterno(n);
        if (n !== numero)
            mexeu();
        onValueChange?.(n);
    }, [value, numero, mexeu, onValueChange]);
    const mostrar = emEdicao != null
        ? emEdicao
        : numero == null ? "" : formatarNumero(numero, locale, formatoSeguro);
    const confirmar = React.useCallback(() => {
        if (emEdicao == null)
            return;
        const lido = lerNumero(emEdicao, locale);
        setEmEdicao(null);
        if (lido == null) {
            if (emEdicao.trim() === "")
                emitir(null);
            return;
        }
        emitir(prender(lido, min, max));
    }, [emEdicao, locale, emitir, min, max]);
    const digitar = React.useCallback((texto) => {
        setEmEdicao(texto);
        const lido = lerNumero(texto, locale);
        if (lido == null) {
            if (texto.trim() === "")
                emitir(null);
            return;
        }
        emitir(lido);
    }, [locale, emitir]);
    const reduzir = useReduceMotion();
    const [rolo, setRolo] = React.useState(null);
    const pedido = React.useRef(null);
    const caixaDoCampo = React.useRef(null);
    const empurrar = React.useCallback((direcao) => {
        const base = emEdicao != null ? (lerNumero(emEdicao, locale) ?? 0) : (numero ?? 0);
        if (emEdicao == null && reduzir === false && caixaDoCampo.current)
            pedido.current = rolo ?? mostrar;
        setEmEdicao(null);
        emitir(prender(base + direcao * step, min, max));
    }, [emEdicao, numero, locale, emitir, step, min, max, reduzir, rolo, mostrar]);
    React.useLayoutEffect(() => {
        const de = pedido.current;
        pedido.current = null;
        if (de == null)
            return;
        if (rolo != null) {
            if (mostrar !== rolo)
                setRolo(mostrar);
            return;
        }
        if (!de || !mostrar || de === mostrar)
            return;
        setRolo(de);
        requestAnimationFrame(() => setRolo((r) => (r == null ? r : mostrar)));
    }, [mostrar]);
    const tecladoPadrao = min != null && min < 0
        ? (Platform.OS === "ios" ? "numbers-and-punctuation" : "numeric")
        : "decimal-pad";
    const noLimite = (direcao) => {
        const base = numero ?? 0;
        return direcao === 1 ? (max != null && base >= max) : (min != null && base <= min);
    };
    const deslocar = React.useRef(new Animated.Value(0)).current;
    const [forcando, setForcando] = React.useState(false);
    const empurroes = React.useRef({ lado: 0, quando: 0, n: 0 });
    const forcar = (lado) => {
        if (reduzir !== false || !caixaDoCampo.current)
            return;
        const agora = Date.now(), e = empurroes.current;
        e.n = e.lado === lado && agora - e.quando < 700 ? e.n + 1 : 1;
        e.lado = lado;
        e.quando = agora;
        const alvo = t.size.space1 * Math.min(2, 1 + (e.n - 1) * 0.25);
        setForcando(true);
        deslocar.stopAnimation();
        deslocar.setValue(0);
        Animated.spring(deslocar, { toValue: 0, velocity: -lado * alvo / picoDaMola(t.spring.springFirm), ...t.spring.springFirm,
            restDisplacementThreshold: 0.01, restSpeedThreshold: 0.05, useNativeDriver: driverNativo() })
            .start(({ finished }) => { if (finished)
            setForcando(false); });
    };
    const segurar = React.useRef({ relogio: null, n: 0, repetiu: false });
    const agora = React.useRef({ empurrar, noLimite, forcar });
    agora.current = { empurrar, noLimite, forcar };
    const pararDeSegurar = () => { const g = segurar.current; if (g.relogio != null)
        clearTimeout(g.relogio); g.relogio = null; };
    React.useEffect(() => pararDeSegurar, []);
    const comecarASegurar = (lado) => {
        pararDeSegurar();
        const g = segurar.current;
        g.n = 0;
        g.repetiu = false;
        const proximo = (espera) => {
            g.relogio = setTimeout(() => {
                if (agora.current.noLimite(lado)) {
                    if (g.repetiu)
                        agora.current.forcar(lado);
                    pararDeSegurar();
                    return;
                }
                g.repetiu = true;
                agora.current.empurrar(lado);
                proximo(Math.max(SEGURAR.maisRapido, SEGURAR.primeiro * SEGURAR.fator ** g.n++));
            }, espera);
        };
        proximo(SEGURAR.espera);
    };
    const tocar = (lado) => { if (segurar.current.repetiu) {
        segurar.current.repetiu = false;
        return;
    } empurrar(lado); };
    const comAlca = !!scrubbable && !readOnly;
    const [arrastando, setArrastando] = React.useState(false);
    const arraste = React.useRef({ valor: 0, antes: 0, soma: 0 });
    const doArraste = React.useRef({ base: 0, emitir, step, min, max, inativo, vertical: false });
    doArraste.current = { base: emEdicao != null ? (lerNumero(emEdicao, locale) ?? 0) : (numero ?? 0), emitir, step, min, max,
        inativo: !!inativo, vertical: scrubDirection === "vertical" };
    const gesto = React.useMemo(() => PanResponder.create({
        onStartShouldSetPanResponder: () => !doArraste.current.inativo,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
            arraste.current = { valor: doArraste.current.base, antes: 0, soma: 0 };
            setEmEdicao(null);
            setArrastando(true);
        },
        onPanResponderMove: (_, g) => {
            const d = doArraste.current, a = arraste.current;
            const ate = d.vertical ? -g.dy : g.dx;
            const andou = ate - a.antes;
            a.antes = ate;
            a.soma += andou;
            if (Math.abs(a.soma) < 2)
                return;
            const passos = Math.round(andou) || Math.sign(a.soma);
            a.soma = 0;
            const n = prender(a.valor + passos * d.step, d.min, d.max);
            if (n === a.valor)
                return;
            a.valor = n;
            d.emitir(n);
        },
        onPanResponderRelease: () => setArrastando(false),
        onPanResponderTerminate: () => setArrastando(false),
    }), []);
    const mostrarBotoes = icons !== false && !readOnly;
    const ladoDoBotao = Math.max(alturaDoTamanho(t, tamDoBotao), t.size.targetMin);
    const folgaDaPonta = recuoDoBotaoNaPonta(t, 0);
    const ponta = ladoDoBotao + folgaDaPonta;
    const ladoDaAlca = comAlca ? t.size.controlHSm : 0;
    const alemDaAlca = Math.max(0, (t.size.targetMin - t.size.controlHSm) / 2);
    const [focado, setFocado] = React.useState(false);
    return (_jsxs(View, { testID: testID, style: [s.grupo, fullWidth && s.grupoLargo, inativo && s.desabilitado, style], children: [comAlca && (_jsx(View, { style: [s.noCampo, { start: folgaDaPonta }], pointerEvents: "box-none", children: _jsx(View, { ...gesto.panHandlers, hitSlop: alemDaAlca, testID: testID ? `${testID}-alca` : undefined, accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", style: [s.alca, arrastando && s.alcaArrastando, inativo && s.desabilitado], children: _jsx(Icon, { name: "dots-six-vertical", size: "sm", color: peleDaMarca?.color ?? t.color.mutedForeground }) }) })), mostrarBotoes && (_jsx(View, { style: [s.noCampo, { start: folgaDaPonta + ladoDaAlca }], children: _jsx(IconButton, { name: icons.decrement, label: strings.decrement, appearance: "ghost", size: tamDoBotao, disabled: inativo || noLimite(-1), onPressIn: () => comecarASegurar(-1), onPressOut: pararDeSegurar, onPress: () => tocar(-1), testID: testID ? `${testID}-menos` : undefined }) })), _jsx(TextInput, { testID: testID ? `${testID}-campo` : undefined, value: mostrar, onChangeText: digitar, onFocus: () => { setRolo(null); setFocado(true); setEmEdicao(paraEdicao(numero, locale)); }, onLayout: (e) => { caixaDoCampo.current = e.nativeEvent.layout; }, onBlur: () => { setFocado(false); confirmar(); }, editable: !inativo && !readOnly, placeholder: placeholder, placeholderTextColor: peleDaMarca?.color ?? t.color.subtleForeground, keyboardType: keyboardType ?? tecladoPadrao, 
                accessibilityLabel: label ?? campo?.label, accessibilityHint: campo?.hint, ...estadoAcessivel({ disabled: !!inativo }), "aria-invalid": campo?.invalido, style: [
                    s.campo,
                    fundoDeCampo(t, naSuperficie, maisContraste),
                    tam === "display" && s.campoDisplay,
                    fullWidth && s.campoLargo,
                    mostrarBotoes && { paddingHorizontal: ponta,
                        minWidth: (tam === "display" ? t.size.space24 : t.size.space16) + 2 * ponta },
                    comAlca && { paddingStart: (mostrarBotoes ? ponta : folgaDaPonta) + ladoDaAlca },
                    { height: alturaDoTamanho(t, tam), fontSize: fonteDoTamanho(t, tam),
                        fontFamily: t.font.ui[tam === "display" ? 600 : 400], color: t.color.foreground },
                    campo?.invalido && s.invalido,
                    focado && bordaDeFoco(t, maisContraste),
                    focado && campo?.invalido && s.invalido,
                    peleDaMarca,
                    peleDaMarca && focado && { borderWidth: t.size.borderWidth * 2 },
                    semAnelDaWeb(),
                    (rolo != null || forcando) && { color: "transparent" },
                ] }), (rolo != null || forcando) && caixaDoCampo.current && (() => {
                const c = caixaDoCampo.current;
                const fonte = fonteDoTamanho(t, tam);
                const linha = Math.round(fonte * t.size.leadingNormal);
                const letra = (x) => _jsx(TextoRN, { style: { fontSize: fonte, lineHeight: linha, fontFamily: t.font.ui[tam === "display" ? 600 : 400],
                        color: peleDaMarca?.color ?? t.color.foreground }, children: x });
                return (_jsx(View, { pointerEvents: "none", accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", style: { position: "absolute", left: c.x, top: c.y, width: c.width, height: c.height, alignItems: "center", justifyContent: "center", overflow: "hidden" }, children: _jsx(Animated.View, { style: { transform: [{ translateY: deslocar }] }, children: rolo != null ? _jsx(NumeroQueRola, { linha: linha, aoTerminar: () => setRolo(null), render: letra, children: rolo }) : letra(mostrar) }) }));
            })(), mostrarBotoes && (_jsx(View, { style: [s.noCampo, { end: folgaDaPonta }], children: _jsx(IconButton, { name: icons.increment, label: strings.increment, appearance: "ghost", size: tamDoBotao, disabled: inativo || noLimite(1), onPressIn: () => comecarASegurar(1), onPressOut: pararDeSegurar, onPress: () => tocar(1), testID: testID ? `${testID}-mais` : undefined }) }))] }));
}
