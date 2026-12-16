import * as React from "react";
export interface CalendarioDoNavegadorProps {
    /** O dia escolhido. */
    valor?: Date;
    minimo?: Date;
    maximo?: Date;
    /** O dia escolhido pelo toque, pelo clique ou pelo Enter (sem a hora: quem chama junta a hora que já tinha). */
    aoEscolher: (dia: Date) => void;
    testID?: string;
}
/**
 * O calendário da Aurea, só no navegador. Interno: quem o usa é o `DatePicker` (`sistema.tsx`), dentro da janela presa
 * ao gatilho (`menu.tsx`). Não sai pelo pacote.
 */
export declare function CalendarioDoNavegador({ valor, minimo, maximo, aoEscolher, testID }: CalendarioDoNavegadorProps): React.JSX.Element;
