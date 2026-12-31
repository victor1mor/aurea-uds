import * as React from "react";
import { type StyleProp, type ViewStyle } from "react-native";
import { type AureaIcon } from "./icon.js";
export type AureaFile = {
    uri: string;
    name: string;
    size?: number;
    mimeType?: string;
};
export interface FileInputProps {
    /** The chosen files (controlled): the field shows these, and onChange gets the new list. */
    value?: AureaFile[];
    /** Called with the whole list whenever a file is added or removed. A new row opens with the firm spring. On native, a removed row closes its height before it leaves, and onChange fires at the end of that close (at once with reduced motion). */
    onValueChange?: (arquivos: AureaFile[]) => void;
    /** @deprecated use `onValueChange`. Still works, as an alias; with both, both run. */
    onChange?: (arquivos: AureaFile[]) => void;
    /** MIME types or extensions, checked on drop too — not only in the picker dialog. */
    accept?: string | string[];
    /** The most files the field holds. Extra files are cut, and when it is full the drop area hides; removing a file brings it back. */
    max?: number;
    /** Limit in bytes. Over it the file is refused with a readable message, not silently. */
    maxSize?: number;
    /** The drop area is half faded, does not open the file picker and refuses a dropped file. The file input carries the HTML disabled, so a screen reader hears it as unavailable. On native, the add button and the remove buttons turn off as well. */
    disabled?: boolean;
    addIcon?: AureaIcon | false;
    fileIcon?: AureaIcon | false;
    removeIcon?: AureaIcon;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
/** The readable form of a file size in bytes, with a unit of B, KB, MB or GB, such as "1.5 KB". */
export declare function formatSize(bytes: number): string;
/** @deprecated Old name of `formatSize`. It still works; it is the same function. */
export declare const formatarTamanho: typeof formatSize;
/** Whether a file type matches an accept value such as "image/*". Without accept, or without a type, the answer is true. */
export declare function matchesAccept(mimeType: string | undefined, accept: string | string[] | undefined): boolean;
/** @deprecated Old name of `matchesAccept`. It still works; it is the same function. */
export declare const aceitaTipo: typeof matchesAccept;
/** Upload control with progress and validation. */
export declare function FileInput({ value, onValueChange, onChange: onChangeAntigo, accept, max, maxSize, disabled, addIcon, fileIcon, removeIcon, style, testID, }: FileInputProps): React.JSX.Element;
