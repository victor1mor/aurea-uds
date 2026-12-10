# The cookie notice that turns into its panel

preferences="inline": choosing cookies does not open a window — the notice itself becomes the preferences panel, its height following on a spring, with focus on the panel title. Escape goes back to the notice.

## Usage

```tsx
import {Banner, Switch} from "@aurea-uds/react";
```

```tsx
import {Banner} from "@aurea-uds/react";

export function Example() {
  return (
    <Banner variant="consent" preferences="inline" categories={categories} onConsent={store}>
      <p>We use necessary cookies to make this site work and, if you allow it, others to measure visits.</p>
    </Banner>
  );
}
```
