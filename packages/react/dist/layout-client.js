"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Separator as BaseSeparator } from "@base-ui/react/separator";
import { cx, useAureaStrings } from "./internal.js";
import { useResponsiveValue } from "./responsivo-runtime.js";
import { ESCALA } from "./escala.js";
import { IconButton, ThemeToggle } from "./actions.js";
import { molaDoToken, podeAnimar, pxDoToken } from "./vida-client.js";
import { Icon } from "./system.js";
import { Sidebar, Header } from "./navigation.js";
function focoDaGaveta(e) {
    const gaveta = e.currentTarget;
    if (e.newState !== "closed") {
        const primeiro = gaveta.querySelector('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])');
        if (primeiro)
            primeiro.focus();
        else {
            gaveta.tabIndex = -1;
            gaveta.focus();
        }
        return;
    }
    if (document.activeElement === document.body || gaveta.contains(document.activeElement))
        document.querySelector(`[popovertarget="${gaveta.id}"]`)?.focus();
}
const SHELL_MAIN_ID = "aurea-shell-main";
function useTopoQueRola(topo, efeito) {
    useEffect(() => {
        const barra = topo.current;
        if (!efeito || !barra)
            return;
        const limite = pxDoToken(barra, "--space-4");
        const ler = () => {
            const main = document.getElementById(SHELL_MAIN_ID);
            barra.toggleAttribute("data-scrolled", Math.max(window.scrollY, main?.scrollTop ?? 0) > limite);
        };
        ler();
        document.addEventListener("scroll", ler, { passive: true, capture: true });
        return () => { document.removeEventListener("scroll", ler, { capture: true }); barra.removeAttribute("data-scrolled"); };
    }, [efeito]);
}
function useTracoDaAreaQueAnda(topo, atual) {
    const antes = useRef(null);
    React.useLayoutEffect(() => {
        const novo = topo.current?.querySelector(".topbar-tab[aria-current]") ?? null;
        const velho = antes.current;
        antes.current = novo ? { x: novo.offsetLeft, w: novo.offsetWidth, el: novo } : null;
        if (!novo || !velho || velho.el === novo || !novo.offsetWidth || !podeAnimar(novo) || matchMedia("(forced-colors: active)").matches)
            return;
        const t = molaDoToken(novo, "firm");
        if (!t)
            return;
        novo.animate([{ transform: `translateX(${velho.x - novo.offsetLeft}px) scaleX(${velho.w / novo.offsetWidth})`, transformOrigin: "left" },
            { transform: "none", transformOrigin: "left" }], { ...t, pseudoElement: "::after" });
    }, [atual]);
}
const SHELL_NAV_ID = "aurea-shell-nav";
const SHELL_TOC_ID = "aurea-shell-toc";
const SHELL_ASIDE_ID = "aurea-shell-aside";
function useGavetaFechaNoDesktop(docs = false) {
    useEffect(() => {
        if (typeof window === "undefined" || typeof window.matchMedia !== "function")
            return;
        const fechar = (id) => (e) => {
            if (!e.matches)
                return;
            const gaveta = document.getElementById(id);
            try {
                if (gaveta?.matches(":popover-open"))
                    gaveta.hidePopover();
            }
            catch { }
        };
        const pares = [[window.matchMedia(`(min-width: ${(docs ? ESCALA.md : ESCALA.lg) / 16}em)`), fechar(SHELL_NAV_ID)]];
        if (docs)
            pares.push([window.matchMedia(`(min-width: ${ESCALA.xl / 16}em)`), fechar(SHELL_TOC_ID)]);
        for (const [mq, f] of pares)
            mq.addEventListener?.("change", f);
        return () => { for (const [mq, f] of pares)
            mq.removeEventListener?.("change", f); };
    }, [docs]);
}
const MEDIA_MEDIA = `(min-width: ${ESCALA.lg / 16}em) and (width < ${ESCALA.xl / 16}em)`;
const MEDIA_ESTREITA = `(width < ${ESCALA.lg / 16}em)`;
function useLargura(query) {
    return useSyncExternalStore((avisar) => {
        if (typeof window === "undefined" || typeof window.matchMedia !== "function")
            return () => { };
        const mq = window.matchMedia(query);
        mq.addEventListener?.("change", avisar);
        return () => mq.removeEventListener?.("change", avisar);
    }, () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(query).matches, () => false);
}
function ProvedorDaLateral({ ligado, children, ...p }) {
    return ligado ? _jsx(Sidebar.Provider, { id: SHELL_NAV_ID, ...p, children: children }) : _jsx(_Fragment, { children: children });
}
function AppShellSidebarToggle(props) { return _jsx(Sidebar.Toggle, { ...props }); }
function useModoNaRaiz(atributo, valor) {
    React.useEffect(() => {
        if (valor === undefined || typeof document === "undefined")
            return;
        const raiz = document.documentElement;
        const antes = raiz.getAttribute(atributo);
        raiz.setAttribute(atributo, valor);
        return () => { if (antes === null)
            raiz.removeAttribute(atributo);
        else
            raiz.setAttribute(atributo, antes); };
    }, [atributo, valor]);
}
export function AppShell({ brand, navigation, navItems, currentNavId, navLabel, header, headerVariant, headerDivider, headerTabs, headerCurrentTab, headerTabsLabel, headerTabsEnd, headerActions, headerBlurred, headerScrollEffect, themeToggle = true, topbar: barraAntiga, topbarVariant: varianteAntiga, topbarDivider: fioAntigo, topbarTabs: areasAntigas, topbarCurrentTab: areaAntiga, topbarTabsLabel: nomeAntigo, topbarTabsEnd: pontaAntiga, topbarActions: acoesAntigas, topbarBlurred: embacarAntigo, topbarScrollEffect: rolagemAntiga, layout, sidebarVariant, sidebarScrollbar, sidebarFooter, sidebarCollapsed, sidebarCollapsible, sidebarToggle = "edge", sidebarShortcut = true, sidebarIndicator, sidebarPanel, sidebarContrast, defaultSidebarCollapsed, onSidebarCollapsedChange, contentVariant = "surface", highContrast, textSize, aside, asideLabel, asideVariant, children, className, ...props }) {
    const s = useAureaStrings();
    const topbar = header ?? barraAntiga, topbarVariant = headerVariant ?? varianteAntiga ?? "floating", topbarDivider = headerDivider ?? fioAntigo;
    const topbarTabs = headerTabs ?? areasAntigas, topbarCurrentTab = headerCurrentTab ?? areaAntiga, topbarTabsLabel = headerTabsLabel ?? nomeAntigo;
    const topbarTabsEnd = headerTabsEnd ?? pontaAntiga, topbarActions = headerActions ?? acoesAntigas;
    const topbarBlurred = headerBlurred ?? embacarAntigo, topbarScrollEffect = headerScrollEffect ?? rolagemAntiga;
    useModoNaRaiz("data-contrast", highContrast ? "high" : undefined);
    useModoNaRaiz("data-text", textSize === "lg" ? "lg" : undefined);
    const nadaNaLateral = navigation == null && !navItems?.length && sidebarFooter == null;
    const arranjo = layout ?? (nadaNaLateral ? "app" : "sidebar");
    const docs = arranjo === "docs", lateral = arranjo === "sidebar";
    useGavetaFechaNoDesktop(docs);
    const semLateral = !lateral && nadaNaLateral;
    const controlado = sidebarCollapsed !== undefined;
    const recolherPedido = sidebarCollapsible ?? (!docs && !controlado);
    const forma = semLateral ? undefined : recolherPedido === true ? "icon" : recolherPedido || undefined;
    const recolhe = !!forma;
    const [escolha, setEscolha] = useState(defaultSidebarCollapsed ?? null);
    const media = useLargura(MEDIA_MEDIA), estreita = useLargura(MEDIA_ESTREITA);
    const recolhida = controlado ? !!sidebarCollapsed : (escolha ?? (recolhe && media));
    const efetiva = recolhida && !estreita;
    const aviso = useRef(onSidebarCollapsedChange);
    aviso.current = onSidebarCollapsedChange;
    useEffect(() => {
        if (!recolhe || typeof window === "undefined" || typeof window.matchMedia !== "function")
            return;
        const mq = window.matchMedia(MEDIA_MEDIA);
        const aoCruzar = (e) => { if (!controlado)
            setEscolha(null); aviso.current?.(e.matches); };
        mq.addEventListener?.("change", aoCruzar);
        return () => mq.removeEventListener?.("change", aoCruzar);
    }, [recolhe, controlado]);
    const definir = (nova) => {
        if (estreita) {
            try {
                document.getElementById(SHELL_NAV_ID)?.togglePopover();
            }
            catch { }
            return;
        }
        if (!controlado)
            setEscolha(nova);
        onSidebarCollapsedChange?.(nova);
    };
    const topo = useRef(null);
    useTopoQueRola(topo, topbarScrollEffect);
    useTracoDaAreaQueAnda(topo, topbarCurrentTab);
    const ponta = themeToggle ? _jsxs(_Fragment, { children: [topbarActions, _jsx(ThemeToggle, { ...(docs ? { size: "sm" } : {}) })] }) : topbarActions;
    const variante = sidebarVariant ?? (lateral ? "flush" : undefined);
    const botaoDaGaveta = _jsx(IconButton, { className: "nav-toggle", icon: "list", label: s.navigationToggle, popoverTarget: SHELL_NAV_ID, ...(docs ? { size: "sm" } : {}) });
    return _jsx("div", { "data-contrast": highContrast ? "high" : undefined, "data-text": textSize === "lg" ? "lg" : undefined, className: cx("app-shell", docs && "app-shell-docs", lateral && "app-shell-lateral", !lateral && topbarVariant === "flush" && "app-shell-flush", !lateral && topbarVariant === "pill" && "app-shell-pill", recolhe && "app-shell-collapsible", semLateral && "app-shell-no-sidebar", aside != null && "app-shell-with-aside", className), ...props, children: _jsxs(ProvedorDaLateral, { ligado: recolhe, collapsed: efetiva, onCollapsedChange: definir, collapsible: forma, shortcut: sidebarShortcut, children: [_jsx("a", { className: "skip-link", href: `#${SHELL_MAIN_ID}`, children: s.skipToContent }), !lateral && _jsxs(Header, { ref: topo, "data-scroll-effect": topbarScrollEffect, variant: topbarVariant, divider: topbarDivider, tabs: topbarTabs, currentTab: topbarCurrentTab, tabsLabel: topbarTabsLabel, tabsEnd: topbarTabsEnd, ...(docs ? { maxWidth: "docs", ...(topbarVariant === "pill" ? {} : { size: "sm" }) } : topbarVariant === "pill" ? { maxWidth: "full" } : {}), blurred: topbarBlurred, brand: _jsxs(_Fragment, { children: [!docs && !semLateral && botaoDaGaveta, recolhe && sidebarToggle !== "none" && _jsx(AppShellSidebarToggle, { ...(docs ? { size: "sm" } : {}) }), brand] }), actions: ponta != null ? _jsxs(_Fragment, { children: [ponta, docs && !semLateral && botaoDaGaveta] }) : undefined, children: [topbar, docs && !semLateral && ponta == null && botaoDaGaveta] }), !semLateral && _jsx(Sidebar, { id: SHELL_NAV_ID, popover: "auto", variant: variante, scrollbar: sidebarScrollbar, collapsed: efetiva, collapsible: forma, indicator: sidebarIndicator, panel: sidebarPanel, contrast: sidebarContrast, items: navItems, current: currentNavId, label: navLabel, onToggle: focoDaGaveta, header: lateral ? brand : undefined, footer: sidebarFooter, children: navigation }), docs && aside != null && _jsx("div", { className: "docs-toc-bar", children: _jsxs("button", { type: "button", className: "docs-toc-toggle", popoverTarget: SHELL_TOC_ID, children: [_jsx(Icon, { name: "list-bullets" }), _jsx("span", { className: "docs-toc-current", "data-toc-current": "", children: asideLabel ?? s.tocLabel }), _jsx(Icon, { name: "caret-down" })] }) }), lateral
                    ? _jsxs("div", { className: "app-shell-column", children: [topbar != null || ponta != null
                                ? _jsx(Header, { ref: topo, "data-scroll-effect": topbarScrollEffect, variant: "flush", size: "sm", divider: topbarDivider, brand: _jsxs(_Fragment, { children: [botaoDaGaveta, recolhe && sidebarToggle !== "none" && _jsx(AppShellSidebarToggle, {})] }), actions: ponta, children: topbar })
                                : _jsxs("header", { className: "app-shell-narrow-bar", children: [botaoDaGaveta, brand] }), _jsx("main", { id: SHELL_MAIN_ID, tabIndex: -1, className: cx("content", contentVariant === "plain" && "content-plain"), children: children })] })
                    : _jsx("main", { id: SHELL_MAIN_ID, tabIndex: -1, className: cx("content", contentVariant === "plain" && "content-plain"), children: children }), aside != null && _jsx(Sidebar, { placement: "right", variant: asideVariant ?? variante, className: "app-shell-aside", "aria-label": asideLabel ?? s.tocLabel, collapsed: false, ...(docs ? { id: SHELL_TOC_ID, popover: "auto", onToggle: focoDaGaveta } : { id: SHELL_ASIDE_ID }), children: aside })] }) });
}
AppShell.SidebarToggle = AppShellSidebarToggle;
export function Separator({ orientation, spacing = "none", label, className, ...props }) {
    const ancora = useRef(null);
    const resolvida = useResponsiveValue(orientation, "horizontal", ancora);
    if (label != null)
        return _jsxs("div", { className: cx("separator-labeled", spacing !== "none" && `separator-space-${spacing}`, className), ...props, children: [_jsx("span", { className: "separator-labeled-line", "aria-hidden": "true" }), _jsx("span", { className: "separator-labeled-text", children: label }), _jsx("span", { className: "separator-labeled-line", "aria-hidden": "true" })] });
    return _jsx(BaseSeparator, { ref: ancora, orientation: resolvida, render: _jsx("hr", {}), role: undefined, "aria-orientation": resolvida === "vertical" ? "vertical" : undefined, className: cx("separator", resolvida === "vertical" && "separator-vertical", spacing !== "none" && `separator-space-${spacing}`, className), ...props });
}
