# v0.95.0

Fourteen measurements of fields, menus and small popups now follow what most design systems do. Spacing comes from the existing tokens.

## Changed

- **Label to control: 8** (was 7) in `Field`, on web and native.
- **Field to field: 16** (was 20) in `Form`, on web and native.
- **`NumberField` fills the available width**, like every other field, with the number still centered (it was a fixed 64). 64 is now the minimum. On native the field stretches by default; `fullWidth` is still accepted and changes nothing. If you placed a `NumberField` in a row expecting it to hug its content, give it a container with the width you want.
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
pnpm add @aurea-uds/react@0.95.0 @aurea-uds/core@0.95.0 @aurea-uds/fonts@0.95.0 @aurea-uds/icons@0.95.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.95.0
```
