# Table header bar

Search on one side, actions on the other — the bar that heads a collection.

## Usage

```tsx
import {Card, IconButton, SearchField, Toolbar, ToolbarButton} from "@aurea-uds/react";
```

```tsx
import {IconButton, SearchField, Toolbar, ToolbarButton} from "@aurea-uds/react";

export function Example() {
  return (
    <div className="cluster" style={{justifyContent: "space-between"}}>
      <SearchField placeholder="Filter rows…" />
      <Toolbar label="Table actions">
        <ToolbarButton render={<IconButton icon="funnel" label="Filter" />} />
        <ToolbarButton render={<IconButton icon="download" label="Export" />} />
      </Toolbar>
    </div>
  );
}
```
