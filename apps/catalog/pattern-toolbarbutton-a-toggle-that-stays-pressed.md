# A toggle that stays pressed

`pressed` emits `aria-pressed`, so the state is announced and not only shaded. This is the whole reason a formatting bar uses ToolbarButton instead of a styled div: bold-is-on has to be a fact, not an appearance.

## Usage

```tsx
import {Toolbar, ToolbarButton} from "@aurea-uds/react";
```

```tsx
import {useState} from "react";
import {Toolbar, ToolbarButton} from "@aurea-uds/react";

export function Example() {
  const [bold, setBold] = useState(true);
  const [italic, setItalic] = useState(false);

  return (
    <Toolbar label="Formatting">
      <ToolbarButton pressed={bold} onPress={() => setBold(!bold)} leadingIcon="text-b">Bold</ToolbarButton>
      <ToolbarButton pressed={italic} onPress={() => setItalic(!italic)} leadingIcon="text-italic">Italic</ToolbarButton>
    </Toolbar>
  );
}
```
