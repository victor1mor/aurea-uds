# v0.115.0

The horizontal Toolbar stays on one line and moves what does not fit into a More menu, the step bar gets 44-pixel touch targets, and every component variation on the site now has a working example.

## Breaking (types)

- `toolbarMore` is a new key in `AureaStrings` ("More"). If you build the whole strings object yourself, add it.
- `Sidebar.Toggle` and `AppShell.SidebarToggle` no longer accept `href`, `target`, `rel`, `download`, `fullWidth`, `grow`, `keepWidth` or `loading`. The collapse button is not a link, does not stretch and does not show a busy state. Use `IconButton` or `Button` for those.
- `IconButton` and `CloseButton` no longer accept `keepWidth`; `ThemeToggle` no longer accepts `keepWidth` or `grow`. They had no effect on a round button.
- Native: `IconButton` and `ThemeToggle` no longer accept `onHoldConfirm`, `holdDuration` or `holdConfirmed`. They had no effect: the press acted at once.
- Native: `Textarea` no longer accepts `multiline` or `secureTextEntry`. It is always multi-line; use `Input` for one line and `PasswordField` for passwords.

## Changed

- The horizontal `Toolbar` always stays on one line. Buttons that do not fit move, from the end, into a "More" menu that lists each one with its icon and name; they come back when there is room. The button appears only when something has moved. A toggle button becomes a checkable menu item, and arrow keys skip the hidden buttons. The vertical `Toolbar` is unchanged. `@aurea-uds/core/js` does the same for plain-HTML toolbars; `data-more-label` names the button.
- `Stepper` with `variant="bar"`: each step has a 44-pixel touch target (the visible bar stays 12 pixels tall). On narrow screens the bar moves to its own line under the title and the count, on web and native.

## Fixed

- The buttons of a `Toolbar` with `tone="brand"` are readable in every brand and theme, on hover and in high contrast: a white background with the dark ink of the brand. Before, the text could disappear (white on white in Ember light, faint on hover in dark themes).
- `IconButton` with `fullWidth` now fills the row.
- `Tabs` with `loopFocus={false}` stop at the first and last tab, also on pages that load `@aurea-uds/core/js`. Clicking a disabled tab no longer selects it. In a `CodeBlock` with a preview, the arrow keys move focus and selection together.
- `EventStream` with `follow` scrolls only its own container, never the page.
- `Code` with `numeric` applies the class instead of passing an unknown attribute to the HTML.

## Site

- Every component variation has a working example you can try, on web and native.
- The Ctrl K hint in the search button is easier to read.
- The site is now built from the packages published on npm, and `/aurea-pacotes.json` says which version it was built from.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.115.0 @aurea-uds/core@0.115.0 @aurea-uds/fonts@0.115.0 @aurea-uds/icons@0.115.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.115.0
```
