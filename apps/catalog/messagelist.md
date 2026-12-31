# MessageList

Scrolling list of conversation messages.

## Usage

```tsx
import {MessageList} from "@aurea-uds/react";
```

```tsx
import {MessageList} from "@aurea-uds/react";

export function Example() {
  return (
    <MessageList messages={[
      {id: "1", author: "Analyst", time: "09:12", body: "The sweep is green.", avatar: {fallback: "AN"}},
      {id: "2", author: "You", time: "09:14", body: "Shipping it.", status: {label: "sent", variant: "success"}},
    ]} />
  );
}
```

## Examples

### In a scrolling box

When the conversation scrolls inside a box and the latest message leaves the view, a round button appears at the bottom and takes you back to it. It takes no space, so showing it never moves a message.

```tsx
import {MessageList} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      {/* A box that scrolls takes the keyboard: tabIndex and a name. */}
      <div role="region" aria-label="Conversation history" tabIndex={0} style={{blockSize: 280, overflow: "auto"}}>
        <MessageList messages={messages} />
      </div>
    </>
  );
}
```

### A reply that streams in

While streaming is true and the body is text, each new chunk fades in and the text already on screen stays still. When it turns false, the reply is one text again. thinking shows the working shimmer above it.

```tsx
import {MessageList} from "@aurea-uds/react";

export function Example() {
  return (
    <MessageList messages={[
      {id: "1", author: "You", direction: "outgoing", body: "Summarize the report."},
      {id: "2", author: "Analyst", direction: "incoming", body: partial, streaming: !done, thinking: !partial},
    ]} />
  );
}
```

### Reactions

Reactions are pills under the bubble. A new one grows in and the count rolls. With onReact, each is a toggle button; aria-pressed says whether you reacted.

```tsx
import {MessageList} from "@aurea-uds/react";

export function Example() {
  return (
    <MessageList
      messages={[{id: "1", author: "Analyst", body: "The sweep is green.",
        reactions: [{id: "up", emoji: "👍", label: "Thumbs up", count: 3, selected: true}]}]}
      onReact={(message, reaction) => toggle(message.id, reaction.id)}
    />
  );
}
```

### Parts that fold

A <details> inside a message (the reasoning, a tool's output) opens by height on the smooth spring.

```tsx
import {MessageList} from "@aurea-uds/react";

export function Example() {
  return (
    <MessageList messages={[{id: "1", author: "Analyst", body: <>
      <details><summary>Thought for 4 seconds</summary><p>Checked the three files first.</p></details>
      <p>All three files agree.</p>
    </>}]} />
  );
}
```

### A long conversation, loaded in parts

The app keeps at most 30 of 60 messages. Scroll up: hasMoreBefore puts a row on top, onStartReached loads ten older ones and loadingBefore shows the spinner while they come — the message you were reading stays put. Past 30, the app drops the newest; hasMoreAfter, onEndReached and loadingAfter bring them back at the bottom.

```tsx
import {useState} from "react";
import {MessageList} from "@aurea-uds/react";

export function Example() {
  const [range, setRange] = useState([41, 60]);
  const [loadingBefore, setLoadingBefore] = useState(false);
  const [loadingAfter, setLoadingAfter] = useState(false);
  const [first, last] = range;

  return (
    <div role="region" aria-label="Long conversation" tabIndex={0} style={{blockSize: "20rem", overflow: "auto"}}>
      <MessageList
        label="Long conversation"
        messages={messagesBetween(first, last)}
        hasMoreBefore={first > 1}
        loadingBefore={loadingBefore}
        onStartReached={() => loadOlder(setRange, setLoadingBefore)}
        hasMoreAfter={last < 60}
        loadingAfter={loadingAfter}
        onEndReached={() => loadNewer(setRange, setLoadingAfter)}
      />
    </div>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `messages` | `ChatMessage[]` | — | The conversation, as data: {id, body, author?, time?, avatar?, status?}. Transport and state are yours; this renders. A message may also carry direction ("incoming" \| "outgoing"), forwardedFrom, replyTo {id, author?, body}, attachments [{id, kind: "image" \| "video" \| "file", src?, alt?, name?, bytes?, duration?, href?}], edited and day. Photos and videos become an album in the Gallery (zoom included); files become FileInput's row, with a download link when href is given. A day separator appears whenever day changes from one message to the next; its text is the app's. A message may also carry streaming (the reply is still arriving: with a text body, each new chunk fades in while the text already on screen stays still; when it turns false, the text is one again), thinking (true says "Thinking", a node says its own words, with the working shimmer above the text) and reactions [{id, emoji, count, label?, selected?}] (pills under the bubble: a new one grows in, the count rolls). A <details> inside a message opens by height on the smooth spring. Whoever is at the end and receives a message sees the messages above glide up by the new height instead of jumping. |
| `hasMoreBefore` | `boolean` | false | There are older messages above. A row at the top calls onReachStart when it enters the screen. |
| `onStartReached` | `() => void` | — | Load older messages. When they arrive on top, the message that was at the top of the screen stays exactly where it was. Turns the window on. |
| `onReachStart` | `() => void` | — | Deprecated: use `onStartReached`. Still works, as an alias; with both, both run. |
| `loadingBefore` | `boolean` | false | Older messages are on their way: the top row shows the Spinner, the list is aria-busy, and onReachStart is not called again until it ends. |
| `hasMoreAfter` | `boolean` | false | There are newer messages below that the app dropped to keep its window small (about a thousand). The bottom row calls onReachEnd. |
| `onEndReached` | `() => void` | — | Bring newer messages back. Turns the window on. |
| `onReachEnd` | `() => void` | — | Deprecated: use `onEndReached`. Still works, as an alias; with both, both run. |
| `loadingAfter` | `boolean` | false | Newer messages are on their way: the bottom row shows the Spinner. |
| `onOpenAttachment` | `(message: ChatMessage, attachment: MessageAttachment) => void` | — | Called when a photo or video of an album is clicked, instead of the built-in zoom — for a player, or the app's own viewer. |
| `label` | `string` | "Conversation" | Accessible name of the log region. Name it when a page holds more than one conversation. |
| `onReact` | `(message: ChatMessage, reaction: ChatReaction) => void` | — | Called when a reaction pill is pressed. With it, each reaction is a toggle button (aria-pressed says whether the reader reacted); without it, reactions only show. |
| `className` | `string` | — | On the container, which is also the live region. |
