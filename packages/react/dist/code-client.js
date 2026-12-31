"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from "react";
import { cx, useAureaStrings } from "./internal.js";
import { Icon } from "./system.js";
import { useAlturaComMola, TextoQueTroca } from "./vida-client.js";
function CaixaEmpilhada({ preview, codigo, linhas, className }) {
    const s = useAureaStrings();
    const id = React.useId();
    const [aberto, setAberto] = React.useState(false);
    const dobra = linhas > 5;
    return _jsxs("div", { className: cx("demo code-preview demo-stacked", className), "data-collapsed": dobra && !aberto ? "" : undefined, "data-expanded": dobra && aberto ? "" : undefined, children: [_jsx("div", { className: "demo-panel", "data-panel": "preview", children: preview }), _jsxs("div", { className: "demo-panel demo-code", "data-panel": "code", id: `${id}-code`, children: [codigo, dobra && _jsx("button", { type: "button", className: "btn btn-tertiary btn-sm demo-stacked-toggle", "aria-expanded": aberto, "aria-controls": `${id}-code`, onClick: () => setAberto(!aberto), children: aberto ? s.codeBlockCollapse : s.codeBlockExpand })] })] });
}
function CaixaDeExemplo({ preview, codigo, className }) {
    const s = useAureaStrings();
    const id = React.useId();
    const [aba, setAba] = React.useState("preview");
    const refPrevia = React.useRef(null), refCodigo = React.useRef(null);
    const ir = (a) => { setAba(a); (a === "preview" ? refPrevia : refCodigo).current?.focus(); };
    const tecla = (e) => {
        if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key))
            return;
        e.preventDefault();
        ir(e.key === "Home" ? "preview" : e.key === "End" ? "code" : aba === "preview" ? "code" : "preview");
    };
    const botao = (a, rotulo) => _jsx("button", { type: "button", role: "tab", id: `${id}-${a}`, ref: a === "preview" ? refPrevia : refCodigo, className: aba === a ? "active" : undefined, "aria-selected": aba === a, "aria-controls": `${id}-${a}-panel`, tabIndex: aba === a ? 0 : -1, onClick: () => setAba(a), onKeyDown: tecla, children: rotulo });
    return _jsxs("div", { className: cx("demo code-preview", className), children: [_jsx("div", { className: "demo-tabs", children: _jsxs("div", { className: "segmented", role: "tablist", "data-aurea-managed": "", children: [botao("preview", s.codeBlockPreview), botao("code", s.codeBlockCode)] }) }), _jsx("div", { className: "demo-panel", "data-panel": "preview", role: "tabpanel", id: `${id}-preview-panel`, "aria-labelledby": `${id}-preview`, tabIndex: 0, hidden: aba !== "preview", children: preview }), _jsx("div", { className: "demo-panel demo-code", "data-panel": "code", role: "tabpanel", id: `${id}-code-panel`, "aria-labelledby": `${id}-code`, tabIndex: 0, hidden: aba !== "code", children: codigo })] });
}
function CodigoEmAbas({ tabs, language, copyable, highlight, wrap, className }) {
    const s = useAureaStrings();
    const id = React.useId();
    const [aba, setAba] = React.useState(0);
    const refs = React.useRef([]);
    const ir = (i) => { setAba(i); refs.current[i]?.focus(); };
    const tecla = (e) => {
        const n = tabs.length;
        if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key))
            return;
        e.preventDefault();
        e.stopPropagation();
        ir(e.key === "Home" ? 0 : e.key === "End" ? n - 1 : e.key === "ArrowRight" ? (aba + 1) % n : (aba - 1 + n) % n);
    };
    return _jsxs("div", { className: cx("code-tabs", className), children: [_jsx("div", { className: "code-tabs-list", role: "tablist", "aria-label": s.tabsLabel, children: tabs.map((t, i) => _jsx("button", { type: "button", role: "tab", id: `${id}-${i}`, ref: el => { refs.current[i] = el; }, className: cx("code-tab", aba === i && "active"), "aria-selected": aba === i, "aria-controls": `${id}-${i}-panel`, tabIndex: aba === i ? 0 : -1, onClick: () => setAba(i), onKeyDown: tecla, children: t.label }, t.label)) }), tabs.map((t, i) => _jsx("div", { role: "tabpanel", id: `${id}-${i}-panel`, "aria-labelledby": `${id}-${i}`, "data-aurea-tabpanel": "", hidden: aba !== i, children: _jsx(CodeBlock, { language: t.language ?? language, copyable: copyable, highlight: highlight, wrap: wrap, children: t.code }) }, t.label))] });
}
function linhasDoCodigo(codigo, language, highlight) {
    const linhas = highlight?.(codigo, language) ?? codigo.split("\n").map(l => l === "" ? [] : [{ text: l }]);
    return codigo.endsWith("\n") && linhas.length > 1 && linhas[linhas.length - 1].length === 0 ? linhas.slice(0, -1) : linhas;
}
export function CodeBlock({ children, language = "text", copyable, preview, previewLayout = "tabs", lineNumbers, highlight, tabs, filename, wrap, highlightedLines, diff, maxLines, className }) {
    const s = useAureaStrings();
    const id = React.useId();
    const [copiado, setCopiado] = React.useState(false);
    const [aberto, setAberto] = React.useState(false);
    const codigo = React.useRef(null);
    useAlturaComMola(codigo, aberto);
    if (tabs && tabs.length > 0)
        return _jsx(CodigoEmAbas, { tabs: tabs, language: language, copyable: copyable, highlight: highlight, wrap: wrap, className: className });
    if (preview !== undefined && previewLayout === "stacked")
        return _jsx(CaixaEmpilhada, { preview: preview, className: className, linhas: (children ?? "").split("\n").length, codigo: _jsx(CodeBlock, { language: language, copyable: copyable, lineNumbers: lineNumbers, highlight: highlight, wrap: wrap, highlightedLines: highlightedLines, diff: diff, children: children }) });
    if (preview !== undefined)
        return _jsx(CaixaDeExemplo, { preview: preview, className: className, codigo: _jsx(CodeBlock, { language: language, copyable: copyable, lineNumbers: lineNumbers, highlight: highlight, wrap: wrap, highlightedLines: highlightedLines, diff: diff, maxLines: maxLines, children: children }) });
    children ??= "";
    const added = new Set(diff?.added ?? []), removed = new Set(diff?.removed ?? []), destacadas = new Set(highlightedLines ?? []);
    const temDiff = added.size + removed.size > 0;
    const marcadas = temDiff || destacadas.size > 0;
    const linhas = lineNumbers || highlight || marcadas ? linhasDoCodigo(children, language, highlight) : null;
    const colorido = linhas != null && highlight != null && linhas.some(l => l.some(p => p.className));
    const dobra = maxLines != null && maxLines > 0 && linhasDoCodigo(children, language).length > maxLines;
    const estilo = lineNumbers && linhas || dobra ? { ...(lineNumbers && linhas ? { "--code-line-digits": String(linhas.length).length } : {}), ...(dobra ? { "--code-max-lines": maxLines } : {}) } : undefined;
    const estado = (n) => added.has(n) ? "added" : removed.has(n) ? "removed" : destacadas.has(n) ? "highlighted" : undefined;
    const pre = _jsx("pre", { ref: dobra ? codigo : undefined, id: dobra ? `${id}-code` : undefined, className: cx("code-block", lineNumbers && "code-block-numbered", colorido && "code-block-highlighted", marcadas && "code-block-marked", temDiff && "code-block-diff", wrap === true && "code-block-wrapped", wrap === false && filename != null && "code-block-nowrap", dobra && (aberto ? "code-block-expanded" : "code-block-collapsed"), !copyable && filename == null && !dobra && className), style: estilo, "data-language": language, tabIndex: 0, children: _jsx("code", { children: linhas
                ? _jsxs(_Fragment, { children: [linhas.map((l, i) => {
                            const st = estado(i + 1);
                            return _jsxs(React.Fragment, { children: [_jsx("span", { className: "code-line", "data-line": st, "data-label": st === "added" ? s.codeBlockLineAdded : st === "removed" ? s.codeBlockLineRemoved : undefined, children: l.map((p, j) => p.className ? _jsx("span", { className: p.className, children: p.text }, j) : p.text) }), i < linhas.length - 1 ? "\n" : null] }, i);
                        }), children.endsWith("\n") ? "\n" : null] })
                : children }) });
    const botaoDobra = dobra ? _jsxs("button", { type: "button", className: "btn btn-tertiary btn-sm code-block-toggle", "aria-expanded": aberto, "aria-controls": `${id}-code`, onClick: () => setAberto(!aberto), children: [_jsx(TextoQueTroca, { children: aberto ? s.codeBlockCollapse : s.codeBlockExpand }), _jsx(Icon, { name: "caret-down", size: "sm", className: "code-block-toggle-caret" })] }) : null;
    if (!copyable && filename == null)
        return dobra ? _jsxs("div", { className: cx("code-block-fold", className), children: [pre, botaoDobra] }) : pre;
    if (!copyable)
        return _jsxs("div", { className: cx("code-block-wrap", "code-block-file", dobra && "code-block-fold", className), children: [_jsx("div", { className: "code-block-head", children: _jsx("span", { className: "code-block-title", children: filename }) }), pre, botaoDobra] });
    const onCopy = (e) => {
        e.stopPropagation();
        const vanilla = window.Aurea;
        if (vanilla?.copy) {
            vanilla.copy(e.currentTarget);
            return;
        }
        const copia = navigator.clipboard?.writeText(children);
        if (typeof copia?.then !== "function")
            return;
        void copia.then(() => { setCopiado(true); setTimeout(() => setCopiado(false), 2000); }, () => { });
    };
    if (filename != null)
        return _jsxs("div", { className: cx("code-block-wrap", "code-block-file", dobra && "code-block-fold", className), "data-aurea-copy-scope": true, children: [_jsx("span", { className: "sr-only", role: "status", "aria-live": "polite", children: copiado ? s.copied : "" }), _jsxs("div", { className: "code-block-head", children: [_jsx("span", { className: "code-block-title", children: filename }), _jsxs("button", { type: "button", className: cx("btn btn-secondary copy-code-text", copiado && "is-done"), "data-aurea-copy": true, "data-aurea-copy-done": s.copied, onClick: onCopy, children: [_jsx(Icon, { name: "copy", size: "sm", className: "c-copy" }), _jsx(Icon, { name: "check", size: "sm", className: "c-done" }), _jsx("span", { className: "c-copy", children: s.copy }), _jsx("span", { className: "c-done", children: s.copied })] })] }), pre, botaoDobra] });
    return _jsxs("div", { className: cx("code-block-wrap", dobra && "code-block-fold", className), "data-aurea-copy-scope": true, children: [_jsx("span", { className: "sr-only", role: "status", "aria-live": "polite", children: copiado ? s.copied : "" }), _jsxs("button", { type: "button", className: cx("btn btn-icon btn-ghost copy-code", copiado && "is-done"), "data-aurea-copy": true, "data-aurea-copy-done": s.copied, "aria-label": s.copyCode, onClick: onCopy, children: [_jsx(Icon, { name: "copy", size: "sm", className: "c-copy" }), _jsx(Icon, { name: "check", size: "sm", className: "c-done" })] }), pre, botaoDobra] });
}
