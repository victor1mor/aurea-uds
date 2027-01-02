# FileInput

FileInput collects files by click or by drop, refuses what does not fit before anything is sent, and — when you give it an upload function — runs the real transfer with progress, cancel and retry. The type and size checks run on the DROP too, not only in the picker dialog, which is where most implementations let the wrong file through.

## Usage

```tsx
import {FileInput} from "@aurea-uds/react";
```

```tsx
import {FileInput} from "@aurea-uds/react";

export function Example() {
  return (
    <FileInput label="Attachments" hint="PDF or PNG, up to 5 MB"
      accept=".pdf,.png" maxSize={5 * 1024 * 1024} multiple
      onValueChange={(files) => console.log(files)} />
  );
}
```

- accept and maxSize are enforced on drop as well as on pick — the dialog filter is not a guarantee.

- A refused file says why, in words: wrong type or over the limit, from the i18n dictionary.

- upload() drives real progress per file, with cancel and retry, and announces the outcome.

- Added and removed files are announced through a live region, so the list is never silent.

- A restored item shows its receipt and offers removal, never a retry button that would fail.

- The previews show the RESTING states; progress, pause and retry only move in a real app.

## Examples

### Real upload

With upload() it owns progress, cancel and retry for each file.

```tsx
import {FileInput} from "@aurea-uds/react";

export function Example() {
  return (
    <FileInput label="Import" accept=".csv" maxSize={2000000}
      upload={async (file, {onProgress, signal}) => {
        await put(file, {onProgress, signal});
      }} />
  );
}
```

### A queue that survived the page

initialQueue restores the receipt of what failed — and offers no retry, because a file that came back from storage has no bytes to send.

```tsx
import {FileInput} from "@aurea-uds/react";

export function Example() {
  return (
    <FileInput
      label="Attachments"
      initialQueue={[
        {id: "f0", name: "contacts.csv", bytes: 84210, status: "error", progress: 0.42},
      ]}
      onQueueChange={save} />
  );
}
```

### One file only

Without multiple, a new pick replaces the previous file instead of stacking.

```tsx
import {FileInput} from "@aurea-uds/react";

export function Example() {
  return <FileInput label="Avatar" accept="image/png,image/jpeg" maxSize={512000} />;
}
```

### At most three files

max is the most the field holds: extra files are cut, and when it is full the drop area hides — removing a file brings it back. A new row opens with a spring.

```tsx
import {FileInput} from "@aurea-uds/react";

export function Example() {
  return <FileInput label="Photos" accept="image/*" multiple max={3} />;
}
```

### With an error

Inside a Field with error, the drop area turns red like every other field and a screen reader hears "invalid". Outside a Field, pass aria-invalid. A refused file still turns it red on its own.

```tsx
import {Field, FileInput} from "@aurea-uds/react";

export function Example() {
  return (
    <Field label="Proof of address" error="Attach a document">
      <FileInput accept=".pdf" />
    </Field>
  );
}
```

### Disabled

disabled fades the drop area, keeps the file picker closed and refuses a dropped file. A screen reader hears the file input as unavailable.

```tsx
import {FileInput} from "@aurea-uds/react";

export function Example() {
  return <FileInput label="Attachments" hint="Available after you save the draft" disabled />;
}
```

### Thumbnails and checksums

preview shows a thumbnail of each image in the place of the document icon; checksum computes the SHA-256 of each file in the browser and shows its first eight digits. Choose a few images.

```tsx
import {useState} from "react";
import {FileInput, Text} from "@aurea-uds/react";

export function Example() {
  const [files, setFiles] = useState<File[]>([]);

  return (
    <>
      <FileInput label="Photos" hint="Images, up to 5 MB each" accept="image/*" multiple
        maxSize={5 * 1024 * 1024} preview checksum onValueChange={setFiles} />
      <Text color="muted">{files.length ? `${files.length} ready to send.` : "Nothing chosen yet."}</Text>
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `accept` | `string` | — | MIME types or extensions, checked on drop too — not only in the picker dialog. |
| `maxSize` | `number` | — | Limit in bytes. Over it the file is refused with a readable message, not silently. |
| `multiple` | `boolean` | false | More than one file per pick. On native, names already in the list ask first (replace, keep both or skip), as on the web; without max there is no limit. |
| `max` | `number` | — | The most files the field holds. Extra files are cut, and when it is full the drop area hides; removing a file brings it back. |
| `value` | `readonly File[]` | — | The chosen files (controlled): the field shows these, and onChange gets the new list. |
| `onValueChange` | `(files: File[]) => void` | — | Called with the whole list whenever a file is added or removed. A new row opens with the firm spring. On native, a removed row closes its height before it leaves, and onChange fires at the end of that close (at once with reduced motion). |
| `onChange` | `(files: File[]) => void` | — | Deprecated: use `onValueChange`. Still works, as an alias; with both, both run. |
| `onFilesChange` | `(files: File[]) => void` | — | Fires with the accepted list, after filtering by type and size. While files are dragged over the zone, its prompt says "Drop to add" (the fileDropActive string). Web only: on native use onValueChange. |
| `upload` | `(ctx: UploadContext) => Promise<void>` | — | Real upload with progress, cancel and retry. Without it the component only collects files. While a file uploads, its percentage sits beside the bar and its digits roll; when the upload finishes, the check draws itself. On native it receives {uri, name, size?, mimeType?} instead of a File, and a file uploads once it is in the list, so with value an app that refuses it sends nothing. |
| `label` | `string` | — | Names the drop zone. On native it sits above the field and names the add button. |
| `hint` | `ReactNode` | — | What is accepted, in words, beside the zone. On native it sits under the add button. |
| `initialQueue` | `FileQueueItem[]` | — | Restores a queue you persisted earlier — id, name, bytes, status and progress, all plain data. It is INITIAL and not controlled, and the word is literal: a `File` does not come back from storage, so a restored item has the record and not the bytes. It can be shown and removed, never re-sent, and the Retry button is hidden on it rather than offered and broken. An item restored with an ACTIVE status (pending, uploading, paused) is normalised to `canceled`, because without the bytes it is neither uploading nor able to: before 2026-08-12 it showed inert Pause/Resume/Cancel buttons and counted as in-flight, which held the receipt back forever (AUD-0006). Ids you pass are respected and new ids skip them, so `f0` from a restored queue no longer collides with the first file added (AUD-0002). Same shape on native. |
| `onQueueChange` | `(queue: FileQueueItem[]) => void` | — | Fires once per change to the queue, in serialisable form, and it is safe to store the queue in your component state from it. It is not called for the uploads the component cancels when it leaves the page, so what you stored is the queue as it was; if the component was only hidden (React Activity), it reports once when it shows again. Where you persist it — local storage, a server, nowhere — is yours, the same boundary the grid draws for its URL state. Same shape on native. |
| `preview` | `boolean` | false | Shows a thumbnail for image files, in the same slot the document icon occupies — the row does not change height because of it. Only images: generating an object URL for a 40 MB PDF shows nothing. The URL is revoked whenever the item LEAVES the queue — removed, replaced in single mode, or replaced by a name conflict — and any survivor is revoked on unmount. The browser holds the bytes until someone says otherwise, and until 2026-08-12 only the remove path revoked (AUD-0009). On native it draws the image from its uri. |
| `checksum` | `boolean` | false | Computes SHA-256 of each file with the Web Crypto API — no dependency — shows the first eight digits and puts the whole value in the queue. Opt-in and not the default for two measured reasons: `crypto.subtle` only exists in a secure context (https or localhost), and the digest needs the WHOLE file in memory, because Web Crypto has no streaming hash. If your `upload` resolves with `{checksum}`, the two are compared and a mismatch fails the item: bytes that differ are not a detail. Web only: a phone has no Web Crypto, and hashing there would need a dependency. A checksum already in a restored item still shows. |
| `disabled` | `boolean` | false | The drop area is half faded, does not open the file picker and refuses a dropped file. The file input carries the HTML disabled, so a screen reader hears it as unavailable. On native, the add button and the remove buttons turn off as well. |
| `aria-invalid` | `boolean \| "true" \| "false"` | — | The drop area turns red like the other fields, and a screen reader hears "invalid". Inside a Field with error it arrives on its own. A refused file turns it red with or without it. Web only. |
| `aria-labelledby` | `string` | — | The label it points to comes before the text of the drop area ("Proof of address Drag files here or click to select"). Inside a Field it arrives on its own, pointing at the Field label. Web only. |
| `aria-describedby` | `string` | — | Goes to the file input, together with the reason of a refused file. Inside a Field it arrives on its own, pointing at the hint and the error message. Web only. |
| `className` | `string` | — | Merged onto the outermost element, after the Aurea skin — your class wins on a tie. Web only. |
| `id` | `string` | — | Id of the focusable control, which is what a <label htmlFor> has to point at. Generated when you do not pass one. Web only. |
