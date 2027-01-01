import * as React from "react";
import { type TextInputProps, type StyleProp, type ViewStyle } from "react-native";
import { type AureaWidth } from "./estilos.js";
import { type AureaIcon } from "./icon.js";
import { type AureaFieldSize } from "./inputs.js";
export interface AureaComboboxItem {
    value: string;
    label: string;
    description?: string;
    disabled?: boolean;
}
export interface ComboboxProps {
    /** The options, as data: {value, label, description?, disabled?} (description is a second, quieter line under the label, read as the option's description; disabled shows an option that cannot be picked) — or groups of them, {label, items}. Grouping is the engine's own shape: the same `items` prop takes either, and the kind is read from the first element. Do not mix flat with grouped. On native, the sheet follows the filtered list's height with the smooth spring instead of jumping. */
    items: AureaComboboxItem[];
    /** The selected option, or null. It is recognised by its value: an equal option built again (a reloaded list, a server answer, saved data, an object written inline) counts as the same one, and the field shows the label you pass here. Give each option its own value. */
    value?: AureaComboboxItem | null;
    /** The option chosen at the start, without state in the app (uncontrolled). Use value + onValueChange to control it instead. On native, the field keeps the choice only with defaultValue or value. */
    defaultValue?: AureaComboboxItem | null;
    /** Accessible name of the field. On native, a string label is written above the field and names the trigger; inside a Field, the Field's label wins. */
    label?: React.ReactNode;
    /** Fires with the chosen option. */
    onValueChange?: (v: AureaComboboxItem | null) => void;
    /** What the person typed, after searchDelay, with the native name. With it, Aurea does not filter: items is the list the app already searched (a remote catalogue), and Aurea draws what comes back. */
    onSearchChange?: (query: string) => void;
    /** The wait in ms before onSearchChange is called, as on native. 0 calls it on every letter. */
    searchDelay?: number;
    /** The app's search has not come back yet: the list shows the wait in place of the empty message, or above the list while the previous results are still on screen. */
    loading?: boolean;
    /** The list was scrolled near its end — where a remote catalogue brings the next page. A list that does not fill its height has reached the end too, and it does not fire while loading. */
    onEndReached?: () => void;
    /** Shown while nothing is selected. */
    placeholder?: string;
    /** The hint in the empty field while the list is open (the field becomes the search); closed, placeholder applies. */
    searchPlaceholder?: string;
    /** What the list shows when nothing matches. A fixed string cannot say 'no fruit by that name', and the engine always allowed the content to be written. */
    empty?: React.ReactNode;
    /** The clear button (x) when something is chosen. false takes it away. */
    clearable?: boolean;
    draggable?: boolean;
    /** Turns off the field and both buttons at once. */
    disabled?: boolean;
    /** The system's size step, not the HTML character count — it paints the inner input with the same .input-sm/.input-lg skin as the rest of the field family. Responsive: it resolves in the CSS layer, so it costs no observer. */
    size?: AureaFieldSize;
    chevron?: AureaIcon | false;
    searchIcon?: AureaIcon | false;
    searchKeyboardType?: TextInputProps["keyboardType"];
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
/** Text field with an autocomplete listbox. */
export declare function Combobox({ items, value: doApp, defaultValue, label, onValueChange, onSearchChange, searchDelay, loading, onEndReached, placeholder, searchPlaceholder, empty, clearable, draggable, disabled, size, chevron, searchIcon, searchKeyboardType, style, testID, }: ComboboxProps): React.JSX.Element;
export interface SearchFieldProps {
    /** Controlled or uncontrolled. */
    value?: string;
    onChangeText?: (v: string) => void;
    /** The field width: "20rem" or "auto". Without it, 100% of the line as always. `size` changes height and type, never width. On native: rem, % or px, and "auto" for the size of its content in a row. */
    width?: AureaWidth;
    /** Called with the text once the typing pauses for searchDelay — the place to run a search that costs something. Clearing (the X or Escape) calls it with "". onChange still runs on every key. The same name as the native SearchField. */
    onSearchChange?: (query: string) => void;
    /** How long the typing must pause before onSearchChange, in ms; 0 calls on every key. The same default as the native SearchField and Combobox. */
    searchDelay?: number;
    /** What can be searched, e.g. "Search components…". */
    placeholder?: string;
    disabled?: boolean;
    /** The system's size step. The glyph shrinks with it. */
    size?: AureaFieldSize;
    /** The glyph inside the field. Decorative — the accessible name comes from the label. */
    icon?: AureaIcon | false;
    /** The Aurea clear button, shown while there is text. false removes it; Escape still clears. The same name as the native SearchField. When it appears, it grows in from half its size with a spring and out of a slight blur (on native, it grows in); when the field empties, it shrinks out, faster. */
    clearable?: boolean;
    /** Called on Enter with the text. With it, Enter does not submit a form around the field — the app does. The same name as the native SearchField. */
    onSubmit?: () => void;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
/** Text field specialized for search, with clear affordance. With text in the field, an Aurea clear button (the same ghost icon button as Combobox, named "Clear search") replaces the browser's own, so it looks the same in every browser — Firefox draws none. It stays out of the Tab order: from the keyboard, Escape clears. Clearing goes through the app's `onChange`, so a controlled field empties too, and the focus returns to the field. Inside a Dialog, a Drawer or a popover, the first Escape only clears and the next one, with the field empty, closes it. Escape does not clear a read-only field. */
export declare function SearchField({ value, onChangeText, onSearchChange, searchDelay, placeholder, disabled, size, icon, clearable, onSubmit, width, style, testID, }: SearchFieldProps): React.JSX.Element;
