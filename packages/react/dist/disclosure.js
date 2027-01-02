"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from "react";
import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { cx } from "./internal.js";
import { soOValor } from "./pure.js";
import { Icon } from "./system.js";
export function Accordion({ items, variant = "default", multiple = false, defaultValue, value, onValueChange, indicator = "chevron", size = "md", orientation = "vertical", className }) {
    const grupo = React.useId();
    const deLado = orientation === "horizontal";
    const controlado = value !== undefined;
    const abertos = controlado ? value : defaultValue ?? (deLado ? [items.find(i => !i.disabled)?.id].filter(Boolean) : undefined);
    const alternar = (e, id) => {
        const item = e.currentTarget.parentElement;
        if (deLado && item.open) {
            e.preventDefault();
            return;
        }
        if (!controlado && !onValueChange)
            return;
        const agora = controlado ? value : items.filter((_, n) => item.parentElement?.children[n]?.open).map(i => i.id);
        const aberto = agora.includes(id);
        const novo = multiple && !deLado ? (aberto ? agora.filter(x => x !== id) : [...agora, id]) : (aberto ? [] : [id]);
        if (controlado)
            e.preventDefault();
        onValueChange?.(novo);
    };
    const lista = _jsx("div", { className: cx("accordion", variant === "surface" && "accordion-surface", indicator === "plus" && "accordion-plus", size === "lg" && "accordion-lg", deLado && "accordion-horizontal", !deLado && className), children: items.map(i => _jsxs("details", { className: "accordion-item", name: multiple && !deLado ? undefined : grupo, open: abertos?.includes(i.id) || undefined, onAnimationEnd: e => { if (e.animationName === "aurea-desce")
                e.currentTarget.removeAttribute("data-opening"); }, children: [_jsxs("summary", { "aria-disabled": i.disabled || undefined, tabIndex: i.disabled ? -1 : undefined, onClick: i.disabled ? (e) => e.preventDefault()
                        : (e) => { marcarAbrindo(e.currentTarget.parentElement, deLado); if (deLado || controlado || onValueChange)
                            alternar(e, i.id); }, children: [_jsx("h3", { className: "accordion-title", children: i.title }), _jsx("span", { className: "accordion-chevron", "aria-hidden": "true" })] }), _jsx("div", { className: "accordion-content", children: i.content })] }, i.id)) });
    return deLado ? _jsx("div", { className: cx("accordion-horizontal-frame", className), children: lista }) : lista;
}
function marcarAbrindo(item, deLado) {
    if (deLado || !(item instanceof HTMLDetailsElement))
        return;
    if (item.open) {
        item.removeAttribute("data-opening");
        return;
    }
    item.setAttribute("data-opening", "");
}
export function Collapsible({ trigger, children, open, defaultOpen, onOpenChange, disabled, className }) {
    return _jsxs(BaseCollapsible.Root, { open: open, defaultOpen: defaultOpen, onOpenChange: soOValor(onOpenChange), "data-disabled": disabled ? "" : undefined, className: cx("collapsible", className), children: [_jsxs(BaseCollapsible.Trigger, { className: "collapsible-trigger", "data-disabled": disabled ? "" : undefined, "aria-disabled": disabled || undefined, onClick: disabled ? (e) => { e.preventDefault(); e.preventBaseUIHandler?.(); } : undefined, children: [_jsx(Icon, { name: "caret-down", size: "sm", className: "collapsible-chevron" }), trigger] }), _jsx(BaseCollapsible.Panel, { className: "collapsible-panel", children: children })] });
}
