# v0.92.0

A theme inside a theme now picks the right colours, overlapping avatars stay apart, and hand-written measurements become tokens.

## Fixed

- **A theme inside a theme.** Theme rules only looked two levels up. In dark → light → dark, the innermost region took the light rules, and a field inside a card there took the card's colour and disappeared into it. `Card variant="contrast"`, which is itself the dark theme, also took the light rules of the page around it, so a field inside it disappeared on an ordinary light page. Theme rules now follow the nearest theme (the element's own or an ancestor's), up to four themes deep, and the system-theme copies no longer reach an element that has its own theme. Light → dark → light, which was already right, does not change.
- **Overlapping `AvatarGroup` photos stay apart.** The border between avatars is transparent, so photos of the same colour, or initials on the same grey, merged into one block. Each avatar covered by the next one now gets a transparent 2-pixel cut around it, made with a mask, so the avatars separate on any background without drawing a line. It works right to left too. Size and overlap do not change. Web only: `AvatarGroup` does not exist on native.
- **Hand-written measurements that have a token of the same value now use the token** in the core stylesheet: spacing from 2 to 20 uses `--space-*`, 1-pixel borders and dividers use `--border-width`, and the 999 and 6 radii use `--radius-control` and `--radius-xs`. Nothing changes on screen at the default text size. If the browser's text size is larger than the default, these spaces now grow with it, like the other spacing tokens.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.92.0 @aurea-uds/core@0.92.0 @aurea-uds/fonts@0.92.0 @aurea-uds/icons@0.92.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.92.0
```
