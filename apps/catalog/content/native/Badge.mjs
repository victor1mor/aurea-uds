// O Badge do nativo no site (bloco 1, o 5-A — 23/10/2026). Todo valor das props do tipo em exemplo.
import {createElement as h, useRef, useState} from "react";
import {Avatar, Badge, Button, IconButton, Stack, Switch} from "../../../../packages/native/dist/index.js";
import {cada} from "../_eixos.mjs";

const TONS = ["neutral", "brand", "info", "success", "warning", "danger", "red", "orange", "green", "teal", "cyan", "blue", "violet", "pink"];

const fila = {display: "flex", gap: "var(--space-3)", flexWrap: "wrap", alignItems: "center"};

// O ponto (lote C3, 11/12/2026): a presença troca com a chave. Sem texto, o selo vira o ponto — aqui preso à foto, que diz
// o estado ao leitor de tela (o selo preso é desenho).
function Presenca() {
  const [online, setOnline] = useState(true);
  const tom = online ? "success" : "neutral";
  return h("div", {style: {display: "grid", gap: "var(--space-3)", justifyItems: "start"}},
    h(Switch, {label: "Online", checked: online, onCheckedChange: setOnline}),
    h("div", {style: fila},
      h(Badge, {tone: tom, dot: true}, online ? "Online" : "Away"),
      h(Badge, {anchor: "bottom-end", anchorShape: "circle", tone: tom, dot: true},
        h(Avatar, {fallback: "AL", alt: online ? "Ana Lima, online" : "Ana Lima, away"}))));
}

// O zero (o selo preso): com showZero={false} (o padrão) o selo some quando a caixa esvazia; com showZero ele diz "0".
function Caixa() {
  const [novas, setNovas] = useState(2);
  return h("div", {style: {display: "grid", gap: "var(--space-3)", justifyItems: "start"}},
    h("div", {style: fila},
      h(Badge, {anchor: "top-end", count: novas, showZero: false, tone: "danger", emphasis: "solid"},
        h(IconButton, {name: "bell", label: `Notifications, ${novas} new`, onPress: () => setNovas(0)})),
      h(Badge, {anchor: "top-end", count: novas, showZero: true, tone: "info", emphasis: "solid"},
        h(IconButton, {name: "envelope-simple", label: `Inbox, ${novas} unread`, onPress: () => setNovas(0)}))),
    h("div", {style: fila},
      h(Button, {size: "sm", onPress: () => setNovas((n) => n + 1)}, "New message"),
      h(Button, {size: "sm", appearance: "outline", onPress: () => setNovas(0)}, "Read all")));
}

// Escondido enquanto a contagem carrega: o selo some sem mover o sino.
function Carregando() {
  const [carregando, setCarregando] = useState(false);
  const relogio = useRef(null);
  const atualizar = () => { setCarregando(true); clearTimeout(relogio.current); relogio.current = setTimeout(() => setCarregando(false), 1500); };
  // Uma largura fixa, com a fila no começo dela (a reauditoria de 14/12/2026): o "Refresh" vira "Refreshing", fica mais
  // largo, e numa fila centralizada levava o botão da carta 21 para o lado — o exemplo promete que ele não se move.
  return h("div", {style: {...fila, width: "min(16rem, 100%)", justifyContent: "flex-start"}},
    h(Badge, {anchor: "top-end", count: 4, invisible: carregando, tone: "danger", emphasis: "solid"},
      h(IconButton, {name: "envelope-simple", label: carregando ? "Mail, counting" : "Mail, 4 new", onPress: atualizar})),
    h(Button, {size: "sm", appearance: "outline", loading: carregando, onPress: atualizar}, carregando ? "Refreshing" : "Refresh"));
}

// A miniatura do exemplo: um retrato desenhado aqui mesmo, sem arquivo de fora.
const MINIATURA = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect width="32" height="32" fill="#7C5CC4"/><circle cx="16" cy="12" r="6" fill="#F4F1FB"/><rect x="6" y="21" width="20" height="11" rx="6" fill="#F4F1FB"/></svg>');

export default {
  install: 'import {Badge} from "@aurea-uds/native";',
  api: {
    image: "A round 16 point picture before the label, an address or a require().",
    imageAlt: "What the picture shows, for the screen reader. Empty means decorative.",
  },
  examples: [
    {
      title: "Usage",
      code: `<Badge tone="success">Paid</Badge>
<Badge tone="warning">Pending</Badge>
<Badge tone="danger" emphasis="solid">Overdue</Badge>`,
      render: () => h("div", {style: {display: "flex", gap: "var(--space-3)", flexWrap: "wrap", alignItems: "center"}},
        h(Badge, {tone: "success"}, "Paid"), h(Badge, {tone: "warning"}, "Pending"),
        h(Badge, {tone: "danger", emphasis: "solid"}, "Overdue")),
    },
    cada({titulo: "Tones", descricao: "The state tones and the eight category colors; yellow stays the brand's.",
      valores: TONS, codigo: v => `<Badge tone="${v}">${v}</Badge>`, peca: v => h(Badge, {tone: v}, v)}),
    cada({titulo: "Emphasis", descricao: "How loud the tone is: the tinted pill, the contour, or the fill.",
      valores: ["soft", "outline", "solid"], codigo: v => `<Badge tone="success" emphasis="${v}">${v}</Badge>`,
      peca: v => h(Badge, {tone: "success", emphasis: v}, v)}),
    cada({titulo: "Sizes", descricao: "From the small counter to the large pill.",
      valores: ["xs", "sm", "md", "lg"], codigo: v => `<Badge size="${v}">${v}</Badge>`, peca: v => h(Badge, {size: v}, v)}),
    // Numa coluna que ESTICA o que tem dentro (a de um cartão): numa que encolhe, os dois saíam iguais (achado do grupo 2).
    cada({titulo: "Width", descricao: "Inside a column that stretches its children, auto follows the column and fit=\"content\" keeps the badge as wide as its text.",
      valores: ["auto", "content"], estilo: {display: "grid", gap: "var(--space-3)", width: "min(20rem, 100%)"},
      codigo: v => `<Stack>\n  <Badge fit="${v}">fit ${v}</Badge>\n</Stack>`, peca: v => h(Stack, null, h(Badge, {fit: v}, `fit ${v}`))}),
    // O glifo do `IconButton` do nativo é `name`, não `icon` (com `icon`, o sino não aparecia — achado do grupo 2).
    cada({titulo: "On a corner", descricao: "anchor hangs the badge on a corner of what it decorates; the count goes in that thing's name.",
      valores: ["top-end", "top-start", "bottom-end", "bottom-start"], estilo: {display: "flex", gap: "var(--space-10)", flexWrap: "wrap", padding: "var(--space-3)"},
      codigo: v => `<Badge anchor="${v}" count={3} tone="danger" emphasis="solid">\n  <IconButton name="star" label="Starred, 3 new" />\n</Badge>`,
      peca: v => h(Badge, {anchor: v, count: 3, tone: "danger", emphasis: "solid"}, h(IconButton, {name: "star", label: `Starred, 3 new (${v})`}))}),
    {
      title: "A dot",
      description: "dot draws the state dot before the text. With no text, the badge becomes the dot — here on a photo, whose name tells the screen reader the state.",
      code: `const [online, setOnline] = useState(true);
<Switch label="Online" checked={online} onCheckedChange={setOnline} />
<Badge tone={online ? "success" : "neutral"} dot>{online ? "Online" : "Away"}</Badge>
<Badge anchor="bottom-end" anchorShape="circle" tone={online ? "success" : "neutral"} dot>
  <Avatar fallback="AL" alt={online ? "Ana Lima, online" : "Ana Lima, away"} />
</Badge>`,
      render: () => h(Presenca),
    },
    {
      title: "Counting down to zero",
      description: "On a corner, a count of 0 hides the badge — showZero={false} is the default. With showZero it says 0. Add messages, then read them all.",
      code: `const [unread, setUnread] = useState(2);
<Badge anchor="top-end" count={unread} showZero={false} tone="danger" emphasis="solid">
  <IconButton name="bell" label={\`Notifications, \${unread} new\`} onPress={() => setUnread(0)} />
</Badge>
<Badge anchor="top-end" count={unread} showZero tone="info" emphasis="solid">
  <IconButton name="envelope-simple" label={\`Inbox, \${unread} unread\`} onPress={() => setUnread(0)} />
</Badge>
<Button size="sm" onPress={() => setUnread((n) => n + 1)}>New message</Button>
<Button size="sm" appearance="outline" onPress={() => setUnread(0)}>Read all</Button>`,
      render: () => h(Caixa),
    },
    {
      title: "Hidden while it loads",
      description: "invisible hides the badge on the corner without moving what it decorates — here, while the count refreshes.",
      code: `<Badge anchor="top-end" count={4} invisible={refreshing} tone="danger" emphasis="solid">
  <IconButton name="envelope-simple" label={refreshing ? "Mail, counting" : "Mail, 4 new"} onPress={refresh} />
</Badge>
<Button size="sm" appearance="outline" loading={refreshing} onPress={refresh}>
  {refreshing ? "Refreshing" : "Refresh"}
</Button>`,
      render: () => h(Carregando),
    },
    {
      title: "ring — a finish",
      description: "A finish the app chooses, the same as the web: the tone at 30% around a badge that is not solid, inside the edge, so the size never changes.",
      code: `<Badge tone="brand" ring>Brand</Badge>
<Badge tone="success" ring>Paid</Badge>
<Badge tone="danger" emphasis="outline" ring>Overdue</Badge>`,
      render: () => h("div", {style: {display: "flex", gap: "var(--space-3)", flexWrap: "wrap", alignItems: "center"}},
        h(Badge, {tone: "brand", ring: true}, "Brand"), h(Badge, {tone: "success", ring: true}, "Paid"),
        h(Badge, {tone: "danger", emphasis: "outline", ring: true}, "Overdue")),
    },
    cada({titulo: "Round targets", descricao: "anchorShape says what is under the badge: circle puts it on the rim of a round picture; square (the default) sits on the corner.",
      valores: ["square", "circle"], estilo: {display: "flex", gap: "var(--space-10)", flexWrap: "wrap", padding: "var(--space-3)"},
      codigo: v => `<Badge anchor="bottom-end" anchorShape="${v}" tone="success" dot>\n  <Avatar fallback="AL" alt="Ana Lima, online" />\n</Badge>`,
      peca: v => h(Badge, {anchor: "bottom-end", anchorShape: v, tone: "success", dot: true}, h(Avatar, {fallback: "AL", alt: `Ana Lima, online (${v})`}))}),
    cada({titulo: "Work states", descricao: "running is the information blue, paused the warning, review the violet and offline a dimmed grey.",
      valores: ["running", "paused", "review", "offline"],
      codigo: v => `<Badge tone="${v}" dot>${v}</Badge>`, peca: v => h(Badge, {tone: v, dot: true}, v)}),
    cada({titulo: "Flat", descricao: "The same as soft: no component draws an outline.", valores: ["flat"],
      codigo: v => `<Badge tone="success" emphasis="${v}">${v}</Badge>`, peca: v => h(Badge, {tone: "success", emphasis: v}, v)}),
    {
      title: "With an image",
      description: "A 16 point round picture before the label.",
      code: `<Badge image={photoUrl} imageAlt="Ana Souza">Ana Souza</Badge>`,
      render: () => h(Badge, {image: MINIATURA, imageAlt: "Ana Souza"}, "Ana Souza"),
    },
  ],
};
