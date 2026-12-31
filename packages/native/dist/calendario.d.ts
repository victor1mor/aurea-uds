import * as React from "react";
export interface CalendarioDoNavegadorProps {
    valor?: Date;
    minimo?: Date;
    maximo?: Date;
    aoEscolher: (dia: Date) => void;
    testID?: string;
}
export declare function CalendarioDoNavegador({ valor, minimo, maximo, aoEscolher, testID }: CalendarioDoNavegadorProps): React.JSX.Element;
