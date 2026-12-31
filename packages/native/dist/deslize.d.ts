import * as React from "react";
import { type LayoutChangeEvent, type StyleProp, type ViewStyle } from "react-native";
export type CaixaDoItem = {
    x: number;
    y: number;
    width: number;
    height: number;
};
export declare function useFilaQueDesliza(ativo: string | undefined, recuoVertical?: number): {
    medir: (chave: string) => (e: LayoutChangeEvent) => void;
    alvo: CaixaDoItem | null;
    pronto: boolean;
    aoFicarPronto: React.Dispatch<React.SetStateAction<boolean>>;
};
export declare function IndicadorQueDesliza({ alvo, aoFicarPronto, style, children }: {
    alvo: CaixaDoItem | null;
    aoFicarPronto: (pronto: boolean) => void;
    style?: StyleProp<ViewStyle>;
    children?: React.ReactNode;
}): React.JSX.Element;
