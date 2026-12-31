# ChartLegend

Which color is which series, as a plain list under the chart.

## Usage

This component needs one more package:

```bash
pnpm add "recharts@^3.10.1"
```

```tsx
import {Chart, ChartLegend} from "@aurea-uds/react/chart";
```

```tsx
import {Chart, ChartLegend} from "@aurea-uds/react/chart";
import {Bar, BarChart, XAxis} from "recharts";

export function Example() {
  const data = [
    {month: "Jan", runs: 128, errors: 9}, {month: "Feb", runs: 194, errors: 14},
    {month: "Mar", runs: 173, errors: 6}, {month: "Apr", runs: 241, errors: 11},
    {month: "May", runs: 287, errors: 8}, {month: "Jun", runs: 264, errors: 17},
  ];

  return (
    <Chart label="Runs and errors">
      <BarChart data={data}>
        <XAxis dataKey="month" tickLine={false} axisLine={false} />
        <Bar dataKey="runs" name="Runs" fill="var(--chart-2)" />
        <Bar dataKey="errors" name="Errors" fill="var(--chart-4)" />
        <ChartLegend />
      </BarChart>
    </Chart>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `payload` | `Array<{value, color}>` | the series, in the engine's order | The entries to list. Without it, the legend lists the series of the chart in the order they are declared. Pass it to choose the entries or their order yourself. |
| `verticalAlign` | `"top" \| "bottom"` | "bottom" | Which side of the drawing the list sits on. |
| `…Legend` | `LegendProps` | none | Everything else goes to the engine's Legend. `content` is the exception: it is what this component IS. |
