# Migration

The old names removed in 0.76.0, the DataGrid move to TanStack Table 9 in 0.83.0, the new AppShell default in 0.113.0 and the names and colors settled ahead of 1.0.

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

## New names ahead of 1.0

Aurea 1.0 keeps one name for each idea, and the new names arrive in 0.121.0. None of these renames breaks your code: every old name still works. Most are marked as deprecated in the types, so your editor shows them struck through. Move when it suits you. With both names on the same element, the new one wins; for a callback such as `onValueChange`, both run.

### Props and values

| Old name | Use instead | Where |
|---|---|---|
| `topbar`, and every `topbar…` prop | `header`, `header…` | `AppShell` |
| `isLoading` | `loading` | `Skeleton`; `SkeletonGroup` in React Native |
| `isDisabled` | `disabled` | `PressableFeedback` in React Native |
| `isEnabled={false}` | `disabled` | `ScrollShadow` in React Native |
| `errorMessage` | `error` | `TagGroup` |
| `onChange` | `onValueChange` | `SegmentedControl`, `Tabs`, `DatePicker`, `DateField`, `TimeField`, `CodeEditor`, `FileInput`; `Select` and `PhotoInput` in React Native |
| `onFilesChange` | `onValueChange` | `FileInput` |
| `onReachEnd`, `onReachStart` | `onEndReached`, `onStartReached` | `MessageList`, `Gallery` |
| `selected` | `selectedId` | `Gallery` |
| `danger` on an item | `destructive` | `ListBox` |
| `placement` | `side` | `Sidebar` |
| `startContent`, `endContent` | `leading`, `trailing` | `Stepper` |
| `ariaLabel` | `aria-label` | `CodeEditor` |
| `onItemClick` | `onItemPress` | `NotificationCenter` |
| `variant` | `tone` | `Alert`, `Status`, `Banner` (`variant="consent"` stays as it is) |
| `severity` | `tone` | `EventStream` events |
| `"primary"`, `"accent"` | `"brand"` | the tone of `Alert`, `Badge`, `Chip`, `Timeline`, `Text`, `Heading`, `Paragraph` and `Code` |

The CSS classes keep their names: `.topbar` is still the class of `Header`.

### React Native and helper names

Some public names were in Portuguese. These are the English ones:

| Old name | Use instead |
|---|---|
| `criarFolha` | `createStyles` |
| `comOpacidade` | `withOpacity` |
| `resolverTokens` | `resolveTokens` |
| `criarRegistroDeIcones` | `createIconRegistry` |
| `criarGlifo` | `createGlyph` (see below) |
| `AureaGlifoCaminho`, `AureaGlifoCirculo`, `AureaGlifoRetangulo`, `AureaGlifoDesenho` | `AureaGlyphPath`, `AureaGlyphCircle`, `AureaGlyphRect`, `AureaGlyphDrawing` |
| `ICONE_DA_VARIANTE` | `ALERT_ICONS` |
| `formatarContagem` | `formatBadgeCount` |
| `gravidadeDoEstado` | `stateSeverity` |
| `useCampo`, with `invalido` | `useField`, with `invalid` |
| `useGrupoDeCampo`, with `aoFocar` | `useInputGroup`, with `onFocusChange` |
| `separadoresDoLocale`, `AureaSeparadores`, with `grupo` | `localeSeparators`, `AureaSeparators`, with `group` |
| `formatarNumero`, `lerNumero` | `formatNumber`, `parseNumber` |
| `formatarTamanho`, `aceitaTipo` | `formatSize`, `matchesAccept` |
| `AureaFilaJustify` | `AureaRowJustify` |
| `pilha` on `Toast` | `stack` |
| `ESCALA`, `ESCALA_CONTAINER` (also on the web) | `BREAKPOINTS`, `CONTAINER_BREAKPOINTS` |
| `REM_EM_DP` (in `@aurea-uds/tokens/native`) | `REM_IN_DP` |
| `@aurea-uds/icons/carbon-para-phosphor.json` | `@aurea-uds/icons/carbon-to-phosphor.json` |

`createGlyph` draws on a box of 256 by 256, the size of the Aurea icons. `criarGlifo` drew on 32 by 32, and it still does. When you move a drawing made on 32, say so:

```tsx

const Sparkle = createGlyph({viewBox: "0 0 32 32", paths});
```

## Colors that leave ahead of 1.0

Nineteen color tokens that no Aurea component used are gone in 0.121.0. This is the one change on this page that can break your app: a CSS variable that no longer exists paints nothing, without an error. Search your stylesheets and your React Native code (`success500`, `oracle300` and so on) before you upgrade.

| Removed | Use instead |
|---|---|
| `--success-500`, `--success-700` | `--success` for a fill; `--success-400` for text, icons and borders |
| `--warning-500`, `--warning-800` | `--warning` for a fill; `--warning-400` for text, icons and borders |
| `--info-500`, `--info-800` | `--info` for a fill; `--info-400` for text, icons and borders |
| `--danger-500`, `--danger-800` | `--destructive` for a fill; `--danger-400` for text, icons and borders |
| `--oracle-300`, `--oracle-400`, `--oracle-500`, `--oracle-600`, `--oracle-700` | `--chart-1`, `--chart-2`, `--chart-3`, `--chart-4`, `--chart-5` |
| `--oracle-50`, `--oracle-100`, `--oracle-200` | your own token: they were `oklch(0.96 0.025 251.813)`, `oklch(0.9 0.06 251.813)` and `oklch(0.85 0.09 251.813)` |
| `--oracle-800`, `--oracle-900`, `--oracle-950` | your own token: they were `oklch(0.38 0.2 265.638)`, `oklch(0.31 0.16 265.638)` and `oklch(0.23 0.11 265.638)` |

The replacements are not the same color: they are the color each role has today.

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
- `onFilesChange` on `FileInput`, which works the same as `onValueChange`;
- `level` on the web `Heading` and `size` on the web `Paragraph`, which work the same as `type`, the React Native name (`type="h2"`, `type="body-sm"`); with both, `type` wins;
- `weight` as a word on the web `Text`, which works the same as the number (`bold` is `700`), the React Native form;
- `src` on `Avatar`, on `Image` and on the `NavList` avatar, and `srcDark` on `Image`, the same as `source` and `sourceDark`, the React Native names; with both, `source` wins;
- `timeout` in the web `useToast`, the same as `duration`, the React Native name;
- `name` on the React Native `IconButton`, the same as `icon`, the web name;
- `fullWidth` on the React Native `NumberField`, which changes nothing: the field already fills the line.

## After 1.0

The [versioning rules](./docs-versioning.html) apply: a name is deprecated in a minor release first, keeps working for at least six months, and is removed only in a major release. Each major release that removes names gets its own section on this page.
