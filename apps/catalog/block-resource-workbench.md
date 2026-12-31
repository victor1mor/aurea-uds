# Resource workbench

Where resources come from, what is in there, what the selected one is, what is in flight right now, where it all came from, and only the actions this phase allows. The transfer says its phase and its percent in words, so the bar is never the only thing carrying the news.

## Usage

```tsx
import {Avatar, Card, DataList, Heading, Icon, Progress, Separator, Status, Table, Text, Toolbar, ToolbarButton, TreeView} from "@aurea-uds/react";
```

```tsx
import {Avatar, Card, DataList, Heading, Icon, Progress, Separator, Status, Table, Text, Toolbar, ToolbarButton, TreeView} from "@aurea-uds/react";

// One number feeds both the bar and the sentence: progress says its phase
// and percent in words, so the bar is never the only thing carrying the news.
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

export function ResourceWorkbench() {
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
                  <Avatar size="lg" tone="brand" emphasis="soft" fallback={<Icon name="folder-open" />} />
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
                    <Text type="body-xs" tone="muted">Shared workspace</Text>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      gap: "var(--space-3)",
                    }}
                  >
                    <Heading level={3}>Brand</Heading>
                    <Status variant="running">Transferring</Status>
                  </div>
                </div>
              </div>
            </header>
            <Separator spacing="none" />
            <div className="screen-body">
              <div className="screen-main">
                <Table fit caption="Resources">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Size</th>
                      <th>State</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>brand-mark.svg</td>
                      <td>12 KB</td>
                      <td>
                        <Status variant="running">Transferring</Status>
                      </td>
                    </tr>
                    <tr>
                      <td>wordmark.svg</td>
                      <td>9 KB</td>
                      <td>
                        <Status variant="success">Verified</Status>
                      </td>
                    </tr>
                  </tbody>
                </Table>
                <div role="group" aria-label="Transfer queue">
                  <Card variant="inset">
                    <div style={{display: "grid", gap: "var(--space-3)", minInlineSize: 0}}>
                      <Text type="body-xs" tone="muted" weight="semibold">Transfer queue</Text>
                      <div style={{display: "grid", gap: "var(--space-2)"}}>
                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            alignItems: "center",
                            gap: "var(--space-2)",
                            justifyContent: "space-between",
                          }}
                        >
                          <span>brand-mark.svg</span>
                          <Text type="body-sm" tone="muted">Transferring · 62%</Text>
                        </div>
                        <Progress value={62} label="Transferring brand-mark.svg" />
                      </div>
                    </div>
                  </Card>
                </div>
              </div>
              <span className="screen-divider" role="presentation" />
              <div className="screen-side">
                <div style={{display: "grid", gap: "var(--space-2)"}}>
                  <Text type="body-xs" tone="muted" weight="semibold">Folders</Text>
                  <TreeView
                    label="Workspace"
                    defaultExpandedIds={["brand"]}
                    items={[
                      {
                        id: "brand",
                        label: "Brand",
                        children: [{id: "mark", label: "Marks"}, {id: "type", label: "Typography"}],
                      },
                    ]}
                  />
                </div>
                <Separator spacing="none" />
                <div role="group" aria-label="Preview">
                  <div style={{display: "grid", gap: "var(--space-2)"}}>
                    <Text type="body-sm" weight="semibold">brand-mark.svg</Text>
                    <Text type="body-sm" tone="muted">SVG · 12 KB · 512×512</Text>
                  </div>
                </div>
                <Separator spacing="none" />
                <div role="group" aria-label="Provenance">
                  <div style={{display: "grid", gap: "var(--space-2)"}}>
                    <Text type="body-xs" tone="muted" weight="semibold">Provenance</Text>
                    <DataList
                      items={[
                        {term: "Origin", value: "Shared workspace · discovered 09:04"},
                        {term: "Checksum", value: "sha256 9f2c…4be1"},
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
              <Text type="body-sm" tone="muted">Resuming checks the checksum first.</Text>
              <div style={{display: "flex", flexWrap: "wrap", gap: "var(--space-2)"}}>
                <div role="group" aria-label="Actions">
                  <Toolbar label="Workbench actions">
                    <ToolbarButton variant="ghost">Pause</ToolbarButton>
                    <ToolbarButton variant="outline">Verify</ToolbarButton>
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
