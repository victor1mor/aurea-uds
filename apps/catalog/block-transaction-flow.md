# Transaction flow

What is being bought, what it adds up to, which saved method pays for it, and — before anything is charged — the consequence in one sentence. Every terminal result leaves an immutable receipt with the idempotency key, so a double click has an answer. A refund points back at that receipt instead of erasing it.

## Usage

```tsx
import {Alert, Avatar, Card, Code, DataList, Heading, Icon, Separator, Status, Text, Toolbar, ToolbarButton} from "@aurea-uds/react";
```

```tsx
import {Alert, Avatar, Card, Code, DataList, Heading, Icon, Separator, Status, Text, Toolbar, ToolbarButton} from "@aurea-uds/react";

// Money is an integer in minor units; format it only at the edge, with
// Intl.NumberFormat and currencyDisplay "code". The payment method is a reference held by the
// provider: there are no card fields on this screen.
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

export function TransactionFlow() {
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
                  <Avatar size="lg" tone="brand" emphasis="soft" fallback={<Icon name="receipt" />} />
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
                    <Text type="body-xs" tone="muted">Billing</Text>
                    <Code>tx_9c4e</Code>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      gap: "var(--space-3)",
                    }}
                  >
                    <Heading level={3}>Invoice #1043</Heading>
                    <div role="group" aria-label="Status">
                      <Status variant="success">Settled</Status>
                    </div>
                  </div>
                </div>
              </div>
            </header>
            <Separator spacing="none" />
            <div className="screen-body">
              <div className="screen-main">
                <Alert variant="success">Charged USD 199.74. The receipt below is final.</Alert>
                <Card variant="outline">
                  <div style={{display: "grid", gap: "var(--space-3)", minInlineSize: 0}}>
                    <Text type="body-xs" tone="muted" weight="semibold">Order</Text>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 14rem), 1fr))",
                        gap: "var(--space-4)",
                        alignItems: "start",
                      }}
                    >
                      <div role="group" aria-label="Items">
                        <DataList
                          items={[
                            {term: "Professional plan · 2 × USD 24.00", value: "USD 48.00"},
                            {term: "Onboarding session", value: "USD 150.00"},
                          ]}
                        />
                      </div>
                      <div role="group" aria-label="Amounts">
                        <DataList
                          items={[
                            {term: "Subtotal", value: "USD 198.00"},
                            {term: "Processing fee", value: "USD 1.74"},
                            {term: "Total", value: <strong>USD 199.74</strong>},
                          ]}
                        />
                      </div>
                    </div>
                  </div>
                </Card>
                <div role="group" aria-label="Reversal">
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      gap: "var(--space-2)",
                      justifyContent: "space-between",
                    }}
                  >
                    <Text type="body-sm" tone="muted">
                      A refund returns USD 199.74 to Visa ending 4242 and keeps rcp_5d81.
                    </Text>
                    <Toolbar label="Reversal">
                      <ToolbarButton variant="outline">Refund</ToolbarButton>
                    </Toolbar>
                  </div>
                </div>
              </div>
              <span className="screen-divider" role="presentation" />
              <div className="screen-side">
                <div role="group" aria-label="Payment">
                  <div style={{display: "grid", gap: "var(--space-2)"}}>
                    <Text type="body-xs" tone="muted" weight="semibold">Payment</Text>
                    <DataList
                      items={[
                        {term: "Method", value: "Visa ending 4242"},
                        {term: "Stored by", value: "Payment provider · pm_3e81"},
                      ]}
                    />
                  </div>
                </div>
                <Separator spacing="none" />
                <div role="group" aria-label="Receipt">
                  <div style={{display: "grid", gap: "var(--space-2)"}}>
                    <Text type="body-xs" tone="muted" weight="semibold">Receipt</Text>
                    <DataList
                      items={[
                        {term: "Receipt", value: "rcp_5d81 · 09:41"},
                        {term: "Idempotency key", value: "idem_7f3c9a"},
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
              <Text type="body-sm" tone="muted">Card details stay with the payment provider.</Text>
            </footer>
          </div>
        </Card>
      </div>
    </>
  );
}
```
