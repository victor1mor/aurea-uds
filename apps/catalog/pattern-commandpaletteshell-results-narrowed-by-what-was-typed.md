# Results narrowed by what was typed

Filtering is the consumer's job, not the shell's: it holds `query` and decides what matches. Keeping it outside is what lets the same palette search components, files or an API — the shell never assumes the shape of what it is searching.

## Usage

```tsx
import {Button, CommandPaletteShell, EmptyState, Kbd, Stack} from "@aurea-uds/react";
```

```tsx
import {useState} from "react";
import {Button, CommandPaletteShell, EmptyState, Kbd, Stack} from "@aurea-uds/react";

export function Example() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("theme");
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
  const openPalette = () => { setQuery("theme"); setOpen(true); };
  const close = () => setOpen(false);

  return (
    <>
      <Stack align="center">
        <Button onClick={openPalette}>Search for “theme”</Button>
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
