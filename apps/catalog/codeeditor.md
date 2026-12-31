# CodeEditor

Editable code surface.

## Usage

This component needs these packages:

```bash
pnpm add "codemirror@^6.0.2" "@codemirror/state@^6.7.1" "@codemirror/view@^6.43.6" "@codemirror/language@^6.12.4" "@lezer/highlight@^1.2.3"
```

```tsx
import {CodeEditor} from "@aurea-uds/react/code-editor";
```

```tsx
import {javascript} from "@codemirror/lang-javascript";
import {CodeEditor} from "@aurea-uds/react/code-editor";

export function Example() {
  return (
    <CodeEditor
      defaultValue={'const total = items.reduce((n, i) => n + i.price, 0);'}
      extensions={[javascript()]}
      onValueChange={(text) => console.log(text)}
    />
  );
}
```

## Examples

### Read only, switched live

readOnly stops typing and keeps everything else: the text, the selection, the history and the copy. Turning it off and on does not rebuild the editor. Try to type, then turn Read only off.

```tsx
import {javascript} from "@codemirror/lang-javascript";
import {useState} from "react";
import {Switch} from "@aurea-uds/react";
import {CodeEditor} from "@aurea-uds/react/code-editor";

export function Example() {
  const [locked, setLocked] = useState(true);

  return (
    <>
      <CodeEditor defaultValue={source} extensions={[javascript()]} readOnly={locked} />
      <Switch label="Read only" checked={locked} onCheckedChange={setLocked} />
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `defaultValue` | `string` | "" | The starting document. Uncontrolled: it is read on mount and never again, so typing does not fight a re-render. |
| `onValueChange` | `(value: string) => void` | — | Fires on every document change. Held through a ref, which is why replacing the handler does not tear down the editor and lose the undo history. |
| `onChange` | `(value: string) => void` | — | Deprecated: use `onValueChange`. Still works, as an alias; with both, both run. |
| `extensions` | `Extension[]` | — | Where your language goes. No language is bundled on purpose — pass @codemirror/lang-* and the weight, and the choice, stay yours. |
| `readOnly` | `boolean` | false | Reconfigured through a CodeMirror Compartment, so toggling it keeps the document, the selection and the history intact. |
| `aria-label` | `string` | "Code editor" | Accessible name of the editing area. It goes on the contenteditable itself, which is the element that takes focus. |
| `ariaLabel` | `string` | "Code editor" | Deprecated: use `aria-label`. Still works, as an alias; with both, `aria-label` wins. |
| `className` | `string` | — | On the host element that CodeMirror mounts into. |
