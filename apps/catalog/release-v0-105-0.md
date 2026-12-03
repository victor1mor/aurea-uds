# v0.105.0

The working shimmer returns on Text with readable muted letters, Radio and Switch descriptions match Checkbox, Accordion questions are headings, and rolling numbers no longer flash a zero.

## Changed

- **`Radio` and `Switch` with a `description`** (web): the label now uses the medium weight (500), like the `Checkbox` label, instead of bold; the description is 12 with a 16 line height, in the regular weight (it was 14). `RadioGroup variant="card"` uses the same `Radio`, so it follows.
- **`Accordion` questions are headings** (web): each question now sits in an `<h3 class="accordion-title">` inside the `<summary>`, level 3, as on native. Screen readers list every question among the page headings. Nothing changes on screen: the heading takes the trigger's type, with no margin, also inside `Prose`. ⚠ If you styled `span.accordion-title` by its tag name, it is now an `h3`; the class is the same.
- **Rolling numbers** (web, in `KPI`, `Progress` and anything that rolls a number): a digit that appears (60 → 100, the "1") or that stays the same (15 → 25, the "5") showed a "0" during the roll. Every digit now starts in its own place.

## Added

- **`shimmer` on `Text`, web and native**: the "working" shimmer. Outside the band the letters are the muted text colour (`--muted-foreground`; on native, `mutedForeground`, fully opaque), so the line stays readable at 4.5:1 or more in every brand and theme, and a band in the text colour passes over them. The text announces itself as busy (`aria-busy`; on native, `accessibilityState.busy`). With reduced motion, and in Windows high contrast, the text stays still, whole, in its own colour.

## Includes v0.102.0

### Changed

On the web, only the change moves: at rest the HTML is the same as before, and with reduced motion nothing moves.

- `Badge` and `Chip`: the new text rises (only the letters that change) and the width follows with the smooth spring; the count rolls to the new number; an anchored badge (`anchor`) shrinks away and grows back in from its corner.
- `Avatar`: a photo that was still loading comes in out of a blur; a photo from the cache appears as always.
- `AvatarGroup`: a person who joins grows in; a person who leaves opens the gap, and the others move to their new place.
- `Card variant="interactive"`: under the pointer it lifts with the firm spring and the media inside zooms in a little (1.04); with reduced motion the media does not grow.
- `Carousel`: the slides entering and leaving the view shrink a little (they do not fade, so their captions stay readable); the current dot stretches into a pill (`--space-5`).
- `MediaPlayer`: the play icon swaps out of a blur, and a new video fades in.
- `MessageList`: a new message rises and grows from the bottom corner on its own side (only the bubble moves).
- `MessageComposer`: the "replying to" strip (and the attachments strip) opens its height with the smooth spring.
- `CodeBlock` with `maxLines`: expanding and collapsing move the height with the smooth spring, and the button text changes; "copied" draws only the check.
- **The `Carousel` stops with the current slide in the middle, whole** (slides snap to the center; the first and last keep the spare room on the outside). The lit dot and the arrows measure center to center. With full-width slides, nothing changes on screen.
- **The `Carousel` edges blur instead of cutting hard**, only on the side that still hides slides: the edge fades on a soft curve and a band of up to 40 (`--space-10`, never wider than the neighbor that peeks in) blurs by `--space-1`. It follows the scroll with no script; where the browser lacks scroll-driven animations, the edge is cut as before. It works in both writing directions.
- **Every card has the small surface shadow** (`--shadow-sm`, the same as fields), on web and native, in both themes and every brand. `inset`, `outline` and the brand card stay without it; the native `raised` keeps the large one. The top `accent` stroke adds to the shadow.
- **Native, motion:** `Badge` (the text, the count and the width; the anchored badge shrinks away and grows back in) and `Avatar` (a slow photo fades in), with the `t` springs and durations; with reduced motion nothing moves.

### Added

- **Web `Card variant="brand"`**: the brand card with the native name. `fill="brand"` keeps working as an alias. Nothing changes on screen.
- **Native `Card lift`**: a pressable card that, under the finger, lifts 4 with the firm spring and gets the medium shadow instead of shrinking (the pair of the web `lift`); with reduced motion, only the shadow.
- **Web `Gallery minTileWidth`** (the native name): the minimum width of each tile, as a number (pixels) or a CSS length; without it, the usual 8rem.

## Includes v0.101.0

### Changed

On the web, only the change moves: at rest the HTML is the same as before, and with reduced motion nothing moves.

- `DropdownMenu`, `ContextMenu`, `Menubar` and submenus: the menu grows from near its trigger with the spring, the items come in one after the other from top to bottom, and the background of the item under the pointer slides from one item to the next. With the keyboard it jumps, without sliding.
- `Icon` inside an icon-only button: when the icon name changes (copy → check), the old glyph turns and shrinks away while the new one turns and grows in (the firm spring). A change of weight only (the filled glyph of a selected item) does not animate.
- `Dialog` and `ConfirmDialog`: the window rises a little and grows from 0.96 to its full size (the smooth spring); it used to grow from 1.05. When the title changes, the new one rises out of a blur.
- `Drawer`: arrives with the smooth spring and settles.
- `Popover`, `HoverCard` and `Tooltip`: settle with the spring, growing from near what opened them.
- `Progress` and `ProgressCircle`: move to the new value with the firm spring, and the `Progress` number rolls along. The indeterminate bar does not change.
- `Skeleton`: the pulse lasts 2 s, and each box in a group pulses a little after the one above it.
- `EmptyState`: when the text changes, the new text rises in and the height moves to the new one.
- `NotificationCenter`: on opening, the bell swings a little and the list grows from near it.

On native, the same pieces move with the `t.spring` springs, and with reduced motion nothing moves.

- Native `DropdownMenu` and `Popover` come in with the spring, and the menu items come in one after the other. Closing stays quick.
- Native `IconButton`: the icon morphs as on the web.
- Native `Dialog` and `ConfirmDialog`: the window rises a little and grows from 0.96.
- Native `Drawer`: arrives with the smooth spring.
- Native `BottomSheet`: released past the threshold, it leaves with the speed of the finger; before it, it springs back; the backdrop lightens as the sheet goes down; and if the finger goes down and then back above where it started, the sheet rises only a little, with resistance.
- Native `Progress`: moves to the new value with the firm spring.
- Native `Skeleton`: the pulse lasts 2 s, as on the web.
- Native `EmptyState`: when the text changes, the new text rises in and the height follows.

### Added

- **`leading` and `trailing` on the web `Button`**: a free slot before and after the label (a logo, an image, a count), with the same name as on native. Aurea does not tint what goes in.
- **`framed` on the native `EmptyState`**: with `framed={false}`, the icon stands alone, without the round frame, as the web shows it by default. Without the prop nothing changes.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.105.0 @aurea-uds/core@0.105.0 @aurea-uds/fonts@0.105.0 @aurea-uds/icons@0.105.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.105.0
```
