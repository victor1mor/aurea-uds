# A bar over the content alone

Pass `topbar` and the bar comes back over the content column only, with the collapse button first in it. What goes in `topbarActions` sits at its far end, away from the title — search, the theme switch, the account. The sidebar keeps running from top to bottom.

## Usage

```tsx
import {AppShell, SearchField, Sidebar} from "@aurea-uds/react";
```

```tsx
import {AppShell, SearchField, Sidebar} from "@aurea-uds/react";

export function Example() {
  return (
    <AppShell
      layout="sidebar"
      sidebarVariant="flush"
      sidebarCollapsible
      brand={<Sidebar.Brand logo="A" name="Acme" description="Workspace" />}
      topbar={<strong>Reports</strong>}
      topbarActions={<SearchField aria-label="Search" placeholder="Search…" />}
      navItems={items}
      currentNavId="reports"
    >
      <h1>Reports</h1>
    </AppShell>
  );
}
```
