"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from "react";
import encodeQR from "qr";
import { peleDoEixo } from "./pure.js";
import { cx, useAureaStrings } from "./internal.js";
export function QRCode({ value, size, ecc = "quartile", quietZone = 4, label, className, ...props }) {
    const s = useAureaStrings();
    const name = label ?? `${s.qrCode}: ${value}`;
    const m = encodeQR(value, "raw", { ecc, border: quietZone });
    const n = m.length;
    const b = quietZone, eyes = [[b, b], [n - b - 7, b], [b, n - b - 7]];
    const inEye = (x, y) => eyes.some(([ex, ey]) => x >= ex && x < ex + 7 && y >= ey && y < ey + 7);
    const dots = [];
    for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++)
            if (m[y][x] && !inEye(x, y))
                dots.push(_jsx("circle", { className: "qr-mod", cx: x + 0.5, cy: y + 0.5, r: 0.44 }, y * n + x));
    const eyeShapes = eyes.map(([ex, ey], i) => { const cx = ex + 3.5, cy = ey + 3.5; return _jsxs(React.Fragment, { children: [_jsx("circle", { className: "qr-mod", cx: cx, cy: cy, r: 3.5 }), _jsx("circle", { className: "qr-eye-gap", cx: cx, cy: cy, r: 2.5 }), _jsx("circle", { className: "qr-mod", cx: cx, cy: cy, r: 1.5 })] }, `eye${i}`); });
    return _jsxs("svg", { className: cx("qrcode", peleDoEixo("qrcode", size), className), role: "img", "aria-label": name, viewBox: `0 0 ${n} ${n}`, ...props, children: [_jsx("title", { children: name }), eyeShapes, dots] });
}
