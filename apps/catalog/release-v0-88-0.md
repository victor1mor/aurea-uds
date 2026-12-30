# v0.88.0

A tap on a phone no longer leaves a piece lit with the hover color, and the breakpoints have no gap at fractional widths. On the site, the phone search button is a 44 circle with the icon centered.

## Fixed

- **A tap on a phone no longer leaves a piece lit.** Without a mouse, the browser keeps the tapped element in `:hover` until the next tap, so hover rules painted buttons, items and rows as if a pointer were still there. Every `:hover` rule now lives inside `@media (hover:hover)`: 113 rules in the core. Where a rule mixed hover with another state (keyboard focus, the item a menu highlights, the active tab, pressing, focus within), the two were split, and the other state still applies on touch. With a mouse, everything lights up as before.
- **No gap between breakpoints.** "Below 768" was `max-width:47.9375em` and "768 and up" was `min-width:48em`, so at a fractional width (767.5, with zoom or on a high-density screen) neither matched. Every "below" query is now a range (`width < 48em`), which leaves no gap: the `@media` and `@container` queries of the core, and the queries the web `AppShell` asks the screen. At 640 both rules used to apply at once; now only the larger screen's rule does. Range syntax is supported from Chrome 104, Firefox 63 and Safari 16.4, below what Aurea already requires.

## Site

- **The phone search button is a 44 circle**, the same size as the theme and menu buttons beside it, with the icon centered. It was a 38-wide capsule with the icon 3 off center, also on touch.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.88.0 @aurea-uds/core@0.88.0 @aurea-uds/fonts@0.88.0 @aurea-uds/icons@0.88.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.88.0
```
