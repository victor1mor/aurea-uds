# Kbd

A keyboard key or shortcut, shown as the user would press it. Renders the <kbd> element.

## Usage

```tsx
import {Kbd} from "@aurea-uds/react";
```

```tsx
import {Kbd} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      Press <Kbd>⌘</Kbd> <Kbd>K</Kbd> to search.
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` | — | The key or combination, written the way the platform writes it (⌘K, Ctrl+K). Key symbols (⌘ ⇧ ⌥ ⌃ ↵ ⌫ ⎋ ⇥ and the arrows) are named for screen readers: "⌘K" is read "Command K". What is drawn does not change — the visible text is hidden from assistive technology and the name goes in visually hidden text. |
| `className` | `string` | — | Extra classes. Inside a Button it inherits the button's colour automatically. |
