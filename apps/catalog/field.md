# Field

Field is the label, the help text and the error of a control, bound together. It gives one unnamed control a real <label for> and a matching id, so clicking the label focuses it and the screen reader gets a precise name. Field organises; Input is the control. That distinction is why they are two components.

## Usage

```tsx
import {Field, Input} from "@aurea-uds/react";
```

```tsx
import {Field, Input} from "@aurea-uds/react";

export function Example() {
  return <Field label="E-mail" required><Input type="email" /></Field>;
}
```

- One unnamed native control or documented Aurea control gets a real <label for> and a matching id; arbitrary wrappers become groups.

- hint and error are descriptions via aria-describedby; they never become the accessible name.

- error also marks the focal control invalid — a red field alone tells a colour-blind user nothing.

- A child with its own accessible name (label or ARIA), or several children, makes Field a named group instead of adding a second label.

- The label is required by the type. A field with no label is not a field, it is a box.

## Examples

### With hint

Label, control and help in one block. The hint explains, it does not repeat the label.

```tsx
import {Field, Input} from "@aurea-uds/react";

export function Example() {
  return (
    <Field label="Email" hint="We never share it.">
      <Input type="email" placeholder="you@example.com" />
    </Field>
  );
}
```

### With error

The error joins the hint in the accessible description and marks the control invalid. Never colour alone.

```tsx
import {Field, Input} from "@aurea-uds/react";

export function Example() {
  return (
    <Field label="Workspace slug" error="Already taken.">
      <Input defaultValue="aurea" />
    </Field>
  );
}
```

### Any control

A single unnamed control gets a real label; a control with its own accessible name stays named by itself inside the Field group.

```tsx
import {Field, Range, Select, Textarea} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Field label="Region"><Select>…</Select></Field>
      <Field label="Notes"><Textarea rows={3} /></Field>
      <Field label="Volume"><Range defaultValue={60} /></Field>
    </>
  );
}
```

### Required and disabled

State belongs to the control, not to the wrapper: Field only shows what the control already is.

```tsx
import {Field, Input} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Field label="Name" hint="Required"><Input required /></Field>
      <Field label="Plan"><Input defaultValue="Pro" disabled /></Field>
    </>
  );
}
```

### Size and disabled from the Field

size and disabled on the Field reach the control inside, as on native — the control's own value wins. When the error appears or goes away, its line opens and closes with a spring; when the message changes, only the new words rise in. With reduced motion, nothing moves.

```tsx
import {Field, Input} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Field label="Coupon" size="sm"><Input defaultValue="SPRING" /></Field>
      <Field label="Name" size="md"><Input defaultValue="Ana Prado" /></Field>
      <Field label="Notes" size="lg"><Input defaultValue="Leave at the door" /></Field>
      <Field label="Plan" disabled><Input defaultValue="Pro" /></Field>
    </>
  );
}
```

### Label beside the control

orientation="horizontal" puts the label to the left of the control — the settings-form row. The error still falls under the control, because it talks about the value.

```tsx
import {Field, Input} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Field label="Display name" orientation="horizontal"><Input defaultValue="Ana Prado" /></Field>
      <Field label="Handle" orientation="horizontal" error="Already taken."><Input defaultValue="ana" /></Field>
    </>
  );
}
```

### Labels beside the field

With orientation="horizontal", labelWidth="auto" sizes the label column to that field's own label — right for a field on its own. Fields stacked in a form line up only with a width they share, here var(--space-16), instead of the 12rem token. Edit and send either form.

```tsx
import {useState} from "react";
import {Button, Field, Input} from "@aurea-uds/react";

export function Example() {
  const [joined, setJoined] = useState(false);

  return (
    <>
      <form onSubmit={(e) => { e.preventDefault(); setJoined(true); }}>
        <Field label="Email" orientation="horizontal" labelWidth="auto">
          <Input type="email" defaultValue="kate@example.com" />
        </Field>
        <Button type="submit" variant="primary">{joined ? "Subscribed" : "Subscribe"}</Button>
      </form>
      
      <form onSubmit={save}>
        <Field label="Name" orientation="horizontal" labelWidth="var(--space-16)">
          <Input defaultValue="Kate Moore" />
        </Field>
        <Field label="City" orientation="horizontal" labelWidth="var(--space-16)">
          <Input defaultValue="Lisbon" />
        </Field>
        <Button type="submit" variant="primary">Save</Button>
      </form>
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | — | REQUIRED. This is the accessible NAME of the control, and nothing else is. Clicking it focuses the control — Field wires htmlFor to the id it gives the child, so there is no id to keep in sync. |
| `hint` | `ReactNode` | — | Help text beside the label. Announced as DESCRIPTION via aria-describedby — it is deliberately outside the name, so a screen reader says "E-mail" and not "E-mail we use it to sign you in". |
| `error` | `ReactNode` | — | Shown below the control when the value is rejected, and joined to hint in the description. Also sets aria-invalid on the control: a red border alone says nothing to a colour-blind or blind user. When it appears or goes away, its line opens or closes its height with a spring (an error already there on load does not move); when the message changes, only the new words rise in. With reduced motion, nothing moves. A word with a number in it ("8 characters" → "12 characters") rolls digit by digit instead of rising. |
| `id` | `string` | auto | The id of the CONTROL, not of the wrapper — it is what htmlFor points at. Omit it and Field generates one. An id already declared on the child wins over this. |
| `children` | `ReactNode` | — | The control. Field owns the name for a single child that does not name itself: Input, Select, Textarea, Range, Combobox, MultiCombobox. Pass a control that carries its own label, aria-label or aria-labelledby (including Switch, Checkbox and Radio), or several children, and Field becomes a named group instead — see a11y.apg. Controls with a label of their own and their own layout (NumberField, OTPField, SegmentedControl, Toggle) are not Field children. |
| `name` | `string` | — | Ties this field to a key in the Form's errors. With it, the child becomes the form's control and receives aria-invalid plus the message id; without it, Field behaves exactly as it did before — the addition is deliberately additive, because this component's semantics were paid for with an audit (AUD-0001) and are not touched to add a feature. |
| `orientation` | `Responsive<FieldOrientation>` | vertical | Label to the left of the control instead of above it — the settings-form row. It is a GRID and not a flex row on purpose: in a row the error message would become a third column beside the control, and it talks about the VALUE, so it has to fall under the control. |
| `labelWidth` | `"auto" \| string` | — | Width of the label column when orientation is horizontal. "auto" sizes it to the label; any CSS length fixes it. Without it the column is the --field-label-width token (12rem), which on a 375px phone leaves a Combobox no room for its value. |
| `description` | `ReactNode` | — | Help text that needs a sentence: it sits under the control and does not share the label's line. `hint` stays a short note beside the label. It is the reference library's Description and the `description` Checkbox already has. Joins aria-describedby in screen order: hint, description, error. It opens, closes and changes like error. |
| `required` | `boolean` | false | The red asterisk after the label (hidden from screen readers) and required on the control — which is what announces it. On native the asterisk is drawn only: React Native has no required state for the screen reader. |
| `disabled` | `boolean` | false | Disables the control inside, as on native: it reaches the one control the Field names. The control's own disabled wins. |
| `size` | `Responsive<FieldSize>` | — | The size step of the control inside, as on native: it reaches the one control the Field names (not Range). The control's own size wins. |
