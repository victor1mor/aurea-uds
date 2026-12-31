import React, { type ReactElement } from "react";
import { Tooltip, type LegendProps } from "recharts";
export interface ChartProps {
    /** REQUIRED. One Recharts chart element (AreaChart, BarChart, LineChart…). Aurea does not wrap the chart types: the engine draws, this component holds. */
    children: ReactElement;
    /** Accessible name of the whole drawing. Say what it plots, not that it is a chart. */
    label?: string;
    /** Added to the box. The height is CSS, not a prop — a dimension comes from a class, so density still reaches it and nobody writes a raw pixel. To make the axis and legend text bigger — for low vision, for example — set `--chart-text` on the chart or any ancestor, such as `var(--text-sm)` or `var(--text-base)`; the default is `var(--text-xs)`. It is a CSS valve, like DataGrid's `--datagrid-max-h`: the rule is CSS and overrides the engine's own `tick` font size. */
    className?: string;
    /** Sankey only. Dots that run along each ribbon at one constant speed (--space-10 per --duration-slow), on a canvas over the drawing. They stop when the chart leaves the screen or the tab is hidden, and do not exist with reduced motion or forced colors. Without link and node of your own, the Sankey wears the Aurea ramp (the ribbons in --chart-2, the nodes in --chart-4), grows in from the middle and changes shape on the smooth spring when the data change. Web only. */
    particles?: boolean;
}
/** Sized, named surface that hosts a Recharts chart wearing Aurea tokens. */
export declare function Chart({ children, label, className, particles }: ChartProps): React.JSX.Element;
/** Values under the pointer, on the same tooltip surface as the rest of Aurea. */
export declare function ChartTooltip(props: React.ComponentProps<typeof Tooltip>): React.JSX.Element;
/** Which color is which series, as a plain list under the chart. */
export declare function ChartLegend(props: LegendProps): React.JSX.Element;
