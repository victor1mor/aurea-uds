# SearchField

SearchField is an Input that carries the search glyph inside the pill. The icon is decorative — the accessible name still comes from the label, because a magnifier is not a word. Everything else is the native input: type, value, events.

## Usage

```tsx
import {SearchField} from "@aurea-uds/react";
```

```tsx
import {SearchField} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <SearchField size="sm" />
      <SearchField />
      <SearchField size="lg" />
    </>
  );
}
```

- The glyph is inside the field and aria-hidden: decoration cannot be the accessible name.

- Native input underneath — value, onChange, onKeyDown and the rest behave as you expect.

- The icon is swappable (filter, catalog) for a field that filters rather than searches.

- For search that opens a list of results as you type, compose it with Combobox.

- The same props as the native SearchField: onSearchChange (after searchDelay, 250 ms by default), clearable and onSubmit (Enter).

- Pair with a scope Select when the same query can run over different sets.

## Examples

### Plain search

One field, one placeholder saying what is searchable.

```tsx
import {Field, SearchField} from "@aurea-uds/react";

export function Example() {
  return <Field label="Search"><SearchField placeholder="Search components…" /></Field>;
}
```

### Filter row

Search plus scope: the pair that heads most collections.

```tsx
import {SearchField, Select} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <SearchField placeholder="Filter rows…" />
      <Select aria-label="Category" defaultValue="all"><option value="all">All categories</option></Select>
    </>
  );
}
```

### Waiting for a pause

onSearchChange runs once the typing stops for searchDelay ms, so a remote search is not fired on every key. onChange still runs on every key; clearing with the X searches for "".

```tsx
import {Field, SearchField} from "@aurea-uds/react";

export function Example() {
  return (
    <Field label="Search orders">
      <SearchField onSearchChange={runSearch} searchDelay={400} placeholder="Order number" />
    </Field>
  );
}
```

### Search on Enter

onSubmit runs on Enter with the text. With it, Enter does not submit a form around the field: the app does.

```tsx
import {Field, SearchField} from "@aurea-uds/react";

export function Example() {
  return (
    <Field label="Search the archive" hint="Press Enter to search">
      <SearchField onSubmit={runSearch} placeholder="Contract name" />
    </Field>
  );
}
```

### Without the clear button

clearable={false} removes the X; Escape still clears the field.

```tsx
import {Field, SearchField} from "@aurea-uds/react";

export function Example() {
  return <Field label="Tag"><SearchField icon="funnel" clearable={false} defaultValue="urgent" /></Field>;
}
```

### As a filter

Same control, different glyph: what it does to the list is filter, not search.

```tsx
import {SearchField} from "@aurea-uds/react";

export function Example() {
  return <SearchField icon="funnel" placeholder="Filter by name…" />;
}
```

### With an action

When the query costs something to run, give it an explicit button as well as Enter.

```tsx
import {Button, SearchField} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <SearchField placeholder="Search the archive…" />
      <Button variant="primary">Search</Button>
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `icon` | `IconName` | search | The glyph inside the field. Decorative — the accessible name comes from the label. |
| `placeholder` | `string` | — | What can be searched, e.g. "Search components…". |
| `value / defaultValue` | `string` | — | Controlled or uncontrolled. |
| `size` | `Responsive<FieldSize>` | md | The system's size step. The glyph shrinks with it. |
| `width` | `string` | — | The field width: "20rem" or "auto". Without it, 100% of the line as always. `size` changes height and type, never width. On native: rem, % or px, and "auto" for the size of its content in a row. |
| `onSearchChange` | `(query: string) => void` | — | Called with the text once the typing pauses for searchDelay — the place to run a search that costs something. Clearing (the X or Escape) calls it with "". onChange still runs on every key. The same name as the native SearchField. |
| `searchDelay` | `number` | 250 | How long the typing must pause before onSearchChange, in ms; 0 calls on every key. The same default as the native SearchField and Combobox. |
| `clearable` | `boolean` | true | The Aurea clear button, shown while there is text. false removes it; Escape still clears. The same name as the native SearchField. When it appears, it grows in from half its size with a spring and out of a slight blur (on native, it grows in); when the field empties, it shrinks out, faster. |
| `onSubmit` | `(query: string) => void` | — | Called on Enter with the text. With it, Enter does not submit a form around the field — the app does. The same name as the native SearchField. |
