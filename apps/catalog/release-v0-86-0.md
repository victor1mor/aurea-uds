# v0.86.0

On phones, the density changes the card padding; small text follows the type scale and grows with large text; the app shell measures the visible height; a drawer opened from a dialog sits in front of it.

## Fixed

- **On phones, the density changes the card padding.** Below 40em, the core set `--card-pad` and `--section-gap` on `:root` and overrode a density written on the root element: compact and spacious both came out at 16. The phone rule now applies only when the root has no `data-density`: compact 12, comfortable 16, spacious 20. A density set on a container already worked and is unchanged.
- **Small text follows the type scale.** The small brand name (`.brand small`), the documentation sidebar group title (`.doc-nav`), the icon name (`.icon-tile`) and the video time on phones (`.media-time`) were 11px; the eyebrow (`.eyebrow`), `CodeBlock` and `LogStream` were 12px. All of them now use `--text-xs` (12px): the 11px ones grow by one pixel, and all of them grow with large text (`data-text="lg"`, 14px).
- **The app shell measures the visible height.** `AppShell`, the sticky heights of `Sidebar` and `TableOfContents` used `100vh`, which on phones is the screen without the browser bar, so the end of the sidebar could hide behind it. They now use `100dvh`, as `Dialog` and `Drawer` already did. Nothing changes on desktop.
- **A drawer opened from a dialog sits in front of it.** `--z-drawer` was 60, below `--z-modal` (80), so a drawer opened from inside a `Dialog` was hidden behind it. The token is now 80, the dialog layer, and whatever opens later is in front (document order), as menus and popovers already were.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.86.0 @aurea-uds/core@0.86.0 @aurea-uds/fonts@0.86.0 @aurea-uds/icons@0.86.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.86.0
```
