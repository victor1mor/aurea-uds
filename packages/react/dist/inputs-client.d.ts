import React, { type ButtonHTMLAttributes, type HTMLAttributes, type InputHTMLAttributes, type RefAttributes, type ReactNode } from "react";
import { type Responsive } from "./pure.js";
import { type ColorChannel, type ColorSpace } from "./color.js";
import { Radio, type ColorSwatchOption, type FieldSize, type FieldVariant } from "./markup.js";
import { type IconName, type AureaIcon } from "./system.js";
export { FileInput, matchesAccept, type FileRejection, type UploadContext, type UploadFn } from "./file-input.js";
export type FieldOrientation = "vertical" | "horizontal";
export type FieldLabelWidth = "auto" | (string & {});
export interface FieldProps extends HTMLAttributes<HTMLDivElement>, RefAttributes<HTMLDivElement> {
    /** REQUIRED. This is the accessible NAME of the control, and nothing else is. Clicking it focuses the control — Field wires htmlFor to the id it gives the child, so there is no id to keep in sync. */
    label: string;
    /** Help text beside the label. Announced as DESCRIPTION via aria-describedby — it is deliberately outside the name, so a screen reader says "E-mail" and not "E-mail we use it to sign you in". */
    hint?: ReactNode;
    /** Shown below the control when the value is rejected, and joined to hint in the description. Also sets aria-invalid on the control: a red border alone says nothing to a color-blind or blind user. When it appears or goes away, its line opens or closes its height with a spring (an error already there on load does not move); when the message changes, only the new words rise in. With reduced motion, nothing moves. A word with a number in it ("8 characters" → "12 characters") rolls digit by digit instead of rising. */
    error?: ReactNode;
    /** Help text that needs a sentence: it sits under the control and does not share the label's line. `hint` stays a short note beside the label. The same `description` the Checkbox already has. Joins aria-describedby in screen order: hint, description, error. It opens, closes and changes like error. */
    description?: ReactNode;
    /** The field's key in the Form: its value arrives in onSubmit under this name (what each control delivers is listed on Form's onSubmit), and errors under this name show here. The control receives aria-invalid plus the message id (the ColorPicker's button gets the message only); in a date or time field each segment is marked invalid and the group of segments carries the message, and in a RadioGroup or CheckboxGroup the group is marked invalid and each option also reads the message. Changing the value clears that error. It takes exactly one control as the child (see children): with several controls, none, or a piece that is not a Field control, name wraps nothing, and the message stays until you change errors. One control inside a plain layout box is wired the same way. Without name, Field behaves exactly as before — the addition is deliberately additive, because this component's semantics were paid for with an audit (AUD-0001) and are not touched to add a feature. On native it is only the key for Form errors: nothing submits a form, so no value is delivered; a RadioGroup's marks turn invalid. */
    name?: string;
    /** Label to the left of the control instead of above it — the settings-form row. It is a GRID and not a flex row on purpose: in a row the error message would become a third column beside the control, and it talks about the VALUE, so it has to fall under the control. On native: "vertical" or "horizontal" (no responsive object). */
    orientation?: Responsive<FieldOrientation>;
    /** Width of the label column when orientation is horizontal. "auto" sizes it to the label; any CSS length fixes it. Without it the column is the --field-label-width token (12rem), which on a 375px phone leaves a Combobox no room for its value. On native it takes points, a percentage string or "auto", and without it the column is 192. */
    labelWidth?: FieldLabelWidth;
    /** The red asterisk after the label (hidden from screen readers) and required on the control — which is what announces it. On native the asterisk is drawn only: React Native has no required state for the screen reader. */
    required?: boolean;
    /** Disables the control inside, as on native: it reaches the one control the Field names, also inside plain layout boxes, and your own component has to pass it on. With several controls it reaches none of them. The control's own disabled wins. */
    disabled?: boolean;
    /** The size step of the control inside, as on native: it reaches the one control the Field names (not Range). The control's own size wins. */
    size?: Responsive<FieldSize>;
}
/** Form-field wrapper: label, control, description and error. */
export declare function Field({ label, hint, description, error, children, className, id, name, orientation, labelWidth, style, required, disabled, size, ref, ...props }: FieldProps): React.JSX.Element;
/** Shows the error and collects the values. It does not decide what an error is. */
export declare function Form({ errors, onSubmit, children, className, ...props }: Omit<React.FormHTMLAttributes<HTMLFormElement>, "onSubmit"> & RefAttributes<HTMLFormElement> & {
    /** Errors you already decided, keyed by the Field's name. AUREA VALIDATES NOTHING: no schema, no rules, no resolver, no field state. Validate wherever it suits you — a schema on the client, a server action, the API's answer — and hand the result over. That is why no form library is a dependency here: marrying one would force every project using Aurea to adopt it, including those that already validate another way. Aurea never compares texts to hide a message: what shows follows this object, and changing a field clears its message until you pass a new one. A message that answered a submit does not block the next one: onSubmit is called and the message, if still on screen, stays until you change errors. One that was already there when the form appeared, or that you show as the person types or picks, from your own check, blocks the submit as usual. A check that answers late, after a debounce or a server call, counts as such an answer: repeat it in onSubmit when it must block. When messages answer a submit, focus goes to the first field on screen that has one, groups, date, time, file and prefixed fields included. Native too: each Field with that name shows its messages (one line each), the control turns invalid and the screen reader reads the message; changing the value clears it until you pass a new object. Nothing submits a form there, so focus does not move. */
    errors?: Record<string, string | string[]>;
    /** Fires with the values, keyed by each Field's name. The native submit is prevented for you. What each control inside a named Field delivers: Input, Textarea, PasswordField, SearchField, OTPField, ColorField, InputGroup (the text of its input) and ColorPicker (the color as hex) — text; NumberField, Slider and Range — always a number, touched or not (null for an empty NumberField; a two-thumb Slider gives a list of both); Select and Combobox — the chosen item's value, "" with nothing chosen; MultiCombobox — a list; Checkbox and Switch, also a native checkbox — true or false, never the value attribute; a lone Radio and RadioGroup — the chosen value, or null; CheckboxGroup — a list of the checked values, in the order they were chosen (screen order when your own component wraps the group); DateField and DatePicker — "yyyy-mm-dd" (a range: "yyyy-mm-dd/yyyy-mm-dd"); TimeField and DatePicker mode="time" — "hh:mm"; an empty date or time — "". As in HTML, a disabled control is left out, whether by its disabled prop or by a disabled fieldset around it: use readOnly, or keep the value yourself, when you still need it. FileInput delivers nothing here: read its files from onFilesChange. You may call form.requestSubmit(), with no argument, from a change handler (a filter that submits on choice): the submit waits for the change, so the new value goes. Web only: on React Native nothing submits a form — the app's button calls the app's own function. */
    onSubmit?: (values: Record<string, unknown>) => void;
}): React.JSX.Element;
export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size">, RefAttributes<HTMLInputElement> {
    /** Normalises the value AFTER focus leaves the field — a licence plate, a document number, a phone. It deliberately does not mask while you type: another design system ships its input mask with a recorded WCAG 2.1 AA failure, a well-known library dropped masked date fields because the text leaks between sections, and a live mask makes the screen reader announce what was typed while the field shows something else. Aurea supplies the moment; the format stays yours, because plates and documents are country rules. The formatted text becomes the element's own value — nothing is painted over it — and your onChange is called with it, so controlled fields work. */
    formatOnBlur?: (value: string) => string;
    /** The system's size step (sm/md/lg), NOT the HTML size attribute — that one is a width in characters and it is deliberately shadowed here, because two meanings for one prop name is worse than losing the native one. */
    size?: Responsive<FieldSize>;
    /** secondary is the neutral fill with no visible border, for a field inside a card. On native too, with the same values: secondary is the gray field without the shadow. */
    variant?: FieldVariant;
}
/** Single-line text entry control. */
export declare const Input: React.ForwardRefExoticComponent<Omit<InputProps, "ref"> & RefAttributes<HTMLInputElement>>;
export interface SearchFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "width" | "onSubmit">, RefAttributes<HTMLInputElement> {
    /** The glyph inside the field. Decorative — the accessible name comes from the label. */
    icon?: IconName;
    /** The system's size step. The glyph shrinks with it. */
    size?: Responsive<FieldSize>;
    /** The field width: "20rem" or "auto". Without it, 100% of the line as always. `size` changes height and type, never width. On native: rem, % or px, and "auto" for the size of its content in a row. */
    width?: string;
    /** Called with the text once the typing pauses for searchDelay — the place to run a search that costs something. Clearing (the X or Escape) calls it with "". onChange still runs on every key. The same name as the native SearchField. */
    onSearchChange?: (query: string) => void;
    /** How long the typing must pause before onSearchChange, in ms; 0 calls on every key. The same default as the native SearchField and Combobox. */
    searchDelay?: number;
    /** The Aurea clear button, shown while there is text. false removes it; Escape still clears. The same name as the native SearchField. When it appears, it grows in from half its size with a spring and out of a slight blur (on native, it grows in); when the field empties, it shrinks out, faster. */
    clearable?: boolean;
    /** Called on Enter with the text. With it, Enter does not submit a form around the field — the app does. The same name as the native SearchField. */
    onSubmit?: (query: string) => void;
}
/** Text field specialized for search, with clear affordance. With text in the field, an Aurea clear button (the same ghost icon button as Combobox, named "Clear search") replaces the browser's own, so it looks the same in every browser — Firefox draws none. It stays out of the Tab order: from the keyboard, Escape clears. Clearing goes through the app's `onChange`, so a controlled field empties too, and the focus returns to the field. Inside a Dialog, a Drawer or a popover, the first Escape only clears and the next one, with the field empty, closes it. Escape does not clear a read-only field. */
export declare function SearchField({ icon, className, size, width, onChange, onKeyDown, onBlur, onSearchChange, searchDelay, clearable, onSubmit, ref, ...props }: SearchFieldProps): React.JSX.Element;
/** Numeric field with decrease and increase controls, for a quantity you nudge. */
export declare function NumberField({ value, defaultValue, onValueChange, min, max, step, disabled, readOnly, required, label, id, name, format, locale, className, scrubbable, scrubDirection, size, "aria-invalid": invalido, "aria-labelledby": rotuladoPor, "aria-describedby": descritoPor }: {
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
    /** Standard form states, forwarded to the input and to both buttons. required is web only. */
    disabled?: boolean;
    /** Standard form states, forwarded to the input and to both buttons. required is web only. */
    readOnly?: boolean;
    /** Standard form states, forwarded to the input and to both buttons. required is web only. */
    required?: boolean;
    /** Accessible name of the field. Use with `Field` when there is a visible label. */
    label?: string;
    /** Id of the focusable control, which is what a <label htmlFor> has to point at. Generated when you do not pass one. Web only. */
    id?: string;
    /** Form field name. It is also what makes the engine render the hidden input carrying the RAW number, so what a form submits is 1234.5 and never the formatted text. Web only: on a phone nothing sends a form. */
    name?: string;
    /** Currency, percent or unit, formatted by the platform's Intl — {style: "currency", currency: "BRL"} replaces the money-formatting library a consumer would otherwise install for this alone. The engine formats when focus LEAVES the field, which is what accessibility guidance recommends and the opposite of a live mask. */
    format?: Intl.NumberFormatOptions;
    /** Which locale formats the number. Pass it when the value's locale is a property of the data (a price in BRL) rather than of the reader. */
    locale?: string;
    /** Merged onto the outermost element, after the Aurea skin — your class wins on a tie. Web only. */
    className?: string;
    /** Opt-in drag handle: pulling it changes the value, which beats forty clicks on + over a wide range. Purely additive — the two buttons, the arrow keys and Home/End are untouched, and the handle itself is aria-hidden because dragging is a pointer gesture with no keyboard equivalent to promise. The axis is a class, not a data attribute: the engine does not publish direction. On native the handle sits before the − button and is dragged by finger; readOnly hides it. */
    scrubbable?: boolean;
    /** Opt-in drag handle: pulling it changes the value, which beats forty clicks on + over a wide range. Purely additive — the two buttons, the arrow keys and Home/End are untouched, and the handle itself is aria-hidden because dragging is a pointer gesture with no keyboard equivalent to promise. The axis is a class, not a data attribute: the engine does not publish direction. On native the handle sits before the − button and is dragged by finger; readOnly hides it. */
    scrubDirection?: "horizontal" | "vertical";
    /** The group turns red like the other fields, and a screen reader hears "invalid". Inside a Field with error it arrives on its own. Goes to the text field in the middle. Web only. */
    "aria-invalid"?: boolean | "true" | "false";
    /** Goes to the text field in the middle. Inside a Field it arrives on its own, pointing at the Field label, so the field is named by it. Web only. */
    "aria-labelledby"?: string;
    /** Goes to the text field in the middle. Inside a Field it arrives on its own, pointing at the hint and the error message. Web only. */
    "aria-describedby"?: string;
    /** The field's step: the height and the letter of the field and of both buttons. The same name as on native; inside a Field with size, it arrives on its own. */
    size?: Responsive<FieldSize>;
}): React.JSX.Element;
export interface CheckboxGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange">, RefAttributes<HTMLDivElement> {
    /** REQUIRED. The group's name. */
    label: ReactNode;
    /** Help text under the label, read by screen readers with the group. */
    description?: ReactNode;
    /** The error at the end; each checkbox gets aria-invalid. */
    error?: ReactNode;
    /** The values of the checked boxes. Each Checkbox inside says its own value. */
    value?: readonly string[];
    /** The values of the checked boxes. Each Checkbox inside says its own value. */
    defaultValue?: readonly string[];
    /** Called with the new list. */
    onValueChange?: (value: string[]) => void;
    /** The name of every checkbox, for the form. */
    name?: string;
    /** Disables every checkbox inside. */
    disabled?: boolean;
    /** The red asterisk after the label, like Field. */
    required?: boolean;
}
/** A group of checkboxes with a label, a description and an error, that keeps the list of what is checked. The checkboxes can be wrapped in any box or in a component of the app: the group still names them, marks the checked ones and reports the change. The group's own spacing applies to its direct children only, so lay out wrapped checkboxes yourself. */
export declare function CheckboxGroup({ label, description, error, value, defaultValue, onValueChange, name, disabled, required, children, className, ref, "aria-describedby": descritoDeFora, ...props }: CheckboxGroupProps): React.JSX.Element;
export interface RadioGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange">, RefAttributes<HTMLDivElement> {
    /** REQUIRED. The group's visible name — what the screen reader announces for the group. */
    label: ReactNode;
    /** Keeps the group name in the DOM but out of sight, as the Checkbox does: the options start at the top, without the 16 that separated them from the name. */
    labelHidden?: boolean;
    /** A line under the label, joined to the group by aria-describedby. On React Native too, read as its own text. */
    description?: ReactNode;
    /** The error at the end; marks every option invalid. On React Native the screen reader hears it on each option. */
    error?: ReactNode;
    /** The chosen option's value: controlled, or where it starts. In the list, the selected option sits on a soft highlight (the text at 6%, reaching 8 above and below and 12 to the sides, with the card corner) that glides to the newly selected one with the firm spring; the old dot shrinks away. With reduced motion, it moves at once. On React Native the group keeps the choice only when you pass defaultValue or value. */
    value?: string;
    /** The chosen option's value: controlled, or where it starts. In the list, the selected option sits on a soft highlight (the text at 6%, reaching 8 above and below and 12 to the sides, with the card corner) that glides to the newly selected one with the firm spring; the old dot shrinks away. With reduced motion, it moves at once. On React Native the group keeps the choice only when you pass defaultValue or value. */
    defaultValue?: string;
    /** Called with the value of the option chosen. */
    onValueChange?: (value: string) => void;
    /** The name of every option, for a form. Web only: nothing submits a form on React Native. */
    name?: string;
    /** No option can be chosen. */
    disabled?: boolean;
    /** Paints every option invalid, as the native invalid; error already does it. */
    invalid?: boolean;
    /** vertical stacks the options with 16 before each; horizontal puts them in a row with 16 between them. */
    orientation?: "vertical" | "horizontal";
    /** The asterisk on the label, and required on the options. On React Native it is the asterisk only. */
    required?: boolean;
    /** card makes each option a whole card (the card skin: radius 22, the card padding and fill), 12 apart; the chosen card rises 4 with a large shadow and the selected-tab fill. The same name as the native RadioGroup. Still for people who ask for less motion; the focus ring goes around the whole card. The selected card lifts with the firm spring, on the web and on native. */
    variant?: "list" | "card";
    /** Where the dot sits: start (the default) or end, at the end of the row with the name at the start — the native package's value. none removes it, only with variant="card", where the card itself shows the choice; the option is still a native radio inside. Native too. */
    indicatorPlacement?: "start" | "end" | "none";
}
/** A group of radio options with a label, a description and an error, that keeps the chosen value — vertical or horizontal. RadioGroup.Item is the Radio. The options can be wrapped in any box or in a component of the app: the group still names them, marks the chosen one and reports the change. The group's own spacing, card look and sliding highlight apply to its direct children only, so lay out wrapped options yourself. */
export declare function RadioGroup({ label, labelHidden, description, error, value, defaultValue, onValueChange, name, disabled, invalid, orientation, required, variant, indicatorPlacement, children, className, ref, "aria-describedby": descritoDeFora, ...props }: RadioGroupProps): React.JSX.Element;
export declare namespace RadioGroup {
    export { ItemDoGrupoDeRadio as Item };
}
export type RadioGroupItemProps = React.ComponentProps<typeof Radio> & {
    icon?: AureaIcon;
};
declare function ItemDoGrupoDeRadio({ icon, label, ...props }: RadioGroupItemProps): React.JSX.Element;
export interface ListBoxItem {
    id: string;
    label: ReactNode;
    textValue?: string;
    description?: ReactNode;
    icon?: IconName;
    disabled?: boolean;
    destructive?: boolean;
    /** @deprecated use `destructive`. Still works, as an alias; with both, `destructive` wins. */
    danger?: boolean;
    kbd?: string;
}
export interface ListBoxSection {
    title: ReactNode;
    items: readonly ListBoxItem[];
}
export type ListBoxSelectionMode = "none" | "single" | "multiple";
export interface ListBoxProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
    /** REQUIRED. The list's name for screen readers. */
    label: string;
    /** Options ({id, label, description?, icon?, disabled?, danger?, textValue?, kbd?}) and sections ({title, items}). kbd shows the item's shortcut at the end of the row — display only; the app binds the key. */
    items: readonly (ListBoxItem | ListBoxSection)[];
    /** none turns it into a list of actions (onAction). */
    selectionMode?: ListBoxSelectionMode;
    /** The ids of the chosen options. */
    value?: readonly string[];
    /** The ids of the chosen options. */
    defaultValue?: readonly string[];
    /** Called with the new list of ids. */
    onValueChange?: (value: string[]) => void;
    /** Called when an option is activated (Enter, Space or click). */
    onAction?: (id: string) => void;
}
/** A standalone list of options with sections, descriptions and icons — choose none, one or many, or use it as a list of actions. */
export declare function ListBox({ label, items, selectionMode, value, defaultValue, onValueChange, onAction, className, ...props }: ListBoxProps): React.JSX.Element;
export type TagGroupSelectionMode = "none" | "single" | "multiple";
export type TagSize = "sm" | "md" | "lg";
export type TagVariant = "default" | "surface";
export interface TagItem {
    id: string;
    label: ReactNode;
    textValue?: string;
    icon?: IconName;
    disabled?: boolean;
}
export interface TagGroupProps {
    /** REQUIRED. The group's name. labelHidden keeps it for screen readers only. */
    label: ReactNode;
    /** Hides the label from the screen, not from screen readers. */
    labelHidden?: boolean;
    /** Help under the tags, in aria-describedby. */
    description?: ReactNode;
    /** The error under the tags, in aria-describedby. */
    error?: ReactNode;
    /** @deprecated use `error`. Still works, as an alias; with both, `error` wins. */
    errorMessage?: ReactNode;
    /** REQUIRED. {id, label, textValue?, icon?, disabled?}. */
    items: readonly TagItem[];
    /** none: a list. single/multiple: each tag toggles (aria-pressed); the selected one is in the light yellow wash. */
    selectionMode?: TagGroupSelectionMode;
    /** The selected ids, controlled or not. A selected tag shows a check that draws in from left to right while the tag's width springs, and its neighbours glide along. */
    selectedKeys?: readonly string[];
    /** The selected ids, controlled or not. A selected tag shows a check that draws in from left to right while the tag's width springs, and its neighbours glide along. */
    defaultSelectedKeys?: readonly string[];
    /** Called with the new list. */
    onSelectionChange?: (keys: string[]) => void;
    /** With it each tag gets the X, and Delete/Backspace remove the active one; the focus goes to the neighbour. The removed tag shrinks away where it was and the others glide to their new places; a new tag arrives from a blur. */
    onRemove?: (ids: string[]) => void;
    /** 20, 24, 32 high. */
    size?: TagSize;
    /** The neutral fill, or the card fill (for a tag on a gray surface). */
    variant?: TagVariant;
    /** Added to the group. */
    className?: string;
    /** The group's id. */
    id?: string;
}
/** A wrapping row of tags with a label: none, one or several can be selected, and each can be removed. */
export declare function TagGroup({ label, labelHidden, description, error, errorMessage: errorMessageAntigo, items, selectionMode, selectedKeys, defaultSelectedKeys, onSelectionChange, onRemove, size, variant, className, id }: TagGroupProps): React.JSX.Element;
export type SliderOrientation = "horizontal" | "vertical";
export interface SliderBase {
    label: ReactNode;
    labelHidden?: boolean;
    orientation?: SliderOrientation;
    disabled?: boolean;
    name?: string;
    showValue?: boolean;
    className?: string;
    id?: string;
}
export interface SliderProps<V extends number | readonly number[] = number | readonly number[]> extends SliderBase {
    /** A number, or a list of two for a range (two thumbs). With channel, the color (hex or rgb()/hsl()/hsb()). */
    value?: V;
    /** A number, or a list of two for a range (two thumbs). With channel, the color (hex or rgb()/hsl()/hsb()). */
    defaultValue?: V;
    /** Called on every step with the number (or the list). */
    onValueChange?: (value: V) => void;
    /** Called when the thumb is released — the moment to save. After a quick release (a flick, not an adjustment) the thumb carries on a little with the smooth spring to the nearest step, and this is called once, at the end, with that value. */
    onValueCommitted?: (value: V) => void;
    /** The scale. */
    min?: number;
    /** The scale. */
    max?: number;
    /** The scale. */
    step?: number;
    /** The step for Page Up/Down and Shift + arrow. Web only: a phone has no Page Up/Down or Shift + arrow keys, and the screen reader moves by step. */
    largeStep?: number;
    /** How the value is written (currency, percent…), by the platform's Intl. */
    format?: Intl.NumberFormatOptions;
    /** How the value is written (currency, percent…), by the platform's Intl. */
    locale?: string;
    /** With two values, each thumb's name, in order ("Minimum", "Maximum"). */
    thumbLabels?: readonly string[];
    /** The elastic slider: pulling past either end stretches the track like rubber, and it springs back with the release speed; the thumb swells under the finger; a value tag rises over the thumb and sways with the speed. One value, horizontal. With reduced motion, nothing stretches or sways. */
    elastic?: boolean;
    /** The color track, a variation of this Slider: hue, saturation, brightness, lightness, red, green, blue or alpha. The value becomes the COLOR (hex), so several tracks share one color; the track is painted with the channel, the thumb shows the color, alpha has the checkerboard, and the screen reader hears the channel and the color's name. On native the track is drawn with react-native-svg and has no value bubble, as on the web. */
    channel?: undefined;
}
export interface SliderColorProps extends SliderBase {
    channel: ColorChannel;
    colorSpace?: ColorSpace;
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    onValueCommitted?: (value: string) => void;
}
/** Drawn slider: label and value on top, a 20 track with the fill, a capsule thumb. One value or a range of two, horizontal or vertical, number formatted by Intl. */
export declare function Slider<V extends number | readonly number[]>(props: SliderBase & (SliderProps<V> | SliderColorProps)): React.JSX.Element;
export interface ColorAreaProps {
    /** The color, in hex or rgb()/hsl()/hsb(), controlled. */
    value?: string;
    /** The starting color when you do not control it. */
    defaultValue?: string;
    /** Called on every step with #rrggbb. */
    onValueChange?: (value: string) => void;
    /** Called when the pointer is released and on every key — the moment to save. */
    onValueCommitted?: (value: string) => void;
    /** The color space of the area. Without it, the one the channels ask for. */
    colorSpace?: ColorSpace;
    /** The channel across. */
    xChannel?: Exclude<ColorChannel, "alpha">;
    /** The channel up. */
    yChannel?: Exclude<ColorChannel, "alpha">;
    /** A grid of dots over the area — it helps to see the position. */
    showDots?: boolean;
    /** The area does not move. */
    disabled?: boolean;
    /** Sends the color with a form, as #rrggbb. */
    name?: string;
    /** Id of the group. */
    id?: string;
    /** Merged onto the area, after the Aurea skin. */
    className?: string;
    /** What the color is for ("Background"). The inputs are named "Background, Color picker"; without it, "Color picker". */
    "aria-label"?: string;
    /** Names the group and the inputs by another element's id. */
    "aria-labelledby"?: string;
    /** Goes to the inputs. */
    "aria-describedby"?: string;
}
/** The square where you pick two channels of a color for the third one fixed — saturation and brightness by default, or any pair of HSB, HSL or RGB — by pointer, touch or keyboard. The screen reader hears the channels and the color's name. */
export declare function ColorArea({ value, defaultValue, onValueChange, onValueCommitted, colorSpace, xChannel, yChannel, ...resto }: ColorAreaProps): React.JSX.Element;
export interface ColorFieldProps {
    /** The color, in hex or rgb()/hsl()/hsb(); "" is the empty field. Controlled. */
    value?: string;
    /** The starting color when you do not control it. Without it, the field starts empty. */
    defaultValue?: string;
    /** Called when the code is applied (Enter or leaving the field) and on every key in a channel, with the hex — or "" when it is cleared. */
    onValueChange?: (value: string) => void;
    /** Called with onValueChange — the moment to save. */
    onValueCommitted?: (value: string) => void;
    /** One channel, as a number, in place of the code: hue, saturation, brightness, lightness, red, green, blue or alpha. */
    channel?: ColorChannel;
    /** With channel: the space of hue and saturation, hsb or hsl. "rgb" has no hue or saturation, so those channels fall back to hsb; red, green and blue are in rgb whatever this says. Without channel it does nothing: the code field reads hex, rgb(), hsl() and hsb(). */
    colorSpace?: ColorSpace;
    /** The swatch in front. */
    swatch?: boolean;
    /** The field height, the same scale as Input. */
    size?: Responsive<FieldSize>;
    /** secondary is the neutral background, for a field inside a card — the same as Input. */
    variant?: FieldVariant;
    /** The field width — "20rem" or "auto". Without it, the whole line, like the other fields. */
    width?: string;
    /** The field does not take input. */
    disabled?: boolean;
    /** Shown and focusable, not editable. */
    readOnly?: boolean;
    /** Inside a Field, Field's required does it. */
    required?: boolean;
    /** Sends the color with a form, as hex. */
    name?: string;
    /** Shown while the field is empty. */
    placeholder?: string;
    /** Id of the input — what a label points at. Inside a Field, the Field gives it one. */
    id?: string;
    /** Merged onto the group, after the Aurea skin. */
    className?: string;
    /** Names the field when there is no visible label. */
    "aria-label"?: string;
    /** Names the field by another element's id. */
    "aria-labelledby"?: string;
    /** Goes to the input. Inside a Field, the description and the error are added. */
    "aria-describedby"?: string;
    /** Marks the value as rejected. Inside a Field, the error does it. */
    "aria-invalid"?: boolean | "true" | "false";
}
/** A field for a color: the swatch in front and the code — hex, rgb(), hsl() or hsb() — applied on Enter or when it loses focus; or one channel as a number. Inside a Field, the label, description and error are the Field's. */
export declare function ColorField({ value, defaultValue, onValueChange, onValueCommitted, channel, colorSpace, swatch, size, variant, width, disabled, readOnly, required, name, placeholder, id, className, ...aria }: ColorFieldProps): React.JSX.Element;
export interface ColorPickerProps {
    /** REQUIRED. The name next to the swatch on the trigger ("Brand color"). Names the trigger and the window. The panel grows out of the swatch, revealed from the trigger with the smooth spring; a click on the hue track carries its thumb there with the firm spring. */
    label: string;
    /** The color in hex (#rrggbb or #rgb), controlled. */
    value?: string;
    /** The starting color when you do not control it. */
    defaultValue?: string;
    /** Called on every step with #rrggbb. */
    onValueChange?: (value: string) => void;
    /** Called on release, on every key, when a swatch is chosen and when the hex is confirmed — the moment to save. */
    onValueCommitted?: (value: string) => void;
    /** Ready colors, under the hue track; with variant="swatches", in place of the area. Without a label, each is named by the color's name in the app's language. */
    swatches?: readonly (string | ColorSwatchOption)[];
    /** "swatches": the closed palette (the "C") — only the swatches and the hex field. */
    variant?: "full" | "swatches";
    /** The content of the window, built by you ("with fields", "with sliders"): the color pieces without a value of their own — ColorArea, Slider with channel, ColorField — share the picker's color. */
    children?: ReactNode;
    /** The trigger does not open. */
    disabled?: boolean;
    /** Sends the color with a form, as #rrggbb. */
    name?: string;
    /** Id of the trigger. */
    id?: string;
    /** Merged onto the trigger, after the Aurea skin. */
    className?: string;
}
/** A swatch with a name that opens a window to pick a color: the area, the hue track and the hex field — or, as the swatches variation, a closed palette with the hex field. */
export declare function ColorPicker({ label, value, defaultValue, onValueChange, onValueCommitted, swatches, variant, children, disabled, name, id, className, ...resto }: ColorPickerProps): React.JSX.Element;
/** One box per character, for a verification code the user types or pastes. */
export declare function OTPField({ length, value, defaultValue, onValueChange, mask, disabled, required, label, id, className, groupSize, variant, "aria-invalid": invalido, "aria-labelledby": rotuladoPor, "aria-describedby": descritoPor }: {
    /** REQUIRED. How many characters the code has. Without it the field cannot know when it is complete. */
    length: number;
    /** Controlled or uncontrolled. The whole code as one string, not one value per box. */
    value?: string;
    /** Controlled or uncontrolled. The whole code as one string, not one value per box. */
    defaultValue?: string;
    /** Fires on every character, including when a full code is pasted at once. The typed character rises into its box; a pasted code rises in a wave, left to right. With mask, nothing rises. With reduced motion, nothing moves. When focus moves from one box to another, the focus ring glides from the old box to the new one with a spring. */
    onValueChange?: (v: string) => void;
    /** Hides the characters, the way a password does. */
    mask?: boolean;
    /** Standard form states, forwarded to every box. required is web only: on a phone nothing sends a form. */
    disabled?: boolean;
    /** Standard form states, forwarded to every box. required is web only: on a phone nothing sends a form. */
    required?: boolean;
    /** Accessible name of the group — what the code is for. */
    label?: string;
    /** Id of the focusable control, which is what a <label htmlFor> has to point at. Generated when you do not pass one. Web only. */
    id?: string;
    /** Merged onto the outermost element, after the Aurea skin — your class wins on a tie. Web only. */
    className?: string;
    /** The dash between groups: one every groupSize boxes (3 for a 6-digit code). Drawing only — the screen reader goes box by box. */
    groupSize?: number;
    /** secondary gives the boxes the neutral background of the secondary Input, for a field inside a card. */
    variant?: "primary" | "secondary";
    /** Every box turns red like the other fields, and a screen reader hears "invalid" on each one. Inside a Field with error it arrives on its own. Web only. When the error appears, the row shakes once (not with reduced motion). */
    "aria-invalid"?: boolean | "true" | "false";
    /** Every box adds the label it points to before its own name ("Verification code Digit 1"). Inside a Field it arrives on its own, pointing at the Field label. Web only. */
    "aria-labelledby"?: string;
    /** Goes to every box. Inside a Field it arrives on its own, pointing at the hint and the error message. Web only. */
    "aria-describedby"?: string;
}): React.JSX.Element;
export type SegmentedControlSelectedStyle = "current" | "neutral" | "contrast" | "brand" | "ring" | "dot" | "emphasis";
export type SegmentedControlJustify = "start" | "center" | "end";
/** Choose one option from a compact inline set. */
export declare function SegmentedControl({ items, value, onValueChange, onChange, label, fullWidth, size, selectedStyle, wrap, orientation, justify, disabled, className }: {
    /** The options. Two to five: past that it is a Select, not a segmented control. With href on EVERY item, the control is a <nav> of links — the current one gets aria-current="page" — instead of a choice: going to another page is navigation, and a screen reader hears "link", not "option". It is the Web | Native switch of this site. */
    items: Array<{
        value: string;
        label: ReactNode;
        href?: string;
        icon?: IconName;
        badge?: string;
        selectedBadge?: string;
        rollingBadge?: boolean;
        disabled?: boolean;
    }>;
    /** The selected value. Controlled by design — one of many always has an owner. */
    value: string;
    /** Fires with the new value. Not needed when the items are links (href). */
    onValueChange?: (v: string) => void;
    /** @deprecated use `onValueChange`. Still works, as an alias; with both, both run. */
    onChange?: (v: string) => void;
    /** Accessible name of the set. */
    label?: string;
    /** Fills the row: each segment grows from its own label and never shrinks below it, so no label wraps. When the options do not fit, the control runs past its container, as without the prop; wrap breaks it onto more lines. The same prop on native. */
    fullWidth?: boolean;
    /** sm (34) is the low capsule of a documentation switch: 24 tabs, 14 text. md (40) is the default. lg (44) and xl (48) are the tall capsules — the Web | Native switch and the area switch of this site. 2xl: 48 segments (--space-12), 20 icons, 16 letters. Native too. */
    size?: "sm" | "md" | "lg" | "xl" | "2xl";
    /** The color of the selected segment: current — the raised capsule with the yellow line, the default (on React Native, the yellow capsule) — neutral (the raised capsule, no line), contrast (graphite), brand (yellow), ring (the neutral capsule with a yellow ring) or dot (the neutral capsule with a yellow dot before the label; the dot's place is kept in every segment so the width does not jump) or emphasis (the raised capsule with the emphasis letter — yellow in the dark theme, the text color in the light one — and no line). Written as data-segment-style; the same attribute on a container, or on <html>, sets it for every segmented control inside. Web and React Native. */
    selectedStyle?: SegmentedControlSelectedStyle;
    /** The track breaks onto more lines when the options do not fit, and takes the card radius (22). Native too. */
    wrap?: boolean;
    /** vertical stands the control up: the control as wide as its widest segment and every segment that width, the track with the card radius (22). With fullWidth it takes the width of its container. Native too. */
    orientation?: "horizontal" | "vertical";
    /** Where the control sits when it fits on the line. With fullWidth it fills the line and justify has no effect. The same prop as the native package. */
    justify?: SegmentedControlJustify;
    /** Every segment unavailable: dimmed, nothing can be chosen, and the screen reader hears them as unavailable. A single segment uses items[].disabled. The same prop as the native package. */
    disabled?: boolean;
    /** Web only. Added to the track (the radio group, or the <nav> when every item has href). */
    className?: string;
}): React.JSX.Element;
export interface ComboboxOption {
    value: string;
    label: string;
    description?: string;
    disabled?: boolean;
}
export interface ComboboxOptGroup {
    label: string;
    items: ComboboxOption[];
}
/** Text field with an autocomplete listbox. */
export declare function Combobox({ items, value, defaultValue, onValueChange, name, required, placeholder, label, empty, disabled, size, id, className, "aria-describedby": descrito, "aria-invalid": invalido, "aria-label": rotulo, "aria-labelledby": rotuladoPor, onSearchChange, searchDelay, loading, onEndReached, searchPlaceholder, clearable }: {
    /** The options, as data: {value, label, description?, disabled?} (description is a second, quieter line under the label, read as the option's description; disabled shows an option that cannot be picked) — or groups of them, {label, items}. Grouping is the engine's own shape: the same `items` prop takes either, and the kind is read from the first element. Do not mix flat with grouped. On native, the sheet follows the filtered list's height with the smooth spring instead of jumping. */
    items: ComboboxOption[] | ComboboxOptGroup[];
    /** What the list shows when nothing matches. A fixed string cannot say 'no fruit by that name', and the engine always allowed the content to be written. */
    empty?: ReactNode;
    /** The selected option, or null. It is recognised by its value: an equal option built again (a reloaded list, a server answer, saved data, an object written inline) counts as the same one, and the field shows the label you pass here. Give each option its own value. */
    value?: ComboboxOption | null;
    /** The option chosen at the start, without state in the app (uncontrolled). Use value + onValueChange to control it instead. On native, the field keeps the choice only with defaultValue or value. */
    defaultValue?: ComboboxOption | null;
    /** Fires with the chosen option. */
    onValueChange?: (v: ComboboxOption | null) => void;
    /** What the person typed, after searchDelay, with the native name. With it, Aurea does not filter: items is the list the app already searched (a remote catalogue), and Aurea draws what comes back. */
    onSearchChange?: (query: string) => void;
    /** The wait in ms before onSearchChange is called, as on native. 0 calls it on every letter. */
    searchDelay?: number;
    /** The app's search has not come back yet: the list shows the wait in place of the empty message, or above the list while the previous results are still on screen. */
    loading?: boolean;
    /** The list was scrolled near its end — where a remote catalogue brings the next page. A list that does not fill its height has reached the end too, and it does not fire while loading. */
    onEndReached?: () => void;
    /** The hint in the empty field while the list is open (the field becomes the search); closed, placeholder applies. */
    searchPlaceholder?: string;
    /** The clear button (x) when something is chosen. false takes it away. */
    clearable?: boolean;
    /** Identifies the field when a form is submitted: the chosen option goes out as its value, under this name. Web only: on a phone nothing sends a form. */
    name?: string;
    /** The form cannot be submitted empty, and the field is announced as required. Inside a Field with required, it arrives on its own. Web only: on a phone nothing sends a form. */
    required?: boolean;
    /** Shown while nothing is selected. */
    placeholder?: string;
    /** Accessible name of the field. On native, a string label is written above the field and names the trigger; inside a Field, the Field's label wins. */
    label?: ReactNode;
    /** Turns off the field and both buttons at once. */
    disabled?: boolean;
    /** The system's size step, not the HTML character count — it paints the inner input with the same .input-sm/.input-lg skin as the rest of the field family. Responsive: it resolves in the CSS layer, so it costs no observer. */
    size?: Responsive<FieldSize>;
    /** Id of the INPUT, not of the container — it is what a <label htmlFor> has to point at. Without it one is generated. Web only. */
    id?: string;
    /** Merged onto the field wrapper, not onto the input. Web only. */
    className?: string;
    /** Goes to the input, which is the focusable node. It is spelled out because this component unpacks a fixed list of props and silently drops anything else — that is what kept Field from reaching the input (AUD-0001). Web only: on native, Field does it. */
    "aria-describedby"?: string;
    /** Same route and same reason as aria-describedby: the input carries it, the wrapper would not announce it. Web only. */
    "aria-invalid"?: boolean | "true" | "false";
    /** Accessible name when there is no visible label — a filter in a grid without labels. With `label`, prefer `label`. Web only. */
    "aria-label"?: string;
    /** Id of a name already written on screen. It wins over label and aria-label, and the field keeps that name while the list is open. Inside a Field it arrives on its own. Web only. */
    "aria-labelledby"?: string;
}): React.JSX.Element;
/** Combobox that accepts multiple selected values. */
export declare function MultiCombobox({ items, value, defaultValue, onValueChange, name, required, onInputChange, loading, placeholder, label, empty, disabled, id, className, "aria-describedby": descrito, "aria-invalid": invalido, "aria-label": rotulo, "aria-labelledby": rotuladoPor }: {
    /** Flat options or groups with headings. */
    items: ComboboxOption[] | ComboboxOptGroup[];
    /** What the list shows when nothing matches. `loading` still wins over it, so the list never flashes 'No results' while a query is in flight. */
    empty?: ReactNode;
    /** The selected options, as chips inside the field. They are recognised by their value: an equal option built again (a reloaded list, a server answer, saved data) shows as selected, picking it again removes it, and it is not added a second time. Give each option its own value. Pressing the text of a chip opens the list. */
    value?: ComboboxOption[];
    /** The options chosen at the start, without state in the app (uncontrolled). Use value + onValueChange to control it instead. */
    defaultValue?: ComboboxOption[];
    /** Fires with the new selection. Escape with the list closed does not clear it: the key passes on, so it can close the dialog around the field. */
    onValueChange?: (v: ComboboxOption[]) => void;
    /** Identifies the field when a form is submitted: each chosen option goes out as its own value, under this name. */
    name?: string;
    /** The form cannot be submitted with no option chosen, and the field is announced as required. Inside a Field with required, it arrives on its own. */
    required?: boolean;
    /** For a remote search: you filter, the component only shows. */
    onInputChange?: (query: string) => void;
    /** Announces "Loading…" while your search is in flight. */
    loading?: boolean;
    /** Shown while nothing is selected. With chips in the field it only shows on an empty selection. */
    placeholder?: string;
    /** Accessible name of the field. */
    label?: ReactNode;
    /** Turns off the field, the buttons and the chip removals at once. */
    disabled?: boolean;
    /** Id of the INPUT, not of the container — it is what a <label htmlFor> has to point at. Without it one is generated. */
    id?: string;
    /** Merged onto the field wrapper, not onto the input. */
    className?: string;
    /** Goes to the input, which is the focusable node. It is spelled out because this component unpacks a fixed list of props and silently drops anything else — that is what kept Field from reaching the input (AUD-0001). */
    "aria-describedby"?: string;
    /** Same route and same reason as aria-describedby: the input carries it, the wrapper would not announce it. */
    "aria-invalid"?: boolean | "true" | "false";
    /** Accessible name when there is no visible label — a filter in a grid without labels. With `label`, prefer `label`. */
    "aria-label"?: string;
    /** Id of a name already written on screen. It wins over label and aria-label, and the field keeps that name while the list is open. Inside a Field it arrives on its own. */
    "aria-labelledby"?: string;
}): React.JSX.Element;
export interface SelectOption {
    value: string;
    label: ReactNode;
    disabled?: boolean;
}
export interface SelectOptGroup {
    label: ReactNode;
    items: SelectOption[];
}
type SelectChange = {
    target: {
        value: string;
        name?: string;
    };
    currentTarget: {
        value: string;
        name?: string;
    };
};
export interface SelectProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value" | "defaultValue" | "onChange" | "name">, RefAttributes<HTMLButtonElement> {
    /** The list as data: { value, label, disabled? } or groups { label, items }. Use it instead of <option> children when the list comes from data. */
    items?: SelectOption[] | SelectOptGroup[];
    /** The chosen value, as a string. Without value, defaultValue or placeholder the first enabled option is chosen, which is what the native <select> did. On React Native, without value or defaultValue the trigger shows the placeholder, and the control keeps the choice only when you pass defaultValue. */
    value?: string;
    /** The chosen value, as a string. Without value, defaultValue or placeholder the first enabled option is chosen, which is what the native <select> did. On React Native, without value or defaultValue the trigger shows the placeholder, and the control keeps the choice only when you pass defaultValue. */
    defaultValue?: string;
    /** Called with an event-shaped object, so handlers written for the native <select> (reading e.target.value) keep working. */
    onChange?: (e: SelectChange) => void;
    /** Called with the chosen value directly. */
    onValueChange?: (value: string) => void;
    /** Shown in the trigger while nothing is chosen. Giving one also stops the first option from being chosen by default. */
    placeholder?: ReactNode;
    /** Form field name. The value is submitted through a hidden input, as the native element did. Web only: nothing submits a form on React Native. */
    name?: string;
    /** The form will not submit without a value. Web only. */
    required?: boolean;
    /** The system's size step, NOT the HTML size attribute — that one is how many options show at once, and it is deliberately shadowed here. */
    size?: Responsive<FieldSize>;
    /** The arrow of the trigger: a sprite name or the app's own drawing in place of the usual arrow, in the muted color, or false for no arrow. Without it, the usual arrow. The same prop as the native package. */
    chevron?: AureaIcon | false;
}
/** Choose a single value from a closed list, in the Aurea skin. */
export declare const Select: React.ForwardRefExoticComponent<Omit<SelectProps, "ref"> & RefAttributes<HTMLButtonElement>>;
export interface EditorBlock {
    id: string;
    kind?: ReactNode;
    children: ReactNode;
}
export interface BlockEditorProps extends Omit<HTMLAttributes<HTMLOListElement>, "onReorder">, RefAttributes<HTMLOListElement> {
    /** The blocks, in the order they are shown. `children` is your block — a textarea, your rich text editor, a figure with a caption. `kind` names it for a screen reader ("Image", "Quote"); it falls back to a generic "Block". */
    blocks: EditorBlock[];
    /** Called with the two indexes. The editor is controlled and keeps no order of its own — the keyboard path and the pointer path call this same callback, so there are never two sources of truth. */
    onReorder: (from: number, to: number) => void;
    /** Optional. Omit it and no remove button is rendered — a button that cannot do anything is a focus target that lies to whoever uses the keyboard, which is the defect the Gallery measured in item L2. */
    onRemove?: (index: number) => void;
    /** Accessible name of the list. */
    label?: string;
}
/** The frame around content blocks — order, handle, removal, and the slot where your own editor goes. Aurea does not own the rich text. */
export declare function BlockEditor({ blocks, onReorder, onRemove, label, className, ...props }: BlockEditorProps): React.JSX.Element;
export interface PasswordFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type">, RefAttributes<HTMLInputElement> {
    /** The system's size step. It also picks the size of the show/hide button, so the two never disagree. */
    size?: Responsive<FieldSize>;
    /** Starts with the password showing. Uncontrolled — the component owns the state from there, because the toggle is a gesture, not application state. */
    defaultVisible?: boolean;
    /** A drawing in front of the field, inside the same box — the lock, almost always. The same name as on native. */
    leading?: ReactNode;
    /** Rewrites the text when the focus leaves — trimming the spaces a paste brings, for example. Rarely right for a password itself. The same name as on native. */
    formatOnBlur?: (value: string) => string;
    /** Controlled: the password showing (true) or hidden. When present it rules, and the eye only calls onVisibleChange — one "show both" control can open a password and its confirmation together. The same name on native. The eye stays the same glyph: when the password shows, a slash draws itself over it with a spring, and hiding erases it, faster. With reduced motion it switches at once. After each change, the text resolves in from a faint blur (on native, from a fade). */
    visible?: boolean;
    /** Called with the new value when the person presses the eye — in both modes. */
    onVisibleChange?: (visible: boolean) => void;
}
/** A password field with a show/hide control that announces what it does. */
export declare function PasswordField({ className, size, defaultVisible, visible, onVisibleChange, id, leading, disabled, ...props }: PasswordFieldProps): React.JSX.Element;
