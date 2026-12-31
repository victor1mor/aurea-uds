import React from "react";
import { type NomeDaMola } from "./molas.js";
export declare function molaDoToken(el: Element, nome: NomeDaMola): {
    duration: number;
    easing: string;
} | null;
export declare function tempoDaFolha(el: Element, duracao: "fast" | "base" | "slow", curva: "standard" | "emphasized"): {
    duration: number;
    easing: string;
} | null;
export declare const podeAnimar: (el: Element | null | undefined) => el is HTMLElement;
export declare function animarMola(de: number, para: number, nome: NomeDaMola, aoMudar: (x: number, v: number) => void, { v, eps, aoFim }?: {
    v?: number;
    eps?: number;
    aoFim?: () => void;
}): () => void;
export declare const jaMexeu: () => boolean;
export declare function abrirAltura(el: HTMLElement | null): () => void;
export declare function fecharAltura(el: HTMLElement | null, aoFim: () => void): void;
export declare function useLarguraComMola(ref: React.RefObject<HTMLElement | null>, chave: unknown, ativo?: boolean): void;
export declare function TextoQueTroca({ children, sentido }: {
    children: string;
    sentido?: 1 | -1;
}): React.JSX.Element;
export declare function NumeroQueRola({ children, className, as: Tag, aoTerminar }: {
    children: string;
    className?: string;
    as?: "span" | "strong";
    aoTerminar?: () => void;
}): React.JSX.Element;
export declare function useIconesQueTrocam(ref: React.RefObject<HTMLElement | null>, chave: unknown): void;
export declare function useSegurar(ref: React.RefObject<HTMLElement | null>, { ativo, duracao, aoConfirmar, confirmado, aoMudarSegurando }: {
    ativo: boolean;
    duracao: number;
    aoConfirmar?: () => void;
    confirmado?: boolean;
    aoMudarSegurando?: (segurando: boolean) => void;
}): {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => void;
    onPointerUp: () => void;
    onPointerCancel: () => void;
    onLostPointerCapture: () => void;
    onBlur: () => void;
    onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => void;
    onKeyUp: (e: React.KeyboardEvent<HTMLElement>) => void;
    onContextMenu: (e: React.MouseEvent<HTMLElement>) => void;
} | null;
export declare function useSliderElastico(raiz: React.RefObject<HTMLElement | null>, ativo: boolean): void;
export declare function useAlturaComMola(ref: React.RefObject<HTMLElement | null>, chave: unknown, ativo?: boolean, alvo?: (el: HTMLElement) => number): void;
export declare function entrarDeLado(el: HTMLElement | null | undefined, sx: number, sy: number): void;
export declare function entrarDoBorrao(el: Element | null | undefined, sx: number): void;
export declare function useFilaQueAnda(ref: React.RefObject<HTMLElement | null>, chave: string, entrada?: Keyframe[], { saida }?: {
    saida?: boolean;
}): void;
export declare function useDestaqueQueDesliza(ref: React.RefObject<HTMLElement | null>): void;
export declare function subirDoBorrao(el: Element | null | undefined): void;
export declare function useSobeQuandoMuda(ref: React.RefObject<Element | null>, chave: unknown): void;
export declare function useTrocaDoIcone(id: string | null, nome: string | null): {
    ref: React.RefObject<SVGSVGElement | null>;
    troca: {
        de: string;
        n: number;
    } | null;
    fim: () => void;
};
export declare function balancarSino(el: Element | null | undefined): void;
export declare function chegarNaVertical(el: Element | null | undefined, sy: number): void;
export declare function useValorQueChega(ref: React.RefObject<Element | null>, valor: string | null | undefined, ordem: readonly string[]): void;
export declare function subirAoCampo(campo: HTMLInputElement | null | undefined, texto: string): void;
export declare function useVistoQueSeDesenha(ref: React.RefObject<HTMLElement | null>, visto: string): void;
export declare function useDestaqueAcompanhaALargura(ref: React.RefObject<HTMLElement | null>): void;
export declare function useTomQueMuda(ref: React.RefObject<HTMLElement | null>, chave: unknown): void;
export declare function useMomentoDoIcone(ref: React.RefObject<SVGSVGElement | null>, nome: string | null, peso: string | undefined): void;
export declare function useTelaEstreita(ligado: boolean): boolean;
export declare function useFolhaQueArrasta(ref: React.RefObject<HTMLElement | null>, fechar: () => void): void;
export declare function useLinhasQueDeslizam(ref: React.RefObject<HTMLElement | null>, chave: unknown, seletor: string, { longe, entra }?: {
    longe?: boolean;
    entra?: {
        x: number;
        y: number;
    };
}): void;
export declare function pxDoToken(el: Element, nome: string): number;
export declare function useTamanhoComMola(ref: React.RefObject<HTMLElement | null>, chave: string | number | null): void;
export declare function useCartaoSeguido(): {
    rapido: boolean;
    aoMudar: (abre: boolean) => void;
};
export declare function passoDaCascata(el: Element): number;
export declare const CASCATA_MAXIMA = 8;
export declare function useListaComSaida<T extends {
    id: string;
}>(itens: readonly T[], ativo: boolean): {
    lista: {
        item: T;
        saindo: boolean;
        ordem: number;
    }[];
    saiu: (id: string) => void;
};
export declare function EsqueletoQueRevela({ carregando, caixa, children }: {
    carregando: boolean;
    caixa: React.ReactElement<{
        ref?: React.Ref<HTMLElement>;
    }>;
    children?: React.ReactNode;
}): React.JSX.Element;
export declare function useRegiaoQueRevela(ref: React.RefObject<HTMLElement | null>, carregando: boolean): void;
export declare function useRelogioDoAnel(anel: React.RefObject<SVGElement | null>, { chave, duracao, parado, aoFim }: {
    chave: unknown;
    duracao: number;
    parado: boolean;
    aoFim: () => void;
}): void;
export declare function useDestaqueDoRadio(ref: React.RefObject<HTMLElement | null>, chave: unknown, ativo?: boolean): void;
export declare function crescerDoGatilho(janela: HTMLElement | null, gatilho: Element | null): () => void;
export declare function useSaltoComMola(raiz: React.RefObject<HTMLElement | null>, ativo?: boolean): void;
export declare function useForcaNoLimite(raiz: React.RefObject<HTMLElement | null>, ativo?: boolean): void;
export declare const IMPULSO_MINIMO = 900;
export declare function useImpulso(raiz: React.RefObject<HTMLElement | null>, ativo: boolean, aoJogar: (fracao: number) => void): void;
