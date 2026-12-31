import React from "react";
export interface CodeBlockTab {
    label: string;
    code: string;
    language?: string;
}
export interface CodeToken {
    text: string;
    className?: string;
}
export type CodeLine = CodeToken[];
export type CodeHighlighter = (code: string, language: string) => CodeLine[] | null;
export interface CodeBlockDiff {
    added?: number[];
    removed?: number[];
}
/** Read-only code display, with line numbers and syntax colors when you pass the highlighter. */
export declare function CodeBlock({ children, language, copyable, preview, previewLayout, lineNumbers, highlight, tabs, filename, wrap, highlightedLines, diff, maxLines, className }: {
    /** The code, as a string and not as nodes: it goes verbatim inside <code>, so whitespace and line breaks are yours to control. */
    children?: string;
    /** Written to data-language, which labels the block, and handed to `highlight`, which picks the grammar by it: tsx, ts, jsx, js, css, html, json and bash. */
    language?: string;
    /** Draws the copy button. The copying itself lives in the core's aurea.js, so React and plain HTML share one implementation instead of two that drift. */
    copyable?: boolean;
    /** Long lines wrap instead of scrolling sideways. With lineNumbers, the rest of a wrapped line starts under the code, not under the number. Left out, a block with filename wraps and any other block scrolls; wrap={false} makes a block with filename scroll. */
    wrap?: boolean;
    /** The lines to call out, counting from 1: each one becomes a band across the block, a light fill in the brand color (8% in light, 12% in dark) with a 2px bar at the start, and its number in the text color. */
    highlightedLines?: number[];
    /** The lines that were added and removed, counting from 1: a light green fill with + and a light red fill with −, in a 12px channel before the code. The sign is drawing: it is not in the copied text, and screen readers hear Added line and Removed line (codeBlockLineAdded and codeBlockLineRemoved in AureaStrings). */
    diff?: CodeBlockDiff;
    /** Past this many lines the code starts collapsed at that height, fading out, with Expand code at the bottom (Collapse code once open) — the button and fade of the stacked example box. The button says its state with aria-expanded and points at the code with aria-controls. Shorter code shows in full, without the button. */
    maxLines?: number;
    /** A head on the block, 52 tall: the file name (code font, 12, muted) on the left and, with copyable, Copy written out — the secondary button of 36, the icon before the word; once copied, both turn to the check and Copied. The block becomes a card (radius 22, the card fill), the code at 14 in the text color, and a long line wraps instead of scrolling. */
    filename?: React.ReactNode;
    /** The live example of the code. With it, the block becomes the example box of Aurea's site: the Preview | Code tabs (a segmented control across the width; arrows, Home and End move between them), the preview on the recessed surface and the code without a frame. */
    preview?: React.ReactNode;
    /** With preview: tabs is the Preview | Code tabs. stacked puts the example on top (350 tall, on the page background) and the code under it; past five lines the code starts collapsed at 150, fading out, with Expand code (Collapse code once open) at the bottom. */
    previewLayout?: "tabs" | "stacked";
    /** Shows the number of each line on the left, in a 16px column 24px from the code. The column grows with the digits of the last line, so it does not jump at line 100. The number is drawing: it is not in the copied text and not read by screen readers. */
    lineNumbers?: boolean;
    /** Colors the code. Pass `highlightCode` from `@aurea-uds/react/code-highlight`; its grammars are optional peers (@lezer/javascript, @lezer/css, @lezer/html, @lezer/json, @codemirror/legacy-modes). A language it does not know comes back plain. The colors are the same as the CodeEditor's, mixed 20% with the text so each one reads at 4.5:1 or more on the block. */
    highlight?: CodeHighlighter;
    /** The alternatives of the same step, in tabs — the install command in npm, pnpm, yarn and bun: the row on top, inside the box, and one code per tab. With tabs, children is not read. */
    tabs?: CodeBlockTab[];
    /** Lands on the outer element either way — on the <pre> when plain, on the wrapper when copyable. */
    className?: string;
}): React.JSX.Element;
