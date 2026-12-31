import React from "react";
type Caixa = {
    x: number;
    y: number;
    w: number;
    h: number;
};
export declare function viajarDestaque(dentro: HTMLElement, de: Caixa, para: Caixa, chegando: readonly Element[], tipo: string, raio?: string): () => void;
export declare function useEscolhidoQueViaja(ref: React.RefObject<HTMLElement | null>, chave: string | undefined, achar: (raiz: HTMLElement, chave: string) => HTMLElement | null): void;
export declare function useSelecaoQueSalta(ref: React.RefObject<HTMLTableElement | null>, assinatura: string): void;
export declare function useColunaEmDestaque(ref: React.RefObject<HTMLElement | null>, coluna: number | undefined): void;
export declare function useNumerosQueRolam(ref: React.RefObject<HTMLElement | null>): React.ReactNode;
export declare function useVistosQueEntram(ref: React.RefObject<HTMLElement | null>): void;
export declare function LinhaQueAnda({ x1, y1, x2, y2, ...resto }: React.SVGProps<SVGLineElement>): React.JSX.Element | null;
type DoMotor = {
    readonly [chave: string]: unknown;
};
export declare function FitaQueCresce(p: DoMotor): React.JSX.Element;
export declare function NoQueCresce(p: DoMotor): React.JSX.Element | null;
export declare function ParticulasDoFluxo(): React.JSX.Element;
export declare const comZeros: (texto: string) => string;
export declare function ContagemQueComeca({ valor, render }: {
    valor: string;
    render: (texto: string) => React.ReactElement;
}): React.JSX.Element;
export declare function useTrilhaQueSeDesenha(ref: React.RefObject<HTMLOListElement | null>): void;
export declare function useJanelaQueNasce(origem: React.RefObject<HTMLElement | null> | undefined, aberto: boolean): (el: HTMLElement | null) => void;
export {};
