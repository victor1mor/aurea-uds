"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useRef } from "react";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { useDirection } from "@base-ui/react/direction-provider";
import { Autocomplete as BaseAutocomplete } from "@base-ui/react/autocomplete";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { useResponsiveValue } from "./responsivo-runtime.js";
import { juntarToque } from "./pure.js";
import { cx, fundirRender, useAureaStrings, usePortalContainer, useDeslize } from "./internal.js";
import { Kbd, ProgressCircle } from "./markup.js";
import { Icon } from "./system.js";
import { Button, IconButton } from "./actions.js";
import { Badge, Spinner } from "./feedback.js";
import { SearchField } from "./inputs.js";
import { useAlturaComMola, entrarDeLado, entrarDoBorrao, molaDoToken, tempoDaFolha, podeAnimar, useDestaqueQueDesliza, useLinhasQueDeslizam, abrirAltura, fecharAltura, useSobeQuandoMuda, NumeroQueRola, subirDoBorrao, animarMola, pxDoToken } from "./vida-client.js";
import { refDaPasta } from "./vida-dados-client.js";
import { useEscolhidoQueViaja } from "./vida-graficos-client.js";
import { Tooltip } from "./overlays.js";
import { Avatar } from "./identity-client.js";
const acesa = (st) => st === "done" || st === "active";
function useEtapasVivas(lista, estados, emPe, linhas, rtl) {
    const antes = useRef(null);
    const chave = estados.join(",");
    React.useLayoutEffect(() => {
        const velhos = antes.current;
        antes.current = estados;
        const raiz = lista.current;
        if (!velhos || !raiz || !podeAnimar(raiz))
            return;
        const encher = molaDoToken(raiz, "smooth"), firme = molaDoToken(raiz, "firm"), desenha = tempoDaFolha(raiz, "slow", "emphasized"), vez = tempoDaFolha(raiz, "fast", "standard");
        if (!encher || !firme || !desenha || !vez)
            return;
        const passos = [...raiz.querySelectorAll(":scope > .step")];
        const origem = emPe ? "top" : rtl ? "right" : "left";
        let k = 0;
        estados.forEach((st, n) => {
            const era = velhos[n];
            if (era === st)
                return;
            const el = passos[n];
            if (!el)
                return;
            const atraso = acesa(st) && !acesa(era) ? (k++) * vez.duration : 0;
            if (linhas && acesa(st) && !acesa(era) && n > 0) {
                const dono = emPe ? passos[n - 1] : el;
                dono?.animate([{ transform: emPe ? "scaleY(0)" : "scaleX(0)", transformOrigin: origem }, { transform: "none", transformOrigin: origem }], { ...encher, delay: atraso, fill: "backwards", pseudoElement: emPe ? "::after" : "::before" });
            }
            const bolinha = el.querySelector(".step-dot");
            if (st === "active" && bolinha)
                bolinha.animate([{ transform: "scale(.8)" }, { transform: "none" }], { ...firme, delay: atraso, fill: "backwards" });
            const visto = st === "done" ? bolinha?.querySelector(".icon") : null;
            if (visto)
                visto.animate([{ clipPath: rtl ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }], { ...desenha, duration: desenha.duration * 1.4, delay: atraso, fill: "backwards" });
        });
    }, [chave]);
}
export function Stepper({ items, label, variant = "default", orientation = "horizontal", leading, trailing, startContent: inicioAntigo, endContent: fimAntigo, doneIcon, errorIcon, className, children }) {
    const s = useAureaStrings();
    const startContent = leading ?? inicioAntigo, endContent = trailing ?? fimAntigo;
    const comPontas = variant === "path";
    const raizDaLista = useRef(null);
    const emPe = variant === "default" && orientation === "vertical";
    const rtlDoPasso = useDirection() === "rtl";
    useEtapasVivas(raizDaLista, items.map(it => it.state ?? "default"), emPe, variant === "default", rtlDoPasso);
    const notas = items.map(it => typeof it.optional === "string" || typeof it.optional === "number" ? String(it.optional) : "").join("\u0000");
    useAlturaComMola(raizDaLista, notas);
    const notasDeAntes = useRef(notas);
    React.useLayoutEffect(() => {
        const de = notasDeAntes.current.split("\u0000");
        notasDeAntes.current = notas;
        const raiz = raizDaLista.current;
        if (!raiz || de.join("\u0000") === notas)
            return;
        const passos = [...raiz.querySelectorAll(":scope > .step")];
        notas.split("\u0000").forEach((n, i) => { if (n && n !== de[i])
            subirDoBorrao(passos[i]?.querySelector(".step-optional")); });
    }, [notas]);
    const quadro = useRef(null);
    const atual = items.findIndex(it => it.state === "active");
    useAlturaComMola(quadro, atual);
    const atualDeAntes = useRef(atual);
    React.useLayoutEffect(() => {
        const de = atualDeAntes.current;
        atualDeAntes.current = atual;
        const el = quadro.current;
        if (!el || de === atual || de < 0 || atual < 0)
            return;
        const sentido = (atual > de ? 1 : -1) * (rtlDoPasso ? -1 : 1);
        for (const filho of el.children)
            entrarDeLado(filho, sentido, 0);
    }, [atual]);
    const lista = _jsxs("div", { ref: raizDaLista, role: "list", "aria-label": label ?? s.stepperLabel, className: cx("stepper", variant === "default" && orientation === "vertical" && "stepper-vertical", variant === "default" && className), style: comPontas ? { "--stepper-cols": items.length + (startContent != null ? 1 : 0) + (endContent != null ? 1 : 0) } : undefined, children: [comPontas && startContent != null && _jsx("div", { role: "listitem", className: "step-end step-end-start", children: startContent }), items.map((it, n) => {
                const st = it.state ?? "default";
                const marca = st === "done" && variant !== "path" && doneIcon !== false ? _jsx(Icon, { name: doneIcon ?? "check" }) : st === "error" && errorIcon !== false ? _jsx(Icon, { name: errorIcon ?? "x-circle" }) : n + 1;
                const miolo = variant === "bar" ? _jsx("span", { className: "sr-only", children: it.label }) : _jsxs(_Fragment, { children: [_jsx("span", { className: "step-dot", children: marca }), _jsx("strong", { children: it.label }), it.optional && _jsx("small", { className: "step-optional", children: it.optional })] });
                const toque = juntarToque(it.onPress, it.onClick);
                return _jsx("div", { role: "listitem", className: cx("step", st !== "default" && `step-${st}`, it.disabled && "step-disabled"), "aria-current": st === "active" ? "step" : undefined, children: it.disabled ? (it.href || toque || variant === "bar" ? _jsx("button", { type: "button", className: "step-trigger", "aria-disabled": "true", children: miolo }) : miolo)
                        : it.href ? _jsx("a", { className: "step-trigger", href: it.href, onClick: toque, children: miolo }) : toque || variant === "bar" ? _jsx("button", { type: "button", className: "step-trigger", onClick: toque, children: miolo }) : miolo }, n);
            }), comPontas && endContent != null && _jsx("div", { role: "listitem", className: "step-end", children: endContent })] });
    if (variant === "path")
        return _jsx("div", { className: cx("stepper-path", className), children: lista });
    if (variant === "bar")
        return _jsxs("div", { className: cx("stepper-bar", className), children: [startContent != null && _jsx("span", { className: "stepper-bar-label", children: startContent }), lista, endContent != null && _jsx("span", { className: "stepper-bar-count", role: "status", children: endContent })] });
    if (children != null)
        return _jsxs("div", { className: "stepper-with-panel", children: [lista, _jsx("div", { ref: quadro, className: "stepper-panel", children: children })] });
    return lista;
}
const assinaturaDaMigalha = (i) => `${typeof i.label === "string" || typeof i.label === "number" ? i.label : "·"}|${i.href ?? ""}`;
const pecasDaMigalha = (filhos, n) => n === 0 ? [filhos[0]] : [filhos[2 * n - 1], filhos[2 * n]];
function useMigalhasNovas(nav, items, rtl) {
    const antes = useRef(null);
    const agora = items.map(assinaturaDaMigalha);
    const chave = agora.join("\u0000");
    const ultima = useRef(chave);
    const lugares = useRef(null);
    if (chave !== ultima.current) {
        ultima.current = chave;
        const el = nav.current, velhas = antes.current;
        if (el && velhas) {
            const filhos = [...el.children], m = new Map();
            velhas.forEach((sig, n) => { const a = filhos[n === 0 ? 0 : 2 * n]; if (a && !m.has(sig))
                m.set(sig, a.getBoundingClientRect()); });
            lugares.current = m;
        }
    }
    React.useLayoutEffect(() => {
        const velhas = antes.current;
        antes.current = agora;
        const de = lugares.current;
        lugares.current = null;
        const el = nav.current;
        if (!velhas || !el)
            return;
        const filhos = [...el.children];
        const t = podeAnimar(el) ? molaDoToken(el, "smooth") : null;
        for (let n = 0; n < agora.length; n++) {
            const r0 = de?.get(agora[n]);
            if (r0 === undefined) {
                if (velhas[n] !== agora[n])
                    for (const a of pecasDaMigalha(filhos, n))
                        entrarDoBorrao(a, rtl ? 1 : -1);
                continue;
            }
            const migalha = filhos[n === 0 ? 0 : 2 * n];
            if (!migalha || !t)
                continue;
            const r1 = migalha.getBoundingClientRect(), dx = r0.left - r1.left, dy = r0.top - r1.top;
            if (Math.abs(dx) > .5 || Math.abs(dy) > .5)
                for (const a of pecasDaMigalha(filhos, n))
                    a?.animate([{ translate: `${dx}px ${dy}px` }, { translate: "0 0" }], t);
        }
    }, [chave]);
}
export function Breadcrumb({ items, label }) { const s = useAureaStrings(); const rtl = useDirection() === "rtl"; const nav = useRef(null); useMigalhasNovas(nav, items, rtl); return _jsx("nav", { ref: nav, className: "breadcrumb", "aria-label": label ?? s.breadcrumbLabel, children: items.map((i, n) => _jsxs(React.Fragment, { children: [n > 0 && _jsx(Icon, { name: rtl ? "caret-left" : "caret-right", size: "sm" }), " ", i.render ? fundirRender(i.render, { children: i.label }, "a") : i.href ? _jsx("a", { href: i.href, children: i.label }) : _jsx("strong", { "aria-current": "page", children: i.label })] }, n)) }); }
function painelAberto(raiz) {
    const id = raiz.querySelector(':scope > [role=tablist] [role=tab][aria-selected="true"]')?.getAttribute("aria-controls");
    const porId = id ? raiz.ownerDocument.getElementById(id) : null;
    if (porId && porId.parentElement === raiz)
        return porId;
    const visiveis = raiz.querySelectorAll(":scope > [role=tabpanel]:not([hidden])");
    return visiveis[visiveis.length - 1] ?? null;
}
export function Tabs({ tabs, value, onValueChange, onChange, label, orientation, activateOnFocus = true, loopFocus, panel = "card", variant = "primary", justify = "start" }) {
    const s = useAureaStrings();
    const ancora = useRef(null);
    const resolvida = useResponsiveValue(orientation, "horizontal", ancora);
    const lista = useRef(null);
    useDeslize(lista, ".tab[data-active]", value);
    const rtl = useDirection() === "rtl";
    useAlturaComMola(ancora, value, true, (raiz) => {
        const aberto = painelAberto(raiz), vao = parseFloat(getComputedStyle(raiz).rowGap) || 0;
        return [...raiz.querySelectorAll(":scope > [role=tabpanel]:not([hidden])")].filter(p => p !== aberto)
            .reduce((h, p) => { const e = getComputedStyle(p); return h - p.getBoundingClientRect().height - vao - (parseFloat(e.marginBlockStart) || 0) - (parseFloat(e.marginBlockEnd) || 0); }, raiz.getBoundingClientRect().height);
    });
    const abaAntes = useRef(value);
    React.useLayoutEffect(() => {
        const de = abaAntes.current;
        abaAntes.current = value;
        if (de === value)
            return;
        const i0 = tabs.findIndex(t => t.id === de), i1 = tabs.findIndex(t => t.id === value);
        if (i0 < 0 || i1 < 0)
            return;
        const painel = ancora.current ? painelAberto(ancora.current) : null;
        if (!painel)
            return;
        const lado = i1 > i0 ? 1 : -1;
        if (resolvida === "vertical")
            entrarDeLado(painel, 0, lado);
        else
            entrarDeLado(painel, rtl ? -lado : lado, 0);
    }, [value]);
    return _jsxs(BaseTabs.Root, { ref: ancora, value: value, onValueChange: v => juntarToque(onValueChange, onChange)?.(String(v)), orientation: resolvida, className: "tabs-root", children: [_jsx(BaseTabs.List, { ref: lista, "data-aurea-managed": "", className: cx("tabs", variant === "secondary" && "tabs-secondary", variant !== "secondary" && resolvida !== "vertical" && justify !== "start" && `tabs-justify-${justify}`), "aria-label": label ?? s.tabsLabel, activateOnFocus: activateOnFocus, loopFocus: loopFocus, children: tabs.map(t => _jsx(BaseTabs.Tab, { value: t.id, className: "tab", disabled: t.disabled, children: t.label }, t.id)) }), tabs.map(t => _jsx(BaseTabs.Panel, { value: t.id, className: panel === "plain" ? "tabs-panel" : "card card-inset", tabIndex: 0, children: t.content }, t.id))] });
}
function paginasVisiveis(page, total, siblings) {
    if (total <= 5 + siblings * 2)
        return Array.from({ length: total }, (_, i) => i + 1);
    const ini = Math.max(2, page - siblings), fim = Math.min(total - 1, page + siblings);
    const meio = Array.from({ length: fim - ini + 1 }, (_, i) => ini + i);
    return [1, ...(ini > 2 ? ["..."] : []), ...meio, ...(fim < total - 1 ? ["..."] : []), total];
}
const coresForcadas = () => typeof matchMedia === "function" && matchMedia("(forced-colors: active)").matches;
const SEM_RAIZ = { current: null };
export function Pagination({ page, total, onPageChange, variant = "numbers", summary, href, siblings = 1, label, className }) {
    const s = useAureaStrings();
    const numeros = useRef(null);
    useDeslize(coresForcadas() ? SEM_RAIZ : numeros, ".pagination-link.active", page);
    const paginaDeAntes = useRef(page);
    const sentido = Math.sign(page - paginaDeAntes.current);
    React.useLayoutEffect(() => { paginaDeAntes.current = page; }, [page]);
    const lista = numeros.current, casa = lista?.querySelector(":scope > li:nth-child(2)");
    const passo = lista && casa ? (casa.offsetWidth + (parseFloat(getComputedStyle(lista).columnGap) || 0)) * (getComputedStyle(lista).direction === "rtl" ? -1 : 1) : 0;
    useLinhasQueDeslizam(coresForcadas() ? SEM_RAIZ : numeros, page, ":scope > li", { entra: { x: sentido * passo, y: 0 } });
    if (variant === "compact")
        return _jsxs("nav", { className: cx("pagination", className), "aria-label": label ?? s.paginationLabel, children: [_jsx(Button, { variant: "ghost", size: "sm", disabled: page <= 1, onClick: () => onPageChange?.(page - 1), children: s.previous }), _jsxs(Badge, { variant: "primary", children: [page, " / ", total] }), _jsx(Button, { variant: "ghost", size: "sm", disabled: page >= total, onClick: () => onPageChange?.(page + 1), children: s.next })] });
    const item = (alvo, conteudo, { atual = false, nav, rotulo } = {}) => {
        const fora = alvo < 1 || alvo > total;
        const cls = cx("pagination-link", nav && "pagination-link-nav", atual && "active");
        const comuns = { className: cls, "aria-label": rotulo, "aria-current": atual ? "page" : undefined };
        if (href)
            return fora ? _jsx("a", { ...comuns, "aria-disabled": "true", children: conteudo })
                : _jsx("a", { ...comuns, href: href(alvo), onClick: onPageChange ? (e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                        e.preventDefault();
                        onPageChange(alvo);
                    } } : undefined, children: conteudo });
        return _jsx("button", { type: "button", ...comuns, disabled: fora, onClick: () => onPageChange?.(alvo), children: conteudo });
    };
    const rtl = useDirection() === "rtl";
    const anterior = item(page - 1, _jsxs(_Fragment, { children: [_jsx(Icon, { name: rtl ? "caret-right" : "caret-left", className: "pagination-nav-icon" }), _jsx("span", { children: s.previous })] }), { nav: "prev" });
    const proxima = item(page + 1, _jsxs(_Fragment, { children: [_jsx("span", { children: s.next }), _jsx(Icon, { name: rtl ? "caret-left" : "caret-right", className: "pagination-nav-icon" })] }), { nav: "next" });
    return _jsxs("nav", { className: cx("pagination", className), "aria-label": label ?? s.paginationLabel, children: [summary != null && _jsx("span", { className: "pagination-summary", children: summary }), _jsxs("ul", { ref: numeros, className: "pagination-content", children: [_jsx("li", { children: anterior }), variant === "numbers" && paginasVisiveis(page, total, siblings).map((p, i) => p === "..."
                        ? _jsx("li", { children: _jsx("span", { className: "pagination-ellipsis", "aria-hidden": "true", children: "\u2026" }) }, `e${i}`)
                        : _jsx("li", { children: item(p, p, { atual: p === page, rotulo: `${s.paginationPage} ${p}` }) }, p)), _jsx("li", { children: proxima })] })] });
}
export function TableOfContents({ items, current, label, progress, indicator = "line", className, ...props }) {
    const s = useAureaStrings();
    const meu = React.useRef(null);
    const observado = useSecaoEmVista(items, current === undefined, meu);
    const atual = current ?? observado;
    useDeslize(indicator === "segment" && !coresForcadas() ? meu : SEM_RAIZ, "a[aria-current]", atual);
    useTracoQueAnda(meu, indicator === "line" ? atual : undefined);
    const trilho = useRef(null);
    useLinhaDaLeitura(meu, trilho, indicator === "track" ? items : null);
    const [lido, setLido] = React.useState(0);
    const Rotulo = progress ? "div" : "p";
    React.useEffect(() => {
        if (!progress || typeof window === "undefined")
            return;
        const ler = () => {
            const alto = document.documentElement.scrollHeight - window.innerHeight;
            setLido(alto > 0 ? Math.round(Math.min(1, Math.max(0, window.scrollY / alto)) * 100) : 100);
        };
        ler();
        window.addEventListener("scroll", ler, { passive: true });
        window.addEventListener("resize", ler);
        return () => { window.removeEventListener("scroll", ler); window.removeEventListener("resize", ler); };
    }, [progress]);
    const refDele = props.ref;
    const { ref: _ignorado, ...resto } = props;
    return _jsxs("nav", { ref: n => { meu.current = n; if (typeof refDele === "function")
            refDele(n);
        else if (refDele)
            refDele.current = n; }, className: cx("toc", indicator === "segment" && "toc-segment", indicator === "track" && "toc-track", className), "aria-label": label ?? s.tocLabel, ...resto, children: [indicator === "track" && _jsxs("svg", { ref: trilho, className: "toc-track-line", "aria-hidden": "true", children: [_jsx("path", { className: "toc-track-base" }), _jsx("path", { className: "toc-track-fill" }), _jsx("circle", { className: "toc-track-tip" })] }), _jsxs(Rotulo, { className: cx("toc-label", progress && "toc-label-progress"), children: [progress
                        ? _jsx("span", { className: "toc-progress", "aria-hidden": "true", children: _jsx(ProgressCircle, { value: lido, size: "lg", label: label ?? s.tocLabel }) })
                        : _jsx("span", { className: "toc-label-icon", "aria-hidden": "true" }), label ?? s.tocLabel, progress && _jsxs("span", { className: "toc-progress-value", "aria-hidden": "true", children: [lido, "%"] })] }), items.map(i => _jsx("a", { href: `#${i.id}`, className: cx(i.sub && "toc-sub"), ...(i.id === atual ? { "aria-current": "true" } : {}), children: i.label }, i.id))] });
}
function useLinhaDaLeitura(nav, svg, items) {
    const ids = items ? items.map(i => i.id).join(" ") : null;
    React.useLayoutEffect(() => {
        const raiz = nav.current, desenho = svg.current;
        if (ids === null || !raiz || !desenho || typeof window === "undefined")
            return;
        const [base, cheio, ponta] = [...desenho.children];
        const lista = ids ? ids.split(" ") : [];
        let marcos = [], total = 0, p = 0, parar = null, quadro = 0;
        const token = (n) => pxDoToken(raiz, n);
        const pintar = (q) => {
            p = q;
            if (!total)
                return;
            const i = Math.min(marcos.length - 2, Math.max(0, Math.floor(q))), f = Math.min(1, Math.max(0, q - i));
            const L = q <= 0 ? 0 : marcos[i] + f * (marcos[i + 1] - marcos[i]);
            cheio.style.strokeDasharray = `${L} ${total + 1}`;
            const pt = typeof cheio.getPointAtLength === "function" ? cheio.getPointAtLength(L) : null;
            if (pt) {
                ponta.setAttribute("cx", String(pt.x));
                ponta.setAttribute("cy", String(pt.y));
            }
            ponta.style.opacity = L > 0 ? "1" : "0";
        };
        const medir = () => {
            const links = [...raiz.querySelectorAll(":scope > a")];
            if (!links.length)
                return;
            const recuo = token("--space-3"), degrau = token("--space-1"), grossura = token("--space-05");
            const rtl = getComputedStyle(raiz).direction === "rtl";
            const xs = links.map(a => {
                const ini = (parseFloat(getComputedStyle(a).paddingInlineStart) || 0) - recuo + grossura / 2;
                return rtl ? a.offsetLeft + a.offsetWidth - ini : a.offsetLeft + ini;
            });
            let x = xs[0], y = links[0].offsetTop, len = 0, d = `M${x} ${y}`;
            marcos = [0];
            links.forEach((a, i) => {
                const fim = a.offsetTop + a.offsetHeight, prox = xs[i + 1], dobra = prox !== undefined && Math.abs(prox - xs[i]) > .5;
                const ate = dobra ? fim - degrau : fim;
                len += Math.max(0, ate - y);
                y = ate;
                d += ` L${x} ${y}`;
                if (dobra) {
                    const y2 = links[i + 1].offsetTop + degrau;
                    len += Math.hypot(prox - x, y2 - y);
                    x = prox;
                    y = y2;
                    d += ` L${x} ${y}`;
                }
                else if (prox !== undefined) {
                    const y2 = links[i + 1].offsetTop;
                    len += Math.max(0, y2 - y);
                    y = y2;
                    d += ` L${x} ${y}`;
                }
                marcos.push(len);
            });
            total = len;
            base.setAttribute("d", d);
            cheio.setAttribute("d", d);
            const ultimo = links[links.length - 1];
            desenho.setAttribute("width", String(raiz.clientWidth));
            desenho.setAttribute("height", String(ultimo.offsetTop + ultimo.offsetHeight));
            pintar(p);
        };
        const alvo = () => {
            const titulos = lista.map(id => document.getElementById(id));
            if (!titulos.length)
                return 0;
            const linha = innerHeight / 4, maximo = document.documentElement.scrollHeight - innerHeight;
            if (maximo > 0 && scrollY >= maximo - 1)
                return titulos.length;
            const topos = titulos.map(t => t ? t.getBoundingClientRect().top : Infinity);
            let i = -1;
            topos.forEach((t, k) => { if (t <= linha)
                i = k; });
            if (i < 0)
                return 0;
            const prox = topos[i + 1] ?? (document.documentElement.scrollHeight - scrollY);
            return i + Math.min(1, Math.max(0, (linha - topos[i]) / Math.max(1, prox - topos[i])));
        };
        const seguir = () => { quadro = 0; const q = alvo(); if (Math.abs(q - p) < .001)
            return; parar?.(); parar = animarMola(p, q, "smooth", x => pintar(x), { eps: .001 }); };
        const aoRolar = () => { if (!quadro)
            quadro = requestAnimationFrame(seguir); };
        medir();
        p = alvo();
        pintar(p);
        const obs = typeof ResizeObserver === "function" ? new ResizeObserver(() => medir()) : null;
        obs?.observe(raiz);
        addEventListener("scroll", aoRolar, { passive: true });
        addEventListener("resize", aoRolar);
        return () => { parar?.(); cancelAnimationFrame(quadro); obs?.disconnect(); removeEventListener("scroll", aoRolar); removeEventListener("resize", aoRolar); };
    }, [ids]);
}
function useTracoQueAnda(nav, atual) {
    const antes = useRef(null);
    React.useLayoutEffect(() => {
        const raiz = nav.current;
        if (!raiz)
            return;
        const novo = atual === undefined ? null : raiz.querySelector("a[aria-current]");
        const velho = antes.current;
        antes.current = novo ? { el: novo, topo: novo.offsetTop, alto: novo.offsetHeight } : null;
        if (!novo || !velho || velho.el === novo || coresForcadas() || !podeAnimar(novo))
            return;
        const t = molaDoToken(novo, "firm");
        if (!t || !antes.current)
            return;
        const { topo, alto } = antes.current;
        if (!alto)
            return;
        novo.animate([{ transform: `translateY(${velho.topo - topo}px) scaleY(${velho.alto / alto})`, transformOrigin: "top" },
            { transform: "none", transformOrigin: "top" }], { ...t, pseudoElement: "::before" });
    }, [atual]);
}
function useSecaoEmVista(items, ligado, nav) {
    const [atual, setAtual] = React.useState(undefined);
    const ids = items.map(i => i.id).join(" ");
    React.useEffect(() => {
        if (!ligado)
            return;
        if (typeof IntersectionObserver === "undefined")
            return;
        const lista = ids ? ids.split(" ") : [];
        const alvos = lista.map(id => document.getElementById(id)).filter((e) => e !== null);
        if (!alvos.length)
            return;
        nav.current?.setAttribute("data-toc-spy", "react");
        setAtual(alvos[0].id);
        const visivel = new Map();
        const obs = new IntersectionObserver(entradas => {
            for (const e of entradas)
                visivel.set(e.target.id, e.isIntersecting);
            let achado = alvos[0].id;
            for (const alvo of alvos)
                if (visivel.get(alvo.id))
                    achado = alvo.id;
            setAtual(achado);
        }, { rootMargin: "0px 0px -75% 0px" });
        for (const alvo of alvos)
            obs.observe(alvo);
        return () => obs.disconnect();
    }, [ids, ligado]);
    return ligado ? atual : undefined;
}
const temFilhos = (node) => !!node.children?.length || !!node.hasChildren;
function flattenVisible(nodes, expanded, level = 1, parentId, acc = []) {
    for (const node of nodes) {
        acc.push({ node, level, parentId });
        if (node.children?.length && expanded.has(node.id))
            flattenVisible(node.children, expanded, level + 1, node.id, acc);
    }
    return acc;
}
export function TreeView({ items, defaultExpandedIds, onSelect, onExpand, selectedId, label, className }) {
    const s = useAureaStrings();
    const baseId = React.useId();
    const [expanded, setExpanded] = React.useState(() => new Set(defaultExpandedIds));
    const [selectedInterno, setSelected] = React.useState();
    const selected = selectedId !== undefined ? (selectedId ?? undefined) : selectedInterno;
    const [carregando, setCarregando] = React.useState(() => new Set());
    const [active, setActive] = React.useState(() => items[0]?.id);
    const rootRef = React.useRef(null);
    const rtl = useDirection() === "rtl";
    useEscolhidoQueViaja(rootRef, selected, (r, id) => r.querySelector(`[data-tree-id="${CSS.escape(id)}"] > .tree-node`));
    const visible = flattenVisible(items, expanded);
    const effectiveActive = active !== undefined && visible.some(v => v.node.id === active) ? active : visible[0]?.node.id;
    const focusId = (id) => { setActive(id); rootRef.current?.querySelector(`[data-tree-id="${CSS.escape(id)}"]`)?.focus(); };
    const marcar = (id, open) => setExpanded(prev => { const n = new Set(prev); if (open)
        n.add(id);
    else
        n.delete(id); return n; });
    const tirarDaCarga = (id) => setCarregando(prev => { const n = new Set(prev); n.delete(id); return n; });
    const toggle = (node, open) => {
        marcar(node.id, open);
        if (!open || !onExpand)
            return;
        const r = onExpand(node);
        if (node.children?.length || !r || typeof r.then !== "function")
            return;
        setCarregando(prev => new Set(prev).add(node.id));
        r.then(() => tirarDaCarga(node.id), () => { tirarDaCarga(node.id); marcar(node.id, false); });
    };
    const select = (node) => { if (selectedId === undefined)
        setSelected(node.id); onSelect?.(node); };
    const onKeyDown = (e) => {
        const idx = visible.findIndex(v => v.node.id === effectiveActive);
        if (idx < 0)
            return;
        const cur = visible[idx], hasChildren = temFilhos(cur.node), isOpen = expanded.has(cur.node.id), inerte = !!cur.node.disabled;
        const rtlDom = getComputedStyle(e.currentTarget).direction === "rtl";
        const expandKey = rtlDom ? "ArrowLeft" : "ArrowRight", collapseKey = rtlDom ? "ArrowRight" : "ArrowLeft";
        switch (e.key) {
            case "ArrowDown":
                e.preventDefault();
                if (idx < visible.length - 1)
                    focusId(visible[idx + 1].node.id);
                break;
            case "ArrowUp":
                e.preventDefault();
                if (idx > 0)
                    focusId(visible[idx - 1].node.id);
                break;
            case expandKey:
                e.preventDefault();
                if (hasChildren && !isOpen) {
                    if (!inerte)
                        toggle(cur.node, true);
                }
                else if (isOpen && cur.node.children?.length)
                    focusId(cur.node.children[0].id);
                break;
            case collapseKey:
                e.preventDefault();
                if (hasChildren && isOpen && !inerte)
                    toggle(cur.node, false);
                else if (cur.parentId)
                    focusId(cur.parentId);
                break;
            case "Home":
                e.preventDefault();
                focusId(visible[0].node.id);
                break;
            case "End":
                e.preventDefault();
                focusId(visible[visible.length - 1].node.id);
                break;
            case "Enter":
            case " ":
                e.preventDefault();
                if (inerte)
                    break;
                select(cur.node);
                if (hasChildren)
                    toggle(cur.node, !isOpen);
                break;
        }
    };
    const renderNodes = (nodes, level) => (_jsx("ul", { ref: level === 1 ? rootRef : refDaPasta, className: cx(level === 1 ? "tree" : "tree-group", level === 1 && className), role: level === 1 ? "tree" : "group", "aria-label": level === 1 ? (label ?? s.treeLabel) : undefined, onKeyDown: level === 1 ? onKeyDown : undefined, children: nodes.map(node => {
            const hasChildren = temFilhos(node), isOpen = expanded.has(node.id), isSelected = selected === node.id, isLoading = isOpen && carregando.has(node.id), labelId = baseId + node.id;
            return _jsxs("li", { className: "tree-item", role: "treeitem", "data-tree-id": node.id, "aria-level": level, "aria-expanded": hasChildren ? isOpen : undefined, "aria-selected": isSelected, "aria-busy": isLoading || undefined, "aria-disabled": node.disabled || undefined, "aria-labelledby": labelId, tabIndex: node.id === effectiveActive ? 0 : -1, children: [_jsxs("span", { className: "tree-node", "data-selected": isSelected || undefined, style: { paddingInlineStart: `calc(var(--space-3) + ${level - 1} * var(--space-4))` }, onClick: () => { focusId(node.id); if (node.disabled)
                            return; select(node); if (hasChildren)
                            toggle(node, !isOpen); }, children: [isLoading ? _jsx(Spinner, { decorative: true, className: "tree-twist" }) : hasChildren ? _jsx(Icon, { name: "caret-right", size: "sm", className: cx("tree-twist", rtl && "tree-twist-rtl") }) : _jsx("span", { className: "tree-indent", "aria-hidden": "true" }), node.icon && _jsx(Icon, { name: node.icon, size: "sm" }), _jsx("span", { id: labelId, className: "tree-label", children: node.label })] }), isOpen && !!node.children?.length && renderNodes(node.children, level + 1)] }, node.id);
        }) }));
    return renderNodes(items, 1);
}
function sidebarList(entradas, ctx, sub, labelledBy) {
    const trechos = [[]];
    for (const e of entradas)
        e === "separator" ? trechos.push([]) : trechos[trechos.length - 1].push(e);
    const listas = trechos.filter(t => t.length > 0);
    const ul = (itens, k) => _jsx("ul", { className: cx("sidebar-list", sub && "sidebar-sub"), "aria-labelledby": labelledBy, children: itens.map(it => _jsx(SidebarRow, { it: it, ctx: ctx }, it.id)) }, k);
    return listas.length < 2 ? ul(listas[0] ?? [], 0) : _jsx(_Fragment, { children: listas.map((t, k) => _jsxs(React.Fragment, { children: [k > 0 && _jsx("div", { className: "sidebar-separator", "aria-hidden": "true" }), ul(t, k)] }, k)) });
}
function SidebarRow({ it, ctx }) {
    const lid = React.useId();
    const filhos = it.items?.length ? it.items : undefined;
    const oculto = (no) => ctx.collapsed ? _jsx("span", { className: "sr-only", children: no }) : no;
    if (filhos && !it.href && !juntarToque(it.onPress, it.onClick) && !it.render)
        return _jsx(SidebarGroup, { item: it, filhos: filhos, lid: lid, ctx: ctx });
    const ativo = it.id === ctx.current;
    const contagem = typeof it.badge === "number" || (typeof it.badge === "string" && /^\d+$/.test(it.badge));
    const miolo = _jsxs(_Fragment, { children: [it.avatar ? _jsx(Avatar, { src: it.avatar.src, fallback: it.avatar.fallback, className: "sidebar-avatar" }) : it.icon && _jsx(Icon, { name: it.icon, weight: ativo ? "fill" : undefined }), _jsx("span", { className: cx("sidebar-label", ctx.collapsed && "sr-only"), children: it.label }), it.badge != null && oculto(contagem ? _jsx(NumeroQueRola, { className: "sidebar-count", children: String(it.badge) }) : it.badge)] });
    const alvo = it.disabled
        ? _jsx("button", { id: lid, type: "button", className: "sidebar-item", "aria-disabled": "true", children: miolo })
        : it.render
            ? fundirRender(it.render, { id: lid, className: "sidebar-item", "aria-current": ativo ? "page" : undefined, onClick: juntarToque(it.onPress, it.onClick), children: miolo }, "a")
            : it.href
                ? _jsx("a", { id: lid, href: it.href, className: "sidebar-item", "aria-current": ativo ? "page" : undefined, onClick: juntarToque(it.onPress, it.onClick), children: miolo })
                : _jsx("button", { id: lid, type: "button", className: "sidebar-item", "aria-current": ativo ? "page" : undefined, onClick: juntarToque(it.onPress, it.onClick), children: miolo });
    const acao = it.action != null && !ctx.collapsed;
    return _jsxs("li", { className: cx(acao && "sidebar-item-with-action"), children: [ctx.collapsed ? _jsx(Tooltip, { content: it.label, side: "right", children: alvo }) : alvo, acao && _jsx("span", { className: "sidebar-item-action", children: it.action }), filhos && !ctx.collapsed && sidebarList(filhos, ctx, true, lid)] });
}
function SidebarGroup({ item, filhos, lid, ctx }) {
    const [aberto, setAberto] = React.useState(item.defaultOpen ?? true);
    const caixa = useRef(null);
    const vaiAbrir = useRef(false);
    const pararDeAbrir = useRef(null);
    React.useLayoutEffect(() => {
        if (!aberto || !vaiAbrir.current)
            return;
        vaiAbrir.current = false;
        const el = caixa.current;
        if (el) {
            el.removeAttribute("data-closing");
            el.removeAttribute("style");
        }
        pararDeAbrir.current = abrirAltura(el);
    }, [aberto]);
    React.useLayoutEffect(() => () => pararDeAbrir.current?.(), []);
    const alternar = () => {
        if (!aberto) {
            vaiAbrir.current = true;
            setAberto(true);
            return;
        }
        pararDeAbrir.current?.();
        pararDeAbrir.current = null;
        fecharAltura(caixa.current, () => setAberto(false));
    };
    const direita = useDirection() === "rtl";
    const dobra = !!item.collapsible && !ctx.collapsed;
    const acao = item.action != null && !ctx.collapsed;
    const nome = dobra
        ? _jsxs("button", { id: lid, type: "button", className: "sidebar-group-label sidebar-group-toggle", "aria-expanded": aberto, "aria-controls": lid + "-lista", onClick: alternar, children: [_jsx("span", { children: item.label }), _jsx(Icon, { name: aberto ? "caret-down" : direita ? "caret-left" : "caret-right", size: "sm", className: "sidebar-group-caret" })] })
        : _jsx("p", { id: lid, className: cx("sidebar-group-label", ctx.collapsed && "sr-only"), children: item.label });
    const lista = sidebarList(filhos, ctx, false, lid);
    return _jsxs("li", { children: [acao || dobra ? _jsxs("div", { className: "sidebar-group-head", children: [nome, acao && _jsx("span", { className: "sidebar-group-action", children: item.action })] }) : nome, dobra ? _jsx("div", { ref: caixa, id: lid + "-lista", className: "sidebar-group-list", hidden: !aberto, children: lista }) : lista] });
}
function fecharGavetaAoEscolher(e) {
    if (e.defaultPrevented)
        return;
    const gaveta = e.currentTarget;
    const alvo = e.target?.closest?.("a[href], .sidebar-item");
    if (!alvo || !gaveta.contains(alvo))
        return;
    try {
        if (gaveta.matches(":popover-open"))
            gaveta.hidePopover();
    }
    catch { }
}
const SidebarContext = React.createContext({ collapsed: false });
const DentroDeUmaLateral = React.createContext(false);
const SidebarStateContext = React.createContext(null);
export function useSidebar() { return React.useContext(SidebarStateContext); }
const ONDE_SE_DIGITA = "input,textarea,select,[contenteditable]:not([contenteditable=false])";
function SidebarProvider({ collapsed, defaultCollapsed = false, onCollapsedChange, collapsible = "icon", shortcut = true, id, children }) {
    const [interno, setInterno] = React.useState(defaultCollapsed);
    const controlado = collapsed !== undefined;
    const valor = controlado ? !!collapsed : interno;
    const gerado = React.useId();
    const aviso = useRef(onCollapsedChange);
    aviso.current = onCollapsedChange;
    const setCollapsed = React.useCallback((v) => { if (!controlado)
        setInterno(v); aviso.current?.(v); }, [controlado]);
    const toggle = React.useCallback(() => setCollapsed(!valor), [setCollapsed, valor]);
    const alternar = useRef(toggle);
    alternar.current = toggle;
    React.useEffect(() => {
        if (!shortcut || typeof window === "undefined")
            return;
        const f = (e) => {
            if (e.defaultPrevented || e.altKey || e.shiftKey || !(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "b")
                return;
            if (e.target?.closest?.(ONDE_SE_DIGITA))
                return;
            e.preventDefault();
            alternar.current();
        };
        window.addEventListener("keydown", f);
        return () => window.removeEventListener("keydown", f);
    }, [shortcut]);
    const estado = React.useMemo(() => ({ collapsed: valor, setCollapsed, toggle, collapsible, id: id ?? "aurea-sidebar" + gerado.replace(/:/g, "") }), [valor, setCollapsed, toggle, collapsible, id, gerado]);
    return _jsx(SidebarStateContext.Provider, { value: estado, children: children });
}
function SidebarToggle({ variant = "icon", className, onClick, ...props }) {
    const estado = React.useContext(SidebarStateContext);
    const { collapsed } = React.useContext(SidebarContext);
    const s = useAureaStrings();
    if (!estado)
        return null;
    const rotulo = estado.collapsed ? s.sidebarExpand : s.sidebarCollapse;
    const comum = { "aria-expanded": !estado.collapsed, "aria-controls": estado.id, onClick: (e) => { onClick?.(e); if (!e.defaultPrevented)
            estado.toggle(); } };
    if (variant === "item") {
        const { size: _t, appearance: _a, tone: _o, leadingIcon: _li, trailingIcon: _ti, quiet: _q, render: _r, share: _s, kbd: _k, ...html } = props;
        const linha = _jsxs("button", { type: "button", ...html, ...comum, className: cx("sidebar-item", "sidebar-toggle-item", className), children: [_jsx(Icon, { name: "sidebar-simple" }), _jsx("span", { className: cx("sidebar-label", collapsed && "sr-only"), children: rotulo })] });
        return collapsed ? _jsx(Tooltip, { content: rotulo, side: "right", children: linha }) : linha;
    }
    return _jsx(IconButton, { ...props, ...comum, className: cx("sidebar-collapse-trigger", className), icon: "sidebar-simple", label: rotulo });
}
const contem = (it, id) => !!id && (it.id === id || !!it.items?.some(f => f !== "separator" && contem(f, id)));
function SidebarSectionButton({ sec, ctx, aberta, painelId, onEscolher, recolhida }) {
    return _jsx(Tooltip, { content: sec.label, side: "right", children: _jsxs("button", { type: "button", className: "sidebar-item", "aria-current": contem(sec, ctx.current) ? "true" : undefined, "aria-expanded": !recolhida && aberta, "aria-controls": painelId, onClick: onEscolher, children: [sec.avatar ? _jsx(Avatar, { src: sec.avatar.src, fallback: sec.avatar.fallback, className: "sidebar-avatar" }) : sec.icon && _jsx(Icon, { name: sec.icon, weight: contem(sec, ctx.current) ? "fill" : undefined }), _jsx("span", { className: "sidebar-label sr-only", children: sec.label })] }) });
}
function SidebarSectionFlyout({ sec, ctx }) {
    const portal = usePortalContainer();
    const atual = contem(sec, ctx.current);
    const tituloId = React.useId();
    return _jsxs(BasePopover.Root, { children: [_jsx(Tooltip, { content: sec.label, side: "right", children: _jsxs(BasePopover.Trigger, { render: _jsx("button", { type: "button", className: "sidebar-item", "aria-current": atual ? "true" : undefined }), children: [sec.avatar ? _jsx(Avatar, { src: sec.avatar.src, fallback: sec.avatar.fallback, className: "sidebar-avatar" }) : sec.icon && _jsx(Icon, { name: sec.icon, weight: atual ? "fill" : undefined }), _jsx("span", { className: "sidebar-label sr-only", children: sec.label })] }) }), _jsx(BasePopover.Portal, { container: portal, children: _jsx(BasePopover.Positioner, { className: "positioner", side: "right", align: "start", sideOffset: 8, children: _jsxs(BasePopover.Popup, { className: "popover sidebar-flyout", "aria-labelledby": tituloId, children: [_jsx("p", { id: tituloId, className: "sidebar-panel-title", children: sec.label }), _jsx("nav", { className: "sidebar-nav", "aria-labelledby": tituloId, children: sidebarList(sec.items ?? [], { ...ctx, collapsed: false }) })] }) }) })] });
}
function useLateralQueDobra(aside, recolhida, ativo, direita) {
    const antes = useRef(null);
    const ultima = useRef(recolhida);
    if (recolhida !== ultima.current) {
        ultima.current = recolhida;
        const el = aside.current;
        const pai = el?.parentElement?.classList.contains("app-shell") ? el.parentElement : null;
        antes.current = el ? { w: el.getBoundingClientRect().width, grade: pai ? getComputedStyle(pai).gridTemplateColumns : null } : null;
    }
    React.useLayoutEffect(() => {
        const velho = antes.current;
        antes.current = null;
        const el = aside.current;
        if (!velho || !el || !ativo || !velho.w || !podeAnimar(el))
            return;
        const t = molaDoToken(el, "smooth");
        if (!t)
            return;
        const w = el.getBoundingClientRect().width;
        if (!w || Math.abs(w - velho.w) < 0.5)
            return;
        const pai = el.parentElement?.classList.contains("app-shell") ? el.parentElement : null;
        const folga = "calc(var(--space-4) * -1)";
        el.style.clipPath = direita ? `inset(${folga} ${folga} ${folga} 0)` : `inset(${folga} 0 ${folga} ${folga})`;
        const a = pai && velho.grade ? pai.animate([{ gridTemplateColumns: velho.grade }, { gridTemplateColumns: getComputedStyle(pai).gridTemplateColumns }], t)
            : el.animate([{ inlineSize: `${velho.w}px` }, { inlineSize: `${w}px` }], t);
        const fim = () => { el.style.removeProperty("clip-path"); if (!el.getAttribute("style"))
            el.removeAttribute("style"); };
        a.finished.then(fim, fim);
        return () => a.cancel();
    }, [recolhida]);
}
function useBarraDoMeio(aside, ligado) {
    React.useEffect(() => {
        const el = aside.current;
        if (!ligado || !el || typeof ResizeObserver === "undefined")
            return;
        const meio = el.querySelector(":scope > .sidebar-body");
        if (!meio)
            return;
        const medir = () => {
            const w = meio.offsetWidth - meio.clientWidth;
            if (w > 0)
                el.style.setProperty("--sidebar-scrollbar", `${w}px`);
            else
                el.style.removeProperty("--sidebar-scrollbar");
        };
        const ro = new ResizeObserver(medir);
        ro.observe(meio);
        medir();
        return () => { ro.disconnect(); el.style.removeProperty("--sidebar-scrollbar"); };
    }, [ligado]);
}
const ordemDosItens = (items) => (items ?? []).map(e => e === "separator" ? "|" : `${e.id}(${ordemDosItens(e.items)})`).join(",");
export function Sidebar({ items, current, collapsed, collapsible, indicator = "brand", panel, contrast = false, variant = "floating", side, placement: placementAntigo, scrollbar = "hover", label, header, footer, children, className, onClick, id, ...props }) {
    const s = useAureaStrings();
    const baseId = React.useId();
    const doProvedor = React.useContext(SidebarStateContext);
    const aninhada = React.useContext(DentroDeUmaLateral);
    const estado = aninhada ? null : doProvedor;
    const recolhida = collapsed ?? estado?.collapsed ?? false;
    const forma = collapsible ?? estado?.collapsible ?? "icon";
    const meu = useRef(null);
    const placement = side ?? placementAntigo ?? "left";
    useLateralQueDobra(meu, recolhida, forma !== "offcanvas", placement === "right");
    const refDele = props.ref;
    const juntarRef = (n) => { meu.current = n; if (typeof refDele === "function")
        refDele(n);
    else if (refDele)
        refDele.current = n; };
    const lista = items && items.length > 0 && _jsx("nav", { className: "sidebar-nav", "aria-label": label ?? s.sidebarLabel, children: sidebarList(items, { current, collapsed: recolhida }) });
    const partes = header != null || footer != null;
    const contexto = React.useMemo(() => ({ collapsed: recolhida, current }), [recolhida, current]);
    const secoes = panel ? (items ?? []).filter((it) => it !== "separator") : [];
    const [escolhida, setEscolhida] = React.useState(() => secoes.find(x => contem(x, current))?.id ?? secoes[0]?.id);
    const naTrilha = React.useMemo(() => ({ collapsed: true, current }), [current]);
    const tituloDoPainel = useRef(null);
    useSobeQuandoMuda(tituloDoPainel, panel ? (secoes.find(x => x.id === escolhida) ?? secoes[0])?.id : undefined);
    useLinhasQueDeslizam(meu, ordemDosItens(items), ".sidebar-list > li");
    useBarraDoMeio(meu, partes && !panel);
    if (panel) {
        const secao = secoes.find(x => x.id === escolhida) ?? secoes[0];
        const painelId = baseId.replace(/:/g, "") + "-painel";
        const ctxTrilha = { current, collapsed: true };
        const trilha = _jsx("nav", { className: "sidebar-nav", "aria-label": label ?? s.sidebarLabel, children: _jsx("ul", { className: "sidebar-list", children: secoes.map(sec => _jsx("li", { children: panel === "overlay"
                        ? _jsx(SidebarSectionFlyout, { sec: sec, ctx: ctxTrilha })
                        : _jsx(SidebarSectionButton, { sec: sec, ctx: ctxTrilha, aberta: sec.id === secao?.id, painelId: painelId, recolhida: recolhida, onEscolher: () => { setEscolhida(sec.id); if (recolhida)
                                estado?.setCollapsed(false); } }) }, sec.id)) }) });
        return _jsxs("aside", { id: id ?? estado?.id, className: cx("sidebar", variant !== "floating" && `sidebar-${variant}`, `sidebar-panel-${panel}`, contrast && "sidebar-contrast", recolhida && "sidebar-collapsed", indicator !== "brand" && `sidebar-indicator-${indicator}`, placement === "right" && "sidebar-right", scrollbar === "visible" && "sidebar-scrollbar-visible", className), "data-placement": placement, ...(contrast ? { "data-theme": "dark" } : null), onClick: e => { onClick?.(e); fecharGavetaAoEscolher(e); }, ...props, ref: juntarRef, children: [_jsx("div", { className: "sidebar-rail-box", children: _jsx(DentroDeUmaLateral.Provider, { value: true, children: _jsxs(SidebarContext.Provider, { value: naTrilha, children: [header != null && _jsx("div", { className: "sidebar-header", children: header }), _jsxs("div", { className: "sidebar-body", children: [trilha, children] }), footer != null && _jsx("div", { className: "sidebar-footer", children: footer })] }) }) }), panel === "docked" && secao && _jsxs("div", { className: "sidebar-panel", id: painelId, hidden: recolhida, children: [_jsx("p", { ref: tituloDoPainel, className: "sidebar-panel-title", id: painelId + "-titulo", children: secao.label }), _jsx("nav", { className: "sidebar-nav", "aria-labelledby": painelId + "-titulo", children: sidebarList(secao.items ?? [], { current, collapsed: false }) })] })] });
    }
    return _jsx("aside", { id: id ?? estado?.id, className: cx("sidebar", variant !== "floating" && `sidebar-${variant}`, contrast && "sidebar-contrast", recolhida && "sidebar-collapsed", forma !== "icon" && `sidebar-collapse-${forma}`, indicator !== "brand" && `sidebar-indicator-${indicator}`, placement === "right" && "sidebar-right", scrollbar === "visible" && "sidebar-scrollbar-visible", partes && "sidebar-with-parts", className), "data-placement": placement, ...(contrast ? { "data-theme": "dark" } : null), onClick: e => { onClick?.(e); fecharGavetaAoEscolher(e); }, ...props, ref: juntarRef, children: _jsx(DentroDeUmaLateral.Provider, { value: true, children: _jsx(SidebarContext.Provider, { value: contexto, children: partes
                    ? _jsxs(_Fragment, { children: [header != null && _jsx("div", { className: "sidebar-header", children: header }), _jsxs("div", { className: "sidebar-body", children: [lista, children] }), footer != null && _jsx("div", { className: "sidebar-footer", children: footer })] })
                    : _jsxs(_Fragment, { children: [lista, children] }) }) }) });
}
Sidebar.Brand = SidebarBrand;
Sidebar.User = SidebarUser;
Sidebar.Nav = SidebarNav;
Sidebar.Show = SidebarShow;
Sidebar.Provider = SidebarProvider;
Sidebar.Toggle = SidebarToggle;
function SidebarBrand({ logo, name, description, variant = "tile", action, className, ...props }) {
    const { collapsed } = React.useContext(SidebarContext);
    return _jsxs("div", { className: cx("sidebar-brand", variant === "plain" && "sidebar-brand-plain", action != null && "sidebar-brand-with-action", className), ...props, children: [_jsx("span", { className: "sidebar-brand-logo", "aria-hidden": "true", children: logo }), _jsxs("span", { className: cx("sidebar-brand-text", collapsed && "sr-only"), children: [_jsx("strong", { className: "sidebar-brand-name", children: name }), description != null && _jsx("span", { className: "sidebar-brand-description", children: description })] }), action] });
}
function SidebarUser({ avatar, name, description, action, className, ...props }) {
    const { collapsed } = React.useContext(SidebarContext);
    return _jsxs("div", { className: cx("sidebar-user", className), ...props, children: [avatar, _jsxs("span", { className: cx("sidebar-user-text", collapsed && "sr-only"), children: [_jsx("strong", { className: "sidebar-user-name", children: name }), description != null && _jsx("span", { className: "sidebar-user-description", children: description })] }), action] });
}
function SidebarNav({ items, current, label, className, ...props }) {
    const ctx = React.useContext(SidebarContext);
    return _jsx("nav", { className: cx("sidebar-nav", className), "aria-label": label, ...props, children: sidebarList(items, { current: current ?? ctx.current, collapsed: ctx.collapsed }) });
}
function SidebarShow({ when, children }) {
    const { collapsed } = React.useContext(SidebarContext);
    return (when === "collapsed") === collapsed ? _jsx(_Fragment, { children: children }) : null;
}
const LEGADO = {
    flat: ["edge", "none"], surface: ["floating", "circle"], pill: ["floating", "pill"], dock: ["floating", "circle"]
};
export function BottomNav({ items, current, variant = "floating", indicator = "none", width = "full", label, currentStyle, className, ...props }) {
    const s = useAureaStrings();
    const [layout, marca0] = variant in LEGADO ? LEGADO[variant] : [variant, indicator];
    const ind = indicator !== "none" ? indicator : marca0;
    return _jsx("nav", { className: cx("bottom-nav", layout === "edge" && "bottom-nav-edge", layout !== "edge" && width === "content" && "bottom-nav-content", `bottom-nav-ind-${ind}`, className), "data-current-style": currentStyle, "aria-label": label ?? s.bottomNavLabel, ...props, children: items.filter((it) => it !== "separator").map(it => {
            const ativo = it.id === current;
            const marca = _jsxs("span", { className: "bottom-nav-mark", children: [it.icon && _jsx(Icon, { name: it.icon, size: "lg", weight: ativo ? "fill" : undefined }), it.badge != null && _jsx("span", { className: "bottom-nav-badge", children: it.badge })] });
            const corpo = _jsxs(_Fragment, { children: [marca, _jsx("span", { className: cx("bottom-nav-label", ind === "expand" && !ativo && "sr-only"), children: it.label })] });
            const miolo = ind === "circle-bold" ? _jsx("span", { className: "bottom-nav-disc", children: corpo }) : corpo;
            return it.disabled
                ? _jsx("button", { type: "button", className: "bottom-nav-item", "aria-current": ativo ? "page" : undefined, "aria-disabled": "true", children: miolo }, it.id)
                : it.render
                    ? _jsx(React.Fragment, { children: fundirRender(it.render, { className: "bottom-nav-item", "aria-current": ativo ? "page" : undefined, onClick: juntarToque(it.onPress, it.onClick), children: miolo }, "a") }, it.id)
                    : it.href
                        ? _jsx("a", { href: it.href, className: "bottom-nav-item", "aria-current": ativo ? "page" : undefined, onClick: juntarToque(it.onPress, it.onClick), children: miolo }, it.id)
                        : _jsx("button", { type: "button", className: "bottom-nav-item", "aria-current": ativo ? "page" : undefined, onClick: juntarToque(it.onPress, it.onClick), children: miolo }, it.id);
        }) });
}
export function NavList({ items, size = "md", currentLabel, chevron, className, ...props }) {
    const grande = size === "lg";
    const rtl = useDirection() === "rtl";
    return _jsx("ul", { className: cx("nav-list", grande && "nav-list-lg", className), ...props, children: items.map(it => {
            const icone = it.icon && (grande ? _jsx("span", { className: "nav-list-tile", "data-tone": it.tone, children: _jsx(Icon, { name: it.icon }) }) : _jsx(Icon, { name: it.icon }));
            const miolo = _jsxs(_Fragment, { children: [it.avatar ? _jsx(Avatar, { src: it.avatar.source ?? it.avatar.src, fallback: it.avatar.fallback }) : icone, _jsxs("span", { className: "nav-list-text", children: [_jsx("span", { className: "nav-list-label", children: it.label }), it.description != null && _jsx("span", { className: "nav-list-description", children: it.description })] }), it.indicators && it.indicators.length > 0 && _jsx("span", { className: "nav-list-indicators", children: it.indicators.map(x => _jsxs("span", { children: [_jsx(Icon, { name: x.icon, size: "sm" }), _jsx("span", { className: "sr-only", children: x.label })] }, x.label)) }), it.value != null && _jsx("span", { className: "nav-list-value", children: it.value }), it.current && currentLabel != null ? _jsx(Badge, { variant: "primary", emphasis: "solid", className: "nav-list-here", children: currentLabel })
                        : (it.href || it.render) && chevron !== false && _jsx(Icon, { name: chevron ?? (rtl ? "caret-left" : "caret-right"), size: "sm", className: "nav-list-chevron" })] });
            const atual = it.current ? "page" : undefined;
            return _jsx("li", { children: it.render && !it.disabled
                    ? fundirRender(it.render, { className: "nav-list-row", onClick: juntarToque(it.onPress, it.onClick), "aria-current": atual, children: miolo }, "a")
                    : it.href && !it.disabled
                        ? _jsx("a", { href: it.href, className: "nav-list-row", "aria-current": atual, onClick: juntarToque(it.onPress, it.onClick), children: miolo })
                        : _jsx("button", { type: "button", className: "nav-list-row", "aria-current": atual, "aria-disabled": it.disabled || undefined, onClick: it.disabled ? undefined : juntarToque(it.onPress, it.onClick), children: miolo }) }, it.id);
        }) });
}
function ondeAcha(item, consulta, contem) {
    if (contem(item.label, consulta))
        return 0;
    if (!item.keywords)
        return -1;
    if (item.description && contem(item.description, consulta))
        return 1;
    return item.keywords.some(k => contem(k, consulta)) ? 2 : -1;
}
function buscaAmpliada(itens, consulta, contem) {
    const ordena = (lista) => lista.map(item => ({ item, onde: ondeAcha(item, consulta, contem) }))
        .filter(x => x.onde >= 0).sort((a, b) => a.onde - b.onde);
    if (!(itens[0] && "items" in itens[0]))
        return ordena(itens).map(x => x.item);
    return itens.map(g => ({ value: g.value, achados: ordena(g.items) })).filter(g => g.achados.length > 0)
        .sort((a, b) => a.achados[0].onde - b.achados[0].onde).map(g => ({ value: g.value, items: g.achados.map(x => x.item) }));
}
function RaizDaBusca({ itens, onConsulta, onItemHighlighted, children }) {
    const [consulta, setConsulta] = React.useState("");
    const { contains } = BaseAutocomplete.useFilter();
    const temPalavras = (i) => i.keywords !== undefined;
    const amplia = itens.some(x => "items" in x ? x.items.some(temPalavras) : temPalavras(x));
    const achados = React.useMemo(() => amplia ? buscaAmpliada(itens, consulta.trim(), contains) : undefined, [amplia, itens, consulta, contains]);
    return _jsx(BaseAutocomplete.Root, { items: itens, filteredItems: achados, itemToStringValue: (i) => i.label, mode: "list", open: true, inline: true, autoHighlight: "always", keepHighlight: true, onItemHighlighted: onItemHighlighted, onValueChange: v => { setConsulta(v); onConsulta(v); }, children: children });
}
function DestaqueDaBusca({ lista }) { useDestaqueQueDesliza(lista); return null; }
export function CommandPalette({ open, onClose, items, placeholder, label, shortcuts = true, size = "md", filters, preview, footer }) {
    const grande = size === "lg";
    const [ativo, setAtivo] = React.useState(undefined);
    const [consulta, setConsulta] = React.useState("");
    const caixaDaLista = useRef(null);
    useAlturaComMola(caixaDaLista, consulta);
    useLinhasQueDeslizam(caixaDaLista, consulta, ".command-item", { longe: true });
    React.useEffect(() => { if (open)
        setConsulta(""); }, [open]);
    const s = useAureaStrings();
    const idAtalhos = React.useId();
    const grupos = React.useMemo(() => {
        if (!items.some(i => i.group))
            return null;
        const mapa = new Map();
        for (const i of items) {
            const g = i.group ?? "";
            if (!mapa.has(g))
                mapa.set(g, []);
            mapa.get(g).push(i);
        }
        return [...mapa].map(([value, itens]) => ({ value, items: itens }));
    }, [items]);
    const portal = usePortalContainer();
    const campo = useRef(null);
    const executa = (item) => { onClose(); item.run(); };
    const semRealceDoMouse = (e) => e.preventBaseUIHandler?.();
    const linha = (item) => grande
        ? _jsxs(BaseAutocomplete.Item, { value: item, className: "menu-item command-item", disabled: item.disabled, onClick: item.disabled ? undefined : () => executa(item), onMouseMove: item.disabled ? semRealceDoMouse : undefined, children: [_jsx("span", { className: "command-item-tile", "data-tone": item.tone, children: item.icon && _jsx(Icon, { name: item.icon }) }), _jsxs("span", { className: "command-item-text", children: [_jsx("span", { className: "command-item-label", children: item.label }), item.description && _jsx("span", { className: "command-item-description", children: item.description })] }), item.kbd ? _jsx(Kbd, { children: item.kbd }) : _jsx(Kbd, { className: "command-item-enter", "aria-hidden": "true", children: "\u21B5" })] }, item.id)
        : _jsxs(BaseAutocomplete.Item, { value: item, className: "menu-item command-item", disabled: item.disabled, onClick: item.disabled ? undefined : () => executa(item), onMouseMove: item.disabled ? semRealceDoMouse : undefined, children: [item.icon && _jsx(Icon, { name: item.icon }), _jsx("span", { className: "command-item-label", children: item.label }), item.kbd && _jsx(Kbd, { children: item.kbd })] }, item.id);
    return _jsx(BaseDialog.Root, { open: open, onOpenChange: o => { if (!o)
            onClose(); }, children: _jsx(BaseDialog.Portal, { container: portal, children: _jsx(BaseDialog.Viewport, { className: "command-overlay", children: _jsxs(BaseDialog.Popup, { className: cx("command-palette", grande && "command-palette-lg"), "aria-label": label ?? s.commandLabel, initialFocus: campo, children: [_jsxs(RaizDaBusca, { itens: grupos ?? items, onConsulta: setConsulta, onItemHighlighted: grande && preview ? v => { if (v)
                                setAtivo(v); } : undefined, children: [grande
                                    ? _jsxs("div", { className: "command-field", children: [_jsx(Icon, { name: "magnifying-glass" }), _jsx(BaseAutocomplete.Input, { ref: campo, className: "command-input", "aria-label": placeholder ?? s.commandPlaceholder, placeholder: placeholder ?? s.commandPlaceholder, "aria-expanded": true, "aria-describedby": shortcuts ? idAtalhos : undefined }), _jsx(Kbd, { children: "Esc" })] })
                                    : _jsx(BaseAutocomplete.Input, { ref: campo, className: "input", "aria-label": placeholder ?? s.commandPlaceholder, placeholder: placeholder ?? s.commandPlaceholder, "aria-expanded": true, "aria-describedby": shortcuts ? idAtalhos : undefined }), grande && filters != null && _jsx("div", { className: "command-filters", children: filters }), _jsxs("div", { className: grande && preview ? "command-body" : "command-body-plain", children: [_jsxs("div", { ref: caixaDaLista, className: "menu command-list", children: [_jsx(BaseAutocomplete.Empty, { className: "combobox-empty", children: s.comboboxEmpty }), _jsx(BaseAutocomplete.List, { children: grupos
                                                        ? (g) => _jsxs(BaseAutocomplete.Group, { items: g.items, className: "command-group", children: [g.value && _jsxs(BaseAutocomplete.GroupLabel, { className: "command-group-label", children: [g.value, grande && _jsx("span", { className: "command-group-count", children: g.items.length })] }), _jsx(BaseAutocomplete.Collection, { children: linha })] }, g.value)
                                                        : _jsx(BaseAutocomplete.Collection, { children: linha }) })] }), _jsx(DestaqueDaBusca, { lista: caixaDaLista }), grande && preview && ativo && _jsx("div", { className: "command-preview", children: preview(ativo) })] })] }), (shortcuts || (grande && footer != null)) && _jsxs("div", { className: grande ? "command-foot" : "command-foot-plain", children: [shortcuts && _jsxs("p", { className: "command-shortcuts", id: idAtalhos, children: [_jsxs("span", { children: [_jsx(Kbd, { children: "\u2191" }), _jsx(Kbd, { children: "\u2193" }), " ", s.commandHintMove] }), _jsxs("span", { children: [_jsx(Kbd, { children: "Enter" }), " ", s.commandHintSelect] }), _jsxs("span", { children: [_jsx(Kbd, { children: "Esc" }), " ", s.commandHintClose] })] }), grande && footer] })] }) }) }) });
}
export function CommandPaletteShell({ open, query, onQueryChange, onClose, label, children }) {
    const s = useAureaStrings();
    const portal = usePortalContainer();
    const campo = useRef(null);
    const janela = useRef(null);
    useAlturaComMola(janela, query);
    return _jsx(BaseDialog.Root, { open: open, onOpenChange: o => { if (!o)
            onClose?.(); }, children: _jsx(BaseDialog.Portal, { container: portal, children: _jsx(BaseDialog.Viewport, { className: "command-overlay", children: _jsxs(BaseDialog.Popup, { ref: janela, className: "command-palette", "aria-label": label ?? s.commandLabel, initialFocus: campo, children: [_jsx(SearchField, { ref: campo, "aria-label": s.commandPlaceholder, value: query, onChange: e => onQueryChange(e.target.value), placeholder: s.commandPlaceholder }), children] }) }) }) });
}
