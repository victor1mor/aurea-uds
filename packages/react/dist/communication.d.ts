import React, { type ReactNode } from "react";
import { type IconName } from "./system.js";
import { type BadgeVariant } from "./feedback.js";
export type ChatDirection = "incoming" | "outgoing";
export interface MessageAttachment {
    id: string;
    kind: "image" | "video" | "file";
    src?: string;
    alt?: string;
    name?: string;
    bytes?: number;
    duration?: number;
    href?: string;
}
export interface ChatReaction {
    id: string;
    emoji: ReactNode;
    count: number;
    label?: string;
    selected?: boolean;
}
export interface ChatMessage {
    id: string;
    body: ReactNode;
    author?: ReactNode;
    time?: ReactNode;
    avatar?: {
        src?: string;
        fallback?: ReactNode;
    };
    status?: {
        label: ReactNode;
        variant?: BadgeVariant;
    };
    direction?: ChatDirection;
    attachments?: MessageAttachment[];
    replyTo?: {
        id: string;
        author?: ReactNode;
        body: ReactNode;
    };
    forwardedFrom?: ReactNode;
    edited?: boolean;
    day?: string;
    streaming?: boolean;
    thinking?: boolean | ReactNode;
    reactions?: ChatReaction[];
}
export interface MessageListProps {
    /** The conversation, as data: {id, body, author?, time?, avatar?, status?}. Transport and state are yours; this renders. A message may also carry direction ("incoming" | "outgoing"), forwardedFrom, replyTo {id, author?, body}, attachments [{id, kind: "image" | "video" | "file", src?, alt?, name?, bytes?, duration?, href?}], edited and day. Photos and videos become an album in the Gallery (zoom included); files become FileInput's row, with a download link when href is given. A day separator appears whenever day changes from one message to the next; its text is the app's. A message may also carry streaming (the reply is still arriving: with a text body, each new chunk fades in while the text already on screen stays still; when it turns false, the text is one again), thinking (true says "Thinking", a node says its own words, with the working shimmer above the text) and reactions [{id, emoji, count, label?, selected?}] (pills under the bubble: a new one grows in, the count rolls). A <details> inside a message opens by height on the smooth spring. Whoever is at the end and receives a message sees the messages above glide up by the new height instead of jumping. */
    messages: ChatMessage[];
    /** Accessible name of the log region. Name it when a page holds more than one conversation. */
    label?: string;
    /** On the container, which is also the live region. */
    className?: string;
    /** There are older messages above. A row at the top calls onReachStart when it enters the screen. */
    hasMoreBefore?: boolean;
    /** There are newer messages below that the app dropped to keep its window small (about a thousand). The bottom row calls onReachEnd. */
    hasMoreAfter?: boolean;
    /** Older messages are on their way: the top row shows the Spinner, the list is aria-busy, and onReachStart is not called again until it ends. */
    loadingBefore?: boolean;
    /** Newer messages are on their way: the bottom row shows the Spinner. */
    loadingAfter?: boolean;
    /** Load older messages. When they arrive on top, the message that was at the top of the screen stays exactly where it was. Turns the window on. */
    onStartReached?: () => void;
    /** Bring newer messages back. Turns the window on. */
    onEndReached?: () => void;
    /** @deprecated use `onStartReached`. Still works, as an alias; with both, both run. */
    onReachStart?: () => void;
    /** @deprecated use `onEndReached`. Still works, as an alias; with both, both run. */
    onReachEnd?: () => void;
    /** Called when a photo or video of an album is clicked, instead of the built-in zoom — for a player, or the app's own viewer. */
    onOpenAttachment?: (message: ChatMessage, attachment: MessageAttachment) => void;
    /** Called when a reaction pill is pressed. With it, each reaction is a toggle button (aria-pressed says whether the reader reacted); without it, reactions only show. */
    onReact?: (message: ChatMessage, reaction: ChatReaction) => void;
}
/** Scrolling list of conversation messages. */
export declare function MessageList({ messages, label, className, hasMoreBefore, hasMoreAfter, loadingBefore, loadingAfter, onStartReached, onEndReached, onReachStart, onReachEnd, onOpenAttachment, onReact }: MessageListProps): React.JSX.Element;
export interface ComposerReply {
    id: string;
    author?: ReactNode;
    body: ReactNode;
}
export interface ComposerEdit {
    id: string;
    body: string;
}
export interface ComposerAttach {
    accept?: string;
    maxSize?: number;
    multiple?: boolean;
}
export interface MessageSendDetails {
    files: File[];
    replyToId?: string;
    editingId?: string;
}
/** Input surface for composing a message. */
export declare function MessageComposer({ onSend, placeholder, label, icon, sendLabel, disabled, className, attach, replyTo, onCancelReply, editing, onCancelEdit, generating, onStop }: {
    /** Called with the trimmed text, then the field clears itself. Empty or whitespace-only never sends, and the send button stays disabled until there is something to send. The second argument exists only when attach, replyTo or editing is in use, so a call checked as onSend(text) still is exactly that. */
    onSend: (text: string, details?: MessageSendDetails) => void;
    /** Hint inside the field. It is not the name — a placeholder disappears the moment you type. */
    placeholder?: string;
    /** Accessible name of the input, which is what a screen reader reads. */
    label?: string;
    /** Glyph inside the field, before the text. */
    icon?: IconName;
    /** Accessible name of the send button, which shows only an icon. */
    sendLabel?: string;
    /** Disables the field and the button together. */
    disabled?: boolean;
    /** On the <form>. */
    className?: string;
    /** A paperclip inside the field opens the file picker. The chosen files sit above the field, inside the same frame, with FileInput's row (.file-item: name, size, a thumbnail for images, remove) and FileInput's filter and messages. Uploading is the app's: the files go out in onSend. With a file, an empty text can be sent. Hidden while editing. */
    attach?: boolean | ComposerAttach;
    /** The message being answered, shown above the field as a quote (who, and its first line). The field takes focus. The id goes out in onSend as replyToId. */
    replyTo?: ComposerReply | null;
    /** The X on the quote, and Escape in the field. The app clears replyTo. */
    onCancelReply?: () => void;
    /** Edit mode: the old text fills the field, Send becomes Save, and the id goes out in onSend as editingId. When editing ends, the field is cleared — the old text does not stay as a draft. */
    editing?: ComposerEdit | null;
    /** The X on the quote, and Escape in the field. The app clears editing. */
    onCancelEdit?: () => void;
    /** The reply is being generated. With onStop, the send button becomes the stop button — the same button; the icon morphs from the arrow to the square. A press counts for what the button showed when it began, so a press aimed at Stop does not send: if the button changed in the meantime, nothing happens, and for half a second after Stop turns back into Send, presses on it are ignored. Enter in the field still sends, except for a second press within half a second of stopping from the keyboard. When the button turns disabled while it holds keyboard focus, focus moves to the field. */
    generating?: boolean;
    /** Stop the reply. Only shown while generating. A second press within half a second of one that counted is ignored, so a double click does not stop twice, nor stop the reply it has just asked for. */
    onStop?: () => void;
}): React.JSX.Element;
