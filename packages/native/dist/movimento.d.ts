import * as React from "react";
export declare function useReduceMotion(): boolean | null;
export declare function driverNativo(podeNoAparelho?: boolean): boolean;
export declare function textoDeNo(no: React.ReactNode): string;
export declare function anunciarNoIPhone(texto: string, urgente?: boolean): void;
export declare function useAnuncioNoIPhone(texto: string, { urgente, aoNascer }?: {
    urgente?: boolean;
    aoNascer?: boolean;
}): void;
export declare function jaNaTela(): boolean;
export declare function useMarcarPrimeiraTela(): void;
export declare function __recomecarTela(): void;
