// O Chip do nativo no site (bloco 1, o 5-A — 23/10/2026): outro nome do `Badge`, igual em tudo. Todo valor das props do
// tipo em exemplo, com o nome `Chip` no código.
import {createElement as h, useState} from "react";
import {Avatar, Button, Chip, Icon, IconButton, Stack, Switch} from "../../../../packages/native/dist/index.js";
import {cada} from "../_eixos.mjs";

const TONS = ["neutral", "brand", "info", "success", "warning", "danger", "red", "orange", "green", "teal", "cyan", "blue", "violet", "pink"];

const fila = {display: "flex", gap: "var(--space-3)", flexWrap: "wrap", alignItems: "center"};
const empilha = {display: "grid", gap: "var(--space-3)", justifyItems: "start"};

// O fio (lote C3, 11/12/2026), ligado e desligado pela chave, como o app faria numa tela de ajustes.
function ComFio() {
  const [fio, setFio] = useState(true);
  return h("div", {style: empilha},
    h(Switch, {label: "Ring", checked: fio, onCheckedChange: setFio}),
    h("div", {style: fila},
      h(Chip, {tone: "brand", ring: fio}, "Brand"), h(Chip, {tone: "success", ring: fio}, "Paid"),
      h(Chip, {tone: "danger", emphasis: "outline", ring: fio}, "Overdue")));
}

// O zero no canto: com showZero={false} (o padrão) o chip some quando a conta zera; com showZero ele diz "0".
function NoCarrinho() {
  const [itens, setItens] = useState(1);
  return h("div", {style: empilha},
    h("div", {style: fila},
      h(Chip, {anchor: "top-end", count: itens, showZero: false, tone: "danger", emphasis: "solid"},
        h(IconButton, {name: "heart", label: `Saved, ${itens} items`, onPress: () => setItens((n) => n + 1)})),
      h(Chip, {anchor: "top-end", count: itens, showZero: true, tone: "info", emphasis: "solid"},
        h(IconButton, {name: "folder", label: `Folder, ${itens} files`, onPress: () => setItens((n) => n + 1)}))),
    h("div", {style: fila},
      h(Button, {size: "sm", leadingIcon: "plus", onPress: () => setItens((n) => n + 1)}, "Add"),
      h(Button, {size: "sm", appearance: "outline", leadingIcon: "minus", disabled: itens === 0,
        onPress: () => setItens((n) => Math.max(0, n - 1))}, "Remove")));
}

// A miniatura do exemplo: um retrato desenhado aqui mesmo, sem arquivo de fora.
const MINIATURA = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect width="32" height="32" fill="#7C5CC4"/><circle cx="16" cy="12" r="6" fill="#F4F1FB"/><rect x="6" y="21" width="20" height="11" rx="6" fill="#F4F1FB"/></svg>');

export default {
  install: 'import {Chip} from "@aurea-uds/native";',
  api: {
    image: "A round 16 point picture before the label, an address or a require().",
    imageAlt: "What the picture shows, for the screen reader. Empty means decorative.",
    tone: "The color: the six state tones and the eight category colors. Yellow stays the brand's.",
    dot: "A dot before the text. Alone, with nothing to show, the chip becomes the dot.",
    leading: "Content before the text — a glyph, in practice (<Icon name=\"check\" size=\"sm\" />). It is a node, not an icon name, and the slot does not tint what it gets.",
    trailing: "The same, after the text.",
    count: "A number to show instead of children. 0 hides the chip unless showZero.",
    max: "Above this, the chip shows max+ (99+ by default).",
    showZero: "Shows a count of 0 instead of hiding it.",
    fit: "content keeps the chip as wide as its text inside a column. For columns only: in a row it already is.",
    anchor: "Hangs the chip on a corner of children, which becomes the thing it decorates. The number is then decorative for the screen reader: write it in the decorated thing's name.",
  },
  examples: [
    {
      title: "Usage",
      code: `<Chip tone="success">Paid</Chip>
<Chip tone="warning">Pending</Chip>
<Chip tone="danger" emphasis="solid">Overdue</Chip>`,
      render: () => h("div", {style: {display: "flex", gap: "var(--space-3)", flexWrap: "wrap", alignItems: "center"}},
        h(Chip, {tone: "success"}, "Paid"), h(Chip, {tone: "warning"}, "Pending"),
        h(Chip, {tone: "danger", emphasis: "solid"}, "Overdue")),
    },
    cada({titulo: "Tones", descricao: "The state tones and the eight category colors.",
      valores: TONS, codigo: v => `<Chip tone="${v}">${v}</Chip>`, peca: v => h(Chip, {tone: v}, v)}),
    cada({titulo: "Emphasis", descricao: "How loud the tone is: the tinted pill, the contour, or the fill.",
      valores: ["soft", "outline", "solid"], codigo: v => `<Chip tone="info" emphasis="${v}">${v}</Chip>`,
      peca: v => h(Chip, {tone: "info", emphasis: v}, v)}),
    cada({titulo: "Sizes", descricao: "From the small counter to the large pill.",
      valores: ["xs", "sm", "md", "lg"], codigo: v => `<Chip size="${v}">${v}</Chip>`, peca: v => h(Chip, {size: v}, v)}),
    {
      title: "Dot and glyphs",
      description: "dot draws the state dot; leading and trailing take a node, and the color of the glyph is yours.",
      code: `<Chip tone="success" dot>Online</Chip>
<Chip tone="info" leading={<Icon name="check" size="sm" />}>Verified</Chip>
<Chip trailing={<Icon name="caret-down" size="sm" />}>Filter</Chip>
<Chip tone="danger" dot />`,
      render: () => h("div", {style: {display: "flex", gap: "var(--space-3)", flexWrap: "wrap", alignItems: "center"}},
        h(Chip, {tone: "success", dot: true}, "Online"),
        h(Chip, {tone: "info", leading: h(Icon, {name: "check", size: "sm"})}, "Verified"),
        h(Chip, {trailing: h(Icon, {name: "caret-down", size: "sm"})}, "Filter"),
        h(Chip, {tone: "danger", dot: true})),
    },
    {
      title: "Counts",
      description: "count shows a number; above max it shows max+; a count of 0 hides the chip unless showZero.",
      code: `<Chip count={7} />
<Chip count={250} max={99} tone="danger" emphasis="solid" />
<Chip count={0} showZero />`,
      render: () => h("div", {style: {display: "flex", gap: "var(--space-3)", flexWrap: "wrap", alignItems: "center"}},
        h(Chip, {count: 7}), h(Chip, {count: 250, max: 99, tone: "danger", emphasis: "solid"}),
        h(Chip, {count: 0, showZero: true})),
    },
    // Cada um numa coluna do nativo (a `Stack`), que é onde o `fit` muda alguma coisa: nela o `auto` estica.
    cada({titulo: "Width", descricao: "Inside a column, auto stretches with it and fit=\"content\" keeps the chip as wide as its text.",
      valores: ["auto", "content"], estilo: {display: "grid", gap: "var(--space-3)", width: "min(20rem, 100%)"},
      codigo: v => `<Stack>
  <Chip fit="${v}">fit ${v}</Chip>
</Stack>`, peca: v => h(Stack, null, h(Chip, {fit: v}, `fit ${v}`))}),
    cada({titulo: "On a corner", descricao: "anchor hangs the chip on a corner of what it decorates; the count goes in that thing's name.",
      valores: ["top-end", "top-start", "bottom-end", "bottom-start"], estilo: {display: "flex", gap: "var(--space-10)", flexWrap: "wrap", padding: "var(--space-3)"},
      codigo: v => `<Chip anchor="${v}" count={3} tone="danger" emphasis="solid">\n  <IconButton name="bell" label="Notifications, 3 new" />\n</Chip>`,
      peca: v => h(Chip, {anchor: v, count: 3, tone: "danger", emphasis: "solid"},
        h(IconButton, {name: "bell", label: `Notifications, 3 new (${v})`}))}),
    cada({titulo: "Round targets", descricao: "anchorShape says what is under the chip: circle puts it on the rim of a round picture; square (the default) sits on the corner.",
      valores: ["square", "circle"], estilo: {display: "flex", gap: "var(--space-10)", flexWrap: "wrap", padding: "var(--space-3)"},
      codigo: v => `<Chip anchor="bottom-end" anchorShape="${v}" tone="success" dot>\n  <Avatar fallback="AL" alt="Ana Lima, online" />\n</Chip>`,
      peca: v => h(Chip, {anchor: "bottom-end", anchorShape: v, tone: "success", dot: true}, h(Avatar, {fallback: "AL", alt: `Ana Lima, online (${v})`}))}),
    {
      title: "Counting down to zero",
      description: "On a corner, a count of 0 hides the chip — showZero={false} is the default. With showZero it says 0. Remove until it reaches zero.",
      code: `const [items, setItems] = useState(1);
<Chip anchor="top-end" count={items} showZero={false} tone="danger" emphasis="solid">
  <IconButton name="heart" label={\`Saved, \${items} items\`} onPress={() => setItems((n) => n + 1)} />
</Chip>
<Chip anchor="top-end" count={items} showZero tone="info" emphasis="solid">
  <IconButton name="folder" label={\`Folder, \${items} files\`} onPress={() => setItems((n) => n + 1)} />
</Chip>
<Button size="sm" leadingIcon="plus" onPress={() => setItems((n) => n + 1)}>Add</Button>
<Button size="sm" appearance="outline" leadingIcon="minus" disabled={items === 0}
  onPress={() => setItems((n) => Math.max(0, n - 1))}>Remove</Button>`,
      render: () => h(NoCarrinho),
    },
    {
      title: "ring — a finish",
      description: "A finish the app chooses, the same as the Badge: the tone at 30% around a chip that is not solid, inside the edge, so the size never changes.",
      code: `const [ring, setRing] = useState(true);
<Switch label="Ring" checked={ring} onCheckedChange={setRing} />
<Chip tone="brand" ring={ring}>Brand</Chip>
<Chip tone="success" ring={ring}>Paid</Chip>
<Chip tone="danger" emphasis="outline" ring={ring}>Overdue</Chip>`,
      render: () => h(ComFio),
    },
    {
      title: "Hidden for now",
      description: "invisible hides the chip on the corner without moving what it decorates — while the count loads, say.",
      code: `<Chip anchor="top-end" count={3} invisible>
  <IconButton name="bell" label="Notifications" />
</Chip>`,
      // A peça não estica (alignSelf do nativo): a `div` a deixa no meio da caixa.
      render: () => h("div", null, h(Chip, {anchor: "top-end", count: 3, invisible: true}, h(IconButton, {name: "bell", label: "Notifications"}))),
    },
    cada({titulo: "Work states", descricao: "running is the information blue, paused the warning, review the violet and offline a dimmed grey.",
      valores: ["running", "paused", "review", "offline"],
      codigo: v => `<Chip tone="${v}" dot>${v}</Chip>`, peca: v => h(Chip, {tone: v, dot: true}, v)}),
    cada({titulo: "Flat", descricao: "The same as soft: no component draws an outline.", valores: ["flat"],
      codigo: v => `<Chip tone="success" emphasis="${v}">${v}</Chip>`, peca: v => h(Chip, {tone: "success", emphasis: v}, v)}),
    {
      title: "With an image",
      description: "A 16 point round picture before the label.",
      code: `<Chip image={photoUrl} imageAlt="Ana Souza">Ana Souza</Chip>`,
      render: () => h(Chip, {image: MINIATURA, imageAlt: "Ana Souza"}, "Ana Souza"),
    },
  ],
};
