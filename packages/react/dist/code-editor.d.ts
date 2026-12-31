import React from "react";
import { type Extension } from "@codemirror/state";
import { HighlightStyle } from "@codemirror/language";
/** The CodeMirror theme of CodeEditor, built on Aurea tokens. Add it to your own CodeMirror editor to make it look the same. */
export declare const aureaEditorTheme: Extension;
/** The CodeMirror syntax colors of CodeEditor, built on Aurea tokens. Use it with syntaxHighlighting() in your own editor. */
export declare const aureaHighlightStyle: HighlightStyle;
export interface CodeEditorProps {
    /** The starting document. Uncontrolled: it is read on mount and never again, so typing does not fight a re-render. */
    defaultValue?: string;
    /** Fires on every document change. Held through a ref, which is why replacing the handler does not tear down the editor and lose the undo history. */
    onValueChange?: (value: string) => void;
    /** @deprecated use `onValueChange`. Still works, as an alias; with both, both run. */
    onChange?: (value: string) => void;
    /** Where your language goes. No language is bundled on purpose — pass @codemirror/lang-* and the weight, and the choice, stay yours. */
    extensions?: Extension[];
    /** Reconfigured through a CodeMirror Compartment, so toggling it keeps the document, the selection and the history intact. */
    readOnly?: boolean;
    /** Accessible name of the editing area. It goes on the contenteditable itself, which is the element that takes focus. */
    "aria-label"?: string;
    /** @deprecated use `aria-label`. Still works, as an alias; with both, `aria-label` wins. */
    ariaLabel?: string;
    /** On the host element that CodeMirror mounts into. */
    className?: string;
}
/** Editable code surface. */
export declare function CodeEditor({ defaultValue, onValueChange, onChange, extensions, readOnly, "aria-label": rotulo, ariaLabel, className }: CodeEditorProps): React.JSX.Element;
