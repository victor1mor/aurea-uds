import * as React from "react";
import { Animated } from "react-native";
import { driverNativo, useReduceMotion } from "./movimento.js";
import { useAureaTokens } from "./theme.js";
import { animarMola } from "./vida.js";
const curvas = new Map();
function curvaNoTempo(mola) {
    const chave = `${mola.stiffness}|${mola.damping}|${mola.mass}`;
    const pronta = curvas.get(chave);
    if (pronta)
        return pronta;
    const pontos = [0];
    let x = 0, v = 0, ms = 0;
    for (let passo = 1; passo < 600 * 5; passo++) {
        const a = (-mola.stiffness * (x - 1) - mola.damping * v) / mola.mass;
        v += a / 600;
        x += v / 600;
        if (passo * 1000 / 600 >= ms + 1) {
            ms++;
            pontos.push(x);
        }
        if (Math.abs(v) < 0.016 && Math.abs(x - 1) < 0.002)
            break;
    }
    pontos.push(1);
    curvas.set(chave, pontos);
    return pontos;
}
export function cascata(f, i, n, mola) {
    if (n <= 1 || f >= 1)
        return f >= 1 ? 1 : f;
    const c = curvaNoTempo(mola), fim = c.length - 1;
    let lo = 0, hi = fim;
    while (lo < hi) {
        const m = (lo + hi) >> 1;
        if (c[m] < f)
            lo = m + 1;
        else
            hi = m;
    }
    const passo = Math.min(fim * 0.06, (fim * 0.4) / (n - 1));
    const janela = fim - (n - 1) * passo;
    const ti = Math.min(fim, Math.max(0, ((lo - i * passo) / janela) * fim));
    return c[Math.round(ti)];
}
export function usePosicaoQueDesliza(alvo) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const [pos, setPos] = React.useState(alvo);
    const agora = React.useRef(pos);
    agora.current = pos;
    React.useLayoutEffect(() => {
        const de = agora.current;
        if (alvo == null || de == null || reduzir !== false || de === alvo) {
            setPos(alvo);
            return;
        }
        return animarMola(de, alvo, t.spring.springFirm, (x) => setPos(x), { eps: 0.002 });
    }, [alvo, reduzir]);
    return pos;
}
export function useLinhasQueDeslizam(chaves) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const medidas = React.useRef(new Map());
    const valores = React.useRef(new Map());
    const antes = React.useRef(null);
    const assinatura = chaves.join("\u001f");
    React.useLayoutEffect(() => {
        const de = antes.current;
        antes.current = chaves;
        if (!de || reduzir !== false || de.join("\u001f") === assinatura)
            return;
        const m = medidas.current;
        const velhas = de.filter((c) => m.has(c));
        if (velhas.length < 2)
            return;
        const [a, b] = [m.get(velhas[0]), m.get(velhas[1])];
        const vao = b.y - (a.y + a.h);
        let y = Math.min(...velhas.map((c) => m.get(c).y));
        const paradas = [];
        for (const c of chaves) {
            const medida = m.get(c);
            if (!medida)
                continue;
            const d = medida.y - y;
            y += medida.h + vao;
            if (Math.abs(d) < 1)
                continue;
            let v = valores.current.get(c);
            if (!v) {
                v = new Animated.Value(0);
                valores.current.set(c, v);
            }
            v.setValue(d);
            const anim = Animated.spring(v, { toValue: 0, ...t.spring.springFirm, useNativeDriver: driverNativo() });
            anim.start();
            paradas.push(() => anim.stop());
        }
        return () => paradas.forEach((p) => p());
    }, [assinatura]);
    return {
        aoMedir: (chave) => (e) => { const { y, height } = e.nativeEvent.layout; medidas.current.set(chave, { y, h: height }); },
        deslocamento: (chave) => {
            let v = valores.current.get(chave);
            if (!v) {
                v = new Animated.Value(0);
                valores.current.set(chave, v);
            }
            return v;
        },
    };
}
export const comZeros = (texto) => texto.replace(/[0-9]/g, "0");
export function useContagemQueComeca(valor, ativo) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const [contou, setContou] = React.useState(!ativo);
    const entrada = React.useRef(new Animated.Value(ativo ? 0 : 1)).current;
    React.useEffect(() => {
        if (contou || reduzir === null) {
            if (contou)
                entrada.setValue(1);
            return;
        }
        if (reduzir) {
            entrada.setValue(1);
            setContou(true);
            return;
        }
        const id = requestAnimationFrame(() => setContou(true));
        const a = Animated.spring(entrada, { toValue: 1, ...t.spring.springSmooth, useNativeDriver: driverNativo() });
        a.start();
        return () => { cancelAnimationFrame(id); a.stop(); };
    }, [reduzir]);
    return { texto: valor == null ? null : contou ? valor : comZeros(valor), entrada };
}
export function useTrilhaQueSeDesenha(n) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const trilho = React.useRef(new Animated.Value(1)).current;
    const pontos = React.useRef([]);
    const feito = React.useRef(false);
    while (pontos.current.length < n)
        pontos.current.push(new Animated.Value(1));
    React.useLayoutEffect(() => {
        if (feito.current || reduzir === null)
            return;
        feito.current = true;
        if (reduzir)
            return;
        trilho.setValue(0);
        const passo = t.size.durationFast / 2;
        const anims = [
            Animated.spring(trilho, { toValue: 1, ...t.spring.springSmooth, useNativeDriver: driverNativo() }),
            ...pontos.current.slice(0, n).map((v, i) => {
                v.setValue(0);
                return Animated.sequence([Animated.delay(Math.min(i, 6) * passo),
                    Animated.spring(v, { toValue: 1, ...t.spring.springFirm, useNativeDriver: driverNativo() })]);
            }),
        ];
        const tudo = Animated.parallel(anims);
        tudo.start();
        return () => { tudo.stop(); trilho.setValue(1); for (const v of pontos.current)
            v.setValue(1); };
    }, [reduzir]);
    return { trilho, ponto: (i) => pontos.current[i] ?? trilho };
}
