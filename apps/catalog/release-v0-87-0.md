# v0.87.0

Native Tabs get the full 44 touch height, the native Switch thumb moves on the motion tokens, and twelve hand-written native numbers become tokens of the same value. Also ships v0.86.0, with phone density, small text on the type scale, the visible app height and the drawer over a dialog.

## Fixed

- **Native `Tabs` (the capsule list) have a 44 touch height.** Only the 36 capsule used to respond, while the row was 44: the 4 above and below belonged to the track, outside the tab. That padding now sits inside the pressable tab, and the painted capsule is an inner view, so the look is the same and both the finger and the screen reader get the full height. `secondary` tabs are unchanged.
- **The native `Switch` thumb moves on the motion tokens**: `durationBase` and `easeStandard`, the same as the web switch. It used a hand-written 160 ms with the default curve.

## Changed

- **Twelve hand-written numbers in the native package are now the token with the same value.** Nothing changes on screen: the dialog padding and title spacing, the bottom sheet and search handle, the BottomNav icon slot, the status dot, the field label gap and the progress bar height.

## Includes v0.86.0

### Fixed

- **On phones, the density changes the card padding.** Below 40em, the core set `--card-pad` and `--section-gap` on `:root` and overrode a density written on the root element: compact and spacious both came out at 16. The phone rule now applies only when the root has no `data-density`: compact 12, comfortable 16, spacious 20. A density set on a container already worked and is unchanged.
- **Small text follows the type scale.** The small brand name (`.brand small`), the documentation sidebar group title (`.doc-nav`), the icon name (`.icon-tile`) and the video time on phones (`.media-time`) were 11px; the eyebrow (`.eyebrow`), `CodeBlock` and `LogStream` were 12px. All of them now use `--text-xs` (12px): the 11px ones grow by one pixel, and all of them grow with large text (`data-text="lg"`, 14px).
- **The app shell measures the visible height.** `AppShell`, the sticky heights of `Sidebar` and `TableOfContents` used `100vh`, which on phones is the screen without the browser bar, so the end of the sidebar could hide behind it. They now use `100dvh`, as `Dialog` and `Drawer` already did. Nothing changes on desktop.
- **A drawer opened from a dialog sits in front of it.** `--z-drawer` was 60, below `--z-modal` (80), so a drawer opened from inside a `Dialog` was hidden behind it. The token is now 80, the dialog layer, and whatever opens later is in front (document order), as menus and popovers already were.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.87.0 @aurea-uds/core@0.87.0 @aurea-uds/fonts@0.87.0 @aurea-uds/icons@0.87.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.87.0
```
