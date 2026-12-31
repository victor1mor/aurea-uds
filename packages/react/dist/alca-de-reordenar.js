"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from "react";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { moverPelaMao, useAureaStrings, usePortalContainer } from "./internal.js";
import { Icon } from "./system.js";
const TOQUE = 6;
export function AlcaDeReordenar({ r, indice, total, children, ...botao }) {
    const s = useAureaStrings();
    const portal = usePortalContainer();
    const [aberto, setAberto] = React.useState(false);
    const alca = React.useRef(null);
    const toque = React.useRef(null);
    const mover = (para) => r[moverPelaMao](indice, para);
    return _jsxs(_Fragment, { children: [_jsx("button", { ref: alca, type: "button", ...botao, "aria-pressed": r.grabbed === indice, onKeyDown: e => r.onHandleKeyDown(e, indice), onPointerDown: e => { toque.current = { x: e.clientX, y: e.clientY, arrastou: false }; r.onHandlePointerDown(e, indice); }, onPointerMove: e => { const t = toque.current; if (t && Math.hypot(e.clientX - t.x, e.clientY - t.y) > TOQUE)
                    t.arrastou = true; r.onPointerMove(e); }, onPointerUp: r.onPointerUp, onPointerCancel: () => { toque.current = null; r.onPointerUp(); }, onClick: () => { const t = toque.current; toque.current = null; if (!t?.arrastou && total > 1)
                    setAberto(true); }, children: children }), _jsx(BaseMenu.Root, { open: aberto, onOpenChange: setAberto, children: _jsx(BaseMenu.Portal, { container: portal, children: _jsx(BaseMenu.Positioner, { className: "positioner", anchor: alca, side: "bottom", align: "start", sideOffset: 6, children: _jsxs(BaseMenu.Popup, { className: "menu", "aria-label": s.sortableHandle, finalFocus: alca, "data-menu-vida": "", children: [_jsxs(BaseMenu.Item, { className: "menu-item", disabled: indice === 0, onClick: () => mover(indice - 1), children: [_jsx(Icon, { name: "arrow-up" }), s.sortableMoveUp] }), _jsxs(BaseMenu.Item, { className: "menu-item", disabled: indice === total - 1, onClick: () => mover(indice + 1), children: [_jsx(Icon, { name: "arrow-down" }), s.sortableMoveDown] })] }) }) }) })] });
}
