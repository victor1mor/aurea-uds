import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Animated, Easing, View } from "react-native";
import { driverNativo, useReduceMotion } from "./movimento.js";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { useAureaTokens } from "./theme.js";
export const createIconRegistry = (r) => r;
export const criarRegistroDeIcones = createIconRegistry;
const tinta = (v, color) => (v === "currentColor" ? color : v);
function pintar(forma, desenho, color) {
    const stroke = tinta(forma.stroke ?? desenho.stroke, color);
    return {
        fill: tinta(forma.fill ?? desenho.fill, color) ?? color,
        ...(stroke !== undefined && {
            stroke,
            strokeWidth: forma.strokeWidth ?? desenho.strokeWidth,
            strokeLinecap: forma.strokeLinecap ?? desenho.strokeLinecap,
            strokeLinejoin: forma.strokeLinejoin ?? desenho.strokeLinejoin,
        }),
    };
}
export function createGlyph(desenho) {
    const { viewBox = "0 0 256 256", rects = [], circles = [], paths = [] } = desenho;
    const Glifo = ({ size = 32, color = "#000000" }) => (_jsxs(Svg, { width: size, height: size, viewBox: viewBox, children: [rects.map((r, i) => _jsx(Rect, { ...r, ...pintar(r, desenho, color) }, `r${i}`)), circles.map((c, i) => _jsx(Circle, { ...c, ...pintar(c, desenho, color) }, `c${i}`)), paths.map((p, i) => {
                const c = typeof p === "string" ? { d: p } : p;
                return _jsx(Path, { ...c, ...pintar(c, desenho, color) }, `p${i}`);
            })] }));
    return Glifo;
}
export const criarGlifo = (desenho) => createGlyph({ ...desenho, viewBox: desenho.viewBox ?? "0 0 32 32" });
const Contexto = React.createContext(null);
export function IconRegistryProvider({ registry, children }) {
    return _jsx(Contexto.Provider, { value: registry, children: children });
}
const ESCALA = {
    sm: "iconSm", md: "iconMd", lg: "iconLg", xl: "iconXl",
};
export const GlifoParado = React.createContext(false);
function useTrocaDoGlifo(nome) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const parado = React.useContext(GlifoParado);
    const visto = React.useRef(nome);
    const [fase, setFase] = React.useState(null);
    const entra = React.useRef(new Animated.Value(1)).current;
    const sai = React.useRef(new Animated.Value(1)).current;
    React.useLayoutEffect(() => {
        const de = visto.current;
        visto.current = nome;
        if (de == null || nome == null || de === nome || parado || reduzir !== false) {
            setFase(null);
            entra.setValue(1);
            return;
        }
        setFase((f) => ({ velho: de, n: (f?.n ?? 0) + 1 }));
        entra.setValue(0);
        sai.setValue(0);
        const a = Animated.spring(entra, { toValue: 1, ...t.spring.springFirm, useNativeDriver: driverNativo() });
        const b = Animated.timing(sai, { toValue: 1, duration: t.size.durationFast, useNativeDriver: driverNativo(),
            easing: Easing.bezier(...t.easing.easeStandard) });
        b.start((r) => { if (r?.finished)
            setFase((f) => (f ? { ...f, velho: null } : f)); });
        a.start((r) => { if (r?.finished)
            setFase(null); });
        return () => { a.stop(); b.stop(); };
    }, [nome]);
    const estilos = React.useMemo(() => ({
        entra: {
            opacity: entra.interpolate({ inputRange: [0, 0.4], outputRange: [0, 1], extrapolate: "clamp" }),
            transform: [
                { rotate: entra.interpolate({ inputRange: [0, 1], outputRange: ["-90deg", "0deg"] }) },
                { scale: entra.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) },
            ],
        },
        sai: {
            position: "absolute", top: 0, left: 0,
            opacity: sai.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
            transform: [
                { rotate: sai.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "90deg"] }) },
                { scale: sai.interpolate({ inputRange: [0, 1], outputRange: [1, 0.5] }) },
            ],
        },
    }), [entra, sai]);
    return { fase, estilos };
}
function useMomentoDoGlifo(nome, peso) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const antes = React.useRef(peso);
    const v = React.useRef(new Animated.Value(1)).current;
    const [tipo, setTipo] = React.useState(null);
    React.useLayoutEffect(() => {
        const era = antes.current;
        antes.current = peso;
        const qual = nome && /^bell\b/.test(nome) ? "sino" : nome && /^heart\b/.test(nome) ? "coracao" : null;
        if (peso !== "fill" || era === "fill" || !qual || reduzir !== false)
            return;
        setTipo(qual);
        v.setValue(0);
        const a = Animated.spring(v, { toValue: 1, ...(qual === "sino" ? t.spring.springSmooth : t.spring.springElastic), useNativeDriver: driverNativo() });
        a.start(() => setTipo(null));
        return () => { a.stop(); v.setValue(1); };
    }, [peso]);
    return React.useMemo(() => tipo === "sino"
        ? { transformOrigin: "top", transform: [{ rotate: v.interpolate({ inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1],
                        outputRange: ["0deg", "-14deg", "10deg", "-6deg", "3deg", "0deg"] }) }] }
        : tipo === "coracao" ? { transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] } : null, [tipo, v]);
}
export function Icon({ name, size = "md", color, icons, label, weight }) {
    const t = useAureaTokens();
    const doContexto = React.useContext(Contexto);
    const registro = (icons ?? doContexto);
    const glifoDe = (n) => (weight === "fill" || weight === "bold" ? registro?.[`${n}-${weight}`] : undefined) ?? registro?.[n];
    const Glifo = typeof name === "function" ? name : glifoDe(name);
    const { fase, estilos } = useTrocaDoGlifo(typeof name === "string" ? name : null);
    const momento = useMomentoDoGlifo(typeof name === "string" ? name : null, weight);
    if (!Glifo) {
        if (__DEV__) {
            console.warn(`Aurea Icon: "${name}" is not in the registry. Import it from its deep path and ` +
                `add it to the registry:\n` +
                `  import Glyph from "@aurea-uds/native/icons/${name}";\n` +
                `  createIconRegistry({"${name}": Glyph, …})\n` +
                `The "@aurea-uds/native/icons" barrel exists but is NOT the documented way: it brings ` +
                `every icon into the bundle.`);
        }
        return null;
    }
    const lado = typeof size === "number" ? size : (t.size[ESCALA[size]] ?? t.size.iconMd);
    const pinta = color ?? t.color.foreground;
    const Velho = fase?.velho ? glifoDe(fase.velho) : undefined;
    const desenho = fase
        ? (_jsxs(View, { style: { width: lado, height: lado }, children: [Velho ? _jsx(Animated.View, { style: estilos.sai, children: _jsx(Velho, { size: lado, color: pinta }) }, `o${fase.n}`) : null, _jsx(Animated.View, { style: estilos.entra, children: _jsx(Glifo, { size: lado, color: pinta }) }, `i${fase.n}`)] }))
        : _jsx(Glifo, { size: lado, color: pinta });
    const glifo = momento ? _jsx(Animated.View, { style: momento, children: desenho }) : desenho;
    return label
        ? _jsx(View, { accessible: true, accessibilityRole: "image", accessibilityLabel: label, children: glifo })
        : _jsx(View, { accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", children: glifo });
}
