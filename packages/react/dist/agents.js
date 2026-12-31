"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from "react";
import { cx, useAureaStrings } from "./internal.js";
import { useDirection } from "@base-ui/react/direction-provider";
import { proprio } from "./pure.js";
import { Icon } from "./system.js";
import { Status, Badge, Progress, Alert } from "./feedback.js";
import { Avatar } from "./identity.js";
import { DataList } from "./data-display.js";
import { SegmentedControl, Switch } from "./inputs.js";
import { Button, IconButton } from "./actions.js";
import { juntarRef, useDecisaoQueSobe, useDetalhesQueAbrem, useEstadoQueTroca, useListaQueRecebe, usePontosQueSeApagam, useConectoresDoRastro, useDestaqueDaSaude } from "./vida-agentes-client.js";
import { NumeroQueRola, abrirAltura, molaDoToken, podeAnimar, useSobeQuandoMuda } from "./vida-client.js";
const ESTADO = {
    idle: "neutral", thinking: "info", running: "info", paused: "warning", error: "danger", completed: "success",
};
export function AgentStatus({ state = "idle", label, className, ref, ...props }) {
    const s = useAureaStrings();
    const el = React.useRef(null);
    const texto = label ?? proprio(s.agentState, state);
    useEstadoQueTroca(el, typeof texto === "string" ? texto : state);
    const juntar = React.useMemo(() => juntarRef(ref, el), [ref]);
    return _jsx(Status, { ref: juntar, variant: proprio(ESTADO, state), className: className, "data-state": state, ...props, children: texto });
}
export function AgentCard({ name, description, avatarSrc, model, state, capabilities, actions, className, ...props }) {
    return _jsxs("article", { className: cx("card", "agent-card", className), ...props, children: [_jsxs("header", { className: "agent-card-head", children: [_jsx(Avatar, { src: avatarSrc, alt: name, fallback: name.slice(0, 2), size: "md" }), _jsxs("div", { className: "agent-card-id", children: [_jsx("strong", { children: name }), model && _jsx("span", { className: "hint", children: model })] }), state && _jsx(AgentStatus, { state: state })] }), description && _jsx("p", { className: "agent-card-desc", children: description }), !!capabilities?.length && _jsx("ul", { className: "agent-caps", children: capabilities.map(c => _jsxs("li", { className: "agent-cap", title: c.description, children: [c.icon && _jsx(Icon, { name: c.icon, size: "sm" }), _jsx("span", { children: c.name })] }, c.name)) }), actions && _jsx("footer", { className: "agent-card-actions", children: actions })] });
}
export function AgentInspector({ title, sections, children, className, ...props }) {
    const s = useAureaStrings();
    const uid = React.useId();
    return _jsxs("section", { className: cx("card", "agent-inspector", className), "aria-label": typeof title === "string" ? title : s.agentInspector, ...props, children: [_jsx("header", { className: "agent-inspector-head", children: _jsx("strong", { children: title }) }), sections?.map((sec, i) => _jsxs("div", { className: "agent-inspector-section", role: "group", "aria-labelledby": `${uid}-${i}`, children: [_jsx("p", { id: `${uid}-${i}`, className: "agent-inspector-label", children: sec.label }), _jsx(DataList, { items: sec.items })] }, sec.label)), children] });
}
export function InvocationPanel({ title, input, steps, output, running, className, ref, ...props }) {
    const s = useAureaStrings();
    const uid = React.useId();
    const el = React.useRef(null);
    useListaQueRecebe(el, ".invocation-step", "altura");
    useDetalhesQueAbrem(el);
    const juntar = React.useMemo(() => juntarRef(ref, el), [ref]);
    return _jsxs("section", { ref: juntar, className: cx("card", "invocation", className), "aria-label": typeof title === "string" ? title : s.invocationLabel, "aria-busy": running || undefined, ...props, children: [title && _jsxs("header", { className: "invocation-head", children: [_jsx("strong", { children: title }), running && _jsx(AgentStatus, { state: "running" })] }), input && _jsxs("div", { className: "invocation-io", role: "group", "aria-labelledby": `${uid}-in`, children: [_jsx("p", { id: `${uid}-in`, className: "invocation-label", children: s.invocationInput }), _jsx("div", { children: input })] }), !!steps?.length && _jsx("ol", { className: "invocation-steps", children: steps.map(st => _jsx("li", { className: "invocation-step", "data-state": st.state ?? "done", children: st.content
                        ? _jsxs("details", { children: [_jsxs("summary", { children: [st.label, st.detail && _jsxs("span", { className: "hint", children: [" \u00B7 ", st.detail] })] }), _jsx("div", { className: "invocation-step-body", children: st.content })] })
                        : _jsxs("span", { children: [st.label, st.detail && _jsxs("span", { className: "hint", children: [" \u00B7 ", st.detail] })] }) }, st.id)) }), output && _jsxs("div", { className: "invocation-io", role: "group", "aria-labelledby": `${uid}-out`, children: [_jsx("p", { id: `${uid}-out`, className: "invocation-label", children: s.invocationOutput }), _jsx("div", { children: output })] })] });
}
const TAREFA = {
    queued: "neutral", running: "info", completed: "success", failed: "danger", blocked: "warning", paused: "warning",
};
export function TaskQueue({ tasks, label, onRetry, className, ref, ...props }) {
    const s = useAureaStrings();
    const el = React.useRef(null);
    useListaQueRecebe(el, ".task-item", "altura", true);
    const juntar = React.useMemo(() => juntarRef(ref, el), [ref]);
    return _jsx("ol", { ref: juntar, className: cx("task-queue", className), "aria-label": label ?? s.taskQueueLabel, ...props, children: tasks.map(t => _jsxs("li", { className: "task-item", "data-state": t.state, children: [_jsxs("div", { className: "task-line", children: [_jsx("span", { className: "task-title", children: t.title }), t.priority && _jsx(Badge, { variant: t.priority === "high" ? "warning" : "neutral", children: s.taskPriority[t.priority] }), _jsx(Status, { variant: proprio(TAREFA, t.state), children: proprio(s.taskState, t.state) }), t.state === "failed" && onRetry && _jsx(IconButton, { variant: "ghost", size: "sm", icon: "arrow-counter-clockwise", label: `${s.uploadRetry} ${t.title}`, onClick: () => onRetry(t) })] }), t.description && _jsx("p", { className: "task-desc", children: t.description }), t.state === "running" && t.progress != null && _jsx(Progress, { value: Math.round(t.progress * 100), label: t.title })] }, t.id)) });
}
export function HumanApproval({ title, description, details, risk, reasoning, deadline, decision, onApprove, onDeny, className, ref, ...props }) {
    const s = useAureaStrings();
    const el = React.useRef(null);
    useDecisaoQueSobe(el, decision);
    useSobeQuandoMuda(el, typeof title === "string" ? title : undefined);
    const juntar = React.useMemo(() => juntarRef(ref, el), [ref]);
    return _jsxs("section", { ref: juntar, className: cx("card", "approval", className), "aria-label": typeof title === "string" ? title : s.approvalLabel, ...props, children: [_jsxs("header", { className: "approval-head", children: [_jsx("strong", { children: title }), risk && _jsx(Badge, { variant: risk === "high" ? "danger" : risk === "medium" ? "warning" : "neutral", children: s.approvalRisk[risk] })] }), description && _jsx("p", { className: "approval-desc", children: description }), !!details?.length && _jsx(DataList, { items: details }), reasoning && _jsx("p", { className: "approval-reason", children: reasoning }), deadline && _jsxs("p", { className: "hint", children: [s.approvalDeadline, ": ", deadline] }), decision
                ? _jsx(Alert, { variant: decision === "approved" ? "success" : "warning", children: decision === "approved" ? s.approvalApproved : s.approvalDenied })
                : _jsxs("footer", { className: "approval-actions", children: [_jsx(Button, { variant: "tertiary", onClick: onDeny, children: s.approvalDeny }), _jsx(Button, { variant: "primary", onClick: onApprove, children: s.approvalApprove })] })] });
}
export function ToolPermission({ tools, onChange, label, className, ...props }) {
    const s = useAureaStrings();
    const opcoes = [{ value: "ask", label: s.permissionAsk }, { value: "always", label: s.permissionAlways }, { value: "never", label: s.permissionNever }];
    return _jsx("section", { role: "group", className: cx("card", "tool-permission", className), "aria-label": label ?? s.permissionLabel, ...props, children: _jsx("ul", { className: "tool-permission-list", children: tools.map(t => _jsxs("li", { className: "tool-permission-item", children: [_jsxs("div", { className: "tool-permission-id", children: [_jsx("strong", { children: t.name }), t.scope && _jsx("code", { className: "tool-permission-scope", children: t.scope }), t.description && _jsx("span", { className: "hint", children: t.description })] }), _jsx(SegmentedControl, { items: opcoes, value: t.permission, label: `${t.name}${t.scope ? " " + t.scope : ""}`, onChange: v => onChange?.(t.id, v) })] }, t.id)) }) });
}
function rolarAteOFim(f) {
    if (!f)
        return;
    let caixa = null;
    for (let p = f.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
        const o = getComputedStyle(p).overflowY;
        if (o === "auto" || o === "scroll" || o === "overlay") {
            caixa = p;
            break;
        }
    }
    if (!caixa) {
        f.scrollIntoView({ block: "end" });
        return;
    }
    const r = caixa.getBoundingClientRect();
    caixa.scrollTop += f.getBoundingClientRect().bottom - (r.top + caixa.clientTop + caixa.clientHeight);
}
function EventItem({ e }) {
    const s = useAureaStrings();
    const nome = React.useId();
    return _jsxs("article", { className: "event-item", "data-severity": e.severity ?? "info", "data-unread": e.unread || undefined, "data-event-id": e.unread != null ? e.id : undefined, "aria-labelledby": nome, children: [_jsx("span", { className: "event-dot", "aria-hidden": "true" }), _jsxs("div", { className: "event-body", children: [_jsxs("span", { id: nome, children: [e.unread && _jsxs("span", { className: "sr-only", children: [s.notificationUnread, " "] }), e.title] }), e.detail && _jsx("span", { className: "hint", children: e.detail })] }), e.time && _jsx("time", { className: "event-time", children: e.time }), e.unread && _jsx("span", { className: "event-unread", "aria-hidden": "true" })] });
}
export function EventStream({ events, label, follow, pendingCount, onShowPending, className, ref, ...props }) {
    const s = useAureaStrings();
    const fim = React.useRef(null);
    const el = React.useRef(null);
    useListaQueRecebe(el, ".event-item", "sobe");
    usePontosQueSeApagam(el, events.filter(e => e.unread).map(e => e.id).join("|"));
    const espera = React.useRef(null);
    const tinhaEspera = React.useRef(null);
    const temEspera = !!onShowPending && (pendingCount ?? 0) > 0;
    React.useLayoutEffect(() => {
        const antes = tinhaEspera.current;
        tinhaEspera.current = temEspera;
        if (antes === false && temEspera)
            abrirAltura(espera.current);
    }, [temEspera]);
    const juntar = React.useMemo(() => juntarRef(ref, el), [ref]);
    React.useEffect(() => { if (follow)
        rolarAteOFim(fim.current); }, [events.length, follow]);
    const grupos = events.reduce((acc, e) => {
        const ultimo = acc[acc.length - 1];
        if (ultimo && ultimo.nome === e.group)
            ultimo.itens.push(e);
        else
            acc.push({ nome: e.group, itens: [e] });
        return acc;
    }, []);
    return _jsxs("section", { ref: juntar, role: "group", className: cx("event-stream", className), "aria-label": label ?? s.eventStreamLabel, "aria-busy": follow || undefined, ...props, children: [temEspera && _jsx("div", { ref: espera, className: "event-pending", children: _jsxs(Button, { variant: "secondary", size: "sm", leadingIcon: "arrow-up", onPress: onShowPending, children: [_jsx(NumeroQueRola, { children: String(pendingCount) }), "\u00A0", s.eventStreamNew] }) }), grupos.map((g, gi) => _jsxs(React.Fragment, { children: [g.nome && _jsx("p", { className: "event-group", children: g.nome }), _jsx("div", { className: "event-group-feed", role: "feed", "aria-label": g.nome ?? label ?? s.eventStreamLabel, children: g.itens.map(e => _jsx(EventItem, { e: e }, e.id)) })] }, g.nome ?? gi)), _jsx("div", { ref: fim })] });
}
export function TraceTimeline({ spans, label, connectors, className, ref, ...props }) {
    const s = useAureaStrings();
    const el = React.useRef(null);
    useListaQueRecebe(el, ".trace-span", "sobe");
    useConectoresDoRastro(el, !!connectors);
    const juntar = React.useMemo(() => juntarRef(ref, el), [ref]);
    const pais = connectors ? spans.map((sp, i) => { const d = sp.depth ?? 0; if (d <= 0)
        return -1; for (let j = i - 1; j >= 0; j--)
        if ((spans[j].depth ?? 0) === d - 1)
            return j; return -1; }) : null;
    const min = Math.min(...spans.map(x => x.start), 0);
    const max = Math.max(...spans.map(x => x.end), min + 1);
    const janela = max - min || 1;
    return _jsx("ol", { ref: juntar, className: cx("trace", className), "aria-label": label ?? s.traceLabel, ...props, children: spans.map((sp, i) => {
            const off = ((sp.start - min) / janela) * 100, larg = Math.max(((sp.end - sp.start) / janela) * 100, 1);
            const pai = pais?.[i] ?? -1;
            return _jsxs("li", { className: "trace-span", "data-error": sp.error || undefined, "data-active": sp.active || undefined, "data-span-id": pai >= 0 ? sp.id : undefined, style: { ["--trace-depth"]: String(sp.depth ?? 0) }, children: [_jsxs("span", { className: "trace-label", children: [sp.label, sp.kind && _jsxs("span", { className: "hint", children: [" \u00B7 ", sp.kind] })] }), _jsxs("span", { className: "trace-track", role: "meter", "aria-label": typeof sp.label === "string" ? sp.label : s.traceLabel, "aria-valuemin": min, "aria-valuemax": max, "aria-valuenow": sp.end - sp.start, "aria-valuetext": `${sp.end - sp.start}`, children: [_jsx("span", { className: "trace-bar", style: { insetInlineStart: `${off}%`, inlineSize: `${larg}%` } }), pai >= 0 && _jsx("span", { className: "trace-link", "data-parent": pai, "aria-hidden": "true", style: { insetInlineStart: `${off}%` } })] })] }, sp.id);
        }) });
}
const SAUDE = {
    operational: "success", degraded: "warning", down: "danger", maintenance: "info", unknown: "neutral",
};
export function HealthMatrix({ entries, label, selectedId, onSelect, className, ref, ...props }) {
    const s = useAureaStrings();
    const el = React.useRef(null);
    useDestaqueDaSaude(el, selectedId);
    const juntar = React.useMemo(() => juntarRef(ref, el), [ref]);
    const escolhida = selectedId != null ? entries.find(e => e.id === selectedId) : undefined;
    const grade = _jsx("ul", { ref: juntar, className: cx("health-matrix", !(escolhida?.latency?.length) && className), "aria-label": label ?? s.healthLabel, ...props, children: entries.map(e => _jsx(CelulaDeSaude, { entrada: e, rotulo: proprio(s.healthState, e.state), escolhida: selectedId != null ? e.id === selectedId : undefined, onSelect: onSelect }, e.id)) });
    if (!escolhida?.latency?.length)
        return grade;
    return _jsxs("div", { className: cx("health-matrix-wrap", className), children: [grade, _jsx(LinhaDeLatencia, { nome: escolhida.name, valores: escolhida.latency, rotulo: s.healthLatency })] });
}
const PONTOS = 24;
function caminhoDaLatencia(v) {
    const n = v.length, max = Math.max(...v), min = Math.min(...v), faixa = max - min || 1;
    const y = (i) => { const x = (i / (PONTOS - 1)) * (n - 1), a = Math.floor(x), b = Math.min(n - 1, a + 1), f = x - a; return v[a] + (v[b] - v[a]) * f; };
    return Array.from({ length: PONTOS }, (_, i) => `${i ? "L" : "M"}${((i / (PONTOS - 1)) * 100).toFixed(2)} ${(22 - ((y(i) - min) / faixa) * 20).toFixed(2)}`).join(" ");
}
function LinhaDeLatencia({ nome, valores, rotulo }) {
    const d = caminhoDaLatencia(valores);
    const leitura = `${rotulo}${typeof nome === "string" ? ` · ${nome}` : ""}: ${Math.min(...valores)}–${Math.max(...valores)}`;
    return _jsxs("figure", { className: "health-latency", children: [_jsxs("figcaption", { className: "hint", children: [rotulo, typeof nome === "string" || typeof nome === "number" ? _jsxs(_Fragment, { children: [" \u00B7 ", nome] }) : null] }), _jsx("svg", { viewBox: "0 0 100 24", preserveAspectRatio: "none", role: "img", "aria-label": leitura, children: _jsx("path", { d: d, style: { d: `path("${d}")` }, vectorEffect: "non-scaling-stroke" }) })] });
}
function CelulaDeSaude({ entrada: e, rotulo, escolhida, onSelect }) {
    const el = React.useRef(null);
    useEstadoQueTroca(el, rotulo);
    return _jsxs("li", { className: "health-cell", "data-state": e.state, "data-selected": escolhida || undefined, children: [onSelect
                ? _jsx("button", { type: "button", className: "health-name health-select", "aria-pressed": !!escolhida, onClick: () => onSelect(e.id), children: e.name })
                : _jsx("span", { className: "health-name", children: e.name }), _jsx(Status, { ref: el, variant: proprio(SAUDE, e.state), children: rotulo }), e.detail && _jsx("span", { className: "hint", children: e.detail })] });
}
const compacto = (n, locale) => new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 2 }).format(n);
const dinheiro = (n, currency, locale) => new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: n !== 0 && Math.abs(n) < 0.01 ? 6 : 2 }).format(n);
export function ModelUsage({ entries, metric = "tokens", label, currency = "USD", locale = "en-US", className, ...props }) {
    const s = useAureaStrings();
    const valor = (e) => (metric === "cost" ? e.cost : metric === "requests" ? e.requests : e.tokens) ?? 0;
    const fmt = (n) => metric === "cost" ? dinheiro(n, currency, locale) : compacto(n, locale);
    const total = entries.reduce((a, e) => a + valor(e), 0);
    const linhas = [...entries].sort((a, b) => valor(b) - valor(a));
    const lista = React.useRef(null);
    useListaQueRecebe(lista, ".model-usage-row", "sobe");
    return _jsxs("section", { role: "group", className: cx("card", "model-usage", className), "aria-label": label ?? s.modelUsageLabel, ...props, children: [_jsxs("header", { className: "metric-total", children: [_jsx(NumeroQueRola, { as: "strong", children: fmt(total) }), _jsx("span", { className: "hint", children: s.usageMetric[metric] })] }), _jsx("ul", { ref: lista, className: "model-usage-list", children: linhas.map(e => {
                    const v = valor(e), pct = total > 0 ? (v / total) * 100 : 0;
                    return _jsxs("li", { className: "model-usage-row", children: [_jsxs("span", { className: "model-usage-name", children: [e.model, e.provider && _jsxs("span", { className: "hint", children: [" \u00B7 ", e.provider] })] }), _jsx("span", { className: "model-usage-track", role: "meter", "aria-label": e.model, "aria-valuemin": 0, "aria-valuemax": total || 1, "aria-valuenow": v, "aria-valuetext": fmt(v), children: _jsx("span", { className: "model-usage-bar", style: { inlineSize: `${pct}%` } }) }), _jsx(NumeroQueRola, { className: "model-usage-value", children: fmt(v) })] }, e.id);
                }) })] });
}
export function CostMeter({ spent, limit, softLimit, currency = "USD", locale = "en-US", period, segments, segmentsLayout = "list", label, history, className, ...props }) {
    const s = useAureaStrings();
    const fmt = (n) => dinheiro(n, currency, locale);
    const estado = limit != null && spent >= limit ? "over" : softLimit != null && spent >= softLimit ? "near" : "under";
    const temTeto = limit != null && limit > 0;
    return _jsxs("section", { role: "group", className: cx("card", "cost-meter", className), "data-state": estado, "aria-label": label ?? s.costMeterLabel, ...props, children: [_jsxs("header", { className: "metric-total", children: [_jsx(NumeroQueRola, { as: "strong", children: fmt(spent) }), _jsx("span", { className: "hint", children: period ?? s.costMeterSpent })] }), temTeto && _jsxs(_Fragment, { children: [_jsx("span", { className: "cost-meter-track", role: "meter", "aria-label": typeof label === "string" ? label : s.costMeterLabel, "aria-valuemin": 0, "aria-valuemax": limit, "aria-valuenow": Math.min(spent, limit), "aria-valuetext": `${fmt(spent)} / ${fmt(limit)}`, children: _jsx("span", { className: "cost-meter-bar", style: { inlineSize: `${Math.min((spent / limit) * 100, 100)}%` } }) }), _jsxs("p", { className: "hint", children: [spent < limit ? `${fmt(limit - spent)} ${s.costMeterRemaining}` : s.costMeterExceeded, " \u00B7 ", fmt(limit)] })] }), history && history.length > 1 && _jsx(LinhaDoGasto, { valores: history, teto: limit, leitura: `${typeof label === "string" ? label : s.costMeterLabel}: ${history.map(fmt).join(", ")}` }), !!segments?.length && (segmentsLayout === "bars" ? _jsx(PartesEmBarras, { partes: segments, fmt: fmt }) : _jsx(DataList, { items: segments.map(g => ({ term: g.label, value: fmt(g.amount) })) })), estado !== "under" && _jsx(Alert, { variant: estado === "over" ? "danger" : "warning", children: estado === "over" ? s.costMeterOver : s.costMeterNear })] });
}
function PartesEmBarras({ partes, fmt }) {
    const maior = Math.max(...partes.map(g => g.amount)) || 1;
    return _jsx("ul", { className: "cost-meter-segments", children: partes.map((g, i) => _jsxs("li", { className: "cost-meter-segment", style: { "--cost-i": i }, children: [_jsx("span", { className: "cost-meter-segment-label", children: g.label }), _jsx("span", { className: "cost-meter-segment-amount", children: fmt(g.amount) }), _jsx("span", { className: "cost-meter-track cost-meter-segment-track", "aria-hidden": "true", children: _jsx("span", { className: "cost-meter-segment-fill", style: { inlineSize: `${Math.max(0, Math.min((g.amount / maior) * 100, 100))}%` } }) })] }, g.id)) });
}
function LinhaDoGasto({ valores, teto, leitura }) {
    const topo = Math.max(teto ?? 0, ...valores) || 1, n = valores.length;
    const d = valores.map((v, i) => `${i ? "L" : "M"}${((i / (n - 1)) * 100).toFixed(2)} ${(22 - (v / topo) * 20).toFixed(2)}`).join(" ");
    const caminho = React.useRef(null);
    const antes = React.useRef(null);
    React.useLayoutEffect(() => {
        const de = antes.current;
        antes.current = n;
        const p = caminho.current;
        if (de === n || !p || typeof p.getTotalLength !== "function" || !podeAnimar(p.ownerSVGElement))
            return;
        const mola = molaDoToken(p, "smooth");
        if (!mola)
            return;
        const feito = de == null ? 0 : Math.min(1, (de - 1) / (n - 1));
        const L = p.getTotalLength();
        p.animate([{ strokeDasharray: `${L}`, strokeDashoffset: `${L * (1 - feito)}` }, { strokeDasharray: `${L}`, strokeDashoffset: "0" }], mola);
    }, [n]);
    return _jsx("svg", { className: "cost-meter-line", viewBox: "0 0 100 24", preserveAspectRatio: "none", role: "img", "aria-label": leitura, children: _jsx("path", { ref: caminho, d: d, vectorEffect: "non-scaling-stroke" }) });
}
const LANCAMENTO = {
    added: "success", updated: "info", recalled: "neutral", forgotten: "warning",
};
export function MemoryLedger({ records, label, enterFrom, className, ref, ...props }) {
    const s = useAureaStrings();
    const el = React.useRef(null);
    useListaQueRecebe(el, ".memory-entry", "sobe", false, enterFrom);
    useDetalhesQueAbrem(el);
    const juntar = React.useMemo(() => juntarRef(ref, el), [ref]);
    return _jsx("ol", { ref: juntar, className: cx("memory-ledger", className), "aria-label": label ?? s.memoryLabel, ...props, children: records.map(r => _jsxs("li", { className: "memory-entry", "data-operation": r.operation, "data-scope": r.scope, children: [_jsxs("div", { className: "memory-line", children: [_jsx(Badge, { variant: proprio(LANCAMENTO, r.operation), children: proprio(s.memoryOperation, r.operation) }), _jsx(Badge, { children: proprio(s.memoryScope, r.scope) }), _jsx("span", { className: "memory-content", children: r.content }), r.time && _jsx("time", { className: "memory-time", children: r.time })] }), (r.source || r.details?.length) && _jsxs("details", { className: "memory-provenance", children: [_jsx("summary", { children: s.memoryProvenance }), r.source && _jsx("p", { className: "memory-source", children: r.source }), !!r.details?.length && _jsx(DataList, { items: r.details })] })] }, r.id)) });
}
const RECADO = {
    request: "info", response: "success", handoff: "primary", broadcast: "neutral", error: "danger",
};
export function InterAgentMessage({ messages, label, className, ...props }) {
    const s = useAureaStrings();
    const rtl = useDirection() === "rtl";
    return _jsx("ol", { className: cx("agent-messages", className), "aria-label": label ?? s.agentMessageLabel, ...props, children: messages.map(m => {
            const destino = m.to ?? s.agentMessageBroadcast;
            return _jsxs("li", { className: "agent-message", "data-kind": m.kind ?? "handoff", children: [_jsxs("div", { className: "agent-message-line", children: [_jsxs("span", { className: "agent-message-route", role: "group", "aria-label": `${m.from} ${s.agentMessageTo} ${destino}`, children: [_jsx("strong", { children: m.from }), _jsx(Icon, { name: rtl ? "arrow-left" : "arrow-right", size: "sm", className: "agent-message-arrow" }), m.to ? _jsx("strong", { children: m.to }) : _jsx("span", { className: "hint", children: destino })] }), _jsx(Badge, { variant: proprio(RECADO, m.kind ?? "handoff"), children: proprio(s.agentMessageKind, m.kind ?? "handoff") }), m.time && _jsx("time", { className: "agent-message-time", children: m.time })] }), _jsx("p", { className: "agent-message-body", children: m.body }), (m.reason || m.details?.length) && _jsxs("details", { className: "agent-message-why", children: [_jsx("summary", { children: s.agentMessageReason }), m.reason && _jsx("p", { className: "agent-message-reason", children: m.reason }), !!m.details?.length && _jsx(DataList, { items: m.details })] })] }, m.id);
        }) });
}
export function AutomationCard({ name, description, trigger, action, enabled, onToggle, lastRun, lastResult, details, actions, className, ...props }) {
    const s = useAureaStrings();
    return _jsxs("article", { className: cx("card", "automation", className), "data-enabled": enabled || undefined, ...props, children: [_jsxs("header", { className: "automation-head", children: [_jsxs("div", { className: "automation-id", children: [_jsx("strong", { children: name }), description && _jsx("span", { className: "hint", children: description })] }), onToggle && _jsx(Switch, { checked: !!enabled, onChange: e => onToggle(e.target.checked), label: s.automationEnabled })] }), _jsx(DataList, { items: [{ term: s.automationWhen, value: trigger }, { term: s.automationThen, value: action }, ...(details ?? [])] }), (lastRun || lastResult) && _jsxs("footer", { className: "automation-foot", children: [lastResult && _jsx(Status, { variant: lastResult === "success" ? "success" : "danger", children: proprio(s.automationResult, lastResult) }), lastRun && _jsxs("span", { className: "hint", children: [s.automationLastRun, ": ", lastRun] }), actions] }), !lastRun && !lastResult && actions && _jsx("footer", { className: "automation-foot", children: actions })] });
}
