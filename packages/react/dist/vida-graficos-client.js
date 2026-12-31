"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { jaMexeu, molaDoToken, NumeroQueRola, podeAnimar, tempoDaFolha } from "./vida-client.js";
function caixaEm(dentro, el) {
    const r = el instanceof Element ? el.getBoundingClientRect() : el, d = dentro.getBoundingClientRect();
    return { x: r.left - d.left - dentro.clientLeft + dentro.scrollLeft, y: r.top - d.top - dentro.clientTop + dentro.scrollTop, w: r.width, h: r.height };
}
function uniao(cs) {
    if (!cs.length)
        return null;
    const x = Math.min(...cs.map(c => c.x)), y = Math.min(...cs.map(c => c.y));
    return { x, y, w: Math.max(...cs.map(c => c.x + c.w)) - x, h: Math.max(...cs.map(c => c.y + c.h)) - y };
}
export function viajarDestaque(dentro, de, para, chegando, tipo, raio) {
    const mola = molaDoToken(dentro, "firm");
    if (!mola)
        return () => { };
    const estatico = getComputedStyle(dentro).position === "static";
    if (estatico)
        dentro.style.position = "relative";
    const fundo = document.createElement("span");
    fundo.className = "destaque-viaja";
    fundo.setAttribute("aria-hidden", "true");
    fundo.setAttribute("data-tipo", tipo);
    if (raio)
        fundo.style.borderRadius = raio;
    dentro.append(fundo);
    for (const c of chegando)
        c.setAttribute("data-destaque-chegando", "");
    const quadro = (c) => ({ transform: `translate(${c.x}px,${c.y}px)`, width: `${c.w}px`, height: `${c.h}px` });
    const a = fundo.animate([quadro(de), quadro(para)], { ...mola, fill: "both" });
    let feito = false;
    const limpar = () => { if (feito)
        return; feito = true; a.cancel(); fundo.remove(); for (const c of chegando)
        c.removeAttribute("data-destaque-chegando"); if (estatico)
        dentro.style.position = ""; };
    a.finished.then(limpar, limpar);
    return limpar;
}
export function useEscolhidoQueViaja(ref, chave, achar) {
    const antes = useRef(chave);
    const parar = useRef(null);
    useLayoutEffect(() => {
        const de = antes.current;
        antes.current = chave;
        const raiz = ref.current;
        if (de === chave || !de || !chave || !raiz || !jaMexeu() || !podeAnimar(raiz))
            return;
        const velho = achar(raiz, de), novo = achar(raiz, chave);
        if (!velho || !novo || velho.offsetParent === null || novo.offsetParent === null)
            return;
        parar.current?.();
        parar.current = viajarDestaque(raiz, caixaEm(raiz, velho), caixaEm(raiz, novo), [novo], "tree", getComputedStyle(novo).borderRadius);
    }, [chave]);
    useLayoutEffect(() => () => parar.current?.(), []);
}
function faixas(corpo) {
    const grupos = [];
    let atual = null;
    for (const tr of corpo.querySelectorAll(":scope > tr")) {
        if (tr.offsetParent === null)
            continue;
        if (tr.hasAttribute("data-selected")) {
            if (!atual)
                grupos.push(atual = []);
            atual.push(tr);
        }
        else
            atual = null;
    }
    return grupos;
}
export function useSelecaoQueSalta(ref, assinatura) {
    const antes = useRef(null);
    const assinaturaDeAntes = useRef(assinatura);
    const paradas = useRef([]);
    useLayoutEffect(() => {
        const tabela = ref.current;
        const caixa = tabela?.parentElement;
        const corpo = tabela?.tBodies[0];
        if (!tabela || !caixa || !corpo) {
            antes.current = null;
            return;
        }
        const grupos = faixas(corpo);
        const agora = grupos.map(g => uniao(g.map(tr => caixaEm(caixa, tr))));
        const de = antes.current;
        antes.current = agora;
        const mudou = assinaturaDeAntes.current !== assinatura;
        assinaturaDeAntes.current = assinatura;
        if (!mudou || !de || !de.length || !agora.length || !jaMexeu() || !podeAnimar(caixa))
            return;
        for (const p of paradas.current)
            p();
        paradas.current = [];
        const raio = getComputedStyle(corpo.querySelector("td") ?? tabela).borderRadius;
        agora.forEach((nova, i) => {
            if (de.some(v => Math.abs(v.y - nova.y) < 1 && Math.abs(v.h - nova.h) < 1))
                return;
            const perto = de.reduce((a, b) => Math.abs(b.y + b.h / 2 - (nova.y + nova.h / 2)) < Math.abs(a.y + a.h / 2 - (nova.y + nova.h / 2)) ? b : a);
            paradas.current.push(viajarDestaque(caixa, perto, nova, grupos[i], "grid", raio));
        });
    }, [assinatura]);
    useLayoutEffect(() => () => { for (const p of paradas.current)
        p(); }, []);
}
function celulasDaColuna(tabela, n) {
    const fora = [];
    for (const tr of tabela.rows) {
        let c = 0;
        for (const cel of tr.cells) {
            const ate = c + cel.colSpan;
            if (n >= c && n < ate) {
                if (cel.colSpan === 1)
                    fora.push(cel);
                break;
            }
            c = ate;
        }
    }
    return fora;
}
export function useColunaEmDestaque(ref, coluna) {
    const antes = useRef(undefined);
    const parar = useRef(null);
    useLayoutEffect(() => {
        const regiao = ref.current;
        const tabela = regiao?.querySelector(":scope > table");
        if (!regiao || !tabela)
            return;
        const de = antes.current;
        antes.current = coluna;
        for (const c of tabela.querySelectorAll("[data-column-highlight]"))
            if (coluna == null || !celulasDaColuna(tabela, coluna).includes(c))
                c.removeAttribute("data-column-highlight");
        if (coluna == null)
            return;
        const novas = celulasDaColuna(tabela, coluna);
        for (const c of novas)
            c.setAttribute("data-column-highlight", "");
        if (de == null || de === coluna || !jaMexeu() || !podeAnimar(regiao))
            return;
        const velhas = celulasDaColuna(tabela, de);
        const a = uniao(velhas.map(c => caixaEm(regiao, c))), b = uniao(novas.map(c => caixaEm(regiao, c)));
        if (!a || !b)
            return;
        parar.current?.();
        parar.current = viajarDestaque(regiao, a, b, novas, "column", getComputedStyle(novas[novas.length - 1]).borderEndEndRadius);
    });
    useLayoutEffect(() => () => parar.current?.(), []);
}
export function useNumerosQueRolam(ref) {
    const [rolos, setRolos] = useState([]);
    const n = useRef(0);
    useLayoutEffect(() => {
        const raiz = ref.current;
        if (!raiz || typeof MutationObserver !== "function")
            return;
        const obs = new MutationObserver(registros => {
            if (!jaMexeu() || !podeAnimar(raiz))
                return;
            for (const reg of registros) {
                const no = reg.target;
                if (reg.type !== "characterData" || !(no instanceof Text))
                    continue;
                const de = reg.oldValue ?? "", para = no.data;
                if (de === para || !/\d/.test(de) || !/\d/.test(para))
                    continue;
                const cel = no.parentElement?.closest("[data-roll]");
                if (!cel || !raiz.contains(cel))
                    continue;
                const faixa = document.createRange();
                faixa.selectNodeContents(no);
                const t = faixa.getBoundingClientRect(), c = cel.getBoundingClientRect();
                const estatico = getComputedStyle(cel).position === "static";
                if (estatico)
                    cel.style.position = "relative";
                const camada = document.createElement("span");
                camada.className = "table-roll";
                camada.setAttribute("aria-hidden", "true");
                Object.assign(camada.style, { left: `${t.left - c.left - cel.clientLeft}px`, top: `${t.top - c.top - cel.clientTop}px`, height: `${t.height}px` });
                cel.append(camada);
                const id = ++n.current;
                const fim = () => { camada.remove(); if (estatico)
                    cel.style.position = ""; setRolos(x => x.filter(y => y.id !== id)); };
                setRolos(x => [...x, { id, camada, texto: de, para, fim }]);
                requestAnimationFrame(() => setRolos(x => x.map(y => y.id === id ? { ...y, texto: para } : y)));
            }
        });
        obs.observe(raiz, { subtree: true, characterData: true, characterDataOldValue: true });
        return () => obs.disconnect();
    }, []);
    return rolos.map(r => createPortal(_jsx(NumeroQueRola, { aoTerminar: r.texto === r.para ? r.fim : undefined, children: r.texto }), r.camada, String(r.id)));
}
const EH_VISTO = /#(?:i-)?check(?:-circle|-fat|-square)?(?:-fill|-bold)?$/;
export function useVistosQueEntram(ref) {
    useLayoutEffect(() => {
        const regiao = ref.current;
        if (!regiao || typeof IntersectionObserver !== "function")
            return;
        const vistos = () => [...regiao.querySelectorAll("tbody td svg.icon")].filter(s => EH_VISTO.test(s.querySelector("use")?.getAttribute("href") ?? ""));
        if (!vistos().length || !podeAnimar(regiao))
            return;
        const obs = new IntersectionObserver(([e]) => {
            if (!e?.isIntersecting)
                return;
            obs.disconnect();
            const abre = tempoDaFolha(regiao, "slow", "emphasized"), firme = molaDoToken(regiao, "firm"), passo = tempoDaFolha(regiao, "fast", "standard");
            if (!abre || !firme || !passo)
                return;
            const rtl = getComputedStyle(regiao).direction === "rtl";
            const linhas = [...regiao.querySelectorAll("tbody tr")];
            for (const v of vistos()) {
                const atraso = Math.min(linhas.indexOf(v.closest("tr")), 15) * passo.duration / 4;
                v.animate([{ clipPath: rtl ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }], { ...abre, delay: atraso, fill: "backwards" });
                v.animate([{ scale: ".6" }, { scale: "1" }], { ...firme, delay: atraso, fill: "backwards" });
            }
        }, { threshold: .25 });
        obs.observe(regiao);
        return () => obs.disconnect();
    }, []);
}
const LINHA = "aurea-linha-da-media";
function naTela(el) {
    const r = el.getBoundingClientRect(), s = el.ownerSVGElement?.getBoundingClientRect();
    return { x: r.left - (s?.left ?? 0), y: r.top - (s?.top ?? 0) };
}
export function LinhaQueAnda({ x1, y1, x2, y2, ...resto }) {
    const ref = useRef(null);
    const pintado = useRef(null);
    const x = Number(x1), y = Number(y1);
    useLayoutEffect(() => {
        const el = ref.current;
        if (!el)
            return;
        const grupo = el.parentNode instanceof SVGGElement ? el.parentNode : el;
        const medir = () => { if (el.isConnected)
            pintado.current = naTela(el); };
        for (const a of grupo.getAnimations())
            if (a.id === LINHA)
                a.cancel();
        const de = pintado.current, agora = naTela(el);
        let id = requestAnimationFrame(medir);
        if (!de || !Number.isFinite(x) || !Number.isFinite(y) || !podeAnimar(el))
            return () => cancelAnimationFrame(id);
        const dx = de.x - agora.x, dy = de.y - agora.y;
        const t = molaDoToken(el, "smooth");
        if (!t || (Math.abs(dx) < .5 && Math.abs(dy) < .5))
            return () => cancelAnimationFrame(id);
        const a = grupo.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }], { ...t, id: LINHA });
        const seguir = () => { medir(); if (a.playState === "running")
            id = requestAnimationFrame(seguir); };
        cancelAnimationFrame(id);
        id = requestAnimationFrame(seguir);
        return () => cancelAnimationFrame(id);
    }, [x, y]);
    if (![x1, y1, x2, y2].every(v => Number.isFinite(Number(v))))
        return null;
    return _jsx("line", { ref: ref, x1: x1, y1: y1, x2: x2, y2: y2, ...resto });
}
function useNasce(quadros) {
    const ref = useRef(null);
    useLayoutEffect(() => {
        const el = ref.current;
        if (!el || !podeAnimar(el))
            return;
        const t = molaDoToken(el, "smooth");
        if (t)
            el.animate(quadros, t);
    }, []);
    return ref;
}
const num = (p, k) => Number(p[k]);
export function FitaQueCresce(p) {
    const [sourceX, targetX, sourceY, targetY, sourceControlX, targetControlX, linkWidth] = ["sourceX", "targetX", "sourceY", "targetY", "sourceControlX", "targetControlX", "linkWidth"].map(k => num(p, k));
    const ref = useNasce([{ strokeWidth: "0" }, { strokeWidth: `${linkWidth}px` }]);
    const d = `M${sourceX},${sourceY} C${sourceControlX},${sourceY} ${targetControlX},${targetY} ${targetX},${targetY}`;
    return _jsx("path", { ref: ref, className: "chart-flow-link", d: d, style: { strokeWidth: linkWidth } });
}
export function NoQueCresce(p) {
    const [x, y, largura, altura] = ["x", "y", "width", "height"].map(k => num(p, k));
    const ref = useNasce([{ transform: "scaleY(0)" }, { transform: "none" }]);
    if (![x, y, largura, altura].every(Number.isFinite))
        return null;
    return _jsx("rect", { ref: ref, className: "chart-flow-node", x: x, y: y, width: largura, height: altura });
}
function pxDoToken(dentro, token) {
    const s = document.createElement("span");
    s.style.cssText = `position:absolute;visibility:hidden;inline-size:var(${token})`;
    dentro.append(s);
    const w = s.getBoundingClientRect().width;
    s.remove();
    return w;
}
export function ParticulasDoFluxo() {
    const tela = useRef(null);
    useLayoutEffect(() => {
        const cv = tela.current, box = cv?.parentElement;
        if (!box || !cv)
            return;
        const ctx = cv.getContext?.("2d");
        if (!ctx || !podeAnimar(box) || matchMedia("(forced-colors: active)").matches) {
            cv.hidden = true;
            return;
        }
        cv.hidden = false;
        const lento = tempoDaFolha(box, "slow", "standard");
        if (!lento) {
            cv.hidden = true;
            return;
        }
        const passo = pxDoToken(box, "--space-10"), vao = pxDoToken(box, "--space-20"), raio = pxDoToken(box, "--space-05");
        const vel = passo / lento.duration;
        let id = 0, ult = 0, andou = 0, visivel = true;
        const desenhar = () => {
            const r = box.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
            const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
            if (cv.width !== w || cv.height !== h) {
                cv.width = w;
                cv.height = h;
            }
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, r.width, r.height);
            box.querySelectorAll("path.chart-flow-link").forEach((p, i) => {
                const L = p.getTotalLength();
                if (!(L > 0))
                    return;
                const m = p.getScreenCTM();
                if (!m)
                    return;
                const n = Math.max(1, Math.round(L / vao)), entre = L / n;
                const cs = getComputedStyle(p);
                ctx.fillStyle = cs.stroke;
                const espessura = parseFloat(cs.strokeWidth) || 0;
                const rr = Math.min(raio, Math.max(espessura / 2, raio / 2));
                for (let k = 0; k < n; k++) {
                    const d = (andou + k * entre + i * passo * .7) % L;
                    const pt = p.getPointAtLength(d);
                    const x = m.a * pt.x + m.c * pt.y + m.e - r.left, y = m.b * pt.x + m.d * pt.y + m.f - r.top;
                    ctx.beginPath();
                    ctx.arc(x, y, rr, 0, Math.PI * 2);
                    ctx.fill();
                }
            });
        };
        const quadro = (t) => {
            id = 0;
            if (!visivel || document.hidden) {
                ult = 0;
                return;
            }
            if (ult)
                andou += vel * Math.min(t - ult, 64);
            ult = t;
            desenhar();
            id = requestAnimationFrame(quadro);
        };
        const seguir = () => { if (!id && visivel && !document.hidden)
            id = requestAnimationFrame(quadro); };
        const io = typeof IntersectionObserver === "function" ? new IntersectionObserver(([e]) => { visivel = !!e?.isIntersecting; seguir(); }) : null;
        io?.observe(box);
        document.addEventListener("visibilitychange", seguir);
        seguir();
        return () => { cancelAnimationFrame(id); io?.disconnect(); document.removeEventListener("visibilitychange", seguir); };
    }, []);
    return _jsx("canvas", { ref: tela, className: "chart-flow-particles", "aria-hidden": "true" });
}
export const comZeros = (texto) => texto.replace(/[0-9]/g, "0");
export function ContagemQueComeca({ valor, render }) {
    const ref = useRef(null);
    const [fase, setFase] = React.useState("pronto");
    useLayoutEffect(() => {
        const el = ref.current;
        if (!el || typeof IntersectionObserver !== "function" || !podeAnimar(el))
            return;
        setFase("espera");
        const obs = new IntersectionObserver(([e]) => {
            if (!e?.isIntersecting)
                return;
            obs.disconnect();
            const kpi = el.closest(".kpi"), pai = kpi?.parentElement;
            const irmaos = pai ? [...pai.querySelectorAll(":scope > .kpi")].filter(k => k.querySelector("[data-count-up]")) : [];
            const passo = tempoDaFolha(el, "fast", "standard")?.duration ?? 0;
            const atraso = Math.max(0, irmaos.indexOf(kpi)) * passo;
            const mola = molaDoToken(el, "smooth");
            if (mola)
                el.animate([{ transform: "translateY(var(--space-2))", opacity: 0 }, { transform: "none", opacity: 1 }], { ...mola, delay: atraso, fill: "backwards" });
            setTimeout(() => setFase("zero"), atraso);
        }, { threshold: .5 });
        obs.observe(el);
        return () => obs.disconnect();
    }, []);
    useLayoutEffect(() => { if (fase !== "zero")
        return; const id = requestAnimationFrame(() => setFase("conta")); return () => cancelAnimationFrame(id); }, [fase]);
    const zeros = comZeros(valor);
    return _jsx("span", { ref: ref, className: "kpi-count", "data-count-up": "", children: fase === "espera" ? _jsxs(_Fragment, { children: [_jsx("span", { className: "sr-only", children: valor }), _jsx("span", { "aria-hidden": "true", children: render(zeros) })] })
            : render(fase === "zero" ? zeros : valor) });
}
export function useTrilhaQueSeDesenha(ref) {
    useLayoutEffect(() => {
        const ol = ref.current;
        if (!ol || typeof IntersectionObserver !== "function" || !podeAnimar(ol))
            return;
        const firme = molaDoToken(ol, "firm"), suave = molaDoToken(ol, "smooth");
        if (!firme || !suave)
            return;
        const passo = (tempoDaFolha(ol, "fast", "standard")?.duration ?? 0) / 2;
        let fila = 0, ultimo = 0;
        const entrar = (li) => {
            const agora = performance.now();
            if (agora - ultimo > passo * 8)
                fila = 0;
            ultimo = agora;
            const atraso = Math.min(fila++, 6) * passo;
            const marca = li.querySelector(":scope > .timeline-dot, :scope > .timeline-icon");
            if (marca)
                marca.animate([{ scale: ".4", opacity: 0 }, { scale: "1", opacity: 1 }], { ...firme, delay: atraso, fill: "backwards" });
            if (li.nextElementSibling)
                li.animate([{ transform: "scaleY(0)" }, { transform: "none" }], { ...suave, delay: atraso, pseudoElement: "::before", fill: "backwards" });
        };
        const tela = window.innerHeight || document.documentElement.clientHeight;
        const depois = [];
        for (const li of ol.children) {
            const r = li.getBoundingClientRect();
            if (r.bottom > 0 && r.top < tela)
                entrar(li);
            else
                depois.push(li);
        }
        if (!depois.length)
            return;
        const obs = new IntersectionObserver(es => { for (const e of es) {
            if (!e.isIntersecting)
                continue;
            obs.unobserve(e.target);
            entrar(e.target);
        } }, { threshold: 0 });
        for (const li of depois)
            obs.observe(li);
        return () => obs.disconnect();
    }, []);
}
function ateAOrigem(el, origem) {
    const a = el.getBoundingClientRect(), b = origem.getBoundingClientRect();
    if (!a.width || !a.height)
        return "none";
    return `translate(${b.left - a.left}px,${b.top - a.top}px) scale(${b.width / a.width},${b.height / a.height})`;
}
export function useJanelaQueNasce(origem, aberto) {
    const janela = useRef(null);
    const ref = React.useCallback((el) => {
        janela.current = el;
        const o = origem?.current;
        if (!el || !o || !podeAnimar(el))
            return;
        const suave = molaDoToken(el, "smooth"), base = tempoDaFolha(el, "base", "standard");
        if (!suave || !base)
            return;
        el.setAttribute("data-origin", "");
        el.style.transformOrigin = "0 0";
        el.animate([{ transform: ateAOrigem(el, o) }, { transform: "none" }], suave);
        for (const f of el.children)
            f.animate([{ opacity: 0 }, { opacity: 1 }], { ...base, delay: suave.duration * .35, fill: "backwards" });
    }, [origem]);
    useLayoutEffect(() => {
        if (aberto)
            return;
        const el = janela.current, o = origem?.current;
        if (!el || !o || !el.isConnected || !el.hasAttribute("data-origin") || !podeAnimar(el))
            return;
        const firme = molaDoToken(el, "firm"), rapido = tempoDaFolha(el, "fast", "standard");
        if (!firme || !rapido)
            return;
        for (const f of el.children)
            f.animate([{ opacity: 1 }, { opacity: 0 }], { ...rapido, fill: "forwards" });
        el.animate([{ transform: "none" }, { transform: ateAOrigem(el, o) }], { ...firme, fill: "forwards" });
    }, [aberto]);
    return ref;
}
