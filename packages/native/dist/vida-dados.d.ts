import { Animated } from "react-native";
type Dados = readonly (readonly (number | null)[])[];
/**
 * O GRÁFICO QUE CRESCE E ANDA. Devolve `f` (de 0 a 1, a mola suave) e `valor(n, i)`, o número que se desenha agora:
 *   • quando o gráfico aparece (`pronto` passa a verdadeiro — a largura foi medida), as barras crescem da base e a linha se
 *     desenha da esquerda para a direita (`nascendo`: o recorte vai de 0 à largura toda, `f`);
 *   • quando os dados mudam, cada ponto anda do valor que estava desenhado até o novo.
 * Com menos movimento, `f` é 1 e `valor` é o dado, sempre. É o par do motor da web, que faz o mesmo com o tempo da Aurea.
 */
export declare function useDadosQueAndam(dados: Dados, pronto: boolean): {
    f: number;
    nascendo: boolean;
    valor: (n: number, i: number) => number | null;
    /** Os dados de onde a troca partiu (o lote 151: a escala anda deles até a nova); fora de uma troca, e ao nascer, `null`. */
    de: Dados | null;
};
/**
 * A VARIAÇÃO QUE ENTRA DO LADO DO NÚMERO (o `KPI`). Quando `chave` muda, ela começa `space2` abaixo (se o número subiu) ou
 * acima (se desceu), transparente, e assenta com a mola suave. Na primeira vez, e com menos movimento, nada se move.
 */
export declare function useTendenciaQueEntra(chave: string, direcao?: "up" | "down" | "flat"): {
    opacity: Animated.Value;
    transform: {
        translateY: Animated.Interpolation<number>;
    }[];
};
/**
 * A NOVIDADE QUE ENTRA NO TOPO (a `Timeline`). Os itens são comparados pelo título; quando chegam itens no começo, cada
 * um novo sobe `space2` aparecendo, com a mola suave, e os que já estavam continuam onde o desenho os põe. Quando chegam
 * no fim, só os novos entram. Na primeira vez, e com menos movimento, nada se move. Devolve o valor de cada item (1 =
 * parado), pela posição.
 */
export declare function useNovidadeQueEntra(chaves: readonly string[]): (i: number) => Animated.Value | null;
export {};
