import { Animated } from "react-native";
type Dados = readonly (readonly (number | null)[])[];
export declare function useDadosQueAndam(dados: Dados, pronto: boolean): {
    f: number;
    nascendo: boolean;
    valor: (n: number, i: number) => number | null;
    de: Dados | null;
};
export declare function useTendenciaQueEntra(chave: string, direcao?: "up" | "down" | "flat"): {
    opacity: Animated.Value;
    transform: {
        translateY: Animated.Interpolation<number>;
    }[];
};
export declare function useNovidadeQueEntra(chaves: readonly string[]): (i: number) => Animated.Value | null;
export {};
