import {createElement as h, useState} from "react";
import {Accordion} from "../../../packages/react/dist/index.js";

const wide = {width: "100%", maxWidth: "var(--demo-limite, 32rem)"};
const ITENS = [
  {id: "ship", title: "How do I install it?", content: "Install the packages and import the CSS once, at the root of the app."},
  {id: "theme", title: "Can I change the colours?", content: "Every visual value is a token. A brand redefines the colours and nothing else."},
  {id: "native", title: "Does it work on a phone app?", content: "Yes: the native package draws the same pieces with React Native."},
];

// O controlado (o lote 128, 01/12/2026, o do nativo): quem guarda os abertos é a tela, e a linha de baixo mostra a lista.
function Controlado() {
  const [abertos, setAbertos] = useState(["theme"]);
  return h("div", {style: {...wide, display: "grid", gap: "var(--space-3)"}},
    h(Accordion, {items: ITENS, multiple: true, value: abertos, onValueChange: setAbertos}),
    h("p", {style: {margin: 0, color: "var(--muted-foreground)", fontSize: "var(--text-sm)"}},
      `Open: ${abertos.length ? abertos.join(", ") : "none"}`));
}

export default {
  description:
    "Accordion stacks questions that open to show their answer. One opens at a time, like the " +
    "reference's: opening one closes the other. It is built on the browser's own <details>, so it " +
    "opens without JavaScript.",

  install: 'import {Accordion} from "@aurea-uds/react";',

  features: [
    "No box around it: a hairline between the items, none after the last.",
    "The question has 16 on every side; the arrow at the end turns when it opens.",
    "The hover highlight is a capsule — Aurea's corner on the reference's measures.",
    "multiple lets several stay open; defaultValue opens items from the start.",
    "variant=\"surface\" puts it in a card. A disabled item is announced and skipped by Tab.",
    "indicator=\"plus\" and size=\"lg\" make the FAQ row: a plus that turns into ×, 60 tall.",
    "value and onValueChange put the open items in your state, with the same names as the native package.",
  ],

  examples: [
    {
      title: "Default",
      description: "One open at a time.",
      code: [
        "<Accordion items={[",
        '  {id: "ship", title: "How do I install it?", content: "Install the packages…"},',
        '  {id: "theme", title: "Can I change the colours?", content: "Every visual value is a token…"},',
        "]} />",
      ].join("\n"),
      render: () => h("div", {style: wide}, h(Accordion, {items: ITENS, defaultValue: ["ship"]})),
    },
    {
      title: "Surface",
      description: "In a card, with the line at 94% and the hover on the neutral fill.",
      code: '<Accordion variant="surface" items={items} />',
      render: () => h("div", {style: wide}, h(Accordion, {variant: "surface", items: ITENS})),
    },
    {
      title: "Several open",
      description: "multiple keeps each item independent.",
      code: '<Accordion multiple defaultValue={["ship", "native"]} items={items} />',
      render: () => h("div", {style: wide}, h(Accordion, {multiple: true, defaultValue: ["ship", "native"], items: ITENS})),
    },
    {
      title: "Controlled",
      description: "value and onValueChange put the open items in your state. A click does not open or close by itself: it " +
        "calls onValueChange with the new list, and the accordion follows value. The same props as the native package.",
      code: `const [open, setOpen] = useState(["theme"]);

<Accordion multiple items={items} value={open} onValueChange={setOpen} />`,
      render: () => h(Controlado),
    },
    {
      title: "Plus, large",
      description: "indicator=\"plus\" swaps the arrow for a plus in a circle, which turns into a yellow × when the item " +
        "opens; size=\"lg\" is the 60-tall row with body-size text. One accordion per question, as in a FAQ.",
      code: '<Accordion variant="surface" indicator="plus" size="lg" defaultValue={["ship"]} items={[item]} />',
      render: () => h("div", {style: {...wide, display: "grid", gap: "var(--space-2)"}}, ...ITENS.map((i) =>
        h(Accordion, {key: i.id, variant: "surface", indicator: "plus", size: "lg", defaultValue: i.id === "ship" ? ["ship"] : undefined, items: [i]}))),
    },
    {
      title: "On its side",
      description: "orientation=\"horizontal\" stands the items side by side, each a card; a closed one is 104 wide and the " +
        "open one takes the rest. One is always open. The height is the parent's; under a 47.5rem container it becomes " +
        "the upright accordion.",
      code: '<div style={{blockSize: "20rem"}}>\n  <Accordion orientation="horizontal" defaultValue={["ship"]} items={items} />\n</div>',
      render: () => h("div", {style: {inlineSize: "100%", blockSize: "20rem"}},
        h(Accordion, {orientation: "horizontal", defaultValue: ["ship"], items: ITENS})),
    },
  ],
};
