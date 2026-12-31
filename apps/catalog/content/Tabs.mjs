import {createElement as h} from "react";
import {Tabs} from "../../../packages/react/dist/index.js";
import {ComValor} from "./_estado.mjs";
// Auditoria Codex, lote C2, grupo W8 (11/12/2026): as abas que param nas pontas, funcionando.
import {AbasSemVolta} from "./_avisos-vivos.mjs";

const wide = {width: "100%", maxWidth: "var(--demo-limite, 32rem)"};
const ABAS = [
  {id: "overview", label: "Overview", content: "One number per row."},
  {id: "detail", label: "Detail", content: "Every row, unaggregated."},
  {id: "history", label: "History", content: "What changed, and when."},
];

export default {
  description:
    "Tabs switch between views of the same thing. The arrows move between tabs, and the panel " +
    "follows. Two looks: the capsule track, and the secondary tabs with a " +
    "line under them.",

  install: 'import {Tabs} from "@aurea-uds/react";',

  features: [
    "The track has 4 of padding; each tab is 32 high, 16 on each side, medium weight.",
    "The chosen tab is the raised capsule; in the secondary look, the Aurea selected line.",
    "orientation=\"vertical\" stacks the tabs beside the panel; panel=\"plain\" removes the box.",
    "activateOnFocus switches as the arrow moves; turn it off when a panel costs a network call.",
  ],

  examples: [
    {
      title: "Default",
      description: "The capsule track.",
      code: `const [tab, setTab] = useState("overview");
const tabs = [
  {id: "overview", label: "Overview", content: "One number per row."},
  {id: "detail", label: "Detail", content: "Every row, unaggregated."},
  {id: "history", label: "History", content: "What changed, and when."},
];

<Tabs label="Report" value={tab} onValueChange={setTab} tabs={tabs} />`,
      render: () => h("div", {style: wide}, h(ComValor, {componente: Tabs, label: "Report", value: "overview", tabs: ABAS})),
    },
    {
      title: "Secondary",
      description: "No track: a line under the list, and the chosen tab marked by the selected line.",
      code: '<Tabs variant="secondary" label="Report" value={tab} onValueChange={setTab} tabs={tabs} panel="plain" />',
      render: () => h("div", {style: wide}, h(ComValor, {componente: Tabs, variant: "secondary", label: "Report secondary", value: "detail", tabs: ABAS, panel: "plain"})),
    },
    {
      title: "A tab you cannot choose",
      description: "disabled on a tab dims it and it does not open; the arrows still reach it, so it can be found. With the pointer over a tab that is not chosen, its label takes the text color.",
      code: '<Tabs label="Report" value={tab} onValueChange={setTab} tabs={[...tabs, {id: "archive", label: "Archive", content: "…", disabled: true}]} />',
      render: () => h("div", {style: wide}, h(ComValor, {componente: Tabs, label: "Report with an unavailable tab", value: "overview",
        tabs: [...ABAS, {id: "archive", label: "Archive", content: "Not available yet.", disabled: true}]})),
    },
    {
      title: "Where the row sits",
      description: "justify places the row of tabs when it fits on the line: start (the default), center or end. Only on "
        + "the capsule row — the secondary row fills the line. The same prop as the native package.",
      code: ["start", "center", "end"].map(v => `<Tabs justify="${v}" label="Report" value={tab} onValueChange={setTab} tabs={tabs} />`).join("\n"),
      render: () => h("div", {style: {...wide, display: "grid", gap: "var(--space-6)"}},
        ...["start", "center", "end"].map(v => h(ComValor, {key: v, componente: Tabs, justify: v, label: `Report, ${v}`, value: "overview", tabs: ABAS}))),
    },
      // Auditoria Codex, lote C2, grupo W8 (11/12/2026): o exemplo que funciona como num app.
      {
        title: "Arrows that stop at the ends",
        description: "loopFocus={false}: on the last tab the right arrow stays there, instead of going back to the first — for steps that have an order. Click a tab and use the arrows; turn the switch on to wrap around.",
        code: `const [tab, setTab] = useState("account");
const [wrap, setWrap] = useState(false);

<Tabs label="Sign-up steps" value={tab} onValueChange={setTab} tabs={steps} loopFocus={wrap} />
<Switch label="Wrap around at the ends" checked={wrap} onCheckedChange={setWrap} />`,
        render: () => h(AbasSemVolta),
      },
  ],
};
