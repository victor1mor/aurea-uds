import { Animated, type LayoutChangeEvent } from "react-native";
type Fisica = {
    readonly stiffness: number;
    readonly damping: number;
    readonly mass: number;
};
export declare function cascata(f: number, i: number, n: number, mola: Fisica): number;
export declare function usePosicaoQueDesliza(alvo: number | null): number | null;
export declare function useLinhasQueDeslizam(chaves: readonly string[]): {
    aoMedir: (chave: string) => (e: LayoutChangeEvent) => void;
    deslocamento: (chave: string) => Animated.Value;
};
export declare const comZeros: (texto: string) => string;
export declare function useContagemQueComeca(valor: string | null, ativo: boolean): {
    texto: string | null;
    entrada: Animated.Value;
};
export declare function useTrilhaQueSeDesenha(n: number): {
    trilho: Animated.Value;
    ponto: (i: number) => Animated.Value;
};
export {};
