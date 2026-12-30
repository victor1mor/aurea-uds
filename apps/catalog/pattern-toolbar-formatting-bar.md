# Formatting bar

Style and align in named groups, one tab stop for the whole bar.

## Usage

```tsx
import {Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator} from "@aurea-uds/react";
```

```tsx
import {useState} from "react";
import {Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator} from "@aurea-uds/react";

export function Example() {
  const [bold, setBold] = useState(true);
  const [italic, setItalic] = useState(false);
  const [align, setAlign] = useState("left");

  return (
    <Toolbar label="Formatting">
      <ToolbarGroup label="Style">
        <ToolbarButton pressed={bold} onPress={() => setBold(!bold)}>Bold</ToolbarButton>
        <ToolbarButton pressed={italic} onPress={() => setItalic(!italic)}>Italic</ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarGroup label="Align">
        <ToolbarButton pressed={align === "left"} onPress={() => setAlign("left")}>Left</ToolbarButton>
        <ToolbarButton pressed={align === "center"} onPress={() => setAlign("center")}>Center</ToolbarButton>
      </ToolbarGroup>
    </Toolbar>
  );
}
```
