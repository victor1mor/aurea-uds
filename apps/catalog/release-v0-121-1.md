# v0.121.1

Keyboard focus and scrolling fixes for DataGrid in Firefox and Safari, and a captions button in MediaPlayer that stays in step with the browser.

## Fixed

- `@aurea-uds/react`: in Firefox and Safari, keyboard focus goes back to the row of the `DataGrid` when your app asks for confirmation before it closes the detail panel. Focus used to be lost.
- `@aurea-uds/react`: in Firefox, opening the detail panel of a `DataGrid` with `stickyHeader="page"` no longer makes the page jump.
- `@aurea-uds/react`: the captions button of `MediaPlayer` follows captions turned on or off from the browser menu or by your app. It used to keep the old state.

## Site

- In Firefox, with reduced motion on, the side columns no longer slide under the top bar at the end of a page.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.121.1 @aurea-uds/core@0.121.1 @aurea-uds/fonts@0.121.1 @aurea-uds/icons@0.121.1
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.121.1
```
