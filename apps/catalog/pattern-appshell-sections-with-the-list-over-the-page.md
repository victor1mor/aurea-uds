# Sections with the list over the page

`sidebarPanel="overlay"`: the rail of sections stays narrow, and the list of a section opens over the page, next to its icon. Focus moves into the list, and Escape or a click outside closes it.

## Usage

```tsx
import {AppShell, Badge, Sidebar} from "@aurea-uds/react";
```

```tsx
import {AppShell, Icon, Sidebar} from "@aurea-uds/react";

export function Example() {
  return (
    <AppShell
      layout="sidebar"
      sidebarCollapsible={false}
      themeToggle={false}
      sidebarPanel="overlay"
      brand={<Sidebar.Brand variant="plain" logo={<Icon name="cube" />} name="Acme" />}
      navItems={sections}
      currentNavId="orders"
    >
      <h1>Orders</h1>
    </AppShell>
  );
}
```
