# v0.113.0

A new AppShell default — the sidebar from top to bottom, the collapse button and the light/dark switch in the top bar — an aligned sidebar, and the documentation site checked on every change.

## ⚠ May change the screen

- **`AppShell` has a new default.** With no arrangement props, the sidebar runs from the top to the bottom of the window with the brand at its top; the top bar sits over the content alone, with the collapse button first (it collapses to a rail of icons) and a light/dark switch last, and no line under it. With nothing for the sidebar, the arrangement is still `app`, with no sidebar. To keep the old frame: `layout="app" sidebarCollapsible={false} themeToggle={false}`; with `layout="sidebar"` and the floating sidebar, add `sidebarVariant="floating"`; if you already put a `ThemeToggle` in `topbarActions`, pass `themeToggle={false}`. See [Migration](./docs-migration.html).
- **`AppShell` with `layout="sidebar"`**: the brand lines up with the top bar, the bar's ends line up with the content card (16 from the edge, was 20), and on a phone the breadcrumb stays on the bar's one line.
- **`Sidebar`** (web): collapsed, the icons, the logo, the person and the sign-out sit on the centre of the rail; the scrolling middle gets the thin scrollbar, and the top and the bottom make room for it, so the list and the person's box end together; the person's box has the same space above and below, and the photo lines up with the logo and the icons; collapsed, the top and the bottom centre what the app puts in them.
- **`Sidebar.Toggle`** outside `AppShell` no longer hides on narrow screens (it still does inside `AppShell`, where the sidebar becomes a drawer).

## Added

- `AppShell`: `themeToggle` — the light/dark switch at the far end of the top bar, on by default.

## Fixed

- `Sidebar` (web): with the collapse button on, a `Sidebar` placed in the shell's `navigation` and the right column (`aside`) took the shell's `id` and collapsed with it. They now stay out of the sidebar's state.
- **`QRCode` accepts `qr` 0.7.** The optional peer range of `@aurea-uds/react` widens from `qr ^0.6.0` to `qr ^0.6.0 || ^0.7.0`. Apps on 0.6 need no change. The rendered code is identical on both versions.

## Site

- The documentation site is now checked on every change: its own styles may only use Aurea tokens, may not restyle Aurea components from the outside, and may not build controls by hand. Nothing changes on screen.
- The `Sidebar` examples are small apps, each with a top bar and the collapse button. The `Badge` "anchor" example holds the bell's count to the round button (`anchorShape="circle"`).
- The `AppShell` page opens with the new default; the examples of the old arrangement say `layout="app"`.
- The accessibility pages say the automated scan checks WCAG 2.0, 2.1 and 2.2, and that five of the six new 2.2 criteria have no automated rule.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.113.0 @aurea-uds/core@0.113.0 @aurea-uds/fonts@0.113.0 @aurea-uds/icons@0.113.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.113.0
```
