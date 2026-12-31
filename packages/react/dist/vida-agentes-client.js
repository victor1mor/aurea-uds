"use client";
import { Fragment as _Fragment, jsx as _jsx } from "react/jsx-runtime";
import React, { useLayoutEffect, useRef } from "react";
import { abrirAltura, molaDoToken, podeAnimar, subirDoBorrao, tempoDaFolha } from "./vida-client.js";
export function juntarRef(...refs) {
    return (el) => { for (const r of refs) {
        if (typeof r === "function")
            r(el);
        else if (r)
            r.current = el;
    } };
}
const DESLIZE = "aurea-agente-linha";
export function useListaQueRecebe(ref, seletor, chegada, pisca = false, 
origem) {
    const antes = useRef(null);
    useLayoutEffect(() => {
        const raiz = ref.current;
        if (!raiz)
            return;
        const todas = raiz.querySelectorAll(`${seletor}:not([data-copia])`);
        if (todas.length > 200) {
            antes.current = null;
            return;
        }
        const itens = [...todas].filter(l => l.offsetParent !== null);
        const mapa = antes.current;
        const novo = new WeakMap();
        for (const l of itens)
            novo.set(l, l.offsetTop);
        antes.current = novo;
        if (!mapa || !podeAnimar(raiz))
            return;
        if (!itens.some(l => mapa.has(l)))
            return;
        const mola = molaDoToken(raiz, "firm");
        if (!mola)
            return;
        const chegaram = [];
        for (const l of itens) {
            const de = mapa.get(l);
            if (de == null) {
                chegaram.push(l);
                continue;
            }
            const d = de - l.offsetTop;
            if (Math.abs(d) < 1)
                continue;
            for (const a of l.getAnimations?.() ?? [])
                if (a.id === DESLIZE)
                    a.cancel();
            l.animate([{ transform: `translateY(${d}px)` }, { transform: "none" }], { ...mola, id: DESLIZE });
        }
        const de = origem?.current;
        for (const l of chegaram) {
            if (de?.isConnected && l === chegaram[0]) {
                voarDaOrigem(raiz, l, de);
                continue;
            }
            if (chegada === "altura")
                abrirAltura(l);
            else
                subirDoBorrao(l);
            if (pisca) {
                l.setAttribute("data-arrived", "");
                l.addEventListener("animationend", () => l.removeAttribute("data-arrived"), { once: true });
            }
        }
    });
}
export function useDetalhesQueAbrem(ref) {
    useLayoutEffect(() => {
        const raiz = ref.current;
        if (!raiz)
            return;
        const paradas = new Map();
        const aoAbrir = (e) => {
            const d = e.target;
            if (!(d instanceof HTMLDetailsElement) || !raiz.contains(d))
                return;
            paradas.get(d)?.cancel();
            paradas.delete(d);
            if (!d.open || !podeAnimar(d))
                return;
            const mola = molaDoToken(d, "smooth"), resumo = d.querySelector(":scope > summary");
            if (!mola || !resumo)
                return;
            const h1 = d.getBoundingClientRect().height, h0 = resumo.getBoundingClientRect().height;
            if (h1 - h0 < 1)
                return;
            const a = d.animate([{ height: `${h0}px`, overflow: "clip" }, { height: `${h1}px`, overflow: "clip" }], mola);
            paradas.set(d, a);
            const limpar = () => { if (paradas.get(d) === a)
                paradas.delete(d); };
            a.finished.then(limpar, limpar);
        };
        raiz.addEventListener("toggle", aoAbrir, true);
        return () => { raiz.removeEventListener("toggle", aoAbrir, true); paradas.forEach(a => a.cancel()); };
    }, []);
}
export function useEstadoQueTroca(ref, rotulo) {
    const antes = useRef(rotulo);
    const largura = useRef(null);
    const parar = useRef(null);
    if (rotulo !== antes.current && ref.current)
        largura.current = ref.current.getBoundingClientRect().width;
    useLayoutEffect(() => {
        const de = antes.current;
        antes.current = rotulo;
        const w0 = largura.current;
        largura.current = null;
        const el = ref.current;
        if (de === rotulo || !el || !podeAnimar(el))
            return;
        subirDoBorrao(el.querySelector(".status-label"));
        const w1 = el.getBoundingClientRect().width;
        const mola = molaDoToken(el, "smooth");
        if (w0 == null || !mola || Math.abs(w1 - w0) < 0.5)
            return;
        parar.current?.cancel();
        parar.current = el.animate([{ width: `${w0}px`, overflow: "clip" }, { width: `${w1}px`, overflow: "clip" }], mola);
    }, [rotulo]);
}
export function useDecisaoQueSobe(ref, decisao) {
    const antes = useRef(decisao);
    useLayoutEffect(() => {
        const de = antes.current;
        antes.current = decisao;
        if (de === decisao || !decisao)
            return;
        subirDoBorrao(ref.current?.querySelector(":scope > .alert"));
    }, [decisao]);
}
function voarDaOrigem(lista, linha, origem) {
    const mola = molaDoToken(lista, "smooth");
    const rl = lista.getBoundingClientRect(), rd = linha.getBoundingClientRect(), ro = origem.getBoundingClientRect();
    abrirAltura(linha);
    if (!mola)
        return;
    const copia = linha.cloneNode(true);
    copia.setAttribute("data-copia", "");
    copia.setAttribute("aria-hidden", "true");
    copia.removeAttribute("style");
    const fim = `${rd.left - rl.left}px ${rd.top - rl.top}px`, inicio = `${ro.left - rl.left}px ${ro.top - rl.top}px`;
    Object.assign(copia.style, { position: "absolute", left: "0", top: "0", inlineSize: `${rd.width}px`,
        translate: fim, pointerEvents: "none", margin: "0", zIndex: "1" });
    const posicao = getComputedStyle(lista).position;
    if (posicao === "static")
        lista.style.position = "relative";
    lista.append(copia);
    const a = copia.animate([{ translate: inicio, opacity: 1 }, { translate: fim, opacity: 1, offset: .85 }, { translate: fim, opacity: 0 }], mola);
    const b = linha.animate([{ opacity: 0 }, { opacity: 0, offset: .8 }, { opacity: 1 }], mola);
    const limpar = () => { copia.remove(); b.cancel(); if (posicao === "static")
        lista.style.removeProperty("position"); if (!lista.getAttribute("style"))
        lista.removeAttribute("style"); };
    a.finished.then(limpar, limpar);
}
export function usePontosQueSeApagam(ref, naoLidos) {
    const ultima = useRef(null);
    const antes = useRef(null);
    if (ultima.current !== null && ultima.current !== naoLidos && ref.current) {
        const r = ref.current.getBoundingClientRect();
        antes.current = [...ref.current.querySelectorAll(".event-item[data-unread] .event-unread")].map(p => {
            const q = p.getBoundingClientRect();
            return { id: p.closest(".event-item").dataset.eventId ?? "", x: q.left - r.left, y: q.top - r.top };
        });
    }
    useLayoutEffect(() => {
        const raiz = ref.current, velhos = antes.current, primeira = ultima.current === null;
        ultima.current = naoLidos;
        antes.current = null;
        if (primeira || !velhos || !podeAnimar(raiz))
            return;
        const ainda = new Set([...raiz.querySelectorAll(".event-item[data-unread]")].map(e => e.dataset.eventId));
        const apagados = velhos.filter(p => !ainda.has(p.id));
        if (apagados.length < 2)
            return;
        const t = tempoDaFolha(raiz, "slow", "standard");
        if (!t)
            return;
        const altura = raiz.scrollHeight, descida = t.duration * 2;
        const linha = document.createElement("span");
        linha.className = "event-sweep";
        linha.setAttribute("aria-hidden", "true");
        raiz.append(linha);
        const tirar = (el) => () => el.remove();
        linha.animate([{ translate: "0 0", opacity: 1 }, { translate: `0 ${altura}px`, opacity: 0 }], { duration: descida, easing: "linear" }).finished.then(tirar(linha), tirar(linha));
        for (const p of apagados) {
            const c = document.createElement("span");
            c.className = "event-unread";
            c.setAttribute("aria-hidden", "true");
            c.setAttribute("data-copia", "");
            Object.assign(c.style, { position: "absolute", left: `${p.x}px`, top: `${p.y}px`, margin: "0" });
            raiz.append(c);
            c.animate([{ opacity: 1, scale: "1" }, { opacity: 0, scale: ".4" }], { duration: t.duration, easing: t.easing, delay: descida * (p.y / Math.max(altura, 1)), fill: "backwards" })
                .finished.then(tirar(c), tirar(c));
        }
    }, [naoLidos]);
}
export function useConectoresDoRastro(ref, ligado) {
    const vistos = useRef(null);
    useLayoutEffect(() => {
        const ol = ref.current;
        if (!ol || !ligado) {
            vistos.current = null;
            return;
        }
        const linhas = [...ol.querySelectorAll(":scope > .trace-span")];
        const primeira = vistos.current === null, antes = vistos.current ?? new Set();
        const agora = new Set();
        const t = tempoDaFolha(ol, "slow", "standard");
        for (const li of linhas) {
            const elo = li.querySelector(".trace-link");
            if (!elo)
                continue;
            const pai = linhas[Number(elo.dataset.parent)];
            const id = li.dataset.spanId ?? "";
            agora.add(id);
            const trilho = li.querySelector(".trace-track"), trilhoPai = pai?.querySelector(".trace-track");
            if (!trilho || !trilhoPai)
                continue;
            const a = trilho.getBoundingClientRect(), b = trilhoPai.getBoundingClientRect();
            elo.style.blockSize = `${Math.max(0, (a.top + a.height / 2) - b.bottom)}px`;
            if (!primeira && !antes.has(id) && t && podeAnimar(elo))
                elo.animate([{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0)" }], t);
        }
        vistos.current = agora;
    });
}
export function useDestaqueDaSaude(ref, escolhido) {
    const ultimo = useRef(null);
    const antes = useRef(null);
    if (ultimo.current !== null && ultimo.current !== escolhido && ref.current)
        antes.current = ref.current.querySelector(".health-cell[data-selected]")?.getBoundingClientRect() ?? null;
    useLayoutEffect(() => {
        const ul = ref.current, de = antes.current, primeira = ultimo.current === null;
        ultimo.current = escolhido;
        antes.current = null;
        if (primeira || !ul || !de || !podeAnimar(ul))
            return;
        const alvo = ul.querySelector(".health-cell[data-selected]");
        if (!alvo)
            return;
        const mola = molaDoToken(ul, "firm");
        if (!mola)
            return;
        const r = ul.getBoundingClientRect(), para = alvo.getBoundingClientRect();
        const fundo = document.createElement("span");
        fundo.className = "health-highlight";
        fundo.setAttribute("aria-hidden", "true");
        ul.append(fundo);
        ul.setAttribute("data-gliding", "");
        const caixa = (q) => ({ translate: `${q.left - r.left}px ${q.top - r.top}px`, inlineSize: `${q.width}px`, blockSize: `${q.height}px` });
        const a = fundo.animate([caixa(de), caixa(para)], mola);
        const limpar = () => { fundo.remove(); ul.removeAttribute("data-gliding"); };
        a.finished.then(limpar, limpar);
    }, [escolhido]);
}
function sentidoDoNumero(de, para) {
    const n = (v) => typeof v === "number" ? v : typeof v === "string" && /\d/.test(v) ? parseFloat((/-\s*\d/.test(v) ? "-" : "") + v.replace(/[^\d.]/g, "")) : NaN;
    const a = n(de), b = n(para);
    return Number.isFinite(a) && Number.isFinite(b) && a !== b ? (b > a ? 1 : -1) : 0;
}
export function RotuloQueEntra({ chave, valor, children }) {
    const ref = useRef(null);
    const antes = useRef({ chave, valor });
    useLayoutEffect(() => {
        const de = antes.current;
        antes.current = { chave, valor };
        const el = ref.current;
        if (de.chave === chave || (typeof chave !== "string" && typeof chave !== "number") || !podeAnimar(el))
            return;
        const mola = molaDoToken(el, "smooth");
        if (!mola)
            return;
        const lado = sentidoDoNumero(de.valor, valor) === -1 ? "-1" : "1";
        el.animate([{ transform: `translateY(calc(var(--space-2) * ${lado}))`, opacity: 0, filter: "blur(5px)" }, { transform: "none", opacity: 1, filter: "blur(0)" }], mola);
    }, [chave]);
    return _jsx("span", { ref: ref, className: "muted", children: children });
}
export function TextoQueChega({ texto, ativo }) {
    const [pedacos, setPedacos] = React.useState([texto]);
    const ultimo = useRef(texto);
    const ref = useRef(null);
    useLayoutEffect(() => {
        const de = ultimo.current;
        ultimo.current = texto;
        if (!ativo) {
            setPedacos(p => p.length === 1 && p[0] === texto ? p : [texto]);
            return;
        }
        if (texto === de)
            return;
        if (de.length > 0 && texto.startsWith(de) && podeAnimar(ref.current))
            setPedacos(p => p.join("") === de ? [...p, texto.slice(de.length)] : [texto]);
        else
            setPedacos([texto]);
    }, [texto, ativo]);
    if (!ativo)
        return _jsx(_Fragment, { children: texto });
    const partes = pedacos.join("") === texto ? pedacos : [texto];
    return _jsx("span", { ref: ref, className: "message-text", children: partes.map((p, i) => i === 0 ? _jsx(React.Fragment, { children: p }, 0) : _jsx("span", { className: "message-chunk", children: p }, i)) });
}
