# Device control

One device inside its fleet: what it is, what it is reading right now — with the time and the quality of each reading — what a command would reach and what it would do, the calibration with its default and a way back, and who touched it last. Live readings can be paused, and a firmware update asks before it drops the equipment.

## Usage

```tsx
import {Alert, Avatar, Button, Card, Code, DataList, Heading, HealthMatrix, Icon, Separator, Slider, Status, Text, Toolbar, ToolbarButton} from "@aurea-uds/react";
```

```tsx
import {Alert, Avatar, Button, Card, Code, DataList, Heading, HealthMatrix, Icon, Separator, Slider, Status, Text, Toolbar, ToolbarButton} from "@aurea-uds/react";

// Commands say their scope and effect before any button, and an unsafe one asks for
// approval. Each reading carries its time and quality.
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

export function DeviceControl() {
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
                  <Avatar size="lg" tone="brand" emphasis="soft" fallback={<Icon name="gauge" />} />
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
                    <Text type="body-xs" tone="muted">Line 2</Text>
                    <Code>dev_7c21</Code>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      gap: "var(--space-3)",
                    }}
                  >
                    <Heading level={3}>Pump A3</Heading>
                    <Status variant="danger">Alert</Status>
                  </div>
                </div>
              </div>
            </header>
            <Separator spacing="none" />
            <div className="screen-body">
              <div className="screen-main">
                <div
                  style={{
                    padding: "var(--space-1)",
                    overflow: "auto",
                    borderRadius: "calc(var(--radius-card) + var(--space-1))",
                    background: "var(--surface-2)",
                  }}
                >
                  <HealthMatrix
                    label="Fleet"
                    entries={[
                      {id: "a3", name: "Pump A3 · selected", state: "down"},
                      {id: "b1", name: "Pump B1", state: "operational"},
                      {id: "c4", name: "Valve C4", state: "maintenance"},
                    ]}
                  />
                </div>
                <div role="group" aria-label="Alerts">
                  <div style={{display: "grid", gap: "var(--space-2)"}}>
                    <Alert variant="danger" title="Head temperature above the safe limit">
                      Raised 09:41 · threshold 70 °C · reading 71.8 °C.
                    </Alert>
                    <div style={{justifySelf: "start", maxInlineSize: "100%"}}>
                      <Toolbar label="Alert actions">
                        <ToolbarButton variant="outline">Acknowledge</ToolbarButton>
                      </Toolbar>
                    </div>
                  </div>
                </div>
                <div role="group" aria-label="Telemetry">
                  <Card variant="outline">
                    <div style={{display: "grid", gap: "var(--space-3)", minInlineSize: 0}}>
                      <Text type="body-xs" tone="muted" weight="semibold">Live readings</Text>
                      <DataList
                        items={[
                          {term: "Flow", value: "18.4 L/min · 09:41:22 · Good"},
                          {term: "Head temperature", value: "71.8 °C · 09:41:22 · Uncertain"},
                        ]}
                      />
                      <div>
                        <Button variant="outline" size="sm">Pause live</Button>
                      </div>
                    </div>
                  </Card>
                </div>
                <div role="group" aria-label="Commands">
                  <Card variant="outline">
                    <div style={{display: "grid", gap: "var(--space-3)", minInlineSize: 0}}>
                      <Text type="body-xs" tone="muted" weight="semibold">Commands</Text>
                      <Text type="body-sm">Scope: Pump A3 only · 1 of 3 devices</Text>
                      <Text type="body-sm">Effect: Firmware 2.5.0 · the pump stops for ~40 s, then resumes.</Text>
                    </div>
                  </Card>
                </div>
                <div role="group" aria-label="Calibration">
                  <Card variant="outline">
                    <div style={{display: "grid", gap: "var(--space-3)", minInlineSize: 0}}>
                      <Text type="body-xs" tone="muted" weight="semibold">Calibration</Text>
                      <Slider
                        label="Head temperature offset (°C)"
                        min={-2}
                        max={2}
                        step={0.1}
                        defaultValue={0.4}
                        format={{signDisplay: "exceptZero", minimumFractionDigits: 1}}
                        thumbLabels={["Head temperature offset in degrees Celsius"]}
                      />
                      <Text type="body-sm" tone="muted">Now +0.4 °C · default 0.0 °C</Text>
                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          alignItems: "center",
                          gap: "var(--space-2)",
                        }}
                      >
                        <Button variant="ghost" size="sm">Revert to default</Button>
                      </div>
                    </div>
                  </Card>
                </div>
              </div>
              <span className="screen-divider" role="presentation" />
              <div className="screen-side">
                <div role="group" aria-label="Device">
                  <div style={{display: "grid", gap: "var(--space-2)"}}>
                    <Text type="body-xs" tone="muted" weight="semibold">Device</Text>
                    <DataList
                      items={[
                        {term: "Model", value: "Flow 200 · dev_7c21"},
                        {term: "Firmware", value: "2.4.1 · 2.5.0 available"},
                      ]}
                    />
                  </div>
                </div>
                <Separator spacing="none" />
                <div role="group" aria-label="Audit">
                  <div style={{display: "grid", gap: "var(--space-2)"}}>
                    <Text type="body-xs" tone="muted" weight="semibold">Audit</Text>
                    <Text type="body-sm" tone="muted">
                      09:38 Curator acknowledged an alert · 08:12 Analyst set +0.4 °C
                    </Text>
                  </div>
                </div>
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
              <Text type="body-sm" tone="muted">An update drops the pump, so it asks first.</Text>
            </footer>
          </div>
        </Card>
      </div>
    </>
  );
}
```
