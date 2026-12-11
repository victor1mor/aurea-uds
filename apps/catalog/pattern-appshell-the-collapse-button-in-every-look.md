# The collapse button in every look

`AppShell.SidebarToggle` takes the looks of IconButton: appearance, tone, size, glow, ring and quiet. Every button here collapses the sidebar. Flip the switches to see glow, ring and quiet.

## Usage

```tsx
import {AppShell, Cluster, Sidebar, Stack, Switch} from "@aurea-uds/react";
```

```tsx
import {useState} from "react";
import {AppShell, Cluster, Sidebar, Stack, Switch} from "@aurea-uds/react";

export function Example() {
  const [glow, setGlow] = useState(true);
  const [ring, setRing] = useState(false);
  const [quiet, setQuiet] = useState(false);

  return (
    <AppShell layout="sidebar" themeToggle={false} sidebarVariant="flush" sidebarCollapsible
      brand={<Sidebar.Brand logo="A" name="Acme" description="Workspace" />} navItems={navItems} currentNavId="reports">
      <div style={{display: "flex", alignItems: "center", gap: "var(--space-3)"}}>
        <AppShell.SidebarToggle />
        <h1>Reports</h1>
      </div>
      <Stack gap="normal">
        <Cluster>
          <AppShell.SidebarToggle appearance="soft" />
          <AppShell.SidebarToggle appearance="solid" />
          <AppShell.SidebarToggle appearance="outline" />
          <AppShell.SidebarToggle appearance="link" />
          <AppShell.SidebarToggle appearance="nav" />
        </Cluster>
        <Cluster>
          <AppShell.SidebarToggle appearance="soft" tone="brand" />
          <AppShell.SidebarToggle appearance="soft" tone="info" />
          <AppShell.SidebarToggle appearance="soft" tone="success" />
          <AppShell.SidebarToggle appearance="soft" tone="warning" />
          <AppShell.SidebarToggle appearance="soft" tone="danger" />
        </Cluster>
        <Cluster>
          <AppShell.SidebarToggle appearance="soft" size="xs" />
          <AppShell.SidebarToggle appearance="soft" size="sm" />
          <AppShell.SidebarToggle appearance="soft" size="md" />
          <AppShell.SidebarToggle appearance="soft" size="lg" />
          <AppShell.SidebarToggle appearance="soft" size="xl" />
        </Cluster>
        <AppShell.SidebarToggle appearance="soft" tone="brand" glow={glow} ring={ring} quiet={quiet} />
        <Cluster>
          <Switch label="glow" checked={glow} onCheckedChange={setGlow} />
          <Switch label="ring" checked={ring} onCheckedChange={setRing} />
          <Switch label="quiet" checked={quiet} onCheckedChange={setQuiet} />
        </Cluster>
      </Stack>
    </AppShell>
  );
}
```
