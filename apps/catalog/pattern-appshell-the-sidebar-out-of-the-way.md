# The sidebar out of the way

`sidebarCollapsed` is controlled by the consumer, like `open` on the palette: the shell never decides on its own that the navigation should disappear. The toggle in the brand slot is emitted by the shell and drives the same sidebar on small screens, where it opens as a popover instead of a column.

## Usage

```tsx
import {AppShell, Button} from "@aurea-uds/react";
```

```tsx
import {useState} from "react";
import {AppShell, Button} from "@aurea-uds/react";

export function Example() {
  const [collapsed, setCollapsed] = useState(true);

  return (
    <AppShell
      layout="app"
      brand={<strong>Acme</strong>}
      navItems={[
        {id: "editor", label: "Editor", icon: "pencil-simple", href: "/editor"},
        {id: "preview", label: "Preview", icon: "eye", href: "/preview"},
        {id: "publish", label: "Publish", icon: "upload-simple", href: "/publish"},
      ]}
      currentNavId="editor"
      sidebarCollapsed={collapsed}
      topbar={<Button size="sm" variant="ghost" onPress={() => setCollapsed(c => !c)}>Toggle</Button>}
    >
      <h1>Editor</h1>
    </AppShell>
  );
}
```
