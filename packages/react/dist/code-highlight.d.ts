import type { CodeLine } from "./code-client.js";
/** The languages highlightCode colors. With any other one, it returns null and CodeBlock shows plain text. */
export declare const highlightLanguages: readonly string[];
export declare function highlightCode(code: string, language: string): CodeLine[] | null;
