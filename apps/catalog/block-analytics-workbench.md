# Analytics workbench

The period, the filters, the segments and the export scope on one line; the number, the curve and the same curve as a table below it. The table is not a fallback and not a tab: a chart without its numbers excludes whoever cannot read the chart.

## Usage

```tsx
import {Avatar, Button, Card, Heading, Icon, IconButton, KPI, SegmentedControl, Select, Separator, Status, Text} from "@aurea-uds/react";
import {Chart} from "@aurea-uds/react/chart";
import {DataGrid} from "@aurea-uds/react/data-grid";
```

```tsx
import {Avatar, Button, Card, Heading, Icon, IconButton, KPI, SegmentedControl, Select, Separator, Status, Text} from "@aurea-uds/react";
import {Chart} from "@aurea-uds/react/chart";
import {DataGrid} from "@aurea-uds/react/data-grid";
import {Area, AreaChart, CartesianGrid, XAxis} from "recharts";

// The table is the same data as the chart, beside it and not behind a tab, and
// the export button says its scope and freshness before anyone clicks it.
const screenCss = `
.screen { container: screen / inline-size; }
.screen-body { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); align-items: start; }
.screen-body:has(> .screen-side) { grid-template-columns: minmax(0, 1fr) var(--border-width) minmax(0, calc(var(--space-24) * 2 + var(--space-12))); }
.screen-main, .screen-side { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); min-inline-size: 0; }
.screen-divider { align-self: stretch; background: var(--border); }
@container screen (width <= 46rem) {
  .screen-body:has(> .screen-side) { grid-template-columns: minmax(0, 1fr); }
  .screen-divider { block-size: var(--border-width); }
}
`;

export function AnalyticsWorkbench() {
  return (
    <>
      <style>{screenCss}</style>
      <div className="screen" style={{inlineSize: "100%", minInlineSize: 0}}>
        <Card>
          <div style={{display: "grid", gap: "var(--space-5)", minInlineSize: 0}}>
            <header
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "flex-start",
                justifyContent: "space-between",
                gap: "var(--space-4)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "var(--space-3)",
                  minInlineSize: 0,
                  flex: "1 1 calc(var(--space-24) * 3)",
                }}
              >
                <span style={{flex: "none", display: "inline-flex"}}>
                  <Avatar size="lg" tone="brand" emphasis="soft" fallback={<Icon name="chart-line" />} />
                </span>
                <div style={{display: "grid", gap: "var(--space-1)", minInlineSize: 0}}>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      gap: "var(--space-2)",
                    }}
                  >
                    <Text type="body-xs" tone="muted">Analytics</Text>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      gap: "var(--space-3)",
                    }}
                  >
                    <Heading level={3}>Agent runs</Heading>
                  </div>
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: "var(--space-2)",
                }}
              >
                <div role="group" aria-label="Export">
                  <Button variant="outline" size="sm">Export 30d · 09:41</Button>
                </div>
              </div>
            </header>
            <Separator spacing="none" />
            <div className="screen-body">
              <div className="screen-main">
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: "var(--space-2)",
                  }}
                >
                  <div role="group" aria-label="Time range">
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        alignItems: "center",
                        gap: "var(--space-2)",
                      }}
                    >
                      <SegmentedControl
                        label="Time range"
                        value="30d"
                        onChange={() => {}}
                        items={[
                          {value: "7d", label: "7d"},
                          {value: "30d", label: "30d"},
                          {value: "90d", label: "90d"},
                        ]}
                      />
                      <Status variant="success">Up to date</Status>
                      <IconButton icon="arrow-clockwise" label="Refresh" variant="outline" size="sm" />
                    </div>
                  </div>
                  <div role="group" aria-label="Filters">
                    <div>
                      <Select defaultValue="all" aria-label="Space">
                        <option value="all">All spaces</option>
                        <option value="brand">Brand</option>
                      </Select>
                    </div>
                  </div>
                  <div role="group" aria-label="Segments">
                    <div>
                      <Select defaultValue="all" aria-label="Segment">
                        <option value="all">All agents</option>
                        <option value="new">First run</option>
                      </Select>
                    </div>
                  </div>
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(9rem,1fr) 3fr",
                    gap: "var(--space-3)",
                    alignItems: "stretch",
                  }}
                >
                  <div role="group" aria-label="Indicators">
                    <Card variant="inset">
                      <KPI variant="plain" label="Runs" value="849" trend="+12%" />
                    </Card>
                  </div>
                  <Chart label="Runs per day">
                    <AreaChart
                      data={[
                        {day: "Mon", runs: 128},
                        {day: "Tue", runs: 142},
                        {day: "Wed", runs: 119},
                        {day: "Thu", runs: 167},
                        {day: "Fri", runs: 158},
                        {day: "Sat", runs: 74},
                        {day: "Sun", runs: 61},
                      ]}
                    >
                      <CartesianGrid vertical={false} />
                      <XAxis dataKey="day" tickLine={false} axisLine={false} />
                      <Area
                        dataKey="runs"
                        name="Runs"
                        stroke="var(--chart-2)"
                        fill="var(--chart-2)"
                        fillOpacity={0.15}
                      />
                    </AreaChart>
                  </Chart>
                </div>
                <DataGrid
                  label="Runs per day, as numbers"
                  fit
                  data={[
                    {day: "Mon", runs: "128"},
                    {day: "Tue", runs: "142"},
                    {day: "Wed", runs: "119"},
                    {day: "Thu", runs: "167"},
                    {day: "Fri", runs: "158"},
                    {day: "Sat", runs: "74"},
                    {day: "Sun", runs: "61"},
                  ]}
                  columns={[
                    {accessorKey: "day", header: "Day"},
                    {accessorKey: "runs", header: "Runs"},
                  ]}
                />
              </div>
            </div>
            <Separator spacing="none" />
            <footer
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "var(--space-3)",
              }}
            >
              <Text type="body-sm" tone="muted">
                <span role="group" aria-label="Annotations">
                  2 annotations · Thu 09:20 model swap · Sat 00:00 weekend
                </span>
              </Text>
            </footer>
          </div>
        </Card>
      </div>
    </>
  );
}
```
