import React from "react";
export declare function juntarRef<T>(...refs: Array<React.Ref<T> | undefined>): React.RefCallback<T>;
export type ChegadaDoItem = "altura" | "sobe";
export declare function useListaQueRecebe(ref: React.RefObject<HTMLElement | null>, seletor: string, chegada: ChegadaDoItem, pisca?: boolean, 
origem?: React.RefObject<HTMLElement | null>): void;
export declare function useDetalhesQueAbrem(ref: React.RefObject<HTMLElement | null>): void;
export declare function useEstadoQueTroca(ref: React.RefObject<HTMLElement | null>, rotulo: unknown): void;
export declare function useDecisaoQueSobe(ref: React.RefObject<HTMLElement | null>, decisao: unknown): void;
export declare function usePontosQueSeApagam(ref: React.RefObject<HTMLElement | null>, naoLidos: string): void;
export declare function useConectoresDoRastro(ref: React.RefObject<HTMLElement | null>, ligado: boolean): void;
export declare function useDestaqueDaSaude(ref: React.RefObject<HTMLElement | null>, escolhido: string | undefined): void;
export declare function RotuloQueEntra({ chave, valor, children }: {
    chave: unknown;
    valor: unknown;
    children: React.ReactNode;
}): React.JSX.Element;
export declare function TextoQueChega({ texto, ativo }: {
    texto: string;
    ativo: boolean;
}): React.JSX.Element;
