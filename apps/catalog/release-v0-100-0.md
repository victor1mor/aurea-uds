# v0.100.0

Navigation pieces move with the spring tokens, the Link focus ring gets a 12 corner, and native gains the Stepper path and bar and the large NavList.

## Changed

On the web, only the change moves: at rest the HTML is the same as before, and with reduced motion nothing moves.

- `Tabs`: the new panel slides in a little from the side of the chosen tab, fading in, and the height moves from the old one to the new one with the smooth spring.
- `Pagination`: the current page marker travels to the new page (the firm spring).
- `TableOfContents`: the line (`indicator="line"`) and the capsule (`indicator="segment"`) travel to the new heading.
- `Stepper`: when a step lights up, the line that reaches it fills in reading order, one after the other; the current dot grows a little and the check is drawn.
- `Breadcrumb`: the new crumb comes in from the side, out of a blur.
- `Sidebar`: collapsing and expanding moves the width with the smooth spring.
- `CommandPalette`: the list height follows what you type instead of jumping.
- **Native, motion:** `Tabs` (the new panel slides in and the height follows) and `Stepper` (the line fills, the current dot grows, the check is drawn), with the `t.spring` springs; with reduced motion nothing moves.
- **The current dot of the native `Stepper` is opaque:** the line behind it no longer shows through the number. The color over the page is the same.
- **The `Link` focus ring has a 12 corner** (it was 8). The new token **`--link-radius`** holds it; where the browser draws continuous corners it becomes 18, like the other corners.

## Fixed

- **With reduced motion, the `Accordion` height opens and closes at once.** Since 0.96.0 it still moved with the spring in Chrome and Edge, because the global reduced-motion rule does not reach the inside of `<details>` (`::details-content`).

## Added

- **Native `Stepper` `variant="path"` and `variant="bar"`**, with `startContent` and `endContent` — the same two layouts as the web. The step labels stay for the screen reader. There is no `href`: on native, `onPress` takes you to another screen.
- **Native `NavList` `size="lg"`** (the icon in a 40 circle tinted by the item's `tone`, larger letters) and the **current row** (`current`, announced as selected; with `currentLabel`, its badge replaces the chevron).

## Includes v0.99.0

Every movement uses the spring and duration tokens. With reduced motion turned on, nothing moves. At rest, the HTML is the same as before.

### Changed

- **`Field` help and error lines open and close their height** (web and native). An error that appears after the person has interacted opens its line with the smooth spring, and the field below moves down with it instead of jumping; a line that goes away closes its height before it leaves the page. An error already on the screen when the page loads does not move. When the message changes, only the new words rise in.
- **`NumberField` digits roll** (web and native) toward the side the number moved, when the buttons, the arrow keys, the wheel or the drag change it. Typing never rolls, and the screen reader hears the field, which does not change.
- **`OTPField`** (web and native): the typed character rises into its box; a pasted code rises in a wave, left to right; with `mask`, nothing rises. When the error appears, the row shakes once.
- **The `PasswordField` eye is one drawing** (web and native). Showing the password draws a slash over the eye with the smooth spring; hiding it erases the slash quickly. On the web the slash cuts the eye; on native it lies on top. The `eye-slash` glyph is no longer used: on native, your `icons` only needs `eye`.

### Added

- **`Field` (web) accepts `disabled` and `size`**, the native names. They reach the control the `Field` names (`size` does not reach `Range`); what the control says itself wins.
- **`InputGroup` (web) accepts `disabled` and `size`.** `disabled` turns off the field in the middle and the buttons in the addons (an element that is a `<button>` or has `onClick`, `onPress` or `href`); text and icons stay. `size` is the step of the field in the middle.
- **`NumberField` (web) accepts `size`** (`sm`, `md`, `lg`): the height and the letter size of the field and both buttons. Inside a `Field` with `size`, it arrives on its own.
- **`PasswordField` (web) accepts `leading` and `formatOnBlur`**, as on native. `formatOnBlur` already worked; it was missing from the type.

### Fixed

- **The web `PasswordField` eye could still be pressed when the field was disabled.** It now turns off with the field.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.100.0 @aurea-uds/core@0.100.0 @aurea-uds/fonts@0.100.0 @aurea-uds/icons@0.100.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.100.0
```
