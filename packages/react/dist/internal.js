"use client";
import React, { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { molaDoToken } from "./vida-client.js";
import { Toast as BaseToast } from "@base-ui/react/toast";
import { defaultStrings, defaultSpriteUrl, reduzMovimento } from "./pure.js";
export { cx, fundirRender, defaultStrings, ptBR, defaultSpriteUrl, universalStates, stateSeverity } from "./pure.js";
export const controlesRotulaveis = new WeakSet();
export const controlesQueRecebemOErro = new WeakSet();
export const StringsContext = createContext(defaultStrings);
export const useAureaStrings = () => useContext(StringsContext);
export const SpriteContext = createContext(defaultSpriteUrl);
export const useSpriteUrl = () => useContext(SpriteContext);
export const ThemeContext = createContext({ theme: undefined, preference: undefined, setTheme: () => { }, toggleTheme: () => { } });
export const useTheme = () => useContext(ThemeContext);
export const DensityContext = createContext({ density: undefined, setDensity: () => { } });
export const useDensity = () => useContext(DensityContext);
export const DentroDoProviderContext = createContext(false);
export const avisosAncorados = BaseToast.createToastManager();
export const PortalContext = createContext(undefined);
export const usePortalContainer = () => useContext(PortalContext);
export { reduzMovimento };
export function tempoDoToken(el, duracao, curva) {
    const cs = getComputedStyle(el);
    const d = cs.getPropertyValue(duracao).trim(), easing = cs.getPropertyValue(curva).trim();
    const duration = d.endsWith("ms") ? parseFloat(d) : d.endsWith("s") ? parseFloat(d) * 1000 : NaN;
    return Number.isFinite(duration) && duration > 0 && easing ? { duration, easing } : null;
}
const ANIMACAO = "aurea-movimento";
export function useDeslize(ref, seletor, chave, { manterFundo = false } = {}) {
    const anterior = useRef(null);
    const emCurso = useRef(null);
    React.useLayoutEffect(() => () => { emCurso.current?.(); }, []);
    React.useLayoutEffect(() => {
        const raiz = ref.current;
        if (!raiz)
            return;
        const novo = raiz.querySelector(seletor);
        const velho = anterior.current;
        anterior.current = novo;
        const corrente = emCurso.current;
        emCurso.current = null;
        const de = corrente ? corrente() : velho && velho !== novo && velho.isConnected ? velho.getBoundingClientRect() : null;
        if (!novo || !de || !de.width || reduzMovimento() || typeof novo.animate !== "function")
            return;
        const tempo = molaDoToken(raiz, "firm");
        if (!tempo)
            return;
        const para = novo.getBoundingClientRect();
        if (!para.width)
            return;
        const cs = getComputedStyle(novo), fio = getComputedStyle(novo, "::after");
        const passagem = document.createElement("span");
        passagem.className = "selection-indicator";
        passagem.setAttribute("aria-hidden", "true");
        Object.assign(passagem.style, { left: "0px", top: "0px", borderRadius: cs.borderRadius, backgroundColor: cs.backgroundColor,
            backgroundImage: cs.backgroundImage, boxShadow: cs.boxShadow });
        if (fio.content && fio.content !== "none" && fio.content !== "normal" && fio.display !== "none") {
            const linha = document.createElement("span");
            Object.assign(linha.style, { left: fio.left, right: fio.right, bottom: fio.bottom, height: fio.height,
                borderRadius: fio.borderRadius, backgroundColor: fio.backgroundColor });
            passagem.append(linha);
        }
        const antes = { position: raiz.style.position, isolation: raiz.style.isolation };
        if (getComputedStyle(raiz).position === "static")
            raiz.style.position = "relative";
        raiz.style.isolation = "isolate";
        const rr = raiz.getBoundingClientRect();
        const quadro = (r) => ({ transform: `translate(${r.left - rr.left - raiz.clientLeft + raiz.scrollLeft}px,${r.top - rr.top - raiz.clientTop + raiz.scrollTop}px)`,
            width: `${r.width}px`, height: `${r.height}px` });
        const pintura = ["background-color", "background-image", "box-shadow"].map(p => [p, novo.style.getPropertyValue(p), novo.style.getPropertyPriority(p)]);
        if (!manterFundo)
            for (const [p] of pintura)
                novo.style.setProperty(p, p === "background-color" ? "transparent" : "none", "important");
        novo.setAttribute("data-sliding", "");
        raiz.prepend(passagem);
        const a = passagem.animate([quadro(de), quadro(para)], { ...tempo, fill: "forwards", id: ANIMACAO });
        let feito = false;
        const encerra = () => {
            const onde = passagem.getBoundingClientRect();
            if (feito)
                return onde;
            feito = true;
            a.cancel();
            passagem.remove();
            if (!manterFundo)
                for (const [p, v, pr] of pintura) {
                    if (v)
                        novo.style.setProperty(p, v, pr);
                    else
                        novo.style.removeProperty(p);
                }
            if (!novo.getAttribute("style"))
                novo.removeAttribute("style");
            novo.removeAttribute("data-sliding");
            raiz.style.position = antes.position;
            raiz.style.isolation = antes.isolation;
            if (!raiz.getAttribute("style"))
                raiz.removeAttribute("style");
            if (emCurso.current === encerra)
                emCurso.current = null;
            return onde;
        };
        emCurso.current = encerra;
        a.onfinish = () => { encerra(); };
    }, [chave]);
}
export const moverPelaMao = Symbol("moverPelaMao");
export function useReorder({ count, order, onReorder, rowSelector, handleSelector }) {
    const s = useAureaStrings();
    const ref = useRef(null);
    const [pego, setPego] = useState(null);
    const [foco, setFoco] = useState(null);
    const [aviso, setAviso] = useState("");
    const origem = useRef(null);
    const arrasto = useRef(null);
    const mao = useRef(null);
    const antes = useRef(null);
    const anuncia = (verbo, i) => setAviso(`${verbo}: ${i + 1} ${s.positionOf} ${count}`);
    const alcas = () => [...(ref.current?.querySelectorAll(handleSelector) ?? [])];
    const linhas = () => [...(ref.current?.querySelectorAll(rowSelector) ?? [])];
    const seguir = (m) => { m.linha.style.translate = `0 ${m.y - m.y0 - (m.linha.offsetTop - m.topo0)}px`; };
    useEffect(() => { if (foco !== null) {
        alcas()[foco]?.focus();
        setFoco(null);
    } }, [foco, order]);
    useLayoutEffect(() => {
        const m = mao.current;
        if (m)
            seguir(m);
        const mapa = antes.current;
        antes.current = null;
        if (!mapa || !ref.current || reduzMovimento())
            return;
        const tempo = tempoDoToken(ref.current, "--duration-base", "--ease-emphasized");
        if (!tempo)
            return;
        for (const l of linhas()) {
            if (m && l === m.linha)
                continue;
            const de = mapa.get(l);
            if (de == null || typeof l.animate !== "function")
                continue;
            for (const a of l.getAnimations?.() ?? [])
                if (a.id === ANIMACAO)
                    a.cancel();
            const d = de - l.getBoundingClientRect().top;
            if (Math.abs(d) >= 1)
                l.animate([{ transform: `translateY(${d}px)` }, { transform: "none" }], { ...tempo, id: ANIMACAO });
        }
    }, [order]);
    const mover = (de, para) => {
        if (para >= 0 && para < count && de !== para) {
            antes.current = new Map(linhas().map(l => [l, l.getBoundingClientRect().top]));
            onReorder(de, para);
        }
    };
    const teclado = (e, i) => {
        if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            if (pego === null) {
                origem.current = i;
                setPego(i);
                anuncia(s.sortableGrabbed, i);
            }
            else {
                setPego(null);
                origem.current = null;
                anuncia(s.sortableDropped, i);
            }
            return;
        }
        if (pego === null)
            return;
        if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
            const para = i + (e.key === "ArrowUp" ? -1 : 1);
            if (para < 0 || para >= count)
                return;
            mover(i, para);
            setPego(para);
            setFoco(para);
            anuncia(s.sortableMoved, para);
        }
        else if (e.key === "Escape") {
            e.preventDefault();
            const volta = origem.current;
            if (volta !== null && volta !== i) {
                mover(i, volta);
                setFoco(volta);
            }
            setPego(null);
            origem.current = null;
            anuncia(s.sortableCanceled, volta ?? i);
        }
    };
    const ponteiroMove = (e) => {
        const de = arrasto.current;
        if (de === null)
            return;
        const m = mao.current;
        if (m) {
            m.y = e.clientY;
            seguir(m);
        }
        const lista = ref.current;
        if (!lista)
            return;
        const ls = linhas();
        const caixa = lista.getBoundingClientRect();
        const zero = ls[0]?.offsetParent === lista ? caixa.top + lista.clientTop - lista.scrollTop : caixa.top - lista.offsetTop;
        const achado = ls.findIndex(l => e.clientY < zero + l.offsetTop + l.offsetHeight / 2);
        const para = achado === -1 ? ls.length - 1 : achado;
        if (para !== de) {
            mover(de, para);
            arrasto.current = para;
            setPego(para);
        }
    };
    const pousa = () => {
        const m = mao.current;
        mao.current = null;
        if (!m)
            return;
        const d = m.y - m.y0 - (m.linha.offsetTop - m.topo0);
        m.linha.style.translate = "";
        if (!m.linha.getAttribute("style"))
            m.linha.removeAttribute("style");
        const fim = () => m.linha.removeAttribute("data-dragging");
        const tempo = ref.current && !reduzMovimento() && typeof m.linha.animate === "function" ? tempoDoToken(ref.current, "--duration-base", "--ease-emphasized") : null;
        if (!tempo || Math.abs(d) < 1) {
            fim();
            return;
        }
        const a = m.linha.animate([{ transform: `translateY(${d}px)` }, { transform: "none" }], { ...tempo, id: ANIMACAO });
        a.onfinish = fim;
        a.oncancel = fim;
    };
    const ponteiroSolta = () => {
        if (arrasto.current === null)
            return;
        pousa();
        anuncia(s.sortableDropped, arrasto.current);
        arrasto.current = null;
        setPego(null);
    };
    const ponteiroBaixo = (e, i) => {
        if (e.pointerType === "mouse" && e.button !== 0)
            return;
        e.currentTarget.setPointerCapture(e.pointerId);
        arrasto.current = i;
        setPego(i);
        const linha = e.currentTarget.closest(rowSelector);
        if (linha) {
            for (const a of linha.getAnimations?.() ?? [])
                if (a.id === ANIMACAO)
                    a.finish();
            linha.setAttribute("data-dragging", "");
            mao.current = { linha, y0: e.clientY, topo0: linha.offsetTop, y: e.clientY };
        }
    };
    const moverEDizer = (de, para) => { if (para < 0 || para >= count)
        return; mover(de, para); setFoco(para); anuncia(s.sortableMoved, para); };
    return { ref, grabbed: pego, announcement: aviso, onHandleKeyDown: teclado, onHandlePointerDown: ponteiroBaixo, onPointerMove: ponteiroMove, onPointerUp: ponteiroSolta,
        [moverPelaMao]: moverEDizer };
}
export function avisarSeJaQuebrou(img) {
    if (!img?.complete || img.naturalWidth || !(img.hasAttribute("src") || img.hasAttribute("srcset")))
        return;
    const era = img.getAttribute("src");
    let veio = false;
    img.addEventListener("error", () => { veio = true; }, { once: true });
    img.decode?.().catch(() => setTimeout(() => { if (!veio && img.isConnected && img.complete && !img.naturalWidth && img.getAttribute("src") === era)
        img.dispatchEvent(new Event("error")); }));
}
