# DateField

DateField is a date typed in parts — day, month and year, in the order of the language. Each part takes focus; the arrows step it and the number rolls, and a full part moves on to the next. For a date picked on a calendar, DatePicker.

## Usage

```tsx
import {DateField} from "@aurea-uds/react";
```

```tsx
import {DateField, Field} from "@aurea-uds/react";

export function Example() {
  return (
    <Field label="Date of birth">
      <DateField defaultValue={new Date(1990, 4, 21)} name="birth" />
    </Field>
  );
}
```

- Each part is a spinbutton: ArrowUp and ArrowDown step it and wrap, Home and End go to the ends, Backspace erases.

- Typing fills the part and moves on when it is full; ArrowLeft and ArrowRight move between the parts.

- The order, the separators and the part names come from locale. Without it, English.

- onChange gets the date once the three parts are filled, and null when one is erased. name sends yyyy-mm-dd.

- Inside a Field, the label names the group and the error turns it red, like every other field.

## Examples

### Another language

The parts follow the order of the language: day, month and year in Brazilian Portuguese.

```tsx
import {DateField, Field} from "@aurea-uds/react";

export function Example() {
  return (
    <Field label="Vencimento">
      <DateField locale="pt-BR" defaultValue={new Date(2026, 11, 3)} />
    </Field>
  );
}
```

### With an error

Inside a Field with error, the field turns red and the error is read with it.

```tsx
import {DateField, Field} from "@aurea-uds/react";

export function Example() {
  return (
    <Field label="Expiry date" error="Enter the expiry date">
      <DateField />
    </Field>
  );
}
```

### Sizes

The field height, on the same scale as Input. md is the default.

```tsx
import {DateField, Field} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Field label="Small">
        <DateField size="sm" defaultValue={new Date(2026, 7, 12)} />
      </Field>
      <Field label="Medium">
        <DateField defaultValue={new Date(2026, 7, 12)} />
      </Field>
      <Field label="Large">
        <DateField size="lg" defaultValue={new Date(2026, 7, 12)} />
      </Field>
    </>
  );
}
```

### Disabled

No part takes focus.

```tsx
import {DateField, Field} from "@aurea-uds/react";

export function Example() {
  return (
    <Field label="Start date">
      <DateField defaultValue={new Date(2026, 7, 12)} disabled />
    </Field>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `Date \| null` | — | The date (controlled). null is empty. undefined clears it too once your app has sent a value; if your app never sent one, the field keeps what was typed in it. While the person types, the field keeps what they write. If your app answers with a different date (a limit, a refusal), the form sends your value and the field shows it when focus leaves; after the arrow keys, Home or End it shows at once, unless your answer is empty: then it shows when focus leaves. A change your app makes on its own while the person is still in the field may also show only then. To refuse or correct a change, set a value that differs from the one you have, or a new Date object: if you leave it exactly as it was, the field cannot tell and keeps what is typed. When you switch to another record, give the field a key for that record, so nothing typed in the previous one stays. |
| `defaultValue` | `Date \| null` | — | The starting date when you do not control it. |
| `onValueChange` | `(date: Date \| null) => void` | — | Called with the date once day, month and year are all filled, and with null when one of them is erased. Like the browser's date input, it is called on each digit of the year, so it receives the years 2, 20 and 202 before 2026; the year is the one on screen, and two digits are not expanded (26 is the year 0026). While any part is being typed, the screen keeps what was typed (a day up to 31 in any month) and the app and the form get a date that exists (31 April arrives as the 30th); the day settles when the year gets its four digits, when focus leaves the field, or on the first up or down arrow, so 29 February 2024 stays 29 and 29 February 2023 ends at 28. When your app changes the value on its own to a date the field did not send, what was being typed starts over. |
| `onChange` | `(date: Date \| null) => void` | — | Deprecated: use `onValueChange`. Still works, as an alias; with both, both run. |
| `locale` | `string` | "en-US" | The language: the order of the parts, the separators and the name of each part. |
| `size` | `"sm" \| "md" \| "lg"` | "md" | The field height, the same scale as Input. Accepts a responsive object. |
| `disabled` | `boolean` | false | No part takes focus or changes. |
| `name` | `string` | — | Sends the value with the form, in a hidden input. Empty while a part is missing, except when your app answers with a date: the form then carries yours. A disabled field is not sent. |
| `aria-invalid` | `boolean` | false | The invalid look, the same as the other fields. Inside a Field with error it arrives on its own. |
| `aria-label` | `string` | — | The name of the group when there is no Field around it. |
| `id` | `string` | — | Id of the group of parts. |
| `className` | `string` | — | Merged onto the group, after the Aurea skin — your class wins on a tie. |
| `aria-labelledby` | `string` | — | Names the group by another element. Inside a Field it arrives on its own, pointing at the Field label. |
| `aria-describedby` | `string` | — | The hint and the error read after the name. Inside a Field it arrives on its own. |
