# OTPField

One box per character, for a verification code the user types or pastes.

## Usage

```tsx
import {OTPField} from "@aurea-uds/react";
```

```tsx
import {OTPField} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <OTPField length={4} label="Verification code" />
      <OTPField length={6} groupSize={3} label="Verification code, in two groups" />
    </>
  );
}
```

## Examples

### Variants

primary is the field on the page; secondary is the one inside a card or a dialog, a step darker.

```tsx
import {OTPField} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <OTPField length={6} variant="primary" label="Code, primary" />
      <OTPField length={6} variant="secondary" label="Code, secondary" />
    </>
  );
}
```

### With an error

Inside a Field with error, every box turns red, adds the label to its name and reads the message. Outside a Field, pass aria-invalid.

```tsx
import {Field, OTPField} from "@aurea-uds/react";

export function Example() {
  return (
    <Field label="Verification code" error="That code did not match">
      <OTPField length={6} defaultValue="123" />
    </Field>
  );
}
```

### Required, hidden and turned off while checking

required keeps the form from going without the code; mask hides the digits like a password; disabled holds the boxes while the code is checked. Type six digits and verify.

```tsx
import {type FormEvent, useState} from "react";
import {Button, OTPField, Switch} from "@aurea-uds/react";

export function Example() {
  const [code, setCode] = useState("");
  const [hidden, setHidden] = useState(true);
  const [checking, setChecking] = useState(false);
  const verify = (event: FormEvent) => {
    event.preventDefault();
    setChecking(true);
    setTimeout(() => setChecking(false), 1500);   // your own request
  };

  return (
    <form onSubmit={verify}>
      <OTPField length={6} label="Verification code" required mask={hidden} disabled={checking}
        value={code} onValueChange={setCode} />
      <Switch label="Hide the code" checked={hidden} onCheckedChange={setHidden} />
      <Button type="submit" variant="primary" loading={checking}>Verify</Button>
    </form>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `length` | `number` | — | REQUIRED. How many characters the code has. Without it the field cannot know when it is complete. |
| `value / defaultValue` | `string` | — | Controlled or uncontrolled. The whole code as one string, not one value per box. |
| `onValueChange` | `(value: string) => void` | — | Fires on every character, including when a full code is pasted at once. The typed character rises into its box; a pasted code rises in a wave, left to right. With mask, nothing rises. With reduced motion, nothing moves. When focus moves from one box to another, the focus ring glides from the old box to the new one with a spring. |
| `mask` | `boolean` | false | Hides the characters, the way a password does. |
| `groupSize` | `number` | — | The dash between groups: one every groupSize boxes (3 for a 6-digit code). Drawing only — the screen reader goes box by box. |
| `variant` | `"primary" \| "secondary"` | "primary" | secondary gives the boxes the neutral background of the secondary Input, for a field inside a card. |
| `label` | `string` | — | Accessible name of the group — what the code is for. |
| `disabled / required` | `boolean` | false | Standard form states, forwarded to every box. required is web only: on a phone nothing sends a form. |
| `aria-invalid` | `boolean \| "true" \| "false"` | — | Every box turns red like the other fields, and a screen reader hears "invalid" on each one. Inside a Field with error it arrives on its own. Web only. When the error appears, the row shakes once (not with reduced motion). |
| `aria-labelledby` | `string` | — | Every box adds the label it points to before its own name ("Verification code Digit 1"). Inside a Field it arrives on its own, pointing at the Field label. Web only. |
| `aria-describedby` | `string` | — | Goes to every box. Inside a Field it arrives on its own, pointing at the hint and the error message. Web only. |
| `className` | `string` | — | Merged onto the outermost element, after the Aurea skin — your class wins on a tie. Web only. |
| `id` | `string` | — | Id of the focusable control, which is what a <label htmlFor> has to point at. Generated when you do not pass one. Web only. |
