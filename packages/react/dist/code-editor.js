"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import React from "react";
import { EditorView } from "@codemirror/view";
import { EditorState, Compartment } from "@codemirror/state";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";
import { basicSetup } from "codemirror";
import { cx, useAureaStrings } from "./internal.js";
import { juntarToque } from "./pure.js";
export const aureaEditorTheme = /*@__PURE__*/ EditorView.theme({
    "&": { backgroundColor: "var(--surface-inset)", color: "var(--foreground)", border: "var(--border-width) solid transparent", borderRadius: "var(--radius-lg)", fontSize: "var(--text-xs)" },
    "&.cm-focused": { outline: "var(--focus-width) solid var(--focus-strong)", outlineOffset: "calc(-1 * var(--focus-width))" },
    ".cm-scroller": { fontFamily: "var(--font-code)", lineHeight: "var(--leading-relaxed)", borderRadius: "inherit" },
    ".cm-content": { caretColor: "var(--foreground)", padding: "var(--space-2) 0" },
    ".cm-line": { padding: "0 var(--space-3)" },
    ".cm-cursor, .cm-dropCursor": { borderLeftColor: "transparent", width: "calc(2 * var(--border-width))", marginLeft: "calc(-1 * var(--border-width))", backgroundColor: "var(--foreground)" },
    "&.cm-focused .cm-cursor": { borderLeftColor: "transparent", backgroundColor: "var(--foreground)" },
    ".cm-selectionBackground, ::selection": { backgroundColor: "var(--selection)" },
    "&.cm-focused .cm-selectionBackground": { backgroundColor: "var(--selection)" },
    ".cm-selectionMatch": { backgroundColor: "var(--selection)" },
    ".cm-activeLine": { backgroundColor: "color-mix(in srgb,var(--foreground) 5%,transparent)" },
    ".cm-gutters": { backgroundColor: "var(--surface-inset)", color: "var(--muted-foreground)", border: "none", borderRight: "var(--border-width) solid transparent" },
    ".cm-gutterElement": { padding: "0 var(--space-2)" },
    ".cm-activeLineGutter": { backgroundColor: "color-mix(in srgb,var(--foreground) 5%,transparent)", color: "var(--foreground)" },
    ".cm-matchingBracket, &.cm-focused .cm-matchingBracket": { backgroundColor: "color-mix(in srgb,var(--foreground) 16%,transparent)", color: "var(--foreground)", outline: "none" },
    ".cm-nonmatchingBracket": { color: "var(--danger-400)" },
    ".cm-searchMatch": { backgroundColor: "color-mix(in srgb,var(--warning-400) 30%,transparent)" },
    ".cm-searchMatch.cm-searchMatch-selected": { backgroundColor: "var(--selection)" },
    ".cm-panels": { backgroundColor: "var(--surface-2)", color: "var(--foreground)" },
    ".cm-panels.cm-panels-top": { borderBottom: "var(--border-width) solid transparent" },
    ".cm-panels.cm-panels-bottom": { borderTop: "var(--border-width) solid transparent" },
    ".cm-tooltip": { backgroundColor: "var(--popover)", color: "var(--popover-foreground)", border: "var(--border-width) solid transparent", borderRadius: "var(--radius-md)" },
    ".cm-tooltip-autocomplete ul li[aria-selected]": { backgroundColor: "color-mix(in srgb,var(--primary) 14%,transparent)", color: "var(--foreground)" },
    ".cm-completionLabel": { color: "var(--foreground)" },
});
export const aureaHighlightStyle = /*@__PURE__*/ HighlightStyle.define([
    { tag: [t.comment, t.lineComment, t.blockComment, t.docComment], color: "var(--muted-foreground)", fontStyle: "italic" },
    { tag: [t.keyword, t.controlKeyword, t.moduleKeyword, t.operatorKeyword, t.definitionKeyword, t.modifier, t.self, t.atom, t.bool, t.null, t.typeName, t.className, t.namespace, t.tagName], color: "var(--info-400)" },
    { tag: [t.string, t.character, t.docString, t.regexp, t.escape, t.special(t.string)], color: "var(--success-400)" },
    { tag: [t.number, t.integer, t.float, t.unit], color: "var(--warning-400)" },
    { tag: [t.propertyName, t.attributeName, t.labelName], color: "var(--foreground)" },
    { tag: t.function(t.variableName), color: "var(--foreground)", fontWeight: "600" },
    { tag: t.invalid, color: "var(--danger-400)" },
    { tag: [t.link, t.url], color: "var(--info-400)", textDecoration: "underline" },
    { tag: t.heading, fontWeight: "700" },
    { tag: t.strong, fontWeight: "700" },
    { tag: t.emphasis, fontStyle: "italic" },
    { tag: t.strikethrough, textDecoration: "line-through" },
]);
export function CodeEditor({ defaultValue = "", onValueChange, onChange, extensions, readOnly = false, "aria-label": rotulo, ariaLabel, className }) {
    const s = useAureaStrings();
    const host = React.useRef(null);
    const view = React.useRef(null);
    const dyn = React.useRef(new Compartment());
    const avisar = juntarToque(onValueChange, onChange);
    const onChangeRef = React.useRef(avisar);
    onChangeRef.current = avisar;
    const label = rotulo ?? ariaLabel ?? s.codeEditor;
    const dynExt = () => [
        EditorState.readOnly.of(readOnly),
        EditorView.editable.of(!readOnly),
        EditorView.contentAttributes.of({ "aria-label": label, tabindex: "0" }),
        ...(extensions ?? []),
    ];
    React.useEffect(() => {
        const v = new EditorView({ parent: host.current, state: EditorState.create({ doc: defaultValue, extensions: [
                    basicSetup,
                    aureaEditorTheme,
                    syntaxHighlighting(aureaHighlightStyle),
                    EditorView.updateListener.of(u => { if (u.docChanged)
                        onChangeRef.current?.(u.state.doc.toString()); }),
                    dyn.current.of(dynExt()),
                ] }) });
        view.current = v;
        return () => { v.destroy(); view.current = null; };
    }, []);
    React.useEffect(() => { view.current?.dispatch({ effects: dyn.current.reconfigure(dynExt()) }); }, [readOnly, label, extensions]);
    return _jsx("div", { ref: host, className: cx("code-editor", className) });
}
