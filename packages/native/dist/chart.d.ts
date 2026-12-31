import * as React from "react";
import { type StyleProp, type ViewStyle } from "react-native";
export type AureaChartMark = "line" | "area" | "bar";
export interface AureaSeries {
    name: string;
    data: readonly (number | null)[];
    color?: string;
    mark?: AureaChartMark;
}
export interface ChartProps {
    labels: readonly string[];
    series: readonly AureaSeries[];
    /** Accessible name of the whole drawing. Say what it plots, not that it is a chart. */
    label?: string;
    mark?: AureaChartMark;
    height?: number;
    yTicks?: number;
    formatValue?: (v: number) => string;
    showLegend?: boolean;
    showValues?: boolean;
    onSelect?: (indice: number) => void;
    selectedIndex?: number;
    /** A dot on the last value of each line or area, ringed in the surface color. When the chart is born it appears as the line lands; when the data change it moves with the line. React Native only. */
    endDot?: boolean;
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
/** Sized, named surface that hosts a Recharts chart wearing Aurea tokens. */
export declare function Chart({ labels, series, label, mark, height, yTicks, formatValue, showLegend, showValues, onSelect, selectedIndex, endDot, style, testID, }: ChartProps): React.JSX.Element;
export interface ChartLegendProps {
    series: readonly AureaSeries[];
    colors?: readonly string[];
    style?: StyleProp<ViewStyle>;
    testID?: string;
}
/** Which color is which series, as a plain list under the chart. */
export declare function ChartLegend({ series, colors, style, testID }: ChartLegendProps): React.JSX.Element;
