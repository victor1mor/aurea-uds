import {createElement as h} from "react";
import {IconButton, Tooltip, ButtonGroup, Toggle} from "../../../packages/react/dist/index.js";
import {cada} from "./_eixos.mjs";
// Auditoria Codex, lote C, grupo W2 (11/12/2026): o link, o largo e os acabamentos, funcionando.
import {LeitorDeIcones, BarraDeAnexos, AcabamentosDosIcones, DESCRICAO_DO_LEITOR} from "./_botoes-vivos.mjs";

// A fileira que quebra centraliza cada linha, como a do `_eixos.mjs` (bloco 1, 23/10/2026).
const row = {display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "var(--space-2)"};

export default {
  description:
    "IconButton is a Button whose whole label is a glyph. The `label` prop is required and " +
    "becomes the accessible name — an icon carries no text, so without it the control is mute " +
    "to a screen reader. That requirement is the reason this component exists instead of a " +
    "Button you happen to fill with an Icon.",

  install: 'import {IconButton} from "@aurea-uds/react";',

  features: [
    "label is required, not optional: the API refuses to let you ship a nameless control.",
    "Square target — the width follows the same density token as the height, at every size.",
    "Softly squared, not pill: a round-ended square would read as a dot next to a text button.",
    "Every Button variant and state applies, including loading and href.",
    "Pair it with Tooltip when the glyph alone is not obvious; the tooltip repeats the label.",
  ],

  examples: [
    {
      title: "Variants",
      description: "Ghost by default so a row of them stays quiet; the loud ones are for a single action.",
      code: [
        '<IconButton icon="pencil-simple" label="Edit" />',
        '<IconButton icon="copy" label="Duplicate" variant="outline" />',
        '<IconButton icon="gear" label="Settings" variant="secondary" />',
        '<IconButton icon="trash" label="Delete" variant="danger-ghost" />',
      ].join("\n"),
      render: () => h("div", {style: row},
        h(IconButton, {icon: "pencil-simple", label: "Edit"}),
        h(IconButton, {icon: "copy", label: "Duplicate", variant: "outline"}),
        h(IconButton, {icon: "gear", label: "Settings", variant: "secondary"}),
        h(IconButton, {icon: "trash", label: "Delete", variant: "danger-ghost"})),
    },
    {
      title: "Sizes",
      description: "Five square targets. The glyph keeps its own scale; the box grows with the density token.",
      code: [
        '<IconButton icon="plus" label="Add" size="xs" />',
        '<IconButton icon="plus" label="Add" size="sm" />',
        '<IconButton icon="plus" label="Add" />',
        '<IconButton icon="plus" label="Add" size="lg" />',
        '<IconButton icon="plus" label="Add" size="xl" />',
      ].join("\n"),
      render: () => h("div", {style: row},
        h(IconButton, {icon: "plus", label: "Add extra small", size: "xs", variant: "secondary"}),
        h(IconButton, {icon: "plus", label: "Add small", size: "sm", variant: "secondary"}),
        h(IconButton, {icon: "plus", label: "Add medium", variant: "secondary"}),
        h(IconButton, {icon: "plus", label: "Add large", size: "lg", variant: "secondary"}),
        h(IconButton, {icon: "plus", label: "Add extra large", size: "xl", variant: "secondary"})),
    },
    {
      title: "With tooltip",
      description: "When the glyph is not self-evident, the tooltip says the same words as the label — never different ones. Point at the button, or reach it with Tab, to see the balloon.",
      code: [
        '<Tooltip content="Duplicate">',
        '  <IconButton icon="copy" label="Duplicate" />',
        '</Tooltip>',
      ].join("\n"),
      // O balão não sai em HTML estático (portal + hover), mas o DISPARADOR sai — e é ele que a
      // página precisa mostrar. `render: null` deixava a caixa vazia, que é a mesma falha que o
      // Combobox e o FileInput tinham: preview ausente lido como "componente quebrado".
      render: () => h("div", {style: row},
        h(Tooltip, {content: "Duplicate"}, h(IconButton, {icon: "copy", label: "Duplicate"}))),
    },
    {
      title: "Toggle",
      description: "An icon button that stays on (a pinned view, a muted channel, a starred row) is a Toggle with only an icon.",
      code: [
        '<Toggle icon="star" label="Star" variant="ghost" defaultPressed />',
        '<Toggle icon="push-pin" label="Pin" variant="ghost" />',
      ].join("\n"),
      render: () => h("div", {style: row},
        h(Toggle, {icon: "star", label: "Star", variant: "ghost", defaultPressed: true}),
        h(Toggle, {icon: "push-pin", label: "Pin", variant: "ghost"})),
    },
    {
      title: "Loading and disabled",
      description: "Busy replaces the glyph with the spinner and sets aria-busy; disabled keeps the target in place.",
      code: [
        '<IconButton icon="floppy-disk" label="Save" loading />',
        '<IconButton icon="floppy-disk" label="Save" disabled />',
      ].join("\n"),
      render: () => h("div", {style: row},
        h(IconButton, {icon: "floppy-disk", label: "Saving", loading: true, variant: "secondary"}),
        h(IconButton, {icon: "floppy-disk", label: "Save", disabled: true, variant: "secondary"})),
    },
    {
      title: "Row of actions",
      description: "Grouped, they get one accessible name for the set — the classic end of a table row.",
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
      cada({titulo: "Appearances", descricao: "How much weight the circle carries, from the fill to the bare glyph. nav is the navigation item.",
        valores: ["solid", "soft", "outline", "ghost", "link", "nav"], estilo: row,
        codigo: v => `<IconButton icon="star" label="Appearance ${v}" appearance="${v}" />`,
        peca: v => h(IconButton, {icon: "star", label: `Appearance ${v}`, appearance: v})}),
      cada({titulo: "Tones", descricao: "What the color means; every tone works with every appearance. Here, solid.",
        valores: ["neutral", "brand", "info", "success", "warning", "danger"], estilo: row,
        codigo: v => `<IconButton icon="star" label="Tone ${v}" appearance="solid" tone="${v}" />`,
        peca: v => h(IconButton, {icon: "star", label: `Tone ${v}`, appearance: "solid", tone: v})}),
      cada({titulo: "Every shortcut", descricao: "variant is the short name for an (appearance, tone) pair — the same list as Button.",
        valores: ["primary", "secondary", "tertiary", "outline", "ghost", "link", "nav", "primary-outline", "primary-ghost", "link-primary", "danger", "danger-soft", "danger-outline", "danger-ghost", "link-danger"], estilo: row,
        codigo: v => `<IconButton icon="star" label="Variant ${v}" variant="${v}" />`,
        peca: v => h(IconButton, {icon: "star", label: `Variant ${v}`, variant: v})}),
      cada({titulo: "Every size", descricao: "The control scale; on a touch screen every size keeps a 44 target.",
        valores: ["xs", "sm", "md", "lg", "xl"], estilo: row,
        codigo: v => `<IconButton icon="star" label="Size ${v}" size="${v}" variant="secondary" />`,
        peca: v => h(IconButton, {icon: "star", label: `Size ${v}`, size: v, variant: "secondary"})}),
      {
        title: "Finishes",
        description: "The Button's finishes, chosen by the app: glow under the primary one, ring around a soft-filled one.",
        code: '<IconButton icon="plus" label="Add" variant="primary" glow />\n<IconButton icon="star" label="Favorite" appearance="soft" tone="brand" ring />',
        render: () => h("div", {style: row},
          h(IconButton, {icon: "plus", label: "Add", variant: "primary", glow: true}),
          h(IconButton, {icon: "star", label: "Favorite", appearance: "soft", tone: "brand", ring: true})),
      },
      {
        title: "Finishes for a whole area",
        description: "data-glow and data-ring on a container turn a finish on for every button inside; the button with "
          + "its own prop wins, so glow={false} or ring={false} keeps one out. quiet mutes the glyph. Press the buttons "
          + "and flip the switches.",
        code: `const [glow, setGlow] = useState(true);
const [ring, setRing] = useState(true);

<Cluster data-glow={String(glow)} data-ring={String(ring)}>
  <IconButton variant="primary" icon="plus" label="Add" onPress={add} />
  <IconButton appearance="soft" tone="brand" icon="star" label="Favorite" onPress={favorite} />
  <IconButton appearance="soft" tone="brand" ring={false} icon="bell" label="Alerts" onPress={alerts} />
  <IconButton variant="primary" glow={false} icon="check" label="Done" onPress={done} />
  <IconButton quiet icon="gear" label="Settings" onPress={openSettings} />
</Cluster>
<Switch label="Glow in the area" checked={glow} onCheckedChange={setGlow} />
<Switch label="Ring in the area" checked={ring} onCheckedChange={setRing} />`,
        render: () => h(AcabamentosDosIcones),
      },
      {
        title: "Wide icon buttons",
        description: "grow shares a row equally between icon buttons, and fullWidth takes the whole line — the attach "
          + "row and the send button of a chat on a phone. The glyph stays in the middle. Press them.",
        code: `const [last, setLast] = useState("Nothing attached yet.");

<Card>
  <Stack gap="normal">
    <Text color="muted">{last}</Text>
    <Cluster>
      <IconButton grow variant="secondary" icon="camera" label="Take a photo" onPress={() => setLast("Camera opened.")} />
      <IconButton grow variant="secondary" icon="image" label="Pick an image" onPress={() => setLast("Gallery opened.")} />
      <IconButton grow variant="secondary" icon="microphone" label="Record audio" onPress={() => setLast("Recording…")} />
    </Cluster>
    <IconButton fullWidth variant="primary" icon="paper-plane-tilt" label="Send" onPress={() => setLast("Sent.")} />
  </Stack>
</Card>`,
        render: () => h(BarraDeAnexos),
      },
      {
        title: "Where a link opens",
        description: DESCRICAO_DO_LEITOR,
        code: `const [save, setSave] = useState(true);
const next = "?page=2";

<Cluster>
  <IconButton href={next} target="_self" icon="caret-right" label="Next page" />
  <IconButton href={next} target="_blank" icon="arrow-square-out" label="In a new tab" />
  <IconButton href={next} target="_parent" icon="arrow-up-left" label="On the page around" />
  <IconButton href={next} target="_top" icon="arrows-out" label="In the whole window" />
  <IconButton href="../llms.txt" target="_blank" download={save} icon="download-simple" label="The docs as text" />
</Cluster>
<Switch label="Save the file instead of opening it" checked={save} onCheckedChange={setSave} />`,
        embed: true,
        render: () => h(LeitorDeIcones),
      },
  ],
};
