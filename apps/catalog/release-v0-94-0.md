# v0.94.0

Web and native match a little more. Fifteen props the native package already had now exist on the web, with the same names — justify on Tabs and SegmentedControl, your own arrows and marks, scroll on Dialog and Drawer, Skeleton sizes, image fallbacks, align on the controls, a disabled Card and more.

## Added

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

## Fixed

- **`Stepper`: the line before the third step no longer disappears on narrow screens.** Below 640 wide, an old rule hid the connector that reaches the third step of every `Stepper`, left over from when the steps wrapped onto two rows. The steps always sit on one row now.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.94.0 @aurea-uds/core@0.94.0 @aurea-uds/fonts@0.94.0 @aurea-uds/icons@0.94.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.94.0
```
