import React, { type HTMLAttributes, type RefAttributes, type ReactNode } from "react";
export interface TableProps extends HTMLAttributes<HTMLTableElement>, RefAttributes<HTMLTableElement> {
    /** Um `<caption>` de verdade; se for texto, vira também o nome da região que rola. */
    caption?: ReactNode;
    /** GAR-13: o cabeçalho fica preso no topo da caixa da tabela, que ganha teto (`--table-max-h`, 60vh) e rola por dentro. */
    stickyHeader?: boolean;
    /** GAR-12: a primeira coluna fica parada ao rolar de lado. */
    stickyFirstColumn?: boolean;
    /** GAR-12: a tabela cabe na largura da caixa, sem o mínimo de 720 — a comparação de dois itens no celular. */
    fit?: boolean;
    /** `rows` (o site B, 0.54.0 — a lista de membros da página inicial, aprovada pela bancada em 01/11/2026, o D-7.6): sem a
     *  caixa, cada linha é uma CÁPSULA de 54, 4 entre elas; com o mouse, o `--fill-1`; a linha com `data-selected`, o amarelo
     *  a 14%. O cabeçalho em mono maiúsculo, apagado. Cabe na largura (sem o mínimo de 720). */
    variant?: "default" | "rows";
    /** GAR-12: esconde as linhas marcadas como iguais (`<tr data-same>`) — o "Só diferenças". */
    differencesOnly?: boolean;
    /** As linhas ímpares do corpo com fundo (o site B, 02/11/2026, a "B" na imagem): a 1ª, a 3ª… — o olho segue a linha
     *  numa tabela larga. Nos dois arranjos (`default` e `rows`). */
    striped?: boolean;
    /** MNT-38: uma linha clara entre as fileiras do corpo, menos depois da última (a forma "A", aprovada em 05/11/2026). Uma
     *  exceção nomeada ao sem linha (ADR-0072): só aparece quando o app escolhe. Sem efeito no arranjo `rows` e na Ember. */
    dividers?: boolean;
    /** A coluna em destaque (o lote 151; a tabela de planos): as células da coluna, contada de 0 e da esquerda (na escrita da
     *  esquerda para a direita), ganham o fundo do destaque — o amarelo a 10% sobre o fundo da célula. Quando ela muda, o
     *  destaque desliza da coluna de antes até a nova, com a mola firme. É só a cor: diga também em texto qual é a escolhida
     *  (um `Badge` no cabeçalho), porque a cor sozinha não chega a quem não vê (WCAG 1.4.1). A faixa de grupo fica de fora. */
    highlightColumn?: number;
}
export declare function Table({ caption, stickyHeader, stickyFirstColumn, fit, differencesOnly, striped, dividers, highlightColumn, variant, children, className, ...props }: TableProps): React.JSX.Element;
export interface SortableItem {
    id: string;
    label: ReactNode;
}
export interface SortableListProps extends Omit<HTMLAttributes<HTMLUListElement>, "onReorder">, RefAttributes<HTMLUListElement> {
    items: SortableItem[];
    onReorder: (from: number, to: number) => void;
    label?: string;
}
export declare function SortableList({ items, onReorder, label, className, ...props }: SortableListProps): React.JSX.Element;
