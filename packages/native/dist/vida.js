import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Animated, Easing, Platform, Vibration, View } from "react-native";
import { estadoAcessivel } from "./estilos.js";
import { driverNativo, jaNaTela, useReduceMotion } from "./movimento.js";
import { useAureaTokens } from "./theme.js";
export function animarMola(de, para, mola, aoMudar, { v = 0, eps = 0.01, aoFim } = {}) {
    let x = de, vel = v, ult = null, id = 0, vivo = true;
    const passo = (t) => {
        if (!vivo)
            return;
        if (ult === null)
            ult = t;
        const dt = Math.min(1, (t - ult) / 1000) || 1 / 60;
        ult = t;
        const passos = Math.max(6, Math.ceil(dt / (0.032 / 6)));
        for (let i = 0, h = dt / passos; i < passos; i++) {
            const a = (-mola.stiffness * (x - para) - mola.damping * vel) / mola.mass;
            vel += a * h;
            x += vel * h;
        }
        if (Math.abs(vel) < eps * 8 && Math.abs(x - para) < eps) {
            aoMudar(para, 0);
            aoFim?.();
            return;
        }
        aoMudar(x, vel);
        id = requestAnimationFrame(passo);
    };
    id = requestAnimationFrame(passo);
    return () => { vivo = false; cancelAnimationFrame(id); };
}
export function TextoQueTroca({ children, render, sentido = 1 }) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const anterior = React.useRef(children);
    const [troca, setTroca] = React.useState(null);
    React.useLayoutEffect(() => {
        const de = anterior.current;
        anterior.current = children;
        if (de === children || reduzir !== false)
            return;
        setTroca((x) => ({ de, para: children, n: (x?.n ?? 0) + 1 }));
    }, [children, reduzir]);
    const valores = React.useMemo(() => troca ? [...troca.para].map(() => new Animated.Value(0)) : [], [troca]);
    React.useEffect(() => {
        if (!troca)
            return;
        const velho = [...troca.de];
        let primeira = -1;
        const anims = [...troca.para].flatMap((ch, i) => {
            if (velho[i] === ch) {
                valores[i].setValue(1);
                return [];
            }
            if (primeira < 0)
                primeira = i;
            return [Animated.timing(valores[i], { toValue: 1, duration: t.size.durationSlow, delay: (i - primeira) * 18,
                    easing: Easing.bezier(...t.easing.easeEmphasized), useNativeDriver: driverNativo() })];
        });
        const a = Animated.parallel(anims);
        a.start(({ finished }) => { if (finished)
            setTroca(null); });
        return () => a.stop();
    }, [troca, valores, t.size.durationSlow, t.easing.easeEmphasized]);
    if (!troca)
        return render(children);
    const letras = [...troca.para].map((ch, i) => (_jsx(Animated.View, { style: { opacity: valores[i], transform: [{ translateY: valores[i].interpolate({ inputRange: [0, 1], outputRange: [6 * sentido, 0] }) }] }, children: render(ch, true) }, i)));
    if (Platform.OS !== "web")
        return _jsx(View, { style: { flexDirection: "row" }, children: letras });
    return (_jsxs(View, { style: { flexDirection: "row" }, children: [_jsx(View, { style: { flexDirection: "row" }, "aria-hidden": true, children: letras }), _jsx(View, { style: TEXTO_SO_PARA_LEITURA, children: render(troca.para) })] }));
}
const TEXTO_SO_PARA_LEITURA = { position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0 };
export function useLarguraQueAcompanha(chave, ativo, conteudo) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const natural = React.useRef(null);
    const atual = React.useRef(null);
    const [fixa, setFixa] = React.useState(null);
    const [medindo, setMedindo] = React.useState(false);
    const parar = React.useRef(null);
    const primeira = React.useRef(true);
    React.useEffect(() => () => parar.current?.(), []);
    React.useLayoutEffect(() => {
        if (primeira.current) {
            primeira.current = false;
            return;
        }
        if (!ativo || reduzir !== false || natural.current == null)
            return;
        parar.current?.();
        parar.current = null;
        const de = atual.current ?? natural.current;
        atual.current = de;
        setFixa(de);
        setMedindo(true);
    }, [chave]);
    const aoMedirCopia = (e) => {
        const para = e.nativeEvent.layout.width;
        setMedindo(false);
        const de = atual.current;
        if (de == null || Math.abs(para - de) < 0.5) {
            atual.current = null;
            setFixa(null);
            return;
        }
        parar.current = animarMola(de, para, t.spring.springSmooth, (x) => { atual.current = x; setFixa(x); }, { eps: 0.2, aoFim: () => { atual.current = null; parar.current = null; setFixa(null); } });
    };
    const estilo = fixa != null ? { width: fixa, overflow: "hidden" } : null;
    const aoMedir = (e) => { if (fixa == null)
        natural.current = e.nativeEvent.layout.width; };
    const copia = medindo ? conteudo : null;
    return { estilo, aoMedir, copia, aoMedirCopia };
}
export function useAlturaQueAbre(aberto) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const [p, setP] = React.useState(null);
    const [montado, setMontado] = React.useState(aberto);
    const altura = React.useRef(null);
    const atual = React.useRef(aberto ? 1 : 0);
    const parar = React.useRef(null);
    const esperando = React.useRef(false);
    const primeira = React.useRef(true);
    React.useEffect(() => () => parar.current?.(), []);
    const andar = React.useCallback((para) => {
        parar.current?.();
        const mola = para === 1 ? t.spring.springSmooth : t.spring.springFirm;
        parar.current = animarMola(atual.current, para, mola, (x) => { atual.current = x; setP(x); }, { eps: 0.002, aoFim: () => {
                atual.current = para;
                parar.current = null;
                setP(null);
                if (para === 0)
                    setMontado(false);
            } });
    }, [t.spring.springSmooth, t.spring.springFirm]);
    React.useLayoutEffect(() => {
        if (primeira.current) {
            primeira.current = false;
            return;
        }
        if (reduzir !== false) {
            parar.current?.();
            atual.current = aberto ? 1 : 0;
            setP(null);
            setMontado(aberto);
            return;
        }
        if (aberto) {
            setMontado(true);
            if (altura.current == null || !montado) {
                atual.current = Math.min(atual.current, 1);
                setP(atual.current);
                esperando.current = true;
                return;
            }
            andar(1);
        }
        else
            andar(0);
    }, [aberto]);
    const aoMedir = (e) => {
        if (p != null && !esperando.current)
            return;
        altura.current = e.nativeEvent.layout.height;
        if (esperando.current) {
            esperando.current = false;
            andar(1);
        }
    };
    const f = p == null ? null : Math.max(0, p);
    return {
        montado,
        caixa: f == null || altura.current == null ? (f == null ? null : { height: 0, overflow: "hidden" }) : { height: altura.current * f, overflow: "hidden" },
        conteudo: f == null ? null : { flexShrink: 0, opacity: Math.min(1, f), transform: [{ translateY: -(t.size.space1 + t.size.space05) * (1 - Math.min(1, f)) }] },
        aoMedir,
    };
}
export function useCaixaQueFecha() {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const [p, setP] = React.useState(null);
    const altura = React.useRef(null);
    const vivo = React.useRef(true);
    const parar = React.useRef(null);
    React.useEffect(() => () => { vivo.current = false; parar.current?.(); }, []);
    const aoMedir = (e) => { if (p == null)
        altura.current = e.nativeEvent.layout.height; };
    const fechar = (aoFim) => {
        if (reduzir !== false || altura.current == null) {
            aoFim();
            return;
        }
        if (parar.current)
            return;
        parar.current = animarMola(1, 0, t.spring.springFirm, (x) => setP(Math.max(0, x)), { eps: 0.002, aoFim: () => {
                aoFim();
                requestAnimationFrame(() => requestAnimationFrame(() => { parar.current = null; if (vivo.current)
                    setP(null); }));
            } });
    };
    const estilo = p == null || altura.current == null ? null
        : { height: altura.current * p, opacity: Math.min(1, p), overflow: "hidden" };
    return { estilo, fracao: p, aoMedir, fechar };
}
const VOLTAS = 5, MEIO = 20;
const ehAlgarismo = (c) => c >= "0" && c <= "9";
const valorDoTexto = (t) => { const n = Number((/-/.test(t) ? "-" : "") + t.replace(/\D/g, "")); return Number.isFinite(n) ? n : 0; };
export function NumeroQueRola({ children, linha, render, aoTerminar }) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const anterior = React.useRef(children);
    const terminar = React.useRef(aoTerminar);
    terminar.current = aoTerminar;
    const [rolo, setRolo] = React.useState(null);
    React.useLayoutEffect(() => {
        const de = anterior.current;
        anterior.current = children;
        if (de === children)
            return;
        if (reduzir !== false) {
            terminar.current?.();
            return;
        }
        setRolo({ de, para: children, dir: valorDoTexto(children) >= valorDoTexto(de) ? 1 : -1 });
    }, [children, reduzir]);
    const colunas = React.useMemo(() => {
        if (!rolo)
            return [];
        const de = [...rolo.de].reverse(), para = [...rolo.para].reverse();
        return para.map((ch, i) => {
            const velho = de[i];
            const daCasa = velho !== undefined && ehAlgarismo(velho) ? velho : ch;
            const inicio = MEIO + Number(ehAlgarismo(daCasa) ? daCasa : 0);
            return { ch, chave: i, muda: ehAlgarismo(ch) && daCasa !== ch, inicio, pos: new Animated.Value(inicio) };
        }).reverse();
    }, [rolo]);
    React.useEffect(() => {
        if (!rolo)
            return;
        const mudam = colunas.filter((c) => c.muda);
        if (!mudam.length) {
            setRolo(null);
            terminar.current?.();
            return;
        }
        const anims = mudam.map((c, ordem) => {
            const d = Number(c.ch);
            let alvo = MEIO + d;
            if (rolo.dir > 0) {
                while (alvo <= c.inicio)
                    alvo += 10;
                alvo += 10;
            }
            else {
                while (alvo >= c.inicio)
                    alvo -= 10;
                alvo -= 10;
            }
            return Animated.sequence([Animated.delay(ordem * 55),
                Animated.spring(c.pos, { toValue: alvo, ...t.spring.springRoll, restDisplacementThreshold: 0.002, restSpeedThreshold: 0.02, useNativeDriver: driverNativo() })]);
        });
        const a = Animated.parallel(anims);
        a.start(({ finished }) => { if (finished) {
            setRolo(null);
            terminar.current?.();
        } });
        return () => a.stop();
    }, [rolo, colunas, t.spring.springRoll]);
    if (!rolo)
        return render(children);
    return (_jsx(View, { style: { flexDirection: "row", alignItems: "flex-start" }, accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", children: colunas.map((c) => ehAlgarismo(c.ch)
            ? _jsx(View, { style: { height: linha, overflow: "hidden" }, children: _jsx(Animated.View, { style: { transform: [{ translateY: Animated.multiply(c.pos, -linha) }] }, children: Array.from({ length: VOLTAS * 10 }, (_, i) => _jsx(View, { style: { height: linha, alignItems: "center" }, children: render(String(i % 10)) }, i)) }) }, c.chave)
            : _jsx(View, { children: render(c.ch) }, c.chave)) }));
}
export function useSegurar({ ativo, duracao, aoConfirmar, confirmado }) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const progresso = React.useRef(new Animated.Value(0)).current;
    const balanco = React.useRef(new Animated.Value(0)).current;
    const estado = React.useRef({ p: 0, t0: 0, segurando: false, feito: false });
    const corrida = React.useRef(null);
    const aoConfirmarRef = React.useRef(aoConfirmar);
    aoConfirmarRef.current = aoConfirmar;
    React.useEffect(() => {
        const e = estado.current;
        if (confirmado === false && e.feito) {
            e.feito = false;
            e.p = 0;
            corrida.current?.stop();
            corrida.current = Animated.spring(progresso, { toValue: 0, ...t.spring.springSmooth, useNativeDriver: driverNativo() });
            corrida.current.start();
        }
        if (confirmado === true && !e.feito) {
            e.feito = true;
            e.p = 1;
            progresso.setValue(1);
        }
    }, [confirmado, progresso, t.spring.springSmooth]);
    if (!ativo)
        return null;
    const comecar = () => {
        const e = estado.current;
        if (e.feito || e.segurando)
            return;
        e.segurando = true;
        e.t0 = Date.now();
        corrida.current?.stop();
        corrida.current = Animated.timing(progresso, { toValue: 1, duration: (1 - e.p) * duracao, easing: Easing.linear, useNativeDriver: driverNativo() });
        corrida.current.start(({ finished }) => {
            if (!finished || !e.segurando)
                return;
            e.segurando = false;
            e.feito = true;
            e.p = 1;
            try {
                Vibration.vibrate(30);
            }
            catch { }
            aoConfirmarRef.current?.();
        });
    };
    const soltar = () => {
        const e = estado.current;
        if (!e.segurando)
            return;
        e.segurando = false;
        if (e.feito)
            return;
        corrida.current?.stop();
        const quanto = Math.min(1, e.p + (Date.now() - e.t0) / duracao);
        e.p = 0;
        if (reduzir !== false) {
            progresso.setValue(0);
            return;
        }
        corrida.current = Animated.spring(progresso, { toValue: 0, ...t.spring.springFirm, useNativeDriver: driverNativo() });
        corrida.current.start();
        if (quanto > 0.03)
            Animated.sequence([-5, 5, -3, 2, 0].map((x) => Animated.timing(balanco, { toValue: x, duration: t.size.durationSlow * 1.2 / 5, useNativeDriver: driverNativo() }))).start();
    };
    return { progresso, balanco, onPressIn: comecar, onPressOut: soltar };
}
export function useAlturaQueSegue(chave) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const natural = React.useRef(null);
    const atual = React.useRef(null);
    const esperando = React.useRef(false);
    const [fixa, setFixa] = React.useState(null);
    const parar = React.useRef(null);
    const primeira = React.useRef(true);
    React.useEffect(() => () => parar.current?.(), []);
    React.useLayoutEffect(() => {
        if (primeira.current) {
            primeira.current = false;
            return;
        }
        if (reduzir !== false || natural.current == null)
            return;
        parar.current?.();
        parar.current = null;
        const de = atual.current ?? natural.current;
        atual.current = de;
        esperando.current = true;
        setFixa(de);
    }, [chave]);
    const aoMedir = (e) => {
        const para = e.nativeEvent.layout.height;
        if (!esperando.current) {
            if (fixa == null)
                natural.current = para;
            return;
        }
        esperando.current = false;
        natural.current = para;
        const de = atual.current;
        if (de == null || Math.abs(para - de) < 0.5) {
            atual.current = null;
            setFixa(null);
            return;
        }
        parar.current = animarMola(de, para, t.spring.springSmooth, (x) => { atual.current = x; setFixa(x); }, { eps: 0.2, aoFim: () => { atual.current = null; parar.current = null; setFixa(null); } });
    };
    const estilo = fixa != null
        ? { height: fixa, overflow: "hidden", marginHorizontal: -t.size.space4, paddingHorizontal: t.size.space4 } : null;
    return { estilo, aoMedir };
}
export function useEntradaDeLado(chave, lado) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const v = React.useRef(new Animated.Value(1)).current;
    const [sinal, setSinal] = React.useState(0);
    const primeira = React.useRef(true);
    React.useLayoutEffect(() => {
        if (primeira.current) {
            primeira.current = false;
            return;
        }
        if (reduzir !== false || !lado)
            return;
        setSinal(lado);
        v.setValue(0);
        const a = Animated.spring(v, { toValue: 1, ...t.spring.springSmooth, useNativeDriver: driverNativo() });
        a.start();
        return () => { a.stop(); v.setValue(1); };
    }, [chave]);
    return React.useMemo(() => ({
        opacity: v,
        transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [sinal * t.size.space2, 0] }) }],
    }), [v, sinal, t.size.space2]);
}
export function useEntradaQueAssenta(aberto, mola) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const v = React.useRef(new Animated.Value(1)).current;
    const fisica = mola ?? t.spring.springSmooth;
    React.useLayoutEffect(() => {
        if (!aberto || reduzir !== false) {
            v.setValue(1);
            return;
        }
        v.setValue(0);
        const a = Animated.spring(v, { toValue: 1, ...fisica, useNativeDriver: driverNativo() });
        a.start();
        return () => a.stop();
    }, [aberto, reduzir]);
    return v;
}
export function useJanelaQueNasce(origem, aberto) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const pode = !!origem && reduzir === false;
    const p = React.useRef(new Animated.Value(1)).current;
    const superficie = React.useRef(null);
    const [saindo, setSaindo] = React.useState(false);
    const [pronta, setPronta] = React.useState(true);
    const [delta, setDelta] = React.useState({ x: 0, y: 0, sx: 1, sy: 1 });
    const esperandoMedida = React.useRef(false);
    const [nascendo, setNascendo] = React.useState(false);
    React.useLayoutEffect(() => {
        if (aberto) {
            setNascendo(pode);
            if (pode) {
                esperandoMedida.current = true;
                setPronta(false);
                setSaindo(false);
                p.stopAnimation();
                p.setValue(1);
            }
            return;
        }
        esperandoMedida.current = false;
        if (!nascendo)
            return;
        setNascendo(false);
        setSaindo(true);
        Animated.spring(p, { toValue: 0, ...t.spring.springFirm, useNativeDriver: driverNativo() }).start(() => setSaindo(false));
    }, [aberto]);
    const aoMedir = React.useCallback(() => {
        if (!esperandoMedida.current)
            return;
        esperandoMedida.current = false;
        const o = origem?.current, j = superficie.current;
        if (typeof o?.measureInWindow !== "function" || typeof j?.measureInWindow !== "function") {
            setPronta(true);
            return;
        }
        o.measureInWindow((ox, oy, ow, oh) => j.measureInWindow((jx, jy, jw, jh) => {
            if (!ow || !oh || !jw || !jh) {
                setPronta(true);
                return;
            }
            setDelta({ x: ox + ow / 2 - (jx + jw / 2), y: oy + oh / 2 - (jy + jh / 2), sx: ow / jw, sy: oh / jh });
            p.setValue(0);
            setPronta(true);
            Animated.spring(p, { toValue: 1, ...t.spring.springSmooth, useNativeDriver: driverNativo() }).start();
        }));
    }, [origem, p, t.spring.springSmooth]);
    const ativa = (nascendo && aberto) || saindo;
    const de = (v, ate) => p.interpolate({ inputRange: [0, 1], outputRange: [v, ate] });
    return {
        ativa,
        visivel: aberto || saindo,
        saindo,
        superficie,
        aoMedir,
        estiloDaJanela: ativa ? { opacity: pronta ? 1 : 0, transform: [{ translateX: de(delta.x, 0) }, { translateY: de(delta.y, 0) },
                { scaleX: de(delta.sx, 1) }, { scaleY: de(delta.sy, 1) }] } : null,
        estiloDoConteudo: ativa ? { opacity: p.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 0, 1], extrapolate: "clamp" }) } : null,
        estiloDoVeu: ativa ? { opacity: p.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: "clamp" }) } : null,
    };
}
export function estiloQueAssenta(v, { sobe = 0, lado = 0, escala = 1 }) {
    const transform = [];
    if (sobe)
        transform.push({ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [sobe, 0] }) });
    if (lado)
        transform.push({ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [lado, 0] }) });
    if (escala !== 1)
        transform.push({ scale: v.interpolate({ inputRange: [0, 1], outputRange: [escala, 1] }) });
    return { opacity: v.interpolate({ inputRange: [0, 0.35], outputRange: [0, 1], extrapolate: "clamp" }), transform };
}
export function estiloDaCascata(v, i, sobe) {
    const d = Math.min(i, 6) * 0.05;
    const r = { inputRange: [d, d + 0.5], extrapolate: "clamp" };
    return {
        opacity: v.interpolate({ ...r, outputRange: [0, 1] }),
        transform: [{ translateY: v.interpolate({ ...r, outputRange: [-sobe, 0] }) }],
    };
}
export function comResistencia(d, limite) {
    if (d <= 0 || limite <= 0)
        return 0;
    return limite * (1 - 1 / (d * 0.55 / limite + 1));
}
export function useSobeQuandoMuda(chave) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const v = React.useRef(new Animated.Value(1)).current;
    const primeira = React.useRef(true);
    React.useLayoutEffect(() => {
        if (primeira.current) {
            primeira.current = false;
            return;
        }
        if (reduzir !== false)
            return;
        v.setValue(0);
        const a = Animated.spring(v, { toValue: 1, ...t.spring.springSmooth, useNativeDriver: driverNativo() });
        a.start();
        return () => { a.stop(); v.setValue(1); };
    }, [chave]);
    return React.useMemo(() => estiloQueAssenta(v, { sobe: t.size.space2 }), [v, t.size.space2]);
}
export function TextoBrilhando({ render }) {
    const reduzir = useReduceMotion();
    const [w, setW] = React.useState(0);
    const pos = React.useRef(new Animated.Value(0)).current;
    React.useEffect(() => {
        if (reduzir !== false || !w)
            return;
        pos.setValue(0);
        const laco = Animated.loop(Animated.sequence([
            Animated.timing(pos, { toValue: 1, duration: 1650, easing: Easing.linear, useNativeDriver: driverNativo() }),
            Animated.delay(550)
        ]));
        laco.start();
        return () => laco.stop();
    }, [reduzir, w, pos]);
    if (reduzir !== false)
        return render("parado");
    const banda = Math.max(40, w * 0.35);
    const x = pos.interpolate({ inputRange: [0, 1], outputRange: [-banda, w] });
    const janela = (largura, opacidade) => {
        const onde = Animated.add(x, (banda - largura) / 2);
        return (_jsx(Animated.View, { pointerEvents: "none", accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", style: { position: "absolute", top: 0, bottom: 0, left: 0, width: largura, overflow: "hidden", opacity: opacidade, transform: [{ translateX: onde }] }, children: _jsx(Animated.View, { style: { width: w, transform: [{ translateX: Animated.multiply(onde, -1) }] }, children: render("faixa") }) }, largura));
    };
    return (_jsxs(View, { ...estadoAcessivel({ busy: true }), children: [_jsx(View, { onLayout: (e) => setW(e.nativeEvent.layout.width), children: render("base") }), w ? [janela(banda, 0.5), janela(banda * 0.6, 0.7), janela(banda * 0.3, 1)] : null] }));
}
export function useMarcaQueEntra(ligado, { nativo = true } = {}) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const v = React.useRef(new Animated.Value(1)).current;
    const antes = React.useRef(ligado);
    React.useLayoutEffect(() => {
        const era = antes.current;
        antes.current = ligado;
        if (!ligado || era || reduzir !== false)
            return;
        v.setValue(0);
        const a = Animated.spring(v, { toValue: 1, ...t.spring.springFirm, useNativeDriver: driverNativo(nativo) });
        a.start();
        return () => { a.stop(); v.setValue(1); };
    }, [ligado]);
    return v;
}
export function useEntradaNova(nova) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const v = React.useRef(new Animated.Value(nova ? 0 : 1)).current;
    const feito = React.useRef(!nova);
    React.useLayoutEffect(() => {
        if (feito.current || reduzir === null)
            return;
        feito.current = true;
        if (reduzir) {
            v.setValue(1);
            return;
        }
        const a = Animated.spring(v, { toValue: 1, ...t.spring.springFirm, useNativeDriver: driverNativo() });
        a.start();
        return () => { a.stop(); v.setValue(1); };
    }, [reduzir]);
    return v;
}
export function useValorQueChega(valor, ordem) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const v = React.useRef(new Animated.Value(1)).current;
    const antes = React.useRef(valor);
    const [sentido, setSentido] = React.useState(1);
    React.useLayoutEffect(() => {
        const de = antes.current;
        antes.current = valor;
        if (de === valor || valor == null || reduzir !== false)
            return;
        const i0 = de == null ? -1 : ordem.indexOf(de), i1 = ordem.indexOf(valor);
        setSentido(i1 >= i0 ? 1 : -1);
        v.setValue(0);
        const a = Animated.spring(v, { toValue: 1, ...t.spring.springSmooth, useNativeDriver: driverNativo() });
        a.start();
        return () => { a.stop(); v.setValue(1); };
    }, [valor]);
    return React.useMemo(() => ({
        opacity: v.interpolate({ inputRange: [0, 0.35], outputRange: [0, 1], extrapolate: "clamp" }),
        transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [sentido * t.size.space2, 0] }) }],
    }), [v, sentido, t.size.space2]);
}
export function useIconeQueTroca(nome) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const caixa = React.useRef(null);
    const antes = React.useRef(nome);
    const entra = React.useRef(new Animated.Value(1)).current;
    const sai = React.useRef(new Animated.Value(1)).current;
    const [fantasma, setFantasma] = React.useState(null);
    const [desenha, setDesenha] = React.useState(false);
    const ehSeta = (n) => typeof n === "string" && /^(arrow|caret)-right\b/.test(n);
    const ehVisto = (n) => typeof n === "string" && /^check\b/.test(n);
    React.useLayoutEffect(() => {
        const de = antes.current;
        antes.current = nome;
        if (de === nome || reduzir !== false)
            return;
        const anims = [];
        if (de != null && caixa.current) {
            setFantasma((f) => ({ nome: de, caixa: caixa.current, seta: ehSeta(de), n: (f?.n ?? 0) + 1 }));
            sai.setValue(1);
            anims.push(Animated.timing(sai, { toValue: 0, duration: t.size.durationFast, easing: Easing.bezier(...t.easing.easeStandard),
                useNativeDriver: driverNativo() }));
        }
        const visto = nome != null && ehVisto(nome);
        setDesenha(visto);
        if (nome != null) {
            entra.setValue(0);
            anims.push(visto
                ? Animated.timing(entra, { toValue: 1, duration: t.size.durationSlow * 1.4, delay: t.size.durationFast,
                    easing: Easing.bezier(...t.easing.easeEmphasized), useNativeDriver: driverNativo(false) })
                : Animated.timing(entra, { toValue: 1, duration: t.size.durationBase, easing: Easing.bezier(...t.easing.easeEmphasized),
                    useNativeDriver: driverNativo() }));
        }
        if (!anims.length)
            return;
        const a = Animated.parallel(anims);
        a.start(() => { setFantasma(null); setDesenha(false); });
        return () => { a.stop(); entra.setValue(1); sai.setValue(0); };
    }, [nome]);
    const aoMedir = (e) => { caixa.current = e.nativeEvent.layout; };
    const passo = t.size.space3 + t.size.space05;
    const estiloDeQuemEntra = desenha ? null : {
        opacity: entra, transform: [{ scale: entra.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }]
    };
    const estiloDoFantasma = fantasma ? {
        position: "absolute", left: fantasma.caixa.x, top: fantasma.caixa.y, width: fantasma.caixa.width, height: fantasma.caixa.height,
        opacity: sai,
        transform: fantasma.seta
            ? [{ translateX: sai.interpolate({ inputRange: [0, 1], outputRange: [passo, 0] }) }]
            : [{ scale: sai.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }],
    } : null;
    return { aoMedir, estiloDeQuemEntra, recorte: desenha ? entra : null, fantasma, estiloDoFantasma };
}
function canais(c) {
    if (c === "transparent")
        return [0, 0, 0, 0];
    const m = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(c);
    if (!m)
        return null;
    const n = (k) => parseInt(m[1].slice(k, k + 2), 16);
    return [n(0), n(2), n(4), m[2] ? parseInt(m[2], 16) / 255 : 1];
}
export function useCorQueMuda(cor) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const antes = React.useRef(cor);
    const [agora, setAgora] = React.useState(null);
    React.useLayoutEffect(() => {
        const de = antes.current;
        antes.current = cor;
        const a = canais(de), b = canais(cor);
        if (de === cor || reduzir !== false || !a || !b) {
            setAgora(null);
            return;
        }
        const mistura = (x) => {
            const k = Math.max(0, Math.min(1, x)), c = a.map((v, i) => v + (b[i] - v) * k);
            return `rgba(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])}, ${Math.round(c[3] * 1000) / 1000})`;
        };
        setAgora(mistura(0));
        return animarMola(0, 1, t.spring.springSmooth, (x) => setAgora(mistura(x)), { eps: 0.002, aoFim: () => setAgora(null) });
    }, [cor]);
    return agora ?? cor;
}
export function useCaixaQueAbre() {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const nasce = React.useRef(null);
    if (nasce.current === null)
        nasce.current = jaNaTela();
    const [fase, setFase] = React.useState(nasce.current ? "medindo" : null);
    const [p, setP] = React.useState(0);
    const altura = React.useRef(null);
    const parar = React.useRef(null);
    React.useEffect(() => () => parar.current?.(), []);
    const agora = React.useRef({ fase, reduzir });
    agora.current = { fase, reduzir };
    const comecar = () => {
        const { fase, reduzir } = agora.current;
        if (fase !== "medindo" || reduzir === null || altura.current == null || parar.current)
            return;
        if (reduzir) {
            setFase(null);
            return;
        }
        setFase("abrindo");
        setP(0);
        parar.current = animarMola(0, 1, t.spring.springSmooth, (x) => setP(Math.max(0, x)), { eps: 0.002, aoFim: () => {
                parar.current = null;
                setFase(null);
            } });
    };
    React.useEffect(comecar, [reduzir]);
    const aoMedir = (e) => {
        if (agora.current.fase !== "medindo")
            return;
        altura.current = e.nativeEvent.layout.height;
        comecar();
    };
    const estilo = fase === "medindo"
        ? { position: "absolute", left: 0, right: 0, opacity: 0, pointerEvents: "none" }
        : fase === "abrindo" && altura.current != null
            ? { height: altura.current * p, opacity: Math.min(1, p), overflow: "hidden" }
            : null;
    return { estilo, fracao: fase === "abrindo" ? p : null, aoMedir };
}
export function escolherParada(posicao, velocidade, paradas, fechada, projecao) {
    const alvo = posicao + velocidade * projecao;
    let melhor = fechada, dist = Math.abs(alvo - fechada);
    for (const p of paradas) {
        const d = Math.abs(alvo - p);
        if (d < dist) {
            dist = d;
            melhor = p;
        }
    }
    return melhor;
}
export const alturaDaParada = (v, tela) => (v <= 1 ? Math.max(0, v) * tela : v);
export function useMarcaQueSai(ligado) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const v = React.useRef(new Animated.Value(0)).current;
    const antes = React.useRef(ligado);
    const [saindo, setSaindo] = React.useState(false);
    React.useLayoutEffect(() => {
        const era = antes.current;
        antes.current = ligado;
        if (ligado) {
            setSaindo(false);
            return;
        }
        if (!era || reduzir !== false)
            return;
        setSaindo(true);
        v.setValue(1);
        const a = Animated.timing(v, { toValue: 0, duration: t.size.durationFast, easing: Easing.bezier(...t.easing.easeStandard), useNativeDriver: driverNativo() });
        a.start(({ finished }) => { if (finished)
            setSaindo(false); });
        return () => a.stop();
    }, [ligado]);
    return { saindo, v };
}
export function useLugarQueDesliza(depois) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const desloc = React.useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
    const ultima = React.useRef(null);
    const aoMedir = (e) => mover(e.nativeEvent.layout);
    const mover = ({ x, y, width, height }) => {
        depois?.({ x, y, width, height });
        const u = ultima.current;
        ultima.current = { x, y };
        if (!u || reduzir !== false || (Math.abs(u.x - x) < 0.5 && Math.abs(u.y - y) < 0.5))
            return;
        desloc.stopAnimation();
        desloc.setValue({ x: u.x - x, y: u.y - y });
        Animated.spring(desloc, { toValue: { x: 0, y: 0 }, ...t.spring.springFirm, useNativeDriver: driverNativo() }).start();
    };
    return { transform: [{ translateX: desloc.x }, { translateY: desloc.y }], aoMedir, mover };
}
export function useSobeQuandoEscolhido(escolhido) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const v = React.useRef(new Animated.Value(escolhido ? 1 : 0)).current;
    const primeira = React.useRef(true);
    React.useLayoutEffect(() => {
        if (primeira.current) {
            primeira.current = false;
            return;
        }
        if (reduzir !== false) {
            v.setValue(escolhido ? 1 : 0);
            return;
        }
        const a = escolhido
            ? Animated.spring(v, { toValue: 1, ...t.spring.springFirm, useNativeDriver: driverNativo() })
            : Animated.timing(v, { toValue: 0, duration: t.size.durationFast, easing: Easing.bezier(...t.easing.easeStandard), useNativeDriver: driverNativo() });
        a.start();
        return () => a.stop();
    }, [escolhido]);
    return v;
}
export function useForcaQueVolta(vez, lado) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const v = React.useRef(new Animated.Value(0)).current;
    const primeira = React.useRef(true);
    React.useEffect(() => {
        if (primeira.current) {
            primeira.current = false;
            return;
        }
        if (reduzir !== false || !lado)
            return;
        v.setValue(0);
        const a = Animated.spring(v, { toValue: 0, velocity: lado * 240, ...t.spring.springElastic, useNativeDriver: driverNativo() });
        a.start();
        return () => a.stop();
    }, [vez]);
    return v;
}
