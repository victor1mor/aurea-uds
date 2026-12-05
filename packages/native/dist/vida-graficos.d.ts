import { Animated, type LayoutChangeEvent } from "react-native";
type Fisica = {
    readonly stiffness: number;
    readonly damping: number;
    readonly mass: number;
};
/**
 * A CASCATA DAS BARRAS (o `Chart`, ao nascer). `f` é a mola do gráfico que nasce (de 0 a 1, sem passar do ponto); a barra
 * `i` de `n` faz o MESMO caminho da mola, mais curto e começando um pouco depois da anterior — a primeira sai na hora, a
 * última chega junto com o fim. O passo entre duas é no máximo 6% do tempo, e a espera toda, no máximo 40%.
 */
export declare function cascata(f: number, i: number, n: number, mola: Fisica): number;
/**
 * O CURSOR QUE DESLIZA (a seleção do `Chart`). Devolve a posição desenhada agora — um índice QUEBRADO, entre dois pontos,
 * durante a viagem —, que parte de onde estava e chega ao escolhido com a mola firme. Sem escolha, `null`. Na primeira
 * escolha, e com menos movimento, ela fica direto no ponto.
 */
export declare function usePosicaoQueDesliza(alvo: number | null): number | null;
/**
 * AS LINHAS QUE DESLIZAM (a `Table`, quando o app reordena). Cada linha diz onde ficou (`aoMedir`); quando a ordem das
 * chaves muda, a nova posição de cada uma é prevista pela altura das outras e ela parte de onde estava, assentando com a
 * mola firme — antes de a tela pintar, sem o quadro no lugar novo. Só depois da primeira medida; com menos movimento, nada.
 */
export declare function useLinhasQueDeslizam(chaves: readonly string[]): {
    aoMedir: (chave: string) => (e: LayoutChangeEvent) => void;
    deslocamento: (chave: string) => Animated.Value;
};
/** O texto com cada algarismo trocado por zero ("R$ 12.400" → "R$ 00.000"): a mesma largura, os mesmos separadores. */
export declare const comZeros: (texto: string) => string;
/**
 * O NÚMERO QUE CONTA DO ZERO (o `KPI countUp`). Ao nascer, o texto mostrado tem os algarismos em zero; logo depois passa ao
 * valor, e o número que rola (o do `KPI`) faz o caminho. O número sobe `space2` aparecendo, com a mola suave. Com menos
 * movimento, o valor direto. Devolve o texto mostrado e o valor da entrada (1 = parado).
 */
export declare function useContagemQueComeca(valor: string | null, ativo: boolean): {
    texto: string | null;
    entrada: Animated.Value;
};
/**
 * A TRILHA QUE SE DESENHA (a `Timeline`, ao nascer). O trilho cresce de cima para baixo com a mola suave e cada ponto entra
 * crescendo de 0,4, um depois do outro (a cascata curta do menu, no tempo da mola firme). Com menos movimento, ou enquanto o
 * sistema não respondeu, tudo parado no lugar. Devolve o valor do trilho e o de cada ponto (1 = parado).
 */
export declare function useTrilhaQueSeDesenha(n: number): {
    trilho: Animated.Value;
    ponto: (i: number) => Animated.Value;
};
export {};
