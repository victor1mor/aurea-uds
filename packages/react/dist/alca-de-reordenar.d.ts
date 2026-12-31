import React from "react";
import { type ReorderState } from "./internal.js";
export declare function AlcaDeReordenar<E extends HTMLElement>({ r, indice, total, children, ...botao }: {
    r: ReorderState<E>;
    indice: number;
    total: number;
} & React.ButtonHTMLAttributes<HTMLButtonElement>): React.JSX.Element;
