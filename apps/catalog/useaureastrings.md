# useAureaStrings

Read the string dictionary the provider is using, to translate your own labels with it.

## Usage

```tsx
import {useAureaStrings} from "@aurea-uds/react";
```

```tsx
import {useAureaStrings} from "@aurea-uds/react";

export function Example() {
  const s = useAureaStrings();

  return <p>{s.loading}</p>   // "Loading" — or your own dictionary;
}
```
