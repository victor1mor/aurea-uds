import * as React from "react";
import { type ViewProps } from "react-native";
export type AureaScreenEdge = "top" | "right" | "bottom" | "left";
export type AureaScreenBackground = "background" | "surface1" | "surface2";
export interface ScreenProps extends ViewProps {
    /** Which edges keep clear of the notch and the gesture bar. */
    edges?: readonly AureaScreenEdge[];
    /** Adds the page padding. With scroll, it goes inside the scrolling area, so the scrollbar stays at the edge. */
    padded?: boolean;
    /** Makes the content scroll. */
    scroll?: boolean;
    /** The color behind the screen: the page, or one of the two surface steps. */
    background?: AureaScreenBackground;
    /** Turns on the pull to refresh and is called when the person pulls. */
    onRefresh?: () => void;
    /** Shows the refresh spinner while the new data loads. */
    refreshing?: boolean;
    /** What stays at the bottom, out of the scroll: an action bar. */
    footer?: React.ReactNode;
    /** The content of the screen. */
    children?: React.ReactNode;
}
/** The frame of a phone screen: the safe area, the page padding, the background and, when asked, the scroll and the pull to refresh. Native only. */
export declare function Screen(props: ScreenProps): React.JSX.Element;
export declare function useRecuoDoSistema(): number;
export declare function RecuoDaFolha({ comTeclado }: {
    comTeclado?: boolean;
}): React.JSX.Element;
