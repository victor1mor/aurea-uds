# PasswordField

A password field with a show/hide control that announces what it does.

## Usage

```tsx
import {PasswordField} from "@aurea-uds/react";
```

```tsx
import {Field, PasswordField} from "@aurea-uds/react";

export function Example() {
  return (
    <Field label="Password">
      <PasswordField autoComplete="new-password" />
    </Field>
  );
}
```

## Examples

### Sizes

The control sizes; the show/hide button keeps a 44 target on touch at every size.

```tsx
import {PasswordField} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <PasswordField aria-label="Password" size="sm" />
      <PasswordField aria-label="Password" size="md" />
      <PasswordField aria-label="Password" size="lg" />
    </>
  );
}
```

### Shown from outside

visible and onVisibleChange let the app decide: one "show both passwords" box opens the password and its confirmation together, and the eye of either field still works — it calls onVisibleChange. Without visible, defaultVisible seeds it as always.

```tsx
import {useState} from "react";
import {Checkbox, Field, PasswordField} from "@aurea-uds/react";

export function Example() {
  const [visible, setVisible] = useState(false);

  return (
    <>
      <Field label="New password">
        <PasswordField autoComplete="new-password" visible={visible} onVisibleChange={setVisible} />
      </Field>
      <Field label="Confirm password">
        <PasswordField autoComplete="new-password" visible={visible} onVisibleChange={setVisible} />
      </Field>
      <Checkbox label="Show both passwords" checked={visible} onChange={(e) => setVisible(e.target.checked)} />
    </>
  );
}
```

### A glyph in front, tidy on leaving

leading puts a drawing before the field, inside the same box, as on native. formatOnBlur rewrites the text when the focus leaves — here it trims the spaces a paste brings along. When the password shows, a slash draws itself over the eye; hiding erases it, faster.

```tsx
import {Field, Icon, PasswordField} from "@aurea-uds/react";

export function Example() {
  return (
    <Field label="Password">
      <PasswordField leading={<Icon name="lock" />} formatOnBlur={(text) => text.trim()} />
    </Field>
  );
}
```

### Shown from the start

defaultVisible starts with the password showing, for a new password the person is choosing; the eye still hides it.

```tsx
import {Button, Field, PasswordField} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Field label="New password" hint="Shown while you type it; the eye hides it.">
        <PasswordField defaultVisible autoComplete="new-password" />
      </Field>
      <Button type="submit" variant="primary">Save the password</Button>
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `size` | `Responsive<FieldSize>` | md | The system's size step. It also picks the size of the show/hide button, so the two never disagree. |
| `defaultVisible` | `boolean` | false | Starts with the password showing. Uncontrolled — the component owns the state from there, because the toggle is a gesture, not application state. |
| `visible` | `boolean` | — | Controlled: the password showing (true) or hidden. When present it rules, and the eye only calls onVisibleChange — one "show both" control can open a password and its confirmation together. The same name on native. The eye stays the same glyph: when the password shows, a slash draws itself over it with a spring, and hiding erases it, faster. With reduced motion it switches at once. After each change, the text resolves in from a faint blur (on native, from a fade). |
| `onVisibleChange` | `(visible: boolean) => void` | — | Called with the new value when the person presses the eye — in both modes. |
| `leading` | `ReactNode` | — | A drawing in front of the field, inside the same box — the lock, almost always. The same name as on native. |
| `formatOnBlur` | `(value: string) => string` | — | Rewrites the text when the focus leaves — trimming the spaces a paste brings, for example. Rarely right for a password itself. The same name as on native. |
