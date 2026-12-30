# Undo and redo

History with the unavailable step kept in place, so the arrows never renumber the set.

## Usage

```tsx
import {Toolbar, ToolbarButton} from "@aurea-uds/react";
```

```tsx
import {useState} from "react";
import {Toolbar, ToolbarButton} from "@aurea-uds/react";

export function Example() {
  const [step, setStep] = useState(0);
  const last = 3;

  return (
    <Toolbar label="History">
      <ToolbarButton leadingIcon="arrow-counter-clockwise" disabled={step === 0} onPress={() => setStep(step - 1)}>Undo</ToolbarButton>
      <ToolbarButton leadingIcon="arrow-clockwise" disabled={step === last} onPress={() => setStep(step + 1)}>Redo</ToolbarButton>
    </Toolbar>
  );
}
```
