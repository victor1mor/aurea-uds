# Downloadable

The code plus the action that takes it away — the pattern from the target image.

## Usage

```tsx
import {Button} from "@aurea-uds/react";
import {QRCode} from "@aurea-uds/react/qrcode";
```

```tsx
import {useRef} from "react";
import {Button, Stack} from "@aurea-uds/react";
import {QRCode} from "@aurea-uds/react/qrcode";

function download() {
  const svg = box.current!.querySelector("svg")!.cloneNode(true) as SVGElement;
  // The colors live in the stylesheet: the file needs its own.
  svg.prepend(Object.assign(document.createElementNS(svg.namespaceURI, "style"), {
    textContent: ".qr-mod { fill: #0b0b0c } .qr-eye-gap { fill: #fff }",
  }));
  const file = new Blob([new XMLSerializer().serializeToString(svg)], {type: "image/svg+xml"});
  const link = Object.assign(document.createElement("a"), {href: URL.createObjectURL(file), download: "aurea-uds.svg"});
  link.click();
  URL.revokeObjectURL(link.href);
}

export function Example() {
  const box = useRef<HTMLDivElement>(null);

  return (
    <Stack ref={box} align="center">
      <QRCode value="https://aureauds.dev" label="Aurea UDS site" />
      <Button variant="outline" leadingIcon="download-simple" onPress={download}>Download</Button>
    </Stack>
  );
}
```
