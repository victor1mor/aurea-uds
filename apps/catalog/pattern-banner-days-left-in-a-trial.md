# Days left in a trial

progress puts a ring that counts in place of the icon: here, 9 of 14 trial days. It springs to each new value and takes the color of the variant — switch to warning in the last days.

## Usage

```tsx
import {Banner, ProgressCircle} from "@aurea-uds/react";
```

```tsx
import {Banner} from "@aurea-uds/react";

export function Example() {
  return (
    <Banner variant="info" progress={{value: 9, max: 14, label: "Trial days left"}} title="9 days left in your Pro trial">
      Add a payment method to keep your seats.
    </Banner>
  );
}
```
