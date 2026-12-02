# v0.98.0

Anchored badges take the size you ask for; SearchField draws its own clear button in every browser; key symbols get a name for screen readers; and a few measurements move to what most design systems do.

## Breaking (types)

- **`searchClear`**, a new phrase in the web `AureaStrings` ("Clear search"). If you build the whole `AureaStrings` object by hand, add it.

## Fixed

- **Anchored `Badge` (and `Chip`) honour `size`.** An anchored badge used to be 16px whatever size you asked for. Now, with `size` set, `sm` is 16, `md` 28 and `lg` 32 — the same as on native — and a single digit is a circle. Without `size`, it stays the 16px counter it always was.
- **`SearchField` has its own clear button.** It used to be the browser's: Firefox drew none, and Chrome and Safari each drew their own. Now, with text in the field, an Aurea clear button ("Clear search") appears in every browser. It stays out of the Tab order; from the keyboard, Escape clears. Clearing goes through your `onChange`, so a controlled field empties too, and the focus returns to the field.
- **Key symbols have a name for screen readers** (`Kbd`, and the shortcuts in `Button`, `ListBox` and `CommandPalette`): "⌘K" is read "Command K". Nothing changes on screen.

## Changed

- **Disabled buttons use the disabled token, 0.5** (was 0.45): web `Button` and the unavailable `NavList` row; on native, `Button`, `IconButton`, the pressable `Card` and `PressableFeedback`.
- **`AvatarGroup`**: avatars overlap by 8 (was 9), and the "+N" uses the avatar's initials size (14 at medium, growing with the avatar; was 12).
- **`ConfirmDialog` is as wide as `Dialog`**: 448 on the web (was 420), 560 on native (was 420).
- **On phones, `Dialog` and `Drawer` keep their padding** (24; was 20 below 640), **and a side `Drawer` no longer fills the screen**: it keeps its `min(20rem, 85vw)`, with the page visible beside it.

## Includes v0.97.0

### Changed

- **The native `DropdownMenu` item is a capsule**, like the one-line web menu item (it had a 16 corner). The label still sits 16 from the edge, as on the web. The submenu panel keeps its 16 corner.

## Includes v0.96.0

Every movement uses the spring and duration tokens. With reduced motion turned on, nothing moves. At rest, the HTML is the same as before.

### Changed

- **`Alert` and `Banner` open and close their height.** An alert that appears after the person has interacted with the page opens with the smooth spring; content already on the page when it loads does not "appear". Dismissed with the close button, it closes its height, its opacity and the gap in its stack with the firm spring, and only then calls `onDismiss`, so whatever is below moves up instead of jumping. If your app keeps the alert, it returns to how it was. When an alert changes tone (from "saving" to "saved"), the new icon grows out of a blur and the text rises. ⚠ `onDismiss` now arrives after the spring (about 350 ms); with reduced motion it is immediate, as before.
- **The `Banner` close button is the `CloseButton`**, the same circle as the `Alert`. It was the small ghost `IconButton`.
- **Native `Alert`:** dismissed, it closes its height with the firm spring before `onDismiss`; when it changes tone, the icon grows and the text rises (no blur: the device has none).
- **Single-choice `ToggleGroup`:** the selected background slides from the previous button to the new one with the firm spring, like the `SegmentedControl`. With `multiple` or `detached`, nothing changes.
- **`ButtonGroup`:** in a group without a background (ghost buttons), the hover background slides from button to button. In attached groups (`ButtonGroup` and `ToggleGroup`), pressing sinks the button's content (the group still does not shrink), and the divider next to the hovered button fades out.
- **Toasts (`useToast`):** they rise from 0.96 with the smooth spring instead of entering from off-screen; the stack fans out with the same spring; they leave faster than they enter. The check of a success toast and of "Link copied" draws itself from left to right (right to left in right-to-left pages).
- **Native `Toast`:** rises from 0.96 with the smooth spring; the success check is revealed by a sliding cover (position only, so it runs on the device's animation driver).
- **"Link copied" from `Button share` stays 2 s** (was 1.5 s), on the web, in `aurea.js` and on native — the same as the `CodeBlock` "copied" message.
- **`Accordion`:** the height opens with the smooth spring, without overshooting, and closes with the firm one, in browsers that can animate to the content height (`interpolate-size`: today Chrome and Edge); elsewhere it opens at once, as before. The answer of an item the person opens moves down 6 px out of a blur, in every browser. The horizontal accordion does not change.
- **`Collapsible`:** the height opens with the smooth spring and closes with the firm one; the section moves down out of a blur.
- **Native `Accordion`:** the answer opens and closes its height (it used to only fade in over 200 ms), moving down 6 and fading in. While closing, it leaves the screen reader at once and the screen when the spring ends.

### Fixed

- **The native `Toast` entrance never played.** While the device had not yet answered whether reduced motion was on, the toast was shown in full, and by the time the answer arrived there was nothing left to animate. It now waits for the answer.

## Includes v0.95.0

### Changed

- **Label to control: 8** (was 7) in `Field`, on web and native.
- **Field to field: 16** (was 20) in `Form`, on web and native.
- **`NumberField` fills the available width**, like every other field, with the number still centred (it was a fixed 64). 64 is now the minimum. On native the field stretches by default; `fullWidth` is still accepted and changes nothing. If you placed a `NumberField` in a row expecting it to hug its content, give it a container with the width you want.
- **`Textarea` starts 64 tall** (was 104). It still shows the browser's two rows.
- **Menus**: the item icon sits 8 from the label (was 10); the menu is as wide as its content, at least 128 and never wider than the screen (it went from 200 to 320); section titles are 14 in medium weight (were 12 in semibold).
- **The "nothing found" message** in the `Combobox` list has 6 above and below and 8 on the sides (was 12 and 10).
- **`Combobox` keeps room for one button** when only the arrow is showing (it always kept room for two). The clear button still appears only when there is text or a value, and then there is room for both.
- **`Popover` is as wide as its content**, never wider than the screen (it went from 220 to 360). Title to content: 8 (was 10). On native, title to body is 8 as well (was 4).
- **A `Tooltip` with an arrow sits 10 from its trigger** (was 8). Without an arrow it stays at 4.
- **Native `Field` keeps the hint on screen when there is an error** (it used to hide it), as on the web. The screen reader hears both, the error first.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.98.0 @aurea-uds/core@0.98.0 @aurea-uds/fonts@0.98.0 @aurea-uds/icons@0.98.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.98.0
```
