# Stepper

Progress through numbered steps, for a task that happens in a fixed order.

## Usage

```tsx
import {Stepper} from "@aurea-uds/react";
```

```tsx
import {Stepper} from "@aurea-uds/react";

export function Example() {
  return (
    <Stepper label="Publishing" items={[
      {label: "Setup", state: "done"},
      {label: "Access", state: "done"},
      {label: "Checks", state: "error"},
      {label: "Publish", optional: "Optional"},
    ]} />
  );
}
```

## Examples

### The content of each step

children is the content of the current step, under the steps — a form in several steps. Going forward, the new content comes in from the end of the line; going back, from the start; and the frame springs to the new height. A step note (optional) that changes rises in.

```tsx
import {useState} from "react";
import {Button, Stepper} from "@aurea-uds/react";

export function Example() {
  const steps = ["Account", "Address", "Review"];
  const [step, setStep] = useState(0);

  return (
    <>
      <Stepper label="Sign-up" items={steps.map((label, n) => ({label,
        state: n < step ? "done" : n === step ? "active" : "default"}))}>
        {step === 0 ? <p>Your account</p> : step === 1 ? <p>Your address</p> : <p>Review and send</p>}
      </Stepper>
      <Button variant="outline" size="sm" disabled={step === 0} onPress={() => setStep(step - 1)}>Back</Button>
      <Button size="sm" disabled={step === 2} onPress={() => setStep(step + 1)}>Next</Button>
    </>
  );
}
```

### Disabled step

disabled on a step dims it and shows the not-allowed cursor; a click does nothing. A step with onPress or href becomes a <button aria-disabled> — a disabled link does not exist in HTML — and stays in the Tab order, like the disabled tab and the unavailable row of NavList.

```tsx
import {Stepper} from "@aurea-uds/react";

export function Example() {
  return (
    <Stepper label="Publishing" items={[
      {label: "Configure", state: "done", onPress: () => go(0)},
      {label: "Permissions", state: "active", onPress: () => go(1)},
      {label: "Review", onPress: () => go(2)},
      {label: "Publish", onPress: () => go(3), disabled: true},
    ]} />
  );
}
```

### Path

variant="path" is a path you choose on: big numbered dots on one thick rail, the chosen one inverted and larger, and two ends that do not click. On a narrow container, four per row and no rail.

```tsx
import {Stepper} from "@aurea-uds/react";

export function Example() {
  return (
    <Stepper variant="path" label="Before 1.0" leading="0.x" trailing="1.0" items={[
      {label: "Finish the open requests", onPress: () => {}},
      {label: "Review every component", state: "active", onPress: () => {}},
      {label: "Run on iOS devices", onPress: () => {}},
      {label: "An independent audit", onPress: () => {}},
    ]} />
  );
}
```

### Bar

variant="bar" is progress in parts: each part is the link to its step and turns green when the step is done. leading names the bar; trailing counts, and is announced when it changes.

```tsx
import {Stepper} from "@aurea-uds/react";

export function Example() {
  return (
    <Stepper variant="bar" label="Setup progress" leading="Your setup" trailing="2 of 4 done" items={[
      {label: "Install, done", state: "done", href: "#install"},
      {label: "Import the styles, done", state: "done", href: "#styles"},
      {label: "Add the provider", href: "#provider"},
      {label: "Your first component", href: "#first"},
    ]} />
  );
}
```

### Your own done and error marks

doneIcon and errorIcon change the drawing of a finished step and of a step with an error — a sprite name or the app's own drawing. false shows the number instead. The same prop as the native package.

```tsx
import {Stepper} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Stepper label="Release" doneIcon="seal-check" errorIcon="warning" items={[
        {label: "Build", state: "done"},
        {label: "Tests", state: "error"},
        {label: "Publish"},
      ]} />
      <Stepper label="Release" doneIcon={false} errorIcon={false} items={[
        {label: "Build", state: "done"},
        {label: "Tests", state: "error"},
        {label: "Publish"},
      ]} />
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `StepItem[]` | none | REQUIRED. One entry per step: label, state, optional note, and an optional handler. The number comes from the position, so it can never drift. |
| `items[].state` | `"default" \| "active" \| "done" \| "error"` | "default" | `done` shows a check, `error` shows the error glyph in the danger color, `active` is the one announced as current. |
| `items[].optional` | `ReactNode` | none | A note under the label, for a step that may be skipped. |
| `items[].onPress` | `() => void` | none | Makes the step a real button, for a flow the user may enter at any point. Without it (or onClick) the step is not interactive. The same name as on native. |
| `items[].onClick` | `() => void` | none | An alias of items[].onPress, kept for compatibility; with both, both run, onPress first. |
| `items[].href` | `string` | — | Makes the step a link (in the bar, each part leads to its step). |
| `items[].disabled` | `boolean` | false | A step that cannot be opened yet: dimmed, with the not-allowed cursor, and a click does nothing. A step with onPress or href becomes a <button aria-disabled> (a disabled link does not exist in HTML) and stays in the Tab order. The same name on native. |
| `label` | `string` | the provider's "Steps" | Accessible name of the whole list. |
| `variant` | `"default" \| "path" \| "bar"` | "default" | path: a path you choose on — 50 dots (--control-h-xl) on the card with the small shadow, numbers in the code font, one 8 rail (--fill-2) end to end, the chosen step inverted and 56; the labels stay for screen readers; under a 30rem container, four per row and no rail. bar: progress in parts — each step is a 12 part of the bar, 6 apart, the link or button of its step, green when done; the label stays for screen readers. |
| `orientation` | `"horizontal" \| "vertical"` | "horizontal" | vertical: one step under the other, for a narrow column — the dot on the start side, the label beside it (--space-3), the optional note under the label, --space-6 between steps, and the connecting line running down between the dots (yellow when the next step is done or current). Only with variant="default"; path and bar keep their own layout. On native, when a horizontal step name is wider than its column (a phone), only the current step name is drawn, under the row; the other names stay for the screen reader. |
| `startContent / endContent` | `ReactNode` | — | path: the two ends that do not click (the start one in the brand yellow). bar: the name before the bar (600) and the count after it (code font, role=status, announced when it changes). |
| `className` | `string` | — | Merged onto the outermost element, after the Aurea skin — your class wins on a tie. |
| `doneIcon` | `AureaIcon \| false` | "check" | The drawing of a finished step: a sprite name or the app's own drawing. false shows the number. The path variant always shows the number. The same prop as the native package. |
| `errorIcon` | `AureaIcon \| false` | "x-circle" | The drawing of a step with an error: a sprite name or the app's own drawing. false shows the number. The same prop as the native package. |
| `children` | `ReactNode` | — | The content of the current step (a multi-step form), under the steps. When the current step changes, the new content comes in --space-2 from the side you are moving to (forward, from the end of the line; back, from the start) and the frame springs from the old height to the new one. A step note (optional) that changes rises in. Only with the default variant. Web and native. |
| `leading` | `ReactNode` | — | What comes before the steps: the start end of `path`, or the name before the bar in `bar`. The same name as in `Button` and `Badge`. |
| `startContent` | `ReactNode` | — | Deprecated: use `leading`. Still works, as an alias; with both, `leading` wins. |
| `trailing` | `ReactNode` | — | What comes after the steps: the end of `path`, or the count after the bar in `bar`. |
| `endContent` | `ReactNode` | — | Deprecated: use `trailing`. Still works, as an alias; with both, `trailing` wins. |
