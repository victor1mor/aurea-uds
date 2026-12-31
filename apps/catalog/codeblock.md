# CodeBlock

Read-only code display, with line numbers and syntax colors when you pass the highlighter.

## Usage

Code colors, with highlight={highlightCode}, need these packages (plain code needs none):

```bash
pnpm add "@codemirror/language@^6.12.4" "@codemirror/legacy-modes@^6.5.5" "@lezer/css@^1.3.9" "@lezer/highlight@^1.2.3" "@lezer/html@^1.3.13" "@lezer/javascript@^1.5.6" "@lezer/json@^1.0.3"
```

```tsx
import {CodeBlock} from "@aurea-uds/react";
```

```tsx
import {CodeBlock} from "@aurea-uds/react";
import {highlightCode} from "@aurea-uds/react/code-highlight";

export function Example() {
  const code = 'import {Button} from "@aurea-uds/react";\n\nexport function Actions() {\n  return <Button variant="primary" size="sm">Save</Button>;\n}';

  return (
    <CodeBlock language="tsx" copyable lineNumbers highlight={highlightCode}>
      {code}
    </CodeBlock>
  );
}
```

## Examples

### With a file name

filename puts a head on the block: the file name on the left and, with copyable, Copy written out (it turns to Copied). The block becomes a card, and a long line wraps instead of scrolling.

```tsx
import {CodeBlock} from "@aurea-uds/react";

export function Example() {
  return (
    <CodeBlock filename="terminal" language="bash" copyable>
      pnpm add @aurea-uds/react @aurea-uds/core @aurea-uds/fonts @aurea-uds/icons
    </CodeBlock>
  );
}
```

### Example box

preview turns the block into an example box. previewLayout="tabs" (the default) switches between Preview and Code; previewLayout="stacked" puts the example on top and the code under it, collapsed past five lines with Expand code.

```tsx
import {Button, CodeBlock} from "@aurea-uds/react";

export function Example() {
  return (
    <CodeBlock language="tsx" copyable lineNumbers preview={<Button variant="primary">Save</Button>} previewLayout="stacked">
      {code}
    </CodeBlock>
  );
}
```

### Wrap long lines

wrap makes a long line wrap instead of scrolling sideways. With lineNumbers, the rest of the line starts under the code, not under the number. A block with filename wraps by default; wrap={false} makes it scroll.

```tsx
import {CodeBlock} from "@aurea-uds/react";
import {highlightCode} from "@aurea-uds/react/code-highlight";

export function Example() {
  return (
    <CodeBlock language="tsx" copyable lineNumbers highlight={highlightCode} wrap>
      {code}
    </CodeBlock>
  );
}
```

### Highlighted lines and diff

highlightedLines calls out lines with a light fill in the brand color and a bar at the start. diff marks the lines that were removed (red, −) and added (green, +). Lines count from 1. The sign is not copied, and screen readers hear Removed line and Added line.

```tsx
import {CodeBlock} from "@aurea-uds/react";
import {highlightCode} from "@aurea-uds/react/code-highlight";

export function Example() {
  return (
    <>
      <CodeBlock language="tsx" lineNumbers highlight={highlightCode} highlightedLines={[4]}>
        {code}
      </CodeBlock>
      <CodeBlock language="tsx" lineNumbers highlight={highlightCode} diff={{removed: [5], added: [6]}}>
        {code}
      </CodeBlock>
    </>
  );
}
```

### Collapse long code

maxLines shows only that many lines, fading out, with Expand code at the bottom (Collapse code once open). Shorter code shows in full, without the button.

```tsx
import {CodeBlock} from "@aurea-uds/react";
import {highlightCode} from "@aurea-uds/react/code-highlight";

export function Example() {
  return (
    <CodeBlock language="tsx" copyable lineNumbers highlight={highlightCode} maxLines={8}>
      {code}
    </CodeBlock>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `string` | — | The code, as a string and not as nodes: it goes verbatim inside <code>, so whitespace and line breaks are yours to control. |
| `language` | `string` | text | Written to data-language, which labels the block, and handed to `highlight`, which picks the grammar by it: tsx, ts, jsx, js, css, html, json and bash. |
| `copyable` | `boolean` | false | Draws the copy button. The copying itself lives in the core's aurea.js, so React and plain HTML share one implementation instead of two that drift. |
| `preview` | `ReactNode` | — | The live example of the code. With it, the block becomes the example box of Aurea's site: the Preview \| Code tabs (a segmented control across the width; arrows, Home and End move between them), the preview on the recessed surface and the code without a frame. |
| `previewLayout` | `"tabs" \| "stacked"` | "tabs" | With preview: tabs is the Preview \| Code tabs. stacked puts the example on top (350 tall, on the page background) and the code under it; past five lines the code starts collapsed at 150, fading out, with Expand code (Collapse code once open) at the bottom. |
| `lineNumbers` | `boolean` | false | Shows the number of each line on the left, in a 16px column 24px from the code. The column grows with the digits of the last line, so it does not jump at line 100. The number is drawing: it is not in the copied text and not read by screen readers. |
| `highlight` | `CodeHighlighter` | — | Colors the code. Pass `highlightCode` from `@aurea-uds/react/code-highlight`; its grammars are optional peers (@lezer/javascript, @lezer/css, @lezer/html, @lezer/json, @codemirror/legacy-modes). A language it does not know comes back plain. The colors are the same as the CodeEditor's, mixed 20% with the text so each one reads at 4.5:1 or more on the block. |
| `filename` | `ReactNode` | — | A head on the block, 52 tall: the file name (code font, 12, muted) on the left and, with copyable, Copy written out — the secondary button of 36, the icon before the word; once copied, both turn to the check and Copied. The block becomes a card (radius 22, the card fill), the code at 14 in the text color, and a long line wraps instead of scrolling. |
| `wrap` | `boolean` | — | Long lines wrap instead of scrolling sideways. With lineNumbers, the rest of a wrapped line starts under the code, not under the number. Left out, a block with filename wraps and any other block scrolls; wrap={false} makes a block with filename scroll. |
| `highlightedLines` | `number[]` | — | The lines to call out, counting from 1: each one becomes a band across the block, a light fill in the brand color (8% in light, 12% in dark) with a 2px bar at the start, and its number in the text color. |
| `diff` | `{added?: number[]; removed?: number[]}` | — | The lines that were added and removed, counting from 1: a light green fill with + and a light red fill with −, in a 12px channel before the code. The sign is drawing: it is not in the copied text, and screen readers hear Added line and Removed line (codeBlockLineAdded and codeBlockLineRemoved in AureaStrings). |
| `maxLines` | `number` | — | Past this many lines the code starts collapsed at that height, fading out, with Expand code at the bottom (Collapse code once open) — the button and fade of the stacked example box. The button says its state with aria-expanded and points at the code with aria-controls. Shorter code shows in full, without the button. |
| `className` | `string` | — | Lands on the outer element either way — on the <pre> when plain, on the wrapper when copyable. |
| `tabs` | `Array<{label, code, language?}>` | — | The alternatives of the same step, in tabs — the install command in npm, pnpm, yarn and bun: the row on top, inside the box, and one code per tab. With tabs, children is not read. |
