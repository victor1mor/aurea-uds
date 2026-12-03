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
export declare function FileInput({ accept, maxSize, max, value, onChange, multiple, onFilesChange, upload, label, hint, id, className, initialQueue, onQueueChange, preview, checksum, disabled, "aria-invalid": invalido, "aria-labelledby": rotuladoPor, "aria-describedby": descritoPor }: {
    accept?: string;
    maxSize?: number;
    multiple?: boolean;
    onFilesChange?: (files: File[]) => void;
    upload?: UploadFn;
    label?: ReactNode;
    hint?: ReactNode;
    id?: string;
    className?: string;
    initialQueue?: FileQueueItem[];
    onQueueChange?: (queue: FileQueueItem[]) => void;
    preview?: boolean;
    checksum?: boolean;
    /** O inválido (0.67.0): a área de soltar fica vermelha como os outros campos e o leitor de tela ouve "inválido". Dentro
     *  de um `Field` com `error`, chega sozinho. Arquivo recusado continua deixando a área vermelha, com ou sem ele. */
    "aria-invalid"?: boolean | "true" | "false";
    /** A ligação ao rótulo e à frase de fora (0.68.0): dentro de um `Field`, chega sozinha. O rótulo SOMA ao texto da área ("Proof of address Drag files here…"). */
    "aria-labelledby"?: string;
    "aria-describedby"?: string;
    /** DESATIVADO (0.80.0, o DS-370 — o Victor, 24/11/2026: *"Ganha o desativado"*; o nativo já tinha, e a ficha já
     *  prometia): a área de soltar fica meio apagada (`--opacity-disabled`), não abre a janela de escolher e não aceita
     *  arquivo solto nela. O campo de arquivo leva o `disabled` do HTML, e o leitor de tela ouve "indisponível". */
    disabled?: boolean;
    /** QUANTOS cabem (o lote 139 — o nome do nativo e do `PhotoInput`). No limite, a área de soltar SOME, como o gatilho do
     *  nativo; os arquivos a mais de uma escolha ficam de fora. Sem ele, sem limite. */
    max?: number;
    /** CONTROLADO (o lote 139 — os nomes do nativo): os arquivos que a lista mostra. O que o app tirar daqui sai da lista;
     *  o que ele puser entra (sem enviar: o envio é o de quem escolheu pela área). Sem ele, a lista é da peça. */
    value?: readonly File[];
    /** O aviso de mudança com os arquivos da lista — o mesmo do `onFilesChange`, com o nome do nativo. Os dois rodam. */
    onChange?: (files: File[]) => void;
}): React.JSX.Element;
export {};
