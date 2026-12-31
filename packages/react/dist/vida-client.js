"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useLayoutEffect, useRef, useState } from "react";
import { reduzMovimento } from "./pure.js";
import { MOLAS } from "./molas.js";
const emMs = (v) => { const m = /^(-?[\d.]+)(ms|s)$/.exec(v.trim()); return m ? parseFloat(m[1]) * (m[2] === "s" ? 1000 : 1) : NaN; };
export function molaDoToken(el, nome) {
    const v = getComputedStyle(el).getPropertyValue(`--spring-${nome}`).trim();
    const m = /^(\S+)\s+(.+)$/.exec(v);
    const duration = m ? emMs(m[1]) : NaN;
    return m && Number.isFinite(duration) && duration > 0 ? { duration, easing: m[2] } : null;
}
export function tempoDaFolha(el, duracao, curva) {
    const cs = getComputedStyle(el);
    const d = emMs(cs.getPropertyValue(`--duration-${duracao}`)), easing = cs.getPropertyValue(`--ease-${curva}`).trim();
    return Number.isFinite(d) && d > 0 && easing ? { duration: d, easing } : null;
}
export const podeAnimar = (el) => !!el && typeof el.animate === "function" && !reduzMovimento() && !!molaDoToken(el, "smooth");
const fatiar = (ms) => {
    const dt = Math.min(1, ms / 1000) || 1 / 60, n = Math.max(6, Math.ceil(dt / (0.032 / 6)));
    return [n, dt / n];
};
export function animarMola(de, para, nome, aoMudar, { v = 0, eps = 0.01, aoFim } = {}) {
    if (reduzMovimento() || typeof requestAnimationFrame !== "function") {
        aoMudar(para, 0);
        aoFim?.();
        return () => { };
    }
    const { stiffness: k, damping: c, mass: m } = MOLAS[nome];
    let x = de, vel = v, ult = null, id = 0, vivo = true;
    const passo = (t) => {
        if (!vivo)
            return;
        if (ult === null)
            ult = t;
        const [n, h] = fatiar(t - ult);
        ult = t;
        for (let i = 0; i < n; i++) {
            const a = (-k * (x - para) - c * vel) / m;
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
let pessoaMexeu = false;
if (typeof document !== "undefined") {
    const marcar = () => { pessoaMexeu = true; document.removeEventListener("pointerdown", marcar, true); document.removeEventListener("keydown", marcar, true); };
    document.addEventListener("pointerdown", marcar, true);
    document.addEventListener("keydown", marcar, true);
}
export const jaMexeu = () => pessoaMexeu;
function vaoDoPai(el) {
    const pai = el.parentElement;
    if (!pai)
        return null;
    const cs = getComputedStyle(pai);
    if (!/flex|grid/.test(cs.display) || (cs.display.includes("flex") && !cs.flexDirection.startsWith("column")))
        return null;
    const vao = parseFloat(cs.rowGap) || 0;
    if (!vao)
        return null;
    return { lado: el.previousElementSibling ? "marginBlockStart" : "marginBlockEnd", vao };
}
function pintarAltura(el, m, p) {
    const f = Math.max(0, p);
    el.style.boxSizing = "content-box";
    el.style.height = `${m.h * f}px`;
    el.style.paddingBlockStart = `${m.pt * f}px`;
    el.style.paddingBlockEnd = `${m.pb * f}px`;
    el.style.opacity = String(Math.min(1, f));
    if (m.vao)
        el.style[m.vao.lado] = `${-m.vao.vao * (1 - Math.min(1, f))}px`;
}
const limparAltura = (el) => {
    for (const p of ["box-sizing", "height", "padding-block-start", "padding-block-end", "opacity", "overflow", "margin-block-start", "margin-block-end"])
        el.style.removeProperty(p);
    if (!el.getAttribute("style"))
        el.removeAttribute("style");
};
const medidas = (el) => {
    const cs = getComputedStyle(el);
    return { h: el.offsetHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - parseFloat(cs.borderTopWidth) - parseFloat(cs.borderBottomWidth), pt: parseFloat(cs.paddingTop), pb: parseFloat(cs.paddingBottom), vao: vaoDoPai(el) };
};
export function abrirAltura(el) {
    if (!el || !podeAnimar(el))
        return () => { };
    const m = medidas(el);
    el.style.overflow = "hidden";
    pintarAltura(el, m, 0);
    const parar = animarMola(0, 1, "smooth", (p) => pintarAltura(el, m, p), { eps: 0.002, aoFim: () => limparAltura(el) });
    return () => { parar(); limparAltura(el); };
}
export function fecharAltura(el, aoFim) {
    if (!el || !podeAnimar(el)) {
        aoFim();
        return;
    }
    if (el.hasAttribute("data-closing"))
        return;
    const m = medidas(el);
    el.setAttribute("data-closing", "");
    el.style.overflow = "hidden";
    animarMola(1, 0, "firm", (p) => pintarAltura(el, m, p), { eps: 0.002, aoFim: () => {
            aoFim();
            requestAnimationFrame(() => requestAnimationFrame(() => { el.removeAttribute("data-closing"); if (el.isConnected)
                limparAltura(el); }));
        } });
}
export function useLarguraComMola(ref, chave, ativo = true) {
    const antes = useRef(null);
    const ultimaChave = useRef(chave);
    const parar = useRef(null);
    const emCurso = useRef(null);
    if (chave !== ultimaChave.current) {
        ultimaChave.current = chave;
        const el = ref.current;
        antes.current = emCurso.current ?? (el ? el.offsetWidth : null);
    }
    useLayoutEffect(() => () => parar.current?.(), []);
    useLayoutEffect(() => {
        const el = ref.current;
        if (!el)
            return;
        const w0 = antes.current;
        antes.current = null;
        if (w0 == null)
            return;
        parar.current?.();
        parar.current = null;
        emCurso.current = null;
        el.style.removeProperty("width");
        el.style.removeProperty("overflow");
        const w1 = el.offsetWidth;
        if (!ativo || w0 == null || Math.abs(w1 - w0) < 0.5 || !podeAnimar(el))
            return;
        el.style.width = `${w0}px`;
        el.style.overflow = "hidden";
        parar.current = animarMola(w0, w1, "smooth", (x) => { emCurso.current = x; el.style.width = `${x}px`; }, { eps: 0.2, aoFim: () => {
                emCurso.current = null;
                parar.current = null;
                el.style.removeProperty("width");
                el.style.removeProperty("overflow");
            } });
    }, [chave]);
}
export function TextoQueTroca({ children, sentido = 1 }) {
    const ref = useRef(null);
    const anterior = useRef(children);
    const [trocando, setTrocando] = useState(null);
    useLayoutEffect(() => {
        const de = anterior.current;
        anterior.current = children;
        if (de === children)
            return;
        const el = ref.current;
        if (!podeAnimar(el))
            return;
        setTrocando({ de, para: children });
    }, [children]);
    useLayoutEffect(() => {
        const el = ref.current;
        if (!trocando || !el)
            return;
        const tempo = tempoDaFolha(el, "slow", "emphasized");
        if (!tempo) {
            setTrocando(null);
            return;
        }
        const letras = [...el.querySelectorAll("[data-letra]")];
        const velho = [...trocando.de];
        let primeira = -1, animacoes = [];
        letras.forEach((l, i) => {
            if (velho[i] === l.textContent)
                return;
            if (primeira < 0)
                primeira = i;
            animacoes.push(l.animate([{ opacity: 0, transform: `translateY(${.4 * sentido}em)`, filter: "blur(5px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { ...tempo, delay: (i - primeira) * 18, fill: "backwards" }));
        });
        if (!animacoes.length) {
            setTrocando(null);
            return;
        }
        let vivo = true;
        Promise.all(animacoes.map(a => a.finished)).then(() => { if (vivo)
            setTrocando(null); }, () => { });
        return () => { vivo = false; animacoes.forEach(a => a.cancel()); };
    }, [trocando]);
    if (!trocando)
        return _jsx("span", { ref: ref, children: children });
    return _jsx("span", { ref: ref, children: [...trocando.para].map((ch, i) => _jsx("span", { "data-letra": "", className: "text-swap-letter", children: ch }, i)) });
}
const VOLTAS = 5, MEIO = 20;
const ehAlgarismo = (c) => c >= "0" && c <= "9";
function valorDoTexto(t) { const n = Number((/-/.test(t) ? "-" : "") + t.replace(/\D/g, "")); return Number.isFinite(n) ? n : 0; }
export function NumeroQueRola({ children, className, as: Tag = "span", aoTerminar }) {
    const ref = useRef(null);
    const anterior = useRef(children);
    const terminar = useRef(aoTerminar);
    terminar.current = aoTerminar;
    const [rolando, setRolando] = useState(null);
    useLayoutEffect(() => {
        const de = anterior.current;
        anterior.current = children;
        if (de === children)
            return;
        if (!podeAnimar(ref.current)) {
            terminar.current?.();
            return;
        }
        setRolando({ de, para: children, dir: valorDoTexto(children) >= valorDoTexto(de) ? 1 : -1 });
    }, [children]);
    useLayoutEffect(() => {
        const el = ref.current;
        if (!rolando || !el)
            return;
        const paradas = [];
        let pendentes = 0, vivo = true;
        const fim = () => { if (--pendentes <= 0 && vivo) {
            setRolando(null);
            terminar.current?.();
        } };
        const rolos = [...el.querySelectorAll("[data-rolo]")];
        const mudam = rolos.filter(r => r.dataset.de !== r.dataset.para);
        mudam.forEach((r, ordem) => {
            const fita = r.firstElementChild;
            const de = MEIO + Number(r.dataset.de ?? 0), d = Number(r.dataset.para);
            let alvo = MEIO + d;
            if (rolando.dir > 0) {
                while (alvo <= de)
                    alvo += 10;
                alvo += 10;
            }
            else {
                while (alvo >= de)
                    alvo -= 10;
                alvo -= 10;
            }
            const pos = (p) => { fita.style.transform = `translateY(${-p}lh)`; };
            pos(de);
            pendentes++;
            const t = setTimeout(() => { paradas.push(animarMola(de, alvo, "roll", pos, { eps: 0.002, aoFim: () => { pos(MEIO + d); fim(); } })); }, ordem * 55);
            paradas.push(() => clearTimeout(t));
        });
        const tempo = tempoDaFolha(el, "slow", "emphasized");
        el.querySelectorAll("[data-nasce]").forEach(c => {
            if (!tempo)
                return;
            const w = c.getBoundingClientRect().width;
            pendentes++;
            const a = c.animate([{ width: "0px", opacity: 0 }, { width: `${w}px`, opacity: 1 }], tempo);
            a.finished.then(fim, fim);
            paradas.push(() => a.cancel());
        });
        if (pendentes === 0) {
            setRolando(null);
            terminar.current?.();
        }
        return () => { vivo = false; paradas.forEach(p => p()); };
    }, [rolando]);
    if (!rolando)
        return _jsx(Tag, { ref: ref, className: className, children: children });
    const cls = cx2("roll-number", className);
    const de = [...rolando.de].reverse(), para = [...rolando.para].reverse();
    const colunas = para.map((ch, i) => ({ chave: i, ch, velho: de[i] }));
    return _jsxs(Tag, { ref: ref, className: cls, children: [_jsx("span", { className: "sr-only", children: rolando.para }), _jsx("span", { "aria-hidden": "true", className: "roll-number-track", children: colunas.slice().reverse().map(({ chave, ch, velho }) => {
                    const nasce = velho === undefined;
                    if (!ehAlgarismo(ch))
                        return _jsx("span", { className: "roll-number-sep", "data-nasce": nasce || undefined, children: ch }, chave);
                    const daCasa = velho !== undefined && ehAlgarismo(velho) ? velho : ch;
                    return _jsx("span", { className: "roll-number-reel", "data-rolo": "", "data-de": daCasa, "data-para": ch, "data-nasce": nasce || undefined, children: _jsx("span", { className: "roll-number-strip", style: { transform: `translateY(${-(MEIO + Number(daCasa))}lh)` }, children: Array.from({ length: VOLTAS * 10 }, (_, i) => _jsx("span", { children: i % 10 }, i)) }) }, chave);
                }) })] });
}
const cx2 = (...c) => c.filter(Boolean).join(" ");
export function useIconesQueTrocam(ref, chave) {
    const antes = useRef([]);
    useLayoutEffect(() => {
        const el = ref.current;
        if (!el)
            return;
        const caixa = el.getBoundingClientRect();
        const escala = caixa.width / (el.offsetWidth || 1) || 1;
        const icones = [...el.querySelectorAll(":scope > .icon, :scope > .spinner")];
        const agora = icones.map(i => {
            const r = i.getBoundingClientRect(), html = i.outerHTML;
            return { el: i, assinatura: html, html, x: (r.left - caixa.left) / escala, y: (r.top - caixa.top) / escala, w: r.width / escala, h: r.height / escala,
                seta: /arrow-right|caret-right/.test(html) };
        });
        const velhos = antes.current;
        antes.current = agora.map(({ el: _e, ...r }) => r);
        if (!velhos.length && !agora.length)
            return;
        if (!podeAnimar(el))
            return;
        const entra = tempoDaFolha(el, "base", "emphasized"), sai = tempoDaFolha(el, "fast", "standard"), desenha = tempoDaFolha(el, "slow", "emphasized");
        if (!entra || !sai || !desenha)
            return;
        const ficam = new Set(agora.map(a => a.assinatura));
        for (const v of velhos) {
            if (ficam.has(v.assinatura))
                continue;
            const f = document.createElement("span");
            f.className = "btn-leaving-icon";
            f.setAttribute("aria-hidden", "true");
            f.innerHTML = v.html;
            Object.assign(f.style, { left: `${v.x}px`, top: `${v.y}px`, width: `${v.w}px`, height: `${v.h}px` });
            el.append(f);
            const quadros = v.seta ? [{ transform: "translateX(0)", opacity: 1 }, { transform: "translateX(14px)", opacity: 0 }]
                : [{ transform: "scale(1)", opacity: 1 }, { transform: "scale(.4)", opacity: 0 }];
            f.animate(quadros, { ...sai, fill: "forwards" }).finished.then(() => f.remove(), () => f.remove());
        }
        const eram = new Set(velhos.map(v => v.assinatura));
        for (const a of agora) {
            if (eram.has(a.assinatura))
                continue;
            if (/#check\b|"check"|icon-check/.test(a.html))
                a.el.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { ...desenha, duration: desenha.duration * 1.4, delay: sai.duration, fill: "backwards" });
            else
                a.el.animate([{ opacity: 0, transform: "scale(.5)" }, { opacity: 1, transform: "scale(1)" }], { ...entra, fill: "backwards" });
        }
    }, [chave]);
}
export function useSegurar(ref, { ativo, duracao, aoConfirmar, confirmado, aoMudarSegurando }) {
    const estado = useRef({ p: 0, t0: null, raf: 0, segurando: false, feito: false, parar: null });
    const pintar = (p) => { estado.current.p = p; ref.current?.style.setProperty("--hold", String(p)); };
    const aoConfirmarRef = useRef(aoConfirmar);
    aoConfirmarRef.current = aoConfirmar;
    const aoMudarRef = useRef(aoMudarSegurando);
    aoMudarRef.current = aoMudarSegurando;
    useLayoutEffect(() => {
        const s = estado.current;
        if (confirmado === false && s.feito) {
            s.feito = false;
            s.parar?.();
            s.parar = animarMola(s.p, 0, "smooth", x => pintar(Math.max(0, x)), { eps: 0.002 });
        }
        if (confirmado === true && !s.feito) {
            s.feito = true;
            pintar(1);
        }
    }, [confirmado]);
    useLayoutEffect(() => () => { cancelAnimationFrame(estado.current.raf); estado.current.parar?.(); }, []);
    useLayoutEffect(() => {
        const s = estado.current;
        if (ativo || !s.segurando)
            return;
        s.segurando = false;
        cancelAnimationFrame(s.raf);
        aoMudarRef.current?.(false);
        pintar(0);
    }, [ativo]);
    if (!ativo)
        return null;
    const tique = (t) => {
        const s = estado.current;
        if (!s.segurando)
            return;
        if (s.t0 === null)
            s.t0 = t - s.p * duracao;
        const v = Math.min(1, (t - s.t0) / duracao);
        pintar(v);
        if (v >= 1) {
            concluir();
            return;
        }
        s.raf = requestAnimationFrame(tique);
    };
    const comecar = () => {
        const s = estado.current;
        if (s.feito || s.segurando)
            return;
        s.segurando = true;
        s.parar?.();
        s.t0 = null;
        aoMudarRef.current?.(true);
        if (reduzMovimento()) {
            s.t0 = performance.now() - s.p * duracao;
        }
        s.raf = requestAnimationFrame(tique);
    };
    const soltar = () => {
        const s = estado.current;
        if (!s.segurando)
            return;
        s.segurando = false;
        cancelAnimationFrame(s.raf);
        aoMudarRef.current?.(false);
        if (s.feito)
            return;
        const el = ref.current;
        if (!podeAnimar(el)) {
            pintar(0);
            return;
        }
        s.parar = animarMola(s.p, 0, "firm", x => pintar(Math.max(0, x)), { eps: 0.002 });
        const tempo = tempoDaFolha(el, "slow", "standard");
        if (tempo && s.p > 0.03)
            el.animate([{ translate: "0" }, { translate: "-5px" }, { translate: "5px" }, { translate: "-3px" }, { translate: "2px" }, { translate: "0" }], { ...tempo, duration: tempo.duration * 1.2 });
    };
    const concluir = () => {
        const s = estado.current;
        s.segurando = false;
        s.feito = true;
        pintar(1);
        aoMudarRef.current?.(false);
        try {
            navigator.vibrate?.(30);
        }
        catch { }
        aoConfirmarRef.current?.();
        const el = ref.current;
        const tempo = el && tempoDaFolha(el, "slow", "emphasized");
        if (podeAnimar(el) && tempo)
            el.animate([{ scale: 1 }, { scale: 1.05 }, { scale: 1 }], { ...tempo, duration: tempo.duration * 1.3 });
    };
    return {
        onPointerDown: (e) => { if (e.button !== 0)
            return; e.currentTarget.setPointerCapture?.(e.pointerId); comecar(); },
        onPointerUp: soltar, onPointerCancel: soltar, onLostPointerCapture: soltar, onBlur: soltar,
        onKeyDown: (e) => { if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            if (!e.repeat)
                comecar();
        } },
        onKeyUp: (e) => { if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            soltar();
        } },
        onContextMenu: (e) => e.preventDefault(),
    };
}
export function useSliderElastico(raiz, ativo) {
    useLayoutEffect(() => {
        const el = raiz.current;
        if (!ativo || !el)
            return;
        const trilho = el.querySelector(".slider-track"), alca = el.querySelector(".slider-thumb"), etiqueta = el.querySelector(".slider-tag"), controle = el.querySelector(".slider-control");
        if (!trilho || !alca || !controle)
            return;
        const LIMITE = 56;
        const borracha = (d) => (1 - 1 / ((d * 0.55) / LIMITE + 1)) * LIMITE;
        let arrastando = false, sobra = 0, pararVolta = null, amostras = [];
        let ex = 0, ev = 0, rot = 0, rv = 0, laco = 0, ult = null;
        const centroDaAlca = () => { const a = alca.getBoundingClientRect(), c = controle.getBoundingClientRect(); return a.left + a.width / 2 - c.left; };
        const desenhar = () => {
            const W = trilho.offsetWidth || 1;
            if (sobra !== 0) {
                const sx = (W + Math.abs(sobra)) / W, sy = 1 - Math.min(0.4, (Math.abs(sobra) / LIMITE) * 0.4);
                trilho.style.transformOrigin = sobra < 0 ? "right center" : "left center";
                trilho.style.scale = `${sx} ${sy}`;
                alca.style.scale = `${1 / sx} ${1 / sy}`;
            }
            else {
                trilho.style.removeProperty("scale");
                alca.style.removeProperty("scale");
            }
            if (etiqueta) {
                etiqueta.style.translate = `${ex}px 0`;
                etiqueta.style.rotate = `${rot}deg`;
            }
        };
        const firme = MOLAS.firm, elastica = MOLAS.elastic;
        const passo = (t) => {
            if (ult === null)
                ult = t;
            const [n, h] = fatiar(t - ult);
            ult = t;
            const alvo = centroDaAlca();
            if (reduzMovimento()) {
                ex = alvo;
                ev = 0;
                rot = 0;
                rv = 0;
            }
            else
                for (let i = 0; i < n; i++) {
                    const f = -firme.stiffness * (ex - alvo) - firme.damping * ev;
                    ev += f * h;
                    ex += ev * h;
                    const alvoRot = Math.max(-24, Math.min(24, -ev * 0.035));
                    const fr = -elastica.stiffness * (rot - alvoRot) - elastica.damping * rv;
                    rv += fr * h;
                    rot += rv * h;
                }
            desenhar();
            if (!arrastando && Math.abs(ev) < 0.5 && Math.abs(rv) < 0.5 && Math.abs(rot) < 0.05 && Math.abs(ex - alvo) < 0.1) {
                laco = 0;
                ult = null;
                return;
            }
            laco = requestAnimationFrame(passo);
        };
        const acordar = () => { if (!laco) {
            ult = null;
            laco = requestAnimationFrame(passo);
        } };
        ex = centroDaAlca();
        desenhar();
        const mover = (e) => {
            if (!arrastando)
                return;
            const r = trilho.getBoundingClientRect();
            sobra = reduzMovimento() ? 0 : e.clientX < r.left ? -borracha(r.left - e.clientX) : e.clientX > r.right ? borracha(e.clientX - r.right) : 0;
            amostras.push({ x: sobra, t: performance.now() });
            if (amostras.length > 5)
                amostras.shift();
            desenhar();
            acordar();
        };
        const doc = el.ownerDocument;
        const ouvirArrasto = (ligar) => {
            const f = ligar ? doc.addEventListener.bind(doc) : doc.removeEventListener.bind(doc);
            f("pointermove", mover, true);
            f("pointerup", soltar, true);
            f("pointercancel", soltar, true);
        };
        const descer = (e) => { if (e.button !== 0)
            return; arrastando = true; amostras = []; pararVolta?.(); el.setAttribute("data-elastic-dragging", ""); ouvirArrasto(true); acordar(); mover(e); };
        const soltar = () => {
            if (!arrastando)
                return;
            arrastando = false;
            el.removeAttribute("data-elastic-dragging");
            ouvirArrasto(false);
            const a = amostras[0], b = amostras[amostras.length - 1];
            const vel = a && b && b.t > a.t ? ((b.x - a.x) / (b.t - a.t)) * 1000 : 0;
            amostras = [];
            if (sobra !== 0) {
                pararVolta?.();
                pararVolta = animarMola(sobra, 0, "elastic", (o) => { sobra = o; desenhar(); acordar(); }, { v: vel * 0.25, eps: 0.05 });
            }
            acordar();
        };
        const tecla = (e) => {
            if (e.key !== "Home" && e.key !== "End")
                return;
            const input = alca.querySelector("input");
            const v = Number(input?.value), min = Number(input?.min), max = Number(input?.max);
            const lado = e.key === "Home" && v <= min ? -1 : e.key === "End" && v >= max ? 1 : 0;
            if (!lado || reduzMovimento())
                return;
            pararVolta?.();
            pararVolta = animarMola(lado * 22, 0, "elastic", (o) => { sobra = o; desenhar(); acordar(); }, { v: lado * 300, eps: 0.05 });
        };
        const mudou = () => acordar();
        controle.addEventListener("pointerdown", descer);
        el.addEventListener("lostpointercapture", soltar, true);
        el.addEventListener("keydown", tecla, true);
        el.addEventListener("input", mudou, true);
        el.addEventListener("keyup", mudou, true);
        const vigia = new MutationObserver(mudou);
        vigia.observe(alca, { attributes: true, attributeFilter: ["style"] });
        return () => {
            controle.removeEventListener("pointerdown", descer);
            ouvirArrasto(false);
            el.removeEventListener("lostpointercapture", soltar, true);
            el.removeEventListener("keydown", tecla, true);
            el.removeEventListener("input", mudou, true);
            el.removeEventListener("keyup", mudou, true);
            vigia.disconnect();
            cancelAnimationFrame(laco);
            pararVolta?.();
        };
    }, [ativo]);
}
export function useAlturaComMola(ref, chave, ativo = true, alvo) {
    const antes = useRef(null);
    const ultimaChave = useRef(chave);
    const parar = useRef(null);
    const emCurso = useRef(null);
    if (chave !== ultimaChave.current) {
        ultimaChave.current = chave;
        const el = ref.current;
        antes.current = emCurso.current ?? (el ? el.getBoundingClientRect().height : null);
    }
    useLayoutEffect(() => () => parar.current?.(), []);
    useLayoutEffect(() => {
        const el = ref.current;
        if (!el)
            return;
        const h0 = antes.current;
        antes.current = null;
        if (h0 == null)
            return;
        parar.current?.();
        parar.current = null;
        emCurso.current = null;
        const limpar = () => { for (const p of ["height", "box-sizing", "clip-path"])
            el.style.removeProperty(p); if (!el.getAttribute("style"))
            el.removeAttribute("style"); };
        limpar();
        const h1 = alvo ? alvo(el) : el.getBoundingClientRect().height;
        if (!ativo || Math.abs(h1 - h0) < 0.5 || !podeAnimar(el))
            return;
        const folga = "calc(var(--space-4) * -1)";
        Object.assign(el.style, { boxSizing: "border-box", height: `${h0}px`, clipPath: `inset(${folga} ${folga} 0 ${folga})` });
        parar.current = animarMola(h0, h1, "smooth", (x) => { emCurso.current = x; el.style.height = `${x}px`; }, { eps: 0.2, aoFim: () => {
                emCurso.current = null;
                parar.current = null;
                limpar();
            } });
    }, [chave]);
}
const passoDoToken = (sinal) => sinal ? `calc(var(--space-2) * ${sinal})` : "0px";
export function entrarDeLado(el, sx, sy) {
    if (!podeAnimar(el))
        return;
    const t = molaDoToken(el, "smooth");
    if (!t)
        return;
    el.animate([{ transform: `translate(${passoDoToken(sx)},${passoDoToken(sy)})`, opacity: 0 }, { transform: "none", opacity: 1 }], t);
}
export function entrarDoBorrao(el, sx) {
    if (!podeAnimar(el))
        return;
    const t = molaDoToken(el, "smooth");
    if (!t)
        return;
    el.animate([{ transform: `translateX(${passoDoToken(sx)})`, opacity: 0, filter: "blur(5px)" }, { transform: "none", opacity: 1, filter: "blur(0)" }], t);
}
const ENTRADA_DA_FILA = [{ scale: ".6", opacity: 0 }, { scale: "1", opacity: 1 }];
export function useFilaQueAnda(ref, chave, entrada = ENTRADA_DA_FILA, { saida = false } = {}) {
    const ultima = useRef(null);
    const antes = useRef(null);
    const copias = useRef(null);
    if (ultima.current !== null && ultima.current !== chave && antes.current === null && ref.current) {
        const m = new Map(), c = new Map();
        for (const el of ref.current.querySelectorAll("[data-fila]")) {
            m.set(el.dataset.fila, el.getBoundingClientRect());
            if (saida)
                c.set(el.dataset.fila, el.cloneNode(true));
        }
        antes.current = m;
        copias.current = saida ? c : null;
    }
    React.useLayoutEffect(() => {
        const raiz = ref.current, velhas = antes.current, primeira = ultima.current === null, guardadas = copias.current;
        ultima.current = chave;
        antes.current = null;
        copias.current = null;
        if (primeira || !velhas || !podeAnimar(raiz))
            return;
        const t = molaDoToken(raiz, "firm");
        if (!t)
            return;
        const ficam = new Set();
        for (const el of raiz.querySelectorAll("[data-fila]")) {
            ficam.add(el.dataset.fila);
            const de = velhas.get(el.dataset.fila), para = el.getBoundingClientRect();
            if (!de) {
                el.animate(entrada, t);
                continue;
            }
            const dx = de.left - para.left, dy = de.top - para.top;
            if (Math.abs(dx) > .5 || Math.abs(dy) > .5)
                el.animate([{ translate: `${dx}px ${dy}px` }, { translate: "0 0" }], t);
        }
        if (!guardadas)
            return;
        const sai = tempoDaFolha(raiz, "fast", "standard");
        if (!sai)
            return;
        const rr = raiz.getBoundingClientRect();
        const posicao = raiz.style.position;
        for (const [id, copia] of guardadas) {
            if (ficam.has(id))
                continue;
            const r = velhas.get(id);
            if (getComputedStyle(raiz).position === "static")
                raiz.style.position = "relative";
            copia.removeAttribute("data-fila");
            copia.removeAttribute("id");
            copia.setAttribute("aria-hidden", "true");
            copia.setAttribute("inert", "");
            copia.classList.add("fila-saindo");
            Object.assign(copia.style, { left: `${r.left - rr.left - raiz.clientLeft}px`, top: `${r.top - rr.top - raiz.clientTop}px`, width: `${r.width}px`, height: `${r.height}px` });
            raiz.append(copia);
            const fim = () => { copia.remove(); if (!raiz.querySelector(":scope > .fila-saindo")) {
                raiz.style.position = posicao;
                if (!raiz.getAttribute("style"))
                    raiz.removeAttribute("style");
            } };
            copia.animate([{ opacity: 1, scale: "1" }, { opacity: 0, scale: ".6" }], { ...sai, fill: "forwards" }).finished.then(fim, fim);
        }
    }, [chave]);
}
let entradaPorTeclado = false;
if (typeof document !== "undefined") {
    document.addEventListener("keydown", () => { entradaPorTeclado = true; }, true);
    document.addEventListener("pointermove", () => { entradaPorTeclado = false; }, true);
}
export function useDestaqueQueDesliza(ref) {
    useLayoutEffect(() => {
        const menu = ref.current;
        if (!menu)
            return;
        menu.querySelectorAll(".menu-item").forEach((it, i) => it.style.setProperty("--menu-i", String(i)));
        if (!podeAnimar(menu))
            return;
        const destaque = document.createElement("span");
        destaque.className = "menu-highlight";
        destaque.setAttribute("aria-hidden", "true");
        menu.append(destaque);
        menu.setAttribute("data-glide", "");
        let ligado = false;
        const mover = () => {
            const it = menu.querySelector(".menu-item[data-highlighted]:not([data-disabled])");
            if (!it) {
                destaque.removeAttribute("data-on");
                ligado = false;
                return;
            }
            const pulo = !ligado || entradaPorTeclado;
            if (pulo)
                destaque.setAttribute("data-instant", "");
            destaque.style.translate = `${it.offsetLeft}px ${it.offsetTop}px`;
            destaque.style.inlineSize = `${it.offsetWidth}px`;
            destaque.style.blockSize = `${it.offsetHeight}px`;
            destaque.style.borderRadius = getComputedStyle(it).borderRadius;
            if (it.classList.contains("menu-item-destructive"))
                destaque.setAttribute("data-tone", "danger");
            else
                destaque.removeAttribute("data-tone");
            destaque.setAttribute("data-on", "");
            ligado = true;
            if (pulo) {
                void destaque.offsetWidth;
                destaque.removeAttribute("data-instant");
            }
        };
        mover();
        const obs = new MutationObserver(mover);
        obs.observe(menu, { subtree: true, attributes: true, attributeFilter: ["data-highlighted"] });
        return () => { obs.disconnect(); destaque.remove(); menu.removeAttribute("data-glide"); };
    }, []);
}
export function subirDoBorrao(el) {
    if (!podeAnimar(el))
        return;
    const t = molaDoToken(el, "smooth");
    if (!t)
        return;
    el.animate([{ transform: "translateY(var(--space-2))", opacity: 0, filter: "blur(5px)" }, { transform: "none", opacity: 1, filter: "blur(0)" }], t);
}
export function useSobeQuandoMuda(ref, chave) {
    const antes = useRef(chave);
    useLayoutEffect(() => {
        const de = antes.current;
        antes.current = chave;
        if (de === chave || (typeof chave !== "string" && typeof chave !== "number"))
            return;
        subirDoBorrao(ref.current);
    }, [chave]);
}
export function useTrocaDoIcone(id, nome) {
    const ref = useRef(null);
    const antes = useRef(id);
    const nomeDeAntes = useRef(nome);
    const [troca, setTroca] = useState(null);
    useLayoutEffect(() => {
        const de = antes.current;
        antes.current = id;
        const mesmoNome = nomeDeAntes.current === nome;
        nomeDeAntes.current = nome;
        if (!de || !id || de === id || mesmoNome)
            return;
        const el = ref.current;
        if (!el || !podeAnimar(el) || el.parentElement?.matches(".btn:not(.btn-icon),.theme-toggle-sun,.theme-toggle-moon"))
            return;
        setTroca((x) => ({ de, n: (x?.n ?? 0) + 1 }));
    }, [id]);
    React.useEffect(() => { if (!troca)
        return; const t = setTimeout(() => setTroca(null), MOLAS.firm.duration * 2); return () => clearTimeout(t); }, [troca]);
    return { ref, troca, fim: () => setTroca(null) };
}
export function balancarSino(el) {
    if (!podeAnimar(el))
        return;
    const t = molaDoToken(el, "smooth");
    if (!t)
        return;
    el.animate([{ rotate: "0deg" }, { rotate: "-14deg" }, { rotate: "10deg" }, { rotate: "-6deg" }, { rotate: "3deg" }, { rotate: "0deg" }], t);
}
export function chegarNaVertical(el, sy) {
    if (!podeAnimar(el))
        return;
    const t = molaDoToken(el, "smooth");
    if (!t)
        return;
    el.animate([{ transform: `translateY(${passoDoToken(sy)})`, opacity: 0, filter: "blur(5px)" }, { transform: "none", opacity: 1, filter: "blur(0)" }], t);
}
export function useValorQueChega(ref, valor, ordem) {
    const antes = useRef(valor);
    useLayoutEffect(() => {
        const de = antes.current;
        antes.current = valor;
        if (de === valor || valor == null || !jaMexeu())
            return;
        const i0 = de == null ? -1 : ordem.indexOf(de), i1 = ordem.indexOf(valor);
        chegarNaVertical(ref.current, i1 >= i0 ? 1 : -1);
    }, [valor]);
}
export function subirAoCampo(campo, texto) {
    if (!campo || !texto || !podeAnimar(campo) || !jaMexeu())
        return;
    const grupo = campo.parentElement;
    if (!grupo)
        return;
    const t = molaDoToken(campo, "smooth");
    if (!t)
        return;
    const cs = getComputedStyle(campo);
    const rtl = cs.direction === "rtl";
    const copia = document.createElement("span");
    copia.className = "combobox-value-arriving";
    copia.setAttribute("aria-hidden", "true");
    copia.textContent = texto;
    const inicio = rtl
        ? grupo.clientWidth - (campo.offsetLeft + campo.offsetWidth) + parseFloat(cs.borderRightWidth) + parseFloat(cs.paddingRight)
        : campo.offsetLeft + parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft);
    const fim = rtl
        ? campo.offsetLeft + parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft)
        : grupo.clientWidth - (campo.offsetLeft + campo.offsetWidth) + parseFloat(cs.borderRightWidth) + parseFloat(cs.paddingRight);
    Object.assign(copia.style, { insetBlockStart: `${campo.offsetTop}px`, blockSize: `${campo.offsetHeight}px`,
        insetInlineStart: `${inicio}px`, insetInlineEnd: `${fim}px`, font: cs.font, letterSpacing: cs.letterSpacing, color: cs.color });
    grupo.append(copia);
    campo.setAttribute("data-value-arriving", "");
    const fechar = () => { copia.remove(); campo.removeAttribute("data-value-arriving"); };
    copia.animate([{ transform: "translateY(var(--space-2))", opacity: 0, filter: "blur(5px)" }, { transform: "none", opacity: 1, filter: "blur(0)" }], t)
        .finished.then(fechar, fechar);
}
export function useVistoQueSeDesenha(ref, visto) {
    useLayoutEffect(() => {
        const lista = ref.current;
        if (!lista || typeof MutationObserver !== "function")
            return;
        const obs = new MutationObserver(registros => {
            if (!podeAnimar(lista))
                return;
            const abre = tempoDaFolha(lista, "slow", "emphasized"), firme = molaDoToken(lista, "firm");
            if (!abre || !firme)
                return;
            for (const r of registros) {
                const opcao = r.target;
                if (r.oldValue === "true" || opcao.getAttribute("aria-selected") !== "true")
                    continue;
                const marca = opcao.querySelector(visto);
                if (!marca)
                    continue;
                marca.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }], abre);
                marca.animate([{ scale: ".6" }, { scale: "1" }], firme);
            }
        });
        obs.observe(lista, { subtree: true, attributes: true, attributeFilter: ["aria-selected"], attributeOldValue: true });
        return () => obs.disconnect();
    }, []);
}
export function useDestaqueAcompanhaALargura(ref) {
    useLayoutEffect(() => {
        const lista = ref.current;
        if (!lista || typeof ResizeObserver !== "function")
            return;
        const obs = new ResizeObserver(() => {
            const d = lista.querySelector(":scope > .menu-highlight[data-on]");
            const it = lista.querySelector(".menu-item[data-highlighted]:not([data-disabled])");
            if (!d || !it)
                return;
            d.setAttribute("data-instant", "");
            d.style.translate = `${it.offsetLeft}px ${it.offsetTop}px`;
            d.style.inlineSize = `${it.offsetWidth}px`;
            d.style.blockSize = `${it.offsetHeight}px`;
            void d.offsetWidth;
            d.removeAttribute("data-instant");
        });
        obs.observe(lista);
        return () => obs.disconnect();
    }, []);
}
export function useTomQueMuda(ref, chave) {
    const antes = useRef(null);
    const ultima = useRef(chave);
    if (chave !== ultima.current) {
        ultima.current = chave;
        const el = ref.current;
        if (el) {
            const cs = getComputedStyle(el);
            antes.current = { bg: cs.backgroundColor, fg: cs.color };
        }
    }
    useLayoutEffect(() => {
        const de = antes.current;
        antes.current = null;
        const el = ref.current;
        if (!de || !el || !podeAnimar(el))
            return;
        const t = molaDoToken(el, "smooth");
        if (!t)
            return;
        const passagem = el.style.transition;
        el.style.transition = "none";
        const cs = getComputedStyle(el);
        const para = { bg: cs.backgroundColor, fg: cs.color };
        void el.offsetWidth;
        el.style.transition = passagem;
        if (!el.getAttribute("style"))
            el.removeAttribute("style");
        if (para.bg === de.bg && para.fg === de.fg)
            return;
        el.animate([{ backgroundColor: de.bg, color: de.fg }, { backgroundColor: para.bg, color: para.fg }], t);
    }, [chave]);
}
export function useMomentoDoIcone(ref, nome, peso) {
    const antes = useRef(peso);
    useLayoutEffect(() => {
        const era = antes.current;
        antes.current = peso;
        if (peso !== "fill" || era === "fill" || !nome)
            return;
        const el = ref.current;
        if (!el || !podeAnimar(el))
            return;
        if (/^bell\b/.test(nome)) {
            const t = molaDoToken(el, "smooth");
            if (!t)
                return;
            const q = (r) => ({ rotate: r, transformOrigin: "50% 10%" });
            el.animate([q("0deg"), q("-14deg"), q("10deg"), q("-6deg"), q("3deg"), q("0deg")], t);
        }
        else if (/^heart\b/.test(nome)) {
            const t = molaDoToken(el, "elastic");
            if (!t)
                return;
            el.animate([{ scale: ".6" }, { scale: "1" }], t);
        }
    }, [peso]);
}
export function useTelaEstreita(ligado) {
    const consulta = "(width < 48em)";
    const [estreita, setEstreita] = useState(false);
    useLayoutEffect(() => {
        if (!ligado || typeof matchMedia !== "function") {
            setEstreita(false);
            return;
        }
        const m = matchMedia(consulta);
        setEstreita(m.matches);
        const mudou = () => setEstreita(m.matches);
        m.addEventListener("change", mudou);
        return () => m.removeEventListener("change", mudou);
    }, [ligado]);
    return ligado && estreita;
}
export function useFolhaQueArrasta(ref, fechar) {
    const fecharRef = useRef(fechar);
    fecharRef.current = fechar;
    useLayoutEffect(() => {
        const folha = ref.current;
        if (!folha || !podeAnimar(folha))
            return;
        const alca = folha.querySelector(":scope > .menu-sheet-grabber");
        if (!alca)
            return;
        let y0 = 0, dy = 0, t0 = 0, ultimo = 0, vel = 0, id = null, parar = null;
        const limite = () => pxDoToken(folha, "--space-6");
        const pintar = (y) => { folha.style.translate = y ? `0 ${y}px` : ""; if (!folha.getAttribute("style"))
            folha.removeAttribute("style"); };
        const descer = (e) => {
            if (e.button !== 0)
                return;
            id = e.pointerId;
            alca.setPointerCapture(id);
            parar?.();
            parar = null;
            y0 = e.clientY;
            dy = 0;
            t0 = ultimo = e.timeStamp;
            vel = 0;
            folha.setAttribute("data-dragging", "");
        };
        const mover = (e) => {
            if (e.pointerId !== id)
                return;
            const d = e.clientY - y0;
            const dt = e.timeStamp - ultimo || 1;
            vel = (d - dy) / dt;
            ultimo = e.timeStamp;
            dy = d;
            const L = limite();
            pintar(d >= 0 ? d : -L * (1 - Math.exp(d / (L || 1))));
        };
        const soltar = (e) => {
            if (e.pointerId !== id)
                return;
            id = null;
            folha.removeAttribute("data-dragging");
            void t0;
            const h = folha.getBoundingClientRect().height;
            if (dy > h / 3 || vel > 1.2) {
                fecharRef.current();
                return;
            }
            const de = dy >= 0 ? dy : parseFloat(folha.style.translate.split(" ")[1] || "0");
            parar = animarMola(de, 0, "smooth", x => pintar(x), { v: vel * 1000, eps: 0.2, aoFim: () => { parar = null; pintar(0); } });
        };
        alca.addEventListener("pointerdown", descer);
        alca.addEventListener("pointermove", mover);
        alca.addEventListener("pointerup", soltar);
        alca.addEventListener("pointercancel", soltar);
        return () => {
            parar?.();
            alca.removeEventListener("pointerdown", descer);
            alca.removeEventListener("pointermove", mover);
            alca.removeEventListener("pointerup", soltar);
            alca.removeEventListener("pointercancel", soltar);
        };
    });
}
export function useLinhasQueDeslizam(ref, chave, seletor, { longe = false, entra } = {}) {
    const ultima = useRef(chave);
    const antes = useRef(null);
    if (chave !== ultima.current) {
        ultima.current = chave;
        const raiz = ref.current;
        if (raiz) {
            const m = new Map();
            for (const el of raiz.querySelectorAll(seletor))
                m.set(el, el.getBoundingClientRect());
            antes.current = m;
        }
    }
    useLayoutEffect(() => {
        const raiz = ref.current, velhas = antes.current;
        antes.current = null;
        if (!raiz || !velhas || !podeAnimar(raiz))
            return;
        const t = molaDoToken(raiz, "firm"), aparece = tempoDaFolha(raiz, "base", "standard");
        if (!t || !aparece)
            return;
        const limite = longe ? raiz.clientHeight / 2 : Infinity;
        for (const el of raiz.querySelectorAll(seletor)) {
            const de = velhas.get(el);
            if (!de) {
                el.animate(entra ? [{ translate: `${entra.x}px ${entra.y}px`, opacity: 0 }, { translate: "0 0", opacity: 1 }] : [{ opacity: 0 }, { opacity: 1 }], entra ? t : aparece);
                continue;
            }
            const r = el.getBoundingClientRect(), dx = de.left - r.left, dy = de.top - r.top;
            if ((Math.abs(dx) > .5 || Math.abs(dy) > .5) && Math.hypot(dx, dy) <= limite)
                el.animate([{ translate: `${dx}px ${dy}px` }, { translate: "0 0" }], t);
        }
    }, [chave]);
}
export function pxDoToken(el, nome) {
    const v = getComputedStyle(el).getPropertyValue(nome).trim();
    const n = parseFloat(v);
    if (!Number.isFinite(n))
        return 0;
    return v.endsWith("rem") ? n * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) : v.endsWith("em") ? n * (parseFloat(getComputedStyle(el).fontSize) || 16) : n;
}
export function useTamanhoComMola(ref, chave) {
    const antes = useRef(null);
    const ultima = useRef(chave);
    const parar = useRef(null);
    const emCurso = useRef(null);
    if (chave !== ultima.current) {
        ultima.current = chave;
        const el = ref.current;
        antes.current = emCurso.current ?? (el ? { w: el.offsetWidth, h: el.offsetHeight } : null);
    }
    useLayoutEffect(() => () => parar.current?.(), []);
    useLayoutEffect(() => {
        const el = ref.current, de = antes.current;
        antes.current = null;
        if (!el || !de || chave == null)
            return;
        parar.current?.();
        parar.current = null;
        emCurso.current = null;
        const limpar = () => { for (const p of ["width", "height", "box-sizing"])
            el.style.removeProperty(p); if (!el.getAttribute("style"))
            el.removeAttribute("style"); };
        limpar();
        const para = { w: el.offsetWidth, h: el.offsetHeight };
        if ((Math.abs(para.w - de.w) < .5 && Math.abs(para.h - de.h) < .5) || !podeAnimar(el))
            return;
        el.style.boxSizing = "border-box";
        const pintar = (p) => { const w = de.w + (para.w - de.w) * p, h = de.h + (para.h - de.h) * p; emCurso.current = { w, h }; el.style.width = `${w}px`; el.style.height = `${h}px`; };
        pintar(0);
        parar.current = animarMola(0, 1, "smooth", pintar, { eps: .002, aoFim: () => { emCurso.current = null; parar.current = null; limpar(); } });
    }, [chave]);
}
let cartoesAbertos = 0, ultimoCartaoFechou = -Infinity;
const agora = () => typeof performance !== "undefined" ? performance.now() : Date.now();
export function useCartaoSeguido() {
    const [rapido, setRapido] = useState(false);
    const aberto = useRef(false);
    useLayoutEffect(() => () => { if (aberto.current) {
        aberto.current = false;
        cartoesAbertos = Math.max(0, cartoesAbertos - 1);
        ultimoCartaoFechou = agora();
    } }, []);
    const aoMudar = React.useCallback((abre) => {
        if (abre === aberto.current)
            return;
        aberto.current = abre;
        if (abre) {
            setRapido(cartoesAbertos > 0 || agora() - ultimoCartaoFechou < MOLAS.smooth.duration);
            cartoesAbertos++;
        }
        else {
            cartoesAbertos = Math.max(0, cartoesAbertos - 1);
            ultimoCartaoFechou = agora();
        }
    }, []);
    return { rapido, aoMudar };
}
export function passoDaCascata(el) { const t = tempoDaFolha(el, "fast", "standard"); return t ? t.duration / 4 : 0; }
export const CASCATA_MAXIMA = 8;
export function useListaComSaida(itens, ativo) {
    const anteriores = useRef(itens);
    const saindo = useRef(new Map());
    const [, forcar] = useState(0);
    if (anteriores.current !== itens) {
        const ids = new Set(itens.map(i => i.id)), velhos = anteriores.current;
        anteriores.current = itens;
        for (const id of [...saindo.current.keys()])
            if (ids.has(id))
                saindo.current.delete(id);
        if (ativo) {
            let n = 0;
            velhos.forEach((it, i) => { if (!ids.has(it.id) && !saindo.current.has(it.id))
                saindo.current.set(it.id, { item: it, antes: velhos[i - 1]?.id ?? null, ordem: Math.min(CASCATA_MAXIMA, n++) }); });
        }
    }
    if (!ativo && saindo.current.size)
        saindo.current.clear();
    const lista = itens.map(item => ({ item, saindo: false, ordem: 0 }));
    for (const s of saindo.current.values()) {
        const i = s.antes == null ? -1 : lista.findIndex(l => l.item.id === s.antes);
        lista.splice(i + 1, 0, { item: s.item, saindo: true, ordem: s.ordem });
    }
    const saiu = React.useCallback((id) => { if (saindo.current.delete(id))
        forcar(x => x + 1); }, []);
    return { lista, saiu };
}
const SOBE_QUATRO = [{ opacity: 0, translate: "0 var(--space-1)" }, { opacity: 1, translate: "0 0" }];
function alturaDe(el, h0) {
    const h1 = el.getBoundingClientRect().height;
    if (Math.abs(h1 - h0) < .5)
        return;
    const limpar = () => { for (const p of ["height", "box-sizing", "clip-path"])
        el.style.removeProperty(p); if (!el.getAttribute("style"))
        el.removeAttribute("style"); };
    const folga = "calc(var(--space-4) * -1)";
    Object.assign(el.style, { boxSizing: "border-box", height: `${h0}px`, clipPath: `inset(${folga} ${folga} 0 ${folga})` });
    animarMola(h0, h1, "smooth", (x) => { el.style.height = `${x}px`; }, { eps: .2, aoFim: limpar });
}
export function EsqueletoQueRevela({ carregando, caixa, children }) {
    const el = useRef(null);
    const antes = useRef(null);
    const ultimo = useRef(carregando);
    if (ultimo.current !== carregando) {
        ultimo.current = carregando;
        const c = el.current;
        antes.current = !carregando && c?.parentElement ? { pai: c.parentElement, filhos: new Set(c.parentElement.children), h: c.getBoundingClientRect().height } : null;
    }
    useLayoutEffect(() => {
        const a = antes.current;
        antes.current = null;
        if (!a || carregando)
            return;
        const novos = [...a.pai.children].filter(c => !a.filhos.has(c));
        if (!novos.length || !podeAnimar(novos[0]))
            return;
        const t = molaDoToken(novos[0], "smooth");
        if (!t)
            return;
        for (const n of novos)
            n.animate(SOBE_QUATRO, t);
        if (novos.length === 1)
            alturaDe(novos[0], a.h);
    }, [carregando]);
    const deFora = caixa.props.ref;
    return carregando ? React.cloneElement(caixa, { ref: (n) => {
            el.current = n;
            if (typeof deFora === "function")
                deFora(n);
            else if (deFora)
                deFora.current = n;
        } }) : _jsx(_Fragment, { children: children });
}
export function useRegiaoQueRevela(ref, carregando) {
    useAlturaComMola(ref, carregando);
    const antes = useRef(carregando);
    useLayoutEffect(() => {
        const de = antes.current;
        antes.current = carregando;
        if (!de || carregando)
            return;
        const el = ref.current;
        if (!podeAnimar(el))
            return;
        const t = molaDoToken(el, "smooth");
        if (!t)
            return;
        for (const c of el.children)
            c.animate(SOBE_QUATRO, t);
    }, [carregando]);
}
export function useRelogioDoAnel(anel, { chave, duracao, parado, aoFim }) {
    const fim = useRef(aoFim);
    fim.current = aoFim;
    const anim = useRef(null);
    const relogio = useRef({ resto: duracao, t0: 0, id: null });
    const rodar = (el) => {
        const r = relogio.current;
        r.t0 = agora();
        el.style.removeProperty("stroke-dashoffset");
        const a = el.animate([{ strokeDashoffset: String(100 * r.resto / duracao) }, { strokeDashoffset: "0" }], { duration: Math.max(0, r.resto), easing: "linear", fill: "forwards" });
        anim.current = a;
        a.finished.then(() => { if (anim.current === a)
            fim.current(); }, () => { });
    };
    const parar = (el) => {
        const r = relogio.current;
        if (anim.current) {
            r.resto = Math.max(0, r.resto - (agora() - r.t0));
            anim.current.cancel();
            anim.current = null;
        }
        el.style.strokeDashoffset = String(100 * r.resto / duracao);
    };
    useLayoutEffect(() => {
        const el = anel.current;
        const r = relogio.current;
        if (r.id)
            clearTimeout(r.id);
        r.resto = duracao;
        r.id = null;
        anim.current?.cancel();
        anim.current = null;
        if (el && typeof el.animate === "function") {
            if (parado)
                parar(el);
            else
                rodar(el);
            return () => { anim.current?.cancel(); anim.current = null; };
        }
        return () => { if (r.id)
            clearTimeout(r.id); };
    }, [chave, duracao]);
    useLayoutEffect(() => {
        const el = anel.current;
        if (el && typeof el.animate === "function") {
            if (parado)
                parar(el);
            else if (!anim.current)
                rodar(el);
            return;
        }
        const r = relogio.current;
        if (parado) {
            if (r.id) {
                clearTimeout(r.id);
                r.id = null;
                r.resto -= agora() - r.t0;
            }
        }
        else if (!r.id) {
            r.t0 = agora();
            r.id = setTimeout(() => { r.id = null; fim.current(); }, Math.max(0, r.resto));
        }
    }, [parado, chave]);
}
function caixaDoAntes(el, cs) {
    const r = el.getBoundingClientRect();
    const t = parseFloat(cs.top) || 0, l = parseFloat(cs.left) || 0, b = parseFloat(cs.bottom) || 0, d = parseFloat(cs.right) || 0;
    return new DOMRect(r.left + l, r.top + t, r.width - l - d, r.height - t - b);
}
export function useDestaqueDoRadio(ref, chave, ativo = true) {
    const anterior = useRef(null);
    const emCurso = useRef(null);
    useLayoutEffect(() => () => { emCurso.current?.(); }, []);
    useLayoutEffect(() => {
        const raiz = ref.current;
        if (!raiz || !ativo)
            return;
        const novo = raiz.querySelector('input[type="radio"]:checked')?.closest(".radio") ?? null;
        const velho = anterior.current;
        anterior.current = novo;
        const corrente = emCurso.current;
        emCurso.current = null;
        if (!novo || !velho || velho === novo || (!velho.isConnected && !corrente) || !podeAnimar(raiz))
            return;
        const t = molaDoToken(raiz, "firm");
        if (!t)
            return;
        const cs = getComputedStyle(novo, "::before");
        if (!cs.content || cs.content === "none" || cs.content === "normal")
            return;
        const para = caixaDoAntes(novo, cs);
        const de = corrente ? corrente() : caixaDoAntes(velho, cs);
        if (!para.width || !de.width)
            return;
        const passagem = document.createElement("span");
        passagem.className = "radio-group-glide";
        passagem.setAttribute("aria-hidden", "true");
        Object.assign(passagem.style, { borderRadius: cs.borderRadius, backgroundColor: cs.backgroundColor });
        const posicao = raiz.style.position;
        if (getComputedStyle(raiz).position === "static")
            raiz.style.position = "relative";
        const rr = raiz.getBoundingClientRect();
        const quadro = (r) => ({ transform: `translate(${r.left - rr.left - raiz.clientLeft}px,${r.top - rr.top - raiz.clientTop}px)`, width: `${r.width}px`, height: `${r.height}px` });
        novo.setAttribute("data-sliding", "");
        raiz.prepend(passagem);
        const a = passagem.animate([quadro(de), quadro(para)], { ...t, fill: "forwards" });
        let feito = false;
        const encerra = () => {
            const onde = passagem.getBoundingClientRect();
            if (feito)
                return onde;
            feito = true;
            a.cancel();
            passagem.remove();
            novo.removeAttribute("data-sliding");
            raiz.style.position = posicao;
            if (!raiz.getAttribute("style"))
                raiz.removeAttribute("style");
            if (emCurso.current === encerra)
                emCurso.current = null;
            return onde;
        };
        emCurso.current = encerra;
        a.onfinish = () => { encerra(); };
    }, [chave, ativo]);
}
export function crescerDoGatilho(janela, gatilho) {
    if (!janela || !gatilho || !podeAnimar(janela) || !jaMexeu())
        return () => { };
    const t = molaDoToken(janela, "smooth");
    if (!t)
        return () => { };
    janela.setAttribute("data-grow", "");
    janela.style.clipPath = "inset(0 100% 100% 0)";
    let a = null;
    const limpar = () => { janela.style.removeProperty("clip-path"); janela.removeAttribute("data-grow"); if (!janela.getAttribute("style"))
        janela.removeAttribute("style"); };
    const id = requestAnimationFrame(() => {
        const j = janela.getBoundingClientRect(), g = gatilho.getBoundingClientRect();
        if (!j.width || !j.height) {
            limpar();
            return;
        }
        const raio = parseFloat(getComputedStyle(gatilho).borderTopLeftRadius) || 0;
        const fim = parseFloat(getComputedStyle(janela).borderTopLeftRadius) || 0;
        const folga = parseFloat(getComputedStyle(janela).getPropertyValue("--space-8")) || 0;
        const de = `inset(${g.top - j.top}px ${j.right - g.right}px ${j.bottom - g.bottom}px ${g.left - j.left}px round ${Math.min(raio, g.height / 2)}px)`;
        const para = `inset(${-folga}px round ${fim + folga}px)`;
        janela.style.removeProperty("clip-path");
        a = janela.animate([{ clipPath: de }, { clipPath: para }], t);
        a.finished.then(limpar, limpar);
    });
    return () => { cancelAnimationFrame(id); a?.cancel(); limpar(); };
}
export function useSaltoComMola(raiz, ativo = true) {
    useLayoutEffect(() => {
        const el = raiz.current;
        if (!ativo || !el)
            return;
        const controle = el.querySelector(".slider-control");
        if (!controle)
            return;
        let vigia = null, prazo = null;
        const parar = () => { vigia?.disconnect(); vigia = null; if (prazo)
            clearTimeout(prazo); prazo = null; };
        const descer = (e) => {
            if (e.button !== 0 || !podeAnimar(el) || e.target?.closest?.(".slider-thumb"))
                return;
            const alcas = [...el.querySelectorAll(".slider-thumb")];
            const fill = el.querySelector(".slider-fill");
            const antes = alcas.map(a => a.getBoundingClientRect()), fillAntes = fill?.getBoundingClientRect();
            parar();
            vigia = new MutationObserver(() => {
                parar();
                const t = molaDoToken(el, "firm");
                if (!t)
                    return;
                const vertical = el.getAttribute("data-orientation") === "vertical", rtl = getComputedStyle(el).direction === "rtl";
                alcas.forEach((a, i) => {
                    const r = a.getBoundingClientRect(), dx = antes[i].left - r.left, dy = antes[i].top - r.top;
                    if (Math.abs(dx) > .5 || Math.abs(dy) > .5)
                        a.animate([{ translate: `${dx}px ${dy}px` }, { translate: "0px 0px" }], { ...t, composite: "add" });
                });
                if (!fill || !fillAntes)
                    return;
                const r = fill.getBoundingClientRect();
                const tam = vertical ? fillAntes.height - r.height : fillAntes.width - r.width;
                const ini = vertical ? r.bottom - fillAntes.bottom : rtl ? r.right - fillAntes.right : fillAntes.left - r.left;
                const p = vertical ? "height" : "width", q = vertical ? "bottom" : "insetInlineStart";
                if (Math.abs(tam) > .5)
                    fill.animate([{ [p]: `${tam}px` }, { [p]: "0px" }], { ...t, composite: "add" });
                if (Math.abs(ini) > .5)
                    fill.animate([{ [q]: `${ini}px` }, { [q]: "0px" }], { ...t, composite: "add" });
            });
            alcas.forEach(a => vigia.observe(a, { attributes: true, attributeFilter: ["style"] }));
            prazo = setTimeout(parar, MOLAS.firm.duration);
        };
        controle.addEventListener("pointerdown", descer, true);
        return () => { controle.removeEventListener("pointerdown", descer, true); parar(); };
    }, [ativo]);
}
export function useForcaNoLimite(raiz, ativo = true) {
    useLayoutEffect(() => {
        const el = raiz.current;
        if (!ativo || !el)
            return;
        const paradas = new Map();
        const tecla = (e) => {
            const input = e.target;
            if (!(input instanceof HTMLInputElement) || input.type !== "range")
                return;
            const alca = input.closest(".slider-thumb");
            if (!alca || !podeAnimar(el))
                return;
            const v = Number(input.value), min = Number(input.min), max = Number(input.max);
            const vertical = el.getAttribute("data-orientation") === "vertical", rtl = getComputedStyle(el).direction === "rtl";
            const sobe = e.key === "ArrowUp" || e.key === "PageUp" || e.key === "End" || (e.key === "ArrowRight" && !rtl) || (e.key === "ArrowLeft" && rtl);
            const desce = e.key === "ArrowDown" || e.key === "PageDown" || e.key === "Home" || (e.key === "ArrowLeft" && !rtl) || (e.key === "ArrowRight" && rtl);
            const lado = sobe && v >= max ? 1 : desce && v <= min ? -1 : 0;
            if (!lado)
                return;
            const tela = vertical ? -lado : rtl ? -lado : lado;
            paradas.get(alca)?.();
            paradas.set(alca, animarMola(0, 0, "elastic", (x) => { alca.style.transform = vertical ? `translateY(${x}px)` : `translateX(${x}px)`; }, { v: tela * 240, eps: 0.05, aoFim: () => { alca.style.removeProperty("transform"); paradas.delete(alca); } }));
        };
        el.addEventListener("keydown", tecla, true);
        return () => { el.removeEventListener("keydown", tecla, true); paradas.forEach(p => p()); };
    }, [ativo]);
}
export const IMPULSO_MINIMO = 900;
const IMPULSO_TEMPO = 0.12;
export function useImpulso(raiz, ativo, aoJogar) {
    const jogar = useRef(aoJogar);
    jogar.current = aoJogar;
    useLayoutEffect(() => {
        const el = raiz.current;
        if (!ativo || !el)
            return;
        const controle = el.querySelector(".slider-control"), trilho = el.querySelector(".slider-track");
        if (!controle || !trilho)
            return;
        let amostras = [], ligado = false;
        const vertical = () => el.getAttribute("data-orientation") === "vertical";
        const ponto = (e) => vertical() ? -e.clientY : (getComputedStyle(el).direction === "rtl" ? -e.clientX : e.clientX);
        const mover = (e) => { if (!ligado)
            return; amostras.push({ p: ponto(e), t: e.timeStamp }); while (amostras.length > 2 && e.timeStamp - amostras[0].t > 100)
            amostras.shift(); };
        const descer = (e) => { if (e.button !== 0)
            return; ligado = true; amostras = [{ p: ponto(e), t: e.timeStamp }]; };
        const soltar = (e) => {
            if (!ligado)
                return;
            ligado = false;
            const a = amostras[0], b = amostras[amostras.length - 1];
            amostras = [];
            if (!a || !b || b.t - a.t < 16 || e.timeStamp - b.t > 60 || reduzMovimento())
                return;
            const v = (b.p - a.p) / ((b.t - a.t) / 1000);
            if (Math.abs(v) < IMPULSO_MINIMO)
                return;
            const largura = vertical() ? trilho.clientHeight : trilho.clientWidth;
            if (!largura)
                return;
            jogar.current(v * IMPULSO_TEMPO / largura);
        };
        controle.addEventListener("pointerdown", descer, true);
        document.addEventListener("pointermove", mover, { capture: true, passive: true });
        document.addEventListener("pointerup", soltar, true);
        return () => {
            controle.removeEventListener("pointerdown", descer, true);
            document.removeEventListener("pointermove", mover, true);
            document.removeEventListener("pointerup", soltar, true);
        };
    }, [ativo]);
}
