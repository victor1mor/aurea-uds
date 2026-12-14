# v0.115.1

A plain-HTML Toolbar added after the page loads gets its More menu, and the Chip page has its own examples.

## Fixed

- `@aurea-uds/core/js`: a horizontal plain-HTML `Toolbar` added to the page after it loads now also stays on one line and gets its "More" menu. A toolbar removed from the page releases its listeners and observers, closes its menu and returns to its initial state, so the same element put back elsewhere measures its new place again. A "More" button written in your HTML is kept and restored as it was (hidden state and ARIA attributes) unless you changed them after it started, and a `max-inline-size` you set yourself, `!important` included, is left alone.

## Site

- The `Chip` page has its own examples: all 18 tones in three groups, and a count on the corner of a button that hides at zero, shows zero with `showZero` and hides with `invisible` without moving the button.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.115.1 @aurea-uds/core@0.115.1 @aurea-uds/fonts@0.115.1 @aurea-uds/icons@0.115.1
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.115.1
```
