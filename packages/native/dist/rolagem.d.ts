import * as React from "react";
import { type StyleProp, type ViewStyle } from "react-native";
export interface FilaRolanteProps {
    children: React.ReactNode;
    style?: StyleProp<ViewStyle>;
    marca?: object;
    testID?: string;
    justify?: AureaFilaJustify;
    fill?: boolean;
}
export type AureaRowJustify = "start" | "center" | "end";
/** @deprecated Old name of `AureaRowJustify`. It still works. */
export type AureaFilaJustify = AureaRowJustify;
export declare function FilaRolante({ children, style, testID, justify, fill, marca }: FilaRolanteProps): React.JSX.Element;
