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

## Includes v0.94.0

### Added

- **`Tabs` and `SegmentedControl`: `justify`** (`"start"`, the default; `"center"`; `"end"`) — where the row sits when it fits on the line. On `Tabs` only the horizontal primary row moves (the secondary row fills the line); on `SegmentedControl`, `fullWidth` wins over `justify`.
- **`SegmentedControl`: `disabled`** for the whole control: every segment dimmed, none can be chosen, and the screen reader hears them as unavailable.
- **`Stepper`: `doneIcon` and `errorIcon`** — a sprite name or your own drawing for a finished step and a step with an error, or `false` to show the number. The defaults stay `check` and `x-circle`.
- **`NavList` and `Select`: `chevron`** — your own arrow, or `false` for none. Without it, the usual arrow; the `NavList` arrow still turns around in right-to-left writing, while a drawing you pass stays as it came.
- **`Header`: `inset`** on the flush bar (`"bar"`, the usual 20; `"page"`, the 16 of the page content; `"none"`).
- **`Dialog` and `Drawer`: `scroll`** (default `true`). `false` is for content that already scrolls on its own: the body stops scrolling and hands it the remaining height, so there is only one scrollbar.
- **`Skeleton`: `width`, `height`, `radius` and `isLoading`.** Size the box without `style` — on the web as a CSS length (`"60%"`, `"3rem"`, `"var(--space-12)"`), with the corner as `"sm"`, `"control"` or `"card"`; native takes numbers — and `isLoading={false}` shows the `children` in its place. New types: `SkeletonProps`, `SkeletonRadius`.
- **`Image`: `fallback` and `fallbackIcon`** — what shows when the picture does not load, or the drawing of the stand-in (`false` for an empty box). The box keeps the `alt` as its name.
- **`Icon`: `color` and `label`.** `color` paints the drawing; `label` gives it a name for the screen reader. Without a label the icon stays decorative.
- **`Label`: `trailing`** — something at the other end of the label, such as "Optional".
- **`Checkbox`, `Radio` and `Switch`: `align`** (`"start"` or `"center"`) — where the mark sits against a label of several lines. Without it, nothing changes: the checkbox and the radio stay at the first line, the switch in the middle. New type: `ControlAlign`.
- **`Card`: `disabled`** on the interactive card: dimmed, the press does nothing and a link does not navigate, the screen reader hears it as unavailable, and it stays in the Tab order.
- **`Grid`: `minColumnWidth`**, the native name for `min` — by name, as a CSS length or as a number of pixels. `min` keeps working; with both, `minColumnWidth` wins.
- **`RadioGroup`: `indicatorPlacement="end"`** — the dot at the end of the row and the name at the start, in the list and on cards.

### Fixed

- **`Stepper`: the line before the third step no longer disappears on narrow screens.** Below 640 wide, an old rule hid the connector that reaches the third step of every `Stepper`, left over from when the steps wrapped onto two rows. The steps always sit on one row now.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.98.0 @aurea-uds/core@0.98.0 @aurea-uds/fonts@0.98.0 @aurea-uds/icons@0.98.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.98.0
```
