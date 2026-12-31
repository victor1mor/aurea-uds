"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useRef, forwardRef, cloneElement } from "react";
import { molaDoToken, podeAnimar, useDestaqueQueDesliza, useIconesQueTrocam, useLarguraComMola, useSegurar, useTomQueMuda, TextoQueTroca } from "./vida-client.js";
import { classesResponsivas, ehResponsivo, juntarToque, peleDoEixo, soOValor, valorBase } from "./pure.js";
import { useResponsiveValue } from "./responsivo-runtime.js";
import { Toolbar as BaseToolbar } from "@base-ui/react/toolbar";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { cx, useAureaStrings, useDeslize, usePortalContainer, DentroDoProviderContext, avisosAncorados } from "./internal.js";
import { Kbd } from "./markup.js";
import { Icon, useAureaTheme } from "./system.js";
const EIXOS = {
    primary: ["solid", "brand"], secondary: ["solid", "neutral"], tertiary: ["solid", "neutral"],
    outline: ["outline", "neutral"], ghost: ["ghost", "neutral"],
    "primary-outline": ["outline", "brand"], "primary-ghost": ["ghost", "brand"],
    danger: ["solid", "danger"], "danger-outline": ["outline", "danger"], "danger-ghost": ["ghost", "danger"],
    link: ["link", "neutral"], "link-primary": ["link", "brand"], "link-danger": ["link", "danger"],
    nav: ["nav", "neutral"], "danger-soft": ["soft", "danger"]
};
const SO_EIXOS = new Set(["danger-soft"]);
const CLASSE_ANTIGA = new Map(Object.entries(EIXOS)
    .filter(([v]) => v !== "secondary" && !SO_EIXOS.has(v)).map(([v, [a, t]]) => [`${a}/${t}`, v]));
export function buttonSkin(variant, appearance, tone) {
    if (variant === undefined && appearance === undefined && tone === undefined)
        return "btn-primary";
    if (appearance === undefined && tone === undefined && !(variant && SO_EIXOS.has(variant)))
        return `btn-${variant ?? "tertiary"}`;
    const [a0, t0] = EIXOS[variant ?? "tertiary"];
    const a = appearance ?? a0, t = tone ?? t0;
    const antiga = CLASSE_ANTIGA.get(`${a}/${t}`);
    return antiga ? `btn-${antiga}` : cx(`btn-${a}`, `btn-tone-${t}`);
}
let avisouSemProvider = false;
async function compartilhar(botao, dados, s, dentroDoProvider) {
    const url = dados.url ?? window.location.href;
    const pacote = { url, ...(dados.title ? { title: dados.title } : null), ...(dados.text ? { text: dados.text } : null) };
    const vanilla = window.Aurea;
    if (!dentroDoProvider && vanilla?.share) {
        vanilla.share(botao);
        return;
    }
    const avisar = (falhou) => {
        if (!dentroDoProvider) {
            if (!avisouSemProvider) {
                avisouSemProvider = true;
                console.error("Aurea: <Button share> copied the link but has no way to say so — wrap the app in <AureaProvider> (or load aurea.js on the page).");
            }
            return;
        }
        avisosAncorados.add({ title: falhou ? s.linkCopyFailed : s.linkCopied, type: falhou ? "danger" : "success",
            timeout: falhou ? 0 : 2000, data: { url: falhou ? url : undefined },
            positionerProps: { anchor: botao, side: "bottom", align: "start", sideOffset: 8 } });
    };
    const sabeCompartilhar = typeof navigator.share === "function" && (typeof navigator.canShare !== "function" || navigator.canShare(pacote));
    if (sabeCompartilhar) {
        try {
            await navigator.share(pacote);
            return;
        }
        catch (e) {
            if (e?.name === "AbortError")
                return;
        }
    }
    try {
        if (typeof navigator.clipboard?.writeText !== "function")
            throw new Error("no clipboard");
        await navigator.clipboard.writeText(url);
        avisar(false);
    }
    catch {
        avisar(true);
    }
}
const GrupoDeBotoesContext = React.createContext(null);
const barrar = (e) => { e.preventDefault(); e.stopPropagation(); };
const aciona = (e) => e.key === "Enter" || e.key === " " || e.key === "ArrowUp" || e.key === "ArrowDown"
    || (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey);
function inertes(p) {
    const d = p;
    const tecla = (deApp) => (e) => {
        if (!aciona(e)) {
            deApp?.(e);
            return;
        }
        if (e.key === "Enter" || e.key === " ")
            barrar(e);
    };
    return { onClick: barrar, onClickCapture: barrar, onDoubleClick: undefined, onDoubleClickCapture: undefined, onAuxClick: undefined,
        onAuxClickCapture: undefined, onMouseDown: undefined, onMouseDownCapture: undefined, onMouseUp: undefined, onMouseUpCapture: undefined,
        onPointerDown: undefined, onPointerDownCapture: undefined, onPointerUp: undefined, onPointerUpCapture: undefined,
        onTouchStart: undefined, onTouchStartCapture: undefined, onTouchEnd: undefined, onTouchEndCapture: undefined, onKeyPress: undefined,
        onKeyDown: tecla(d.onKeyDown), onKeyDownCapture: d.onKeyDownCapture && tecla(d.onKeyDownCapture),
        onKeyUp: tecla(d.onKeyUp), onKeyUpCapture: d.onKeyUpCapture && tecla(d.onKeyUpCapture) };
}
const semAviso = () => () => { };
const NOME_DA_TECLA = { ctrl: "Control", control: "Control", "⌃": "Control", cmd: "Meta", command: "Meta", "⌘": "Meta", meta: "Meta",
    shift: "Shift", "⇧": "Shift", alt: "Alt", option: "Alt", "⌥": "Alt", enter: "Enter", "↵": "Enter", esc: "Escape", escape: "Escape" };
const atalhoAnunciado = (kbd) => typeof kbd === "string" ? (kbd || undefined)
    : kbd && kbd.length > 0 ? kbd.map(k => NOME_DA_TECLA[k.toLowerCase()] ?? k).join("+") : undefined;
export const Button = /*@__PURE__*/ forwardRef(function Button({ variant: variantPedida, appearance, tone, size: sizePedido, quiet, loading, leadingIcon, trailingIcon, leading, trailing, className, children, disabled: disabledPedido, type = "button", href, fullWidth, grow, target, rel, download, kbd, onPress, onClick: onClickPedido, onClickCapture, "aria-disabled": ariaDisabled, render, share, glow, ring, onHoldConfirm, holdDuration = 1200, holdConfirmed, loadingText, keepWidth, ...props }, ref) {
    const grupo = React.useContext(GrupoDeBotoesContext);
    const onClick = juntarToque(onPress, onClickPedido);
    const variant = variantPedida ?? grupo?.variant;
    const size = sizePedido ?? grupo?.size ?? "md";
    const disabled = disabledPedido ?? grupo?.disabled;
    const responsivo = ehResponsivo(size);
    const base = valorBase(size) ?? "md";
    const trocaOcupado = !!loading && loadingText !== undefined;
    const circulo = trocaOcupado && loadingText === false && !fullWidth && !grow;
    const pele = buttonSkin(variant, appearance, tone);
    const cls = cx("btn", pele, responsivo ? classesResponsivas("size", size) : (base !== "md" && `btn-${base}`), fullWidth && "btn-block", grow && "btn-grow", quiet && "btn-quiet", circulo && "btn-loading-circle", className);
    const temConteudo = children != null && children !== false;
    const textoPedido = typeof children === "string" || typeof children === "number" ? String(children) : null;
    const texto = trocaOcupado ? (loadingText === false ? null : loadingText) : textoPedido;
    const raiz = useRef(null);
    const juntarRef = React.useCallback((n) => { raiz.current = n; if (typeof ref === "function")
        ref(n);
    else if (ref)
        ref.current = n; }, [ref]);
    const chaveDaForma = `${texto ?? ""}|${loading ? 1 : 0}|${circulo ? 1 : 0}|${String(leadingIcon ?? "")}|${String(trailingIcon ?? "")}`;
    const maiorLargura = useRef(0);
    React.useLayoutEffect(() => {
        const el = raiz.current;
        if (!keepWidth || !el)
            return;
        el.style.removeProperty("min-inline-size");
        maiorLargura.current = Math.max(maiorLargura.current, el.getBoundingClientRect().width);
        el.style.minInlineSize = `${maiorLargura.current}px`;
    }, [chaveDaForma, keepWidth]);
    useLarguraComMola(raiz, chaveDaForma, !fullWidth && !grow);
    useIconesQueTrocam(raiz, chaveDaForma);
    useTomQueMuda(raiz, pele);
    const segurar = useSegurar(raiz, { ativo: !!onHoldConfirm && !disabled && !loading && !(ariaDisabled === true || ariaDisabled === "true"), duracao: holdDuration, aoConfirmar: onHoldConfirm, confirmado: holdConfirmed });
    const idDaDica = React.useId();
    const inner = circulo ? _jsxs(_Fragment, { children: [_jsx("span", { className: "spinner" }), _jsx("span", { className: "sr-only", children: children })] }) : _jsxs(_Fragment, { children: [leading, loading ? _jsx("span", { className: "spinner" }) : leadingIcon && _jsx(Icon, { name: leadingIcon }), (temConteudo || !loading || trocaOcupado) && (texto !== null ? _jsx(TextoQueTroca, { children: texto }) : _jsx("span", { children: children })), typeof kbd === "string" ? (kbd && _jsx(Kbd, { className: "btn-kbd", children: kbd })) : kbd && kbd.length > 0 && _jsx("span", { className: "btn-kbds", children: kbd.map((k, i) => _jsx(Kbd, { className: "btn-kbd", children: k }, i)) }), trailingIcon && _jsx(Icon, { name: trailingIcon }), trailing] });
    const inerte = ariaDisabled === true || ariaDisabled === "true";
    const off = disabled || loading;
    const hidratado = React.useSyncExternalStore(semAviso, () => true, () => false);
    const ocupado = !!loading && !disabled;
    const preso = !disabled && (!!loading || inerte);
    const atravessou = useRef(false);
    React.useLayoutEffect(() => { if (loading)
        atravessou.current = true; }, [loading]);
    const umaVezPorTecla = loading === undefined ? undefined : (e) => {
        if (e.key === "Enter") {
            if (!e.repeat)
                atravessou.current = false;
            else if (atravessou.current) {
                e.preventDefault();
                return;
            }
        }
        props.onKeyDown?.(e);
    };
    const shared = { "aria-keyshortcuts": atalhoAnunciado(kbd), "aria-busy": loading || undefined,
        "data-glow": glow === undefined ? undefined : String(glow), "data-ring": ring === undefined ? undefined : String(ring) };
    const s = useAureaStrings();
    const dentroDoProvider = React.useContext(DentroDoProviderContext);
    const marcaDoShare = share ? { "data-aurea-share": "", "data-aurea-share-url": share.url, "data-aurea-share-title": share.title,
        "data-aurea-share-text": share.text, "data-aurea-share-copied": s.linkCopied, "data-aurea-share-failed": s.linkCopyFailed } : undefined;
    const aoClicarNoShare = share ? (e) => {
        onClick?.(e);
        if (e.defaultPrevented)
            return;
        e.preventDefault();
        void compartilhar(e.currentTarget, share, s, dentroDoProvider);
    } : onClick;
    const eventos = (off || inerte) ? inertes(props) : { onClick: onClick, onClickCapture: onClickCapture };
    if (render) {
        const dele = (render.props ?? {});
        return cloneElement(render, { ref: juntarRef, ...shared, ...props, ...dele, className: cx(cls, dele.className), ...((off || inerte) ? { "aria-disabled": true, ...inertes({ ...props, ...dele }) } : { onClick: dele.onClick ?? onClick, onClickCapture: dele.onClickCapture ?? onClickCapture, ...(umaVezPorTecla && !dele.onKeyDown && { onKeyDown: umaVezPorTecla }) }), children: inner });
    }
    if (href !== undefined)
        return _jsx("a", { ref: juntarRef, className: cls, target: target, rel: rel, download: download, ...shared, ...props, ...(off ? { "aria-disabled": true } : { href }), ...eventos, children: inner });
    const estado = { disabled: disabled || (!!loading && !hidratado), "aria-disabled": inerte || ocupado || undefined };
    if (onHoldConfirm)
        return _jsxs(_Fragment, { children: [_jsxs("button", { ref: juntarRef, type: type, className: cx(cls, "btn-hold"), ...estado, "aria-describedby": cx(idDaDica, props["aria-describedby"]), ...shared, ...props, ...(preso ? inertes(props) : segurar), onClick: preso ? barrar : (e) => e.preventDefault(), children: [inner, _jsx("span", { className: "btn-hold-fill", "aria-hidden": "true", children: inner })] }), _jsx("span", { id: idDaDica, className: "sr-only", children: s.holdToConfirm })] });
    return _jsx("button", { ref: juntarRef, type: type, className: cls, ...estado, ...shared, ...marcaDoShare, onClick: aoClicarNoShare, onClickCapture: onClickCapture, ...props, ...(preso ? inertes(props) : umaVezPorTecla && { onKeyDown: umaVezPorTecla }), children: inner });
});
function temConteudoVisivel(children) {
    const itens = React.Children.toArray(children);
    return itens.some(item => {
        if (typeof item === "string")
            return item.trim().length > 0;
        if (typeof item === "number" || typeof item === "bigint")
            return true;
        if (!React.isValidElement(item))
            return false;
        const p = item.props;
        if (p["aria-hidden"] === true || p["aria-hidden"] === "true")
            return false;
        if (typeof p["aria-label"] === "string" && p["aria-label"].trim())
            return true;
        if (typeof p.alt === "string" && p.alt.trim())
            return true;
        return temConteudoVisivel(p.children);
    });
}
export function Toggle({ pressed, defaultPressed, onPressedChange, value, icon, label, size: sizePedido, disabled, id, className, children, variant = "default", pressedStyle, area }) {
    const grupo = React.useContext(GrupoDeBotoesContext);
    const size = sizePedido ?? grupo?.size;
    const textoVisivel = temConteudoVisivel(children);
    const rotuloVisivel = typeof label === "string" && label.trim().length > 0;
    if (!textoVisivel && !rotuloVisivel)
        console.error("Aurea: <Toggle> without visible `children` and without `label` has no accessible name — screen reader users find an unnamed button. Pass `label` when the toggle is icon-only.");
    const tamanho = ehResponsivo(size) ? classesResponsivas("size", size) : ((valorBase(size) ?? "md") !== "md" && `btn-${valorBase(size)}`);
    return _jsxs(BaseToggle, { id: id, value: value, disabled: disabled, pressed: pressed, defaultPressed: defaultPressed, onPressedChange: soOValor(onPressedChange), "aria-label": textoVisivel ? undefined : (rotuloVisivel ? label : undefined), "data-pressed-style": pressedStyle, className: cx("btn", variant === "ghost" ? "btn-ghost" : "btn-tertiary", !area && tamanho, !textoVisivel && !area && "btn-icon", "toggle", area && "toggle-area", area === "pill" && "toggle-area-pill", className), children: [icon && _jsx(Icon, { name: icon }), children] });
}
export const IconButton = /*@__PURE__*/ forwardRef(function IconButton({ label, icon, variant, className, loading, ...props }, ref) { const grupo = React.useContext(GrupoDeBotoesContext); return _jsx(Button, { ref: ref, variant: variant ?? (grupo?.variant ? undefined : "ghost"), className: cx("btn-icon", className), "aria-label": label, loading: loading, ...props, children: loading ? null : _jsx(Icon, { name: icon }) }); });
export const CloseButton = /*@__PURE__*/ forwardRef(function CloseButton({ label, className, children, ...props }, ref) {
    const s = useAureaStrings();
    return _jsx(Button, { ref: ref, variant: "tertiary", className: cx("close-button", className), "aria-label": label ?? s.close, ...props, children: children ?? _jsx(Icon, { name: "x", weight: "bold" }) });
});
function trocarTemaAtravessando(botao, modo, trocar) {
    const doc = document, html = document.documentElement;
    const mola = molaDoToken(html, "smooth");
    if (!doc.startViewTransition || reduzMovimentoDaPagina() || !mola) {
        trocar();
        return;
    }
    const r = botao.getBoundingClientRect(), W = innerWidth, H = innerHeight, cx0 = r.left + r.width / 2, cy0 = r.top + r.height / 2;
    html.setAttribute("data-aurea-theme-transition", "");
    const vt = doc.startViewTransition(() => new Promise(pronto => {
        const obs = new MutationObserver(() => { obs.disconnect(); pronto(); });
        obs.observe(html, { attributes: true, attributeFilter: ["data-theme"] });
        trocar();
        setTimeout(() => { obs.disconnect(); pronto(); }, 150);
    }));
    const tempo = { duration: mola.duration * 1.1, easing: mola.easing };
    vt.ready.then(() => {
        if (modo === "eclipse") {
            const R = Math.hypot(W, H);
            html.animate({ clipPath: [`circle(${R}px at ${-R}px ${H / 2}px)`, `circle(${R}px at ${W / 2}px ${H / 2}px)`] }, { ...tempo, duration: tempo.duration * 1.25, pseudoElement: "::view-transition-new(root)" });
            html.animate({ filter: ["brightness(1)", "brightness(.55)"] }, { ...tempo, duration: tempo.duration * 1.25, pseudoElement: "::view-transition-old(root)" });
        }
        else {
            const raio = Math.hypot(Math.max(cx0, W - cx0), Math.max(cy0, H - cy0));
            html.animate({ clipPath: [`circle(0px at ${cx0}px ${cy0}px)`, `circle(${raio}px at ${cx0}px ${cy0}px)`] }, { ...tempo, pseudoElement: "::view-transition-new(root)" });
        }
    }, () => { });
    vt.finished.then(() => html.removeAttribute("data-aurea-theme-transition"), () => html.removeAttribute("data-aurea-theme-transition"));
}
const SEM_CHAVE = { current: null };
const reduzMovimentoDaPagina = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
export const ThemeToggle = /*@__PURE__*/ forwardRef(function ThemeToggle({ className, mode = "light-dark", transition = "reveal", ...props }, ref) {
    const { theme, preference, toggleTheme, setTheme } = useAureaTheme();
    const s = useAureaStrings();
    const escuro = theme === "dark";
    const icone = useRef(null);
    const temaDeAntes = useRef(theme);
    const juntarRef = React.useCallback((n) => { icone.current = n; if (typeof ref === "function")
        ref(n);
    else if (ref)
        ref.current = n; }, [ref]);
    React.useLayoutEffect(() => {
        const antes = temaDeAntes.current;
        temaDeAntes.current = theme;
        const el = icone.current?.querySelector("svg");
        if (antes === undefined || antes === theme || !el || !podeAnimar(icone.current))
            return;
        const mola = molaDoToken(el, "firm");
        if (!mola)
            return;
        const sentido = (theme === "dark" ? 1 : -1) * (getComputedStyle(el).direction === "rtl" ? -1 : 1);
        el.animate([{ transform: `translateX(calc(var(--space-1) * ${-sentido})) rotate(-90deg) scale(.5)`, filter: "blur(4px)", opacity: 0 }, { transform: "none", filter: "blur(0)", opacity: 1 }], mola);
    }, [theme]);
    const nome = React.useId();
    const chave3 = useRef(null);
    const forcadas = typeof matchMedia === "function" && matchMedia("(forced-colors: active)").matches;
    useDeslize(mode === "light-dark-system" && !forcadas ? chave3 : SEM_CHAVE, ".theme-switch-option:has(:checked)", preference, { manterFundo: true });
    const preferenciaDeAntes = useRef(preference);
    React.useLayoutEffect(() => {
        const antes = preferenciaDeAntes.current;
        preferenciaDeAntes.current = preference;
        const raiz = chave3.current;
        if (mode !== "light-dark-system" || !raiz || antes === preference || !podeAnimar(raiz))
            return;
        const ordem = ["light", "dark", "system"], de = ordem.indexOf(antes ?? ""), para = ordem.indexOf(preference ?? "");
        if (de < 0 || para < 0)
            return;
        const glifo = raiz.querySelector(".theme-switch-option:has(:checked) .icon");
        const mola = molaDoToken(raiz, "firm");
        if (!glifo || !mola)
            return;
        const sentido = Math.sign(para - de) * (getComputedStyle(raiz).direction === "rtl" ? -1 : 1);
        glifo.animate([{ transform: `translateX(calc(var(--space-1) * ${-sentido}))` }, { transform: "none" }], mola);
    }, [preference]);
    if (mode === "light-dark-system") {
        const opcoes = [["light", "sun", s.themeLight], ["dark", "moon", s.themeDark], ["system", "monitor", s.themeSystem]];
        return _jsx("div", { ref: chave3, role: "radiogroup", "aria-label": s.themeChoice, className: cx("theme-switch", className), children: opcoes.map(([v, icone, rotulo]) => {
                const marcada = preference === v;
                return _jsxs("label", { className: "theme-switch-option", children: [_jsx("input", { type: "radio", className: "theme-switch-input", name: nome, value: v, checked: marcada, disabled: props.disabled, "aria-label": rotulo, onChange: () => setTheme(v) }), _jsx(Icon, { name: icone, size: "sm", weight: marcada ? "fill" : "regular" })] }, v);
            }) });
    }
    return _jsx(Button, { ref: juntarRef, variant: "ghost", className: cx("btn-icon", escuro ? "theme-toggle-sun" : "theme-toggle-moon", className), "aria-label": escuro ? s.themeToLight : s.themeToDark, onClick: (e) => { if (transition === "none")
            toggleTheme();
        else
            trocarTemaAtravessando(e.currentTarget, transition, toggleTheme); }, ...props, children: _jsx(Icon, { name: escuro ? "sun" : "moon", weight: "fill" }) });
});
export function ButtonGroup({ label, orientation, variant, size, fullWidth, disabled, detached, className, ref: deFora, onPointerOver, onPointerLeave, ...props }) {
    const s = useAureaStrings();
    const grupo = React.useMemo(() => ({ variant, size, disabled }), [variant, size, disabled]);
    const raiz = useRef(null);
    const juntarRef = React.useCallback((n) => { raiz.current = n; if (typeof deFora === "function")
        deFora(n);
    else if (deFora)
        deFora.current = n; }, [deFora]);
    const segue = useDestaqueQueSegue(raiz);
    return _jsx(GrupoDeBotoesContext.Provider, { value: grupo, children: _jsx("div", { ref: juntarRef, role: "group", "aria-label": label ?? s.optionsLabel, className: cx("btn-group", peleDoEixo("btn-group", orientation, "horizontal", "btn-group"), detached && "btn-group-detached", fullWidth && "btn-group-full", className), onPointerOver: e => { onPointerOver?.(e); segue.sobre(e); }, onPointerLeave: e => { onPointerLeave?.(e); segue.sai(); }, ...props }) });
}
function useDestaqueQueSegue(raiz) {
    const [chave, setChave] = React.useState(0);
    useDeslize(raiz, ":scope > [data-hover-follow-at]", chave);
    const marcado = () => raiz.current?.querySelector(":scope > [data-hover-follow-at]") ?? null;
    return {
        sobre(e) {
            const g = raiz.current;
            if (e.pointerType !== "mouse" || !g || coresForcadas())
                return;
            const b = e.target?.closest?.(".btn");
            if (!b || b.parentElement !== g || b.matches(":disabled,[aria-disabled=true]") || b.hasAttribute("data-hover-follow-at"))
                return;
            if (!g.hasAttribute("data-hover-follow")) {
                const outro = [...g.children].find(c => c !== b && c.classList.contains("btn"));
                if (!outro || !semFundo(getComputedStyle(outro).backgroundColor))
                    return;
                g.setAttribute("data-hover-follow", "");
            }
            marcado()?.removeAttribute("data-hover-follow-at");
            b.setAttribute("data-hover-follow-at", "");
            setChave(c => c + 1);
        },
        sai() {
            const g = raiz.current;
            if (!g?.hasAttribute("data-hover-follow"))
                return;
            marcado()?.removeAttribute("data-hover-follow-at");
            g.removeAttribute("data-hover-follow");
            setChave(c => c + 1);
        },
    };
}
const coresForcadas = () => typeof matchMedia === "function" && matchMedia("(forced-colors: active)").matches;
const semFundo = (cor) => { const c = cor.split(" ").join(""); return c === "transparent" || c.endsWith(",0)") || c.endsWith("/0)"); };
const ITENS_DA_BARRA = "button:not(.toolbar-more),a[href]";
function caixaQueLimita(tb) {
    const doc = tb.ownerDocument, win = doc.defaultView;
    for (let c = tb.parentElement; c && c !== doc.body && c !== doc.documentElement; c = c.parentElement) {
        if (win && win.getComputedStyle(c).overflowX !== "visible")
            return c;
    }
    return doc.documentElement;
}
function arrumarSobras(tb, mais) {
    for (const g of tb.querySelectorAll(".toolbar-group")) {
        if ([...g.querySelectorAll(ITENS_DA_BARRA)].some(b => !b.hasAttribute("data-overflowing")))
            g.removeAttribute("data-overflowing");
        else
            g.setAttribute("data-overflowing", "");
    }
    let depois = false;
    const filhos = [...tb.children].filter(c => c !== mais);
    for (let i = filhos.length - 1; i >= 0; i--) {
        const c = filhos[i];
        if (c.classList.contains("toolbar-sep")) {
            if (depois)
                c.removeAttribute("data-overflowing");
            else
                c.setAttribute("data-overflowing", "");
            continue;
        }
        if (!c.hasAttribute("data-overflowing"))
            depois = true;
    }
}
function medirTransbordo(tb, mais) {
    for (const el of tb.querySelectorAll("[data-overflowing]"))
        el.removeAttribute("data-overflowing");
    if (mais)
        mais.hidden = true;
    tb.style.maxInlineSize = "";
    const caixa = caixaQueLimita(tb), win = tb.ownerDocument.defaultView;
    if (win) {
        const cs = win.getComputedStyle(caixa), r = caixa.getBoundingClientRect();
        const raiz = caixa === tb.ownerDocument.documentElement;
        const esquerda = raiz ? 0 : r.left + caixa.clientLeft + parseFloat(cs.paddingLeft);
        const dentro = caixa.clientWidth - (raiz ? 0 : parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight));
        const t = tb.getBoundingClientRect();
        if (t.right > esquerda + dentro + 0.5 || t.left < esquerda - 0.5)
            tb.style.maxInlineSize = `${Math.max(0, Math.floor(dentro - Math.max(0, t.left - esquerda)))}px`;
    }
    if (tb.scrollWidth <= tb.clientWidth + 1)
        return 0;
    if (!mais)
        return 1;
    mais.hidden = false;
    const itens = [...tb.querySelectorAll(ITENS_DA_BARRA)];
    let n = 0;
    for (let i = itens.length - 1; i >= 0 && tb.scrollWidth > tb.clientWidth + 1; i--) {
        itens[i].setAttribute("data-overflowing", "");
        n++;
        arrumarSobras(tb, mais);
    }
    return n;
}
function lerFora(tb) {
    return [...tb.querySelectorAll(ITENS_DA_BARRA)].filter(el => el.hasAttribute("data-overflowing")).map(el => {
        const p = el.getAttribute("aria-pressed");
        return { el, nome: el.getAttribute("aria-label") || el.textContent?.trim() || "", icone: el.querySelector("svg"),
            desligado: el.disabled || el.getAttribute("aria-disabled") === "true", ligado: p == null ? null : p === "true" };
    });
}
function IconeDoBotao({ icone }) {
    return icone ? _jsx("span", { className: "toolbar-more-icon", "aria-hidden": "true", ref: el => { if (el && !el.firstChild)
            el.appendChild(icone.cloneNode(true)); } }) : null;
}
function PopupDoMais({ label, children }) {
    const ref = useRef(null);
    useDestaqueQueDesliza(ref);
    return _jsx(BaseMenu.Popup, { ref: ref, className: "menu", "aria-label": label, "data-menu-vida": "", children: children });
}
const BotaoMais = /*@__PURE__*/ forwardRef(function BotaoMais({ barra, label }, ref) {
    const portal = usePortalContainer();
    const [itens, setItens] = React.useState([]);
    const reler = () => { if (barra.current)
        setItens(lerFora(barra.current)); };
    return _jsxs(BaseMenu.Root, { onOpenChange: aberto => { if (aberto)
            reler(); }, children: [_jsx(BaseToolbar.Button, { ref: ref, render: _jsx(BaseMenu.Trigger, { render: _jsx(Button, { variant: "ghost", className: "btn-icon toolbar-more", "aria-label": label }) }), children: _jsx(Icon, { name: "dots-three" }) }), _jsx(BaseMenu.Portal, { container: portal, children: _jsx(BaseMenu.Positioner, { className: "positioner", side: "bottom", align: "end", sideOffset: 6, children: _jsx(PopupDoMais, { label: label, children: itens.map((x, i) => x.ligado == null
                            ? _jsxs(BaseMenu.Item, { className: "menu-item", disabled: x.desligado, onClick: () => x.el.click(), children: [_jsx(IconeDoBotao, { icone: x.icone }), x.nome] }, i)
                            : _jsxs(BaseMenu.CheckboxItem, { className: "menu-item", disabled: x.desligado, checked: x.ligado, onCheckedChange: () => { x.el.click(); requestAnimationFrame(reler); }, children: [_jsx("span", { className: "menu-mark", "aria-hidden": "true", children: _jsx(BaseMenu.CheckboxItemIndicator, { children: _jsx(Icon, { name: "check", size: "sm" }) }) }), _jsx(IconeDoBotao, { icone: x.icone }), x.nome] }, i)) }) }) })] });
});
export function Toolbar({ orientation, label, className, pressedStyle, tone = "default", children, ...props }) {
    const s = useAureaStrings();
    const ancora = useRef(null);
    const resolvida = useResponsiveValue(orientation, "horizontal", ancora);
    const deitada = resolvida !== "vertical";
    const mais = useRef(null);
    const [fora, setFora] = React.useState(0);
    React.useLayoutEffect(() => {
        const tb = ancora.current;
        if (!tb || !deitada)
            return;
        const win = tb.ownerDocument.defaultView;
        if (!win)
            return;
        tb.setAttribute("data-overflow", "menu");
        let quadro = 0, adiada = false;
        const medir = () => setFora(medirTransbordo(tb, mais.current));
        const ocupado = () => { const m = mais.current; return !!m && (m === tb.ownerDocument.activeElement || m.getAttribute("aria-expanded") === "true"); };
        const refazer = () => { win.cancelAnimationFrame(quadro); quadro = win.requestAnimationFrame(() => { if (ocupado()) {
            adiada = true;
            return;
        } medir(); }); };
        const saiu = () => { if (adiada) {
            adiada = false;
            refazer();
        } };
        tb.addEventListener("focusout", saiu);
        medir();
        const ro = typeof ResizeObserver === "function" ? new ResizeObserver(refazer) : null;
        ro?.observe(caixaQueLimita(tb));
        const mo = new MutationObserver(refazer);
        mo.observe(tb, { childList: true, subtree: true, characterData: true });
        const raiz = new MutationObserver(refazer);
        raiz.observe(tb.ownerDocument.documentElement, { attributes: true, attributeFilter: ["data-text", "data-contrast", "data-density", "data-brand", "class", "style"] });
        win.addEventListener("resize", refazer);
        const fontes = tb.ownerDocument.fonts;
        fontes?.addEventListener?.("loadingdone", refazer);
        return () => {
            win.cancelAnimationFrame(quadro);
            tb.removeEventListener("focusout", saiu);
            ro?.disconnect();
            mo.disconnect();
            raiz.disconnect();
            win.removeEventListener("resize", refazer);
            fontes?.removeEventListener?.("loadingdone", refazer);
            tb.removeAttribute("data-overflow");
            tb.style.maxInlineSize = "";
            for (const el of tb.querySelectorAll("[data-overflowing]"))
                el.removeAttribute("data-overflowing");
            setFora(0);
        };
    }, [deitada]);
    const comMais = deitada && fora > 0;
    React.useLayoutEffect(() => { const tb = ancora.current; if (comMais && tb && mais.current)
        setFora(medirTransbordo(tb, mais.current)); }, [comMais]);
    return _jsxs(BaseToolbar.Root, { ref: ancora, orientation: resolvida, "aria-label": label ?? s.toolbarLabel, "data-pressed-style": pressedStyle, "data-more-label": deitada ? s.toolbarMore : undefined, className: cx("toolbar", tone === "brand" && "toolbar-brand", className), ...props, children: [children, comMais && _jsx(BotaoMais, { ref: mais, barra: ancora, label: s.toolbarMore })] });
}
export function ToolbarGroup({ label, className, ...props }) { return _jsx(BaseToolbar.Group, { "aria-label": label, className: cx("toolbar-group", className), ...props }); }
export function ToolbarSeparator({ className, ...props }) { return _jsx(BaseToolbar.Separator, { className: cx("toolbar-sep", className), ...props }); }
export const ToolbarButton = /*@__PURE__*/ forwardRef(function ToolbarButton({ variant = "ghost", pressedStyle, pressed, ...props }, ref) { return _jsx(BaseToolbar.Button, { ref: ref, disabled: props.disabled, render: _jsx(Button, { variant: variant, "data-pressed-style": pressedStyle, "aria-pressed": pressed, ...props }) }); });
function useTrilhoDoDeslize(raiz, chave) {
    React.useLayoutEffect(() => {
        const g = raiz.current;
        if (!g || !g.querySelector(":scope > .selection-indicator") || !g.querySelector(":scope > .btn-tertiary"))
            return;
        const botoes = [...g.querySelectorAll(":scope > .toggle")];
        if (!botoes.length)
            return;
        g.querySelector(":scope > .toggle-group-track")?.remove();
        const rr = g.getBoundingClientRect(), a = botoes[0].getBoundingClientRect(), z = botoes[botoes.length - 1].getBoundingClientRect();
        const x0 = Math.min(a.left, z.left), y0 = Math.min(a.top, z.top), x1 = Math.max(a.right, z.right), y1 = Math.max(a.bottom, z.bottom);
        const trilho = document.createElement("span");
        trilho.className = "toggle-group-track";
        trilho.setAttribute("aria-hidden", "true");
        Object.assign(trilho.style, { left: `${x0 - rr.left - g.clientLeft}px`, top: `${y0 - rr.top - g.clientTop}px`, width: `${x1 - x0}px`, height: `${y1 - y0}px` });
        g.prepend(trilho);
        const vigia = new MutationObserver(() => { if (!g.querySelector(":scope > .selection-indicator")) {
            trilho.remove();
            vigia.disconnect();
        } });
        vigia.observe(g, { childList: true });
        return () => { vigia.disconnect(); trilho.remove(); };
    }, [chave]);
}
export function ToggleGroup({ value, defaultValue, onValueChange, multiple, orientation, disabled, label, className, children, size, fullWidth, detached, pressedStyle }) {
    const ancora = useRef(null);
    const resolvida = useResponsiveValue(orientation, "horizontal", ancora);
    const grupo = React.useMemo(() => ({ size }), [size]);
    const [escolha, setEscolha] = React.useState(defaultValue);
    const desliza = !multiple && !detached && !coresForcadas();
    const chave = desliza ? (value ?? escolha)?.join(",") : undefined;
    useDeslize(ancora, desliza ? ":scope > .toggle[data-pressed]" : ":scope > [data-aurea-nunca]", chave);
    useTrilhoDoDeslize(ancora, chave);
    return _jsx(GrupoDeBotoesContext.Provider, { value: grupo, children: _jsx(BaseToggleGroup, { ref: ancora, value: value, defaultValue: defaultValue, onValueChange: (v) => { setEscolha(v); onValueChange?.(v); }, multiple: multiple, orientation: resolvida, disabled: disabled, "aria-label": label, "data-pressed-style": pressedStyle, className: cx("toggle-group", detached && "toggle-group-detached", fullWidth && "toggle-group-full", className), children: children }) });
}
