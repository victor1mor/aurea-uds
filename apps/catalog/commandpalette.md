# CommandPalette

The command palette with the engine wired up: type, filter, run.

## Usage

```tsx
import {CommandPalette} from "@aurea-uds/react";
```

```tsx
import {useState} from "react";
import {Button, CommandPalette, useAureaTheme} from "@aurea-uds/react";

export function Example() {
  const [open, setOpen] = useState(false);
  const {toggleTheme} = useAureaTheme();
  // Items with a group come together under its title; the line under the list teaches the keys.

  return (
    <>
      <Button leadingIcon="magnifying-glass" kbd="⌘K" onClick={() => setOpen(true)}>Search</Button>
      
      <CommandPalette open={open} onClose={() => setOpen(false)} items={[
        {id: "button", label: "Button", icon: "squares-four", group: "Components", run: () => location.assign("/button")},
        {id: "close", label: "CloseButton", icon: "squares-four", group: "Components", run: () => location.assign("/closebutton")},
        {id: "theme", label: "Toggle theme", icon: "moon", kbd: "⌘T", group: "Actions", run: toggleTheme},
      ]} />
    </>
  );
}
```

## Examples

### Large

size="lg" is the site search: a 1024 window, a 52 field with Esc inside, the filters you pass, group titles with their count, items with a tinted icon circle and a description, the preview of the active item beside the list (it goes below 1240), and your footer next to the keys.

```tsx
import {useState} from "react";
import {Badge, Button, CommandPalette} from "@aurea-uds/react";

export function Example() {
  const [open, setOpen] = useState(false);
  const run = () => setOpen(false);   // what the command does

  return (
    <>
      <Button leadingIcon="magnifying-glass" onPress={() => setOpen(true)}>Search, large</Button>
      <CommandPalette size="lg" open={open} onClose={() => setOpen(false)} items={[
        {id: "button", label: "Button", description: "The action a person takes.", icon: "cursor-click", tone: "blue", group: "Components", run},
        {id: "theme", label: "Theming", description: "Brands, themes and densities.", icon: "palette", tone: "green", group: "Getting Started", run},
      ]} preview={(item) => <p>{item.description}</p>} footer={<Badge>Web</Badge>} />
    </>
  );
}
```

### Hidden search words

keywords are words the search reads and never shows: what people type when they don't know your name for a command. An item that has them is searched by its label, its description and these words, and a match in the label comes first, then one in the description. Without keywords, only the label counts; pass [] to add just the description.

```tsx
import {useState} from "react";
import {Button, CommandPalette} from "@aurea-uds/react";

export function Example() {
  const [open, setOpen] = useState(false);
  const run = () => setOpen(false);   // what the command does

  return (
    <>
      <Button leadingIcon="magnifying-glass" onPress={() => setOpen(true)}>Search by another word</Button>
      <CommandPalette open={open} onClose={() => setOpen(false)} placeholder="Try “logout” or “dark”" items={[
        {id: "invite", label: "Invite a teammate", icon: "user-plus", keywords: ["add user", "member"], run},
        {id: "look", label: "Appearance", icon: "palette", keywords: ["dark mode", "theme"], run},
        {id: "out", label: "Sign out", icon: "sign-out", keywords: ["logout", "exit"], run},
      ]} />
    </>
  );
}
```

### Disabled item

disabled on an item keeps it in the list, dimmed, with the not-allowed cursor: neither a click nor Enter runs it. Use it for a command that exists but does not apply right now.

```tsx
import {useState} from "react";
import {Button, CommandPalette} from "@aurea-uds/react";

export function Example() {
  const [open, setOpen] = useState(false);
  const run = () => setOpen(false);   // what the command does

  return (
    <>
      <Button leadingIcon="magnifying-glass" onPress={() => setOpen(true)}>Search, with a disabled item</Button>
      <CommandPalette open={open} onClose={() => setOpen(false)} items={[
        {id: "new", label: "New document", icon: "file-text", kbd: "N", run},
        {id: "delete", label: "Delete", icon: "trash", kbd: "Del", disabled: true, run},
        {id: "duplicate", label: "Duplicate", icon: "copy", kbd: "D", run},
      ]} />
    </>
  );
}
```

### Without the keys line

shortcuts={false} drops the line under the list that teaches the arrows, Enter and Escape — for an app where people already know them, or on a phone. The keys still work. Open it with the switch off, then on.

```tsx
import {useState} from "react";
import {Button, CommandPalette, Switch} from "@aurea-uds/react";

export function Example() {
  const [open, setOpen] = useState(false);
  const [hints, setHints] = useState(false);

  return (
    <>
      <Button leadingIcon="magnifying-glass" onPress={() => setOpen(true)}>Search</Button>
      <Switch label="Teach the keys" checked={hints} onCheckedChange={setHints} />
      <CommandPalette open={open} onClose={() => setOpen(false)} shortcuts={hints} items={[
        {id: "new", label: "New document", icon: "file-text", run: newDocument},
        {id: "share", label: "Share", icon: "share-network", run: share},
        {id: "theme", label: "Toggle theme", icon: "moon", run: toggleTheme},
      ]} />
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | — | REQUIRED. You own the state, as in Dialog and Drawer. Closed, it renders nothing at all. |
| `onClose` | `() => void` | — | REQUIRED. Fires on Escape and after a command is chosen — in that order: closing happens BEFORE the command runs, so a command that navigates does not leave the palette floating over the new screen. |
| `items` | `CommandItem[]` | — | REQUIRED. Commands as DATA ({id, label, icon?, kbd?, run}), never children — a list kept as children drifts out of sync with the filter, which is the same decision Combobox took. |
| `placeholder` | `string` | "Type a command…" | Also the accessible name of the input. |
| `label` | `string` | "Command palette" | Accessible name of the dialog. |
| `shortcuts` | `boolean` | true | The line under the list that teaches the keys: ↑ ↓ move, Enter open, Esc close. Each item may also say its group (item.group): items of the same group come together under its title. |
| `size` | `"md" \| "lg"` | "md" | lg is the large search: a window as wide as --breakpoint-lg (1024), a 52 field (the magnifier, 18 letters and Esc inside), group titles in uppercase code font with their count, 50 items with the icon in a 40 circle, the title and a cut description, and ↵ on the active row. |
| `items[].description / items[].tone` | `string / BadgeCategory` | — | With lg: the second line of the item (muted, cut), and the category color of its icon circle (the Badge colors); without tone, the circle is neutral. |
| `items[].keywords` | `string[]` | — | Extra words the search reads and never shows ("modal" for a dialog). An item that has them is searched by label, description and these words; matches in the label come first, then in the description, then in the words, and with groups the group with the best match goes up. [] searches label and description. Without it, only the label counts, as in every palette. |
| `filters` | `ReactNode` | — | With lg: what goes under the field — the filters the app draws (a ToggleGroup, for example). |
| `preview` | `(item: CommandItem) => ReactNode` | — | With lg: the preview of the active item, beside the list, on --fill-1 with radius 22. It goes when the window is under 1240 wide. |
| `footer` | `ReactNode` | — | With lg: what goes in the foot, next to the key hints. |
