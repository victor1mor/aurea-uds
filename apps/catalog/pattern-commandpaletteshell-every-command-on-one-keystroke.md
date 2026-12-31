# Every command on one keystroke

The palette is the keyboard route to anything the application can do. A keyboard shortcut opens it, the field takes focus and the list narrows as you type, so the whole interaction is one gesture — never a menu you have to find first.

## Usage

```tsx
import {Button, CommandPaletteShell, EmptyState, Kbd, Stack} from "@aurea-uds/react";
```

```tsx
import {useEffect, useState} from "react";
import {Button, CommandPaletteShell, EmptyState, Kbd, Stack} from "@aurea-uds/react";

export function Example() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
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
  const openPalette = () => { setQuery(""); setOpen(true); };
  const close = () => setOpen(false);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.shiftKey || event.altKey || event.key.toLowerCase() !== "j") return;
      event.preventDefault();
      if (event.repeat) return;
      if (open) close();
      else openPalette();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <Stack align="center">
        <Button kbd={["Ctrl", "J"]} onPress={openPalette}>Open palette</Button>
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
