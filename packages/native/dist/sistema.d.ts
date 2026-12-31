import * as React from "react";
import { type StyleProp, type ViewStyle } from "react-native";
import { type AureaIcon } from "./icon.js";
import { type AureaFieldSize } from "./inputs.js";
export interface DatePickerProps {
    /** The chosen date (controlled). With range, {from, to}. null is empty, and it is how you clear the field from outside (a Clear button sets null). undefined clears it too once your app has sent a value; on the web, if your app never sent one, the component keeps what was picked in it. With range and a value your app controls, keep every change you receive, including the one that only has the start: if you store null or undefined instead, the second end never arrives, and if you keep the previous range, the second day comes paired with the previous start. When it changes, only the parts of the text that differ move: up for a later date or time, down for an earlier one. */
    value?: Date | null;
    /** Called on every pick. A single date closes the calendar; a range closes on the second pick. */
    onValueChange?: (d: Date) => void;
    /** @deprecated use `onValueChange`. Still works, as an alias; with both, both run. */
    onChange?: (d: Date) => void;
    /** time asks for the time instead of the date: the hour and minute typed in parts (the TimeField), with no calendar, and the value a Date as in the native package. */
    mode?: "date" | "time";
    /** Days before it are disabled, and the calendar does not go back past its month. */
    minimumDate?: Date;
    /** Days after it are disabled, and the calendar does not go past its month. */
    maximumDate?: Date;
    /** The trigger does not open. */
    disabled?: boolean;
    /** The field height, the same scale as Select and Input. */
    size?: AureaFieldSize;
    /** How a date is written on the trigger. The default is day, short month and year in the language of locale — English without it, the same on the server and in the browser. */
    format?: (d: Date) => string;
    /** The text of the empty trigger. With range, strings.dateRangePlaceholder. */
    placeholder?: string;
    /** The icon at the end of the trigger; false removes it. */
    icon?: AureaIcon | false;
    label?: string;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
/** A field that opens a calendar to pick a date, or a range of dates. */
export declare function DatePicker({ value: doApp, onValueChange, onChange: onChangeAntigo, mode, minimumDate, maximumDate, disabled, size, format, placeholder, icon: iconeDado, label, style, testID, }: DatePickerProps): React.JSX.Element;
export type AureaPhoto = {
    uri: string;
    width?: number;
    height?: number;
    takenAt?: Date;
};
export interface PhotoInputProps {
    /** The photos chosen. */
    value?: AureaPhoto[];
    /** Called with the new list. */
    onValueChange?: (fotos: AureaPhoto[]) => void;
    /** @deprecated use `onValueChange`. Still works, as an alias; with both, both run. */
    onChange?: (fotos: AureaPhoto[]) => void;
    /** How many photos; the add button goes away at the limit. */
    max?: number;
    /** camera takes a photo; library picks from the gallery, several at once. */
    source?: "camera" | "library";
    /** Turns it off. */
    disabled?: boolean;
    /** Offers to open the settings when the permission was denied. */
    offerSettings?: boolean;
    /** Called when the person denies the camera or the gallery. */
    onPermissionDenied?: () => void;
    /** Reads the date the photo was taken (takenAt). */
    exif?: boolean;
    /** The drawing of the add button. */
    addIcon?: AureaIcon | false;
    /** The drawing of the remove button. */
    removeIcon?: AureaIcon;
    /** Extra style. */
    style?: StyleProp<ViewStyle>;
    /** The id for tests. */
    testID?: string;
}
/** Takes or picks photos on the phone, shows them as square thumbnails that open large, with a remove button outside each one. Native only. */
export declare function PhotoInput({ value, onValueChange, onChange: onChangeAntigo, max, source, disabled, offerSettings, onPermissionDenied, exif, addIcon, removeIcon, style, testID, }: PhotoInputProps): React.JSX.Element;
