import React, { type ReactElement } from "react";
import { Tooltip, type LegendProps } from "recharts";
export interface ChartProps {
    children: ReactElement;
    label?: string;
    className?: string;
    /** As partículas que correm nas fitas do fluxo (o `Sankey`), sempre na mesma velocidade (o lote 151). Param quando o
     *  gráfico sai da tela, e não existem com menos movimento nem no alto contraste. Só valem para o `Sankey`. */
    particles?: boolean;
}
export declare function Chart({ children, label, className, particles }: ChartProps): React.JSX.Element;
export declare function ChartTooltip(props: React.ComponentProps<typeof Tooltip>): React.JSX.Element;
export declare function ChartLegend(props: LegendProps): React.JSX.Element;
