# Table

Presents rows and columns of data — also a comparison table: groups of rows, the row's name pinned while scrolling sideways, the header pinned while scrolling down, the best value marked and a 'differences only' switch. Every cell has tabular figures, so price and year columns line up.

## Usage

```tsx
import {Table} from "@aurea-uds/react";
```

```tsx
import {Table} from "@aurea-uds/react";

export function Example() {
  return (
    <Table fit caption="Team">
      <thead><tr><th>Name</th><th>Role</th></tr></thead>
      <tbody>
        <tr><td>Messenger</td><td>Owner</td></tr>
        <tr><td>Analyst</td><td>Editor</td></tr>
      </tbody>
    </Table>
  );
}
```

## Examples

### Highlighted column (plans)

highlightColumn gives one column the highlight; when it changes, the highlight glides to the new one. Say which one is chosen in text too — here, a Badge in the header. The checks draw in when the table comes into view, and a cell marked data-roll rolls its price when it changes.

```tsx
import {Badge, Icon, Table} from "@aurea-uds/react";

export function Example() {
  return (
    <Table caption="Plans" fit highlightColumn={plan}>
      <thead><tr><th>Feature</th><th>Basic</th><th>Team</th><th>Business <Badge>Chosen</Badge></th></tr></thead>
      <tbody>
        <tr><th scope="row">Price a month</th><td data-roll>{price.basic}</td><td data-roll>{price.team}</td><td data-roll>{price.business}</td></tr>
        <tr><th scope="row">Single sign-on</th><td>—</td><td>—</td><td><Icon name="check" label="Yes" /></td></tr>
      </tbody>
    </Table>
  );
}
```

### Rows

variant="rows" drops the frame: each row is a capsule, 4 apart, gray on hover; the row the app marked with data-selected is yellow. It fits the width.

```tsx
import {Table} from "@aurea-uds/react";

export function Example() {
  return (
    <Table variant="rows" caption="Members">
      <thead><tr><th>Name</th><th>Role</th></tr></thead>
      <tbody>
        <tr><td>Messenger</td><td>Owner</td></tr>
        <tr data-selected=""><td>Analyst</td><td>Editor</td></tr>
        <tr><td>Curator</td><td>Viewer</td></tr>
      </tbody>
    </Table>
  );
}
```

### Striped

striped gives every other body row a fill — the 1st, the 3rd — so the eye can follow a row across a wide table. It works with both variants; in rows, the striped row takes the 16 corner.

```tsx
import {Table} from "@aurea-uds/react";

export function Example() {
  return (
    <Table variant="rows" striped caption="The three attributes">
      <thead><tr><th>Attribute</th><th>Values</th></tr></thead>
      <tbody>
        <tr><td>data-theme</td><td>light, dark</td></tr>
        <tr><td>data-density</td><td>compact, comfortable, spacious</td></tr>
        <tr><td>data-brand</td><td>ember, sun, honey…</td></tr>
      </tbody>
    </Table>
  );
}
```

### Dividers

dividers draws a light line between the body rows, none after the last — the frame stays and nothing moves. Without it, the rows are told apart by the white of the cells alone.

```tsx
import {Table} from "@aurea-uds/react";

export function Example() {
  return (
    <Table fit dividers caption="Team, with dividers">
      <thead><tr><th>Name</th><th>Role</th></tr></thead>
      <tbody>
        <tr><td>Messenger</td><td>Owner</td></tr>
        <tr><td>Analyst</td><td>Editor</td></tr>
        <tr><td>Curator</td><td>Viewer</td></tr>
      </tbody>
    </Table>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `caption` | `ReactNode` | — | Rendered as a real <caption>, and when it is a string it also becomes the accessible name of the scroll region around the table. Without it the region falls back to "Table". |
| `stickyHeader` | `boolean` | false | The header stays at the top of the table's box while the body scrolls inside it — the same name and mechanism as DataGrid. The box gets a ceiling, `--table-max-h` (60vh by default), set in CSS: a box with no ceiling never scrolls inside itself. It pins to the box, not to the page: the box also scrolls sideways, and a sticky element only sticks to its nearest scroll container. Web only: on native each row is a card. |
| `stickyFirstColumn` | `boolean` | false | The first column — the name of each row — stays put while the table scrolls sideways, on an opaque background so the rest slides under it, with a hairline at its end. With stickyHeader too, the corner stays above both. Web only: on native each row is a card. |
| `fit` | `boolean` | false | Kept for compatibility: the table already fits its box by default, and scrolls sideways only when its content does not fit. For a comparison on a narrow phone, choose which two items to show (a Select above the table). Web only: on native each row is a card. |
| `differencesOnly` | `boolean` | false | The 'differences only' view — hides the rows the page marked as identical with <tr data-same>. The table does not compare cells itself; the page knows which rows are equal and owns the switch. On native, the app marks the row object with same: true. |
| `dividers` | `boolean` | false | A light line between the body rows, none after the last — the frame stays. The line is the text color at 10%, the same light line as the outline card, and no measurement changes: the cell's bottom border already exists and only gains a color. A named exception to the no-line rule, drawn only when the app asks for it. No effect with variant="rows", and the Ember brand stays without it. |
| `variant` | `"default" \| "rows"` | "default" | rows drops the frame: each row is a 54 capsule, 4 apart; --fill-1 on hover; a row with data-selected (the one the app marked) the yellow at 14%. The head in uppercase code font, muted, without fill or column dividers. It fits the width. On React Native, where each row is a card, rows drops the card fill and keeps the rows 4 apart; a pressable row darkens to the text at 6% while pressed. |
| `striped` | `boolean` | false | Gives every other body row a fill — the 1st, the 3rd and so on — so the eye can follow a row across a wide table. Works with both variants; in rows, the striped rows take the 16 corner. It is a fill, not a line. On React Native the striped cards are the text at 6% over the card; with rows, the text at 6% with the 16 corner. |
| `highlightColumn` | `number` | none | The highlighted column, counted from 0 in reading order: its cells get the yellow at 10% over the cell fill (group bands are left out). When it changes, the highlight glides from the old column to the new one on the firm spring. Color only: also say in text which one is chosen (a Badge in the header), because color alone does not reach someone who cannot see it (WCAG 1.4.1). On native the column is counted in the order of columns, and its cell is highlighted in every card, without the glide. |
| `children` | `ReactNode` | — | The <thead> and <tbody>, written by you. This is the presentational table; the one that sorts, filters and pages is DataGrid. A cell marked data-roll rolls its number when the text changes (a plan's price going from monthly to yearly): the digits turn the way the number moved, the same rolling number as the KPI. The screen reader reads the cell, which already holds the new value. |
| `className` | `string` | — | On the <table>. The wrapper around it is focusable (tabIndex 0) so a table wider than the screen can be scrolled with the keyboard, not only by dragging. |
