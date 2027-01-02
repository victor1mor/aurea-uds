# RadioGroup

RadioGroup is a set of radio options under one label, with a description and an error. It keeps the chosen value: each option says its own value, and the group hands it the checked state, the shared name and the change. The options are native radios, so Tab enters on the chosen one and the arrows move and choose.

## Usage

```tsx
import {RadioGroup, Radio} from "@aurea-uds/react";
```

```tsx
import {Radio, RadioGroup} from "@aurea-uds/react";

export function Example() {
  return (
    <RadioGroup label="Plan" description="You can change it later" name="plan" defaultValue="pro">
      <Radio value="basic" label="Basic" description="For one person" />
      <Radio value="pro" label="Pro" description="For a small team" />
      <Radio value="business" label="Business" description="For the whole company" />
    </RadioGroup>
  );
}
```

- role="radiogroup" named by the label; the description and the error are read with it.

- value / defaultValue / onValueChange, the same names as the native RadioGroup.

- orientation: vertical (16 before each option) or horizontal (16 between them).

- Each option can carry a description; with an error, every option is marked invalid.

## Examples

### Horizontal

The options in a row, 16 apart.

```tsx
import {Radio, RadioGroup} from "@aurea-uds/react";

export function Example() {
  return (
    <RadioGroup label="Size" orientation="horizontal" defaultValue="m">
      <Radio value="s" label="Small" />
      <Radio value="m" label="Medium" />
      <Radio value="l" label="Large" />
    </RadioGroup>
  );
}
```

### Disabled

No option can be chosen.

```tsx
import {Radio, RadioGroup} from "@aurea-uds/react";

export function Example() {
  return (
    <RadioGroup label="Delivery" disabled defaultValue="standard">
      <Radio value="standard" label="Standard" />
      <Radio value="express" label="Express" />
    </RadioGroup>
  );
}
```

### Cards

variant="card" makes each option a whole card; the chosen one rises with a shadow. With indicatorPlacement="none" the dot goes, and the card alone shows the choice.

```tsx
import {Radio, RadioGroup} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <RadioGroup label="Framework" variant="card" orientation="horizontal" defaultValue="vite">
        <Radio value="vite" label="Vite" description="A single-page app" />
        <Radio value="next" label="Next.js" description="Server components" />
        <Radio value="expo" label="Expo" description="iOS and Android" />
      </RadioGroup>
      <RadioGroup label="Theme" variant="card" indicatorPlacement="none" orientation="horizontal" defaultValue="gold">
        <Radio value="gold" label="Aurea Gold" />
        <Radio value="ember" label="Aurea Ember" />
      </RadioGroup>
    </>
  );
}
```

### With an error

The error closes the group, and every option is marked invalid.

```tsx
import {Radio, RadioGroup} from "@aurea-uds/react";

export function Example() {
  return (
    <RadioGroup label="Payment" required error="Choose how to pay">
      <Radio value="card" label="Card" />
      <Radio value="pix" label="Pix" />
    </RadioGroup>
  );
}
```

### The dot at the end

indicatorPlacement="end" puts the dot at the end of the row and the name at the start — in the list and on cards. The value of the native package.

```tsx
import {Radio, RadioGroup} from "@aurea-uds/react";

export function Example() {
  return (
    <RadioGroup label="Delivery" name="delivery" defaultValue="standard" indicatorPlacement="end">
      <Radio value="standard" label="Standard" description="Three to five days" />
      <Radio value="express" label="Express" description="Tomorrow" />
    </RadioGroup>
  );
}
```

### A scale of bare options

labelHidden on each RadioGroup.Item keeps the number for the screen reader; the ends of the scale are written once, one at each end of the row.

```tsx
import {useState} from "react";
import {Cluster, RadioGroup, Text} from "@aurea-uds/react";

export function Example() {
  const [score, setScore] = useState("");

  return (
    <>
      <Text weight="semibold">How easy was the setup?</Text>
      <div style={{display: "grid", gap: "var(--space-2)", width: "fit-content"}}>
        <RadioGroup label="How easy was the setup?" labelHidden orientation="horizontal" value={score} onValueChange={setScore}>
          {["1", "2", "3", "4", "5"].map((n) => <RadioGroup.Item key={n} value={n} label={n} labelHidden />)}
        </RadioGroup>
        <Cluster style={{justifyContent: "space-between"}}>
          <Text color="muted">Very hard</Text>
          <Text color="muted">Very easy</Text>
        </Cluster>
      </div>
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `ReactNode` | — | REQUIRED. The group's visible name — what the screen reader announces for the group. |
| `labelHidden` | `boolean` | false | Keeps the group name in the DOM but out of sight, as the Checkbox does: the options start at the top, without the 16 that separated them from the name. |
| `description` | `ReactNode` | — | A line under the label, joined to the group by aria-describedby. On React Native too, read as its own text. |
| `error` | `ReactNode` | — | The error at the end; marks every option invalid. On React Native the screen reader hears it on each option. |
| `value / defaultValue` | `string` | — | The chosen option's value: controlled, or where it starts. In the list, the selected option sits on a soft highlight (the text at 6%, reaching 8 above and below and 12 to the sides, with the card corner) that glides to the newly selected one with the firm spring; the old dot shrinks away. With reduced motion, it moves at once. On React Native the group keeps the choice only when you pass defaultValue or value. |
| `onValueChange` | `(value: string) => void` | — | Called with the value of the option chosen. |
| `name` | `string` | the group's own | The name of every option, for a form. Web only: nothing submits a form on React Native. |
| `orientation` | `"vertical" \| "horizontal"` | "vertical" | vertical stacks the options with 16 before each; horizontal puts them in a row with 16 between them. |
| `disabled` | `boolean` | false | No option can be chosen. |
| `invalid` | `boolean` | false | Paints every option invalid, as the native invalid; error already does it. |
| `required` | `boolean` | false | The asterisk on the label, and required on the options. On React Native it is the asterisk only. |
| `variant` | `"list" \| "card"` | "list" | card makes each option a whole card (the card skin: radius 22, the card padding and fill), 12 apart; the chosen card rises 4 with a large shadow and the selected-tab fill. The same name as the native RadioGroup. Still for people who ask for less motion; the focus ring goes around the whole card. The selected card lifts with the firm spring, on the web and on native. |
| `indicatorPlacement` | `"start" \| "end" \| "none"` | "start" | Where the dot sits: start (the default) or end, at the end of the row with the name at the start — the native package's value. none removes it, only with variant="card", where the card itself shows the choice; the option is still a native radio inside. Native too. |
| `RadioGroup.Item` | `component` | — | The option: the Radio (value, label, description, disabled), and icon — a picture before the name that switches to the filled form when the option is chosen, the same as the native package. |
