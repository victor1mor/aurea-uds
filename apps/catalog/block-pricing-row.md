# Pricing row

Three plans side by side, the recommended one marked by a Badge — not by a bigger box.

## Usage

```tsx
import {Badge, Button, Card, DataList} from "@aurea-uds/react";
```

```tsx
import {Badge, Button, Card, DataList} from "@aurea-uds/react";

export function Example() {
  const plans = [
    {name: "Free", price: "$0", seats: "Up to 3", support: "Standard", cta: "Start free"},
    {name: "Pro", price: "$24", seats: "Up to 50", support: "Priority", cta: "Choose Pro", recommended: true},
    {name: "Scale", price: "$60", seats: "Unlimited", support: "Priority", cta: "Talk to us"},
  ];
  // Three side by side, or one under the other. Never two and one.
  const third = "100% / 3 - var(--space-3)";   // each column, when the row is wide
  const whole = "max(100%, 200px)";            // each column, when it is not: the whole row, never under 200px
  const narrow = "var(--space-24) * 6";        // "not wide" means a row under 576px (it grows with the letter size)
  // The huge number is the switch: it turns negative above `narrow` (clamp keeps a third) and huge below it (the whole row).
  const columns = `repeat(auto-fit, minmax(clamp(${third}, (${narrow} - 100%) * 999, ${whole}), 1fr))`;

  return (
    <>
      {/* subgrid, on the Card: name, price, list and button sit on the same four rows in every card. */}
      <div style={{display: "grid", gap: "var(--space-3)", gridTemplateColumns: columns}}>
        {plans.map(p => (
          <Card key={p.name} style={{display: "grid", gridTemplateRows: "subgrid", gridRow: "span 4", rowGap: "var(--space-4)"}}>
            <div style={{display: "flex", flexWrap: "wrap", alignContent: "flex-start", alignItems: "center", justifyContent: "space-between", gap: "var(--space-2)"}}>
              <strong style={{display: "flex", alignItems: "center", minBlockSize: "var(--space-6)"}}>{p.name}</strong>
              {p.recommended && <Badge variant="primary">Recommended</Badge>}
            </div>
            <p style={{margin: 0}}><strong style={{fontSize: "var(--text-xl)"}}>{p.price}</strong><span className="muted"> / seat / month</span></p>
            <DataList items={[{term: "Seats", value: p.seats}, {term: "Support", value: p.support}]} />
            <Button variant={p.recommended ? "primary" : "outline"}>{p.cta}</Button>
          </Card>
        ))}
      </div>
    </>
  );
}
```
