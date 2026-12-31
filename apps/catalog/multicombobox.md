# MultiCombobox

MultiCombobox is the many-of-many Combobox: the picked options stay as chips inside the field, and typing filters what is left. It takes flat options or groups, and it accepts a remote search — you filter on your side, the component only shows and announces the result.

## Usage

```tsx
import {MultiCombobox} from "@aurea-uds/react";
```

```tsx
import {useState} from "react";
import {type ComboboxOption, MultiCombobox} from "@aurea-uds/react";

export function Example() {
  const [tags, setTags] = useState<ComboboxOption[]>([]);

  return (
    <MultiCombobox label="Tags" placeholder="Add a tag…" value={tags}
      onValueChange={setTags}
      items={[{value: "a11y", label: "Accessibility"}, {value: "perf", label: "Performance"}]} />
  );
}
```

- Selected options live as removable chips in the field, each with its own remove control.

- Flat items or grouped items ({label, items}) for a long, sectioned list.

- onInputChange plus loading: the search can be remote and the wait is announced, not silent.

- Base UI keyboard: arrows, Enter, Escape, and Backspace removing the last chip.

- disabled reaches the chips too: no removing what you cannot add.

- The list opens in a portal, above the page: type or press the arrow in the previews to open it.

## Examples

### Remote search

You own the query; the component shows the state of it. While loading, the list says so in place of the empty message, so this example clears the old results. Turn Keep loading on and open the list to see the wait.

```tsx
import {useState} from "react";
import {type ComboboxOption, MultiCombobox, Switch} from "@aurea-uds/react";

export function Example() {
  const people = [{value: "messenger", label: "Messenger"}, {value: "analyst", label: "Analyst"},
    {value: "curator", label: "Curator"}];
  const [picked, setPicked] = useState<ComboboxOption[]>([]);
  const [results, setResults] = useState(people);
  const [searching, setSearching] = useState(false);
  const [keep, setKeep] = useState(false);  // holds the wait, to see it
  // Stands for your own request.
  const search = (text: string) => {
    setSearching(true);
    setTimeout(() => {
      setResults(people.filter((p) => p.label.toLowerCase().includes(text.trim().toLowerCase())));
      setSearching(false);
    }, 400);
  };
  const loading = searching || keep;

  return (
    <>
      <MultiCombobox label="People" placeholder="Search…" items={loading ? [] : results}
        loading={loading} onInputChange={search} value={picked} onValueChange={setPicked} />
      <Switch label="Keep loading" checked={keep} onCheckedChange={setKeep} />
    </>
  );
}
```

### Grouped options

Sections with headings, for a list long enough to need them.

```tsx
import {MultiCombobox} from "@aurea-uds/react";

export function Example() {
  const items = [
    {label: "Actions", items: [{value: "button", label: "Button"}]},
    {label: "Inputs", items: [{value: "input", label: "Input"}]},
  ];

  return <MultiCombobox label="Components" items={items} value={picked} onValueChange={setPicked} />;
}
```

### In a form

With a name, each chosen option goes out with the form as its own value; required stops a submit with none; defaultValue starts with chips, with no state in the app.

```tsx
import {MultiCombobox} from "@aurea-uds/react";

export function Example() {
  return (
    <form action="/label">
      <MultiCombobox label="Tags" name="tags" required items={tags} defaultValue={[tags[0]]} />
    </form>
  );
}
```

### Disabled

The chips stay readable, and nothing can be added or removed.

```tsx
import {MultiCombobox} from "@aurea-uds/react";

export function Example() {
  return <MultiCombobox label="Tags" items={tags} value={picked} disabled />;
}
```

### At least one, with the error outside a Field

The same route as Combobox: aria-invalid and aria-describedby go to the input, where the reader announces them. Press Save with nothing chosen, then add a topic.

```tsx
import {useState} from "react";
import {Button, type ComboboxOption, MultiCombobox, Text} from "@aurea-uds/react";

export function Example() {
  const [topics, setTopics] = useState<ComboboxOption[]>([]);
  const [tried, setTried] = useState(false);
  const missing = tried && topics.length === 0;

  return (
    <form onSubmit={(e) => { e.preventDefault(); setTried(true); }}>
      <MultiCombobox label="Topics you follow" placeholder="Add a topic…" items={allTopics} value={topics}
        onValueChange={setTopics} aria-invalid={missing} aria-describedby={missing ? "topics-error" : undefined} />
      {missing && <Text id="topics-error" tone="danger">Pick at least one topic.</Text>}
      <Button type="submit" variant="primary">Save</Button>
    </form>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `ComboboxOption[] \| ComboboxOptGroup[]` | — | Flat options or groups with headings. |
| `value` | `ComboboxOption[]` | — | The selected options, as chips inside the field. They are recognised by their value: an equal option built again (a reloaded list, a server answer, saved data) shows as selected, picking it again removes it, and it is not added a second time. Give each option its own value. Pressing the text of a chip opens the list. |
| `onValueChange` | `(v) => void` | — | Fires with the new selection. Escape with the list closed does not clear it: the key passes on, so it can close the dialog around the field. |
| `defaultValue` | `ComboboxOption[]` | — | The options chosen at the start, without state in the app (uncontrolled). Use value + onValueChange to control it instead. |
| `name` | `string` | — | Identifies the field when a form is submitted: each chosen option goes out as its own value, under this name. |
| `required` | `boolean` | false | The form cannot be submitted with no option chosen, and the field is announced as required. Inside a Field with required, it arrives on its own. |
| `onInputChange` | `(text: string) => void` | — | For a remote search: you filter, the component only shows. |
| `loading` | `boolean` | false | Announces "Loading…" while your search is in flight. |
| `label` | `string` | — | Accessible name of the field. |
| `disabled` | `boolean` | false | Turns off the field, the buttons and the chip removals at once. |
| `empty` | `ReactNode` | "No results" | What the list shows when nothing matches. `loading` still wins over it, so the list never flashes 'No results' while a query is in flight. |
| `placeholder` | `string` | — | Shown while nothing is selected. With chips in the field it only shows on an empty selection. |
| `id` | `string` | — | Id of the INPUT, not of the container — it is what a <label htmlFor> has to point at. Without it one is generated. |
| `className` | `string` | — | Merged onto the field wrapper, not onto the input. |
| `aria-describedby` | `string` | — | Goes to the input, which is the focusable node. It is spelled out because this component unpacks a fixed list of props and silently drops anything else — that is what kept Field from reaching the input (AUD-0001). |
| `aria-invalid` | `boolean \| "true" \| "false"` | — | Same route and same reason as aria-describedby: the input carries it, the wrapper would not announce it. |
| `aria-labelledby` | `string` | — | Id of a name already written on screen. It wins over label and aria-label, and the field keeps that name while the list is open. Inside a Field it arrives on its own. |
| `aria-label` | `string` | — | Accessible name when there is no visible label — a filter in a grid without labels. With `label`, prefer `label`. |
