# Chart

Sized, named surface that hosts a Recharts chart wearing Aurea tokens.

## Usage

This component needs one more package:

```bash
pnpm add "recharts@^3.10.1"
```

```tsx
import {Chart} from "@aurea-uds/react/chart";
```

```tsx
import {Chart} from "@aurea-uds/react/chart";
import {Area, AreaChart, CartesianGrid, XAxis} from "recharts";

export function Example() {
  const data = [
    {month: "Jan", runs: 128}, {month: "Feb", runs: 194},
    {month: "Mar", runs: 173}, {month: "Apr", runs: 241},
    {month: "May", runs: 287}, {month: "Jun", runs: 264},
  ];

  return (
    <Chart label="Runs per month">
      <AreaChart data={data}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} />
        <Area dataKey="runs" name="Runs" stroke="var(--chart-2)" fill="var(--chart-2)" fillOpacity={0.15} />
      </AreaChart>
    </Chart>
  );
}
```

## Examples

### A flow with particles

A Sankey wears the Aurea ramp and grows in from the middle; when the data change, the ribbons change shape. particles adds dots that run along each ribbon at one speed — they stop off screen and do not exist with reduced motion.

```tsx
import {useState} from "react";
import {SegmentedControl, Switch} from "@aurea-uds/react";
import {Chart} from "@aurea-uds/react/chart";
import {Sankey} from "recharts";

export function Example() {
  const [week, setWeek] = useState("This week");
  const [moving, setMoving] = useState(true);

  return (
    <>
      <SegmentedControl label="Week" value={week} onValueChange={setWeek} items={weeks} />
      <Chart label={`Where visits go, ${week}`} particles={moving}>
        <Sankey data={{nodes, links: linksOf(week)}} nodePadding={24} />
      </Chart>
      <Switch label="Moving dots" checked={moving} onCheckedChange={setMoving} />
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactElement` | none | REQUIRED. One Recharts chart element (AreaChart, BarChart, LineChart…). Aurea does not wrap the chart types: the engine draws, this component holds. |
| `label` | `string` | the provider's "Chart" | Accessible name of the whole drawing. Say what it plots, not that it is a chart. |
| `particles` | `boolean` | false | Sankey only. Dots that run along each ribbon at one constant speed (--space-10 per --duration-slow), on a canvas over the drawing. They stop when the chart leaves the screen or the tab is hidden, and do not exist with reduced motion or forced colors. Without link and node of your own, the Sankey wears the Aurea ramp (the ribbons in --chart-2, the nodes in --chart-4), grows in from the middle and changes shape on the smooth spring when the data change. Web only. |
| `endDot` | `boolean` | false | A dot on the last value of each line or area, ringed in the surface color. When the chart is born it appears as the line lands; when the data change it moves with the line. React Native only. |
| `className` | `string` | none | Added to the box. The height is CSS, not a prop — a dimension comes from a class, so density still reaches it and nobody writes a raw pixel. To make the axis and legend text bigger — for low vision, for example — set `--chart-text` on the chart or any ancestor, such as `var(--text-sm)` or `var(--text-base)`; the default is `var(--text-xs)`. It is a CSS valve, like DataGrid's `--datagrid-max-h`: the rule is CSS and overrides the engine's own `tick` font size. |
