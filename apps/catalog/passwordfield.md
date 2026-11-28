# PasswordField

A password field with a show/hide control that announces what it does.

## Usage

```tsx
import {PasswordField} from "@aurea-uds/react";
```

```tsx
<Field label="Password">
  <PasswordField autoComplete="new-password" />
</Field>
```

## Examples

### Sizes

The control sizes; the show/hide button keeps a 44 target on touch at every size.

```tsx
<PasswordField aria-label="Password" size="sm" />
<PasswordField aria-label="Password" size="md" />
<PasswordField aria-label="Password" size="lg" />
```

### Shown from outside

visible and onVisibleChange let the app decide: one "show both passwords" box opens the password and its confirmation together, and the eye of either field still works — it calls onVisibleChange. Without visible, defaultVisible seeds it as always.

```tsx
const [visible, setVisible] = useState(false);

<Field label="New password">
  <PasswordField autoComplete="new-password" visible={visible} onVisibleChange={setVisible} />
</Field>
<Field label="Confirm password">
  <PasswordField autoComplete="new-password" visible={visible} onVisibleChange={setVisible} />
</Field>
<Checkbox label="Show both passwords" checked={visible} onChange={(e) => setVisible(e.target.checked)} />
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `size` | `Responsive<FieldSize>` | md | The system's size step. It also picks the size of the show/hide button, so the two never disagree. |
| `defaultVisible` | `boolean` | false | Starts with the password showing. Uncontrolled — the component owns the state from there, because the toggle is a gesture, not application state. |
| `visible` | `boolean` | — | Controlled: the password showing (true) or hidden. When present it rules, and the eye only calls onVisibleChange — one "show both" control can open a password and its confirmation together. The same name on native. |
| `onVisibleChange` | `(visible: boolean) => void` | — | Called with the new value when the person presses the eye — in both modes. |
