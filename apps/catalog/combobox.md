# Combobox

Combobox is a Select you can type into: the list filters as you write, and the value is still one option out of the set. It runs on Base UI, so the keyboard contract — arrows, Enter, Escape, type-ahead — is the APG one and not our improvisation. If the user never needs to type, a Select is lighter and works everywhere.

## Usage

```tsx
import {Combobox} from "@aurea-uds/react";
```

```tsx
import {Combobox} from "@aurea-uds/react";

export function Example() {
  const items = [
    {value: "button", label: "Button"},
    {value: "badge", label: "Badge"},
    {value: "combobox", label: "Combobox"},
  ];

  return (
    <>
      <Combobox size="sm" aria-label="Small" placeholder="Small" items={items} />
      <Combobox aria-label="Medium" placeholder="Medium (default)" items={items} />
      <Combobox size="lg" aria-label="Large" placeholder="Large" items={items} />
    </>
  );
}
```

- Base UI underneath: arrows move, Enter picks, Escape closes, and focus returns where it came from.

- Options are DATA ({value, label, description?, disabled?}) — no children to keep in sync with the filter.

- Typing filters the list; the value is still one option, never free text.

- An empty result says so in words, from the i18n dictionary.

- disabled goes on the whole control: field and both buttons, never one without the other.

- The list opens in a portal, above the page: type or press the arrow in the previews to open it.

- The same search props as the native Combobox: onSearchChange (after searchDelay, 250 ms by default), loading, onEndReached, searchPlaceholder and clearable.

## Examples

### Single choice

One option out of many, with the list filtering as you type.

```tsx
import {useState} from "react";
import {Combobox, type ComboboxOption} from "@aurea-uds/react";

export function Example() {
  const [value, setValue] = useState<ComboboxOption | null>(null);

  return (
    <Combobox label="Component" placeholder="Search…" value={value}
      onValueChange={setValue}
      items={[{value: "button", label: "Button"}, {value: "badge", label: "Badge"}]} />
  );
}
```

### Options with a description

description puts a second, quieter line under the label, and the screen reader hears it as the option's description; the filter still looks only at the label. disabled shows an option that cannot be picked.

```tsx
import {Combobox} from "@aurea-uds/react";

export function Example() {
  const plans = [
    {value: "free", label: "Free", description: "One project, community support"},
    {value: "team", label: "Team", description: "Unlimited projects, shared billing"},
    {value: "enterprise", label: "Enterprise", description: "Talk to sales first", disabled: true},
  ];

  return <Combobox label="Plan" placeholder="Search…" items={plans} />;
}
```

### Inside a Field

The Field names the question; the Combobox holds the answer.

```tsx
import {Combobox, Field} from "@aurea-uds/react";

export function Example() {
  return (
    <Field label="Assignee" hint="Who picks this up">
      <Combobox items={people} value={who} onValueChange={setWho} />
    </Field>
  );
}
```

### In a form

With a name, the chosen option goes out with the form as its value; required stops an empty submit and is announced; defaultValue starts it chosen, with no state in the app.

```tsx
import {Combobox, Field} from "@aurea-uds/react";

export function Example() {
  return (
    <form action="/assign">
      <Field label="Assignee" required>
        <Combobox name="assignee" items={people} defaultValue={people[1]} />
      </Field>
    </form>
  );
}
```

### Remote search

With onSearchChange the app searches and Aurea draws what arrives, without filtering it again; it is called after searchDelay (250 ms by default; 0 calls on every letter). loading shows the wait in place of the empty message, searchPlaceholder is the hint while the list is open, and onEndReached says the end of the list was reached — where a remote catalogue pages. Turn Keep loading on and open the list to see the wait.

```tsx
import {useState} from "react";
import {Combobox, Switch} from "@aurea-uds/react";

export function Example() {
  const fruits = [
    {value: "apple", label: "Apple"}, {value: "banana", label: "Banana"}, {value: "cherry", label: "Cherry"},
    {value: "grape", label: "Grape"}, {value: "lemon", label: "Lemon"}, {value: "mango", label: "Mango"},
  ];
  const [items, setItems] = useState(fruits);
  const [searching, setSearching] = useState(false);
  const [keep, setKeep] = useState(false);  // holds the wait, to see it
  // Stands for your own request.
  const search = (text: string) => {
    setSearching(true);
    setTimeout(() => {
      setItems(fruits.filter((f) => f.label.toLowerCase().includes(text.trim().toLowerCase())));
      setSearching(false);
    }, 400);
  };

  return (
    <>
      <Combobox label="Fruit (remote)" items={items}
        onSearchChange={search} loading={searching || keep}
        placeholder="Pick a fruit" searchPlaceholder="Search the catalogue" />
      <Switch label="Keep loading" checked={keep} onCheckedChange={setKeep} />
    </>
  );
}
```

### Without the clear button

clearable={false} takes the x away, for a choice that must always have a value.

```tsx
import {Combobox} from "@aurea-uds/react";

export function Example() {
  return <Combobox label="Plan" items={plans} defaultValue={plans[0]} clearable={false} />;
}
```

### Disabled

The field and both buttons go down together — a locked field that still opens is not locked.

```tsx
import {Combobox} from "@aurea-uds/react";

export function Example() {
  return <Combobox label="Component" placeholder="Search…" items={items} disabled />;
}
```

### Required, with the error outside a Field

The form will not continue without a country. Outside a Field the app passes aria-invalid and points aria-describedby at its own message, so the field turns red and the reader hears why. Press Continue with the field empty, then pick one.

```tsx
import {useState} from "react";
import {Button, Combobox, type ComboboxOption, Text} from "@aurea-uds/react";

export function Example() {
  const [country, setCountry] = useState<ComboboxOption | null>(null);
  const [tried, setTried] = useState(false);
  const missing = tried && !country;

  return (
    <form onSubmit={(e) => { e.preventDefault(); setTried(true); }}>
      <Combobox label="Ship to" placeholder="Search a country…" items={countries} value={country}
        onValueChange={setCountry} aria-invalid={missing} aria-describedby={missing ? "ship-error" : undefined} />
      {missing && <Text id="ship-error" tone="danger">Pick a country to ship to.</Text>}
      <Button type="submit" variant="primary">Continue</Button>
    </form>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `ComboboxOption[] \| ComboboxOptGroup[]` | — | The options, as data: {value, label, description?, disabled?} (description is a second, quieter line under the label, read as the option's description; disabled shows an option that cannot be picked) — or groups of them, {label, items}. Grouping is the engine's own shape: the same `items` prop takes either, and the kind is read from the first element. Do not mix flat with grouped. On native, the sheet follows the filtered list's height with the smooth spring instead of jumping. |
| `value` | `ComboboxOption \| null` | — | The selected option, or null. It is recognised by its value: an equal option built again (a reloaded list, a server answer, saved data, an object written inline) counts as the same one, and the field shows the label you pass here. Give each option its own value. |
| `onValueChange` | `(v) => void` | — | Fires with the chosen option. |
| `defaultValue` | `ComboboxOption \| null` | — | The option chosen at the start, without state in the app (uncontrolled). Use value + onValueChange to control it instead. On native, the field keeps the choice only with defaultValue or value. |
| `name` | `string` | — | Identifies the field when a form is submitted: the chosen option goes out as its value, under this name. Web only: on a phone nothing sends a form. |
| `required` | `boolean` | false | The form cannot be submitted empty, and the field is announced as required. Inside a Field with required, it arrives on its own. Web only: on a phone nothing sends a form. |
| `placeholder` | `string` | — | Shown while nothing is selected. |
| `label` | `string` | — | Accessible name of the field. On native, a string label is written above the field and names the trigger; inside a Field, the Field's label wins. |
| `disabled` | `boolean` | false | Turns off the field and both buttons at once. |
| `empty` | `ReactNode` | "No results" | What the list shows when nothing matches. A fixed string cannot say 'no fruit by that name', and the engine always allowed the content to be written. |
| `onSearchChange` | `(query: string) => void` | — | What the person typed, after searchDelay, with the native name. With it, Aurea does not filter: items is the list the app already searched (a remote catalogue), and Aurea draws what comes back. |
| `searchDelay` | `number` | 250 | The wait in ms before onSearchChange is called, as on native. 0 calls it on every letter. |
| `loading` | `boolean` | false | The app's search has not come back yet: the list shows the wait in place of the empty message, or above the list while the previous results are still on screen. |
| `onEndReached` | `() => void` | — | The list was scrolled near its end — where a remote catalogue brings the next page. A list that does not fill its height has reached the end too, and it does not fire while loading. |
| `searchPlaceholder` | `string` | — | The hint in the empty field while the list is open (the field becomes the search); closed, placeholder applies. |
| `clearable` | `boolean` | true | The clear button (x) when something is chosen. false takes it away. |
| `size` | `Responsive<'sm' \| 'md' \| 'lg'>` | md | The system's size step, not the HTML character count — it paints the inner input with the same .input-sm/.input-lg skin as the rest of the field family. Responsive: it resolves in the CSS layer, so it costs no observer. |
| `id` | `string` | — | Id of the INPUT, not of the container — it is what a <label htmlFor> has to point at. Without it one is generated. Web only. |
| `className` | `string` | — | Merged onto the field wrapper, not onto the input. Web only. |
| `aria-describedby` | `string` | — | Goes to the input, which is the focusable node. It is spelled out because this component unpacks a fixed list of props and silently drops anything else — that is what kept Field from reaching the input (AUD-0001). Web only: on native, Field does it. |
| `aria-invalid` | `boolean \| "true" \| "false"` | — | Same route and same reason as aria-describedby: the input carries it, the wrapper would not announce it. Web only. |
| `aria-labelledby` | `string` | — | Id of a name already written on screen. It wins over label and aria-label, and the field keeps that name while the list is open. Inside a Field it arrives on its own. Web only. |
| `aria-label` | `string` | — | Accessible name when there is no visible label — a filter in a grid without labels. With `label`, prefer `label`. Web only. |
