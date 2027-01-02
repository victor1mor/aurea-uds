import {createElement as h, useState} from "react";
import {Radio, Field} from "../../../packages/react/dist/index.js";
// Auditoria Codex, lote C, grupo W3 (11/12/2026): o exemplo que funciona como num app.
import {TabelaDeFrete} from "./_campos-vivos.mjs";

// `maxWidth`, e não `width` (21/10/2026): a caixa encolhe até a peça e o painel a centraliza (ver o Checkbox.mjs).
const stack = {display: "grid", gap: "var(--space-2)", maxWidth: "min(420px, 100%)"};
// Os três tamanhos num grupo só (o mesmo `name`), cada um com o nome próprio: o código e o desenho saem desta lista.
const TAMANHOS = [["sm", "Small"], ["md", "Medium"], ["lg", "Large"]];

// Cada rádio avisa quando passa a ser o escolhido.
function Copo() {
  const [copo, setCopo] = useState("small");
  return h("div", {style: stack},
    h(Radio, {name: "cup", label: "Small", checked: copo === "small", onCheckedChange: () => setCopo("small")}),
    h(Radio, {name: "cup", label: "Large", checked: copo === "large", onCheckedChange: () => setCopo("large")}),
    h("p", {className: "muted", style: {margin: 0}}, copo === "small" ? "Small cup, $3." : "Large cup, $4."));
}

export default {
  description:
    "Radio is one-of-many: the options share a name, and choosing one releases the other. What " +
    "groups them is the name attribute — without it every radio is its own group and two can be " +
    "on at once, which is the most common bug with this control.",

  install: 'import {Radio} from "@aurea-uds/react";',

  features: [
    "The shared name is what makes a group. Same name, one choice; different names, no group at all.",
    "The label is inside the <label>, so the words are part of the target.",
    "Native keyboard: the arrows move within the set and Tab leaves it — the browser's own behavior.",
    "One of the options should start selected; a group with nothing chosen has no default to submit.",
    "For two options that apply immediately, consider SegmentedControl or Switch instead.",
  ],

  examples: [
    {
      title: "A choice",
      description: "Three options, one name, one selected from the start.",
      code: [
        '<Radio name="billing" label="Monthly" defaultChecked />',
        '<Radio name="billing" label="Yearly" />',
        '<Radio name="billing" label="Lifetime" />',
      ].join("\n"),
      render: () => h("div", {style: stack},
        h(Radio, {name: "billing", label: "Monthly", defaultChecked: true}),
        h(Radio, {name: "billing", label: "Yearly"}),
        h(Radio, {name: "billing", label: "Lifetime"})),
    },
    {
      title: "With a description",
      description: "The muted line under each name, as the Checkbox has. For a named group with an error, use RadioGroup.",
      code: [
        '<Radio name="plan" label="Basic" description="For one person" defaultChecked />',
        '<Radio name="plan" label="Pro" description="For a small team" />',
      ].join("\n"),
      render: () => h("div", {style: stack},
        h(Radio, {name: "plan", label: "Basic", description: "For one person", defaultChecked: true}),
        h(Radio, {name: "plan", label: "Pro", description: "For a small team"})),
    },
    {
      title: "With a disabled option",
      description: "The unavailable choice keeps its place, so the list never reorders under the arrows.",
      code: [
        '<Radio name="region" label="Europe" defaultChecked />',
        '<Radio name="region" label="South America" disabled />',
      ].join("\n"),
      render: () => h("div", {style: stack},
        h(Radio, {name: "region", label: "Europe", defaultChecked: true}),
        h(Radio, {name: "region", label: "United States"}),
        h(Radio, {name: "region", label: "South America (soon)", disabled: true})),
    },
    {
      title: "Inside a Field",
      description: "The Field names the question; each Radio names an answer.",
      code: [
        '<Field label="Visibility" hint="Who can open this workspace">',
        '  <div className="stack">…radios…</div>',
        '</Field>',
      ].join("\n"),
      render: () => h("div", {style: {maxWidth: "min(420px,100%)"}},
        h(Field, {label: "Visibility", hint: "Who can open this workspace"},
          h("div", {style: {...stack, marginTop: "var(--space-2)"}},
            h(Radio, {name: "vis", label: "Private", defaultChecked: true}),
            h(Radio, {name: "vis", label: "Members only"}),
            h(Radio, {name: "vis", label: "Anyone with the link"})))),
    },
    {
      title: "Sizes",
      description: "The system's size step — sm, md and lg, the same scale as the fields beside it. md is the default.",
      code: TAMANHOS.map(([size, label]) => `<Radio name="size" label="${label}"`
        + `${size === "md" ? " defaultChecked" : ` size="${size}"`} />`).join("\n"),
      render: () => h("div", {style: stack}, ...TAMANHOS.map(([size, label]) =>
        h(Radio, {key: size, name: "size", label, ...(size === "md" ? {defaultChecked: true} : {size})}))),
    },
    {
      title: "Where the dot sits on a long label",
      description: "align: start, the default on the web, centres the dot on the first line; center centres it on the whole "
        + "block. It only changes when the text runs to more than one line. The same prop as the native package.",
      code: `<Radio name="digest" label="Send me the weekly summary of what changed in every project I follow, including the ones I only read." />
<Radio name="digest" align="center" label="Send me the weekly summary of what changed in every project I follow, including the ones I only read." />`,
      render: () => h("div", {style: {...stack, maxWidth: "min(20rem, 100%)"}},
        h(Radio, {name: "lote130-digest", label: "Send me the weekly summary of what changed in every project I follow, including the ones I only read."}),
        h(Radio, {name: "lote130-digest", align: "center", label: "Send me the weekly summary of what changed in every project I follow, including the ones I only read."})),
    },
    {
      title: "A column of choices in a table",
      description: "labelHidden keeps each label for the screen reader and out of sight: the row already says what the radio picks. Choose a shipping option; the total follows.",
      code: `const [ship, setShip] = useState("std");

<Table fit caption="Shipping options">
  <thead><tr><th><span className="sr-only">Choose</span></th><th>Shipping</th><th>Arrives</th><th>Price</th></tr></thead>
  <tbody>
    {options.map((o) => (
      <tr key={o.id}>
        <td><Radio name="shipping" value={o.id} label={o.name} labelHidden checked={ship === o.id} onChange={() => setShip(o.id)} /></td>
        <td>{o.name}</td><td>{o.arrives}</td><td>{o.price}</td>
      </tr>
    ))}
  </tbody>
</Table>`,
      render: () => h(TabelaDeFrete),
    },
    {
      title: "Which one was chosen",
      description: "onCheckedChange is called with true when a radio becomes the chosen one — the same name as Switch and React Native.",
      code: `const [cup, setCup] = useState("small");

<Radio name="cup" label="Small" checked={cup === "small"} onCheckedChange={() => setCup("small")} />
<Radio name="cup" label="Large" checked={cup === "large"} onCheckedChange={() => setCup("large")} />`,
      render: () => h(Copo),
    },
  ],
};
