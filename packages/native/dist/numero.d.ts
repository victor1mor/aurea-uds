import * as React from "react";
import { type StyleProp, type ViewStyle } from "react-native";
import { type AureaIcon } from "./icon.js";
import { type AureaFieldSize } from "./inputs.js";
export type AureaNumberFieldSize = AureaFieldSize | "display";
export type AureaSeparators = {
    decimal: string;
    group: string;
};
/** @deprecated Old name of `AureaSeparators`, with the thousands separator in `grupo`. It still works. */
export type AureaSeparadores = {
    decimal: string;
    grupo: string;
};
/** The decimal and the thousands separator of a locale. */
export declare function localeSeparators(locale?: string): AureaSeparators;
/** @deprecated Old name of `localeSeparators`. It still works; it is the same function. */
export declare function separadoresDoLocale(locale?: string): AureaSeparadores;
/** Formats a number for display in a locale, with Intl options. Use it for what the user reads, not for the stored value. */
export declare function formatNumber(n: number, locale?: string, format?: Intl.NumberFormatOptions): string;
/** @deprecated Old name of `formatNumber`. It still works; it is the same function. */
export declare const formatarNumero: typeof formatNumber;
/** Reads the number the user typed in a locale. It returns null when there is no number, so an empty field is not zero. */
export declare function parseNumber(texto: string, locale?: string): number | null;
/** @deprecated Old name of `parseNumber`. It still works; it is the same function. */
export declare const lerNumero: typeof parseNumber;
export interface NumberFieldProps {
    /** Controlled or uncontrolled. `null` means empty, which is not the same as zero. */
    value?: number | null;
    /** Controlled or uncontrolled. `null` means empty, which is not the same as zero. */
    defaultValue?: number;
    /** Fires with the parsed number, or null when the field is cleared. When the buttons, the arrow keys, the wheel or the drag change the number, its digits roll toward the side the number moved; typing never rolls, and the screen reader hears the field, which does not change. With reduced motion, nothing rolls. Holding a button repeats after 400 ms, faster at each step (from 150 ms down to 40 ms). A press that would pass a limit (the button at the limit, an arrow key, or a hold that reaches it) nudges the number a little toward the press, and it springs back; presses in a row nudge a little further. On native the button at the limit stays disabled, so the nudge comes from a hold. */
    onValueChange?: (v: number | null) => void;
    /** Bounds. The engine clamps and disables the control that would cross them. */
    min?: number;
    /** Bounds. The engine clamps and disables the control that would cross them. */
    max?: number;
    /** How much each press moves the value. */
    step?: number;
    /** Currency, percent or unit, formatted by the platform's Intl — {style: "currency", currency: "BRL"} replaces the money-formatting library a consumer would otherwise install for this alone. The engine formats when focus LEAVES the field, which is what accessibility guidance recommends and the opposite of a live mask. */
    format?: Intl.NumberFormatOptions;
    /** Which locale formats the number. Pass it when the value's locale is a property of the data (a price in BRL) rather than of the reader. */
    locale?: string;
    /** Standard form states, forwarded to the input and to both buttons. required is web only. */
    disabled?: boolean;
    /** Standard form states, forwarded to the input and to both buttons. required is web only. */
    readOnly?: boolean;
    /** The field's step: the height and the letter of the field and of both buttons. The same name as on native; inside a Field with size, it arrives on its own. */
    size?: AureaNumberFieldSize;
    fullWidth?: boolean;
    /** Accessible name of the field. Use with `Field` when there is a visible label. */
    label?: string;
    placeholder?: string;
    keyboardType?: "numeric" | "decimal-pad" | "number-pad" | "numbers-and-punctuation";
    /** Opt-in drag handle: pulling it changes the value, which beats forty clicks on + over a wide range. Purely additive — the two buttons, the arrow keys and Home/End are untouched, and the handle itself is aria-hidden because dragging is a pointer gesture with no keyboard equivalent to promise. The axis is a class, not a data attribute: the engine does not publish direction. On native the handle sits before the − button and is dragged by finger; readOnly hides it. */
    scrubbable?: boolean;
    /** Opt-in drag handle: pulling it changes the value, which beats forty clicks on + over a wide range. Purely additive — the two buttons, the arrow keys and Home/End are untouched, and the handle itself is aria-hidden because dragging is a pointer gesture with no keyboard equivalent to promise. The axis is a class, not a data attribute: the engine does not publish direction. On native the handle sits before the − button and is dragged by finger; readOnly hides it. */
    scrubDirection?: "horizontal" | "vertical";
    icons?: {
        increment: AureaIcon;
        decrement: AureaIcon;
    } | false;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
/** Numeric field with decrease and increase controls, for a quantity you nudge. */
export declare function NumberField({ value, defaultValue, onValueChange, min, max, step, format, locale, disabled, readOnly, size, fullWidth, label, placeholder, keyboardType, icons, scrubbable, scrubDirection, style, testID, }: NumberFieldProps): React.JSX.Element;
