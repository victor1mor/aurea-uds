import React, { type ReactNode } from "react";
export interface FileRejection {
    file: File;
    reason: string;
}
export interface UploadContext {
    signal: AbortSignal;
    onProgress: (fraction: number) => void;
    resumeFrom: number;
}
export type UploadFn = (file: File, ctx: UploadContext) => Promise<void | {
    checksum?: string;
}>;
type UploadStatus = "pending" | "uploading" | "paused" | "done" | "error" | "canceled";
export interface FileQueueItem {
    id: string;
    name: string;
    bytes: number;
    status: UploadStatus;
    progress: number;
    restored?: boolean;
    checksum?: string;
    finishedAt?: string;
}
export declare function matchesAccept(file: {
    name: string;
    type: string;
}, accept?: string): boolean;
export declare function formatSize(bytes: number): string;
/** Upload control with progress and validation. */
export declare function FileInput({ accept, maxSize, max, value, onValueChange, onChange, multiple, onFilesChange, upload, label, hint, id, className, initialQueue, onQueueChange, preview, checksum, disabled, "aria-invalid": invalido, "aria-labelledby": rotuladoPor, "aria-describedby": descritoPor }: {
    /** MIME types or extensions, checked on drop too — not only in the picker dialog. */
    accept?: string;
    /** Limit in bytes. Over it the file is refused with a readable message, not silently. */
    maxSize?: number;
    /** More than one file per pick. On native, names already in the list ask first (replace, keep both or skip), as on the web; without max there is no limit. */
    multiple?: boolean;
    /** Fires with the accepted list, after filtering by type and size. While files are dragged over the zone, its prompt says "Drop to add" (the fileDropActive string). Web only: on native use onValueChange. */
    onFilesChange?: (files: File[]) => void;
    /** Real upload with progress, cancel and retry. Without it the component only collects files. While a file uploads, its percentage sits beside the bar and its digits roll; when the upload finishes, the check draws itself. On native it receives {uri, name, size?, mimeType?} instead of a File, and a file uploads once it is in the list, so with value an app that refuses it sends nothing. */
    upload?: UploadFn;
    /** Names the drop zone. On native it sits above the field and names the add button. */
    label?: ReactNode;
    /** What is accepted, in words, beside the zone. On native it sits under the add button. */
    hint?: ReactNode;
    /** Id of the focusable control, which is what a <label htmlFor> has to point at. Generated when you do not pass one. Web only. */
    id?: string;
    /** Merged onto the outermost element, after the Aurea skin — your class wins on a tie. Web only. */
    className?: string;
    /** Restores a queue you persisted earlier — id, name, bytes, status and progress, all plain data. It is INITIAL and not controlled, and the word is literal: a `File` does not come back from storage, so a restored item has the record and not the bytes. It can be shown and removed, never re-sent, and the Retry button is hidden on it rather than offered and broken. An item restored with an ACTIVE status (pending, uploading, paused) is normalised to `canceled`, because without the bytes it is neither uploading nor able to: before 2026-08-12 it showed inert Pause/Resume/Cancel buttons and counted as in-flight, which held the receipt back forever (AUD-0006). Ids you pass are respected and new ids skip them, so `f0` from a restored queue no longer collides with the first file added (AUD-0002). Same shape on native. */
    initialQueue?: FileQueueItem[];
    /** Fires once per change to the queue, in serialisable form, and it is safe to store the queue in your component state from it. It is not called for the uploads the component cancels when it leaves the page, so what you stored is the queue as it was; if the component was only hidden (React Activity), it reports once when it shows again. Where you persist it — local storage, a server, nowhere — is yours, the same boundary the grid draws for its URL state. Same shape on native. */
    onQueueChange?: (queue: FileQueueItem[]) => void;
    /** Shows a thumbnail for image files, in the same slot the document icon occupies — the row does not change height because of it. Only images: generating an object URL for a 40 MB PDF shows nothing. The URL is revoked whenever the item LEAVES the queue — removed, replaced in single mode, or replaced by a name conflict — and any survivor is revoked on unmount. The browser holds the bytes until someone says otherwise, and until 2026-08-12 only the remove path revoked (AUD-0009). On native it draws the image from its uri. */
    preview?: boolean;
    /** Computes SHA-256 of each file with the Web Crypto API — no dependency — shows the first eight digits and puts the whole value in the queue. Opt-in and not the default for two measured reasons: `crypto.subtle` only exists in a secure context (https or localhost), and the digest needs the WHOLE file in memory, because Web Crypto has no streaming hash. If your `upload` resolves with `{checksum}`, the two are compared and a mismatch fails the item: bytes that differ are not a detail. Web only: a phone has no Web Crypto, and hashing there would need a dependency. A checksum already in a restored item still shows. */
    checksum?: boolean;
    /** The drop area turns red like the other fields, and a screen reader hears "invalid". Inside a Field with error it arrives on its own. A refused file turns it red with or without it. Web only. */
    "aria-invalid"?: boolean | "true" | "false";
    /** The label it points to comes before the text of the drop area ("Proof of address Drag files here or click to select"). Inside a Field it arrives on its own, pointing at the Field label. Web only. */
    "aria-labelledby"?: string;
    /** Goes to the file input, together with the reason of a refused file. Inside a Field it arrives on its own, pointing at the hint and the error message. Web only. */
    "aria-describedby"?: string;
    /** The drop area is half faded, does not open the file picker and refuses a dropped file. The file input carries the HTML disabled, so a screen reader hears it as unavailable. On native, the add button and the remove buttons turn off as well. */
    disabled?: boolean;
    /** The most files the field holds. Extra files are cut, and when it is full the drop area hides; removing a file brings it back. */
    max?: number;
    /** The chosen files (controlled): the field shows these, and onChange gets the new list. */
    value?: readonly File[];
    /** Called with the whole list whenever a file is added or removed. A new row opens with the firm spring. On native, a removed row closes its height before it leaves, and onChange fires at the end of that close (at once with reduced motion). */
    onValueChange?: (files: File[]) => void;
    /** @deprecated use `onValueChange`. Still works, as an alias; with both, both run. */
    onChange?: (files: File[]) => void;
}): React.JSX.Element;
export {};
