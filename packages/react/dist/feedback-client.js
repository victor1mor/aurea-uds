"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { juntarToque, peleDoEixo, proprio, reduzMovimento } from "./pure.js";
import React from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { useDirection } from "@base-ui/react/direction-provider";
import { cx, useAureaStrings, usePortalContainer, stateSeverity } from "./internal.js";
import { Icon } from "./system.js";
import { Button, IconButton, CloseButton } from "./actions.js";
import { Dialog } from "./overlays.js";
import { abrirAltura, fecharAltura, jaMexeu, podeAnimar, tempoDaFolha, useAlturaComMola, useSobeQuandoMuda, balancarSino, NumeroQueRola, useListaComSaida, passoDaCascata, useRegiaoQueRevela, chegarNaVertical, useRelogioDoAnel, subirDoBorrao } from "./vida-client.js";
import { Skeleton, Badge, Switch, ProgressCircle } from "./markup.js";
export function Status({ variant: variantAntigo, tone, state, children, className, ...props }) { const variant = tone ?? variantAntigo; const s = useAureaStrings(); const v = variant ?? (state ? (state === "offline" ? "offline" : stateSeverity(state)) : "neutral"); return _jsxs("span", { className: cx("status", v !== "neutral" && `status-${v}`, className), "data-state": state, ...props, children: [_jsx("i", { className: "status-dot", "aria-hidden": "true" }), _jsx("span", { className: "status-label", children: children ?? (state ? proprio(s.universalState, state) : null) })] }); }
const ICONE_DA_VARIANTE = { neutral: "info", info: "info",
    success: "check-circle", warning: "warning", danger: "x-circle", accent: "info" };
export function Alert({ variant, tone, state, title, icon, onDismiss, action, appearance, children, className, ...props }) {
    const s = useAureaStrings();
    const pedido = tone ?? variant ?? (state ? stateSeverity(state) : "neutral"), v = pedido === "brand" ? "accent" : pedido;
    const { ref: deFora, ...resto } = props;
    const mov = useAvisoQueSeMove(deFora, v);
    return _jsxs("div", { ref: mov.ref, className: cx("alert", `alert-${v}`, appearance === "soft" && "alert-soft", action != null && "alert-has-action", className), role: v === "danger" ? "alert" : "status", "data-state": state, ...resto, children: [_jsx(Icon, { name: icon ?? proprio(ICONE_DA_VARIANTE, v) ?? "info", weight: icon ? undefined : "fill" }), _jsxs("div", { children: [title && _jsx("strong", { children: title }), children ?? (state ? proprio(s.universalState, state) : null)] }), action != null && _jsx("div", { className: "alert-action", children: action }), onDismiss ? _jsx(CloseButton, { onClick: mov.dispensar(onDismiss) }) : _jsx("span", {})] });
}
function useAvisoQueSeMove(deFora, tom) {
    const el = React.useRef(null);
    const ref = React.useCallback((n) => {
        el.current = n;
        if (typeof deFora === "function")
            deFora(n);
        else if (deFora)
            deFora.current = n;
    }, [deFora]);
    React.useLayoutEffect(() => jaMexeu() ? abrirAltura(el.current) : undefined, []);
    const tomAntes = React.useRef(tom);
    React.useLayoutEffect(() => {
        if (tomAntes.current === tom)
            return;
        tomAntes.current = tom;
        const a = el.current;
        if (!podeAnimar(a))
            return;
        const tempo = tempoDaFolha(a, "slow", "emphasized");
        if (!tempo)
            return;
        a.querySelector(":scope > .icon")?.animate([{ scale: .5, opacity: 0, filter: "blur(5px)" }, { scale: 1, opacity: 1, filter: "blur(0)" }], tempo);
        a.querySelector(":scope > .icon + div")?.animate([{ translate: "0 .4em", opacity: 0 }, { translate: "0 0", opacity: 1 }], tempo);
    }, [tom]);
    return { ref, dispensar: (aoFim) => () => fecharAltura(el.current, aoFim) };
}
export function Banner(props) {
    const s = useAureaStrings();
    if (props.variant === "consent")
        return _jsx(BannerConsent, { ...props });
    const { variant, tone, state, title, icon, onDismiss, children, className, categories: _c, value: _v, onConsent: _o, preferences: _p, progress, messages, interval, controls, countdown, onCountdownEnd, ...rest } = props;
    const v = tone ?? variant ?? (state ? stateSeverity(state) : "info");
    return _jsx(BannerSimples, { v: v, state: state, title: title, icon: icon, onDismiss: onDismiss, className: className, closeLabel: s.close, rest: rest, extra: { progress, messages, interval, controls, countdown, onCountdownEnd }, children: children ?? (state ? proprio(s.universalState, state) : null) });
}
const TOM_DO_ANEL = { info: "info", success: "success", warning: "warning", danger: "danger" };
function BannerSimples({ v, state, title, icon, onDismiss, className, closeLabel, rest, extra, children }) {
    const { ref: deFora, ...outros } = rest;
    const mov = useAvisoQueSeMove(deFora, v);
    const { progress, messages, interval = 6000, controls, countdown, onCountdownEnd } = extra;
    const rev = useRevezamento(messages, interval, controls);
    const inicio = progress ? _jsx(ProgressCircle, { size: "sm", value: progress.value, min: 0, max: progress.max, label: progress.label, tone: TOM_DO_ANEL[v] ?? "brand" }) : icon ? _jsx(Icon, { name: icon }) : _jsx("span", {});
    const fechar = onDismiss ? _jsx(CloseButton, { label: closeLabel, onClick: mov.dispensar(onDismiss) }) : null;
    const fim = rev?.controles ? _jsxs("div", { className: "banner-end", children: [rev.controles, fechar] }) : fechar ?? _jsx("span", {});
    return _jsxs("div", { ref: mov.ref, className: cx("banner", `banner-${v}`, className), role: v === "danger" ? "alert" : "status", "data-state": state, ...(rev ? rev.raiz : null), ...outros, children: [inicio, _jsxs("div", { children: [title && _jsx("strong", { className: "banner-title", children: title }), rev ? rev.mensagem : children, countdown != null && _jsx(ContagemRegressiva, { ate: countdown, aoFim: onCountdownEnd })] }), fim] });
}
function useRevezamento(messages, interval, controls) {
    const s = useAureaStrings();
    const rtl = useDirection() === "rtl";
    const n = messages?.length ?? 0;
    const [i, setI] = React.useState(0);
    const [pausado, setPausado] = React.useState(false);
    const [dentro, setDentro] = React.useState({ mouse: false, foco: false });
    const [quieto, setQuieto] = React.useState(true);
    React.useEffect(() => { setQuieto(reduzMovimento()); }, []);
    const dir = React.useRef(1);
    const caixa = React.useRef(null), msg = React.useRef(null), anel = React.useRef(null);
    const atual = n ? i % n : 0;
    useAlturaComMola(caixa, atual, n > 1);
    const primeira = React.useRef(true);
    React.useLayoutEffect(() => { if (primeira.current) {
        primeira.current = false;
        return;
    } chegarNaVertical(msg.current, dir.current); }, [atual]);
    const ir = (d) => { if (n < 2)
        return; dir.current = d; setI(x => ((x + d) % n + n) % n); };
    const [viu, setViu] = React.useState(false);
    React.useEffect(() => {
        const el = caixa.current;
        if (viu || n < 2 || !el)
            return;
        const temObservador = typeof IntersectionObserver === "function";
        let gesto = jaMexeu(), visivel = !temObservador;
        const tentar = () => { if (gesto && visivel)
            setViu(true); };
        const io = temObservador ? new IntersectionObserver(([e]) => { visivel = !!e?.isIntersecting; tentar(); }) : null;
        io?.observe(el);
        tentar();
        const mexeu = () => { gesto = true; tentar(); };
        const tipos = ["pointerdown", "keydown", "wheel", "touchstart"];
        for (const t of tipos)
            document.addEventListener(t, mexeu, { capture: true, passive: true });
        return () => { io?.disconnect(); for (const t of tipos)
            document.removeEventListener(t, mexeu, { capture: true }); };
    }, [viu, n]);
    const parado = n < 2 || !viu || pausado || quieto || dentro.mouse || dentro.foco;
    useRelogioDoAnel(anel, { chave: atual, duracao: interval, parado, aoFim: () => ir(1) });
    if (!messages)
        return null;
    const comControles = (controls ?? n > 1) && n > 1;
    return {
        raiz: { "aria-live": "off", onPointerEnter: () => setDentro(d => ({ ...d, mouse: true })), onPointerLeave: () => setDentro(d => ({ ...d, mouse: false })),
            onFocus: () => setDentro(d => ({ ...d, foco: true })), onBlur: (e) => { if (!e.currentTarget.contains(e.relatedTarget))
                setDentro(d => ({ ...d, foco: false })); } },
        mensagem: _jsx("div", { ref: caixa, className: "banner-messages", children: _jsx("div", { ref: msg, className: "banner-message", children: messages[atual] }, atual) }),
        controles: comControles ? _jsxs("div", { className: "banner-controls", children: [_jsx(IconButton, { variant: "ghost", size: "sm", icon: rtl ? "caret-right" : "caret-left", label: s.previous, onClick: () => ir(-1) }), _jsxs("span", { className: "banner-pause", "data-paused": parado || undefined, children: [_jsxs("svg", { className: "banner-pause-ring", viewBox: "0 0 36 36", "aria-hidden": "true", children: [_jsx("circle", { className: "banner-pause-track", cx: "18", cy: "18", r: "17" }), _jsx("circle", { ref: anel, className: "banner-pause-fill", cx: "18", cy: "18", r: "17", pathLength: 100, strokeDasharray: "100", strokeDashoffset: "100" })] }), _jsx(IconButton, { variant: "ghost", size: "sm", icon: pausado ? "play" : "pause", label: pausado ? s.mediaPlay : s.mediaPause, onClick: () => setPausado(p => !p) })] }), _jsx(IconButton, { variant: "ghost", size: "sm", icon: rtl ? "caret-left" : "caret-right", label: s.next, onClick: () => ir(1) })] }) : null,
    };
}
const doisDigitos = (n) => String(n).padStart(2, "0");
function ContagemRegressiva({ ate, aoFim }) {
    const alvo = typeof ate === "number" ? ate : ate.getTime();
    const [agora, setAgora] = React.useState(null);
    React.useEffect(() => { const tique = () => setAgora(Date.now()); tique(); const id = setInterval(tique, 1000); return () => clearInterval(id); }, [alvo]);
    const resto = agora == null ? null : Math.max(0, alvo - agora);
    const avisou = React.useRef(false);
    const fim = React.useRef(aoFim);
    fim.current = aoFim;
    React.useEffect(() => { if (resto === 0 && !avisou.current) {
        avisou.current = true;
        fim.current?.();
    } if (resto)
        avisou.current = false; }, [resto]);
    if (resto == null)
        return _jsx("span", { className: "banner-countdown", role: "timer" });
    const seg = Math.floor(resto / 1000), d = Math.floor(seg / 86400), h = Math.floor(seg % 86400 / 3600), m = Math.floor(seg % 3600 / 60), ss = seg % 60;
    const texto = `${d ? `${d}d ` : ""}${doisDigitos(h)}:${doisDigitos(m)}:${doisDigitos(ss)}`;
    return _jsx("span", { className: "banner-countdown", role: "timer", children: _jsx(NumeroQueRola, { children: texto }) });
}
function BannerConsent({ title, icon: _icon, state: _state, variant: _variant, tone: _tone, onDismiss, categories = [], value, onConsent, preferences = "dialog", progress: _pr, messages: _m, interval: _i, controls: _ct, countdown: _cd, onCountdownEnd: _ce, children, className, ...props }) {
    const s = useAureaStrings();
    const tituloId = React.useId();
    const inicial = React.useCallback(() => Object.fromEntries(categories.map(c => [c.id, c.required ? true : value?.[c.id] === true])), [categories, value]);
    const [escolha, setEscolha] = React.useState(inicial);
    const [aberta, setAberta] = React.useState(false);
    const [feito, setFeito] = React.useState(null);
    const [oculto, setOculto] = React.useState(false);
    const aviso = React.useRef(null);
    React.useEffect(() => { if (feito)
        aviso.current?.focus(); }, [feito]);
    const noLugar = preferences === "inline";
    const { ref: deFora, ...resto } = props;
    const raiz = React.useRef(null), face = React.useRef(null), tituloDoPainel = React.useRef(null);
    const ligar = React.useCallback((n) => {
        raiz.current = n;
        if (typeof deFora === "function")
            deFora(n);
        else if (deFora)
            deFora.current = n;
    }, [deFora]);
    const forma = noLugar && aberta ? "painel" : feito ? "feito" : "faixa";
    useAlturaComMola(raiz, forma, noLugar);
    const formaAntes = React.useRef(forma);
    React.useLayoutEffect(() => { if (formaAntes.current === forma)
        return; formaAntes.current = forma; if (!noLugar)
        return; subirDoBorrao(face.current); if (forma === "painel")
        tituloDoPainel.current?.focus(); }, [forma]);
    const escolher = (acao, custom) => {
        const final = Object.fromEntries(categories.map(c => [c.id, c.required ? true : acao === "accept-all" ? true : acao === "reject" ? false : custom?.[c.id] === true]));
        setEscolha(final);
        setAberta(false);
        setFeito(acao);
        onConsent?.(final, acao);
    };
    if (oculto)
        return null;
    const confirmacao = feito === "accept-all" ? s.consentAccepted : feito === "reject" ? s.consentRejected : s.consentSaved;
    const categorias = _jsx("div", { className: "banner-consent-categories", children: categories.map(c => c.required
            ? _jsxs("div", { className: "banner-consent-required", children: [_jsxs("div", { className: "banner-consent-required-head", children: [_jsx("strong", { children: c.label }), _jsx(Badge, { children: s.consentRequired })] }), c.description != null && _jsx("p", { children: c.description })] }, c.id)
            : _jsx(Switch, { label: c.label, description: c.description, checked: escolha[c.id] === true, onChange: (e) => { const ligado = e.currentTarget.checked; setEscolha(atual => ({ ...atual, [c.id]: ligado })); } }, c.id)) });
    const botoesDoPainel = _jsxs(_Fragment, { children: [_jsx(Button, { variant: "secondary", onClick: () => escolher("reject"), children: s.consentReject }), _jsx(Button, { variant: "secondary", onClick: () => escolher("accept-all"), children: s.consentAccept }), _jsx(Button, { variant: "primary", onClick: () => escolher("custom", escolha), children: s.consentSave })] });
    if (noLugar)
        return _jsxs("div", { ref: ligar, role: "region", "aria-labelledby": tituloId, className: cx("banner", "banner-consent", className), "data-shape": forma, ...resto, children: [_jsx("h2", { id: tituloId, className: "banner-consent-title", children: title ?? s.consentTitle }), _jsx("div", { ref: face, className: "banner-consent-face", children: forma === "painel"
                        ? _jsxs("div", { className: "banner-consent-panel", onKeyDown: (e) => { if (e.key === "Escape") {
                                e.stopPropagation();
                                setAberta(false);
                            } }, children: [_jsx("h3", { ref: tituloDoPainel, tabIndex: -1, className: "banner-consent-panel-title", children: s.consentPreferences }), categorias, _jsx("div", { className: "banner-consent-actions", children: botoesDoPainel })] })
                        : feito
                            ? _jsxs(_Fragment, { children: [_jsx("div", { ref: aviso, role: "alert", tabIndex: -1, className: "banner-consent-message", children: confirmacao }), _jsx("div", { className: "banner-consent-actions", children: _jsx(Button, { variant: "secondary", onClick: () => { onDismiss ? onDismiss() : setOculto(true); }, children: s.consentHide }) })] })
                            : _jsxs(_Fragment, { children: [_jsx("div", { className: "banner-consent-text", children: children }), _jsxs("div", { className: "banner-consent-actions", children: [_jsx(Button, { variant: "secondary", onClick: () => escolher("reject"), children: s.consentReject }), _jsx(Button, { variant: "secondary", onClick: () => escolher("accept-all"), children: s.consentAccept }), _jsx(Button, { variant: "tertiary", onClick: () => { setEscolha(inicial()); setAberta(true); }, children: s.consentChoose })] })] }) }, forma)] });
    return _jsxs("div", { ref: ligar, role: "region", "aria-labelledby": tituloId, className: cx("banner", "banner-consent", className), ...resto, children: [_jsx("h2", { id: tituloId, className: "banner-consent-title", children: title ?? s.consentTitle }), feito
                ? _jsxs(_Fragment, { children: [_jsx("div", { ref: aviso, role: "alert", tabIndex: -1, className: "banner-consent-message", children: confirmacao }), _jsx("div", { className: "banner-consent-actions", children: _jsx(Button, { variant: "secondary", onClick: () => { onDismiss ? onDismiss() : setOculto(true); }, children: s.consentHide }) })] })
                : _jsxs(_Fragment, { children: [_jsx("div", { className: "banner-consent-text", children: children }), _jsxs("div", { className: "banner-consent-actions", children: [_jsx(Button, { variant: "secondary", onClick: () => escolher("reject"), children: s.consentReject }), _jsx(Button, { variant: "secondary", onClick: () => escolher("accept-all"), children: s.consentAccept }), _jsx(Button, { variant: "tertiary", onClick: () => { setEscolha(inicial()); setAberta(true); }, children: s.consentChoose })] })] }), _jsx(Dialog, { open: aberta, title: s.consentPreferences, onClose: () => setAberta(false), footer: botoesDoPainel, children: categorias })] });
}
export function Spinner({ size = "md", label, decorative, className, ...props }) { const s = useAureaStrings(); return _jsx("span", { className: cx("spinner", peleDoEixo("spinner", size, "sm", "spinner"), className), ...(decorative ? { "aria-hidden": true } : { role: "status", "aria-label": label ?? s.loading }), ...props }); }
class BarreiraDeErro extends React.Component {
    state = { quebrou: false };
    static getDerivedStateFromError() { return { quebrou: true }; }
    componentDidCatch(erro, info) { this.props.onCatch?.(erro, info); }
    tentar = () => this.setState({ quebrou: false });
    render() { return this.state.quebrou ? this.props.falha(this.tentar) : this.props.children; }
}
export function DataState({ catchErrors, onCatch, ...props }) {
    const s = useAureaStrings();
    if (!catchErrors)
        return _jsx(CorpoDoDataState, { ...props });
    return _jsx(BarreiraDeErro, { onCatch: onCatch, falha: tentar => _jsxs("div", { className: cx("data-state", props.className), "data-state": "error", children: [_jsx(Alert, { variant: "danger", children: props.message ?? s.dataCrashed }), _jsx("div", { children: _jsx(Button, { variant: "tertiary", size: "sm", onClick: tentar, children: s.dataRetry }) })] }), children: _jsx(CorpoDoDataState, { ...props }) });
}
function CorpoDoDataState({ state, message, skeleton, emptyTitle, emptyIcon, action, children, className, ...props }) {
    const s = useAureaStrings();
    const conteudo = () => typeof children === "function" ? children() : children;
    const { ref: deFora, ...resto } = props;
    const regiao = React.useRef(null);
    useRegiaoQueRevela(regiao, state === "loading");
    const ligar = React.useCallback((n) => {
        regiao.current = n;
        if (typeof deFora === "function")
            deFora(n);
        else if (deFora)
            deFora.current = n;
    }, [deFora]);
    const caixa = (inner, ocupado) => _jsx("div", { ref: ligar, className: cx("data-state", className), "aria-busy": ocupado || undefined, "data-state": state, ...resto, children: inner });
    if (state === "loading")
        return caixa(skeleton ?? _jsx(Skeleton, { style: { height: "var(--space-8)" } }), true);
    if (state === "error")
        return caixa(_jsx(Alert, { variant: "danger", children: message ?? s.dataError }));
    if (state === "empty")
        return caixa(_jsx(EmptyState, { icon: emptyIcon, titleAs: "p", title: emptyTitle ?? s.dataEmpty, description: message, action: action }));
    if (state)
        return caixa(_jsxs(_Fragment, { children: [_jsx(Alert, { variant: stateSeverity(state), state: state, children: message }), conteudo()] }));
    return caixa(conteudo());
}
export function EmptyState({ icon = "file", title, titleAs: TitleTag = "h3", description, action, state, framed }) {
    const s = useAureaStrings();
    const desc = description ?? (state ? proprio(s.universalState, state) : null);
    const caixa = React.useRef(null), tit = React.useRef(null), txt = React.useRef(null);
    const chave = typeof title === "string" || typeof title === "number" ? `${title}|${typeof desc === "string" ? desc : ""}` : null;
    useAlturaComMola(caixa, chave, chave !== null);
    useSobeQuandoMuda(tit, title);
    useSobeQuandoMuda(txt, desc);
    const glifo = _jsx(Icon, { name: icon, size: "xl" });
    return _jsxs("div", { ref: caixa, className: "empty-state", "data-state": state, children: [framed ? _jsx("span", { className: "empty-state-frame", children: glifo }) : glifo, _jsx(TitleTag, { ref: tit, className: "empty-title", children: title }), desc && _jsx("p", { ref: txt, className: "muted", children: desc }), action] });
}
function groupNotifications(items) {
    const out = [];
    for (const it of items) {
        const last = out[out.length - 1];
        if (last && last.label === it.group)
            last.items.push(it);
        else
            out.push({ label: it.group, items: [it] });
    }
    return out;
}
function LinhaDoAviso({ nova, saindo, ordem, lida, aoSair, children }) {
    const ref = React.useRef(null);
    React.useLayoutEffect(() => { if (nova)
        return abrirAltura(ref.current); }, []);
    const sair = React.useRef(aoSair);
    sair.current = aoSair;
    React.useLayoutEffect(() => {
        if (!saindo)
            return;
        const el = ref.current;
        if (!el)
            return;
        const espera = podeAnimar(el) ? ordem * passoDaCascata(el) : 0;
        const t = setTimeout(() => fecharAltura(el, () => sair.current()), espera);
        return () => clearTimeout(t);
    }, [saindo]);
    React.useLayoutEffect(() => {
        const el = ref.current;
        if (lida == null || !podeAnimar(el))
            return;
        const tempo = tempoDaFolha(el, "base", "standard");
        if (!tempo)
            return;
        const atraso = lida * passoDaCascata(el);
        el.querySelector(".notification-dot")?.animate([{ visibility: "visible", opacity: 1, scale: 1 }, { visibility: "visible", opacity: 0, scale: .3 }], { ...tempo, delay: atraso, fill: "backwards" });
        const titulo = el.querySelector(".notification-item-title");
        if (titulo)
            titulo.animate([{ color: getComputedStyle(el).color }, { color: getComputedStyle(titulo).color }], { ...tempo, delay: atraso, fill: "backwards" });
    }, [lida]);
    return _jsx("li", { ref: ref, "data-leaving": saindo || undefined, "aria-hidden": saindo || undefined, children: children });
}
export function NotificationCenter({ items, onItemPress, onItemClick, onMarkAllRead, label, icon = "bell", side = "bottom" }) {
    const s = useAureaStrings();
    const portal = usePortalContainer();
    const title = label ?? s.notificationsLabel;
    const unread = items.filter(i => !i.read).length;
    const baseId = React.useId();
    const seen = React.useRef(undefined);
    const [announce, setAnnounce] = React.useState("");
    const gatilho = React.useRef(null);
    const [aberto, setAberto] = React.useState(false);
    const comSaida = useListaComSaida(items, aberto);
    const lidasAntes = React.useRef(new Map(items.map(i => [i.id, !!i.read])));
    const cascataDoLido = React.useMemo(() => {
        const viraram = items.filter(i => i.read && lidasAntes.current.get(i.id) === false).map(i => i.id);
        return viraram.length > 1 ? new Map(viraram.map((id, n) => [id, Math.min(n, 8)])) : new Map();
    }, [items]);
    React.useEffect(() => { lidasAntes.current = new Map(items.map(i => [i.id, !!i.read])); }, [items]);
    React.useEffect(() => {
        const ids = new Set(items.map(i => i.id));
        if (seen.current === undefined) {
            seen.current = ids;
            return;
        }
        const fresh = items.filter(i => !seen.current.has(i.id)).length;
        seen.current = ids;
        if (fresh)
            setAnnounce(prev => { const text = `${fresh} ${s.notificationNew}`; return prev === text ? text + " " : text; });
    }, [items, s.notificationNew]);
    const renderRow = (it) => {
        const body = _jsxs(_Fragment, { children: [_jsx("span", { className: "notification-dot", "aria-hidden": "true" }), _jsxs("span", { className: "notification-item-title", children: [it.icon && _jsx(Icon, { name: it.icon, size: "sm" }), !it.read && _jsxs("span", { className: "sr-only", children: [s.notificationUnread, " "] }), it.title] }), it.time && _jsx("span", { className: "notification-time", children: it.time }), it.description && _jsx("span", { className: "notification-item-desc", children: it.description })] });
        const aoTocarItem = juntarToque(onItemPress, onItemClick);
        return it.onPress || it.onClick || aoTocarItem
            ? _jsx("button", { type: "button", className: "notification-item", "data-read": it.read || undefined, onClick: () => { it.onPress?.(); it.onClick?.(); aoTocarItem?.(it); }, children: body })
            : _jsx("div", { className: "notification-item", "data-read": it.read || undefined, children: body });
    };
    const saindoPorId = new Map(comSaida.lista.filter(l => l.saindo).map(l => [l.item.id, l.ordem]));
    const gruposNaTela = groupNotifications(comSaida.lista.map(l => l.item));
    return _jsxs(BasePopover.Root, { onOpenChange: (o) => { setAberto(o); if (o)
            balancarSino(gatilho.current?.querySelector(".icon")); }, children: [_jsxs("span", { ref: gatilho, className: "notification-trigger", children: [_jsx(BasePopover.Trigger, { render: _jsx(IconButton, { variant: "ghost", icon: icon, label: unread ? `${title} (${unread})` : title }) }), unread > 0 && _jsx("span", { className: "notification-count", "aria-hidden": "true", children: _jsx(NumeroQueRola, { children: unread > 99 ? "99+" : String(unread) }) })] }), _jsx(BasePopover.Portal, { container: portal, children: _jsx(BasePopover.Positioner, { className: "positioner", side: side, sideOffset: 8, children: _jsxs(BasePopover.Popup, { className: "popover notification-panel", "aria-label": title, children: [_jsxs("div", { className: "notification-head", children: [_jsx(BasePopover.Title, { render: _jsx("strong", {}), children: title }), unread > 0 && onMarkAllRead && _jsx(Button, { variant: "ghost", size: "sm", onClick: onMarkAllRead, children: s.notificationMarkAll })] }), comSaida.lista.length
                                ? _jsx("div", { className: "notification-list", children: gruposNaTela.map((g, gi) => {
                                        const gid = baseId + gi;
                                        return _jsxs(React.Fragment, { children: [g.label && _jsx("p", { className: "notification-group-label", id: gid, children: g.label }), _jsx("ul", { className: "notification-sublist", "aria-labelledby": g.label ? gid : undefined, children: g.items.map(it => _jsx(LinhaDoAviso, { nova: !!seen.current && !seen.current.has(it.id), saindo: saindoPorId.has(it.id), ordem: saindoPorId.get(it.id) ?? 0, lida: cascataDoLido.get(it.id) ?? null, aoSair: () => comSaida.saiu(it.id), children: renderRow(it) }, it.id)) })] }, gi);
                                    }) })
                                : _jsx("p", { className: "notification-empty", children: s.notificationEmpty })] }) }) }), _jsx("span", { className: "sr-only", role: "status", "aria-live": "polite", children: announce })] });
}
