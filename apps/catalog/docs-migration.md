# Migration

The old names removed in 0.76.0, the DataGrid move to TanStack Table 9 in 0.83.0 and the new AppShell default in 0.113.0, ahead of 1.0, and how to move before you upgrade.

Version 0.76.0 removes a short list of old names, ahead of 1.0. Each one had been deprecated for several versions and has a replacement. They all still work in 0.75.0 and earlier, so you can move to the new names first and then upgrade without anything breaking.

## Before you upgrade

1. While you are still on 0.75.0 or earlier, search your code for each old name below and replace it.
2. Upgrade all seven packages together, to the same version.
3. After the upgrade, run the TypeScript compiler: it flags every `pressed` left. It cannot flag a CSS variable, so search your stylesheets too.

## What leaves in 0.76.0

| Old name | Use instead | Where |
|---|---|---|
| `--text-md` | `--text-sm` | CSS |
| `textMd` | `textSm` | React Native |
| `--font-editorial` | `--font-ui` | CSS |
| `font.editorial`, `font="editorial"` on `Text` and `fontFamilies.editorial` | `font.ui`, `font="ui"` and `fontFamilies.ui` | React Native |
| `FONT_FAMILIES.editorial` | `FONT_FAMILIES.ui` | `@aurea-uds/fonts/native` |
| `--brand-yellow-foreground` | `--brand-yellow-ink` | CSS |
| `--brand-yellow-text` | `--foreground` | CSS |
| `pressed` on `Button` and `IconButton` | `Toggle` | React |

## From pressed to Toggle

With `pressed`, the button only paints the on state and you keep the state yourself. `Toggle` keeps the state, reports each change and requires an accessible name when it shows only an icon.

```tsx

// Before — removed in 0.76.0, no longer compiles:
// <Button pressed={on} onPress={() => setOn(!on)}>Bold</Button>
```

```tsx
import {Toggle} from "@aurea-uds/react";

export function Example() {
  return <Toggle pressed={on} onPressedChange={setOn}>Bold</Toggle>;
}
```

## The yellow text color

`--brand-yellow-text` has no direct replacement: in the light theme, yellow is never a text color. Use the text color, `--foreground`, and let the yellow mark the element as a background, an underline or an indicator.

## DataGrid on TanStack Table 9 (0.83.0)

From 0.83.0, `DataGrid` runs on TanStack Table 9 instead of 8. The grid looks and behaves the same. What changes is the engine your column definitions are typed against.

1. Replace the engine: install `@tanstack/react-table@^9.3.1` and remove version 8. It is an optional peer dependency of `@aurea-uds/react`, needed only for `@aurea-uds/react/data-grid`.
2. If you import `ColumnDef` from `@aurea-uds/react/data-grid`, keep writing `ColumnDef<Row>`: the grid's feature set is already inside the type.
3. If you import types straight from `@tanstack/react-table`, version 9 asks for the feature set first. Use `DataGridFeatures`, exported by `@aurea-uds/react/data-grid`:

| Version 8 | Version 9 with DataGrid |
|---|---|
| `ColumnDef<Row>` from the engine | `ColumnDef<Row>` from `@aurea-uds/react/data-grid` |
| `createColumnHelper<Row>()` | `createColumnHelper<DataGridFeatures, Row>()` |
| `FilterFn<Row>` | `FilterFn<DataGridFeatures, Row>` |
| `sortingFn` on a column | `sortFn` |
| `SortingFn<Row>` | `SortFn<DataGridFeatures, Row>` |
| `VisibilityState` from the engine | `VisibilityState` from `@aurea-uds/react/data-grid` (same shape) |

4. Each row must be an object or an array. A grid of plain strings or numbers no longer compiles: wrap each value, for example `{value: "a"}`.
5. If a cell or header you render reads `table.getIsSomeRowsSelected()`, it now means "at least one row", including when every row is selected. For a mixed state, add `&& !table.getIsAllRowsSelected()`. The grid's own "select all" box already does this.

Shift-clicking a row's box still selects only that row, as before.

## The AppShell default (0.113.0)

From 0.113.0, an `AppShell` with no arrangement props draws a different frame. Nothing stops compiling, but the screen changes:

| What | Before 0.113.0 | From 0.113.0 |
|---|---|---|
| Arrangement (`layout`) | `"app"`: the bar spans the window with the brand, and the sidebar starts below it | `"sidebar"`: the sidebar runs from the top to the bottom with the brand at its top, and the bar sits over the content alone |
| Sidebar skin with `layout="sidebar"` | floating, with the card radius and a margin around it | flush: against the edges, full height |
| Collapse button (`sidebarCollapsible`) | none, unless you asked for it | in the top bar, collapsing to a rail of icons |
| Light/dark switch (`themeToggle`) | none, unless you put one in `topbarActions` | at the far end of the top bar |

What stays the same: with nothing for the sidebar (no `navItems`, `navigation` or `sidebarFooter`) the arrangement is still `"app"`, with no sidebar. `layout="docs"` does not collapse by default. If you control `sidebarCollapsed` with your own button, the shell does not add a second one. There is still no line under the top bar (`topbarDivider` turns one on).

To keep the frame you had, pass the old values:

```tsx
import {AppShell} from "@aurea-uds/react";

export function Example() {
  return (
    <AppShell layout="app" sidebarCollapsible={false} themeToggle={false} brand={brand} navItems={items}>
      {children}
    </AppShell>
  );
}
```

If you already used `layout="sidebar"` with the floating sidebar, add `sidebarVariant="floating"`. If you already put a `ThemeToggle` in `topbarActions`, pass `themeToggle={false}`, or you get two.

## Old names that stay

These names are older than the current ones but are not deprecated for removal. They keep working in 1.0, and you do not need to change them:

- `Topbar`, the old name of `Header`, on the web and in React Native;
- `useValorResponsivo`, the old name of `useResponsiveValue`;
- `MenuItemDef`, the old type of a menu item, now `MenuEntry`;
- the `BottomNav` variants `flat`, `surface`, `pill` and `dock`, now `variant` with `indicator`;
- `onClick` on the web, which works the same as `onPress`;
- `onChange` on the web `Switch`, which still receives the input event; `onCheckedChange` receives true or false, on the web and in React Native;
- `variant` on the web `Badge` and `Chip`, which works the same as `tone`, the React Native name; with both, `tone` wins;
- `min` on `Grid`, the old name of `minColumnWidth`;
- `fill="brand"` on `Card`, the same card as `variant="brand"`. The new name asks for an `action` and is not clickable as a whole, so a yellow card that is a link or only decoration keeps `fill`;
- `onFilesChange` on `FileInput`, which works the same as `onChange`;
- `level` on the web `Heading` and `size` on the web `Paragraph`, which work the same as `type`, the React Native name (`type="h2"`, `type="body-sm"`); with both, `type` wins;
- `weight` as a word on the web `Text`, which works the same as the number (`bold` is `700`), the React Native form;
- `src` on `Avatar`, on `Image` and on the `NavList` avatar, and `srcDark` on `Image`, the same as `source` and `sourceDark`, the React Native names; with both, `source` wins;
- `timeout` in the web `useToast`, the same as `duration`, the React Native name;
- `name` on the React Native `IconButton`, the same as `icon`, the web name;
- `fullWidth` on the React Native `NumberField`, which changes nothing: the field already fills the line.

## After 1.0

The [versioning rules](./docs-versioning.html) apply: a name is deprecated in a minor release first, keeps working for at least six months, and is removed only in a major release. Each major release that removes names gets its own section on this page.
