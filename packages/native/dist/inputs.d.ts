import * as React from "react";
import { TextInput, type KeyboardTypeOptions, type PressableProps, type StyleProp, type TextInputProps, type TextStyle, type ViewProps, type ViewStyle } from "react-native";
import { type AureaFilaJustify } from "./rolagem.js";
import { type AureaIconRegistry, type AureaIcon } from "./icon.js";
import type { AureaTokens } from "./tokens.js";
export type AureaFieldSize = "sm" | "md" | "lg";
export declare const alturaDoTamanho: (t: AureaTokens, s: AureaFieldSize) => number;
export declare const respiroDoTamanho: (t: AureaTokens, s: AureaFieldSize) => number;
export declare const PONTA_DO_ICONE: (t: AureaTokens) => number;
export declare const recuoDoBotaoNaPonta: (t: AureaTokens, borda: number) => number;
type ContextoDeCampo = {
    label?: string;
    hint?: string;
    invalid: boolean;
    invalido: boolean;
    disabled?: boolean;
    size: AureaFieldSize;
};
/** Reads the Field around a control: its label, hint, error and disabled state. Returns null outside a Field. Use it to build your own control. */
export declare function useField(): ContextoDeCampo | null;
/** @deprecated Old name of `useField`. It still works; it is the same hook. */
export declare const useCampo: typeof useField;
interface ContextoDeGrupo {
    size: AureaFieldSize;
    disabled: boolean;
    onFocusChange: (v: boolean) => void;
    aoFocar: (v: boolean) => void;
}
/** Reads the InputGroup around a control: its size and disabled state, and the function that tells the group about focus. Returns null outside an InputGroup. */
export declare function useInputGroup(): ContextoDeGrupo | null;
/** @deprecated Old name of `useInputGroup`. It still works; it is the same hook. */
export declare const useGrupoDeCampo: typeof useInputGroup;
export interface FieldProps extends ViewProps {
    /** REQUIRED. This is the accessible NAME of the control, and nothing else is. Clicking it focuses the control — Field wires htmlFor to the id it gives the child, so there is no id to keep in sync. */
    label?: string;
    /** Help text beside the label. Announced as DESCRIPTION via aria-describedby — it is deliberately outside the name, so a screen reader says "E-mail" and not "E-mail we use it to sign you in". */
    hint?: React.ReactNode;
    /** Shown below the control when the value is rejected, and joined to hint in the description. Also sets aria-invalid on the control: a red border alone says nothing to a color-blind or blind user. When it appears or goes away, its line opens or closes its height with a spring (an error already there on load does not move); when the message changes, only the new words rise in. With reduced motion, nothing moves. A word with a number in it ("8 characters" → "12 characters") rolls digit by digit instead of rising. */
    error?: React.ReactNode;
    /** Disables the control inside, as on native: it reaches the one control the Field names, also inside plain layout boxes, and your own component has to pass it on. With several controls it reaches none of them. The control's own disabled wins. */
    disabled?: boolean;
    /** The size step of the control inside, as on native: it reaches the one control the Field names (not Range). The control's own size wins. */
    size?: AureaFieldSize;
    /** The red asterisk after the label (hidden from screen readers) and required on the control — which is what announces it. On native the asterisk is drawn only: React Native has no required state for the screen reader. */
    required?: boolean;
    /** The control. Field owns the name for a single child that does not name itself; a child that carries its own label, aria-label or aria-labelledby (including Switch, Checkbox and Radio), or several children, turns Field into a named group instead — see a11y.apg. The Field controls, whose value and server error work with name: Input, Textarea, PasswordField, SearchField, NumberField, OTPField, Range, Slider, ColorField, ColorPicker, Combobox, MultiCombobox, Select, InputGroup, Checkbox, Switch, Radio, RadioGroup, CheckboxGroup, DateField, TimeField, DatePicker, or a native input, textarea or select. FileInput shows the server error too but delivers no value: read its files from onFilesChange. Combobox and MultiCombobox also receive the label's id, so their name stays while the list is open. Your own component may wrap one of them if it passes the props it receives on to it; a client component of yours is wired once the page loads. One control inside plain layout boxes (a <div> with no role, Stack, Cluster, Grid, Container or Card) is wired too. All of this also works when the page is a server component. SegmentedControl, Toggle, ListBox, TagGroup and ColorArea are not Field controls. */
    children?: React.ReactNode;
}
/** Form-field wrapper: label, control, description and error. */
export declare function Field({ label, hint, error, disabled, size, required, children, style, ...rest }: FieldProps): React.JSX.Element;
export interface LabelProps extends ViewProps {
    children?: React.ReactNode;
    /** What goes at the other end of the label: "Optional", a character count. The same prop as the native package. */
    trailing?: React.ReactNode;
}
/** The field label on its own, for when you are not using Field. */
export declare function Label({ children, trailing, style, ...rest }: LabelProps): React.JSX.Element;
export interface InputProps extends Omit<TextInputProps, "style" | "editable" | "placeholderTextColor" | "onBlur" | "onFocus" | "accessibilityLabel" | "accessibilityHint" | "accessibilityState"> {
    ref?: React.Ref<React.ComponentRef<typeof TextInput>>;
    /** Controlled or uncontrolled, as in plain React. The component adds no state of its own. */
    value?: string;
    /** Controlled or uncontrolled, as in plain React. The component adds no state of its own. */
    defaultValue?: string;
    onChangeText?: (v: string) => void;
    /** An example of the value, never a substitute for the label. */
    placeholder?: string;
    /** Native disabled: skipped by the keyboard and not submitted. */
    disabled?: boolean;
    /** The system's size step (sm/md/lg), NOT the HTML size attribute — that one is a width in characters and it is deliberately shadowed here, because two meanings for one prop name is worse than losing the native one. */
    size?: AureaFieldSize;
    keyboardType?: KeyboardTypeOptions;
    secureTextEntry?: boolean;
    autoCapitalize?: "none" | "sentences" | "words" | "characters";
    /** Normalises the value AFTER focus leaves the field — a licence plate, a document number, a phone. It deliberately does not mask while you type: another design system ships its input mask with a recorded WCAG 2.1 AA failure, a well-known library dropped masked date fields because the text leaks between sections, and a live mask makes the screen reader announce what was typed while the field shows something else. Aurea supplies the moment; the format stays yours, because plates and documents are country rules. The formatted text becomes the element's own value — nothing is painted over it — and your onChange is called with it, so controlled fields work. */
    formatOnBlur?: (value: string) => string;
    onBlur?: () => void;
    onFocus?: () => void;
    label?: string;
    multiline?: boolean;
    /** secondary is the neutral fill with no visible border, for a field inside a card. On native too, with the same values: secondary is the gray field without the shadow. */
    variant?: "primary" | "secondary";
    /** Native only. Invalid on the field itself: false clears the error of the Field around it (the one field that is right in a group), true marks it without a Field. On the web, pass aria-invalid. */
    invalid?: boolean;
    style?: StyleProp<TextStyle>;
    testID?: string;
}
/** Single-line text entry control. */
export declare function Input({ value, defaultValue, onChangeText, placeholder, disabled, size, keyboardType, secureTextEntry, autoCapitalize, formatOnBlur, onBlur, onFocus, multiline, variant, invalid, style, testID, label, ...rest }: InputProps): React.JSX.Element;
export interface TextareaProps extends Omit<InputProps, "multiline" | "secureTextEntry"> {
    /** Visible height in lines. The user can still resize it; the field does not fight that. */
    rows?: number;
}
/** Multi-line text entry control. */
export declare function Textarea({ rows, size, style, ...rest }: TextareaProps): React.JSX.Element;
interface ControleProps {
    label?: React.ReactNode;
    description?: React.ReactNode;
    checked?: boolean;
    onChange?: (v: boolean) => void;
    disabled?: boolean;
    size?: AureaFieldSize;
    style?: StyleProp<ViewStyle>;
    testID?: string;
    align?: "center" | "start";
    accessibilityLabel?: string;
}
export interface InputGroupProps extends ViewProps {
    /** The size step of the field in the middle — the group's height follows it —, as on native. The field's own size wins. */
    size?: AureaFieldSize;
    /** Disables the field in the middle and the buttons in the addons (an element that is a <button> or has onClick, onPress or href), as on native. What a field or a button says itself wins. */
    disabled?: boolean;
    testID?: string;
}
/** The box that looks like a field and holds the control plus whatever is glued to it. */
export declare function InputGroup({ size, disabled, children, style, testID, ...rest }: InputGroupProps): React.JSX.Element;
export interface InputGroupAddonProps extends ViewProps {
    testID?: string;
}
/** What sits glued to the control inside an InputGroup: a glyph, a prefix, a button. */
export declare function InputGroupAddon({ children, style, testID, ...rest }: InputGroupAddonProps): React.JSX.Element;
export interface PasswordFieldProps extends Omit<InputProps, "secureTextEntry" | "multiline" | "keyboardType" | "variant" | "invalid"> {
    /** Starts with the password showing. Uncontrolled — the component owns the state from there, because the toggle is a gesture, not application state. */
    defaultVisible?: boolean;
    /** Controlled: the password showing (true) or hidden. When present it rules, and the eye only calls onVisibleChange — one "show both" control can open a password and its confirmation together. The same name on native. The eye stays the same glyph: when the password shows, a slash draws itself over it with a spring, and hiding erases it, faster. With reduced motion it switches at once. After each change, the text resolves in from a faint blur (on native, from a fade). */
    visible?: boolean;
    /** Called with the new value when the person presses the eye — in both modes. */
    onVisibleChange?: (visible: boolean) => void;
    /** A drawing in front of the field, inside the same box — the lock, almost always. The same name as on native. */
    leading?: React.ReactNode;
    icons?: AureaIconRegistry;
}
/** A password field with a show/hide control that announces what it does. */
export declare function PasswordField({ defaultVisible, visible, onVisibleChange, size, disabled, autoCapitalize, leading, icons, testID, style, ...rest }: PasswordFieldProps): React.JSX.Element;
export type CheckboxProps = ControleProps & {
    /** pill puts a capsule around the box and the label (the --fill-2 fill, weight 600): the whole capsule is the target, 44 tall (--target-min, box 24), or 36 with size="sm" or "md" (--control-h-md, box 20). The focus ring goes around the capsule. Native too. */
    variant?: "default" | "pill";
    /** With variant="pill", a checked capsule turns to done: the capsule on --success-bg (the soft success badge fill), the label and the box in --success-400. Native too. */
    tone?: "success";
};
export type RadioProps = ControleProps;
/** Binary or tri-state selection control. */
export declare function Checkbox(p: CheckboxProps): React.JSX.Element;
/** Single choice within a group. */
export declare function Radio(p: RadioProps): React.JSX.Element;
export type AureaRadioIndicatorPlacement = "start" | "end" | "none";
export type AureaRadioGroupVariant = "list" | "card";
export interface RadioGroupProps extends ViewProps {
    /** The chosen option's value: controlled, or where it starts. In the list, the selected option sits on a soft highlight (the text at 6%, reaching 8 above and below and 12 to the sides, with the card corner) that glides to the newly selected one with the firm spring; the old dot shrinks away. With reduced motion, it moves at once. */
    value?: string;
    /** Called with the value of the option chosen. */
    onValueChange?: (value: string) => void;
    /** No option can be chosen. */
    disabled?: boolean;
    /** Paints every option invalid, as the native invalid; error already does it. */
    invalid?: boolean;
    /** REQUIRED. The group's visible name — what the screen reader announces for the group. */
    label?: string;
    /** Keeps the group name in the DOM but out of sight, as the Checkbox does: the options start at the top, without the 16 that separated them from the name. */
    labelHidden?: boolean;
    /** vertical stacks the options with 16 before each; horizontal puts them in a row with 16 between them. */
    orientation?: "vertical" | "horizontal";
    /** Where the dot sits: start (the default) or end, at the end of the row with the name at the start — the native package's value. none removes it, only with variant="card", where the card itself shows the choice; the option is still a native radio inside. Native too. */
    indicatorPlacement?: AureaRadioIndicatorPlacement;
    /** card makes each option a whole card (the card skin: radius 22, the card padding and fill), 12 apart; the chosen card rises 4 with a large shadow and the selected-tab fill. The same name as the native RadioGroup. Still for people who ask for less motion; the focus ring goes around the whole card. The selected card lifts with the firm spring, on the web and on native. */
    variant?: AureaRadioGroupVariant;
    children?: React.ReactNode;
}
export interface RadioGroupItemProps extends Omit<PressableProps, "children" | "style" | "disabled"> {
    value: string;
    label?: React.ReactNode;
    description?: React.ReactNode;
    disabled?: boolean;
    invalid?: boolean;
    indicatorPlacement?: AureaRadioIndicatorPlacement;
    icon?: AureaIcon;
    children?: React.ReactNode;
    style?: StyleProp<ViewStyle>;
}
declare function RaizDoGrupoDeRadio({ value, onValueChange, disabled, invalid, label, labelHidden, orientation, indicatorPlacement, variant, style, children, ...rest }: RadioGroupProps): React.JSX.Element;
declare function ItemDoGrupoDeRadio({ value, label, description, disabled, invalid, indicatorPlacement, icon, style, accessibilityLabel, children, ...rest }: RadioGroupItemProps): React.JSX.Element;
/** A group of radio options with a label, a description and an error, that keeps the chosen value — vertical or horizontal. RadioGroup.Item is the Radio. The options can be wrapped in any box or in a component of the app: the group still names them, marks the chosen one and reports the change. The group's own spacing, card look and sliding highlight apply to its direct children only, so lay out wrapped options yourself. */
export declare const RadioGroup: typeof RaizDoGrupoDeRadio & {
    Item: typeof ItemDoGrupoDeRadio;
};
export interface SwitchProps extends ControleProps {
    /** Called with the new value, true or false — the same name as in React Native. onChange still works and still receives the input event; with both, both run, onCheckedChange first. */
    onCheckedChange?: (checked: boolean) => void;
}
/** On/off toggle. */
export declare function Switch({ label, description, checked, onChange, onCheckedChange, disabled, size, style, testID, accessibilityLabel, align, }: SwitchProps): React.JSX.Element;
export interface SegmentedControlProps extends ViewProps {
    /** The options. Two to five: past that it is a Select, not a segmented control. With href on EVERY item, the control is a <nav> of links — the current one gets aria-current="page" — instead of a choice: going to another page is navigation, and a screen reader hears "link", not "option". It is the Web | Native switch of this site. */
    items: Array<{
        value: string;
        label: React.ReactNode;
        disabled?: boolean;
        icon?: AureaIcon;
        badge?: string;
        selectedBadge?: string;
        rollingBadge?: boolean;
    }>;
    /** The selected value. Controlled by design — one of many always has an owner. */
    value?: string;
    /** Fires with the new value. Not needed when the items are links (href). */
    onValueChange?: (v: string) => void;
    /** @deprecated use `onValueChange`. Still works, as an alias; with both, both run. */
    onChange?: (v: string) => void;
    /** Accessible name of the set. */
    label?: string;
    /** sm (34) is the low capsule of a documentation switch: 24 tabs, 14 text. md (40) is the default. lg (44) and xl (48) are the tall capsules — the Web | Native switch and the area switch of this site. 2xl: 48 segments (--space-12), 20 icons, 16 letters. Native too. */
    size?: "sm" | "md" | "lg" | "xl" | "2xl";
    /** The track breaks onto more lines when the options do not fit, and takes the card radius (22). Native too. */
    wrap?: boolean;
    /** vertical stands the control up: the control as wide as its widest segment and every segment that width, the track with the card radius (22). With fullWidth it takes the width of its container. Native too. */
    orientation?: "horizontal" | "vertical";
    /** Every segment unavailable: dimmed, nothing can be chosen, and the screen reader hears them as unavailable. A single segment uses items[].disabled. The same prop as the native package. */
    disabled?: boolean;
    /** Where the control sits when it fits on the line. With fullWidth it fills the line and justify has no effect. The same prop as the native package. */
    justify?: AureaFilaJustify;
    /** Fills the row: each segment grows from its own label and never shrinks below it, so no label wraps. When the options do not fit, the control runs past its container, as without the prop; wrap breaks it onto more lines. The same prop on native. */
    fullWidth?: boolean;
    /** The color of the selected segment: current — the raised capsule with the yellow line, the default (on React Native, the yellow capsule) — neutral (the raised capsule, no line), contrast (graphite), brand (yellow), ring (the neutral capsule with a yellow ring) or dot (the neutral capsule with a yellow dot before the label; the dot's place is kept in every segment so the width does not jump) or emphasis (the raised capsule with the emphasis letter — yellow in the dark theme, the text color in the light one — and no line). Written as data-segment-style; the same attribute on a container, or on <html>, sets it for every segmented control inside. Web and React Native. */
    selectedStyle?: AureaSegmentedControlSelectedStyle;
}
export type AureaSegmentedControlSelectedStyle = "current" | "neutral" | "contrast" | "brand" | "ring" | "dot" | "emphasis";
/** Choose one option from a compact inline set. */
export declare function SegmentedControl({ items, value, onValueChange, onChange: onChangeAntigo, label, disabled, justify, fullWidth, selectedStyle, size, wrap, orientation, style, ...rest }: SegmentedControlProps): React.JSX.Element;
export declare const indicadorDaEscolhida: (t: AureaTokens) => React.JSX.Element;
export interface SelectProps {
    /** The list as data: { value, label, disabled? } or groups { label, items }. Use it instead of <option> children when the list comes from data. */
    items: Array<{
        value: string;
        label: string;
        disabled?: boolean;
    }>;
    /** The chosen value, as a string. Without value, defaultValue or placeholder the first enabled option is chosen, which is what the native <select> did. */
    value?: string;
    /** Called with the chosen value directly. */
    onValueChange?: (v: string) => void;
    /** Called with an event-shaped object, so handlers written for the native <select> (reading e.target.value) keep working. */
    onChange?: (v: string) => void;
    /** Shown in the trigger while nothing is chosen. Giving one also stops the first option from being chosen by default. */
    placeholder?: string;
    /** Native disabled. */
    disabled?: boolean;
    /** The system's size step, NOT the HTML size attribute — that one is how many options show at once, and it is deliberately shadowed here. */
    size?: AureaFieldSize;
    /** The arrow of the trigger: a sprite name or the app's own drawing in place of the usual arrow, in the muted color, or false for no arrow. Without it, the usual arrow. The same prop as the native package. */
    chevron?: AureaIcon | false;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
/** Choose a single value from a closed list, in the Aurea skin. */
export declare function Select({ items, value, onValueChange, onChange: onChangeAntigo, placeholder, disabled, size, chevron, style, testID, }: SelectProps): React.JSX.Element;
export interface FormProps extends ViewProps {
    /** Fields and the submit button. The form only stacks them with breathing room — arranging beyond that is Stack and Grid's job, not a third way of doing layout. */
    children?: React.ReactNode;
}
/** Shows the error and collects the values. It does not decide what an error is. */
export declare function Form({ children, style, ...rest }: FormProps): React.JSX.Element;
export interface KeyboardAvoidingProps extends ViewProps {
    /** The form that has to stay in view. */
    children?: React.ReactNode;
    /** Extra room between the keyboard and the content, for a header above the screen. */
    offset?: number;
}
/** Keeps the field and its button above the keyboard, with the behavior each platform needs: padding on iOS, height on Android. Native only. */
export declare function KeyboardAvoiding({ children, offset, style, ...rest }: KeyboardAvoidingProps): React.JSX.Element;
export {};
