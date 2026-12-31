// O SegmentedControl do nativo no site (bloco 1, o 5-A — 23/10/2026): um de poucos, lado a lado, controlado — cada
// exemplo guarda a própria escolha e responde ao toque. Todo valor das props do tipo em exemplo.
import {createElement as h, useState} from "react";
import {SegmentedControl} from "../../../../packages/native/dist/index.js";
import {cada} from "../_eixos.mjs";

const PERIODOS = [{value: "day", label: "Day"}, {value: "week", label: "Week"}, {value: "month", label: "Month"}];
const ITENS_CODIGO = `const periods = [
  {value: "day", label: "Day"},
  {value: "week", label: "Week"},
  {value: "month", label: "Month"},
];`;
const larga = {display: "grid", gap: "var(--space-4)", width: "100%"};
// O controle do tamanho do conteúdo, no meio (o de `justify` precisa da fila inteira).
const centro = {...larga, justifyItems: "center"};

function Segmentos({inicial = "week", items = PERIODOS, label = "Period", ...props}) {
  const [valor, setValor] = useState(inicial);
  return h(SegmentedControl, {items, value: valor, onValueChange: setValor, label, ...props});
}

const TIPOS = ["Design", "Research", "Writing", "Sales", "Support", "Finance"].map((n) => ({value: n.toLowerCase(), label: n}));

export default {
  install: 'import {SegmentedControl} from "@aurea-uds/native";',
  api: {
    disabled: "Dims the whole control; no segment takes the touch. Without it, the Field's.",
    justify: "Where the control sits in the row when it fits: start, center or end. When it does not fit, it scrolls from the start. No effect with fullWidth.",
    size: "The height of the control: sm, md (the default), lg, xl and 2xl, the same steps as on the web.",
    orientation: "horizontal (the default) or vertical, which stands the control up, every segment the width of the widest.",
    wrap: "The track breaks onto more lines when the options do not fit, and takes the card radius.",
    items: "The segments: value, label, disabled and icon — a picture before the label that switches to the filled form when chosen.",
    selectedStyle: "The color of the selected segment: current — the yellow capsule, the default — neutral (the white capsule with a shadow), contrast (graphite), brand (yellow), ring (a yellow ring), dot (a yellow dot before the label) and emphasis (the white capsule with the emphasis letter).",
  },
  examples: [
    {
      title: "Usage",
      code: `${ITENS_CODIGO}\n\n<SegmentedControl label="Period" items={periods} value={period} onValueChange={setPeriod} />`,
      render: () => h("div", null, h(Segmentos)),
    },
    {
      title: "A segment you cannot choose",
      description: "disabled on an item dims only that segment; it takes no touch, and the screen reader hears it as unavailable. disabled on the control still dims all of them.",
      code: `<SegmentedControl label="Period" value={period} onValueChange={setPeriod}\n  items={[...periods, {value: "year", label: "Year", disabled: true}]} />`,
      render: () => h("div", null, h(Segmentos, {label: "Period with an unavailable segment", items: [...PERIODOS, {value: "year", label: "Year", disabled: true}]})),
    },
    cada({titulo: "Justify", descricao: "Where the control sits when it fits in the row.",
      valores: ["start", "center", "end"], estilo: larga,
      codigo: v => `<SegmentedControl justify="${v}" label="Period" items={periods} value={period} onValueChange={setPeriod} />`,
      peca: v => h(Segmentos, {justify: v, label: `Period, ${v}`})}),
    cada({titulo: "Sizes", descricao: "The height steps, the same as on the web.",
      valores: ["sm", "md", "lg", "xl", "2xl"], estilo: centro,
      codigo: v => `<SegmentedControl size="${v}" label="Period" items={periods} value={period} onValueChange={setPeriod} />`,
      peca: v => h(Segmentos, {size: v, label: `Period, ${v}`})}),
    cada({titulo: "Orientation", descricao: "vertical stands the control up.",
      valores: ["horizontal", "vertical"], estilo: larga,
      codigo: v => `<SegmentedControl orientation="${v}" label="Period" items={periods} value={period} onValueChange={setPeriod} />`,
      peca: v => h(Segmentos, {orientation: v, label: `Period, ${v}`})}),
    {
      title: "Wrapping",
      description: "wrap breaks the track onto more lines instead of scrolling.",
      code: `<SegmentedControl wrap label="Service" items={services} value={service} onValueChange={setService} />`,
      render: () => h("div", {style: {width: "min(18rem, 100%)"}}, h(Segmentos, {wrap: true, items: TIPOS, inicial: "design", label: "Team, wrapping"})),
    },
    {
      title: "Full width",
      description: "fullWidth fills the row; each segment grows from its own label and never shrinks below it.",
      code: `<SegmentedControl fullWidth label="Period" items={periods} value={period} onValueChange={setPeriod} />`,
      render: () => h("div", {style: {width: "min(28rem, 100%)"}}, h(Segmentos, {fullWidth: true})),
    },
    {
      title: "More than fits",
      description: "When the options do not fit, the row scrolls sideways and the cut option is the sign that there is more; no label is squeezed.",
      code: `<SegmentedControl label="Service" items={services} value={service} onValueChange={setService} />`,
      render: () => h("div", {style: {width: "min(18rem, 100%)"}}, h(Segmentos, {items: TIPOS, inicial: "design", label: "Team"})),
    },
    {
      title: "A badge, and a price that rolls",
      description: "badge, selectedBadge and rollingBadge, the same as on the web: the badge takes the success tone when its "
        + "option is selected, and with rollingBadge its digits roll to the new price.",
      code: `<SegmentedControl label="Price" value={plan} onValueChange={setPlan} items={[
  {value: "monthly", label: "Monthly", badge: "$59/mo"},
  {value: "yearly", label: "Yearly", badge: "$708/yr", selectedBadge: "$564/yr", rollingBadge: true},
]} />`,
      render: () => h("div", null, h(Segmentos, {label: "Price", inicial: "monthly", items: [{value: "monthly", label: "Monthly", badge: "$59/mo"},
        {value: "yearly", label: "Yearly", badge: "$708/yr", selectedBadge: "$564/yr", rollingBadge: true}]})),
    },
    {
      title: "Disabled",
      code: `<SegmentedControl disabled label="Period" items={periods} value="week" />`,
      render: () => h("div", null, h(SegmentedControl, {disabled: true, label: "Period", items: PERIODOS, value: "week"})),
    },
    cada({titulo: "The color of the selected segment", descricao: "selectedStyle, the same seven as on the web.",
      valores: ["current", "neutral", "contrast", "brand", "ring", "dot", "emphasis"], estilo: centro,
      codigo: v => `<SegmentedControl selectedStyle="${v}" label="Period" items={periods} value={period} onValueChange={setPeriod} />`,
      peca: v => h(Segmentos, {selectedStyle: v, label: `Period, ${v}`})}),
  ],
};
