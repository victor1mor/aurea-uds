# Menubar

The application menu row — File, Edit, View — where an open menu hands over to its neighbour.

## Usage

```tsx
import {Menubar} from "@aurea-uds/react";
```

```tsx
import {Menubar} from "@aurea-uds/react";

export function Example() {
  return (
    <Menubar label="Main" menus={[
      {label: "File", items: [{label: "New"}, {label: "Open"}, "separator", {label: "Quit"}]},
      {label: "Edit", items: [{label: "Undo"}, {label: "Redo"}]},
      {label: "View", items: [{label: "Zoom in"}, {label: "Zoom out"}]},
    ]} />
  );
}
```

## Examples

### A bar that leaves the page usable

modal={false}: with a menu open, the document below still takes clicks and typing — open Edit and click the text. loopFocus={false}: the arrows stop at File and at Insert instead of going round. Each item does what it says.

```tsx
import {useState} from "react";
import {Menubar, Textarea} from "@aurea-uds/react";

export function Example() {
  const [text, setText] = useState("Meeting notes");

  return (
    <>
      <Menubar label="Editor" modal={false} loopFocus={false} menus={[
        {label: "File", items: [{label: "New", onPress: () => setText("")},
          {label: "Duplicate", onPress: () => setText(text + "\n" + text)}]},
        {label: "Edit", items: [{label: "Uppercase", onPress: () => setText(text.toUpperCase())},
          {label: "Lowercase", onPress: () => setText(text.toLowerCase())}]},
        {label: "Insert", items: [{label: "Date", onPress: () => setText(text + "\n11 Dec 2026")},
          {label: "Signature", onPress: () => setText(text + "\n— Kate")}]},
      ]} />
      <Textarea aria-label="Document" value={text} onChange={(e) => setText(e.target.value)} rows={4} />
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `menus` | `Array<{ label: ReactNode; items: MenuEntry[]; disabled?: boolean; }>` | — | The bar, as data: one entry per top-level menu, each with its own MenuEntry list. Passing them together is what lets an open menu hand over to its neighbour on the arrow key. |
| `label` | `string` | — | Accessible name of the bar. |
| `orientation` | `Responsive<MenubarOrientation>` | horizontal | A vertical menubar is the side-panel shape. Responsive. |
| `loopFocus` | `boolean` | true | The arrow wraps from the last menu back to the first. |
| `modal` | `boolean` | true | While a menu is open the rest of the page is inert. Turn it off for a bar that stays usable with a menu down. |
| `disabled` | `boolean` | false | Turns the whole bar off. |
| `className` | `string` | — | Merged onto the outermost element, after the Aurea skin — your class wins on a tie. |
