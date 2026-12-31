"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useLayoutEffect, useRef, useState } from "react";
import { molaDoToken, podeAnimar, tempoDaFolha, useLarguraComMola, NumeroQueRola, TextoQueTroca } from "./vida-client.js";
export function SeloQueTroca({ children, rola }) {
    const texto = useRef(null);
    const selo = useRef(null);
    selo.current = texto.current?.parentElement ?? null;
    useLarguraComMola(selo, children);
    return _jsx("span", { ref: el => { texto.current = el; selo.current = el?.parentElement ?? null; }, className: "badge-label", children: rola ? _jsx(NumeroQueRola, { children: children }) : _jsx(TextoQueTroca, { children: children }) });
}
export function AncoraDoSelo({ children, selo }) {
    const raiz = useRef(null);
    const tinha = useRef(!!selo);
    const ultimo = useRef(selo);
    const [saindo, setSaindo] = useState(null);
    if (selo)
        ultimo.current = selo;
    useLayoutEffect(() => {
        const antes = tinha.current;
        tinha.current = !!selo;
        const el = raiz.current;
        if (antes === !!selo || !el)
            return;
        if (selo) {
            setSaindo(null);
            const s = el.querySelector(":scope > .badge-overlay");
            if (!podeAnimar(s))
                return;
            const t = molaDoToken(s, "firm");
            if (!t)
                return;
            s.animate([{ scale: "0", opacity: 0 }, { scale: "1", opacity: 1 }], t);
        }
        else if (podeAnimar(el) && ultimo.current)
            setSaindo(ultimo.current);
    }, [!!selo]);
    useLayoutEffect(() => {
        const el = raiz.current;
        if (!saindo || !el)
            return;
        const s = el.querySelector(":scope > .badge-overlay");
        const t = s ? tempoDaFolha(s, "fast", "standard") : null;
        if (!s || !t) {
            setSaindo(null);
            return;
        }
        const a = s.animate([{ scale: "1", opacity: 1 }, { scale: "0", opacity: 0 }], { ...t, fill: "forwards" });
        let vivo = true;
        a.finished.then(() => { if (vivo)
            setSaindo(null); }, () => { });
        return () => { vivo = false; a.cancel(); };
    }, [saindo]);
    return _jsxs("span", { ref: raiz, className: "badge-anchor", children: [children, selo ?? (saindo && React.cloneElement(saindo, { "data-leaving": "" }))] });
}
export function PilhaDeRetratos({ children, className, label }) {
    const raiz = useRef(null);
    const antes = useRef(null);
    const el0 = raiz.current;
    if (el0) {
        const m = new Map();
        for (const f of Array.from(el0.children))
            m.set(f, f.getBoundingClientRect().left);
        antes.current = m;
    }
    const montou = useRef(false);
    useLayoutEffect(() => {
        const el = raiz.current, velhas = antes.current;
        antes.current = null;
        if (!montou.current) {
            montou.current = true;
            return;
        }
        if (!el || !velhas || !podeAnimar(el))
            return;
        const t = molaDoToken(el, "smooth");
        if (!t)
            return;
        for (const f of Array.from(el.children)) {
            const x0 = velhas.get(f);
            if (x0 === undefined) {
                f.animate([{ scale: ".5", opacity: 0 }, { scale: "1", opacity: 1 }], t);
                continue;
            }
            const dx = x0 - f.getBoundingClientRect().left;
            if (Math.abs(dx) > 0.5)
                f.animate([{ translate: `${dx}px 0` }, { translate: "0 0" }], t);
        }
    });
    const [dica, setDica] = useState(null);
    const aoPassar = (e) => {
        if (e.pointerType !== "mouse")
            return;
        const av = e.target.closest?.(".avatar:not(.avatar-count)");
        const el = raiz.current;
        if (!av || !el || !el.contains(av)) {
            setDica(null);
            return;
        }
        const nome = (av.querySelector("img")?.getAttribute("alt") || av.getAttribute("aria-label") || av.getAttribute("title") || av.textContent || "").trim();
        if (!nome) {
            setDica(null);
            return;
        }
        const r = av.getBoundingClientRect(), g = el.getBoundingClientRect();
        setDica(d => d && d.nome === nome ? d : { nome, x: r.left - g.left + r.width / 2 });
    };
    return _jsxs("div", { ref: raiz, role: "group", "aria-label": label, className: className, onPointerOver: aoPassar, onPointerLeave: () => setDica(null), children: [children, dica && _jsx("span", { className: "avatar-group-tip", "aria-hidden": "true", style: { left: `${dica.x}px` }, children: dica.nome })] });
}
