# Prose

The skin for long-form text. It is not the parser — that stays yours.

## Usage

```tsx
import {Prose} from "@aurea-uds/react";
```

```tsx
import {Prose} from "@aurea-uds/react";

export function Example() {
  return (
    <Prose>
      <h2>The star that runs away</h2>
      <p>The star on the home page keeps its distance from <a href="#">the pointer</a>. Get close, and it is gone before you can click it.</p>
      <blockquote>You can chase it. Nobody has caught it yet.</blockquote>
      <ul><li>Slow pointer: it walks</li><li>Fast pointer: it flies</li></ul>
    </Prose>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` | — | The rendered article. Bring your own Markdown renderer — react-markdown, MDX, or the HTML your CMS already returns. Prose styles h1-h4, p, a, ul, ol, li, blockquote, code, pre, img, hr, figcaption, table, th and td, all scoped under .prose. |
| `dangerouslySetInnerHTML` | `{__html: string}` | — | Accepted because it is a div, and it is the most likely way to use this. SANITISE FIRST — with DOMPurify or your framework's sanitiser. Aurea styles the text; it cannot and must not decide what is safe to render. |
| `--prose-measure` | `CSS custom property` | 68ch | The reading measure. Long lines are hard to track back to the next one, so the text caps its own width rather than filling the container. Set it, or set it to none if the page already constrains the column. |
