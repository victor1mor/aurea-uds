# useSpriteUrl

Read where the provider is loading icon glyphs from.

## Usage

```tsx
import {useSpriteUrl} from "@aurea-uds/react";
```

```tsx
import {useSpriteUrl} from "@aurea-uds/react";

export function Example() {
  const url = useSpriteUrl();

  return <svg><use href={`${url}#i-caret-down`} /></svg>;
}
```
