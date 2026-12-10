# Downloadable

The code plus the action that takes it away — the pattern from the target image.

## Usage

```tsx
import {Button} from "@aurea-uds/react";
import {QRCode} from "@aurea-uds/react/qrcode";
```

```tsx
import {Button} from "@aurea-uds/react";
import {QRCode} from "@aurea-uds/react/qrcode";

export function Example() {
  return (
    <>
      <QRCode value="https://aureauds.dev" />
      <Button variant="outline" leadingIcon="download">Download</Button>
    </>
  );
}
```
