# Print safe

Highest error correction for paper, where a scratch is not an if but a when.

## Usage

```tsx
import {QRCode} from "@aurea-uds/react/qrcode";
```

```tsx
import {QRCode} from "@aurea-uds/react/qrcode";

export function Example() {
  return <QRCode value="https://aureauds.dev" ecc="high" quietZone={6} />;
}
```
