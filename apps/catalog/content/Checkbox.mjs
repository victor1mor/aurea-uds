import {createElement as h, useState} from "react";
import {Checkbox} from "../../../packages/react/dist/index.js";

// `maxWidth`, e não `width` (21/10/2026): a caixa encolhe até a peça e o painel a centraliza, como na referência. Com
// `width`, o texto curto ficava encostado à esquerda de uma caixa de 460 (o Victor apontou).
const stack = {display: "grid", gap: "var(--space-3)", maxWidth: "min(460px, 100%)"};
// Os três tamanhos, cada um com o nome próprio: o código e o desenho saem desta lista.
const TAMANHOS = [["sm", "Compact rows"], ["md", "Comfortable rows"], ["lg", "Spacious rows"]];

// D-00 (0.64.0): o "selecionar todos" que funciona — meio-marcado quando só parte está escolhida.
const LINHAS = ["Ingest", "Embed", "Index"];
function SelecionarTodos() {
  const [marcadas, setMarcadas] = useState(["Ingest"]);
  const todas = marcadas.length === LINHAS.length;
  return h("div", {style: stack},
    h(Checkbox, {label: "Select all", checked: todas, indeterminate: marcadas.length > 0 && !todas,
      onChange: () => setMarcadas(todas ? [] : LINHAS)}),
    ...LINHAS.map((l) => h("div", {key: l, style: {paddingInlineStart: "var(--space-6)"}},
      h(Checkbox, {label: l, checked: marcadas.includes(l),
        onChange: () => setMarcadas((m) => (m.includes(l) ? m.filter((x) => x !== l) : [...m, l]))}))));
}

// O valor, e não o evento: a frase acompanha a caixa.
function Resumo() {
  const [liga, setLiga] = useState(true);
  return h("div", {style: stack},
    h(Checkbox, {label: "Weekly digest", checked: liga, onCheckedChange: setLiga}),
    h("p", {className: "muted", style: {margin: 0}}, liga ? "We send it on Mondays." : "No digest."));
}

export default {
  description:
    "Checkbox is a yes-or-no that waits: it changes a value the form will submit later. A Switch " +
    "applies immediately — that is the whole difference, and it decides which one you want. The " +
    "label is required and lives inside the <label>, so the entire row is the target, not a 16px box.",

  install: 'import {Checkbox} from "@aurea-uds/react";',

  features: [
    "The label is part of the target: clicking the words toggles it, which matters on a phone.",
    "description adds a second line for the consequence, without inflating the label.",
    "labelHidden keeps the name for the screen reader and takes it off screen — for a selection column.",
    "indeterminate draws a dash for a group with some selected, and a screen reader hears \"mixed\".",
    "Checkbox waits for submit; Switch applies now. Pick by the moment of effect, not by the look.",
  ],

  examples: [
    {
      title: "With description",
      description: "The label says what it is; the description says what happens if you tick it.",
      code: [
        '<Checkbox label="Public workspace"',
        '  description="Anyone with the link can read it." />',
      ].join("\n"),
      render: () => h("div", {style: stack},
        h(Checkbox, {label: "Public workspace", description: "Anyone with the link can read it."})),
    },
    {
      title: "A list of options",
      description: "Many-of-many. Each one is independent — for one-of-many use Radio.",
      code: [
        '<Checkbox label="Email" defaultChecked />',
        '<Checkbox label="Push" />',
        '<Checkbox label="Weekly digest" defaultChecked />',
      ].join("\n"),
      render: () => h("div", {style: stack},
        h(Checkbox, {label: "Email", defaultChecked: true}),
        h(Checkbox, {label: "Push"}),
        h(Checkbox, {label: "Weekly digest", defaultChecked: true})),
    },
    {
      title: "Hidden label",
      description: "A table selection column: the per-row name stays for the reader, off screen, so the column stays narrow.",
      code: '<Checkbox label="Select Analyst" labelHidden />',
      render: () => h("div", {style: {display: "flex", gap: "var(--space-3)"}},
        h(Checkbox, {label: "Select row one", labelHidden: true, defaultChecked: true}),
        h(Checkbox, {label: "Select row two", labelHidden: true}),
        h(Checkbox, {label: "Select row three", labelHidden: true})),
    },
    {
      title: "Indeterminate",
      description: "Some, not all: the box shows a dash and a screen reader hears \"mixed\". The app decides — a click " +
        "checks or clears it, and the app says whether it stays indeterminate.",
      code: `const rows = ["Ingest", "Embed", "Index"];
const [selected, setSelected] = useState(["Ingest"]);
const all = selected.length === rows.length;

<Checkbox label="Select all" checked={all}
  indeterminate={selected.length > 0 && !all}
  onChange={() => setSelected(all ? [] : rows)} />`,
      render: () => h(SelecionarTodos),
    },
    {
      title: "Disabled",
      description: "Unavailable but still readable — the reason belongs somewhere on the screen.",
      code: [
        '<Checkbox label="Audit log" disabled />',
        '<Checkbox label="SSO" defaultChecked disabled />',
      ].join("\n"),
      render: () => h("div", {style: stack},
        h(Checkbox, {label: "Audit log", description: "Available on the Scale plan.", disabled: true}),
        h(Checkbox, {label: "SSO", defaultChecked: true, disabled: true})),
    },
    {
      title: "Sizes",
      description: "The system's size step — sm, md and lg, the same scale as the fields beside it. md is the default.",
      code: TAMANHOS.map(([size, label]) =>
        `<Checkbox label="${label}" defaultChecked${size === "md" ? "" : ` size="${size}"`} />`).join("\n"),
      render: () => h("div", {style: stack}, ...TAMANHOS.map(([size, label]) =>
        h(Checkbox, {key: size, label, defaultChecked: true, ...(size === "md" ? {} : {size})}))),
    },
    {
      title: "Pill",
      description: "variant=\"pill\" puts a capsule around the box and the label — the whole capsule is the target, 44 " +
        "tall (36 with size=\"md\"). tone=\"success\" turns a checked one green: done.",
      code: [
        '<Checkbox variant="pill" label="Mark as done" />',
        '<Checkbox variant="pill" tone="success" label="Done" defaultChecked />',
        '<Checkbox variant="pill" size="md" label="Smaller" />',
      ].join("\n"),
      render: () => h("div", {style: {display: "flex", flexWrap: "wrap", gap: "var(--space-3)", alignItems: "center"}},
        h(Checkbox, {variant: "pill", label: "Mark as done"}),
        h(Checkbox, {variant: "pill", tone: "success", label: "Done", defaultChecked: true}),
        h(Checkbox, {variant: "pill", size: "md", label: "Smaller"})),
    },
    {
      title: "Where the box sits on a long label",
      description: "align: start, the default on the web, centres the box on the first line; center centres it on the whole "
        + "block. It only changes when the text runs to more than one line. The same prop as the native package.",
      code: `<Checkbox label="Send me the weekly summary of what changed in every project I follow, including the ones I only read." />
<Checkbox align="center" label="Send me the weekly summary of what changed in every project I follow, including the ones I only read." />`,
      render: () => h("div", {style: {...stack, maxWidth: "min(20rem, 100%)"}},
        h(Checkbox, {label: "Send me the weekly summary of what changed in every project I follow, including the ones I only read."}),
        h(Checkbox, {align: "center", label: "Send me the weekly summary of what changed in every project I follow, including the ones I only read."})),
    },
    {
      title: "The value, not the event",
      description: "onCheckedChange receives true or false — the same name as Switch and React Native. onChange still receives the input event.",
      code: `const [digest, setDigest] = useState(true);

<Checkbox label="Weekly digest" checked={digest} onCheckedChange={setDigest} />
<p className="muted">{digest ? "We send it on Mondays." : "No digest."}</p>`,
      render: () => h(Resumo),
    },
  ],
};
