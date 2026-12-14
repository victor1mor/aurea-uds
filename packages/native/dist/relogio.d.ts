import * as React from "react";
export interface RelogioDoNavegadorProps {
    valor?: Date;
    /** A hora nova (o dia do `valor`, ou o de hoje). `fechar` diz se a escolha termina a conversa (o minuto). */
    aoEscolher: (d: Date, fechar: boolean) => void;
    testID?: string;
}
/** O seletor de hora da Aurea, só no navegador. Interno: quem o usa é o `DatePicker` (`sistema.tsx`). */
export declare function RelogioDoNavegador({ valor, aoEscolher, testID }: RelogioDoNavegadorProps): React.JSX.Element;
