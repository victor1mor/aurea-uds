import {createElement as h} from "react";
import {IconButton, ButtonGroup, Card, Badge, Toolbar, ToolbarButton, ToolbarSeparator, Toggle} from "../../../../packages/react/dist/index.js";

const row = {display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--space-2)"};
const between = {...row, justifyContent: "space-between", width: "min(420px,100%)"};

export default [
  {
    variant: "Ghost",
    name: "Row actions",
    description: "The trio at the end of a table row: open, edit, delete — quiet until the row matters.",
    uses: ["ButtonGroup", "IconButton"],
    code: [
      '<ButtonGroup label="Row actions">',
      '  <IconButton icon="eye" label="Open" />',
      '  <IconButton icon="pencil-simple" label="Edit" />',
      '  <IconButton icon="trash" label="Delete" variant="danger-ghost" />',
      '</ButtonGroup>',
    ].join("\n"),
    render: () => h(ButtonGroup, {label: "Row actions"},
      h(IconButton, {icon: "eye", label: "Open"}),
      h(IconButton, {icon: "pencil-simple", label: "Edit"}),
      h(IconButton, {icon: "trash", label: "Delete", variant: "danger-ghost"})),
  },
  {
    variant: "Ghost",
    name: "Card header action",
    description: "One glyph in the corner of a surface: the title keeps the space, the action keeps the reach.",
    uses: ["Card", "IconButton", "Badge"],
    code: [
      '<Card>',
      '  <div className="cluster" style={{justifyContent: "space-between"}}>',
      '    <strong>Webhooks <Badge>3</Badge></strong>',
      '    <IconButton icon="plus" label="New webhook" />',
      '  </div>',
      '</Card>',
    ].join("\n"),
    render: () => h("div", {style: {width: "min(420px,100%)"}},
      h(Card, null, h("div", {style: between},
        h("strong", null, "Webhooks ", h(Badge, null, "3")),
        h(IconButton, {icon: "plus", label: "New webhook"})))),
  },
  {
    variant: "Toggle",
    name: "Starred row",
    description: "State that survives the click is a Toggle with only an icon: aria-pressed keeps it visible and audible.",
    uses: ["Toggle"],
    // o código mostra o estado que o clique troca (06/11/2026), como o exemplo vivo faz
    code: ['const [starred, setStarred] = useState(true);', '',
      '<Toggle icon="star" label="Star this row" variant="ghost" pressed={starred} onPressedChange={setStarred} />'].join("\n"),
    render: () => h("div", {style: row},
      h(Toggle, {icon: "star", label: "Star this row", variant: "ghost", defaultPressed: true}),
      h(Toggle, {icon: "star", label: "Star this row", variant: "ghost"})),
  },
  {
    variant: "Outline",
    name: "Canvas controls",
    description: "Zoom and fit in a toolbar: one tab stop for the set, a name for each glyph.",
    uses: ["Toolbar", "ToolbarButton", "IconButton", "ToolbarSeparator"],
    // Cada botão entra pelo `ToolbarButton` (a reauditoria da Codex da 0.115.1, a mesma causa do AUR-019): solto na barra,
    // ele era uma parada de Tab a mais e as setas não andavam.
    code: [
      '<Toolbar label="Canvas">',
      '  <ToolbarButton variant="outline" render={<IconButton icon="magnifying-glass-plus" label="Zoom in" variant="outline" />} />',
      '  <ToolbarButton variant="outline" render={<IconButton icon="magnifying-glass-minus" label="Zoom out" variant="outline" />} />',
      '  <ToolbarSeparator />',
      '  <ToolbarButton variant="outline" render={<IconButton icon="arrows-in-simple" label="Fit to screen" variant="outline" />} />',
      '</Toolbar>',
    ].join("\n"),
    render: () => h(Toolbar, {label: "Canvas"},
      h(ToolbarButton, {variant: "outline", render: h(IconButton, {icon: "magnifying-glass-plus", label: "Zoom in", variant: "outline"})}),
      h(ToolbarButton, {variant: "outline", render: h(IconButton, {icon: "magnifying-glass-minus", label: "Zoom out", variant: "outline"})}),
      h(ToolbarSeparator),
      h(ToolbarButton, {variant: "outline", render: h(IconButton, {icon: "arrows-in-simple", label: "Fit to screen", variant: "outline"})})),
  },
  {
    variant: "Danger",
    name: "Dismiss a banner",
    description: "The close of a notice: destructive ghost, so removing is available without being the point.",
    uses: ["IconButton"],
    code: '<Card>\n  <span>A new version is available.</span>\n  <IconButton icon="x" label="Dismiss" variant="ghost" size="sm" />\n</Card>',
    render: () => h(Card, {style: between}, h("span", null, "A new version is available."),
      h(IconButton, {icon: "x", label: "Dismiss", variant: "ghost", size: "sm"})),
  },
];
