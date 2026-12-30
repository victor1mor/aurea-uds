# AgentStatus

The state of an agent, in one fixed vocabulary.

## Usage

```tsx
import {AgentStatus} from "@aurea-uds/react";
```

```tsx
import {AgentStatus} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <AgentStatus state="idle" />
      <AgentStatus state="running" />
      <AgentStatus state="paused" />
      <AgentStatus state="error" />
      <AgentStatus state="completed" />
    </>
  );
}
```

## Examples

### Every state

thinking is the one between running and the answer: the agent is working, and has nothing to show yet.

```tsx
import {AgentStatus} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <AgentStatus state="idle" />
      <AgentStatus state="running" />
      <AgentStatus state="thinking" />
      <AgentStatus state="paused" />
      <AgentStatus state="error" />
      <AgentStatus state="completed" />
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `state` | `"idle" \| "thinking" \| "running" \| "paused" \| "error" \| "completed"` | "idle" | Six states. Each maps to a Status variant instead of a loose color: writing `text-yellow-500` inside the component would fix the color there, and color inside a component is what this design system forbids. |
| `label` | `ReactNode` | — | Overrides the built-in wording. The default is translated; replace it when your domain calls the state something else. |
| `className` | `string` | — | On the status element. |
