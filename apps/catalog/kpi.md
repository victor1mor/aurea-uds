# KPI

Single headline metric with optional delta.

## Usage

```tsx
import {KPI} from "@aurea-uds/react";
```

```tsx
import {KPI} from "@aurea-uds/react";

export function Example() {
  return <KPI label="Revenue" value="$48.2k" trend="+12% vs last month" />;
}
```

## Examples

### Count up (a stats band)

countUp rolls the number up from zero the first time it is on screen; side by side, each starts a moment after the one before. The screen reader always hears the value.

```tsx
import {Grid, KPI} from "@aurea-uds/react";

export function Example() {
  return (
    <Grid minColumnWidth="sm">
      <KPI countUp label="Customers" value="12,480" />
      <KPI countUp label="Revenue" value="$98.3k" />
      <KPI countUp label="Satisfaction" value="97%" />
    </Grid>
  );
}
```

### Tones

What the change means, apart from its direction: a cost going up is bad news, so the tone is set by you, not guessed.

```tsx
import {KPI} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <KPI label="Revenue" value="$48.2k" trend="+12% vs last month" direction="up" tone="neutral" />
      <KPI label="Revenue" value="$48.2k" trend="+12% vs last month" direction="up" tone="success" />
      <KPI label="Revenue" value="$48.2k" trend="+12% vs last month" direction="up" tone="danger" />
    </>
  );
}
```

### Brand, with bars

variant="brand" is the yellow card; bars puts a bar per period under the number. Each bar is a button: hover, focus or click chooses it, and the reading above says its label and value.

```tsx
import {KPI} from "@aurea-uds/react";

export function Example() {
  return (
    <KPI variant="brand" label="Revenue" value="$48.2k" trend="+12%" direction="up" bars={[
      {label: "Jan", value: "$31k", amount: 31}, {label: "Feb", value: "$35k", amount: 35},
      {label: "Mar", value: "$33k", amount: 33}, {label: "Apr", value: "$40k", amount: 40},
      {label: "May", value: "$44k", amount: 44}, {label: "Jun", value: "$48.2k", amount: 48.2},
    ]} />
  );
}
```

### Numbers that roll

A text or number value rolls when it changes: each digit turns the way the number moved, and the digits stop from left to right. From 9,999 to 10,000 a new column opens. At rest it is the same text, and the screen reader hears the value, never the reels.

```tsx
import {KPI} from "@aurea-uds/react";

export function Example() {
  return <KPI label="Revenue" value={"$" + revenue.toLocaleString("en-US")} trend="+12% vs last month" direction="up" />;
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `ReactNode` | — | What is being measured. Sits above the number, in muted text. |
| `value` | `ReactNode` | — | The number itself, already formatted — the component does not format. To keep a currency symbol on the same line as the number in a narrow column, join them with a no-break space (U+00A0): `value={"R$\u00a012,400"}`. `Intl.NumberFormat` with `style: "currency"` already puts one there. A text or number value rolls when it changes: each digit turns the way the number moved, and the columns stop from left to right. At rest it is the same text. It never splits a number: in a narrow card the letters shrink to fit, down to the text size. A number that is still too long for the card needs a wider card or a shorter format, such as 12.3B. |
| `trend` | `ReactNode` | — | The change, as a node and not a number: the sign, the unit and the wording belong to the domain, not to a card. |
| `direction` | `up \| down \| flat` | — | Where the number went. Draws the arrow (trend-up, trend-down, minus), colors the trend and puts a word in front of it for screen readers — so the direction never depends on color alone. |
| `tone` | `success \| danger \| neutral` | from direction | The color of the trend. By default up is success, down is danger and flat is neutral; set it when going up is bad (cost, errors). Without direction it paints nothing: color never travels alone. |
| `directionLabel` | `string` | Up / Down / No change | The word a screen reader hears before the trend. English by default, like every built-in label of the web package; pass it in the language of the page. |
| `variant` | `"card" \| "plain" \| "brand"` | card | `plain` drops the card: the number sits inside a card that already exists, instead of a box inside a box. brand is the yellow card: the brand yellow with the ink and the medium shadow. On React Native too: the label goes semibold in the ink, and the trend takes the ink. |
| `bars` | `Array<{label, value, amount}>` | — | Bars under the number, 128 tall, 8 apart, up to 32 wide. Each bar is a button; hovering, focusing or clicking one chooses it, and the reading above says its label and value. On brand, the bars are ink and the chosen one is white; elsewhere, --fill-3 and the text color. On React Native each bar is a radio button; touching one chooses it, and the number above is one stop for the screen reader, the bars the next ones. |
| `defaultBar` | `number` | the last | The bar chosen at the start (its index). |
| `countUp` | `boolean` | false | Count up from zero (a stats band). Until the KPI is on screen its digits show as zeros; the first time it appears, the number rises --space-2 and rolls up to the value, and KPIs side by side start one --duration-fast apart. Text or number values only. The screen reader always hears the value; with reduced motion, the value shows still. On React Native it counts when it mounts. |
