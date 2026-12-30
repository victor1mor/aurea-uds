# @aurea-uds/core

The **Aurea UDS** stylesheet, plus the little behavior in plain JavaScript that does not need React.

```bash
pnpm add @aurea-uds/core @aurea-uds/fonts
```

```js
import "@aurea-uds/fonts/css";  // before the core: it bundles no font
import "@aurea-uds/core/css";
import "@aurea-uds/core/js";    // optional — tabs, open and close, and the like, without React
```

The JavaScript does nothing without a DOM, so it is safe to import during server rendering.

## What is here

The rules of the components, plus a few layout classes for plain HTML. The readable copy is `dist/aurea.css`, and
`@aurea-uds/core/css` serves the minified one.

The values come from `@aurea-uds/tokens`. A raw pixel of spacing, radius, font size, weight or line
height fails in CI, not in a review.

## Theme and density

```html
<html data-theme="dark" data-density="comfortable">
```

`data-theme` is `dark` or `light`; `data-density` is `compact`, `comfortable` or `spacious`. Both are
optional: without `data-theme`, the page follows the system. They work on the root element or on any element, so one
part of a page can have its own.

## License

Apache-2.0.
