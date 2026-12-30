# MessageComposer

Input surface for composing a message.

## Usage

```tsx
import {MessageComposer} from "@aurea-uds/react";
```

```tsx
import {MessageComposer} from "@aurea-uds/react";

export function Example() {
  return (
    <MessageComposer
      icon="chat"
      placeholder="Message the team…"
      onSend={(text) => console.log(text)}
    />
  );
}
```

## Examples

### Send becomes stop

While generating is true and onStop is given, the send button becomes the stop button. It is the same button; the arrow morphs into the square. Send something to see it.

```tsx
import {MessageComposer} from "@aurea-uds/react";

export function Example() {
  return (
    <MessageComposer
      onSend={text => ask(text)}
      generating={generating}
      onStop={() => stop()}
    />
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `onSend` | `(text: string, details?: {files: File[]; replyToId?: string; editingId?: string}) => void` | — | Called with the trimmed text, then the field clears itself. Empty or whitespace-only never sends, and the send button stays disabled until there is something to send. The second argument exists only when attach, replyTo or editing is in use, so a call checked as onSend(text) still is exactly that. |
| `placeholder` | `string` | — | Hint inside the field. It is not the name — a placeholder disappears the moment you type. |
| `label` | `string` | "Message" | Accessible name of the input, which is what a screen reader reads. |
| `icon` | `IconName` | — | Glyph inside the field, before the text. |
| `sendLabel` | `string` | "Send" | Accessible name of the send button, which shows only an icon. |
| `disabled` | `boolean` | false | Disables the field and the button together. |
| `attach` | `boolean \| {accept?: string; maxSize?: number; multiple?: boolean}` | — | A paperclip inside the field opens the file picker. The chosen files sit above the field, inside the same frame, with FileInput's row (.file-item: name, size, a thumbnail for images, remove) and FileInput's filter and messages. Uploading is the app's: the files go out in onSend. With a file, an empty text can be sent. Hidden while editing. |
| `replyTo` | `{id: string; author?: ReactNode; body: ReactNode} \| null` | — | The message being answered, shown above the field as a quote (who, and its first line). The field takes focus. The id goes out in onSend as replyToId. |
| `onCancelReply` | `() => void` | — | The X on the quote, and Escape in the field. The app clears replyTo. |
| `editing` | `{id: string; body: string} \| null` | — | Edit mode: the old text fills the field, Send becomes Save, and the id goes out in onSend as editingId. When editing ends, the field is cleared — the old text does not stay as a draft. |
| `onCancelEdit` | `() => void` | — | The X on the quote, and Escape in the field. The app clears editing. |
| `generating` | `boolean` | false | The reply is being generated. With onStop, the send button becomes the stop button — the same button; the icon morphs from the arrow to the square. A press counts for what the button showed when it began, so a press aimed at Stop does not send: if the button changed in the meantime, nothing happens, and for half a second after Stop turns back into Send, presses on it are ignored. Enter in the field still sends, except for a second press within half a second of stopping from the keyboard. When the button turns disabled while it holds keyboard focus, focus moves to the field. |
| `onStop` | `() => void` | — | Stop the reply. Only shown while generating. A second press within half a second of one that counted is ignored, so a double click does not stop twice, nor stop the reply it has just asked for. |
| `className` | `string` | — | On the <form>. |
