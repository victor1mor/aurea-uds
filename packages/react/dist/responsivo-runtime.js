"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ESCALA, ESCALA_CONTAINER, PONTOS_DESC, PONTOS_CONTAINER_DESC } from "./escala.js";
import { cx, valorBase } from "./pure.js";
const ContainerAurea = createContext(null);
export function ContainerScope({ children, className, ...props }) {
    const ref = useRef(null);
    return _jsx(ContainerAurea.Provider, { value: ref, children: _jsx("div", { ref: ref, className: cx("container-scope", className), ...props, children: children }) });
}
const temMatchMedia = () => typeof window !== "undefined" && typeof window.matchMedia === "function";
const mqls = new Map();
const mql = (px) => {
    const q = `(min-width:${px / 16}em)`;
    let m = mqls.get(q);
    if (!m) {
        m = window.matchMedia(q);
        mqls.set(q, m);
    }
    return m;
};
const interessadosVp = new Set();
let ouvindoVp = false;
const avisarTodos = () => { for (const f of interessadosVp)
    f(); };
function assinarViewport(avisar) {
    if (!temMatchMedia())
        return () => { };
    interessadosVp.add(avisar);
    if (!ouvindoVp) {
        for (const px of Object.values(ESCALA))
            mql(px).addEventListener("change", avisarTodos);
        ouvindoVp = true;
    }
    return () => { interessadosVp.delete(avisar); };
}
function pontoDaViewport() {
    if (!temMatchMedia())
        return null;
    for (const p of PONTOS_DESC)
        if (mql(ESCALA[p]).matches)
            return p;
    return null;
}
const inscritos = new Map();
let observer = null;
function observarElemento(el, avisar) {
    if (typeof ResizeObserver === "undefined")
        return () => { };
    if (!observer) {
        observer = new ResizeObserver((entradas) => {
            for (const e of entradas) {
                const largura = e.borderBoxSize?.[0]?.inlineSize ?? e.contentRect.width;
                for (const f of inscritos.get(e.target) ?? [])
                    f(largura);
            }
        });
    }
    let jogo = inscritos.get(el);
    if (!jogo) {
        jogo = new Set();
        inscritos.set(el, jogo);
        observer.observe(el);
    }
    jogo.add(avisar);
    return () => {
        jogo.delete(avisar);
        if (jogo.size === 0) {
            inscritos.delete(el);
            observer.unobserve(el);
        }
    };
}
function pontoDaLargura(largura) {
    for (const p of PONTOS_CONTAINER_DESC)
        if (largura >= ESCALA_CONTAINER[p])
            return p;
    return null;
}
function doMapa(mapa, alcancado, ordemDesc, base) {
    if (!alcancado)
        return base;
    let vendo = false;
    for (const p of ordemDesc) {
        if (p === alcancado)
            vendo = true;
        if (vendo && mapa[p] !== undefined)
            return mapa[p];
    }
    return base;
}
const semAssinatura = () => () => { };
export function useResponsiveValue(valor, padrao, ancora) {
    const base = (valorBase(valor) ?? padrao);
    const porViewport = typeof valor === "object" && valor !== null && valor.viewport ? valor.viewport : null;
    const porContainer = typeof valor === "object" && valor !== null && valor.container ? valor.container : null;
    const pontoVp = useSyncExternalStore(porViewport ? assinarViewport : semAssinatura, () => (porViewport ? pontoDaViewport() : null), () => null);
    const doContexto = useContext(ContainerAurea);
    const [largura, setLargura] = useState(null);
    useLayoutEffect(() => {
        if (!porContainer)
            return;
        const el = doContexto?.current ?? ancora?.current?.closest(".container-scope") ?? null;
        if (!el)
            return;
        setLargura(el.getBoundingClientRect().width);
        return observarElemento(el, setLargura);
    }, [porContainer, doContexto, ancora]);
    return useMemo(() => {
        if (porViewport)
            return doMapa(porViewport, pontoVp, PONTOS_DESC, base);
        if (porContainer)
            return doMapa(porContainer, largura === null ? null : pontoDaLargura(largura), PONTOS_CONTAINER_DESC, base);
        return base;
    }, [porViewport, porContainer, pontoVp, largura, base]);
}
export const useValorResponsivo = useResponsiveValue;
