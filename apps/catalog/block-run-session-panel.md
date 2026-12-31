# Run session panel

One run, end to end: what state it is in, the turns, the tool it is calling, where it resumes from, the receipt it already owns, and only the actions the run can take right now. The approval gate takes the place of the actions while a person has to decide.

## Usage

```tsx
import {Avatar, Card, Code, DataList, Heading, Icon, InvocationPanel, MessageList, Separator, Status, Text, Toolbar, ToolbarButton} from "@aurea-uds/react";
```

```tsx
import {Avatar, Card, Code, DataList, Heading, Icon, InvocationPanel, MessageList, Separator, Status, Text, Toolbar, ToolbarButton} from "@aurea-uds/react";

// One run, end to end. Which actions exist is a fact about the run, so derive the toolbar
// from your own state machine instead of listing buttons by hand.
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

export function RunSessionPanel() {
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
                  <Avatar
                    size="lg"
                    tone="brand"
                    emphasis="soft"
                    fallback={<Icon name="terminal-window" />}
                  />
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
                    <Text type="body-xs" tone="muted">Runs</Text>
                    <Code>run_8f21</Code>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      gap: "var(--space-3)",
                    }}
                  >
                    <Heading level={3}>Tokenise raw radii</Heading>
                    <div role="group" aria-label="Run">
                      <Status variant="running">Running</Status>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      gap: "var(--space-2) var(--space-4)",
                    }}
                  >
                    <span style={{display: "inline-flex", alignItems: "center", gap: "var(--space-1)"}}>
                      <Icon name="clock" size="sm" />
                      <Text type="body-sm" tone="muted">Started 09:12</Text>
                    </span>
                  </div>
                </div>
              </div>
            </header>
            <Separator spacing="none" />
            <div className="screen-body">
              <div className="screen-main">
                <Card variant="outline">
                  <div style={{display: "grid", gap: "var(--space-3)", minInlineSize: 0}}>
                    <Text type="body-xs" tone="muted" weight="semibold">Turns</Text>
                    <MessageList
                      label="Turns"
                      messages={[
                        {
                          id: "2",
                          author: "Agent",
                          time: "09:13",
                          body: "Two files, four values. Writing the first now.",
                          avatar: {fallback: "AG"},
                        },
                      ]}
                    />
                  </div>
                </Card>
                <InvocationPanel
                  title="write_file"
                  running
                  steps={[
                    {
                      id: "1",
                      label: "read_file",
                      detail: "aurea.css · 86 KB",
                      state: "done",
                    },
                    {
                      id: "2",
                      label: "write_file",
                      detail: "4 replacements",
                      state: "running",
                    },
                  ]}
                  output={null}
                />
              </div>
              <span className="screen-divider" role="presentation" />
              <div className="screen-side">
                <div role="group" aria-label="Checkpoint">
                  <div style={{display: "grid", gap: "var(--space-2)"}}>
                    <Text type="body-xs" tone="muted" weight="semibold">Checkpoint</Text>
                    <DataList items={[{term: "Resume from", value: "turn 2 · tool call 2 · 09:13:41"}]} />
                  </div>
                </div>
                <Separator spacing="none" />
                <div role="group" aria-label="Receipt">
                  <div style={{display: "grid", gap: "var(--space-2)"}}>
                    <Text type="body-xs" tone="muted" weight="semibold">Receipt</Text>
                    <DataList items={[{term: "Run", value: "run_8f21"}]} />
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
              <Text type="body-sm" tone="muted">Interrupting never erases the receipt.</Text>
              <div style={{display: "flex", flexWrap: "wrap", gap: "var(--space-2)"}}>
                <div role="group" aria-label="Actions">
                  <Toolbar label="Run actions">
                    <ToolbarButton variant="outline">Interrupt</ToolbarButton>
                    <ToolbarButton variant="ghost">Cancel</ToolbarButton>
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
