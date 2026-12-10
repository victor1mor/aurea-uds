# A quantity the form refused

Inside a Field with `error`, the field turns red like every other field — the border in the color of the message, and the label too — and a screen reader hears "invalid". Outside a Field, pass `aria-invalid`. The fill stays the same.

## Usage

```tsx
import {Field, NumberField} from "@aurea-uds/react";
```

```tsx
import {Field, NumberField} from "@aurea-uds/react";

export function Example() {
  return (
    <Field label="Seats" error="Pick at least one seat">
      <NumberField defaultValue={0} min={0} />
    </Field>
  );
}
```
