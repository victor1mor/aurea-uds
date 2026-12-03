# v0.102.0

Content pieces move with the spring tokens, the Carousel stops with the current photo in the middle and blurs its edges, every card gets the small surface shadow, and native gains Card lift.

## Changed

On the web, only the change moves: at rest the HTML is the same as before, and with reduced motion nothing moves.

- `Badge` and `Chip`: the new text rises (only the letters that change) and the width follows with the smooth spring; the count rolls to the new number; an anchored badge (`anchor`) shrinks away and grows back in from its corner.
- `Avatar`: a photo that was still loading comes in out of a blur; a photo from the cache appears as always.
- `AvatarGroup`: a person who joins grows in; a person who leaves opens the gap, and the others move to their new place.
- `Card variant="interactive"`: under the pointer it lifts with the firm spring and the media inside zooms in a little (1.04); with reduced motion the media does not grow.
- `Carousel`: the slides entering and leaving the view shrink a little and fade; the current dot stretches into a pill (`--space-5`).
- `MediaPlayer`: the play icon swaps out of a blur, and a new video fades in.
- `MessageList`: a new message rises and grows from the bottom corner on its own side (only the bubble moves).
- `MessageComposer`: the "replying to" strip (and the attachments strip) opens its height with the smooth spring.
- `CodeBlock` with `maxLines`: expanding and collapsing move the height with the smooth spring, and the button text changes; "copied" draws only the check.
- **The `Carousel` stops with the current slide in the middle, whole** (slides snap to the center; the first and last keep the spare room on the outside). The lit dot and the arrows measure center to center. With full-width slides, nothing changes on screen.
- **The `Carousel` edges blur instead of cutting hard**, only on the side that still hides slides: the edge fades on a soft curve and a band of up to 40 (`--space-10`, never wider than the neighbor that peeks in) blurs by `--space-1`. It follows the scroll with no script; where the browser lacks scroll-driven animations, the edge is cut as before. It works in both writing directions.
- **Every card has the small surface shadow** (`--shadow-sm`, the same as fields), on web and native, in both themes and every brand. `inset`, `outline` and the brand card stay without it; the native `raised` keeps the large one. The top `accent` stroke adds to the shadow.
- **Native, motion:** `Badge` (the text, the count and the width; the anchored badge shrinks away and grows back in) and `Avatar` (a slow photo fades in), with the `t` springs and durations; with reduced motion nothing moves.

## Added

- **Web `Card variant="brand"`**: the brand card with the native name. `fill="brand"` keeps working as an alias. Nothing changes on screen.
- **Native `Card lift`**: a pressable card that, under the finger, lifts 4 with the firm spring and gets the medium shadow instead of shrinking (the pair of the web `lift`); with reduced motion, only the shadow.
- **Web `Gallery minTileWidth`** (the native name): the minimum width of each tile, as a number (pixels) or a CSS length; without it, the usual 8rem.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.102.0 @aurea-uds/core@0.102.0 @aurea-uds/fonts@0.102.0 @aurea-uds/icons@0.102.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.102.0
```
