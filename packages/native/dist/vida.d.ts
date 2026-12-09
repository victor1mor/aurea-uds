import * as React from "react";
import { Animated, View, type LayoutChangeEvent, type StyleProp, type TextStyle, type ViewStyle } from "react-native";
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
/**
 * A JANELA QUE NASCE DE UM ELEMENTO (o lote 153 — o par do `origin` da `Dialog` da web, a "olhada rápida"; o Victor,
 * 09/12/2026, *"b sim"*). Ao abrir, a janela sai da caixa do elemento (um cartão) e cresce até o lugar dela com a mola
 * suave; o conteúdo aparece depois do primeiro terço. Ao fechar, ela volta para dentro do elemento com a mola firme (sai
 * mais rápido do que entra), e só então o `Modal` some — `visivel` segura a janela na tela durante a volta.
 *
 * O aparelho não tem a passagem de um elemento para outro pronta: aqui ela é feita à mão, medindo as duas caixas
 * (`measureInWindow`) e levando a janela do centro de uma ao centro da outra (`translate` e `scale`, pelo motor do
 * aparelho). Até medir, a janela fica invisível — sem o quadro em que ela aparece no lugar final antes de pular para o cartão.
 *
 * Sem `origem`, com menos movimento, ou enquanto o sistema não respondeu: `ativa` é falso e a janela abre como sempre.
 */
type CaixaDoNativo = React.ComponentRef<typeof View>;
type EstiloVivo = Animated.WithAnimatedValue<ViewStyle> | null;
/** O que a `useJanelaQueNasce` devolve à janela. */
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
/** A caixa de um encaixe, relativa à caixa do botão (o `onLayout` do encaixe). */
type CaixaDoEncaixe = {
    x: number;
    y: number;
    width: number;
    height: number;
};
/**
 * O ÍCONE QUE TROCA NO BOTÃO (o par do `useIconesQueTrocam` da web — a ADR-0096 já prometia): quando o ícone de um encaixe
 * (o da frente ou o de trás) muda, o que SAI fica um instante no lugar onde estava e some no tempo rápido — a seta sai PARA
 * A FRENTE (anda `space3 + space05` e apaga), o resto encolhe a 0,4 e apaga —, e o que ENTRA cresce de 0,5 e aparece, no
 * tempo de quem abre. O visto (`check`) não cresce: ele SE DESENHA da esquerda para a direita (o recorte que abre), depois
 * que o velho saiu. Na primeira vez, e com menos movimento, nada se move.
 *
 * Devolve: `aoMedir` (vai no encaixe), o estilo de quem entra, a largura do recorte do visto (ou `null`) e o fantasma de
 * quem sai, que o botão desenha por cima, na posição medida.
 */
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
/**
 * A COR QUE MUDA COM A MOLA (o lote 149: o tom do botão muda na mesma mola que a largura). Quando `cor` muda, devolve, a cada
 * quadro, a mistura da de antes com a nova, levada pela mola suave (pelo relógio da tela, como a largura: o motor do aparelho
 * não move cor de fundo); em repouso, a própria cor — a caixa continua a mesma, sem peça animada. Na primeira vez, com menos
 * movimento e com uma cor que não seja dos tokens, a troca é de uma vez.
 */
export declare function useCorQueMuda(cor: string): string;
/**
 * A CAIXA QUE ABRE (o `Alert` que chega): o aviso que nasce DEPOIS da primeira tela (`jaNaTela`) abre a altura com a mola
 * suave, aparecendo — o par do `abrirAltura` da web. Para medir a altura que ele vai ter sem empurrar a tela, o primeiro
 * desenho é invisível e fora do fluxo; depois a caixa entra no fluxo com altura 0 e cresce. O que já estava na primeira
 * tela fica parado. Com menos movimento, ele aparece inteiro; enquanto o sistema não respondeu, espera invisível.
 * `fracao` (0 a 1, ou `null` em repouso): quem tem recheio o encolhe junto, como no `useCaixaQueFecha`.
 */
export declare function useCaixaQueAbre(): {
    estilo: ViewStyle | null;
    fracao: number | null;
    aoMedir: (e: LayoutChangeEvent) => void;
};
/**
 * A ALTURA EM QUE A FOLHA PARA (o `BottomSheet` com `snapPoints`). `posicao` é o deslocamento da folha para baixo agora;
 * `velocidade`, a do dedo ao soltar (pontos por milissegundo); `paradas`, os deslocamentos de cada altura; `fechada`, o
 * deslocamento em que ela sai da tela. A mão PROJETA a folha (a velocidade vezes `projecao`, em ms) e ela vai à parada mais
 * perto desse ponto — ou fecha, se o mais perto for o de fora. Devolve o deslocamento escolhido.
 */
export declare function escolherParada(posicao: number, velocidade: number, paradas: readonly number[], fechada: number, projecao: number): number;
/** Uma altura de parada em pontos: até 1 é a fração da tela; acima de 1, pontos. */
export declare const alturaDaParada: (v: number, tela: number) => number;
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
