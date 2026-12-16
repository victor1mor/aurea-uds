# v0.116.0

The native DatePicker opens Aurea's own calendar and time picker in the browser, and the elastic Slider stretches in Firefox.

## Fixed

- `@aurea-uds/native/system`: in the browser, the `DatePicker` opens Aurea's own calendar or time picker in a panel attached to the trigger, instead of an invisible browser field laid over it. The trigger is a single Tab stop with a visible focus ring. The calendar supports the arrow keys, Home and End, PageUp and PageDown, Enter, Escape (focus returns to the trigger), minimum and maximum dates and right-to-left text. The time picker has hour and minute columns (minutes in steps of 5) and AM/PM on a 12-hour clock, and picking the minute closes it. On Android and iPhone the system dialog is unchanged.
- `@aurea-uds/react`: the elastic `Slider` now stretches in Firefox, and releasing the pointer outside the slider ends the drag.
- `@aurea-uds/core/js`: the plain-HTML `Toolbar` only restores the "More" button's `aria-expanded` if it still holds the value the toolbar set, and it respects a `max-inline-size` you set yourself (another value or `!important`) when it measures again.
- `@aurea-uds/react`: the `DataGrid` type declarations no longer depend on how your package manager laid out the installed packages. The feature types are now written with names from `@tanstack/react-table`, and the filter names you can use are unchanged.
- `@aurea-uds/core`: the month arrows of the `Calendar` are now the size of a day cell, so they meet the 24 × 24 minimum touch target on narrow screens.
- `@aurea-uds/react`: the `DependencyGraph` no longer zooms out below 0.45 when it opens or fits the screen, so each node stays at least 24 tall; a map that does not fit can be dragged, and the zoom buttons still go down to 0.1.
- `@aurea-uds/react`: the `LogStream` can receive keyboard focus, so a scrolling log can be scrolled without a mouse.
- `@aurea-uds/react`: the narrow bar of the `AppShell` (no `topbar`, below 1024) is a `<header>`, so the brand in it sits inside a page landmark.

## Changed

- `@aurea-uds/tokens`: the package description now says the token file follows DTCG with Aurea's reference profile (references resolve by theme, brand and density). No values change.

## Site

- The footer, "Back to top" and "Expand code" use the `Button`; the Hooks page code uses the `CodeBlock`; and an address that does not exist shows a page with the site header and two ways back.
- A popover opened inside an example box now fits in it: the box grows while the popover is open and shrinks back when it closes.
- The error message in the `DatePicker`, `Combobox` and `MultiCombobox` examples is referenced only while it is on screen.
- Pages load less: the graph layout engine loads only on the `DependencyGraph` page, and the code editor only on the pages that use it.
- The `Badge` examples "ring" and "A count that empties" sit in the middle of their box; in the second, the bell stays put when the text changes.
- New examples: on and off (`pressed`) for the native `Button`, `LinkButton` and `ThemeToggle`; the collapse button in every layout on the `AppShell` page; and the icon-only `Toolbar` built with `ToolbarButton`.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.116.0 @aurea-uds/core@0.116.0 @aurea-uds/fonts@0.116.0 @aurea-uds/icons@0.116.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.116.0
```
