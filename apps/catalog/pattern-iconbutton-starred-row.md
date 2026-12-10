# Starred row

State that survives the click is a Toggle with only an icon: aria-pressed keeps it visible and audible.

## Usage

```tsx
import {Toggle} from "@aurea-uds/react";
```

```tsx
import {useState} from "react";
import {Toggle} from "@aurea-uds/react";

export function Example() {
  const [starred, setStarred] = useState(true);

  return <Toggle icon="star" label="Star this row" variant="ghost" pressed={starred} onPressedChange={setStarred} />;
}
```
