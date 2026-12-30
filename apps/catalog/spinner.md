# Spinner

Indeterminate activity indicator for a wait with no known end.

## Usage

```tsx
import {Spinner} from "@aurea-uds/react";
```

```tsx
import {Spinner} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Spinner size="sm" />
      <Spinner label="Loading results" />
      <Spinner size="lg" />
    </>
  );
}
```

## Examples

### Sizes

Four sizes; the label is what the screen reader says.

```tsx
import {Spinner} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Spinner label="Loading" size="sm" />
      <Spinner label="Loading" size="md" />
      <Spinner label="Loading" size="lg" />
      <Spinner label="Loading" size="xl" />
    </>
  );
}
```

### Decorative, beside words that already say it

When a text next to it already says what is being waited for, decorative hides the spinner from screen readers, so the wait is not announced twice. Type a city.

```tsx
import {useState} from "react";
import {Cluster, Input, Spinner, Text} from "@aurea-uds/react";

export function Example() {
  const cities = ["Lisbon", "London", "Lima", "Lyon", "Porto"];
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const found = cities.filter((city) => city.toLowerCase().includes(query.toLowerCase()));
  const search = (text: string) => { setQuery(text); setBusy(true); setTimeout(() => setBusy(false), 800); };   // your own request

  return (
    <>
      <Input aria-label="City" placeholder="Search a city…" value={query} onChange={(e) => search(e.target.value)} />
      <Cluster gap="tight" aria-live="polite">
        {busy && <Spinner decorative size="sm" />}
        <Text color="muted">{busy ? "Searching…" : `${found.length} cities`}</Text>
      </Cluster>
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `size` | `"sm" \| "md" \| "lg" \| "xl"` | "md" | 16, 24, 32, 40. The component default is md, 24; the bare glyph inside a button stays 16. |
| `label` | `string` | the provider's "Loading" | What is being waited for. Announced by screen readers. |
| `decorative` | `boolean` | false | Hides it from assistive tech. Use only inside a control that already announces the wait — a Button with `loading` does. |
