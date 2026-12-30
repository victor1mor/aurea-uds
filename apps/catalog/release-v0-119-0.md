# v0.119.0

Search commands by words that are not on screen, code no longer shows through the copy button, and every main example works when pasted into a new project.

## Added

- `@aurea-uds/react`: `keywords` on the items of `CommandPalette`. The search reads these extra words and never shows them, so "modal" can find a dialog. An item with `keywords` is also searched by its description.

## Fixed

- `@aurea-uds/core`: the code no longer shows through the copy button of `CodeBlock`. Scroll a long line to its end and it comes out from behind the button.
- `@aurea-uds/core`: with the keyboard, the focused element no longer hides behind a sticky header or the `BottomNav`.
- `@aurea-uds/react`: the scrolling body of `Dialog`, `Drawer` and `ConfirmDialog` can be reached with Tab when it has nothing to focus inside. In Safari, a person using only the keyboard could not scroll it.
- `@aurea-uds/react`: `onToggle` on `AutomationCard` accepts a state setter in TypeScript.

## Changed

- `@aurea-uds/contracts`: the descriptions of the components were rewritten. No name changes.

## Site

- The 151 main examples compile and run when pasted into a new Vite project, and type imports use `type`.
- Ten patterns that did nothing now work, and five drawings match their code again. Each example has one primary button, and tables are shown in full.
- The app layout patterns show the side navigation on a scaled screen, with a button that opens the full size.
- The search finds "modal", "login" and other words that are not in the name of a component.
- Every page has a description, a canonical address and a sharing image.
- Pages are smaller and load faster, and names, hints and colors fit on a phone.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.119.0 @aurea-uds/core@0.119.0 @aurea-uds/fonts@0.119.0 @aurea-uds/icons@0.119.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.119.0
```
