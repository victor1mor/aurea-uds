import { jsx as _jsx } from "react/jsx-runtime";
import * as React from "react";
import { View } from "react-native";
import { useReduceMotion } from "./movimento.js";
import { useAureaTokens } from "./theme.js";
import { animarMola } from "./vida.js";
const mesma = (a, b) => !!a && !!b && a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
export function useFilaQueDesliza(ativo, recuoVertical = 0) {
    const [caixas, setCaixas] = React.useState({});
    const [pronto, setPronto] = React.useState(false);
    const medir = React.useCallback((chave) => (e) => {
        const { x, y, width, height } = e.nativeEvent.layout;
        const nova = { x, y: y + recuoVertical, width, height: Math.max(0, height - 2 * recuoVertical) };
        setCaixas((c) => (mesma(c[chave] ?? null, nova) ? c : { ...c, [chave]: nova }));
    }, [recuoVertical]);
    const alvo = ativo != null ? caixas[ativo] ?? null : null;
    return { medir, alvo, pronto: pronto && alvo != null, aoFicarPronto: setPronto };
}
export function IndicadorQueDesliza({ alvo, aoFicarPronto, style, children }) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const [origem, setOrigem] = React.useState(null);
    const [caixa, setCaixa] = React.useState(null);
    const atual = React.useRef(null);
    const mola = t.spring.springFirm;
    React.useEffect(() => {
        if (!alvo)
            return;
        const de = atual.current;
        if (!de || reduzir !== false || mesma(de, alvo)) {
            atual.current = alvo;
            setCaixa(alvo);
            return;
        }
        const parar = animarMola(0, 1, mola, (e) => {
            const entre = (a, b) => a + (b - a) * e;
            const c = { x: entre(de.x, alvo.x), y: entre(de.y, alvo.y), width: entre(de.width, alvo.width), height: entre(de.height, alvo.height) };
            atual.current = c;
            setCaixa(c);
        }, { eps: 0.001 });
        return parar;
    }, [alvo?.x, alvo?.y, alvo?.width, alvo?.height, reduzir, mola]);
    const pronto = caixa != null && origem != null;
    React.useEffect(() => { aoFicarPronto(pronto); }, [pronto, aoFicarPronto]);
    return (_jsx(View, { collapsable: false, pointerEvents: "none", accessible: false, importantForAccessibility: "no-hide-descendants", accessibilityElementsHidden: true, onLayout: (e) => {
            const { x, y } = e.nativeEvent.layout;
            setOrigem((o) => (o && o.x === x && o.y === y ? o : { x, y }));
        }, style: [
            { position: "absolute", left: 0, top: 0 },
            pronto && caixa && origem
                ? { width: caixa.width, height: caixa.height, transform: [{ translateX: caixa.x - origem.x }, { translateY: caixa.y - origem.y }] }
                : { width: 0, height: 0, opacity: 0 },
            style,
        ], children: children }));
}
