# Visual builder

A canvas with an ordered outline that says the same thing, so building never requires a mouse: add from the palette, move in the outline, connect in the inspector. Credentials appear as references and never as values. Undo and redo sit beside whatever the state machine actually allows right now.

## Usage

```tsx
import {Avatar, Button, Card, DataList, Field, Heading, Icon, IconButton, Select, Separator, Status, Text, Toolbar, ToolbarButton} from "@aurea-uds/react";
import {DependencyGraph} from "@aurea-uds/react/graph";
```

```tsx
import {Avatar, Button, Card, DataList, Field, Heading, Icon, IconButton, Select, Separator, Status, Text, Toolbar, ToolbarButton} from "@aurea-uds/react";
import {DependencyGraph} from "@aurea-uds/react/graph";

// Everything works without a mouse: add from the palette, move in the outline, connect in
// the inspector. Credentials appear as references, never as values.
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

export function VisualBuilder() {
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
                  <Avatar size="lg" tone="brand" emphasis="soft" fallback={<Icon name="flow-arrow" />} />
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
                    <Text type="body-xs" tone="muted">Flows</Text>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      gap: "var(--space-3)",
                    }}
                  >
                    <Heading level={3}>Order receipt</Heading>
                    <Status variant="neutral">Saved</Status>
                  </div>
                </div>
              </div>
            </header>
            <Separator spacing="none" />
            <div className="screen-body">
              <div className="screen-main">
                <div role="group" aria-label="Palette">
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      gap: "var(--space-2)",
                    }}
                  >
                    <Button variant="outline" size="sm" leadingIcon="plus">Input</Button>
                    <Button variant="outline" size="sm" leadingIcon="plus">Task</Button>
                    <Button variant="outline" size="sm" leadingIcon="plus">Branch</Button>
                    <Button variant="outline" size="sm" leadingIcon="plus">Output</Button>
                  </div>
                </div>
                <DependencyGraph
                  label="Canvas"
                  height="9rem"
                  selectedId="map"
                  onSelect={() => {}}
                  nodes={[
                    {
                      id: "in",
                      label: "Webhook",
                      kind: "input",
                      detail: "POST /hooks/order",
                    },
                    {id: "map", label: "Map fields", kind: "task", detail: "12 fields"},
                    {
                      id: "out",
                      label: "Send e-mail",
                      kind: "output",
                      detail: "template: receipt",
                    },
                  ]}
                  edges={[{from: "in", to: "map"}, {from: "map", to: "out"}]}
                />
                <div role="group" aria-label="Outline">
                  <Card variant="outline">
                    <div style={{display: "grid", gap: "var(--space-3)", minInlineSize: 0}}>
                      <Text type="body-xs" tone="muted" weight="semibold">Outline</Text>
                      <ol
                        style={{
                          margin: 0,
                          padding: 0,
                          listStyle: "none",
                          display: "grid",
                          gap: "var(--space-2)",
                        }}
                      >
                        <li
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            alignItems: "center",
                            gap: "var(--space-2)",
                            justifyContent: "space-between",
                          }}
                        >
                          <span>Webhook</span>
                          <div
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              alignItems: "center",
                              gap: "var(--space-1)",
                            }}
                          >
                            <IconButton icon="arrow-down" label="Move Webhook down" variant="ghost" size="sm" />
                          </div>
                        </li>
                        <li
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            alignItems: "center",
                            gap: "var(--space-2)",
                            justifyContent: "space-between",
                          }}
                        >
                          <span style={{fontWeight: "var(--weight-medium)"}}>Map fields</span>
                          <div
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              alignItems: "center",
                              gap: "var(--space-1)",
                            }}
                          >
                            <IconButton icon="arrow-up" label="Move Map fields up" variant="ghost" size="sm" />
                            <IconButton icon="arrow-down" label="Move Map fields down" variant="ghost" size="sm" />
                          </div>
                        </li>
                        <li
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            alignItems: "center",
                            gap: "var(--space-2)",
                            justifyContent: "space-between",
                          }}
                        >
                          <span>Send e-mail</span>
                          <div
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              alignItems: "center",
                              gap: "var(--space-1)",
                            }}
                          >
                            <IconButton icon="arrow-up" label="Move Send e-mail up" variant="ghost" size="sm" />
                          </div>
                        </li>
                      </ol>
                    </div>
                  </Card>
                </div>
              </div>
              <span className="screen-divider" role="presentation" />
              <div className="screen-side">
                <div role="group" aria-label="Inspector">
                  <div style={{display: "grid", gap: "var(--space-3)"}}>
                    <div style={{display: "grid", gap: "var(--space-2)"}}>
                      <Text type="body-xs" tone="muted" weight="semibold">Inspector</Text>
                      <DataList
                        items={[
                          {term: "Node", value: "Map fields · task"},
                          {term: "Detail", value: "12 fields"},
                        ]}
                      />
                    </div>
                    <Field label="Connect to">
                      <Select defaultValue="out" aria-label="Connect Map fields to">
                        <option value="in">Webhook</option>
                        <option value="out">Send e-mail</option>
                      </Select>
                    </Field>
                  </div>
                </div>
                <Separator spacing="none" />
                <div role="group" aria-label="Variables">
                  <div style={{display: "grid", gap: "var(--space-2)"}}>
                    <Text type="body-xs" tone="muted" weight="semibold">Variables</Text>
                    <DataList
                      items={[
                        {term: "ORDER_WEBHOOK", value: "text · /hooks/order"},
                        {term: "SMTP_PASSWORD", value: "secret ref · vault/smtp#current"},
                      ]}
                    />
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
              <Text type="body-sm" tone="muted">
                <span role="group" aria-label="Run history">
                  Last run · 09:41 completed · 12 items · before that 09:12 failed
                </span>
              </Text>
              <div style={{display: "flex", flexWrap: "wrap", gap: "var(--space-2)"}}>
                <div role="group" aria-label="Actions">
                  <Toolbar label="Builder actions">
                    <ToolbarButton variant="ghost">Undo</ToolbarButton>
                    <ToolbarButton variant="ghost">Redo</ToolbarButton>
                    <ToolbarButton variant="outline">Run</ToolbarButton>
                  </Toolbar>
                </div>
              </div>
            </footer>
          </div>
        </Card>
      </div>
    </>
  );
}
```
