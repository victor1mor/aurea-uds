import React, { type ReactNode } from "react";
import { type NomeDaMola } from "./molas.js";
export declare function curvaDaMola(nome: NomeDaMola): (t: number) => number;
export declare function useLinhasQueDeslizam(ref: React.RefObject<HTMLElement | null>, seletor: string, quadro?: unknown): void;
export declare function abrirPasta(grupo: HTMLElement | null): (() => void) | undefined;
export declare const refDaPasta: (el: HTMLUListElement | null) => (() => void) | undefined;
export declare function TendenciaQueEntra({ chave, direcao, className, children }: {
    chave: string;
    direcao?: "up" | "down" | "flat";
    className?: string;
    children: ReactNode;
}): React.JSX.Element;
export declare function TrilhaQueRecebe({ className, estilo, children }: {
    className?: string;
    estilo?: string;
    children: ReactNode;
}): React.JSX.Element;
