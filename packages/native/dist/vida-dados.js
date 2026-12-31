import * as React from "react";
import { Animated } from "react-native";
import { driverNativo, useReduceMotion } from "./movimento.js";
import { useAureaTokens } from "./theme.js";
import { animarMola } from "./vida.js";
export function useDadosQueAndam(dados, pronto) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const chave = JSON.stringify(dados);
    const [troca, setTroca] = React.useState(null);
    const atual = React.useRef(troca);
    atual.current = troca;
    const nasceu = React.useRef(false);
    const antes = React.useRef(dados);
    const anima = pronto && reduzir === false;
    React.useLayoutEffect(() => {
        const ultimo = antes.current;
        antes.current = dados;
        if (!anima) {
            if (pronto)
                nasceu.current = true;
            setTroca(null);
            return;
        }
        const agora = atual.current;
        let de = null, nascendo = false;
        if (!nasceu.current) {
            nasceu.current = true;
            nascendo = true;
        }
        else
            de = agora ? agora.alvo.map((s, n) => s.map((_, i) => naTela(agora, n, i))) : ultimo;
        if (!nascendo && de === dados)
            return;
        setTroca({ de, alvo: dados, f: 0, nascendo });
        return animarMola(0, 1, t.spring.springSmooth, (x) => setTroca((v) => (v ? { ...v, f: x } : v)), { eps: 0.002, aoFim: () => setTroca(null) });
    }, [chave, anima]);
    const valor = (n, i) => (troca ? naTela(troca, n, i) : dados[n]?.[i] ?? null);
    return { f: troca?.f ?? 1, nascendo: !!troca?.nascendo, valor, de: troca?.de ?? null };
}
function naTela(troca, n, i) {
    const v = troca.alvo[n]?.[i] ?? null;
    if (v == null)
        return null;
    if (troca.nascendo)
        return v * troca.f;
    const v0 = troca.de?.[n]?.[i];
    return v0 == null ? v : v0 + (v - v0) * troca.f;
}
export function useTendenciaQueEntra(chave, direcao) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const v = React.useRef(new Animated.Value(1)).current;
    const [lado, setLado] = React.useState(1);
    const primeira = React.useRef(true);
    React.useLayoutEffect(() => {
        if (primeira.current) {
            primeira.current = false;
            return;
        }
        if (reduzir !== false)
            return;
        setLado(direcao === "down" ? -1 : 1);
        v.setValue(0);
        const a = Animated.spring(v, { toValue: 1, ...t.spring.springSmooth, useNativeDriver: driverNativo() });
        a.start();
        return () => { a.stop(); v.setValue(1); };
    }, [chave]);
    return React.useMemo(() => ({
        opacity: v,
        transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [lado * t.size.space2, 0] }) }],
    }), [v, lado, t.size.space2]);
}
export function useNovidadeQueEntra(chaves) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const antes = React.useRef(null);
    const [novos, setNovos] = React.useState(null);
    const assinatura = chaves.join("\u0000");
    React.useLayoutEffect(() => {
        const de = antes.current;
        antes.current = chaves;
        if (!de || chaves.length <= de.length || reduzir !== false)
            return;
        const k = chaves.length - de.length;
        const noTopo = de.every((c, i) => c === chaves[i + k]), noFim = de.every((c, i) => c === chaves[i]);
        if (!noTopo && !noFim)
            return;
        const v = new Animated.Value(0);
        setNovos(noTopo ? { de: 0, ate: k, v } : { de: de.length, ate: chaves.length, v });
        const a = Animated.spring(v, { toValue: 1, ...t.spring.springSmooth, useNativeDriver: driverNativo() });
        a.start(() => setNovos(null));
        return () => a.stop();
    }, [assinatura]);
    return (i) => (novos && i >= novos.de && i < novos.ate ? novos.v : null);
}
