import * as React from "react";
import { Animated, type LayoutChangeEvent, type StyleProp, type TextStyle, type ViewStyle } from "react-native";
type Fisica = {
    readonly stiffness: number;
    readonly damping: number;
    readonly mass: number;
};
/** Move um número de `de` até `para` com a mola, quadro a quadro. Devolve a função que para. */
export declare function animarMola(de: number, para: number, mola: Fisica, aoMudar: (x: number, v: number) => void, { v, eps, aoFim }?: {
    v?: number;
    eps?: number;
    aoFim?: () => void;
}): () => void;
/**
 * SÓ AS LETRAS QUE MUDAM SOBEM. Em repouso, `render(texto)` desenha o texto inteiro, como sempre. Na troca, cada letra
 * vira um pedaço por um instante; as que mudaram (na mesma posição) sobem 0,4 da letra e aparecem, uma depois da outra,
 * no tempo e na curva de quem abre (`durationSlow`, `easeEmphasized`). No fim, o texto volta a ser um só.
 */
export declare function TextoQueTroca({ children, render }: {
    children: string;
    render: (texto: React.ReactNode, letra?: boolean) => React.ReactElement;
}): React.JSX.Element;
/**
 * A LARGURA ACOMPANHA, COM MOLA. Quando `chave` muda, a caixa guarda a largura de antes, mede a nova numa cópia invisível
 * do conteúdo e vai de uma à outra com a mola suave; no fim, volta a ser a do conteúdo. Devolve o estilo da caixa, o que
 * a caixa mede (`onLayout`) e a cópia invisível (só existe durante a troca).
 */
export declare function useLarguraQueAcompanha(chave: string, ativo: boolean, conteudo: React.ReactNode): {
    estilo: ViewStyle | null;
    aoMedir: (e: LayoutChangeEvent) => void;
    copia: React.ReactNode;
    aoMedirCopia: (e: LayoutChangeEvent) => void;
};
/**
 * OS NÚMEROS QUE ROLAM. `children` é o texto JÁ formatado. Em repouso, `render(texto)` desenha o texto inteiro. Na troca,
 * cada algarismo que mudou gira, com a mola de rolo, para o lado em que o número andou; os da esquerda param primeiro.
 * `linha` é a altura da linha do texto, em dp: a janela de cada rolo. O leitor de tela ouve o texto (quem o diz é a peça
 * de fora: os rolos ficam escondidos dele).
 */
export declare function NumeroQueRola({ children, linha, render }: {
    children: string;
    linha: number;
    render: (texto: string) => React.ReactElement;
}): React.JSX.Element;
/**
 * SEGURAR PARA CONFIRMAR, no nativo. O cheio (`progresso`, de 0 a 1) anda no ritmo do tempo enquanto o dedo segura;
 * soltou antes, volta com a mola firme e o botão balança (`balanco`, em dp); no fim, `aoConfirmar()`, uma vibração curta
 * e o cheio fica até `confirmado` voltar a `false`. Quanto já encheu se conta pelo RELÓGIO (o começo e o tempo), e não
 * lendo o valor animado: com o motor do aparelho, o valor não volta para o JavaScript a cada quadro. Tudo anda por
 * `transform` (quem desenha o cheio é uma janela que corre — ver o `Button`).
 */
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
/**
 * A ALTURA QUE SEGUE, COM MOLA. Quando `chave` muda, a caixa de fora fica na altura de antes e a de dentro (que tem de
 * nascer de novo com a chave: `key`) diz a nova pelo `aoMedir`; a de fora vai de uma à outra com a mola suave e, no fim,
 * volta a ser a do conteúdo. Durante a troca a caixa recorta o que passa dela — com uma folga de `space4` dos lados, para
 * o painel que entra de lado não ser cortado.
 */
export declare function useAlturaQueSegue(chave: unknown): {
    estilo: ViewStyle | null;
    aoMedir: (e: LayoutChangeEvent) => void;
};
/**
 * ENTRA DE LADO, APARECENDO. Quando `chave` muda, o conteúdo começa `space2` deslocado para o `lado` (1: vem da direita;
 * -1: da esquerda; 0: não se move) e transparente, e chega ao lugar com a mola suave. Pelo motor do aparelho (`transform`
 * e `opacity`). Na primeira vez, nada se move.
 */
export declare function useEntradaDeLado(chave: unknown, lado: number): {
    opacity: Animated.Value;
    transform: {
        translateX: Animated.Interpolation<number>;
    }[];
};
export type { StyleProp, TextStyle };
