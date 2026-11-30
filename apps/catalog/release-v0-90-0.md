# v0.90.0

CodeBlock gets three options most code blocks have — wrap long lines, highlighted lines and diff, and collapse long code.

## Added

- **`CodeBlock wrap`** makes a long line wrap instead of scrolling sideways. With `lineNumbers`, the rest of a wrapped line starts under the code, not under the number. Left out, nothing changes: a block with `filename` wraps and any other block scrolls; `wrap={false}` makes a block with `filename` scroll.
- **`CodeBlock highlightedLines` and `diff`** (`{added, removed}`, the `CodeBlockDiff` type) mark lines, counting from 1. A highlighted line is a band across the block with a light fill in the brand color and a bar at the start; a diff line is light green with `+` or light red with `−`. The sign is not part of the copied text, and screen readers hear "Added line" and "Removed line". Everything on a marked line reads at 4.5:1 or more in both themes.
- **`CodeBlock maxLines`** starts code longer than that collapsed at that height, fading out, with Expand code at the bottom (Collapse code once open). The button reports its state with `aria-expanded`. Shorter code shows in full, without the button.

## ⚠ May break compilation

- Two new strings in `AureaStrings`: **`codeBlockLineAdded`** and **`codeBlockLineRemoved`**. If you build the whole `AureaStrings` object by hand, add both.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.90.0 @aurea-uds/core@0.90.0 @aurea-uds/fonts@0.90.0 @aurea-uds/icons@0.90.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.90.0
```
