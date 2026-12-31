# Nothing matched

The one state a palette must not skip. A list that simply vanishes reads as a broken palette; EmptyState says the search ran and found nothing, which is a different fact and the one the reader needs.

## Usage

```tsx
import {Button, CommandPaletteShell, EmptyState, Kbd, Stack} from "@aurea-uds/react";
```

```tsx
import {useState} from "react";
import {Button, CommandPaletteShell, EmptyState, Kbd, Stack} from "@aurea-uds/react";

export function Example() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("invoice");
  const [page, setPage] = useState("Home");
  const [theme, setTheme] = useState("light");
  // What each command does. Swap these for your router, your theme and your settings screen.
  const commands = [
    {label: "Go to Button", keys: "G B", run: () => setPage("Button")},
    {label: "Toggle theme", keys: "T", run: () => setTheme(t => t === "dark" ? "light" : "dark")},
    {label: "Theme: system", run: () => setTheme("system")},
    {label: "Open settings", keys: ",", run: () => setPage("Settings")},
  ];
  const term = query.trim().toLowerCase();
  const shown = commands.filter(c => c.label.toLowerCase().includes(term));
  const openPalette = () => { setQuery("invoice"); setOpen(true); };
  const close = () => setOpen(false);

  return (
    <>
      <Stack align="center">
        <Button onPress={openPalette}>Search for “invoice”</Button>
        <p role="status">Page: {page}, theme: {theme}</p>
      </Stack>
      
      <CommandPaletteShell open={open} query={query} onQueryChange={setQuery} onClose={close}>
        {shown.length
          ? <div className="menu">
              {shown.map(c => (
                <button key={c.label} className="menu-item" type="button" onClick={() => { close(); c.run(); }}>
                  <span>{c.label}</span>{c.keys && <span className="menu-item-trailing"><Kbd>{c.keys}</Kbd></span>}
                </button>
              ))}
            </div>
          : <EmptyState titleAs="p" icon="magnifying-glass" title="No command matches" description="Try a shorter word." />}
      </CommandPaletteShell>
    </>
  );
}
```
