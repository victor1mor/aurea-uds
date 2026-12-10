# The frame of a whole application

With no arrangement props, the sidebar runs from the top to the bottom of the window with the brand at its top and the person at its bottom; the button that collapses it to a rail of icons comes first in the top bar, and the light/dark switch comes last. The top bar sits over the content alone, with no line under it. It owns the page landmarks — one per document, never nested.

## Usage

```tsx
import {AppShell, Avatar, Badge, Breadcrumb, IconButton, Sidebar} from "@aurea-uds/react";
```

```tsx
import {AppShell, Avatar, Badge, Breadcrumb, IconButton, Sidebar} from "@aurea-uds/react";

export function Example() {
  return (
    <AppShell
      brand={<Sidebar.Brand logo="A" name="Acme" description="Workspace" />}
      navItems={items}
      currentNavId="tasks"
      sidebarFooter={<Sidebar.User avatar={<Avatar fallback="KM" alt="" />} name="Kate Moore" description="Admin" />}
      topbar={<Breadcrumb items={[{label: "Acme", href: "/"}, {label: "Tasks"}]} />}
      topbarActions={
        <Badge anchor="top-end" anchorShape="circle" count={4} tone="danger" emphasis="solid">
          <IconButton icon="bell" label="Notifications, 4 new" />
        </Badge>
      }
    >
      <h1>Tasks</h1>
    </AppShell>
  );
}
```
