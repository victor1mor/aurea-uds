import {createElement as h, useState} from "react";
import {BottomNav, Badge} from "../../../packages/react/dist/index.js";
import {cada} from "./_eixos.mjs";

// Caixa de recorte: a barra é `sticky` e mede a largura do que a contém. Numa demo larga ela
// vira uma fileira esticada e deixa de parecer o que é. A caixa dá a largura de um telefone;
// o código é o uso real. Mesmo motivo da caixa do Sidebar.
const box = {width: "min(22rem,100%)"};

// A DEMO É INTERATIVA, e isso é ORDEM DO VICTOR (20/08/2026): *"quero ver eles dinamicos, nada
// de coisa estatico pois eu não sei se funciona de verdade e não confio em sua palavra"*.
// Marcação morta prova DESENHO; só o clique prova COMPORTAMENTO — foi assim que o Tooltip do
// trilho recolhido viveu quebrado com todos os gates verdes. Está escrito no QUALITY.md §12b.
//
// Os itens da demo são BOTÃO e não link (`onClick` sem `href`), pela razão prática: dentro do
// catálogo um link levaria a página embora no primeiro toque, e a prévia deixaria de existir.
// O `code` ao lado mostra o uso real, que é com `href` — a barra aceita os dois e pinta igual.
const Barra = ({inicial, ...props}) => {
  const [atual, setAtual] = useState(inicial);
  return h("div", {style: box},
    h(BottomNav, {...props, current: atual,
      items: (props.items ?? ITENS).map(it => ({...it, onClick: () => setAtual(it.id)}))}));
};
const demo = (props) => h(Barra, props);

// OS ÍCONES SÃO UMA FAMÍLIA SÓ, e cada um se reconhece sem ler o texto (a auditoria de 18/08/2026). O assunto é neutro desde
// 30/12/2026 (item 57 da prontidão da 1.0): tarefas, relatórios, equipe.
// ~~O CONTADOR É OURO, não vermelho (achado 10). Vermelho promete erro ou urgência; três recados
// pendentes são quantidade.~~ → O CONTADOR É VERMELHO (o Victor, 28/10/2026, comparando a bancada com a página do nativo:
// "o correto é como o print ... vermelho destaque" e "Vermelho, igual"): o mesmo do `BottomNav` do nativo, que desenha o
// número sempre no `danger`. Na web quem escolhe é o app; as outras variantes do Badge continuam disponíveis.
const ITENS = [
  {id: "tasks", label: "Tasks", icon: "list-checks"},
  {id: "reports", label: "Reports", icon: "chart-bar",
    badge: h(Badge, {size: "xs", variant: "danger", emphasis: "solid"}, "3")},
  {id: "team", label: "Team", icon: "users-three"},
  {id: "me", label: "Profile", icon: "user"},
];

// Os quatro nomes de 17/08/2026, cada um com o rótulo PRÓPRIO: as quatro barras moram na mesma moldura, e dois
// landmarks de navegação com o mesmo nome reprovam no axe (`landmark-unique`).
const LEGADO = [["flat", "Main flat"], ["surface", "Main surface"], ["pill", "Main pill"], ["dock", "Main dock"]];

const CODIGO_ITENS = `const items: SidebarItem[] = [
  {id: "tasks", label: "Tasks", icon: "list-checks", href: "/"},
  {id: "reports", label: "Reports", icon: "chart-bar", href: "/reports",
    badge: <Badge size="xs" variant="danger" emphasis="solid">3</Badge>},
  {id: "team", label: "Team", icon: "users-three", href: "/team"},
  {id: "me", label: "Profile", icon: "user", href: "/me"},
];`;

export default {
  description:
    "BottomNav is the bar an application's top-level navigation lives in on a phone. It takes "
    + "the SAME item type as Sidebar, on purpose: one list feeds the sidebar on a desktop and "
    + "the bar on a phone, and two lists of one menu drift apart.",
  install: 'import {BottomNav} from "@aurea-uds/react";',
  features: [
    "TWO AXES, and they do not mix. `variant` says where the bar sits — `edge` against the "
    + "screen, `floating` as a loose pill. `indicator` says what SHAPE marks the current item. "
    + "The meaning never changes with the shape: current is always gold.",
    "Nine indicators: none, subtle, pill, circle, circle-raised, circle-bold, circle-outline, "
    + "capsule, expand. Everything else is shared — touch target, icon frame, typography, badge "
    + "anchoring, safe area. That is what makes them variants of one component instead of nine.",
    "The bar stands still when you pick another destination. No size depends on which item is "
    + "current — not the item, not the label weight — so only the paint moves. The one item that "
    + "grows is the current one in `expand`, and it grows into a FIXED slot: the buttons shift, "
    + "the bar does not.",
    "Every item keeps its label, in every indicator but `expand`. Icon-only navigation only works "
    + "when the symbols are unmistakable, and Tasks/Reports/Team are not. In `expand` the other "
    + "items keep their name for the screen reader only.",
    "The container is a <nav> landmark and each item is a link — not a tab. A tab swaps a panel "
    + "inside the page; a bottom bar changes page. Giving role=\"tablist\" to a menu makes the "
    + "screen reader promise arrow keys that lead nowhere.",
    "The counter hangs off the icon's top corner and is smaller than it — 16px on a 24px icon, "
    + "the ratio measured in four apps that ship. With no number it is a plain dot: `badge: \"\"`.",
    "The current item is marked with aria-current=\"page\" — the same attribute the screen reader "
    + "announces and the skin paints, so they cannot drift apart.",
    "One list, two chromes: pass your Sidebar `items` straight in. A nested `items` is ignored "
    + "here, because a bottom bar is flat.",
    "It reserves room for the iPhone home indicator with env(safe-area-inset-bottom). That needs "
    + "viewport-fit=cover in YOUR meta viewport; without it the bar just gets its normal spacing.",
    "Positioning is sticky, not fixed: it stays inside its container, so it cannot cover a page "
    + "it does not own, and it falls back to static when there is nothing to scroll.",
    "The four names of 17/08/2026 — flat, surface, pill, dock — still work and map onto the pair. "
    + "They are deprecated, not removed.",
  ],
  examples: [
    {
      title: "Recommended — edge to edge, marked by color",
      description: "The bar sits against the screen with a hairline above it, and the screen you "
        + "are on is marked by color alone. Click another destination: it moves.",
      code: `${CODIGO_ITENS}

<BottomNav variant="edge" label="Main" current="reports" items={items} />`,
      embed: true,
      render: () => demo({variant: "edge", label: "Main", inicial: "reports"}),
    },
    {
      title: "Floating subtle — a soft container",
      description: "The bar floats, and the current item gets a soft brand-tinted container "
        + "around icon and label. The lightest of the filled indicators.",
      code: `<BottomNav indicator="subtle" label="Main" current={route} items={items} />`,
      embed: true,
      render: () => demo({indicator: "subtle", label: "Main subtle", inicial: "reports"}),
    },
    {
      title: "Floating pill — the same container, fully rounded",
      description: "Identical to subtle except for the radius. Nothing else changes, which is the "
        + "point of separating layout from indicator.",
      code: `<BottomNav indicator="pill" label="Main" current={route} items={items} />`,
      embed: true,
      render: () => demo({indicator: "pill", label: "Main pill", inicial: "reports"}),
    },
    {
      title: "Floating circle — the fill wraps only the icon",
      description: "The label stays below the circle, outside it. This is what a messaging app does, and "
        + "it is the shape that survives long names.",
      code: `<BottomNav indicator="circle" label="Main" current={route} items={items} />`,
      embed: true,
      render: () => demo({indicator: "circle", label: "Main circle", inicial: "reports"}),
    },
    {
      title: "Floating circle raised — depth instead of color",
      description: "The circle becomes a surface of its own, lifted off the bar. The only "
        + "indicator that separates by elevation rather than by fill.",
      code: `<BottomNav indicator="circle-raised" label="Main" current={route} items={items} />`,
      embed: true,
      render: () => demo({indicator: "circle-raised", label: "Main raised", inicial: "reports"}),
    },
    {
      title: "Floating circle bold — solid gold",
      description: "The only indicator that fills with the brand color, so it is the only one "
        + "that flips the whole foreground — icon, label and counter inside the shape.",
      code: `<BottomNav indicator="circle-bold" label="Main" current={route} items={items} />`,
      embed: true,
      render: () => demo({indicator: "circle-bold", label: "Main bold", inicial: "reports"}),
    },
    {
      title: "Floating circle subtle — a soft disc",
      description: "A soft disc behind the icon frame (no line since 0.34.0). It marks position without adding mass, "
        + "which is what a navigation bar wants.",
      code: `<BottomNav indicator="circle-outline" label="Main" current={route} items={items} />`,
      embed: true,
      render: () => demo({indicator: "circle-outline", label: "Main ring", inicial: "reports"}),
    },
    {
      title: "Floating capsule — a wide pill behind the icon",
      description: "A 56 × 32 gold capsule behind the icon only, the active indicator of the design "
        + "reference. The label stays below it, so the shape never stretches with a long name.",
      code: `<BottomNav indicator="capsule" label="Main" current={route} items={items} />`,
      embed: true,
      render: () => demo({indicator: "capsule", label: "Main capsule", inicial: "reports"}),
    },
    {
      title: "Floating expand — only the current item says its name",
      description: "The other items show the icon alone; the current one becomes a gold capsule "
        + "with the name beside the icon. Its slot is fixed, so the bar never changes size.",
      code: `<BottomNav indicator="expand" label="Main" current={route} items={items} />`,
      embed: true,
      render: () => demo({indicator: "expand", label: "Main expand", inicial: "reports"}),
    },
    {
      title: "A dot, when there is no number",
      description:
        "An empty badge is the plain dot that means \"something new\". It has no accessible name — "
        + "there is nothing to read — so put the meaning in the label.",
      code: `<BottomNav
  variant="edge"
  label="Main"
  current={route}
  items={[
    {id: "tasks", label: "Tasks", icon: "list-checks", href: "/"},
    {id: "reports", label: <>Reports <span className="sr-only">(new)</span></>, icon: "chart-bar", href: "/reports", badge: ""},
  ]}
/>`,
      embed: true,
      render: () => demo({variant: "edge", label: "Main dot", inicial: "tasks", items: [
        {id: "tasks", label: "Tasks", icon: "list-checks"},
        {id: "reports", label: h("span", null, "Reports ", h("span", {className: "sr-only"}, "(new)")),
          icon: "chart-bar", badge: ""},
        {id: "team", label: "Team", icon: "users-three"},
        {id: "me", label: "Profile", icon: "user"}]}),
    },
    {
      title: "Driven by a router",
      description:
        "An item without href is a <button>. Same skin, same aria-current — what changes is who "
        + "performs the navigation. Three to five destinations is the range this component is "
        + "for; with two, a segmented control usually says it better.",
      code: `<BottomNav
  label="Main router"
  current={route}
  items={[
    {id: "tasks", label: "Tasks", icon: "list-checks", onClick: () => go("/")},
    {id: "reports", label: "Reports", icon: "chart-bar", onClick: () => go("/reports")},
    {id: "team", label: "Team", icon: "users-three", onClick: () => go("/team")},
  ]}
/>`,
      embed: true,
      render: () => demo({label: "Main router", inicial: "reports", items: ITENS.slice(0, 3)}),
    },
    {
      title: "Disabled item",
      description:
        "disabled on an item dims it and shows the not-allowed cursor; a tap does nothing. Like the unavailable row of "
        + "NavList and the disabled tab, it becomes a <button aria-disabled> — a disabled link does not exist in HTML — and "
        + "stays in the Tab order, so keyboard users know it is there.",
      code: `<BottomNav
  label="Main disabled"
  current={route}
  items={[
    {id: "tasks", label: "Tasks", icon: "list-checks", href: "/"},
    {id: "reports", label: "Reports", icon: "chart-bar", href: "/reports"},
    {id: "team", label: "Team", icon: "users-three", href: "/team", disabled: true},
    {id: "me", label: "Profile", icon: "user", href: "/me"},
  ]}
/>`,
      embed: true,
      render: () => demo({label: "Main disabled", inicial: "tasks", items: [
        ITENS[0], {...ITENS[1], badge: undefined}, {...ITENS[2], disabled: true}, ITENS[3]]}),
    },
    {
      title: "Content width — the pill as wide as its items",
      description: "width=\"content\" sizes the floating pill to its items and centres it, instead of spanning the "
        + "screen. It only applies while the bar floats; the edge bar stays as wide as the screen.",
      code: `<BottomNav width="content" indicator="capsule" label="Main content" current={route} items={items} />`,
      embed: true,
      render: () => demo({width: "content", indicator: "capsule", label: "Main content", inicial: "reports"}),
    },
    {
      title: "The four older names",
      description: "flat, surface, pill and dock still work and map onto the pair: flat is edge with no indicator, "
        + "surface and dock are floating with the circle, pill is floating with the pill. They are deprecated — "
        + "write variant and indicator instead.",
      code: LEGADO.map(([v, rotulo]) => `<BottomNav variant="${v}" label="${rotulo}" current={route} items={items} />`)
        .join("\n"),
      embed: true,
      render: () => h("div", {style: {...box, display: "grid", gap: "var(--space-4)"}},
        ...LEGADO.map(([v, rotulo]) => h(Barra, {key: v, variant: v, label: rotulo, inicial: "reports"}))),
    },
    // Três caixas, e não uma: a moldura de prévia tem 800 × 460, e as treze barras empilhadas não cabem nela (medido pelo
    // `moldura-da-previa.spec`, 27/10/2026). Os grupos são os da proposta aprovada: as seis cores, o amarelo e o branco, e a
    // barra amarela — duas colunas, centralizadas.
    ...[
      ["The color of the current item", "currentStyle — indicator picks the shape, currentStyle the color; here "
        + "on the capsule. current (the default), neutral, contrast, brand, ring and plain. Floating and edge bars alike.",
        ["current", "neutral", "contrast", "brand", "ring", "plain"]],
      ["The current item in yellow and white", "brand-white (it fails WCAG — white on the yellow measures 1.91:1), "
        + "white-ring and brand-gradient (the one gradient in a navigation component).",
        ["brand-white", "white-ring", "brand-gradient"]],
      ["The whole bar in yellow", "Every icon and label in ink; the current item marked by bar-ink, bar-ring, bar-plain or "
        + "bar-light.",
        ["bar-ink", "bar-ring", "bar-plain", "bar-light"]],
    ].map(([titulo, descricao, valores]) => ({...cada({titulo, descricao, valores,
      // Duas colunas só quando cabem: na moldura estreita, as duas passavam 57 de cada lado.
      estilo: {display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(17rem, 100%), 1fr))", justifyItems: "center", gap: "var(--space-4)", width: "min(46rem, 100%)"},
      codigo: v => `<BottomNav indicator="capsule" currentStyle="${v}" label="Main" current={route} items={items} />`,
      peca: v => demo({indicator: "capsule", currentStyle: v, label: `Main ${v}`, inicial: "reports"})}), embed: true})),
  ],
};
