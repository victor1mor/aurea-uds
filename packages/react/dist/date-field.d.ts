import React from "react";
import { type Responsive } from "./pure.js";
import type { FieldSize } from "./markup.js";
interface Comum {
    locale?: string;
    disabled?: boolean;
    size?: Responsive<FieldSize>;
    name?: string;
    id?: string;
    className?: string;
    "aria-label"?: string;
    "aria-labelledby"?: string;
    "aria-describedby"?: string;
    "aria-invalid"?: boolean | "true" | "false";
}
export interface DateFieldProps extends Comum {
    /** The date (controlled). null is empty. undefined clears it too once your app has sent a value; if your app never sent one, the field keeps what was typed in it. While the person types, the field keeps what they write. If your app answers with a different date (a limit, a refusal), the form sends your value and the field shows it when focus leaves; after the arrow keys, Home or End it shows at once, unless your answer is empty: then it shows when focus leaves. A change your app makes on its own while the person is still in the field may also show only then. To refuse or correct a change, set a value that differs from the one you have, or a new Date object: if you leave it exactly as it was, the field cannot tell and keeps what is typed. When you switch to another record, give the field a key for that record, so nothing typed in the previous one stays. */
    value?: Date | null;
    /** The starting date when you do not control it. */
    defaultValue?: Date | null;
    /** Called with the date once day, month and year are all filled, and with null when one of them is erased. Like the browser's date input, it is called on each digit of the year, so it receives the years 2, 20 and 202 before 2026; the year is the one on screen, and two digits are not expanded (26 is the year 0026). While any part is being typed, the screen keeps what was typed (a day up to 31 in any month) and the app and the form get a date that exists (31 April arrives as the 30th); the day settles when the year gets its four digits, when focus leaves the field, or on the first up or down arrow, so 29 February 2024 stays 29 and 29 February 2023 ends at 28. When your app changes the value on its own to a date the field did not send, what was being typed starts over. */
    onValueChange?: (date: Date | null) => void;
    /** @deprecated use `onValueChange`. Still works, as an alias; with both, both run. */
    onChange?: (date: Date | null) => void;
}
/** A date typed in parts — day, month and year, in the order of the language. The arrows step a part and it rolls. */
export declare function DateField(props: DateFieldProps): React.JSX.Element;
export interface TimeFieldProps extends Comum {
    /** The time as hh:mm in 24 hours, the same value as Input type="time" (controlled). null (or an empty string) is empty. undefined clears it too once your app has sent a value; if your app never sent one, the field keeps what was typed in it. While the person types, the field keeps what they write. If your app answers with a different time (a limit, a refusal), the form sends your value and the field shows it when focus leaves; after the arrow keys, Home or End it shows at once, unless your answer is empty: then it shows when focus leaves. A change your app makes on its own while the person is still in the field may also show only then. If you leave the value exactly as it was, the field cannot tell and keeps what is typed. When you switch to another record, give the field a key for that record, so nothing typed in the previous one stays. */
    value?: string | null;
    /** The starting time when you do not control it. */
    defaultValue?: string | null;
    /** Called with hh:mm once hour and minute are filled, and with null when one of them is erased. It is called on each digit: on a 24-hour clock, typing 10 over 14:30 sends 01:30 before 10:30. */
    onValueChange?: (time: string | null) => void;
    /** @deprecated use `onValueChange`. Still works, as an alias; with both, both run. */
    onChange?: (time: string | null) => void;
    /** Forces the 12-hour clock (with AM/PM) or the 24-hour one. */
    hourCycle?: 12 | 24;
}
/** A time typed in parts — hour and minute, with AM/PM when the language uses it. The arrows step a part and it rolls. */
export declare function TimeField(props: TimeFieldProps): React.JSX.Element;
export {};
