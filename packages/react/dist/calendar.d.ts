import React from "react";
import { DayPicker, type DateRange, type DayPickerLocale } from "react-day-picker";
import { type Responsive } from "./pure.js";
import { type IconName } from "./system.js";
import type { FieldSize } from "./markup.js";
export type CalendarProps = React.ComponentProps<typeof DayPicker> & {
    /** Names the whole calendar, for when the month name is not enough to tell it apart — two of them side by side would both announce "August 2026". Inside a popover the trigger already says it, so leave it out. */
    label?: string;
};
/** Month grid for picking a day, a range, or several days. It draws no surface of its own: the card, popover or page that holds it gives it one. */
export declare function Calendar({ label, className, classNames, ...props }: CalendarProps): React.JSX.Element;
export interface DatePickerBase {
    minimumDate?: Date;
    maximumDate?: Date;
    disabled?: boolean;
    size?: Responsive<FieldSize>;
    locale?: DayPickerLocale;
    format?: (d: Date) => string;
    placeholder?: string;
    icon?: IconName | false;
    name?: string;
    id?: string;
    className?: string;
    "aria-label"?: string;
    "aria-labelledby"?: string;
    "aria-describedby"?: string;
    "aria-invalid"?: boolean | "true" | "false";
}
export type DatePickerProps = DatePickerBase & ({
    /** Pick a range instead of one date. Every time the calendar opens, the first pick is one end and the second is the other, in any order — it does not stretch the range that was there. The panel grows out of the trigger; before the second click the band follows the pointer, and the ends glide between days. On native it opens Aurea's calendar on a phone too, because the system's dialog picks one day. */
    range?: false;
    /** time asks for the time instead of the date: the hour and minute typed in parts (the TimeField), with no calendar, and the value a Date as in the native package. */
    mode?: "date";
    /** The chosen date (controlled). With range, {from, to}. null is empty, and it is how you clear the field from outside (a Clear button sets null). undefined clears it too once your app has sent a value; on the web, if your app never sent one, the component keeps what was picked in it. With range and a value your app controls, keep every change you receive, including the one that only has the start: if you store null or undefined instead, the second end never arrives, and if you keep the previous range, the second day comes paired with the previous start. When it changes, only the parts of the text that differ move: up for a later date or time, down for an earlier one. */
    value?: Date | null;
    /** The starting date when you do not control it. */
    defaultValue?: Date | null;
    /** Called on every pick. A single date closes the calendar; a range closes on the second pick. */
    onValueChange?: (d: Date) => void;
    /** @deprecated use `onValueChange`. Still works, as an alias; with both, both run. */
    onChange?: (d: Date) => void;
} | {
    /** Pick a range instead of one date. Every time the calendar opens, the first pick is one end and the second is the other, in any order — it does not stretch the range that was there. The panel grows out of the trigger; before the second click the band follows the pointer, and the ends glide between days. On native it opens Aurea's calendar on a phone too, because the system's dialog picks one day. */
    range: true;
    /** time asks for the time instead of the date: the hour and minute typed in parts (the TimeField), with no calendar, and the value a Date as in the native package. */
    mode?: "date";
    /** The chosen date (controlled). With range, {from, to}. null is empty, and it is how you clear the field from outside (a Clear button sets null). undefined clears it too once your app has sent a value; on the web, if your app never sent one, the component keeps what was picked in it. With range and a value your app controls, keep every change you receive, including the one that only has the start: if you store null or undefined instead, the second end never arrives, and if you keep the previous range, the second day comes paired with the previous start. When it changes, only the parts of the text that differ move: up for a later date or time, down for an earlier one. */
    value?: DateRange | null;
    /** The starting date when you do not control it. */
    defaultValue?: DateRange | null;
    /** Called on every pick. A single date closes the calendar; a range closes on the second pick. */
    onValueChange?: (r: DateRange) => void;
    /** @deprecated use `onValueChange`. Still works, as an alias; with both, both run. */
    onChange?: (r: DateRange) => void;
} | 
{
    /** Pick a range instead of one date. Every time the calendar opens, the first pick is one end and the second is the other, in any order — it does not stretch the range that was there. The panel grows out of the trigger; before the second click the band follows the pointer, and the ends glide between days. On native it opens Aurea's calendar on a phone too, because the system's dialog picks one day. */
    range?: false;
    /** time asks for the time instead of the date: the hour and minute typed in parts (the TimeField), with no calendar, and the value a Date as in the native package. */
    mode: "time";
    /** The chosen date (controlled). With range, {from, to}. null is empty, and it is how you clear the field from outside (a Clear button sets null). undefined clears it too once your app has sent a value; on the web, if your app never sent one, the component keeps what was picked in it. With range and a value your app controls, keep every change you receive, including the one that only has the start: if you store null or undefined instead, the second end never arrives, and if you keep the previous range, the second day comes paired with the previous start. When it changes, only the parts of the text that differ move: up for a later date or time, down for an earlier one. */
    value?: Date | null;
    /** The starting date when you do not control it. */
    defaultValue?: Date | null;
    /** Called on every pick. A single date closes the calendar; a range closes on the second pick. */
    onValueChange?: (d: Date) => void;
    /** @deprecated use `onValueChange`. Still works, as an alias; with both, both run. */
    onChange?: (d: Date) => void;
});
/** A field that opens a calendar to pick a date, or a range of dates. */
export declare function DatePicker(props: DatePickerProps): React.JSX.Element;
