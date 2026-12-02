import {createElement as h, useState} from "react";
import {Switch, Card} from "../../../packages/react/dist/index.js";

// `maxWidth`, e não `width` (21/10/2026): a caixa encolhe até a peça e o painel a centraliza (ver o Checkbox.mjs).
const stack = {display: "grid", gap: "var(--space-3)", maxWidth: "min(420px, 100%)"};
// Os três tamanhos, cada um com o nome próprio: o código e o desenho saem desta lista.
const TAMANHOS = [["sm", "Compact mode"], ["md", "Sound effects"], ["lg", "Large text"]];

// DOC-11 (0.81.0): o aviso com verdadeiro/falso, como no nativo — a tela guarda o estado.
function Controlado() {
  const [alerts, setAlerts] = useState(true);
  return h("div", {style: stack},
    h(Switch, {label: "Price alerts", description: alerts ? "On" : "Off", checked: alerts, onCheckedChange: setAlerts}));
}

export default {
  description:
    "Switch applies now. Flip it and the setting is on — no Save button in between. That is the " +
    "whole difference from Checkbox, which changes a value the form will submit later. It carries " +
    "role=\"switch\", so the screen reader says \"on\" and \"off\" instead of \"checked\".",

  install: 'import {Switch} from "@aurea-uds/react";',

  features: [
    "role=\"switch\": announced as on/off, which is what an immediate setting is.",
    "The label is required and part of the target — the words toggle it too.",
    "Effect is immediate. If the change needs a Save button, the control is a Checkbox.",
    "Never use it for a destructive setting without confirmation: there is no submit step to think in.",
  ],

  examples: [
    {
      title: "Settings list",
      description: "The natural home: a column of switches that take effect as you flip them.",
      code: [
        '<Switch label="Email notifications" defaultChecked />',
        '<Switch label="Weekly digest" />',
        '<Switch label="Mentions only" />',
      ].join("\n"),
      render: () => h("div", {style: stack},
        h(Switch, {label: "Email notifications", defaultChecked: true}),
        h(Switch, {label: "Weekly digest"}),
        h(Switch, {label: "Mentions only"})),
    },
    {
      title: "On a surface",
      description: "Inside a Card, with the section title above: the setting reads as part of that area.",
      code: [
        '<Card>',
        '  <strong>Notifications</strong>',
        '  <Switch label="Email" defaultChecked />',
        '  <Switch label="Push" />',
        '</Card>',
      ].join("\n"),
      render: () => h("div", {style: {maxWidth: "min(420px,100%)"}},
        h(Card, null, h("div", {style: stack},
          h("strong", null, "Notifications"),
          h(Switch, {label: "Email", defaultChecked: true}),
          h(Switch, {label: "Push"})))),
    },
    {
      title: "With a description, and the switch at the end",
      description: "The muted line under the name, and indicatorPlacement=\"end\" to put the switch after the text — "
        + "the reference's notification setting.",
      code: [
        '<Switch label="Allow notifications" description="Receive push notifications" defaultChecked />',
        '<Switch label="Allow notifications" description="Receive push notifications" defaultChecked',
        '  indicatorPlacement="end" />',
      ].join("\n"),
      render: () => h("div", {style: stack},
        h(Switch, {label: "Allow notifications", description: "Receive push notifications", defaultChecked: true}),
        h(Switch, {label: "Allow notifications", description: "Receive push notifications", defaultChecked: true,
          indicatorPlacement: "end"})),
    },
    {
      title: "Controlled, with true or false",
      description: "onCheckedChange hands the app the new value, true or false — the same name on the web and in "
        + "React Native. onChange still works and still receives the input event.",
      code: `const [alerts, setAlerts] = useState(true);

<Switch label="Price alerts" checked={alerts} onCheckedChange={setAlerts} />`,
      render: () => h(Controlado),
    },
    {
      title: "Without a visible label",
      description: "When the name is already on screen beside it, labelHidden keeps it for the screen reader only.",
      code: '<Switch label="Dark mode" labelHidden defaultChecked />',
      render: () => h("div", {style: stack}, h(Switch, {label: "Dark mode", labelHidden: true, defaultChecked: true})),
    },
    {
      title: "Disabled",
      description: "Locked by the plan or by permission — the state stays visible, the control does not.",
      code: [
        '<Switch label="Audit log" disabled />',
        '<Switch label="SSO" defaultChecked disabled />',
      ].join("\n"),
      render: () => h("div", {style: stack},
        h(Switch, {label: "Audit log", disabled: true}),
        h(Switch, {label: "SSO", defaultChecked: true, disabled: true})),
    },
    {
      title: "Sizes",
      description: "The system's size step — sm, md and lg, the same scale as the fields beside it. md is the default.",
      code: TAMANHOS.map(([size, label]) =>
        `<Switch label="${label}" defaultChecked${size === "md" ? "" : ` size="${size}"`} />`).join("\n"),
      render: () => h("div", {style: stack}, ...TAMANHOS.map(([size, label]) =>
        h(Switch, {key: size, label, defaultChecked: true, ...(size === "md" ? {} : {size})}))),
    },
    {
      title: "Where the switch sits on a long label",
      description: "align: center, the default, centres the switch on the whole block; start puts it at the top, beside the "
        + "first line. It only changes when the text runs to more than one line. The same prop as the native package.",
      code: `<Switch label="Send me the weekly summary of what changed in every project I follow, including the ones I only read." />
<Switch align="start" label="Send me the weekly summary of what changed in every project I follow, including the ones I only read." />`,
      render: () => h("div", {style: {...stack, maxWidth: "min(20rem, 100%)"}},
        h(Switch, {label: "Send me the weekly summary of what changed in every project I follow, including the ones I only read."}),
        h(Switch, {align: "start", label: "Send me the weekly summary of what changed in every project I follow, including the ones I only read."})),
    },
  ],
};
