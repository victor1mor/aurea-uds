# v0.99.0

Text fields come alive. The help and error lines of Field open and close their height, NumberField digits roll, OTPField characters rise and the row shakes on error, and the PasswordField eye draws its slash. Web fields also get the native names disabled and size.

Every movement uses the spring and duration tokens. With reduced motion turned on, nothing moves. At rest, the HTML is the same as before.

## Changed

- **`Field` help and error lines open and close their height** (web and native). An error that appears after the person has interacted opens its line with the smooth spring, and the field below moves down with it instead of jumping; a line that goes away closes its height before it leaves the page. An error already on the screen when the page loads does not move. When the message changes, only the new words rise in.
- **`NumberField` digits roll** (web and native) toward the side the number moved, when the buttons, the arrow keys, the wheel or the drag change it. Typing never rolls, and the screen reader hears the field, which does not change.
- **`OTPField`** (web and native): the typed character rises into its box; a pasted code rises in a wave, left to right; with `mask`, nothing rises. When the error appears, the row shakes once.
- **The `PasswordField` eye is one drawing** (web and native). Showing the password draws a slash over the eye with the smooth spring; hiding it erases the slash quickly. On the web the slash cuts the eye; on native it lies on top. The `eye-slash` glyph is no longer used: on native, your `icons` only needs `eye`.

## Added

- **`Field` (web) accepts `disabled` and `size`**, the native names. They reach the control the `Field` names (`size` does not reach `Range`); what the control says itself wins.
- **`InputGroup` (web) accepts `disabled` and `size`.** `disabled` turns off the field in the middle and the buttons in the addons (an element that is a `<button>` or has `onClick`, `onPress` or `href`); text and icons stay. `size` is the step of the field in the middle.
- **`NumberField` (web) accepts `size`** (`sm`, `md`, `lg`): the height and the letter size of the field and both buttons. Inside a `Field` with `size`, it arrives on its own.
- **`PasswordField` (web) accepts `leading` and `formatOnBlur`**, as on native. `formatOnBlur` already worked; it was missing from the type.

## Fixed

- **The web `PasswordField` eye could still be pressed when the field was disabled.** It now turns off with the field.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.99.0 @aurea-uds/core@0.99.0 @aurea-uds/fonts@0.99.0 @aurea-uds/icons@0.99.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.99.0
```
