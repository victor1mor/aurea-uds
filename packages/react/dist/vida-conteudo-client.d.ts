import React from "react";
/**
 * O TEXTO DO SELO QUE TROCA. O texto novo sobe do borrão (só as letras que mudaram, o `TextoQueTroca`), o número rola
 * (o `NumeroQueRola`, o mesmo do `KPI`), e a largura do selo acompanha com a mola suave. A caixa `.badge-label` não tem
 * caixa (`display:contents`): o selo se desenha igual ao de antes.
 */
export declare function SeloQueTroca({ children, rola }: {
    children: string;
    rola?: boolean;
}): React.JSX.Element;
/**
 * O SELO PRESO QUE ENTRA E SAI. Quando o selo aparece (o contador sai do zero, o ponto acende), ele cresce do canto com a
 * mola firme — passa 1,5% e assenta; quando some, encolhe e apaga no tempo curto (sai mais rápido do que entra), e só
 * então deixa a página. Montado já com o selo, nada se move.
 */
export declare function AncoraDoSelo({ children, selo }: {
    children: React.ReactNode;
    selo: React.ReactElement | null;
}): React.JSX.Element;
/**
 * A PILHA DE RETRATOS QUE ABRE E FECHA A VAGA (o `AvatarGroup`). Quem entra cresce de metade e aparece; quem fica desliza
 * do lugar de antes ao novo (os que estavam depois de quem saiu andam para fechar a vaga), os dois com a mola suave. O
 * "+N" rola. Desenha a mesma `<div role="group">` de antes.
 */
export declare function PilhaDeRetratos({ children, className, label }: {
    children: React.ReactNode;
    className?: string;
    label?: string;
}): React.JSX.Element;
