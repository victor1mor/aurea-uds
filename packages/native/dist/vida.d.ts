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
export declare function TextoQueTroca({ children, render, sentido }: {
    children: string;
    render: (texto: React.ReactNode, letra?: boolean) => React.ReactElement;
    /** O lote 148: de onde as letras novas chegam — `1` (o padrão) de baixo, `-1` de cima (a data que ficou ANTES). */
    sentido?: 1 | -1;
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
 * O CONTEÚDO QUE ABRE (o `Accordion`). `aberto` manda. Devolve se o conteúdo fica montado (fica, durante o fechar), o estilo
 * da caixa de fora (só durante a troca; em repouso, `null`), o estilo do conteúdo (a descida e a transparência) e o
 * `aoMedir`, que vai no conteúdo de DENTRO (ele mede a altura natural, que a caixa de fora não limita).
 */
export declare function useAlturaQueAbre(aberto: boolean): {
    montado: boolean;
    caixa: ViewStyle | null;
    conteudo: ViewStyle | null;
    aoMedir: (e: LayoutChangeEvent) => void;
};
/**
 * A CAIXA QUE FECHA (o `Alert` dispensado). `aoMedir` vai na própria caixa; `fechar(aoFim)` fecha a altura e a
 * transparência com a mola firme e só então chama `aoFim` (o app tira a caixa). Se o app não tirar, dois quadros depois
 * ela volta a ser como era. Com menos movimento, `aoFim` na hora.
 */
export declare function useCaixaQueFecha(): {
    estilo: ViewStyle | null;
    fracao: number | null;
    aoMedir: (e: LayoutChangeEvent) => void;
    fechar: (aoFim: () => void) => void;
};
/**
 * OS NÚMEROS QUE ROLAM. `children` é o texto JÁ formatado. Em repouso, `render(texto)` desenha o texto inteiro. Na troca,
 * cada algarismo que mudou gira, com a mola de rolo, para o lado em que o número andou; os da esquerda param primeiro.
 * `linha` é a altura da linha do texto, em dp: a janela de cada rolo. O leitor de tela ouve o texto (quem o diz é a peça
 * de fora: os rolos ficam escondidos dele).
 */
export declare function NumeroQueRola({ children, linha, render, aoTerminar }: {
    children: string;
    linha: number;
    render: (texto: string) => React.ReactElement;
    /** O lote 135: chamado quando o número para (no fim do rolo, ou logo, quando a troca não rola). */
    aoTerminar?: () => void;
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
/**
 * A JANELA QUE ASSENTA. Quando `aberto` passa a verdadeiro, o valor vai de 0 a 1 com a mola (a suave, se nada for dito); a
 * peça lê dele a opacidade, o quanto sobe e o quanto cresce (`estiloQueAssenta`). Pelo motor do aparelho. Com menos
 * movimento — ou enquanto o sistema não respondeu — o valor fica em 1, e nada se move.
 */
export declare function useEntradaQueAssenta(aberto: boolean, mola?: Fisica): Animated.Value;
/** O estilo de quem assenta: aparece no primeiro terço, sobe `sobe` e cresce de `escala` até 1. */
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
/**
 * A CASCATA CURTA dos itens de um menu: o item `i` começa um pouco depois do anterior (no máximo seis passos, o mesmo
 * teto da web) e sobe `sobe` aparecendo, todos pelo mesmo valor da entrada do menu — uma mola só, sem relógio por item.
 */
export declare function estiloDaCascata(v: Animated.Value, i: number, sobe: number): {
    opacity: Animated.Interpolation<0 | 1>;
    transform: {
        translateY: Animated.Interpolation<number>;
    }[];
};
/**
 * O ARRASTO QUE ESTICA: para o lado em que a folha não vai, ela cede cada vez menos (a resistência de uma borracha). `d`
 * é quanto o dedo andou; `limite`, o máximo que ela chega a ceder.
 */
export declare function comResistencia(d: number, limite: number): number;
/**
 * SOBE QUANDO MUDA. Quando `chave` muda (o título, o texto), o conteúdo começa `space2` abaixo e transparente e assenta
 * com a mola suave. Na primeira vez, e com menos movimento, nada se move. Sem o borrão da web (o aparelho não tem).
 */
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
/**
 * O BRILHO DE "TRABALHANDO", no nativo. O React Native não recorta cor pelo desenho da letra (o `background-clip: text` da
 * web), então o efeito é feito com o MESMO texto duas vezes: embaixo, no texto de apoio (`render("base")` — o lote 142: era
 * o texto a 42%, abaixo de 4,5:1); em cima, cheio, visto só por três janelas que passam juntas da esquerda para a direita
 * (a do meio mais estreita e mais forte — é o que deixa a borda da faixa suave). Tudo anda por `transform`, no motor do
 * aparelho. É um laço: o tempo é dele (2,2 s, como a web — a exceção dos laços, CLAUDE.md §7). Com menos movimento, o
 * texto inteiro, parado. As cópias ficam escondidas do leitor de tela; quem ele lê é o texto de baixo, marcado como ocupado.
 */
export declare function TextoBrilhando({ render }: {
    render: (camada: "base" | "faixa" | "parado") => React.ReactElement;
}): React.JSX.Element;
/**
 * A MARCA QUE ENTRA (a caixa, o rádio, a etiqueta, a miniatura): quando `ligado` passa a verdadeiro, o valor vai de 0 a 1
 * com a mola firme; quando passa a falso, ou na primeira vez, ele fica em 1 (a marca some de uma vez — sai mais rápido do
 * que entra). `nativo: false` quando o valor move o que o motor do aparelho não move (a largura do recorte do visto).
 * Com menos movimento, e enquanto o sistema não respondeu, nada se move.
 */
export declare function useMarcaQueEntra(ligado: boolean, { nativo }?: {
    nativo?: boolean;
}): Animated.Value;
/**
 * A peça que CHEGA depois da primeira montagem (a etiqueta nova, a miniatura nova — o lote 139): entra de 0 a 1 com a mola
 * firme. A resposta do "menos movimento" chega um instante DEPOIS de a peça nascer (`useReduceMotion` começa em `null`):
 * por isso a peça nova nasce em 0 e espera a resposta — com "sim", aparece inteira na hora; com "não", cresce. Sem `nova`
 * (o que já estava na tela ao abrir), fica em 1 e nada anima.
 */
export declare function useEntradaNova(nova: boolean): Animated.Value;
/**
 * O NOME QUE CHEGA (o gatilho do `Select`): quando `valor` muda, o nome novo chega `space2` de BAIXO (a opção vem depois
 * da de antes em `ordem`) ou de CIMA (vem antes), aparecendo, com a mola suave. Sem o borrão da web (o aparelho não
 * tem). Na primeira vez, e com menos movimento, nada se move.
 */
export declare function useValorQueChega(valor: string | null | undefined, ordem: readonly string[]): {
    opacity: Animated.Interpolation<0 | 1>;
    transform: {
        translateY: Animated.Interpolation<number>;
    }[];
};
/**
 * A MARCA QUE SAI (o ponto do rádio que deixou de ser o escolhido): quando `ligado` passa a falso, `saindo` fica verdadeiro e
 * o valor vai de 1 a 0 no tempo curto (sai mais rápido do que entra); no fim, `saindo` volta a falso. Pelo motor do
 * aparelho. Com menos movimento, e enquanto o sistema não respondeu, nada sai: some de uma vez.
 */
export declare function useMarcaQueSai(ligado: boolean): {
    saindo: boolean;
    v: Animated.Value;
};
/**
 * O QUE MUDA DE LUGAR, DESLIZA (as etiquetas do `TagGroup`, quando uma entra ou sai): o `onLayout` diz o lugar novo; se ele
 * mudou, a peça começa no lugar de antes (um deslocamento) e vai ao novo com a mola firme, pelo motor do aparelho. A primeira
 * medida não anda. Devolve o deslocamento (para o `transform`) e o `aoMedir`, que chama `depois` com a caixa nova.
 */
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
/**
 * O QUE SOBE QUANDO ESCOLHIDO (o cartão de escolha, como o da web): escolhido, o valor vai a 1 com a mola firme; deixou de
 * ser, volta a 0 no tempo curto. Começa no estado de agora, sem andar. Com menos movimento, salta.
 */
export declare function useSobeQuandoEscolhido(escolhido: boolean): Animated.Value;
/**
 * O QUE FORÇA E VOLTA (a alça do `Slider` na ponta): cada vez que `vez` muda, o valor sai de 0 para o `lado` com
 * velocidade e volta com a mola elástica — um empurrão que não sai do lugar. Pelo motor do aparelho.
 */
export declare function useForcaQueVolta(vez: number, lado: number): Animated.Value;
