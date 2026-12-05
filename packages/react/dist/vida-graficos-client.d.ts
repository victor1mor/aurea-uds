import React from "react";
type Caixa = {
    x: number;
    y: number;
    w: number;
    h: number;
};
/**
 * O DESTAQUE QUE VIAJA. Um fundo só (`.destaque-viaja`, a cor do destaque translúcida, por cima) sai da caixa de antes e
 * vai até a nova — o lugar e o tamanho — com a mola firme; os que chegam escondem o próprio fundo durante a viagem
 * (`data-destaque-chegando`). No fim, o fundo que viajou sai e cada um volta a pintar o seu: o HTML parado é o de antes.
 * Devolve a função que para (e limpa).
 */
export declare function viajarDestaque(dentro: HTMLElement, de: Caixa, para: Caixa, chegando: readonly Element[], tipo: string, raio?: string): () => void;
/**
 * O ESCOLHIDO QUE VIAJA (a `TreeView`). Quando a escolha muda depois de a pessoa mexer, o fundo do escolhido sai da linha
 * de antes e desliza até a nova. Se a de antes não está à vista (a pasta fechou), a nova só aparece, como sempre.
 */
export declare function useEscolhidoQueViaja(ref: React.RefObject<HTMLElement | null>, chave: string | undefined, achar: (raiz: HTMLElement, chave: string) => HTMLElement | null): void;
/**
 * A SELEÇÃO QUE SALTA (a `DataGrid`). Quando a escolha muda depois de a pessoa mexer, cada faixa de linhas escolhidas
 * nova parte da faixa de antes mais perto (a que cresce, a que pula para outra linha) e chega com a mola firme. A primeira
 * escolha (nada antes) e a última que sai acontecem na hora, como sempre.
 */
export declare function useSelecaoQueSalta(ref: React.RefObject<HTMLTableElement | null>, assinatura: string): void;
/**
 * A COLUNA EM DESTAQUE (a `Table`, `highlightColumn`): as células da coluna ganham `data-column-highlight` (o fundo do
 * destaque, pelo CSS). Quando a coluna muda depois de a pessoa mexer, o destaque desliza da coluna de antes até a nova.
 */
export declare function useColunaEmDestaque(ref: React.RefObject<HTMLElement | null>, coluna: number | undefined): void;
/**
 * OS NÚMEROS QUE ROLAM NA CÉLULA (a `Table`, `<td data-roll>`; os preços da tabela de planos). Quando o texto de um número
 * dentro de uma célula marcada muda (o mensal vira anual), os algarismos dele rolam do valor de antes até o novo — o mesmo
 * número que rola do `KPI`. Durante o giro, uma camada com o fundo da célula cobre só o número, e no fim sai: o HTML parado
 * é o de antes. O leitor de tela lê a célula, que já tem o valor novo. Devolve as camadas (portais), para a tabela desenhar.
 */
export declare function useNumerosQueRolam(ref: React.RefObject<HTMLElement | null>): React.ReactNode;
/**
 * OS VISTOS QUE ENTRAM (a `Table` de comparação). Na primeira vez que a tabela fica à vista, cada visto (o ícone `check`)
 * das células se desenha da esquerda para a direita (um recorte que abre, no tempo de quem abre) e cresce de 0,6 com a
 * mola firme, em cascata de cima para baixo. Só uma vez; depois, os vistos ficam parados.
 */
export declare function useVistosQueEntram(ref: React.RefObject<HTMLElement | null>): void;
export declare function LinhaQueAnda({ x1, y1, x2, y2, ...resto }: React.SVGProps<SVGLineElement>): React.JSX.Element | null;
type FitaDoMotor = {
    sourceX: number;
    targetX: number;
    sourceY: number;
    targetY: number;
    sourceControlX: number;
    targetControlX: number;
    linkWidth: number;
    index?: number;
};
/**
 * A FITA DO FLUXO (o `Sankey`): a curva que o motor calcula, na cor da rampa (`.chart-flow-link`). Ao aparecer, ela engrossa
 * de zero (cresce do centro da fita); quando os dados mudam, a forma e a espessura andam com a mola suave (pelo CSS).
 */
export declare function FitaQueCresce({ sourceX, targetX, sourceY, targetY, sourceControlX, targetControlX, linkWidth }: FitaDoMotor): React.JSX.Element;
type NoDoMotor = {
    x: number;
    y: number;
    width: number;
    height: number;
    index?: number;
};
/**
 * O NÓ DO FLUXO (o `Sankey`): o retângulo que o motor calcula, na cor da rampa (`.chart-flow-node`). Ao aparecer, cresce do
 * centro dele; quando os dados mudam, o lugar e o tamanho andam com a mola suave (pelo CSS).
 */
export declare function NoQueCresce({ x, y, width, height }: NoDoMotor): React.JSX.Element | null;
/**
 * AS PARTÍCULAS DO FLUXO (`Chart particles`, o `Sankey`). Pontos que correm ao longo de cada fita, da origem ao destino,
 * sempre na mesma velocidade — `--space-10` a cada `--duration-slow` —, um a cada `--space-20` de fita, num `<canvas>` por
 * cima do desenho (é o desenho a cada quadro, o QUADRO da ADR-0096). Param quando o gráfico sai da tela ou a aba fica
 * escondida; com menos movimento, e no alto contraste, não existem.
 */
export declare function ParticulasDoFluxo(): React.JSX.Element;
/** O texto com cada algarismo trocado por zero ("R$ 12.400" → "R$ 00.000"): a mesma largura, os mesmos separadores. */
export declare const comZeros: (texto: string) => string;
/**
 * O NÚMERO QUE CONTA DO ZERO (`KPI countUp`, a faixa de números). Antes de aparecer, o número mostra os algarismos em zero
 * (o leitor de tela ouve o valor); na primeira vez que o `KPI` fica à vista, ele sobe `--space-2` aparecendo e os
 * algarismos rolam até o valor (o número que rola, o mesmo da troca). Vários `KPI` lado a lado começam um depois do outro,
 * pela ordem (um `--duration-fast` entre eles). Com menos movimento, ou sem a folha, o valor de sempre, parado.
 */
export declare function ContagemQueComeca({ valor, render }: {
    valor: string;
    render: (texto: string) => React.ReactElement;
}): React.JSX.Element;
/**
 * A TRILHA QUE SE DESENHA (a `Timeline`). Na primeira vez que cada item fica à vista, o ponto (ou a moldura do ícone) entra
 * crescendo de 0,4 com a mola firme, e o trilho até o próximo item se desenha de cima para baixo, com a mola suave. Antes de
 * aparecer, o item espera no começo do movimento (parado). Com menos movimento, ou sem a folha, tudo no lugar.
 */
export declare function useTrilhaQueSeDesenha(ref: React.RefObject<HTMLOListElement | null>): void;
/**
 * A JANELA QUE NASCE DO CARTÃO (`Dialog origin`, a olhada rápida). Ao abrir, a superfície da janela sai da caixa do
 * elemento de origem (o cartão) e cresce até o lugar dela, com a mola suave; o conteúdo aparece depois, quando ela já está
 * quase no lugar. Ao fechar, volta para dentro do cartão, mais rápido (a mola firme), com o conteúdo sumindo primeiro.
 * Devolve o `ref` da janela. Sem origem, com menos movimento, ou sem a folha, a janela abre e fecha como sempre.
 */
export declare function useJanelaQueNasce(origem: React.RefObject<HTMLElement | null> | undefined, aberto: boolean): (el: HTMLElement | null) => void;
export {};
