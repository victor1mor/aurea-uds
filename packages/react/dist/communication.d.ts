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
/** Uma reação a uma mensagem (o lote 152): o desenho (um emoji, em geral), quantas pessoas reagiram e se a pessoa que lê é uma delas. */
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
    /** O lote 152: a resposta ainda está chegando. Com o texto como `body`, cada pedaço novo esmaece ao entrar; o que já
     *  estava fica parado. Ao terminar (`false`), o texto volta a ser um só. */
    streaming?: boolean;
    /** O lote 152: o "pensando" com o brilho de trabalhando, antes do texto. `true` diz "Thinking"; um texto diz o dele. */
    thinking?: boolean | ReactNode;
    /** O lote 152: as reações, embaixo do balão. Entram crescendo, e a contagem rola. */
    reactions?: ChatReaction[];
}
export interface MessageListProps {
    messages: ChatMessage[];
    label?: string;
    className?: string;
    hasMoreBefore?: boolean;
    hasMoreAfter?: boolean;
    loadingBefore?: boolean;
    loadingAfter?: boolean;
    onReachStart?: () => void;
    onReachEnd?: () => void;
    onOpenAttachment?: (message: ChatMessage, attachment: MessageAttachment) => void;
    /** O lote 152: a pessoa apertou uma reação. Sem ele, as reações só se mostram. */
    onReact?: (message: ChatMessage, reaction: ChatReaction) => void;
}
export declare function MessageList({ messages, label, className, hasMoreBefore, hasMoreAfter, loadingBefore, loadingAfter, onReachStart, onReachEnd, onOpenAttachment, onReact }: MessageListProps): React.JSX.Element;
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
export declare function MessageComposer({ onSend, placeholder, label, icon, sendLabel, disabled, className, attach, replyTo, onCancelReply, editing, onCancelEdit, generating, onStop }: {
    onSend: (text: string, details?: MessageSendDetails) => void;
    placeholder?: string;
    label?: string;
    icon?: IconName;
    sendLabel?: string;
    disabled?: boolean;
    className?: string;
    attach?: boolean | ComposerAttach;
    replyTo?: ComposerReply | null;
    onCancelReply?: () => void;
    editing?: ComposerEdit | null;
    onCancelEdit?: () => void;
    /** O lote 152: a resposta está sendo gerada. Com `onStop`, o botão de enviar vira o de parar. */
    generating?: boolean;
    /** O lote 152: a pessoa pediu para parar a resposta. */
    onStop?: () => void;
}): React.JSX.Element;
