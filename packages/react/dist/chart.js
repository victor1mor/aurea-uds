"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from "react";
import { ResponsiveContainer, Tooltip, Legend, Bar, Line, Area, Pie, Radar, RadialBar, Scatter, Funnel, Treemap, ReferenceLine, Sankey, XAxis } from "recharts";
import { cx, useAureaStrings } from "./internal.js";
import { MOLAS } from "./molas.js";
import { curvaDaMola } from "./vida-dados-client.js";
import { NumeroQueRola } from "./vida-client.js";
import { LinhaQueAnda, FitaQueCresce, NoQueCresce, ParticulasDoFluxo } from "./vida-graficos-client.js";
const MARCAS = new Set([Bar, Line, Area, Pie, Radar, RadialBar, Scatter, Funnel, Treemap]);
const CURVA = curvaDaMola("smooth");
function comOsTempos(no) {
    return React.Children.map(no, (f) => {
        if (!React.isValidElement(f))
            return f;
        if (f.type === React.Fragment)
            return React.cloneElement(f, undefined, comOsTempos(f.props.children));
        if (f.type === ReferenceLine && f.props.shape == null)
            return React.cloneElement(f, { shape: linhaQueAnda });
        if (f.type === XAxis && f.props.interval == null)
            return React.cloneElement(f, { interval: "preserveStartEnd" });
        const extra = temposQueFaltam(f);
        return extra ? React.cloneElement(f, extra) : f;
    });
}
function temposQueFaltam(f) {
    if (!MARCAS.has(f.type))
        return null;
    const extra = {};
    if (f.props.animationDuration == null)
        extra.animationDuration = MOLAS.smooth.duration;
    if (f.props.animationEasing == null)
        extra.animationEasing = CURVA;
    return Object.keys(extra).length ? extra : null;
}
const linhaQueAnda = (p) => _jsx(LinhaQueAnda, { ...p });
const fitaQueCresce = (p) => _jsx(FitaQueCresce, { ...p });
const noQueCresce = (p) => _jsx(NoQueCresce, { ...p });
export function Chart({ children, label, className, particles }) {
    const s = useAureaStrings();
    const nome = label ?? s.chartLabel;
    const fluxo = React.isValidElement(children) && children.type === Sankey;
    const doFluxo = fluxo ? {
        ...(children.props.link == null ? { link: fitaQueCresce } : {}),
        ...(children.props.node == null ? { node: noQueCresce } : {}),
    } : {};
    const desenho = React.isValidElement(children)
        ? React.cloneElement(children, { ...(children.props.title == null ? { title: nome } : {}), ...temposQueFaltam(children), ...doFluxo }, comOsTempos(children.props.children))
        : children;
    return _jsxs("div", { className: cx("chart", className), role: "group", "aria-label": nome, "data-particles": fluxo && particles ? "" : undefined, children: [_jsx(ResponsiveContainer, { width: "100%", height: "100%", children: desenho }), fluxo && particles ? _jsx(ParticulasDoFluxo, {}) : null] });
}
const CURVA_FIRME = MOLAS.firm.easing;
export function ChartTooltip(props) {
    return _jsx(Tooltip, { cursor: { className: "chart-cursor" }, animationDuration: MOLAS.firm.duration, animationEasing: CURVA_FIRME, ...props, content: ({ active, payload, label }) => {
            if (!active || !payload?.length)
                return null;
            return _jsxs("div", { className: "tooltip chart-tooltip", children: [label != null && label !== "" && _jsx("strong", { children: String(label) }), payload.map((p, i) => _jsxs("span", { className: "chart-key", children: [_jsx("i", { style: { background: p.color } }), p.name, _jsx("b", { children: _jsx(NumeroQueRola, { children: String(p.value) }) })] }, p.dataKey ?? i))] });
        } });
}
export function ChartLegend(props) {
    return _jsx(Legend, { verticalAlign: "bottom", itemSorter: null, ...props, content: ({ payload }) => _jsx("ul", { className: "chart-legend", children: (payload ?? []).map((p, i) => _jsxs("li", { className: "chart-key", children: [_jsx("i", { style: { background: p.color } }), p.value] }, p.value ?? i)) }) });
}
