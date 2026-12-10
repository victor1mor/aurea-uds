# On a card

Framed for sharing: a floating surface, the code, and what it points to written out.

## Usage

```tsx
import {Badge, Card} from "@aurea-uds/react";
import {QRCode} from "@aurea-uds/react/qrcode";
```

```tsx
import {Badge, Card} from "@aurea-uds/react";
import {QRCode} from "@aurea-uds/react/qrcode";

export function Example() {
  return (
    <Card>
      <QRCode value="https://aureauds.dev" size="sm" />
      <Badge>aureauds.dev</Badge>
    </Card>
  );
}
```
