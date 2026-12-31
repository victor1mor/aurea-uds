import * as React from "react";
export interface RelogioDoNavegadorProps {
    valor?: Date;
    aoEscolher: (d: Date, fechar: boolean) => void;
    testID?: string;
}
export declare function RelogioDoNavegador({ valor, aoEscolher, testID }: RelogioDoNavegadorProps): React.JSX.Element;
