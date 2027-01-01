# DatePicker

DatePicker is a field that opens the calendar. One date closes it on the pick; with range, the first pick is one end and the second the other, every time it opens.

## Usage

This component needs one more package:

```bash
pnpm add "react-day-picker@^10.0.1"
```

```tsx
import {DatePicker} from "@aurea-uds/react/calendar";
```

```tsx
import {Field} from "@aurea-uds/react";
import {DatePicker} from "@aurea-uds/react/calendar";

export function Example() {
  return (
    <Field label="Check-in">
      <DatePicker defaultValue={new Date(2026, 7, 12)} minimumDate={new Date(2026, 7, 6)} name="checkin" />
    </Field>
  );
}
```

- The same name and props as the native DatePicker: value, onChange, minimumDate, maximumDate, disabled, size, format, placeholder, icon.

- range picks a range in the same component; every opening starts a new range.

- Inside a Field, the label names the trigger and the calendar window; the calendar opens with focus on the chosen day.

- locale sets the language of the trigger and the calendar together, with the same object Calendar takes. Without it, English.

- name sends the LOCAL date as yyyy-mm-dd; a range goes as yyyy-mm-dd/yyyy-mm-dd.

- mode="time" asks for the time, typed in parts (the TimeField), with the value still a Date.

## Examples

### A range

The first pick is one end and the second the other, in any order.

```tsx
import {Field} from "@aurea-uds/react";
import {DatePicker} from "@aurea-uds/react/calendar";

export function Example() {
  return (
    <Field label="Stay">
      <DatePicker range defaultValue={{from: new Date(2026, 7, 12), to: new Date(2026, 7, 18)}} name="stay" />
    </Field>
  );
}
```

### A time

mode="time" asks for the time instead of the date: the hour and minute typed in parts, with no calendar. The value is a Date, as in the native DatePicker.

```tsx
import {Field} from "@aurea-uds/react";
import {DatePicker} from "@aurea-uds/react/calendar";

export function Example() {
  return (
    <Field label="Pickup">
      <DatePicker mode="time" defaultValue={new Date(2026, 7, 12, 15, 30)} />
    </Field>
  );
}
```

### Another language

The trigger and the calendar change language together.

```tsx
import {ptBR} from "react-day-picker/locale";
import {Field} from "@aurea-uds/react";
import {DatePicker} from "@aurea-uds/react/calendar";

export function Example() {
  return (
    <Field label="Check-in">
      <DatePicker locale={ptBR} defaultValue={new Date(2026, 7, 12)} />
    </Field>
  );
}
```

### Sizes

The field height, on the same scale as Select and Input. md is the default.

```tsx
import {Field} from "@aurea-uds/react";
import {DatePicker} from "@aurea-uds/react/calendar";

export function Example() {
  return (
    <>
      <Field label="Small">
        <DatePicker size="sm" defaultValue={new Date(2026, 7, 12)} />
      </Field>
      <Field label="Medium">
        <DatePicker defaultValue={new Date(2026, 7, 12)} />
      </Field>
      <Field label="Large">
        <DatePicker size="lg" defaultValue={new Date(2026, 7, 12)} />
      </Field>
    </>
  );
}
```

### A filter bar of dates

icon={false} drops the calendar icon in a tight row; disabled turns both off when any date will do; aria-invalid turns the end red while it comes before the start, and aria-describedby reads why. Move the end after the start, then turn Any date on.

```tsx
import {useState} from "react";
import {Cluster, Switch, Text} from "@aurea-uds/react";
import {DatePicker} from "@aurea-uds/react/calendar";

export function Example() {
  const [from, setFrom] = useState<Date | undefined>(new Date(2026, 7, 12));
  const [to, setTo] = useState<Date | undefined>(new Date(2026, 7, 9));
  const [anyDate, setAnyDate] = useState(false);
  const wrong = !anyDate && !!from && !!to && to < from;

  return (
    <>
      <Cluster gap="tight">
        <div style={{width: "10rem"}}>
          <DatePicker aria-label="From" icon={false} disabled={anyDate} value={from} onValueChange={setFrom} />
        </div>
        <div style={{width: "10rem"}}>
          <DatePicker aria-label="To" icon={false} disabled={anyDate} value={to} onValueChange={setTo}
            aria-invalid={wrong} aria-describedby={wrong ? "dates-error" : undefined} />
        </div>
      </Cluster>
      {wrong && <Text id="dates-error" tone="danger">The end comes before the start.</Text>}
      <Switch label="Any date" checked={anyDate} onCheckedChange={setAnyDate} />
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `Date \| DateRange \| null` | — | The chosen date (controlled). With range, {from, to}. null is empty, and it is how you clear the field from outside (a Clear button sets null). undefined clears it too once your app has sent a value; on the web, if your app never sent one, the component keeps what was picked in it. With range and a value your app controls, keep every change you receive, including the one that only has the start: if you store null or undefined instead, the second end never arrives, and if you keep the previous range, the second day comes paired with the previous start. When it changes, only the parts of the text that differ move: up for a later date or time, down for an earlier one. |
| `defaultValue` | `Date \| DateRange \| null` | — | The starting date when you do not control it. |
| `onValueChange` | `(value) => void` | — | Called on every pick. A single date closes the calendar; a range closes on the second pick. |
| `onChange` | `(value) => void` | — | Deprecated: use `onValueChange`. Still works, as an alias; with both, both run. |
| `range` | `boolean` | false | Pick a range instead of one date. Every time the calendar opens, the first pick is one end and the second is the other, in any order — it does not stretch the range that was there. The panel grows out of the trigger; before the second click the band follows the pointer, and the ends glide between days. On native it opens Aurea's calendar on a phone too, because the system's dialog picks one day. |
| `mode` | `"date" \| "time"` | "date" | time asks for the time instead of the date: the hour and minute typed in parts (the TimeField), with no calendar, and the value a Date as in the native package. |
| `minimumDate` | `Date` | — | Days before it are disabled, and the calendar does not go back past its month. |
| `maximumDate` | `Date` | — | Days after it are disabled, and the calendar does not go past its month. |
| `format` | `(d: Date) => string` | the locale's language | How a date is written on the trigger. The default is day, short month and year in the language of locale — English without it, the same on the server and in the browser. On native without locale, the device's format. |
| `locale` | `DayPickerLocale \| string (native)` | English (web), the device's language (native) | The language of the trigger AND the calendar, together: the object from react-day-picker/locale (import {ptBR} from "react-day-picker/locale"), the same one Calendar takes. It never comes from the environment, so the server and the browser write the same text. On native, which has no react-day-picker, it also takes a code such as "pt-BR"; the object's code and weekStartsOn are read. |
| `placeholder` | `string` | strings.datePlaceholder | The text of the empty trigger. With range, strings.dateRangePlaceholder. |
| `icon` | `IconName \| false` | "calendar" | The icon at the end of the trigger; false removes it. |
| `name` | `string` | — | Sends the value with a form: yyyy-mm-dd, from the LOCAL date; a range goes as yyyy-mm-dd/yyyy-mm-dd, the ISO 8601 interval. A disabled picker is not sent. Web only: on a phone nothing sends a form. |
| `size` | `Responsive<sm \| md \| lg>` | md | The field height, the same scale as Select and Input. |
| `disabled` | `boolean` | false | The trigger does not open. |
| `id` | `string` | — | Id of the TRIGGER, which is the focusable node — it is what a <label htmlFor> points at. Inside a Field, the Field gives it one. Web only. |
| `aria-label` | `string` | — | Names the trigger when there is no visible label, and the calendar window too. With a Field, prefer the Field's label. Web only: on native use label or the Field's label. |
| `aria-labelledby` | `string` | — | Names the trigger and the calendar window by another element's id. Web only. |
| `aria-describedby` | `string` | — | Goes to the trigger. It is spelled out because this component unpacks a fixed list of props and drops anything else. Web only. |
| `aria-invalid` | `boolean \| "true" \| "false"` | — | The trigger turns red like the other fields, and a screen reader hears "invalid". Inside a Field with error it arrives on its own. Web only. |
| `className` | `string` | — | Merged onto the trigger, after the Aurea skin. Web only. |
