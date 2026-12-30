import {createElement as h} from "react";
import {BarraDeFormato, HistoricoVivo} from "../_padroes-vivos.mjs";
import {Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator, IconButton,
  Card, SearchField, Button} from "../../../../packages/react/dist/index.js";

const row = {display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--space-2)"};

export default [
  {
    variant: "Horizontal",
    name: "Formatting bar",
    description: "Style and align in named groups, one tab stop for the whole bar.",
    uses: ["Toolbar", "ToolbarGroup", "ToolbarButton", "ToolbarSeparator"],
    code: [
      'const [bold, setBold] = useState(true);',
      'const [italic, setItalic] = useState(false);',
      'const [align, setAlign] = useState("left");',
      '',
      '<Toolbar label="Formatting">',
      '  <ToolbarGroup label="Style">',
      '    <ToolbarButton pressed={bold} onPress={() => setBold(!bold)}>Bold</ToolbarButton>',
      '    <ToolbarButton pressed={italic} onPress={() => setItalic(!italic)}>Italic</ToolbarButton>',
      '  </ToolbarGroup>',
      '  <ToolbarSeparator />',
      '  <ToolbarGroup label="Align">',
      '    <ToolbarButton pressed={align === "left"} onPress={() => setAlign("left")}>Left</ToolbarButton>',
      '    <ToolbarButton pressed={align === "center"} onPress={() => setAlign("center")}>Center</ToolbarButton>',
      '  </ToolbarGroup>',
      '</Toolbar>',
    ].join("\n"),
    render: () => h(BarraDeFormato),
  },
  {
    variant: "Horizontal",
    name: "Table header bar",
    description: "Search on one side, actions on the other — the bar that heads a collection.",
    uses: ["Card", "SearchField", "Toolbar", "ToolbarButton", "IconButton"],
    // Cada botão entra pelo `ToolbarButton` (a reauditoria da Codex da 0.115.1, a mesma causa do AUR-019): solto na barra,
    // ele era uma parada de Tab a mais e as setas não andavam.
    code: [
      '<div className="cluster" style={{justifyContent: "space-between"}}>',
      '  <SearchField placeholder="Filter rows…" />',
      '  <Toolbar label="Table actions">',
      '    <ToolbarButton render={<IconButton icon="funnel" label="Filter" />} />',
      '    <ToolbarButton render={<IconButton icon="download" label="Export" />} />',
      '  </Toolbar>',
      '</div>',
    ].join("\n"),
    render: () => h("div", {style: {...row, justifyContent: "space-between", width: "min(560px,100%)"}},
      h("div", {style: {flex: 1, minWidth: "180px"}}, h(SearchField, {placeholder: "Filter rows…"})),
      h(Toolbar, {label: "Table actions"},
        h(ToolbarButton, {render: h(IconButton, {icon: "funnel", label: "Filter"})}),
        h(ToolbarButton, {render: h(IconButton, {icon: "download", label: "Export"})}))),
  },
  {
    variant: "Vertical",
    name: "Side rail",
    description: "A column of tools beside a canvas: up and down navigate, the separator turns with the axis.",
    uses: ["Toolbar", "ToolbarButton", "IconButton", "ToolbarSeparator"],
    // Cada botão entra pelo `ToolbarButton` (a reauditoria da Codex da 0.115.1, a mesma causa do AUR-019): solto na barra,
    // ele era uma parada de Tab a mais e as setas não andavam.
    code: [
      '<Toolbar orientation="vertical" label="Tools">',
      '  <ToolbarButton render={<IconButton icon="pencil-simple" label="Draw" />} />',
      '  <ToolbarButton render={<IconButton icon="image" label="Place image" />} />',
      '  <ToolbarSeparator />',
      '  <ToolbarButton variant="danger-ghost" render={<IconButton icon="trash" label="Erase" variant="danger-ghost" />} />',
      '</Toolbar>',
    ].join("\n"),
    render: () => h(Toolbar, {orientation: "vertical", label: "Tools"},
      h(ToolbarButton, {render: h(IconButton, {icon: "pencil-simple", label: "Draw"})}),
      h(ToolbarButton, {render: h(IconButton, {icon: "image", label: "Place image"})}),
      h(ToolbarSeparator),
      h(ToolbarButton, {variant: "danger-ghost", render: h(IconButton, {icon: "trash", label: "Erase", variant: "danger-ghost"})})),
  },
  {
    variant: "Horizontal",
    name: "Undo and redo",
    description: "History with the unavailable step kept in place, so the arrows never renumber the set.",
    uses: ["Toolbar", "ToolbarButton"],
    code: [
      'const [step, setStep] = useState(0);',
      'const last = 3;',
      '',
      '<Toolbar label="History">',
      '  <ToolbarButton leadingIcon="arrow-counter-clockwise" disabled={step === 0} onPress={() => setStep(step - 1)}>Undo</ToolbarButton>',
      '  <ToolbarButton leadingIcon="arrow-clockwise" disabled={step === last} onPress={() => setStep(step + 1)}>Redo</ToolbarButton>',
      '</Toolbar>',
    ].join("\n"),
    render: () => h(HistoricoVivo),
  },
];
