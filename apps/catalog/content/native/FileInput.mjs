// O FileInput do nativo no site (bloco 1, o 5-A — 23/10/2026): escolher arquivo do aparelho, rodando pelo
// `react-native-web`. Ele mora num caminho só dele (`@aurea-uds/native/system/file`), porque pede o `expo-document-picker`.
// No navegador, a versão web dessa biblioteca abre a janela de arquivos do próprio navegador (lido no fonte dela,
// `ExpoDocumentPicker.web.js`): nada sai da página.
import {createElement as h, useState} from "react";
import {Field} from "../../../../packages/native/dist/index.js";
import {FileInput} from "../../../../packages/native/dist/arquivo.js";

const largura = {width: "min(24rem, 100%)"};
const coluna = {display: "grid", gap: "var(--space-4)", width: "min(24rem, 100%)"};
// O envio de mentira do site: anda sozinho em passos, para, retoma de onde parou e falha na primeira vez no arquivo
// que tiver "fail" no nome. No app, é aqui que entra o `fetch` ou o `XMLHttpRequest` dele.
const falhou = new Set();
const enviar = (file, {signal, onProgress, resumeFrom}) => new Promise((ok, erro) => {
  let parte = resumeFrom;
  const passo = setInterval(() => {
    parte = Math.min(1, parte + 0.05);
    onProgress(parte);
    if (parte >= 0.5 && file.name.includes("fail") && !falhou.has(file.uri)) { falhou.add(file.uri); clearInterval(passo); erro(new Error("offline")); }
    else if (parte >= 1) { clearInterval(passo); ok(); }
  }, 250);
  signal.addEventListener("abort", () => { clearInterval(passo); erro(new Error("aborted")); });
});
// o `react-native-web` codifica o SVG sozinho (codificar aqui viraria codificar duas vezes)
const FOTO = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" fill="#F5B301"/><circle cx="20" cy="20" r="10" fill="#18181B"/></svg>';
const GUARDADA = [
  {id: "f0", name: "contract.pdf", bytes: 182000, status: "done", progress: 1, finishedAt: "2026-10-05T14:02:00.000Z"},
  {id: "f1", name: "site-photos.zip", bytes: 5400000, status: "uploading", progress: 0.4},
];
function Fila(props) {
  const [fila, setFila] = useState(null);
  return h("div", {style: coluna}, h(FileInput, {...props, onQueueChange: setFila}),
    h("output", {style: {fontSize: "var(--text-xs)", color: "var(--muted-foreground)"}},
      `Saved queue: ${fila == null ? "not changed yet" : fila.length ? fila.map((i) => `${i.name} (${i.status})`).join(", ") : "empty"}`));
}

const NOTA = {uri: "file:///invoice-october-2026.pdf", name: "invoice-october-2026.pdf", size: 248000, mimeType: "application/pdf"};

// A lista escolhida fica aqui, como na tela do app: a peça devolve, quem guarda é quem usa.
function Arquivos({rotulo, inicial = [], campo = {}, ...props}) {
  const [arquivos, setArquivos] = useState(inicial);
  return h(Field, {label: rotulo, ...campo}, h(FileInput, {value: arquivos, onValueChange: setArquivos, ...props}));
}

export default {
  install: 'import {FileInput} from "@aurea-uds/native/system/file";',
  description: "Choose files from the device. It hands back each file's local uri, name, size and type; the app sends it. On a phone it opens the system document picker through expo-document-picker. Here in the browser, that library's web version opens the browser's own file dialog, and nothing leaves the page.",
  api: {
    value: "The chosen files: {uri, name, size?, mimeType?}. Controlled: the screen keeps the list.",
    onValueChange: "Called with the new list when files are chosen or one is removed.",
    accept: "MIME types, as text or a list: \"application/pdf\", [\"image/*\", \"application/pdf\"]. It filters the system picker, and the piece checks again on the way back.",
    max: "How many files fit. Defaults to 1; at the limit the trigger goes away.",
    disabled: "Disables the trigger and the row buttons.",
    multiple: "Several files that add up, as on the web. A name already in the list asks first: replace, keep both or skip. Without max, there is no limit.",
    upload: "(file, {signal, onProgress, resumeFrom}) => Promise. Each chosen file uploads with a progress bar, pause, cancel and retry. With value, a file uploads once the app has it in the list.",
    label: "The field's name above it. Inside a Field, the Field's label already serves.",
    hint: "What is accepted, in words, under the trigger.",
    initialQueue: "A queue the app saved earlier. Initial only: the file itself does not come back, so an upload in progress returns as canceled, with no retry.",
    onQueueChange: "Called with the queue as plain data each time it changes, ready to save.",
    preview: "A thumbnail for images, in place of the file glyph.",
    addIcon: "The trigger's glyph. Defaults to `paperclip`; false removes it.",
    fileIcon: "The glyph of each chosen file. Defaults to `file-text`; false removes it.",
    removeIcon: "The glyph of the remove button. Defaults to `x`.",
    style: "Style for the outer View.",
    testID: "Test id of the root.",
  },
  examples: [
    {
      title: "Usage",
      description: "Inside a Field, the trigger takes the label as its name. Over maxSize, or of a type accept does not allow, the file is refused with a sentence under the field.",
      code: `const [files, setFiles] = useState<AureaFile[]>([]);

<Field label="Invoice">
  <FileInput accept="application/pdf" maxSize={5000000} value={files} onValueChange={setFiles} />
</Field>`,
      render: () => h("div", {style: largura}, h(Arquivos, {rotulo: "Invoice", accept: "application/pdf", maxSize: 5000000})),
    },
    {
      title: "Several files",
      description: "max sets how many fit. Each file shows its name, cut in the middle so the extension stays, its size and a remove button.",
      code: `<Field label="Attachments">
  <FileInput max={3} value={files} onValueChange={setFiles} />
</Field>`,
      render: () => h("div", {style: largura}, h(Arquivos, {rotulo: "Attachments", max: 3, inicial: [NOTA]})),
    },
    {
      title: "Glyphs",
      description: "addIcon, fileIcon and removeIcon take any registered glyph; false removes the first two.",
      code: `<FileInput addIcon="upload-simple" fileIcon="file" removeIcon="trash" max={2} value={files} onValueChange={setFiles} />
<FileInput addIcon={false} fileIcon={false} value={files} onValueChange={setFiles} />`,
      render: () => h("div", {style: coluna},
        h(Arquivos, {rotulo: "Contract", addIcon: "upload-simple", fileIcon: "file", removeIcon: "trash", max: 2, inicial: [NOTA]}),
        h(Arquivos, {rotulo: "Receipt", addIcon: false, fileIcon: false})),
    },
    {
      title: "Error and disabled",
      description: "The Field's error marks the trigger; disabled dims it and the touch does nothing.",
      code: `<Field label="Proof of address" error="Add a file to continue.">
  <FileInput value={files} onValueChange={setFiles} />
</Field>
<Field label="Signed copy" disabled>
  <FileInput value={files} onValueChange={setFiles} />
</Field>`,
      render: () => h("div", {style: coluna},
        h(Arquivos, {rotulo: "Proof of address", campo: {error: "Add a file to continue."}}),
        h(Arquivos, {rotulo: "Signed copy", campo: {disabled: true}})),
    },
    {
      title: "Upload queue",
      description: "upload sends each file: the bar, pause, cancel and retry come with it, and a receipt when everything ends. Choose a file with \"fail\" in its name to see the retry. On a phone the receipt goes to the share sheet; in a browser it is copied.",
      code: `const upload: UploadFn = (file, {signal, onProgress, resumeFrom}) => sendToMyServer(file, {signal, onProgress, resumeFrom});

<FileInput multiple upload={upload} label="Attachments" hint="Any file up to 10 MB" maxSize={10000000} />`,
      render: () => h(Fila, {multiple: true, upload: enviar, label: "Attachments", hint: "Any file up to 10 MB", maxSize: 10000000}),
    },
    {
      title: "Saved queue and preview",
      description: "initialQueue restores what the app saved; onQueueChange hands it back on every change. preview shows images as thumbnails.",
      code: `<FileInput initialQueue={saved} onQueueChange={save} upload={upload} multiple preview />`,
      render: () => h(Fila, {initialQueue: GUARDADA, upload: enviar, multiple: true, preview: true, label: "Project files"}),
    },
    {
      title: "Preview",
      description: "An image chosen or already in value shows its thumbnail.",
      code: `<FileInput preview value={[photo]} onValueChange={setFiles} />`,
      render: () => h("div", {style: largura}, h(Arquivos, {rotulo: "Cover", preview: true, max: 2, inicial: [{uri: FOTO, name: "cover.png", size: 1200, mimeType: "image/png"}]})),
    },
  ],
};
