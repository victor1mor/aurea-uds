import * as React from "react";
import { AccessibilityInfo, Platform } from "react-native";
export function useReduceMotion() {
    const [reduzir, setReduzir] = React.useState(null);
    React.useEffect(() => {
        let vivo = true;
        AccessibilityInfo.isReduceMotionEnabled().then((v) => { if (vivo)
            setReduzir(v); });
        const inscricao = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduzir);
        return () => { vivo = false; inscricao?.remove?.(); };
    }, []);
    return reduzir;
}
export function driverNativo(podeNoAparelho = true) {
    return podeNoAparelho && Platform.OS !== "web";
}
export function textoDeNo(no) {
    const juntar = (n) => {
        if (typeof n === "string" || typeof n === "number")
            return String(n);
        if (Array.isArray(n))
            return n.map(juntar).filter(Boolean).join(" ");
        if (React.isValidElement(n))
            return juntar(n.props.children);
        return "";
    };
    return juntar(no).replace(/\s+/g, " ").trim();
}
export function anunciarNoIPhone(texto, urgente = false) {
    if (Platform.OS !== "ios" || !texto)
        return;
    if (urgente)
        AccessibilityInfo.announceForAccessibility(texto);
    else
        AccessibilityInfo.announceForAccessibilityWithOptions(texto, { queue: true });
}
export function useAnuncioNoIPhone(texto, { urgente = false, aoNascer = false } = {}) {
    const dito = React.useRef(null);
    React.useEffect(() => {
        if (dito.current === texto)
            return;
        const primeira = dito.current === null;
        dito.current = texto;
        if (!primeira || aoNascer)
            anunciarNoIPhone(texto, urgente);
    }, [texto, urgente, aoNascer]);
}
let telaPronta = false;
let agendada = false;
export function jaNaTela() { return telaPronta; }
export function useMarcarPrimeiraTela() {
    React.useEffect(() => {
        if (agendada)
            return;
        agendada = true;
        const marcar = () => { telaPronta = true; };
        if (typeof requestAnimationFrame === "function")
            requestAnimationFrame(marcar);
        else
            setTimeout(marcar, 0);
    }, []);
}
export function __recomecarTela() { telaPronta = false; agendada = false; }
