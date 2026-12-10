# InvocationPanel

One execution: what was asked, the steps, what came out.

## Usage

```tsx
import {InvocationPanel} from "@aurea-uds/react";
```

```tsx
import {InvocationPanel} from "@aurea-uds/react";

export function Example() {
  return (
    <InvocationPanel
      title="Summarise the changelog"
      input="Summarise the last 20 entries."
      steps={[{id: "1", label: "read", detail: "20 entries", state: "done"}]}
      output="Three themes: performance, a11y, packaging."
    />
  );
}
```

## Examples

### Steps not started yet

state="pending" is a step that has not started: its text is dimmed. A step without a state is still done, as always — pass pending for the ones still waiting.

```tsx
import {InvocationPanel} from "@aurea-uds/react";

export function Example() {
  return (
    <InvocationPanel
      title="Draft the release note"
      running
      steps={[
        {id: "1", label: "read", detail: "20 entries", state: "done"},
        {id: "2", label: "cluster", state: "running"},
        {id: "3", label: "write the summary", state: "pending"},
        {id: "4", label: "check the links", state: "pending"},
      ]}
    />
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `ReactNode` | — | Names the panel, and names the region for a screen reader when it is a string. |
| `input` | `ReactNode` | — | What was asked. Yours to format — a prompt, a form, a payload. |
| `steps` | `InvocationStep[]` | — | What happened in between. A step with `content` becomes a native <details>: folding is platform behaviour, with keyboard and ARIA already in it, where the reference spends a library Collapsible to arrive at the same place. A step's state is pending, running, done (the default) or error; pending is a step that has not started, with its text dimmed (--muted-foreground). |
| `output` | `ReactNode` | — | What came out. |
| `running` | `boolean` | false | Marks `aria-busy` on the whole region. The reference animates the label with a shimmer instead — decoration a screen reader cannot reach and that reduced-motion would have to undo. |
| `className` | `string` | — | On the panel. |
