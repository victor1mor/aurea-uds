# v0.114.0

Two hooks that were documented and never exported now are, every code sample on the site compiles as copied, and native search finds the native-only pages.

## Added

- `usePortalContainer` and `useReorder` are exported from `@aurea-uds/react`. Both were documented but not importable. `useReorder` returns `ref`, `grabbed`, `announcement`, `onHandleKeyDown`, `onHandlePointerDown`, `onPointerMove` and `onPointerUp`; its types are `ReorderState` and `ReorderOptions`.

## Fixed

- Native tokens follow the CSS cascade: in the light theme, `oracle-300` and `oracle-400` now resolve to `chart-4`, as in CSS. No native component uses them.
- `@aurea-uds/contracts`: the API surface lists, for every name, the entry point it is imported from, and marks internal names.
- The tokens JSON documents how its references resolve.

## Site

- Every code sample imports each component from the entry point that exports it (`@aurea-uds/react/chart`, `@aurea-uds/react/data-grid`, `@aurea-uds/native/system`…). Your app's own components come from `./your-app`, with a comment that says so.
- The Copy button, every Playground variation and Copy Markdown give a complete file that compiles against the published packages. This is now checked on every change.
- The Playground writes every prop of the example, so the copied code compiles.
- Search finds the native-only pages in Native mode.
- The Quick Start states the React Native version the package requires (0.82 or newer).
- `ColorArea`'s `xChannel` and `yChannel` do not accept `alpha`, and the page says so.
- The `useDeslize` page is gone: it is internal and was never exported.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.114.0 @aurea-uds/core@0.114.0 @aurea-uds/fonts@0.114.0 @aurea-uds/icons@0.114.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.114.0
```
