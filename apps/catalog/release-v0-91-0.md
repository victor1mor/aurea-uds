# v0.91.0

The invisible border no longer pushes content in. Field text starts 12 from the edge and menu items 20, on the web and on native.

## Fixed

- **The invisible border no longer pushes content in.** Pieces keep a transparent 1-pixel border: focus and the error state paint on it, and Windows high contrast draws it. Its width used to add to the padding, so field text started 13 from the edge instead of 12, menu items 21 instead of 20, and popover content 17 instead of 16. The padding now subtracts the border width, so content starts exactly where the token says.
- **Web:** `Input`, `Textarea`, `Select` (and the triggers that share its box: `Combobox`, `DatePicker`), `MultiCombobox`, `InputGroup` (`SearchField`, `ColorField`: only the side against the group's border; text stays 12 from an inline icon, and 8 from the search icon), the menus (`DropdownMenu`, `ContextMenu`, `Menubar`, and the `Select` and `Combobox` lists), `Popover`, `CommandPalette`, and the sidebar flyout, colour and calendar popovers. Field boxes keep their outer size; menus and popovers, which wrap their content, are 2 smaller (1 on each side).
- **Native:** `Input` and `Textarea`, the field group, the `Select`, `Combobox`, `SearchField`, `DatePicker` and `FileInput` triggers, the search field and list in the sheets, and the `Popover` and `DropdownMenu` panel. With focus, the 2-pixel focus border is subtracted too, so field text stays at 12 with and without focus.
- `NumberField` does not change on screen: its number is centred.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.91.0 @aurea-uds/core@0.91.0 @aurea-uds/fonts@0.91.0 @aurea-uds/icons@0.91.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.91.0
```
