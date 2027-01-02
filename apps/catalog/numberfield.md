# NumberField

Numeric field with decrease and increase controls, for a quantity you nudge.

## Usage

```tsx
import {NumberField} from "@aurea-uds/react";
```

```tsx
import {NumberField} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <NumberField defaultValue={1} min={0} max={99} label="Quantity" />
      
      <NumberField
        label="Price"
        name="price"
        defaultValue={1234.5}
        format={{style: "currency", currency: "BRL"}}
        locale="pt-BR"
      />
    </>
  );
}
```

## Examples

### Sizes

The field's step, as on native. The digits roll when the buttons, the arrow keys, the wheel or the drag change the number — never while typing.

```tsx
import {NumberField} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <NumberField defaultValue={8} min={0} max={99} label="Quantity" size="sm" />
      <NumberField defaultValue={8} min={0} max={99} label="Quantity" size="md" />
      <NumberField defaultValue={8} min={0} max={99} label="Quantity" size="lg" />
    </>
  );
}
```

### Drag to change

scrubbable adds a handle you pull to change the value; scrubDirection says which way. The buttons and the keys keep working.

```tsx
import {NumberField} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <NumberField scrubbable defaultValue={50} min={0} max={100} label="Opacity" scrubDirection="horizontal" />
      <NumberField scrubbable defaultValue={50} min={0} max={100} label="Opacity" scrubDirection="vertical" />
    </>
  );
}
```

### With an error

Inside a Field with error, the field turns red, is named by the label and reads the message. Outside a Field, pass aria-invalid.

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

### Required, read only and turned off, in an order

required keeps the form from going without a quantity; readOnly shows a number the person cannot change — the total follows the quantity, and its − and + stay still; disabled turns a field off until something else allows it. Fill in the quantity, turn the coupon on, and place the order.

```tsx
import {useState} from "react";
import {Button, Field, NumberField, Switch} from "@aurea-uds/react";

export function Example() {
  const [qty, setQty] = useState<number | null>(null);
  const [coupon, setCoupon] = useState(false);

  return (
    <form onSubmit={placeOrder}>
      <Field label="Quantity" required>
        <NumberField name="qty" required min={1} max={20} value={qty} onValueChange={setQty} />
      </Field>
      <Field label="Total" hint="$12 each. It follows the quantity.">
        <NumberField readOnly value={(qty ?? 0) * 12} format={{style: "currency", currency: "USD"}} locale="en-US" />
      </Field>
      <Switch label="I have a coupon" checked={coupon} onCheckedChange={setCoupon} />
      <Field label="Discount (%)">
        <NumberField disabled={!coupon} defaultValue={10} min={0} max={50} />
      </Field>
      <Button type="submit" variant="primary">Place the order</Button>
    </form>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `value / defaultValue` | `number \| null` | none | Controlled or uncontrolled. `null` means empty, which is not the same as zero. |
| `onValueChange` | `(value: number \| null) => void` | none | Fires with the parsed number, or null when the field is cleared. When the buttons, the arrow keys, the wheel or the drag change the number, its digits roll toward the side the number moved; typing never rolls, and the screen reader hears the field, which does not change. With reduced motion, nothing rolls. Holding a button repeats after 400 ms, faster at each step (from 150 ms down to 40 ms). A press that would pass a limit (the button at the limit, an arrow key, or a hold that reaches it) nudges the number a little toward the press, and it springs back; presses in a row nudge a little further. On native the button at the limit stays disabled, so the nudge comes from a hold. |
| `min / max` | `number` | none | Bounds. The engine clamps and disables the control that would cross them. |
| `step` | `number` | 1 | How much each press moves the value. |
| `format` | `Intl.NumberFormatOptions` | — | Currency, percent or unit, formatted by the platform's Intl — {style: "currency", currency: "BRL"} replaces the money-formatting library a consumer would otherwise install for this alone. The engine formats when focus LEAVES the field, which is what accessibility guidance recommends and the opposite of a live mask. |
| `locale` | `string` | the browser's | Which locale formats the number. Pass it when the value's locale is a property of the data (a price in BRL) rather than of the reader. |
| `name` | `string` | — | Form field name. It is also what makes the engine render the hidden input carrying the RAW number, so what a form submits is 1234.5 and never the formatted text. Web only: on a phone nothing sends a form. |
| `label` | `string` | none | Accessible name of the field. Use with `Field` when there is a visible label. |
| `disabled / readOnly / required` | `boolean` | false | Standard form states, forwarded to the input and to both buttons. required is web only. |
| `scrubbable / scrubDirection` | `boolean / 'horizontal' \| 'vertical'` | false / horizontal | Opt-in drag handle: pulling it changes the value, which beats forty clicks on + over a wide range. Purely additive — the two buttons, the arrow keys and Home/End are untouched, and the handle itself is aria-hidden because dragging is a pointer gesture with no keyboard equivalent to promise. The axis is a class, not a data attribute: the engine does not publish direction. On native the handle sits before the − button and is dragged by finger; readOnly hides it. |
| `aria-invalid` | `boolean \| "true" \| "false"` | — | The group turns red like the other fields, and a screen reader hears "invalid". Inside a Field with error it arrives on its own. Goes to the text field in the middle. Web only. |
| `aria-labelledby` | `string` | — | Goes to the text field in the middle. Inside a Field it arrives on its own, pointing at the Field label, so the field is named by it. Web only. |
| `aria-describedby` | `string` | — | Goes to the text field in the middle. Inside a Field it arrives on its own, pointing at the hint and the error message. Web only. |
| `size` | `Responsive<FieldSize>` | md | The field's step: the height and the letter of the field and of both buttons. The same name as on native; inside a Field with size, it arrives on its own. |
| `className` | `string` | — | Merged onto the outermost element, after the Aurea skin — your class wins on a tie. Web only. |
| `id` | `string` | — | Id of the focusable control, which is what a <label htmlFor> has to point at. Generated when you do not pass one. Web only. |
