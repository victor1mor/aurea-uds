# TagGroup

TagGroup is a wrapping row of tags under one label. None, one or several can be selected, and each can be removed. The group is one Tab stop; the arrows move between the tags.

## Usage

```tsx
import {TagGroup} from "@aurea-uds/react";
```

```tsx
import {TagGroup} from "@aurea-uds/react";

export function Example() {
  return (
    <TagGroup label="Topics" selectionMode="multiple" defaultSelectedKeys={["travel"]}
      items={[{id: "news", label: "News"}, {id: "travel", label: "Travel"},
        {id: "gaming", label: "Gaming"}, {id: "shopping", label: "Shopping"}]} />
  );
}
```

- selectionMode none, single or multiple; the selected tag is in the light yellow wash.

- onRemove adds the X; Delete or Backspace remove the active tag, and the focus moves to the next.

- One Tab stop for the group; arrows, Home and End move between the tags.

- description and error under the tags, read with the group.

- Three sizes — 20, 24 and 32 high — and a variant for gray surfaces.

## Examples

### Removable

The X removes; so does Delete on the active tag.

```tsx
import {TagGroup} from "@aurea-uds/react";

export function Example() {
  return (
    <TagGroup label="Filters" items={filters} onRemove={(ids) => setFilters(f => f.filter(x => !ids.includes(x.id)))}
      description="Remove a filter to widen the search" />
  );
}
```

### Single selection

One at a time: picking a tag releases the one before. Picking the same tag again clears it.

```tsx
import {TagGroup} from "@aurea-uds/react";

export function Example() {
  const topics = [
    {id: "news", label: "News"}, {id: "travel", label: "Travel"},
    {id: "gaming", label: "Gaming"}, {id: "shopping", label: "Shopping"},
  ];

  return <TagGroup label="Section" selectionMode="single" defaultSelectedKeys={["news"]} items={topics} />;
}
```

### Sizes

20, 24 and 32 high. md is the default.

```tsx
import {TagGroup} from "@aurea-uds/react";

export function Example() {
  const topics = [
    {id: "news", label: "News"}, {id: "travel", label: "Travel"},
    {id: "gaming", label: "Gaming"}, {id: "shopping", label: "Shopping"},
  ];

  return (
    <>
      <TagGroup label="Small tags" size="sm" items={topics} />
      <TagGroup label="Medium tags" size="md" items={topics} />
      <TagGroup label="Large tags" size="lg" items={topics} />
    </>
  );
}
```

### On a gray surface

On a gray surface the neutral tag disappears into it. variant="surface" fills the tags with the card color instead.

```tsx
import {Card, TagGroup} from "@aurea-uds/react";

export function Example() {
  const topics = [
    {id: "news", label: "News"}, {id: "travel", label: "Travel"},
    {id: "gaming", label: "Gaming"}, {id: "shopping", label: "Shopping"},
  ];

  return (
    <Card variant="inset">
      <TagGroup label="Saved topics" variant="surface" items={topics} />
    </Card>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `ReactNode` | — | REQUIRED. The group's name. labelHidden keeps it for screen readers only. |
| `labelHidden` | `boolean` | false | Hides the label from the screen, not from screen readers. |
| `items` | `TagItem[]` | — | REQUIRED. {id, label, textValue?, icon?, disabled?}. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | "none" | none: a list. single/multiple: each tag toggles (aria-pressed); the selected one is in the light yellow wash. |
| `selectedKeys / defaultSelectedKeys` | `string[]` | — | The selected ids, controlled or not. A selected tag shows a check that draws in from left to right while the tag's width springs, and its neighbours glide along. |
| `onSelectionChange` | `(keys: string[]) => void` | — | Called with the new list. |
| `onRemove` | `(ids: string[]) => void` | — | With it each tag gets the X, and Delete/Backspace remove the active one; the focus goes to the neighbour. The removed tag shrinks away where it was and the others glide to their new places; a new tag arrives from a blur. |
| `description` | `ReactNode` | — | Help under the tags, in aria-describedby. |
| `error` | `ReactNode` | — | The error under the tags, in aria-describedby. |
| `errorMessage` | `ReactNode` | — | Deprecated: use `error`. Still works, as an alias; with both, `error` wins. |
| `size` | `"sm" \| "md" \| "lg"` | "md" | 20, 24, 32 high. |
| `variant` | `"default" \| "surface"` | "default" | The neutral fill, or the card fill (for a tag on a gray surface). |
| `className` | `string` | — | Added to the group. |
| `id` | `string` | — | The group's id. |
