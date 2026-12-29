import React, { type ReactNode } from "react";
import { type NomeDaMola } from "./molas.js";
/**
 * A CURVA DE UMA MOLA COMO FUNÇÃO (o motor de gráficos não lê a folha). Lê a mesma `linear()` do token (`MOLAS`, gerado do
 * DTCG) com a regra do CSS: o primeiro ponto sem posição fica em 0%, o último em 100%, e os do meio sem posição se repartem
 * por igual entre os vizinhos que têm. Entre dois pontos, a reta — o mesmo desenho que o navegador faz.
 */
export declare function curvaDaMola(nome: NomeDaMola): (t: number) => number;
/**
 * AS LINHAS QUE DESLIZAM (a `Table`, a `DataGrid`). Quando a ordem muda (o app ordenou, a grade ordenou, o "só as
 * diferenças" escondeu as iguais), cada linha que continua parte de onde estava e desliza até o lugar novo, com a mola
 * firme; a que volta a aparecer esmaece. É a conta "primeiro, último, inverte, toca": o lugar de cada linha (`offsetTop`,
 * que não sente a animação) é guardado no fim de cada desenho e comparado com o do desenho seguinte.
 * Só depois de a pessoa mexer, só com até 200 linhas, e só quando alguma linha continua (trocar de página não desliza).
 * `quadro`: o que muda a LARGURA da peça (o painel de detalhe da `DataGrid`). No desenho em que ele muda, as linhas só
 * mudam de altura, e nada desliza.
 */
export declare function useLinhasQueDeslizam(ref: React.RefObject<HTMLElement | null>, seletor: string, quadro?: unknown): void;
/**
 * A PASTA QUE ABRE (a `TreeView`). Quando um nó abre depois de a pessoa mexer, o grupo dos filhos abre a altura com a mola
 * suave e os filhos chegam em cascata curta, do primeiro ao sexto (o mesmo passo da cascata do menu). Fechar é na hora.
 */
export declare function abrirPasta(grupo: HTMLElement | null): (() => void) | undefined;
/** O mesmo, como `ref` do grupo: a função é uma só (fora do componente), e o React a chama só quando o grupo NASCE. */
export declare const refDaPasta: (el: HTMLUListElement | null) => (() => void) | undefined;
/**
 * A VARIAÇÃO DO `KPI` QUE ENTRA DO LADO DO NÚMERO. Quando a variação muda, ela chega do lado para onde o número andou (de
 * baixo, se subiu; de cima, se desceu), saindo do borrão, e a largura da pílula acompanha com a mola suave. Desenha o
 * mesmo `<small>` de antes.
 */
export declare function TendenciaQueEntra({ chave, direcao, className, children }: {
    chave: string;
    direcao?: "up" | "down" | "flat";
    className?: string;
    children: ReactNode;
}): React.JSX.Element;
/**
 * A LINHA DO TEMPO QUE RECEBE O NOVO. Quando chegam itens no topo (a novidade), eles sobem do borrão e os de baixo descem,
 * com a mola suave, até o lugar novo; quando chegam no fim, só eles sobem. Os itens são comparados pelo texto (a chave do
 * item é a posição, e a posição de todos muda quando um chega no topo). Desenha a mesma `<ol>` de antes.
 */
export declare function TrilhaQueRecebe({ className, estilo, children }: {
    className?: string;
    estilo?: string;
    children: ReactNode;
}): React.JSX.Element;
