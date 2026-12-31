import * as React from "react";
import { type StyleProp, type ViewStyle } from "react-native";
export interface AnelQueGiraProps {
    lado: number;
    cor: string;
    acessibilidade: object;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
export declare function AnelQueGira({ lado, cor, acessibilidade, style, testID }: AnelQueGiraProps): React.JSX.Element;
