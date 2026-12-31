import * as React from "react";
import { Animated, View, type LayoutChangeEvent, type StyleProp, type TextStyle, type ViewStyle } from "react-native";
type Fisica = {
    readonly stiffness: number;
    readonly damping: number;
    readonly mass: number;
};
export declare function animarMola(de: number, para: number, mola: Fisica, aoMudar: (x: number, v: number) => void, { v, eps, aoFim }?: {
    v?: number;
    eps?: number;
    aoFim?: () => void;
}): () => void;
export declare function TextoQueTroca({ children, render, sentido }: {
    children: string;
    render: (texto: React.ReactNode, letra?: boolean) => React.ReactElement;
    sentido?: 1 | -1;
}): React.JSX.Element;
export declare function useLarguraQueAcompanha(chave: string, ativo: boolean, conteudo: React.ReactNode): {
    estilo: ViewStyle | null;
    aoMedir: (e: LayoutChangeEvent) => void;
    copia: React.ReactNode;
    aoMedirCopia: (e: LayoutChangeEvent) => void;
};
export declare function useAlturaQueAbre(aberto: boolean): {
    montado: boolean;
    caixa: ViewStyle | null;
    conteudo: ViewStyle | null;
    aoMedir: (e: LayoutChangeEvent) => void;
};
export declare function useCaixaQueFecha(): {
    estilo: ViewStyle | null;
    fracao: number | null;
    aoMedir: (e: LayoutChangeEvent) => void;
    fechar: (aoFim: () => void) => void;
};
export declare function NumeroQueRola({ children, linha, render, aoTerminar }: {
    children: string;
    linha: number;
    render: (texto: string) => React.ReactElement;
    aoTerminar?: () => void;
}): React.JSX.Element;
export declare function useSegurar({ ativo, duracao, aoConfirmar, confirmado }: {
    ativo: boolean;
    duracao: number;
    aoConfirmar?: () => void;
    confirmado?: boolean;
}): {
    progresso: Animated.Value;
    balanco: Animated.Value;
    onPressIn: () => void;
    onPressOut: () => void;
} | null;
export declare function useAlturaQueSegue(chave: unknown): {
    estilo: ViewStyle | null;
    aoMedir: (e: LayoutChangeEvent) => void;
};
export declare function useEntradaDeLado(chave: unknown, lado: number): {
    opacity: Animated.Value;
    transform: {
        translateX: Animated.Interpolation<number>;
    }[];
};
export declare function useEntradaQueAssenta(aberto: boolean, mola?: Fisica): Animated.Value;
type CaixaDoNativo = React.ComponentRef<typeof View>;
type EstiloVivo = Animated.WithAnimatedValue<ViewStyle> | null;
export interface JanelaQueNasce {
    ativa: boolean;
    visivel: boolean;
    saindo: boolean;
    superficie: React.RefObject<CaixaDoNativo | null>;
    aoMedir: () => void;
    estiloDaJanela: EstiloVivo;
    estiloDoConteudo: EstiloVivo;
    estiloDoVeu: EstiloVivo;
}
export declare function useJanelaQueNasce(origem: React.RefObject<CaixaDoNativo | null> | undefined, aberto: boolean): JanelaQueNasce;
export declare function estiloQueAssenta(v: Animated.Value, { sobe, lado, escala }: {
    sobe?: number;
    lado?: number;
    escala?: number;
}): {
    opacity: Animated.Interpolation<0 | 1>;
    transform: ({
        translateY: Animated.AnimatedInterpolation<number>;
    } | {
        translateX: Animated.AnimatedInterpolation<number>;
    } | {
        scale: Animated.AnimatedInterpolation<number>;
    })[];
};
export declare function estiloDaCascata(v: Animated.Value, i: number, sobe: number): {
    opacity: Animated.Interpolation<0 | 1>;
    transform: {
        translateY: Animated.Interpolation<number>;
    }[];
};
export declare function comResistencia(d: number, limite: number): number;
export declare function useSobeQuandoMuda(chave: unknown): {
    opacity: Animated.Interpolation<0 | 1>;
    transform: ({
        translateY: Animated.AnimatedInterpolation<number>;
    } | {
        translateX: Animated.AnimatedInterpolation<number>;
    } | {
        scale: Animated.AnimatedInterpolation<number>;
    })[];
};
export type { StyleProp, TextStyle };
export declare function TextoBrilhando({ render }: {
    render: (camada: "base" | "faixa" | "parado") => React.ReactElement;
}): React.JSX.Element;
export declare function useMarcaQueEntra(ligado: boolean, { nativo }?: {
    nativo?: boolean;
}): Animated.Value;
export declare function useEntradaNova(nova: boolean): Animated.Value;
export declare function useValorQueChega(valor: string | null | undefined, ordem: readonly string[]): {
    opacity: Animated.Interpolation<0 | 1>;
    transform: {
        translateY: Animated.Interpolation<number>;
    }[];
};
type CaixaDoEncaixe = {
    x: number;
    y: number;
    width: number;
    height: number;
};
export declare function useIconeQueTroca(nome: unknown): {
    aoMedir: (e: LayoutChangeEvent) => void;
    estiloDeQuemEntra: {
        opacity: Animated.Value;
        transform: {
            scale: Animated.Interpolation<0.5 | 1>;
        }[];
    } | null;
    recorte: Animated.Value | null;
    fantasma: {
        nome: unknown;
        caixa: CaixaDoEncaixe;
        seta: boolean;
        n: number;
    } | null;
    estiloDoFantasma: {
        position: "absolute";
        left: number;
        top: number;
        width: number;
        height: number;
        opacity: Animated.Value;
        transform: {
            translateX: Animated.Interpolation<number>;
        }[] | {
            scale: Animated.Interpolation<0.4 | 1>;
        }[];
    } | null;
};
export declare function useCorQueMuda(cor: string): string;
export declare function useCaixaQueAbre(): {
    estilo: ViewStyle | null;
    fracao: number | null;
    aoMedir: (e: LayoutChangeEvent) => void;
};
export declare function escolherParada(posicao: number, velocidade: number, paradas: readonly number[], fechada: number, projecao: number): number;
export declare const alturaDaParada: (v: number, tela: number) => number;
export declare function useMarcaQueSai(ligado: boolean): {
    saindo: boolean;
    v: Animated.Value;
};
export declare function useLugarQueDesliza(depois?: (caixa: {
    x: number;
    y: number;
    width: number;
    height: number;
}) => void): {
    transform: ({
        translateX: Animated.Value;
        translateY?: undefined;
    } | {
        translateX?: undefined;
        translateY: Animated.Value;
    })[];
    aoMedir: (e: LayoutChangeEvent) => void;
    mover: ({ x, y, width, height }: {
        x: number;
        y: number;
        width: number;
        height: number;
    }) => void;
};
export declare function useSobeQuandoEscolhido(escolhido: boolean): Animated.Value;
export declare function useForcaQueVolta(vez: number, lado: number): Animated.Value;
