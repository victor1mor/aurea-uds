# Canvas controls

Zoom and fit in a toolbar: one tab stop for the set, a name for each glyph.

## Usage

```tsx
import {IconButton, Toolbar, ToolbarButton, ToolbarSeparator} from "@aurea-uds/react";
```

```tsx
import {IconButton, Toolbar, ToolbarButton, ToolbarSeparator} from "@aurea-uds/react";

export function Example() {
  return (
    <Toolbar label="Canvas">
      <ToolbarButton variant="outline" render={<IconButton icon="magnifying-glass-plus" label="Zoom in" variant="outline" />} />
      <ToolbarButton variant="outline" render={<IconButton icon="magnifying-glass-minus" label="Zoom out" variant="outline" />} />
      <ToolbarSeparator />
      <ToolbarButton variant="outline" render={<IconButton icon="arrows-in-simple" label="Fit to screen" variant="outline" />} />
    </Toolbar>
  );
}
```
