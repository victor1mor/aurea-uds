import * as React from "react";
export type LinguaDoCalendario = string | {
    code?: string;
    options?: {
        weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
    };
};
export declare const codigoDaLingua: (l: LinguaDoCalendario | undefined) => string | undefined;
export interface CalendarioDoNavegadorProps {
    valor?: Date;
    intervalo?: {
        from: Date | undefined;
        to?: Date;
    };
    eIntervalo?: boolean;
    lingua?: LinguaDoCalendario;
    minimo?: Date;
    maximo?: Date;
    aoEscolher: (dia: Date) => void;
    testID?: string;
}
export declare function CalendarioDoNavegador({ valor, intervalo, eIntervalo, lingua, minimo, maximo, aoEscolher, testID }: CalendarioDoNavegadorProps): React.JSX.Element;
