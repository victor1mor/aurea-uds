// O PADRÃO DO QR QUE SE BAIXA DE VERDADE (item 56 da prontidão da 1.0, 30/12/2026). Num arquivo à parte dos outros padrões vivos: o
// `QRCode` traz o motor `qr`, e só as páginas com motor o carregam.
import {createElement as h, useRef} from "react";
import {Button, Stack} from "../../../packages/react/dist/index.js";
import {QRCode} from "../../../packages/react/dist/qrcode.js";

const CORES = ".qr-mod { fill: #0b0b0c } .qr-eye-gap { fill: #fff }";

export function QrQueBaixa() {
  const box = useRef(null);
  function download() {
    const svg = box.current.querySelector("svg").cloneNode(true);
    svg.prepend(Object.assign(document.createElementNS(svg.namespaceURI, "style"), {textContent: CORES}));
    const file = new Blob([new XMLSerializer().serializeToString(svg)], {type: "image/svg+xml"});
    const link = Object.assign(document.createElement("a"), {href: URL.createObjectURL(file), download: "aurea-uds.svg"});
    link.click();
    URL.revokeObjectURL(link.href);
  }
  return h(Stack, {ref: box, align: "center"},
    h(QRCode, {value: "https://aureauds.dev", label: "Aurea UDS site"}),
    h(Button, {variant: "outline", leadingIcon: "download-simple", onPress: download}, "Download"));
}

export const CODIGO_DO_QR = `const box = useRef<HTMLDivElement>(null);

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

<Stack ref={box} align="center">
  <QRCode value="https://aureauds.dev" label="Aurea UDS site" />
  <Button variant="outline" leadingIcon="download-simple" onPress={download}>Download</Button>
</Stack>`;
