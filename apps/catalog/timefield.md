# TimeField

TimeField is a time typed in parts — hour and minute, and AM/PM when the language uses it. The arrows step a part and the number rolls: a later time comes up from below, an earlier one down from above.

## Usage

```tsx
import {TimeField} from "@aurea-uds/react";
```

```tsx
import {Field, TimeField} from "@aurea-uds/react";

export function Example() {
  return (
    <Field label="Alarm">
      <TimeField defaultValue="07:30" name="alarm" />
    </Field>
  );
}
```

- The value is hh:mm in 24 hours, the same as Input type="time", whatever clock is shown.

- hourCycle forces the 12-hour or the 24-hour clock; without it, the one the language uses.

- Each part is a spinbutton: the arrows step and wrap, typing fills and moves on, Backspace erases.

- On the AM/PM part, typing A or P picks it.

- Inside a Field, the label names the group and the error turns it red.

## Examples

### The 24-hour clock

hourCycle={24} drops the AM/PM part.

```tsx
import {Field, TimeField} from "@aurea-uds/react";

export function Example() {
  return (
    <Field label="Departure">
      <TimeField hourCycle={24} defaultValue="18:45" />
    </Field>
  );
}
```

### With an error

Inside a Field with error, the field turns red and the error is read with it.

```tsx
import {Field, TimeField} from "@aurea-uds/react";

export function Example() {
  return (
    <Field label="Pickup time" error="Choose a time">
      <TimeField />
    </Field>
  );
}
```

### Sizes

The field height, on the same scale as Input. md is the default.

```tsx
import {Field, TimeField} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Field label="Small">
        <TimeField size="sm" defaultValue="09:00" />
      </Field>
      <Field label="Medium">
        <TimeField defaultValue="09:00" />
      </Field>
      <Field label="Large">
        <TimeField size="lg" defaultValue="09:00" />
      </Field>
    </>
  );
}
```

### Turned off by another choice

disabled: no part of the field takes focus or changes. Here All day turns the time off; turn it on and off.

```tsx
import {useState} from "react";
import {Field, Switch, TimeField} from "@aurea-uds/react";

export function Example() {
  const [allDay, setAllDay] = useState(false);

  return (
    <>
      <Switch label="All day" checked={allDay} onCheckedChange={setAllDay} />
      <Field label="Starts at">
        <TimeField defaultValue="09:30" disabled={allDay} name="starts" />
      </Field>
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string \| null` | — | The time as hh:mm in 24 hours, the same value as Input type="time" (controlled). null (or an empty string) is empty. undefined clears it too once your app has sent a value; if your app never sent one, the field keeps what was typed in it. While the person types, the field keeps what they write. If your app answers with a different time (a limit, a refusal), the form sends your value and the field shows it when focus leaves; after the arrow keys, Home or End it shows at once, unless your answer is empty: then it shows when focus leaves. A change your app makes on its own while the person is still in the field may also show only then. If you leave the value exactly as it was, the field cannot tell and keeps what is typed. When you switch to another record, give the field a key for that record, so nothing typed in the previous one stays. |
| `defaultValue` | `string \| null` | — | The starting time when you do not control it. |
| `onValueChange` | `(time: string \| null) => void` | — | Called with hh:mm once hour and minute are filled, and with null when one of them is erased. It is called on each digit: on a 24-hour clock, typing 10 over 14:30 sends 01:30 before 10:30. |
| `onChange` | `(time: string \| null) => void` | — | Deprecated: use `onValueChange`. Still works, as an alias; with both, both run. |
| `hourCycle` | `12 \| 24` | the language's | Forces the 12-hour clock (with AM/PM) or the 24-hour one. |
| `locale` | `string` | "en-US" | The language: the order of the parts, the separators and the name of each part. |
| `size` | `"sm" \| "md" \| "lg"` | "md" | The field height, the same scale as Input. Accepts a responsive object. |
| `disabled` | `boolean` | false | No part takes focus or changes. |
| `name` | `string` | — | Sends the value with the form, in a hidden input. Empty while a part is missing, except when your app answers with a time: the form then carries yours. A disabled field is not sent. |
| `aria-invalid` | `boolean` | false | The invalid look, the same as the other fields. Inside a Field with error it arrives on its own. |
| `aria-label` | `string` | — | The name of the group when there is no Field around it. |
| `id` | `string` | — | Id of the group of parts. |
| `className` | `string` | — | Merged onto the group, after the Aurea skin — your class wins on a tie. |
| `aria-labelledby` | `string` | — | Names the group by another element. Inside a Field it arrives on its own, pointing at the Field label. |
| `aria-describedby` | `string` | — | The hint and the error read after the name. Inside a Field it arrives on its own. |
