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
| `value` | `Date \| null` | — | The date (controlled). null is empty. |
| `defaultValue` | `Date \| null` | — | The starting date when you do not control it. |
| `onChange` | `(date: Date \| null) => void` | — | Called with the date once day, month and year are all filled, and with null when one of them is erased. |
| `locale` | `string` | "en-US" | The language: the order of the parts, the separators and the name of each part. |
| `size` | `"sm" \| "md" \| "lg"` | "md" | The field height, the same scale as Input. Accepts a responsive object. |
| `disabled` | `boolean` | false | No part takes focus or changes. |
| `name` | `string` | — | Sends the value with the form, in a hidden input. Empty while a part is missing. |
| `aria-invalid` | `boolean` | false | The invalid look, the same as the other fields. Inside a Field with error it arrives on its own. |
| `aria-label` | `string` | — | The name of the group when there is no Field around it. |
| `id` | `string` | — | Id of the group of parts. |
| `className` | `string` | — | Merged onto the group, after the Aurea skin — your class wins on a tie. |
| `aria-labelledby` | `string` | — | Names the group by another element. Inside a Field it arrives on its own, pointing at the Field label. |
| `aria-describedby` | `string` | — | The hint and the error read after the name. Inside a Field it arrives on its own. |
