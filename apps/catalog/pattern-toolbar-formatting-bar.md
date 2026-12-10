# Formatting bar

Style and align in named groups, one tab stop for the whole bar.

## Usage

```tsx
import {Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator} from "@aurea-uds/react";
```

```tsx
import {Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator} from "@aurea-uds/react";

export function Example() {
  return (
    <Toolbar label="Formatting">
      <ToolbarGroup label="Style">
        <ToolbarButton pressed>Bold</ToolbarButton>
        <ToolbarButton>Italic</ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarGroup label="Align">
        <ToolbarButton>Left</ToolbarButton>
        <ToolbarButton>Center</ToolbarButton>
      </ToolbarGroup>
    </Toolbar>
  );
}
```
