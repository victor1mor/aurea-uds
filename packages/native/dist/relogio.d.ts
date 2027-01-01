import * as React from "react";
import { type LinguaDoCalendario } from "./calendario.js";
export interface RelogioDoNavegadorProps {
    valor?: Date;
    lingua?: LinguaDoCalendario;
    aoEscolher: (d: Date, fechar: boolean) => void;
    testID?: string;
}
export declare function RelogioDoNavegador({ valor, lingua, aoEscolher, testID }: RelogioDoNavegadorProps): React.JSX.Element;
