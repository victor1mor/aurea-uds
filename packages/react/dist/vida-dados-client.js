"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { useLayoutEffect, useRef } from "react";
import { abrirAltura, jaMexeu, molaDoToken, podeAnimar, subirDoBorrao, tempoDaFolha, useLarguraComMola } from "./vida-client.js";
import { MOLAS } from "./molas.js";
import { useTrilhaQueSeDesenha } from "./vida-graficos-client.js";
export function curvaDaMola(nome) {
    const partes = MOLAS[nome].easing.trim().replace(/^linear\(/, "").replace(/\)$/, "").split(",").map(p => p.trim().split(/\s+/));
    const pts = partes.map(([v, pc]) => ({ v: parseFloat(v), x: pc != null ? parseFloat(pc) / 100 : null }));
    if (pts.length < 2)
        return t => t;
    if (pts[0].x == null)
        pts[0].x = 0;
    if (pts[pts.length - 1].x == null)
        pts[pts.length - 1].x = 1;
    for (let i = 1; i < pts.length; i++) {
        if (pts[i].x != null) {
            pts[i].x = Math.max(pts[i].x, pts[i - 1].x);
            continue;
        }
        let j = i;
        while (pts[j].x == null)
            j++;
        const a = pts[i - 1].x, b = pts[j].x;
        for (let k = i; k < j; k++)
            pts[k].x = a + (b - a) * (k - i + 1) / (j - i + 1);
    }
    return (t) => {
        if (t <= 0)
            return pts[0].v;
        if (t >= 1)
            return pts[pts.length - 1].v;
        let i = 1;
        while (i < pts.length - 1 && pts[i].x < t)
            i++;
        const p = pts[i - 1], q = pts[i];
        const dx = q.x - p.x;
        return dx <= 0 ? q.v : p.v + (q.v - p.v) * (t - p.x) / dx;
    };
}
const ANIMACAO = "aurea-linha";
export function useLinhasQueDeslizam(ref, seletor, quadro) {
    const antes = useRef(null);
    const quadroAntes = useRef(quadro);
    useLayoutEffect(() => {
        const raiz = ref.current;
        if (!raiz)
            return;
        const mudouDeQuadro = quadroAntes.current !== quadro;
        quadroAntes.current = quadro;
        const todas = raiz.querySelectorAll(seletor);
        if (todas.length > 200) {
            antes.current = null;
            return;
        }
        const linhas = [...todas].filter(l => l.offsetParent !== null);
        const mapa = antes.current;
        const novo = new WeakMap();
        for (const l of linhas)
            novo.set(l, l.offsetTop);
        antes.current = novo;
        if (!mapa || mudouDeQuadro || !jaMexeu() || !podeAnimar(raiz))
            return;
        const continuam = linhas.filter(l => mapa.has(l));
        if (!continuam.length)
            return;
        const mola = molaDoToken(raiz, "firm"), entra = tempoDaFolha(raiz, "base", "standard");
        if (!mola)
            return;
        for (const l of linhas) {
            const de = mapa.get(l);
            if (de == null) {
                if (entra)
                    l.animate([{ opacity: 0 }, { opacity: 1 }], entra);
                continue;
            }
            const d = de - l.offsetTop;
            if (Math.abs(d) < 1)
                continue;
            for (const a of l.getAnimations?.() ?? [])
                if (a.id === ANIMACAO)
                    a.cancel();
            l.animate([{ transform: `translateY(${d}px)` }, { transform: "none" }], { ...mola, id: ANIMACAO });
        }
    });
}
export function abrirPasta(grupo) {
    if (!grupo || !jaMexeu() || !podeAnimar(grupo))
        return;
    const mola = molaDoToken(grupo, "smooth"), passo = tempoDaFolha(grupo, "fast", "standard");
    if (!mola)
        return;
    const parar = abrirAltura(grupo);
    [...grupo.querySelectorAll(":scope > .tree-item")].forEach((f, i) => {
        f.animate([{ opacity: 0, transform: "translateY(calc(-1 * var(--space-1)))" }, { opacity: 1, transform: "none" }], { ...mola, delay: passo ? Math.min(i, 6) * passo.duration / 6 : 0, fill: "backwards" });
    });
    return parar;
}
export const refDaPasta = (el) => abrirPasta(el);
export function TendenciaQueEntra({ chave, direcao, className, children }) {
    const ref = useRef(null);
    const antes = useRef(chave);
    useLarguraComMola(ref, chave);
    useLayoutEffect(() => {
        const de = antes.current;
        antes.current = chave;
        const el = ref.current;
        if (de === chave || !el || !podeAnimar(el))
            return;
        const mola = molaDoToken(el, "smooth");
        if (!mola)
            return;
        const lado = direcao === "down" ? "-1" : "1";
        el.animate([{ transform: `translateY(calc(var(--space-2) * ${lado}))`, opacity: 0, filter: "blur(5px)" }, { transform: "none", opacity: 1, filter: "blur(0)" }], mola);
    }, [chave]);
    return _jsx("small", { ref: ref, className: className, children: children });
}
export function TrilhaQueRecebe({ className, estilo, children }) {
    const ref = useRef(null);
    useTrilhaQueSeDesenha(ref);
    const antes = useRef(null);
    useLayoutEffect(() => {
        const ol = ref.current;
        if (!ol)
            return;
        const itens = [...ol.children];
        const textos = itens.map(i => i.textContent ?? "");
        const de = antes.current;
        antes.current = textos;
        if (!de || textos.length <= de.length || !jaMexeu() || !podeAnimar(ol))
            return;
        const k = textos.length - de.length;
        const noTopo = de.every((t, i) => t === textos[i + k]), noFim = de.every((t, i) => t === textos[i]);
        if (noTopo) {
            const novos = itens.slice(0, k);
            const altura = itens[k].offsetTop - itens[0].offsetTop;
            novos.forEach(n => subirDoBorrao(n));
            const mola = molaDoToken(ol, "smooth");
            if (!mola)
                return;
            for (const resto of itens.slice(k))
                resto.animate([{ transform: `translateY(${-altura}px)` }, { transform: "none" }], mola);
        }
        else if (noFim)
            itens.slice(de.length).forEach(n => subirDoBorrao(n));
    });
    return _jsx("ol", { ref: ref, className: className, "data-timeline-style": estilo, children: children });
}
