// O LEIAUTE E O TEXTO QUE FUNCIONAM (auditoria Codex, lote C, grupos W4 e W5 — 11/12/2026).
//
// A regra do Victor de 09/12/2026: o exemplo do site funciona como num app. Aqui moram as peças vivas dos exemplos novos do
// `Grid` (a largura mínima por nome, as 12 colunas), do `Card` (a foto até a borda, a lista com a foto ao lado, o traço de
// perigo, o cartão que sobe), do `EmptyState` com moldura, do `SegmentedControl` e do `ToggleGroup` de largura inteira, do
// `Skeleton` com o canto pequeno, do texto cortado com reticências e dos algarismos de mesma largura do `Code`. O código de
// cada exemplo mora na página dele.
import {createElement as h, useState} from "react";
import {createPortal} from "react-dom";
import {AureaProvider, useReorder, usePortalContainer, Button, Card, Cluster, Code, EmptyState, Grid, Heading, IconButton, Paragraph, Radio, RadioGroup, SegmentedControl, Skeleton, Stack,
  Switch, Text, Toggle, ToggleGroup} from "../../../packages/react/dist/index.js";
import {FOTO} from "./_starters.mjs";

// ── Grid: os cartões de produto que nunca ficam mais estreitos que 20rem ───────────────────────────────────────────────
const PRODUTOS = [["Desk lamp", 49], ["Notebook", 12], ["Pen set", 18], ["Mug", 9]];
export function VitrineDeProdutos() {
  const [cart, setCart] = useState(0);
  return h(Stack, {gap: "normal", style: {width: "100%"}},
    h(Grid, {minColumnWidth: "lg"}, ...PRODUTOS.map(([name, price]) => h(Card, {key: name},
      h(Stack, {gap: "tight"}, h(Text, {weight: "semibold"}, name), h(Text, {color: "muted"}, `$${price}`),
        h(Button, {size: "sm", variant: "tertiary", onPress: () => setCart(cart + 1)}, "Add to cart"))))),
    h(Text, {"aria-live": "polite"}, `Cart: ${cart} item${cart === 1 ? "" : "s"}.`));
}

// ── Grid.Item: o painel lateral que se escolhe, e a régua das 12 colunas ───────────────────────────────────────────────
const celula = (span, texto, k = texto) => h(Grid.Item, {key: k, span},
  h(Card, {variant: "inset", style: {textAlign: "center", padding: "var(--space-2)"}}, texto));
// Todas as divisões das 12 em duas colunas, a maior na frente: o texto do exemplo promete "every split", e o 7 + 5 faltava
// (AUR-030). Os tamanhos de 1 a 11 aparecem na régua por causa desta lista.
const PARES = [["7", "5"], ["8", "4"], ["9", "3"], ["10", "2"], ["11", "1"], ["6", "6"]];
export function DozeColunas() {
  const [split, setSplit] = useState("8");
  const side = String(12 - Number(split));
  return h(Stack, {gap: "normal", style: {width: "100%"}},
    h(RadioGroup, {label: "Layout", orientation: "horizontal", value: split, onValueChange: setSplit},
      ...PARES.map(([m, s]) => h(Radio, {key: m, value: m, label: `${m} + ${s}`}))),
    h(Grid, {columns: 12, gap: "tight"}, celula(split, `Main · ${split}`, "m"), celula(side, `Side · ${side}`, "s")),
    h(Text, {color: "muted"}, "Every split of the 12 columns:"),
    h(Grid, {columns: 12, gap: "tight"},
      ...PARES.flatMap(([m, s]) => [celula(m, m, `p${m}`), celula(s, s, `q${m}`)]),
      ...["4", "4", "4"].map((s, i) => celula(s, s, `t${i}`)),
      ...["3", "3", "3", "3"].map((s, i) => celula(s, s, `c${i}`)),
      ...Array.from({length: 6}, (_, i) => celula("2", "2", `d${i}`)),
      ...Array.from({length: 12}, (_, i) => celula("1", "1", `u${i}`))));
}

// ── Card: a foto até a borda (`padding="none"`) ────────────────────────────────────────────────────────────────────────
export function FotoAteABorda() {
  const [liked, setLiked] = useState(false);
  return h(Card, {padding: "none", style: {width: "100%", maxWidth: "22rem"}},
    h(Card.Media, null, h("img", {src: FOTO, alt: "A mountain lake at dawn"})),
    h(Cluster, {style: {justifyContent: "space-between", padding: "var(--space-4)"}},
      h(Text, {weight: "semibold"}, "Lake Tahoe, 6:10"),
      h(IconButton, {icon: "heart", label: liked ? "Unlike" : "Like", appearance: liked ? "soft" : "ghost", tone: liked ? "danger" : "neutral",
        onPress: () => setLiked(!liked)})));
}

// ── Card: a lista com a foto ao lado (`orientation="horizontal"`) ──────────────────────────────────────────────────────
const ARTIGOS = [["Packing for a week of rain", "6 min read"], ["Twelve quiet trails", "9 min read"]];
export function ListaDeArtigos() {
  const [saved, setSaved] = useState([]);
  return h(Stack, {gap: "normal", style: {width: "100%", maxWidth: "28rem"}}, ...ARTIGOS.map(([title, time]) =>
    h(Card, {key: title, orientation: "horizontal"},
      h(Card.Media, null, h("img", {src: FOTO, alt: ""})),
      h(Stack, {gap: "tight"}, h(Text, {weight: "semibold"}, title), h(Text, {color: "muted"}, time),
        h(Button, {size: "sm", appearance: "soft", onPress: () => setSaved(saved.includes(title) ? saved.filter((t) => t !== title) : [...saved, title])},
          saved.includes(title) ? "Saved" : "Save for later")))));
}

// ── Card: o traço de perigo no topo (`accent="danger"`) ────────────────────────────────────────────────────────────────
export function PagamentoRecusado() {
  const [state, setState] = useState("failed");
  const retry = () => { setState("busy"); setTimeout(() => setState("paid"), 1500); };
  return h(Card, {accent: state === "paid" ? "success" : "danger", style: {width: "100%", maxWidth: "24rem"}},
    h(Stack, {gap: "normal"},
      h(Text, {weight: "semibold"}, state === "paid" ? "Payment received" : "The payment was declined"),
      h(Text, {color: "muted"}, state === "paid" ? "Invoice #2041 is paid." : "The card ending in 4242 was declined for invoice #2041."),
      state === "paid" ? null : h(Button, {variant: "primary", loading: state === "busy", onPress: retry}, "Try again")));
}

// ── Card: o cartão que sobe ao passar o mouse (`lift`) ─────────────────────────────────────────────────────────────────
const PLANOS = [["Starter", "$0"], ["Team", "$12"], ["Business", "$29"]];
export function PlanosQueSobem() {
  const [plan, setPlan] = useState("");
  // Três colunas que enchem a linha (3 × 8rem do `min="xs"` e os vãos cabem em 28rem): numa caixa mais larga, a grade abria
  // uma quarta coluna vazia e os planos saíam encostados à esquerda (a prova da peça no centro, 12/12/2026).
  return h(Stack, {gap: "normal", style: {width: "min(28rem, 100%)"}},
    h(Grid, {minColumnWidth: "xs"}, ...PLANOS.map(([name, price]) => h(Card, {key: name, variant: "interactive", lift: true, render: h("button", {type: "button", onClick: () => setPlan(name)})},
      h(Stack, {gap: "tight"}, h(Text, {weight: "semibold"}, name), h(Text, {color: "muted"}, `${price} a month`))))),
    h(Text, {"aria-live": "polite"}, plan ? `${plan} chosen.` : "Point at a plan, then choose it."));
}

// ── EmptyState: a busca vazia, com a moldura no ícone ──────────────────────────────────────────────────────────────────
export function BuscaVazia() {
  const [filtered, setFiltered] = useState(true);
  return h(Stack, {gap: "normal", style: {width: "100%", maxWidth: "26rem"}},
    filtered
      ? h(EmptyState, {framed: true, icon: "magnifying-glass", titleAs: "h3", title: "No projects match",
        description: "Nothing is tagged “Archived” and “Urgent” at the same time.",
        action: h(Button, {variant: "primary", onPress: () => setFiltered(false)}, "Clear the filters")})
      : h(Stack, {gap: "tight"}, ...["Website redesign", "Quarterly report", "Onboarding guide"].map((p) => h(Card, {key: p, variant: "inset"}, p)),
        h(Button, {onPress: () => setFiltered(true)}, "Filter again")));
}

// ── SegmentedControl de largura inteira ────────────────────────────────────────────────────────────────────────────────
const VISTAS = {day: "3 meetings today.", week: "11 meetings this week.", month: "38 meetings this month."};
export function VistaDoCalendario() {
  const [view, setView] = useState("week");
  return h(Card, {style: {width: "100%", maxWidth: "26rem"}}, h(Stack, {gap: "normal"},
    h(SegmentedControl, {label: "Calendar view", fullWidth: true, value: view, onValueChange: setView,
      items: [{value: "day", label: "Day"}, {value: "week", label: "Week"}, {value: "month", label: "Month"}]}),
    h(Text, {"aria-live": "polite"}, VISTAS[view])));
}

// ── ToggleGroup de largura inteira ─────────────────────────────────────────────────────────────────────────────────────
export function AlinhamentoDoTexto() {
  const [align, setAlign] = useState(["start"]);
  // O `align` do `Text` (start, center, end), e não o `textAlign` do estilo: o mesmo nome do nativo.
  return h(Card, {style: {width: "100%", maxWidth: "26rem"}}, h(Stack, {gap: "normal"},
    h(ToggleGroup, {label: "Alignment", fullWidth: true, value: align, onValueChange: (v) => v.length && setAlign(v)},
      h(Toggle, {value: "start"}, "Left"), h(Toggle, {value: "center"}, "Center"), h(Toggle, {value: "end"}, "Right")),
    h(Text, {align: align[0], style: {display: "block"}}, "The quarterly report is ready.")));
}

// ── Skeleton com o canto pequeno, enquanto carrega ─────────────────────────────────────────────────────────────────────
export function PerfilCarregando() {
  const [loading, setLoading] = useState(false);
  const reload = () => { setLoading(true); setTimeout(() => setLoading(false), 1500); };
  return h(Card, {style: {width: "100%", maxWidth: "24rem"}}, h(Stack, {gap: "normal"},
    h(Skeleton, {loading: loading, radius: "sm", width: "60%"}, h(Text, {weight: "semibold"}, "Kate Moore")),
    h(Skeleton, {loading: loading, radius: "sm", width: "90%"}, h(Text, {color: "muted"}, "Product designer in Lisbon.")),
    h(Button, {size: "sm", onPress: reload, disabled: loading}, "Reload")));
}

// ── O texto cortado com reticências, numa coluna que estreita ──────────────────────────────────────────────────────────
const ARQUIVO = "quarterly-report-final-version-reviewed-by-finance-2026.pdf";
export function ColunaEstreita() {
  const [narrow, setNarrow] = useState(true);
  return h(Stack, {gap: "normal", style: {width: "100%"}},
    h(Switch, {label: "Narrow column", checked: narrow, onCheckedChange: setNarrow}),
    h(Card, {style: {width: narrow ? "14rem" : "100%", maxWidth: "36rem"}}, h(Stack, {gap: "tight"},
      h(Heading, {level: 3, truncate: true}, "Quarterly report for the finance team"),
      h(Paragraph, {truncate: true}, "Sent by Writer on Monday, with the figures of every store."),
      h(Text, {truncate: true, color: "muted", title: ARQUIVO}, ARQUIVO))));
}

// ── Code: os algarismos da mesma largura numa coluna ───────────────────────────────────────────────────────────────────
const PEDIDOS = ["#1041 · 1,118.00", "#1042 · 74.50", "#1043 · 9,001.11"];
export function ColunaDeValores() {
  const [aligned, setAligned] = useState(true);
  return h(Stack, {gap: "normal"},
    h(Stack, {gap: "tight"}, ...PEDIDOS.map((p) => h(Code, {key: p, numeric: aligned}, p))),
    h(Switch, {label: "Same-width figures", checked: aligned, onCheckedChange: setAligned}));
}

// ── useReorder: a lista que se arrasta, a mesma do código (item 47) ────────────────────────────────────────────────────
export function ListaQueReordena() {
  const [songs, setSongs] = useState(["Intro", "Verse", "Chorus"]);
  const list = useReorder({count: songs.length, order: songs, rowSelector: "li", handleSelector: "button",
    onReorder: (from, to) => setSongs((s) => { const next = [...s]; next.splice(to, 0, ...next.splice(from, 1)); return next; })});
  return h("div", {style: {width: "fit-content"}},
    h("ul", {ref: list.ref, style: {listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "var(--space-2)"}},
      ...songs.map((song, i) => h("li", {key: song, style: {display: "flex", alignItems: "center", gap: "var(--space-3)"}},
        h(IconButton, {icon: "dots-six-vertical", label: `Move ${song}`, variant: "tertiary", "aria-pressed": list.grabbed === i,
          onKeyDown: (e) => list.onHandleKeyDown(e, i), onPointerDown: (e) => list.onHandlePointerDown(e, i),
          onPointerMove: list.onPointerMove, onPointerUp: list.onPointerUp, onPointerCancel: list.onPointerUp}),
        song))),
    h("div", {role: "status", "aria-live": "polite", className: "sr-only"}, list.announcement));
}

// ── usePortalContainer: o popup do app cai na camada que o provedor indica (item 47) ───────────────────────────────────
function MeuPopup() {
  const container = usePortalContainer();
  return createPortal(h(Card, null, "Hello from the layer."), container ?? document.body);
}
export function CamadaDoApp() {
  const [layer, setLayer] = useState(null);
  const [open, setOpen] = useState(false);
  return h(Stack, {gap: "normal", style: {width: "min(100%, 20rem)"}},
    h(AureaProvider, {portalContainer: layer},
      h(Button, {variant: "tertiary", onPress: () => setOpen((o) => !o)}, open ? "Close my popup" : "Open my popup"),
      open ? h(MeuPopup) : null),
    h(Text, {color: "muted"}, "The layer:"),
    h("div", {ref: setLayer, style: {minBlockSize: "var(--space-16)", padding: "var(--space-2)", borderRadius: "var(--radius-lg)",
      background: "var(--surface-2)"}}));
}
