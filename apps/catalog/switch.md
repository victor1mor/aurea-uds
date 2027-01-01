# Switch

Switch applies now. Flip it and the setting is on — no Save button in between. That is the whole difference from Checkbox, which changes a value the form will submit later. It carries role="switch", so the screen reader says "on" and "off" instead of "checked".

## Usage

```tsx
import {Switch} from "@aurea-uds/react";
```

```tsx
import {Switch} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Switch label="Email notifications" defaultChecked />
      <Switch label="Weekly digest" />
      <Switch label="Mentions only" />
    </>
  );
}
```

- role="switch": announced as on/off, which is what an immediate setting is.

- The label is required and part of the target — the words toggle it too.

- Effect is immediate. If the change needs a Save button, the control is a Checkbox.

- Never use it for a destructive setting without confirmation: there is no submit step to think in.

## Examples

### On a surface

Inside a Card, with the section title above: the setting reads as part of that area.

```tsx
import {Card, Switch} from "@aurea-uds/react";

export function Example() {
  return (
    <Card>
      <strong>Notifications</strong>
      <Switch label="Email" defaultChecked />
      <Switch label="Push" />
    </Card>
  );
}
```

### With a description, and the switch at the end

The muted line under the name, and indicatorPlacement="end" to put the switch after the text — a notification setting.

```tsx
import {Switch} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Switch label="Allow notifications" description="Receive push notifications" defaultChecked />
      <Switch label="Allow notifications" description="Receive push notifications" defaultChecked
        indicatorPlacement="end" />
    </>
  );
}
```

### Controlled, with true or false

onCheckedChange hands the app the new value, true or false — the same name on the web and in React Native. onChange still works and still receives the input event.

```tsx
import {useState} from "react";
import {Switch} from "@aurea-uds/react";

export function Example() {
  const [alerts, setAlerts] = useState(true);

  return <Switch label="Price alerts" checked={alerts} onCheckedChange={setAlerts} />;
}
```

### Without a visible label

When the name is already on screen beside it, labelHidden keeps it for the screen reader only.

```tsx
import {Switch} from "@aurea-uds/react";

export function Example() {
  return <Switch label="Dark mode" labelHidden defaultChecked />;
}
```

### Disabled

Locked by the plan or by permission — the state stays visible, the control does not.

```tsx
import {Switch} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Switch label="Audit log" disabled />
      <Switch label="SSO" defaultChecked disabled />
    </>
  );
}
```

### Sizes

The system's size step — sm, md and lg, the same scale as the fields beside it. md is the default.

```tsx
import {Switch} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Switch label="Compact mode" defaultChecked size="sm" />
      <Switch label="Sound effects" defaultChecked />
      <Switch label="Large text" defaultChecked size="lg" />
    </>
  );
}
```

### Where the switch sits on a long label

align: center, the default, centres the switch on the whole block; start puts it at the top, beside the first line. It only changes when the text runs to more than one line. The same prop as the native package.

```tsx
import {Switch} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Switch label="Send me the weekly summary of what changed in every project I follow, including the ones I only read." />
      <Switch align="start" label="Send me the weekly summary of what changed in every project I follow, including the ones I only read." />
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `ReactNode` | — | REQUIRED. A switch with no label is a mystery toggle. |
| `labelHidden` | `boolean` | false | Keeps the label in the DOM but out of sight, as the Checkbox does — for a switch whose name is already on screen beside it. On native the text is not drawn and stays as the accessibility name and hint; a non-text label needs accessibilityLabel. |
| `description` | `ReactNode` | — | A muted line under the label, as on the Checkbox — then the label is set in bold. |
| `indicatorPlacement` | `"start" \| "end"` | "start" | Where the switch sits: before the label (the default) or after it, with the label and description on the left — the same name as the native RadioGroup. On React Native too. |
| `checked / defaultChecked` | `boolean` | — | Controlled or uncontrolled. role="switch" is set for you. |
| `onCheckedChange` | `(checked: boolean) => void` | — | Called with the new value, true or false — the same name as in React Native. onChange still works and still receives the input event; with both, both run, onCheckedChange first. |
| `disabled` | `boolean` | false | Native disabled. |
| `className` | `string` | — | Extra classes. Switch applies immediately; a Checkbox waits for the form to be submitted. |
| `size` | `Responsive<FieldSize>` | md | The system's size step. |
| `align` | `"center" \| "start"` | "center" | Where the switch sits against the text: center on the whole block, start centres it on the first line. It only changes with text of more than one line. On the web the default is center; on native it is start. |
