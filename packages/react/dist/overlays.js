"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useRef } from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { Menubar as BaseMenubar } from "@base-ui/react/menubar";
import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import { PreviewCard as BasePreviewCard } from "@base-ui/react/preview-card";
import { cx, useAureaStrings, usePortalContainer } from "./internal.js";
import { useDirection } from "@base-ui/react/direction-provider";
import { juntarToque } from "./pure.js";
import { useResponsiveValue } from "./responsivo-runtime.js";
import { Icon } from "./system.js";
import { Button, CloseButton } from "./actions.js";
import { useDestaqueQueDesliza, useFolhaQueArrasta, useSobeQuandoMuda, useTelaEstreita, useTamanhoComMola, useCartaoSeguido } from "./vida-client.js";
import { useJanelaQueNasce } from "./vida-graficos-client.js";
function IconeDaJanela({ icon, tone }) {
    return _jsx("span", { className: cx("dialog-icon", `dialog-icon-${tone}`), "aria-hidden": "true", children: _jsx(Icon, { name: icon }) });
}
const FOCAVEL = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),summary,iframe,[contenteditable="true"],[tabindex]:not([tabindex="-1"])';
function corpoQueRola(el) {
    if (!el || typeof ResizeObserver === "undefined")
        return;
    const medir = () => { if (el.scrollHeight - el.clientHeight > 1 && !el.querySelector(FOCAVEL))
        el.tabIndex = 0;
    else if (el.ownerDocument.activeElement !== el)
        el.removeAttribute("tabindex"); };
    const tamanho = new ResizeObserver(medir);
    const vigiar = () => { tamanho.observe(el); for (const filho of el.children)
        tamanho.observe(filho); medir(); };
    const conteudo = new MutationObserver(vigiar);
    conteudo.observe(el, { childList: true, subtree: true });
    vigiar();
    return () => { tamanho.disconnect(); conteudo.disconnect(); };
}
export function Dialog({ open, title, children, footer, onClose, size = "md", dismissible = true, icon, iconTone = "neutral", placement = "auto", scroll = true, origin }) {
    const portal = usePortalContainer();
    const titulo = useRef(null);
    useSobeQuandoMuda(titulo, title);
    const nasce = useJanelaQueNasce(origin, open);
    return _jsx(BaseDialog.Root, { open: open, disablePointerDismissal: !dismissible, onOpenChange: o => { if (!o && dismissible)
            onClose(); }, children: _jsxs(BaseDialog.Portal, { container: portal, children: [_jsx(BaseDialog.Backdrop, { className: "dialog-backdrop" }), _jsxs(BaseDialog.Popup, { ref: origin ? nasce : undefined, className: cx("dialog", size !== "md" && `dialog-${size}`), "data-placement": placement, children: [_jsx(BaseDialog.Close, { render: _jsx(CloseButton, { className: "dialog-close", disabled: !dismissible }) }), _jsxs("header", { className: "dialog-header", children: [icon && _jsx(IconeDaJanela, { icon: icon, tone: iconTone }), _jsx(BaseDialog.Title, { ref: titulo, render: _jsx("h2", {}), className: "dialog-heading", children: title })] }), _jsx("div", { ref: scroll ? corpoQueRola : undefined, className: cx("dialog-body", !scroll && "dialog-body-static"), children: children }), footer && _jsx("footer", { className: "dialog-footer", children: footer })] })] }) });
}
export function ConfirmDialog({ open, title, description, confirmLabel, cancelLabel, destructive, onConfirm, onCancel, icon, iconTone, placement = "auto" }) {
    const s = useAureaStrings();
    const portal = usePortalContainer();
    const seguro = React.useRef(null);
    const titulo = useRef(null);
    useSobeQuandoMuda(titulo, title);
    return _jsx(BaseAlertDialog.Root, { open: open, onOpenChange: (o, d) => { if (o)
            return; if (d.reason === "escape-key") {
            d.cancel();
            return;
        } onCancel(); }, children: _jsxs(BaseAlertDialog.Portal, { container: portal, children: [_jsx(BaseAlertDialog.Backdrop, { className: "dialog-backdrop" }), _jsxs(BaseAlertDialog.Popup, { className: "dialog dialog-confirm", initialFocus: seguro, "data-placement": placement, children: [_jsxs("header", { className: "dialog-header", children: [icon && _jsx(IconeDaJanela, { icon: icon, tone: iconTone ?? (destructive ? "danger" : "neutral") }), _jsx(BaseAlertDialog.Title, { ref: titulo, render: _jsx("h2", {}), className: "dialog-heading", children: title })] }), _jsx(BaseAlertDialog.Description, { ref: corpoQueRola, className: "dialog-body", children: description }), _jsxs("footer", { className: "dialog-footer", children: [_jsx(Button, { ref: seguro, variant: "tertiary", onClick: onCancel, children: cancelLabel ?? s.confirmCancel }), _jsx(Button, { variant: destructive ? "danger" : "primary", onClick: onConfirm, children: confirmLabel ?? s.confirmProceed })] })] })] }) });
}
const ARRASTO_DO_LADO = { left: "left", right: "right", top: "up", bottom: "down" };
export function Drawer({ open, title, children, footer, onClose, side = "bottom", scroll = true, snapPoints, defaultSnapPoint }) {
    const portal = usePortalContainer();
    const alca = _jsx("div", { className: "drawer-handle", "aria-hidden": "true" });
    const alturas = snapPoints?.length && (side === "bottom" || side === "top") ? { snapPoints, defaultSnapPoint: defaultSnapPoint ?? snapPoints[0] } : null;
    return _jsx(BaseDrawer.Root, { open: open, onOpenChange: o => { if (!o)
            onClose(); }, swipeDirection: ARRASTO_DO_LADO[side], ...alturas, children: _jsxs(BaseDrawer.Portal, { container: portal, children: [_jsx(BaseDrawer.Backdrop, { className: "drawer-backdrop" }), _jsx(BaseDrawer.Viewport, { className: "drawer-viewport", children: _jsxs(BaseDrawer.Popup, { className: cx("drawer", `drawer-${side}`), children: [_jsx(BaseDrawer.Close, { render: _jsx(CloseButton, { className: "dialog-close" }) }), side === "bottom" && alca, _jsx("header", { className: "dialog-header", children: _jsx(BaseDrawer.Title, { render: _jsx("h2", {}), className: "dialog-heading", children: title }) }), _jsx(BaseDrawer.Content, { ref: scroll ? corpoQueRola : undefined, className: cx("dialog-body", !scroll && "dialog-body-static"), children: children }), footer && _jsx("footer", { className: "dialog-footer", children: footer }), side === "top" && alca] }) })] }) });
}
export function AccessGate({ allowed, children, ...resto }) {
    if (allowed)
        return children;
    if (resto.mode === "disable")
        return _jsx(Tooltip, { content: resto.reason, children: React.cloneElement(children, { "aria-disabled": true }) });
    return _jsx(_Fragment, { children: resto.fallback ?? null });
}
const ATRASO_DA_DICA = 100, ATRASO_PARA_FECHAR_A_DICA = 100;
function Seta() { return _jsxs("svg", { viewBox: "0 0 12 12", "aria-hidden": "true", children: [_jsx("path", { className: "overlay-arrow-fill", d: "M0 0L6 6L12 0Z" }), _jsx("path", { className: "overlay-arrow-line", d: "M0 0L6 6L12 0", fill: "none" })] }); }
const FOCAVEIS_POR_NATUREZA = new Set(["button", "input", "select", "textarea", "summary", "iframe", "audio", "video"]);
function focavelNaMarcacao(el) {
    if (typeof el.type !== "string")
        return undefined;
    const p = el.props;
    if (p.tabIndex !== undefined)
        return true;
    if (el.type === "a" || el.type === "area")
        return p.href !== undefined;
    return FOCAVEIS_POR_NATUREZA.has(el.type);
}
function garantirFoco(no) {
    if (!no || no.tabIndex >= 0 || no.hasAttribute("tabindex"))
        return;
    no.tabIndex = 0;
    if (!no.hasAttribute("role"))
        no.setAttribute("role", "button");
}
export function Tooltip({ children, content, side = "top", arrow = false, delay = ATRASO_DA_DICA, closeDelay = ATRASO_PARA_FECHAR_A_DICA }) {
    const id = React.useId();
    const triggerId = children.props.id;
    const portal = usePortalContainer();
    const foco = focavelNaMarcacao(children) === false ? { tabIndex: 0, role: "button" } : {};
    const balao = useRef(null);
    useSobeQuandoMuda(balao, content);
    useTamanhoComMola(balao, typeof content === "string" || typeof content === "number" ? content : null);
    return _jsxs(BaseTooltip.Root, { children: [_jsx(BaseTooltip.Trigger, { ref: garantirFoco, id: triggerId, render: children, "aria-describedby": id, delay: delay, closeDelay: closeDelay, ...foco }), _jsx(BaseTooltip.Portal, { container: portal, children: _jsx(BaseTooltip.Positioner, { className: "positioner", side: side, sideOffset: arrow ? 10 : 4, children: _jsxs(BaseTooltip.Popup, { ref: balao, id: id, role: "tooltip", className: "tooltip", children: [arrow && _jsx(BaseTooltip.Arrow, { className: "overlay-arrow", children: _jsx(Seta, {}) }), content] }) }) })] });
}
export function Popover({ trigger, title, children, side = "bottom", arrow = false }) { const portal = usePortalContainer(); return _jsxs(BasePopover.Root, { children: [_jsx(BasePopover.Trigger, { render: trigger }), _jsx(BasePopover.Portal, { container: portal, children: _jsx(BasePopover.Positioner, { className: "positioner", side: side, sideOffset: 8, children: _jsxs(BasePopover.Popup, { className: "popover", children: [arrow && _jsx(BasePopover.Arrow, { className: "overlay-arrow", children: _jsx(Seta, {}) }), title && _jsx(BasePopover.Title, { render: _jsx("strong", {}), className: "popover-title", children: title }), children] }) }) })] }); }
export function HoverCard({ trigger, children, side = "bottom" }) { const portal = usePortalContainer(); const seguido = useCartaoSeguido(); return _jsxs(BasePreviewCard.Root, { onOpenChange: seguido.aoMudar, children: [_jsx(BasePreviewCard.Trigger, { render: trigger }), _jsx(BasePreviewCard.Portal, { container: portal, children: _jsx(BasePreviewCard.Positioner, { className: "positioner", side: side, sideOffset: 8, children: _jsx(BasePreviewCard.Popup, { className: "popover hover-card", "data-quick": seguido.rapido || undefined, children: children }) }) })] }); }
const marca = (children) => _jsx("span", { className: "menu-mark", "aria-hidden": "true", children: children });
const nomeDoItem = (x, id) => x.description != null ? { "aria-labelledby": `${id}-l`, "aria-describedby": `${id}-d` } : {};
function SetaDoSubmenu() { const rtl = useDirection() === "rtl"; return _jsx(Icon, { name: rtl ? "caret-left" : "caret-right", size: "sm", className: "menu-seta" }); }
function PopupDoMenu({ contexto, label, children }) {
    const ref = useRef(null);
    useDestaqueQueDesliza(ref);
    const Popup = contexto ? BaseContextMenu.Popup : BaseMenu.Popup;
    return _jsx(Popup, { ref: ref, className: "menu", "aria-label": label, "data-menu-vida": "", children: children });
}
function renderMenuItems(items, portal, ids = "") {
    return items.map((it, i) => {
        if (it === "separator")
            return _jsx(BaseMenu.Separator, { className: "menu-sep" }, i);
        const kind = it.kind ?? "item";
        const id = `${ids}-${i}`;
        const dentro = (x, xid = id) => _jsxs(_Fragment, { children: [x.leadingIcon && _jsx(Icon, { name: x.leadingIcon }), x.description != null ? _jsxs("span", { className: "menu-item-text", children: [_jsx("span", { id: `${xid}-l`, children: x.label }), _jsx("span", { id: `${xid}-d`, className: "menu-item-description", children: x.description })] }) : x.label, x.trailingIcon && _jsx(Icon, { name: x.trailingIcon, className: "menu-item-trailing" })] });
        switch (kind) {
            case "group": {
                const g = it;
                return _jsxs(BaseMenu.Group, { children: [g.label && _jsx(BaseMenu.GroupLabel, { className: "menu-label", children: g.label }), renderMenuItems(g.items, portal, id)] }, i);
            }
            case "radiogroup": {
                const g = it;
                return _jsxs(BaseMenu.RadioGroup, { value: g.value, defaultValue: g.defaultValue, onValueChange: v => g.onValueChange?.(String(v)), children: [g.label && _jsx(BaseMenu.GroupLabel, { className: "menu-label", children: g.label }), g.items.map((r, j) => _jsxs(BaseMenu.RadioItem, { className: "menu-item", value: r.value, closeOnClick: true, disabled: r.disabled, ...nomeDoItem(r, `${id}-${j}`), children: [marca(_jsx(BaseMenu.RadioItemIndicator, { className: "menu-ponto" })), dentro(r, `${id}-${j}`)] }, j))] }, i);
            }
            case "submenu": {
                const sm = it;
                return _jsxs(BaseMenu.SubmenuRoot, { children: [_jsxs(BaseMenu.SubmenuTrigger, { className: "menu-item", disabled: sm.disabled, ...nomeDoItem(sm, id), children: [dentro(sm), _jsx(SetaDoSubmenu, {})] }), _jsx(BaseMenu.Portal, { container: portal, children: _jsx(BaseMenu.Positioner, { className: "positioner", side: "inline-end", sideOffset: 4, children: _jsx(PopupDoMenu, { children: renderMenuItems(sm.items, portal, id) }) }) })] }, i);
            }
            case "checkbox": {
                const c = it;
                return _jsxs(BaseMenu.CheckboxItem, { className: "menu-item", disabled: c.disabled, checked: c.checked, defaultChecked: c.defaultChecked, onCheckedChange: v => c.onCheckedChange?.(v), ...nomeDoItem(c, id), children: [marca(_jsx(BaseMenu.CheckboxItemIndicator, { children: _jsx(Icon, { name: "check", size: "sm" }) })), dentro(c)] }, i);
            }
            case "link": {
                const l = it;
                return _jsx(BaseMenu.LinkItem, { className: "menu-item", href: l.href, target: l.target, rel: l.rel, closeOnClick: l.closeOnClick ?? true, ...nomeDoItem(l, id), children: dentro(l) }, i);
            }
            default: {
                const a = it;
                return _jsx(BaseMenu.Item, { className: a.destructive ? "menu-item menu-item-destructive" : "menu-item", disabled: a.disabled, onClick: juntarToque(a.onPress, a.onClick), render: a.render, ...nomeDoItem(a, id), children: dentro(a) }, i);
            }
        }
    });
}
const ANCORA_DO_PE = { getBoundingClientRect: () => DOMRect.fromRect({ x: 0, y: window.innerHeight, width: window.innerWidth, height: 0 }) };
function FolhaDoMenu({ label, fechar, children }) {
    const ref = useRef(null);
    useDestaqueQueDesliza(ref);
    useFolhaQueArrasta(ref, fechar);
    return _jsxs(BaseMenu.Popup, { ref: ref, className: "menu menu-sheet", "aria-label": label, "data-menu-vida": "", children: [_jsx("div", { className: "menu-sheet-grabber", "aria-hidden": "true" }), children] });
}
export function DropdownMenu({ trigger, items, side = "bottom", align = "center", label, mobileSheet = false }) {
    const portal = usePortalContainer();
    const ids = React.useId();
    const folha = useTelaEstreita(mobileSheet);
    const [aberto, setAberto] = React.useState(false);
    if (folha)
        return _jsxs(BaseMenu.Root, { open: aberto, onOpenChange: setAberto, children: [_jsx(BaseMenu.Trigger, { render: trigger }), _jsxs(BaseMenu.Portal, { container: portal, children: [_jsx(BaseMenu.Backdrop, { className: "menu-sheet-backdrop" }), _jsx(BaseMenu.Positioner, { className: "positioner menu-sheet-positioner", anchor: ANCORA_DO_PE, positionMethod: "fixed", side: "top", align: "center", sideOffset: 0, collisionPadding: 0, collisionAvoidance: { side: "none", align: "none" }, children: _jsx(FolhaDoMenu, { label: label, fechar: () => setAberto(false), children: renderMenuItems(items, portal, ids) }) })] })] });
    return _jsxs(BaseMenu.Root, { children: [_jsx(BaseMenu.Trigger, { render: trigger }), _jsx(BaseMenu.Portal, { container: portal, children: _jsx(BaseMenu.Positioner, { className: "positioner", side: side, align: align, sideOffset: 6, children: _jsx(PopupDoMenu, { label: label, children: renderMenuItems(items, portal, ids) }) }) })] });
}
export function ContextMenu({ children, items, label, className }) { const portal = usePortalContainer(); const ids = React.useId(); return _jsxs(BaseContextMenu.Root, { children: [_jsx(BaseContextMenu.Trigger, { className: className, tabIndex: 0, "aria-label": label, "aria-haspopup": "menu", children: children }), _jsx(BaseContextMenu.Portal, { container: portal, children: _jsx(BaseContextMenu.Positioner, { className: "positioner", children: _jsx(PopupDoMenu, { contexto: true, label: label, children: renderMenuItems(items, portal, ids) }) }) })] }); }
export function Menubar({ menus, label, modal, disabled, loopFocus, orientation, className }) {
    const portal = usePortalContainer();
    const ancora = useRef(null);
    const resolvida = useResponsiveValue(orientation, "horizontal", ancora);
    const vertical = resolvida === "vertical";
    const ids = React.useId();
    return _jsx(BaseMenubar, { ref: ancora, modal: modal, disabled: disabled, loopFocus: loopFocus, orientation: resolvida, "aria-label": label, className: cx("menubar", className), children: menus.map((m, i) => _jsxs(BaseMenu.Root, { disabled: m.disabled, children: [_jsx(BaseMenu.Trigger, { className: "menubar-trigger", children: m.label }), _jsx(BaseMenu.Portal, { container: portal, children: _jsx(BaseMenu.Positioner, { className: "positioner", side: vertical ? "inline-end" : "bottom", align: "start", sideOffset: 4, children: _jsx(PopupDoMenu, { children: renderMenuItems(m.items, portal, `${ids}-${i}`) }) }) })] }, i)) });
}
