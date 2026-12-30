import {createElement as h} from "react";
import {RadioGroup, Radio} from "../../../packages/react/dist/index.js";
// Auditoria Codex, lote C, grupo W3 (11/12/2026): o exemplo que funciona como num app.
import {EscalaDeNota} from "./_campos-vivos.mjs";

// Os exemplos são os da documentação da referência (15/10/2026): básico com descrições, na horizontal, desligado e com
// erro. As opções são o `Radio` de sempre — `RadioGroup.Item` é ele, como no nativo.
export default {
  description:
    "RadioGroup is a set of radio options under one label, with a description and an error. It keeps the chosen " +
    "value: each option says its own value, and the group hands it the checked state, the shared name and the change. " +
    "The options are native radios, so Tab enters on the chosen one and the arrows move and choose.",

  install: 'import {RadioGroup, Radio} from "@aurea-uds/react";',

  features: [
    "role=\"radiogroup\" named by the label; the description and the error are read with it.",
    "value / defaultValue / onValueChange, the same names as the native RadioGroup.",
    "orientation: vertical (16 before each option) or horizontal (16 between them).",
    "Each option can carry a description; with an error, every option is marked invalid.",
  ],

  examples: [
    {
      title: "Basic",
      description: "A label, a description and the options, each with its own description.",
      code: [
        '<RadioGroup label="Plan" description="You can change it later" name="plan" defaultValue="pro">',
        '  <Radio value="basic" label="Basic" description="For one person" />',
        '  <Radio value="pro" label="Pro" description="For a small team" />',
        '  <Radio value="business" label="Business" description="For the whole company" />',
        '</RadioGroup>',
      ].join("\n"),
      render: () => h(RadioGroup, {label: "Plan", description: "You can change it later", name: "plan", defaultValue: "pro"},
        h(Radio, {value: "basic", label: "Basic", description: "For one person"}),
        h(Radio, {value: "pro", label: "Pro", description: "For a small team"}),
        h(Radio, {value: "business", label: "Business", description: "For the whole company"})),
    },
    {
      title: "Horizontal",
      description: "The options in a row, 16 apart.",
      code: [
        '<RadioGroup label="Size" orientation="horizontal" defaultValue="m">',
        '  <Radio value="s" label="Small" />',
        '  <Radio value="m" label="Medium" />',
        '  <Radio value="l" label="Large" />',
        '</RadioGroup>',
      ].join("\n"),
      render: () => h(RadioGroup, {label: "Size", orientation: "horizontal", defaultValue: "m"},
        h(Radio, {value: "s", label: "Small"}), h(Radio, {value: "m", label: "Medium"}), h(Radio, {value: "l", label: "Large"})),
    },
    {
      title: "Disabled",
      description: "No option can be chosen.",
      code: [
        '<RadioGroup label="Delivery" disabled defaultValue="standard">',
        '  <Radio value="standard" label="Standard" />',
        '  <Radio value="express" label="Express" />',
        '</RadioGroup>',
      ].join("\n"),
      render: () => h(RadioGroup, {label: "Delivery", disabled: true, defaultValue: "standard"},
        h(Radio, {value: "standard", label: "Standard"}), h(Radio, {value: "express", label: "Express"})),
    },
    {
      title: "Cards",
      description: "variant=\"card\" makes each option a whole card; the chosen one rises with a shadow. With " +
        "indicatorPlacement=\"none\" the dot goes, and the card alone shows the choice.",
      code: [
        '<RadioGroup label="Framework" variant="card" orientation="horizontal" defaultValue="vite">',
        '  <Radio value="vite" label="Vite" description="A single-page app" />',
        '  <Radio value="next" label="Next.js" description="Server components" />',
        '  <Radio value="expo" label="Expo" description="iOS and Android" />',
        '</RadioGroup>',
        '<RadioGroup label="Theme" variant="card" indicatorPlacement="none" orientation="horizontal" defaultValue="gold">',
        '  <Radio value="gold" label="Aurea Gold" />',
        '  <Radio value="ember" label="Aurea Ember" />',
        '</RadioGroup>',
      ].join("\n"),
      render: () => h("div", {style: {display: "grid", gap: "var(--space-8)", inlineSize: "100%"}},
        h(RadioGroup, {label: "Framework", variant: "card", orientation: "horizontal", defaultValue: "vite"},
          h(Radio, {value: "vite", label: "Vite", description: "A single-page app"}),
          h(Radio, {value: "next", label: "Next.js", description: "Server components"}),
          h(Radio, {value: "expo", label: "Expo", description: "iOS and Android"})),
        h(RadioGroup, {label: "Theme", variant: "card", indicatorPlacement: "none", orientation: "horizontal", defaultValue: "gold"},
          h(Radio, {value: "gold", label: "Aurea Gold"}), h(Radio, {value: "ember", label: "Aurea Ember"}))),
    },
    {
      title: "With an error",
      description: "The error closes the group, and every option is marked invalid.",
      code: [
        '<RadioGroup label="Payment" required error="Choose how to pay">',
        '  <Radio value="card" label="Card" />',
        '  <Radio value="pix" label="Pix" />',
        '</RadioGroup>',
      ].join("\n"),
      render: () => h(RadioGroup, {label: "Payment", required: true, error: "Choose how to pay"},
        h(Radio, {value: "card", label: "Card"}), h(Radio, {value: "pix", label: "Pix"})),
    },
    {
      title: "The dot at the end",
      description: "indicatorPlacement=\"end\" puts the dot at the end of the row and the name at the start — in the list "
        + "and on cards. The value of the native package.",
      code: [
        '<RadioGroup label="Delivery" name="delivery" defaultValue="standard" indicatorPlacement="end">',
        '  <Radio value="standard" label="Standard" description="Three to five days" />',
        '  <Radio value="express" label="Express" description="Tomorrow" />',
        '</RadioGroup>',
      ].join("\n"),
      render: () => h("div", {style: {display: "grid", gap: "var(--space-8)", width: "min(24rem, 100%)"}},
        h(RadioGroup, {label: "Delivery", name: "lote130-delivery", defaultValue: "standard", indicatorPlacement: "end"},
          h(Radio, {value: "standard", label: "Standard", description: "Three to five days"}),
          h(Radio, {value: "express", label: "Express", description: "Tomorrow"})),
        h(RadioGroup, {label: "Delivery, on cards", name: "lote130-delivery-cards", defaultValue: "standard", variant: "card", indicatorPlacement: "end"},
          h(Radio, {value: "standard", label: "Standard", description: "Three to five days"}),
          h(Radio, {value: "express", label: "Express", description: "Tomorrow"}))),
    },
    {
      title: "A scale of bare options",
      description: "labelHidden on each RadioGroup.Item keeps the number for the screen reader; the ends of the scale are written once, one at each end of the row.",
      code: `const [score, setScore] = useState("");

<Text weight="semibold">How easy was the setup?</Text>
<div style={{display: "grid", gap: "var(--space-2)", width: "fit-content"}}>
  <RadioGroup label="How easy was the setup?" labelHidden orientation="horizontal" value={score} onValueChange={setScore}>
    {["1", "2", "3", "4", "5"].map((n) => <RadioGroup.Item key={n} value={n} label={n} labelHidden />)}
  </RadioGroup>
  <Cluster style={{justifyContent: "space-between"}}>
    <Text color="muted">Very hard</Text>
    <Text color="muted">Very easy</Text>
  </Cluster>
</div>`,
      render: () => h(EscalaDeNota),
    },
  ],
};
