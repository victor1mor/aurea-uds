# v0.118.0

DataGrid keeps your page and never gets stuck on select all, option groups work inside any layout, and Field names its control on server pages.

## Added

- `@aurea-uds/react`: `isRowSelectable` on `DataGrid` says which rows a person can select. The others show a disabled checkbox and are left out of the count of the header checkbox.

## Fixed

- `@aurea-uds/react`: `DataGrid` stays on the current page when you select a row or redraw. The header checkbox no longer gets stuck on the dash when your app refuses a row, a header with `stickyHeader="page"` stays in place while a `Select` or `Dialog` is open, text typed in the detail panel of one row no longer shows in another, and the focus ring of a header cell is drawn in full.
- `@aurea-uds/react`: `RadioGroup` and `CheckboxGroup` work with options inside a `Stack`, a fragment or a component of your own. Nothing was selected and your app was not told about changes.
- `@aurea-uds/react`: `ListBox` stays reachable with Tab when the focused item leaves the list, and an option keeps its description when its id has a space.
- `@aurea-uds/react`: inside a dialog, the first Escape in a `SearchField` only clears the text. It used to close the dialog too.
- `@aurea-uds/react`: `Field` connects its label, hint and error to the control on a server page, inside a layout box, and through a component of your own. A screen reader used to hear a field with no name.
- `@aurea-uds/react`: in a `Form`, focus goes to the first refused field also when it is a group, a date or a file, and `requestSubmit` called while choosing sends the new choice.
- `@aurea-uds/core`: a `DataGrid`, `Table` or `Calendar` inside `Prose` keeps its own size. It used to shrink to its text and leave an empty strip on the right.
- `@aurea-uds/core`: the example box of `CodeBlock` with `previewLayout="stacked"` has matching corners inside and out.

## Changed

- `DataGrid`: a row that cannot be selected has no `aria-selected`. With a controlled `page`, `onPageChange` is also called when a search, a filter, a sort or a shorter list changes the page.
- A read-only `SearchField` keeps its text on Escape.

## Site

- The home page, the page titles, the example at the top of each component page, the Quick Start cards and the example boxes are easier to read, and each example uses the real colors of the component.
- Components, hooks and releases are counted once, with the same number on every page.
- The Health page lists each check by subject and includes the weekly run.
- On the Tokens page every color can be seen in both themes, and corners are shown larger.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.118.0 @aurea-uds/core@0.118.0 @aurea-uds/fonts@0.118.0 @aurea-uds/icons@0.118.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.118.0
```
