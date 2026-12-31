# Review compare

Nothing changes until someone sees what would change: the difference, the checks that ran on it, the one decision the change can take right now, and the receipt that apply writes and rollback points back to. Additions and deletions are text, so the diff reads the same without color.

## Usage

```tsx
import {Alert, Avatar, Card, CodeBlock, DataList, Heading, Icon, Separator, Status, Text, Toolbar, ToolbarButton} from "@aurea-uds/react";
```

```tsx
import {Alert, Avatar, Card, CodeBlock, DataList, Heading, Icon, Separator, Status, Text, Toolbar, ToolbarButton} from "@aurea-uds/react";

// Nothing changes before someone has seen what would change. Additions and removals are
// text (+ and -), so the diff reads the same without color.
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

export function ReviewCompare() {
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
                  <Avatar size="lg" tone="brand" emphasis="soft" fallback={<Icon name="git-diff" />} />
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
                    <Text type="body-xs" tone="muted">Changes</Text>
                    <Text type="body-xs" tone="muted" aria-hidden>›</Text>
                    <Text type="body-xs" tone="muted">run_8f21</Text>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      gap: "var(--space-3)",
                    }}
                  >
                    <Heading level={3}>aurea.css</Heading>
                    <div role="group" aria-label="Change">
                      <Status variant="success">Applied</Status>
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
                      <Icon name="git-branch" size="sm" />
                      <Text type="body-sm" tone="muted">v12 → working copy</Text>
                    </span>
                  </div>
                </div>
              </div>
            </header>
            <Separator spacing="none" />
            <div className="screen-body">
              <div className="screen-main">
                <div role="group" aria-label="Comparison">
                  <div style={{display: "grid", gap: "var(--space-2)"}}>
                    <CodeBlock language="diff" filename="aurea.css">
                      {"-  border-radius: 22px;\n+  border-radius: var(--radius-card);"}
                    </CodeBlock>
                    <Text type="body-sm" tone="muted">1 added · 1 removed</Text>
                  </div>
                </div>
                <div role="group" aria-label="Test result">
                  <Alert variant="success">24 checks passed.</Alert>
                </div>
              </div>
              <span className="screen-divider" role="presentation" />
              <div className="screen-side">
                <div role="group" aria-label="Receipt">
                  <div style={{display: "grid", gap: "var(--space-2)"}}>
                    <Text type="body-xs" tone="muted" weight="semibold">Receipt</Text>
                    <DataList items={[{term: "Change", value: "chg_4b7a · applied 09:41 by Curator"}]} />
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
              <Text type="body-sm" tone="muted">Nothing changes before the difference has been seen.</Text>
              <div style={{display: "flex", flexWrap: "wrap", gap: "var(--space-2)"}}>
                <div role="group" aria-label="Decision">
                  <Toolbar label="Review decision">
                    <ToolbarButton variant="outline">Roll back</ToolbarButton>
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
