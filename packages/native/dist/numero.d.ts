import * as React from "react";
import { type StyleProp, type ViewStyle } from "react-native";
import type { AureaIcon } from "./icon.js";
import { type AureaFieldSize } from "./inputs.js";
export type AureaNumberFieldSize = AureaFieldSize | "display";
export type AureaSeparadores = {
    decimal: string;
    grupo: string;
};
export declare function separadoresDoLocale(locale?: string): AureaSeparadores;
export declare function formatarNumero(n: number, locale?: string, format?: Intl.NumberFormatOptions): string;
export declare function lerNumero(texto: string, locale?: string): number | null;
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
    /** Standard form states, forwarded to the input and to both buttons. */
    disabled?: boolean;
    /** Standard form states, forwarded to the input and to both buttons. */
    readOnly?: boolean;
    /** The field's step: the height and the letter of the field and of both buttons. The same name as on native; inside a Field with size, it arrives on its own. */
    size?: AureaNumberFieldSize;
    fullWidth?: boolean;
    /** Accessible name of the field. Use with `Field` when there is a visible label. */
    label?: string;
    placeholder?: string;
    keyboardType?: "numeric" | "decimal-pad" | "number-pad" | "numbers-and-punctuation";
    icons?: {
        increment: AureaIcon;
        decrement: AureaIcon;
    } | false;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
/** Numeric field with decrease and increase controls, for a quantity you nudge. */
export declare function NumberField({ value, defaultValue, onValueChange, min, max, step, format, locale, disabled, readOnly, size, fullWidth, label, placeholder, keyboardType, icons, style, testID, }: NumberFieldProps): React.JSX.Element;
