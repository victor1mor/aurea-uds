"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from "react";
import { Toast as BaseToast } from "@base-ui/react/toast";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { DirectionProvider, useDirection } from "@base-ui/react/direction-provider";
import { peleDoEixo, proprio } from "./pure.js";
import { cx, StringsContext, SpriteContext, PortalContext, ThemeContext, DensityContext, DentroDoProviderContext, avisosAncorados, usePortalContainer, useSpriteUrl, useAureaStrings } from "./internal.js";
export function AureaProvider({ children, strings, direction: direcaoPedida, spriteUrl: spritePedido, portalContainer: portalPedido, theme, defaultTheme, onThemeChange, onThemePreferenceChange, density, defaultDensity, onDensityChange, toastPlacement = "bottom", brand }) {
    const frasesDeFora = React.useContext(StringsContext), spriteDeFora = React.useContext(SpriteContext);
    const portalDeFora = React.useContext(PortalContext), direcaoDeFora = useDirection();
    const direction = direcaoPedida ?? direcaoDeFora, spriteUrl = spritePedido ?? spriteDeFora;
    const portalContainer = portalPedido === undefined ? portalDeFora : portalPedido;
    const value = React.useMemo(() => strings ? { ...frasesDeFora, ...strings } : frasesDeFora, [strings, frasesDeFora]);
    useMarcaDoDocumento(brand);
    const [prefInterna, setPrefInterna] = React.useState(defaultTheme);
    const preferencia = theme ?? prefInterna;
    const segue = preferencia === "system";
    const assina = React.useCallback((cb) => segue ? assinaEsquema(cb) : () => { }, [segue]);
    const sistemaEscuro = React.useSyncExternalStore(assina, segue ? leEsquemaEscuro : semEsquema, semEsquema);
    const resolvido = preferencia === "system" ? (sistemaEscuro ? "dark" : "light") : preferencia;
    const temaCtx = useEixoDoDocumento("theme", resolvido, undefined, undefined);
    const escolher = React.useCallback((p) => {
        if (theme === undefined)
            setPrefInterna(p);
        onThemePreferenceChange?.(p);
        onThemeChange?.(p === "system" ? (leEsquemaEscuro() ? "dark" : "light") : p);
    }, [theme, onThemeChange, onThemePreferenceChange]);
    const densCtx = useEixoDoDocumento("density", density, defaultDensity, onDensityChange);
    const tema = React.useMemo(() => ({ theme: temaCtx.valor, preference: preferencia ?? temaCtx.valor, setTheme: escolher,
        toggleTheme: () => escolher((temaCtx.valor ?? (leEsquemaEscuro() ? "dark" : "light")) === "dark" ? "light" : "dark") }), [temaCtx, preferencia, escolher]);
    const dens = React.useMemo(() => ({ density: densCtx.valor, setDensity: densCtx.set }), [densCtx]);
    const deFora = !React.useContext(DentroDoProviderContext);
    const miolo = _jsxs(BaseTooltip.Provider, { children: [children, deFora && _jsx(AureaToastViewport, { placement: toastPlacement }), deFora && _jsx(BaseToast.Provider, { toastManager: avisosAncorados, children: _jsx(AvisosAncorados, {}) })] });
    return _jsx(DentroDoProviderContext.Provider, { value: true, children: _jsx(StringsContext.Provider, { value: value, children: _jsx(SpriteContext.Provider, { value: spriteUrl, children: _jsx(PortalContext.Provider, { value: portalContainer, children: _jsx(ThemeContext.Provider, { value: tema, children: _jsx(DensityContext.Provider, { value: dens, children: _jsx(DirectionProvider, { direction: direction, children: deFora ? _jsx(BaseToast.Provider, { timeout: TEMPO_DO_AVISO, children: miolo }) : miolo }) }) }) }) }) }) });
}
function useMarcaDoDocumento(brand) {
    React.useEffect(() => {
        if (brand === undefined)
            return;
        const raiz = document.documentElement;
        const antes = raiz.getAttribute("data-brand");
        raiz.setAttribute("data-brand", brand);
        return () => { if (antes == null)
            raiz.removeAttribute("data-brand");
        else
            raiz.setAttribute("data-brand", antes); };
    }, [brand]);
}
const ESQUEMA_ESCURO = "(prefers-color-scheme: dark)";
const assinaEsquema = (cb) => {
    if (typeof matchMedia !== "function")
        return () => { };
    const m = matchMedia(ESQUEMA_ESCURO);
    m.addEventListener("change", cb);
    return () => m.removeEventListener("change", cb);
};
const leEsquemaEscuro = () => typeof matchMedia === "function" && matchMedia(ESQUEMA_ESCURO).matches;
const semEsquema = () => false;
function useEixoDoDocumento(attr, controlado, semente, aviso) {
    const [interno, setInterno] = React.useState(semente);
    const valor = controlado ?? interno;
    React.useEffect(() => {
        const raiz = document.documentElement;
        if (valor === undefined) {
            const doDoc = raiz.dataset[attr];
            if (doDoc)
                setInterno(doDoc);
            return;
        }
        if (raiz.dataset[attr] !== valor)
            raiz.dataset[attr] = valor;
    }, [attr, valor]);
    const set = React.useCallback((v) => {
        if (controlado === undefined)
            setInterno(v);
        aviso?.(v);
    }, [controlado, aviso]);
    return React.useMemo(() => ({ valor, set }), [valor, set]);
}
const comTempo = ({ duration, ...aviso }) => (duration === undefined ? aviso : { ...aviso, timeout: duration });
const comTempoNaOpcao = (opcao) => typeof opcao === "function" ? (valor) => comTempoNaOpcao(opcao(valor)) : typeof opcao === "object" && opcao ? comTempo(opcao) : opcao;
export const useToast = () => {
    const motor = BaseToast.useToastManager();
    const { add: adicionar, update: atualizar, promise: prometer } = motor;
    const add = React.useCallback((aviso) => adicionar(comTempo(aviso)), [adicionar]);
    const update = React.useCallback((id, mudanca) => {
        atualizar(id, typeof mudanca === "function" ? ((antes) => comTempo(mudanca(antes))) : comTempo(mudanca));
    }, [atualizar]);
    const promise = React.useCallback((valor, opcoes) => prometer(valor, {
        loading: comTempoNaOpcao(opcoes.loading), success: comTempoNaOpcao(opcoes.success), error: comTempoNaOpcao(opcoes.error),
    }), [prometer]);
    return React.useMemo(() => ({ ...motor, add, update, promise }), [motor, add, update, promise]);
};
const assinaHtml = (cb) => {
    if (typeof MutationObserver === "undefined")
        return () => { };
    const obs = new MutationObserver(cb);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-density"] });
    return () => obs.disconnect();
};
const leAtributo = (nome) => () => typeof document === "undefined" ? null : document.documentElement.getAttribute(nome);
const assinaTema = (cb) => { const html = assinaHtml(cb), sistema = assinaEsquema(cb); return () => { html(); sistema(); }; };
const leTema = () => typeof document === "undefined" ? null
    : document.documentElement.getAttribute("data-theme") ?? (leEsquemaEscuro() ? "dark" : "light");
const semServidor = () => null;
export function useAureaTheme() {
    const theme = React.useSyncExternalStore(assinaTema, leTema, semServidor);
    const density = React.useSyncExternalStore(assinaHtml, leAtributo("data-density"), semServidor);
    const dentroDeProvider = React.useContext(DentroDoProviderContext);
    const ctxTema = React.useContext(ThemeContext);
    const ctxDens = React.useContext(DensityContext);
    return React.useMemo(() => ({
        theme, density,
        preference: (dentroDeProvider ? ctxTema.preference : theme) ?? theme,
        setTheme: (t) => {
            if (dentroDeProvider) {
                ctxTema.setTheme(t);
                return;
            }
            document.documentElement.dataset.theme = t === "system" ? (leEsquemaEscuro() ? "dark" : "light") : t;
        },
        setDensity: (d) => {
            if (dentroDeProvider) {
                ctxDens.setDensity(d);
                return;
            }
            document.documentElement.dataset.density = d;
        },
        toggleTheme: () => {
            if (dentroDeProvider) {
                ctxTema.toggleTheme();
                return;
            }
            document.documentElement.dataset.theme = theme === "dark" ? "light" : "dark";
        },
    }), [theme, density, dentroDeProvider, ctxTema, ctxDens]);
}
const TEMPO_DO_AVISO = 4000;
const ICONE_DO_AVISO = { info: "info", success: "check-circle", warning: "warning", danger: "x-circle" };
function AureaToastList({ placement }) {
    const { toasts } = BaseToast.useToastManager();
    const s = useAureaStrings();
    const arrasto = [placement.startsWith("top") ? "up" : "down", "right"];
    return _jsx(_Fragment, { children: toasts.map(t => {
            const tipo = t.type === "error" ? "danger" : t.type;
            return _jsxs(BaseToast.Root, { toast: t, swipeDirection: arrasto, className: cx("toast", tipo && `toast-${tipo}`), children: [_jsxs(BaseToast.Content, { className: "toast-content", children: [_jsx("span", { className: "toast-indicator", "aria-hidden": "true", children: tipo === "loading" ? _jsx("span", { className: "spinner" }) : _jsx(Icon, { name: proprio(ICONE_DO_AVISO, tipo) ?? "info" }) }), _jsxs("div", { className: "toast-text", children: [_jsx(BaseToast.Title, { className: "toast-title", render: _jsx("strong", {}) }), t.description ? _jsx(BaseToast.Description, { className: "toast-description" }) : null] }), t.actionProps ? _jsx(BaseToast.Action, { className: "btn btn-tertiary btn-sm toast-action" }) : null] }), _jsx(BaseToast.Close, { className: "btn btn-tertiary close-button toast-close", "aria-label": s.dismissNotification, children: _jsx("span", { children: _jsx(Icon, { name: "x", weight: "bold" }) }) })] }, t.id);
        }) });
}
function AureaToastViewport({ placement }) {
    const portal = usePortalContainer();
    return _jsx(BaseToast.Portal, { container: portal, children: _jsx(BaseToast.Viewport, { className: cx("toast-stack", `toast-stack-${placement}`), children: _jsx(AureaToastList, { placement: placement }) }) });
}
function AvisosAncorados() {
    const { toasts } = BaseToast.useToastManager();
    const portal = usePortalContainer();
    return _jsx(BaseToast.Portal, { container: portal, children: _jsx(BaseToast.Viewport, { role: undefined, "aria-label": undefined, children: toasts.map(t => {
                const falhou = t.type === "danger";
                const url = t.data?.url;
                const ancora = t.positionerProps?.anchor;
                const fechar = (devolverFoco) => { avisosAncorados.close(t.id); if (devolverFoco && ancora instanceof HTMLElement)
                    ancora.focus(); };
                const aviso = _jsxs("div", { className: cx("toast-anchored", falhou && "toast-anchored-danger"), children: [_jsx("span", { className: "toast-anchored-icon", "aria-hidden": "true" }), _jsx(BaseToast.Title, { render: _jsx("span", {}) })] });
                return _jsx(BaseToast.Positioner, { toast: t, className: "toast-anchored-positioner", children: falhou
                        ? _jsxs(BaseToast.Root, { toast: t, className: "toast-anchored-stack", children: [aviso, _jsx("input", { className: "input toast-anchored-link", readOnly: true, value: url ?? "", "aria-label": typeof t.title === "string" ? t.title : undefined, ref: el => { if (el) {
                                        el.focus();
                                        el.select();
                                    } }, onKeyDown: e => { if (e.key === "Escape") {
                                        e.preventDefault();
                                        fechar(true);
                                    } }, onBlur: () => fechar(false) })] })
                        : _jsxs(BaseToast.Root, { toast: t, className: "toast-anchored", children: [_jsx("span", { className: "toast-anchored-icon", "aria-hidden": "true" }), _jsx(BaseToast.Title, { render: _jsx("span", {}) })] }) }, t.id);
            }) }) });
}
import { NOMES_PHOSPHOR, NOMES_BOLD } from "./icon-names.js";
import { useMomentoDoIcone, useTrocaDoIcone } from "./vida-client.js";
const idDoIcone = (name, weight = "regular") => weight === "fill" && NOMES_PHOSPHOR.has(name) ? `i-${name}-fill`
    : weight === "bold" && NOMES_BOLD.has(name) ? `i-${name}-bold` : `i-${name}`;
export function Icon({ name, spriteUrl, size, weight, color, label, className, style, ...props }) {
    const base = useSpriteUrl();
    const sprite = spriteUrl ?? base;
    const id = typeof name === "function" ? null : idDoIcone(name, weight);
    const { ref, troca, fim } = useTrocaDoIcone(id, typeof name === "string" ? name : null);
    useMomentoDoIcone(ref, typeof name === "string" ? name : null, weight);
    const nome = label ? { role: "img", ["aria-label"]: label } : { ["aria-hidden"]: true };
    const pele = { className: cx("icon", peleDoEixo("icon", size), className), style: color ? { color, ...style } : style };
    if (typeof name === "function") {
        const Desenho = name;
        return _jsx(Desenho, { ...nome, ...pele, ...props });
    }
    return _jsx("svg", { ref: ref, ...nome, ...pele, ...props, children: troca ? _jsxs(_Fragment, { children: [_jsx("use", { className: "icon-out", href: `${sprite}#${troca.de}` }, `o${troca.n}`), _jsx("use", { className: "icon-in", href: `${sprite}#${id}`, onAnimationEnd: fim }, `i${troca.n}`)] })
            : _jsx("use", { href: `${sprite}#${id}` }) });
}
