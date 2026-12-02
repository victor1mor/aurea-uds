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

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.100.0 @aurea-uds/core@0.100.0 @aurea-uds/fonts@0.100.0 @aurea-uds/icons@0.100.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.100.0
```
