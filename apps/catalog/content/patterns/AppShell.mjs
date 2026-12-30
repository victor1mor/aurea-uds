// PADRÃO do arquivo de PATTERN — ver o cabeçalho de `Button.mjs`.
//
// Parte da cobertura do `G-COMP-01`: 77 dos 90 componentes tinham ZERO composição resolvida,
// contra cobertura total em duas das referências. O alvo é nenhum componente em zero.
//
// `embed: true` em toda entrada, pela mesma razão medida do starter: o AppShell é dono do
// <main>, do <header> e do <aside> DO DOCUMENTO. Renderizado dentro da página do catálogo dá
// main duplicado e complementary aninhado (axe, 30/07/2026). Então cada preview daqui vive num
// documento próprio e entra por <iframe>.
//
// `.doc-nav` é a pele de navegação do próprio catálogo, não do sistema — link de navegação
// lateral ainda não é componente da Aurea (achado A8). O `code` mostra o <nav> puro porque é o
// que o consumidor tem hoje; o `render` veste para não reprovar contraste sobre a lateral.
import {createElement as h, useState} from "react";
import * as A from "../../../../packages/react/dist/index.js";
import {ComAtual, NavComAtual} from "../_estado.mjs";
// O atual que o clique move (06/11/2026): o shell guarda o item atual da lateral, como a rota do app guardaria (`ComAtual`).
const AppShellVivo = (p) => h(ComAtual, {componente: A.AppShell, valor: "currentNavId", lista: "navItems", ...p});

// As listas dos padrões do bloco 2 (0.44.0): os itens de uma lateral e as seções da trilha com o painel.
const ITENS = [
  {id: "home", label: "Home", icon: "house", href: "#"},
  {id: "tasks", label: "Tasks", icon: "check-square", href: "#"},
  {id: "docs", label: "Docs", icon: "file-text", href: "#"},
  {id: "schedule", label: "Schedule", icon: "calendar", href: "#"},
];
const SECOES = [
  {id: "s-home", label: "Home", icon: "house", items: [
    {id: "overview", label: "Overview", icon: "squares-four", href: "#"},
    {id: "orders", label: "Orders", icon: "receipt", href: "#"},
    {id: "inbox", label: "Inbox", icon: "tray", href: "#", badge: h(A.Badge, null, "4")},
  ]},
  {id: "s-dash", label: "Dashboard", icon: "chart-bar", items: [
    {id: "d-overview", label: "Overview", icon: "squares-four", href: "#"},
    {id: "analytics", label: "Analytics", icon: "chart-line", href: "#"},
  ]},
];
// O item atual da lateral nos cinco jeitos (o `sidebarIndicator`, a D4 da bancada do bloco 2): a mesma lateral, e uma chave
// no conteúdo que troca o jeito, ao vivo.
const JEITOS = [
  {value: "brand", label: "Brand"}, {value: "segment", label: "Segment"}, {value: "segment-dot", label: "Dot"},
  {value: "segment-line", label: "Line"}, {value: "subtle", label: "Subtle"},
];
function CincoJeitos() {
  const [jeito, setJeito] = useState("segment");
  return h(AppShellVivo, {layout: "sidebar", sidebarIndicator: jeito,
    brand: h(A.Sidebar.Brand, {variant: "plain", logo: h(A.Icon, {name: "cube"}), name: "Acme"}),
    navItems: ITENS, currentNavId: "tasks",
  }, h("h1", null, "Tasks"), h(A.RadioGroup, {label: "The current item", orientation: "horizontal", value: jeito, onValueChange: setJeito},
    ...JEITOS.map((j) => h(A.Radio, {key: j.value, value: j.value, label: j.label}))));
}
// O título da página com o botão de recolher ao lado (`AppShell.SidebarToggle`), como nas quinze.
const titulo = (texto) => h("div", {style: {display: "flex", alignItems: "center", gap: "var(--space-3)"}},
  h(A.AppShell.SidebarToggle, null), h("h1", {style: {margin: 0}}, texto));

// O atual que o clique move (06/11/2026): a mesma marcação, com o atual guardado (`NavComAtual`).
const nav = (...itens) => h(NavComAtual, {className: "doc-nav", label: "Sections", itens: itens.map(([rotulo]) => ({rotulo})),
  atual: (itens.find(([, atual]) => atual) || [])[0], classeAtiva: "active"});

// O BOTÃO DE RECOLHER DO SHELL EM CADA JEITO (a auditoria da Codex, 10/12/2026: 19 valores do `AppShell.SidebarToggle` sem
// exemplo próprio). O app de `layout="sidebar"`; ao lado do título, o botão de sempre; embaixo, uma fileira por eixo — a
// aparência, o tom e o tamanho —, e cada botão recolhe a lateral de verdade. O brilho, o fio e o `quiet` ligam por chave.
const APARENCIAS = ["soft", "solid", "outline", "link", "nav"];
const TONS = ["brand", "info", "success", "warning", "danger"];
const TAMANHOS = ["xs", "sm", "md", "lg", "xl"];
const fileira = (rotulo, botoes) => h(A.Stack, {gap: "tight"}, h(A.Text, {type: "body-sm", color: "muted"}, rotulo), h(A.Cluster, null, ...botoes));
function BotaoEmCadaJeito() {
  const [glow, setGlow] = useState(true);
  const [ring, setRing] = useState(false);
  const [quiet, setQuiet] = useState(false);
  // Abaixo de 1024 o `AppShell.SidebarToggle` some (lá quem abre a lateral é o botão da gaveta): as fileiras ficariam só com
  // o nome. Na tela estreita, o exemplo diz isso no lugar delas.
  const tela = A.useResponsiveValue({base: "estreita", viewport: {lg: "larga"}}, "estreita");
  const fileiras = tela === "estreita"
    ? h(A.Text, {type: "body-sm", color: "muted"}, "The collapse button shows from 1024 px up. Below that, the menu button opens the sidebar as a drawer.")
    : h(A.Stack, {gap: "normal"},
      fileira("Appearance", APARENCIAS.map((v) => h(A.AppShell.SidebarToggle, {key: v, appearance: v}))),
      fileira("Tone", TONS.map((v) => h(A.AppShell.SidebarToggle, {key: v, appearance: "soft", tone: v}))),
      fileira("Size", TAMANHOS.map((v) => h(A.AppShell.SidebarToggle, {key: v, appearance: "soft", size: v}))),
      fileira("Finish", [h(A.AppShell.SidebarToggle, {key: "f", appearance: "soft", tone: "brand", glow, ring, quiet})]),
      h(A.Cluster, null,
        h(A.Switch, {label: "glow", checked: glow, onCheckedChange: setGlow}),
        h(A.Switch, {label: "ring", checked: ring, onCheckedChange: setRing}),
        h(A.Switch, {label: "quiet", checked: quiet, onCheckedChange: setQuiet})));
  return h(AppShellVivo, {layout: "sidebar", themeToggle: false, sidebarVariant: "flush", sidebarCollapsible: true,
    brand: h(A.Sidebar.Brand, {logo: "A", name: "Acme", description: "Workspace"}),
    navItems: [{id: "overview", label: "Overview", icon: "house", href: "#"}, {id: "reports", label: "Reports", icon: "file-text", href: "#"}],
    currentNavId: "reports"},
  h("div", {style: {display: "flex", alignItems: "center", gap: "var(--space-3)"}}, h(A.AppShell.SidebarToggle, null), h("h1", {style: {margin: 0}}, "Reports")),
  fileiras);
}
const linhaDeBotoes = (valores, props) => valores.map((v) => `      <AppShell.SidebarToggle ${props(v)} />`).join("\n");

export default [
  // O PADRÃO (o lote 156, 0.113.0 — a B aprovada pelo Victor em 09/12/2026): nenhuma prop do arranjo. A lateral de canto do alto
  // até embaixo, a marca no topo dela, o botão de recolher no começo da barra de cima, a chave de tema na ponta e sem linha
  // embaixo da barra. O sino leva o selo no jeito de peça redonda (`anchorShape="circle"`), aprovado na mesma bancada.
  {
    variant: "Default",
    name: "The frame of a whole application",
    description: "With no arrangement props, the sidebar runs from the top to the bottom of the window with the brand at its top and the person at its bottom; the button that collapses it to a rail of icons comes first in the top bar, and the light/dark switch comes last. The top bar sits over the content alone, with no line under it. It owns the page landmarks — one per document, never nested.",
    uses: ["AppShell", "Sidebar", "Avatar", "Badge", "Breadcrumb", "IconButton"],
    embed: true,
    layoutProprio: true,
    tituloProprio: true,
    code: `<AppShell
  brand={<Sidebar.Brand logo="A" name="Acme" description="Workspace" />}
  navItems={items}
  currentNavId="tasks"
  sidebarFooter={<Sidebar.User avatar={<Avatar fallback="KM" alt="" />} name="Kate Moore" description="Admin" />}
  topbar={<Breadcrumb items={[{label: "Acme", href: "/"}, {label: "Tasks"}]} />}
  topbarActions={
    <Badge anchor="top-end" anchorShape="circle" count={4} tone="danger" emphasis="solid">
      <IconButton icon="bell" label="Notifications, 4 new" />
    </Badge>
  }
>
  <h1>Tasks</h1>
</AppShell>`,
    render: () => h(AppShellVivo, {
      brand: h(A.Sidebar.Brand, {logo: "A", name: "Acme", description: "Workspace"}),
      navItems: ITENS, currentNavId: "tasks",
      sidebarFooter: h(A.Sidebar.User, {avatar: h(A.Avatar, {fallback: "KM", alt: ""}), name: "Kate Moore", description: "Admin"}),
      topbar: h(A.Breadcrumb, {items: [{label: "Acme", href: "#"}, {label: "Tasks"}]}),
      topbarActions: h(A.Badge, {anchor: "top-end", anchorShape: "circle", count: 4, tone: "danger", emphasis: "solid"},
        h(A.IconButton, {icon: "bell", label: "Notifications, 4 new"})),
    }, h("h1", null, "Tasks"), h("p", {className: "muted"}, "Three tasks are due this week.")),
  },
  {
    variant: "Floating",
    name: "The bar across the window",
    description: "`layout=\"app\"` is the arrangement that was the default in earlier versions: the bar spans the window with the brand and the global actions, and the sidebar starts below it. It is the only component that owns page landmarks — one per document, never nested — and it emits the skip link for free, which is what closes WCAG 2.4.1 without the consumer writing anything.",
    uses: ["AppShell", "Button", "IconButton"],
    embed: true,
    // O AppShell é dono do <main>, do <header> e do <h1> DO DOCUMENTO, e o cabeçalho deste
    // arquivo já dizia isso — faltavam as duas bandeiras que fazem a moldura recuar. Sem
    // elas o embed saía com dois <main> e dois <h1>, e a varredura do catálogo pegou os dois
    // em 29/08/2026. O starter do AppShell já as declarava; estes três padrões, não.
    layoutProprio: true,
    tituloProprio: true,
    code: `<AppShell
  layout="app"
  brand={<strong>Acme</strong>}
  navigation={<nav aria-label="Sections"><a href="/inbox" aria-current="page">Inbox</a><a href="/archive">Archive</a></nav>}
  topbar={<><IconButton icon="bell" label="Notifications" /><Button variant="primary" size="sm">New</Button></>}
>
  <h1>Inbox</h1>
  <p>Nothing needs your attention.</p>
</AppShell>`,
    render: () => h(AppShellVivo, {
      layout: "app",
      brand: h("strong", null, "Acme"),
      navigation: nav(["Inbox", true], ["Archive"], ["Settings"]),
      topbar: h("div", {style: {display: "flex", gap: "var(--space-2)", alignItems: "center"}},
        h(A.IconButton, {icon: "bell", label: "Notifications"}),
        h(A.Button, {variant: "primary", size: "sm"}, "New")),
    }, h("h1", null, "Inbox"), h("p", {className: "muted"}, "Nothing needs your attention.")),
  },
  {
    variant: "Flush",
    name: "A topbar joined to the page",
    description: "`topbarVariant=\"flush\"` drops the floating surface and welds the bar to the top edge. Pick one of the two per application and hold it: floating on one screen and flush on the next reads as two products, not as two screens.",
    uses: ["AppShell", "SearchField"],
    embed: true,
    // O AppShell é dono do <main>, do <header> e do <h1> DO DOCUMENTO, e o cabeçalho deste
    // arquivo já dizia isso — faltavam as duas bandeiras que fazem a moldura recuar. Sem
    // elas o embed saía com dois <main> e dois <h1>, e a varredura do catálogo pegou os dois
    // em 29/08/2026. O starter do AppShell já as declarava; estes três padrões, não.
    layoutProprio: true,
    tituloProprio: true,
    code: `<AppShell
  layout="app"
  topbarVariant="flush"
  brand={<strong>Acme</strong>}
  navigation={<nav aria-label="Sections">…</nav>}
  topbar={<SearchField aria-label="Search" placeholder="Search…" />}
>
  <h1>Reports</h1>
</AppShell>`,
    render: () => h(AppShellVivo, {
      layout: "app",
      topbarVariant: "flush",
      brand: h("strong", null, "Acme"),
      navigation: nav(["Overview"], ["Reports", true], ["Exports"]),
      topbar: h("div", {style: {minWidth: "180px"}},
        h(A.SearchField, {"aria-label": "Search", placeholder: "Search…"})),
    }, h("h1", null, "Reports"), h("p", {className: "muted"}, "Six months of runs, by outcome.")),
  },
  {
    variant: "Collapsed",
    name: "The sidebar out of the way",
    description: "`sidebarCollapsed` is controlled by the consumer, like `open` on the palette: the shell never decides on its own that the navigation should disappear. The toggle in the brand slot is emitted by the shell and drives the same sidebar on small screens, where it opens as a popover instead of a column.",
    uses: ["AppShell", "Button"],
    embed: true,
    // O AppShell é dono do <main>, do <header> e do <h1> DO DOCUMENTO, e o cabeçalho deste
    // arquivo já dizia isso — faltavam as duas bandeiras que fazem a moldura recuar. Sem
    // elas o embed saía com dois <main> e dois <h1>, e a varredura do catálogo pegou os dois
    // em 29/08/2026. O starter do AppShell já as declarava; estes três padrões, não.
    layoutProprio: true,
    tituloProprio: true,
    code: `const [collapsed, setCollapsed] = useState(true);

<AppShell
  layout="app"
  brand={<strong>Acme</strong>}
  navItems={[
    {id: "editor", label: "Editor", icon: "pencil-simple", href: "/editor"},
    {id: "preview", label: "Preview", icon: "eye", href: "/preview"},
    {id: "publish", label: "Publish", icon: "upload-simple", href: "/publish"},
  ]}
  currentNavId="editor"
  sidebarCollapsed={collapsed}
  topbar={<Button size="sm" variant="ghost" onPress={() => setCollapsed(c => !c)}>Toggle</Button>}
>
  <h1>Editor</h1>
</AppShell>`,
    render: () => h(AppShellVivo, {
      layout: "app",
      brand: h("strong", null, "Acme"),
      sidebarCollapsed: true,
      navItems: [{id: "editor", label: "Editor", icon: "pencil-simple", href: "#"}, {id: "preview", label: "Preview", icon: "eye", href: "#"},
        {id: "publish", label: "Publish", icon: "upload-simple", href: "#"}],
      currentNavId: "editor",
      topbar: h(A.Button, {size: "sm", variant: "ghost"}, "Toggle"),
    }, h("h1", null, "Editor"), h("p", {className: "muted"},
      "The full width goes to the work; the sections are one click away.")),
  },
  // A LATERAL ATÉ O TOPO (MNT-34, 0.42.0): a marca no topo da lateral, a pessoa no pé, e o botão de recolher ao lado do
  // título — o desenho das quinze laterais aprovadas pelo Victor.
  {
    variant: "Sidebar to the top",
    name: "The sidebar from top to bottom",
    description: "`layout=\"sidebar\"` drops the bar that spans the window: the sidebar runs from the top to the bottom, the brand lives at its top and the person at its bottom, and only the list scrolls. The collapse button sits beside the page title (`AppShell.SidebarToggle`).",
    uses: ["AppShell", "Sidebar", "Avatar", "IconButton"],
    embed: true,
    layoutProprio: true,
    tituloProprio: true,
    code: `<AppShell
  layout="sidebar"
  themeToggle={false}
  sidebarVariant="flush"
  sidebarCollapsible
  brand={<Sidebar.Brand logo="A" name="Acme" description="Workspace" />}
  sidebarFooter={<Sidebar.User avatar={<Avatar fallback="KM" alt="" />} name="Kate Moore" description="Admin"
    action={<IconButton icon="sign-out" label="Log out" size="sm" />} />}
  navItems={items}
  currentNavId="reports"
>
  <div style={{display: "flex", alignItems: "center", gap: "var(--space-3)"}}>
    <AppShell.SidebarToggle />
    <h1>Reports</h1>
  </div>
</AppShell>`,
    render: () => h(AppShellVivo, {
      layout: "sidebar", themeToggle: false, sidebarVariant: "flush", sidebarCollapsible: true,
      brand: h(A.Sidebar.Brand, {logo: "A", name: "Acme", description: "Workspace"}),
      sidebarFooter: h(A.Sidebar.User, {avatar: h(A.Avatar, {fallback: "KM", alt: ""}), name: "Kate Moore", description: "Admin",
        action: h(A.IconButton, {icon: "sign-out", label: "Log out", size: "sm"})}),
      navItems: [{id: "overview", label: "Overview", icon: "house", href: "#"}, {id: "reports", label: "Reports", icon: "file-text", href: "#"},
        {id: "exports", label: "Exports", icon: "export", href: "#"}],
      currentNavId: "reports",
    }, h("div", {style: {display: "flex", alignItems: "center", gap: "var(--space-3)"}}, h(A.AppShell.SidebarToggle, null), h("h1", {style: {margin: 0}}, "Reports")),
      h("p", {className: "muted"}, "Six months of runs, by outcome.")),
  },
  {
    variant: "Sidebar to the top, every collapse button",
    name: "The collapse button in every look",
    description: "`AppShell.SidebarToggle` takes the looks of IconButton: appearance, tone, size, glow, ring and quiet. Every button here collapses the sidebar. Flip the switches to see glow, ring and quiet.",
    uses: ["AppShell", "Sidebar", "Stack", "Cluster", "Switch"],
    embed: true,
    layoutProprio: true,
    tituloProprio: true,
    code: `const [glow, setGlow] = useState(true);
const [ring, setRing] = useState(false);
const [quiet, setQuiet] = useState(false);

<AppShell layout="sidebar" themeToggle={false} sidebarVariant="flush" sidebarCollapsible
  brand={<Sidebar.Brand logo="A" name="Acme" description="Workspace" />} navItems={navItems} currentNavId="reports">
  <div style={{display: "flex", alignItems: "center", gap: "var(--space-3)"}}>
    <AppShell.SidebarToggle />
    <h1>Reports</h1>
  </div>
  <Stack gap="normal">
    <Cluster>
${linhaDeBotoes(APARENCIAS, (v) => `appearance="${v}"`)}
    </Cluster>
    <Cluster>
${linhaDeBotoes(TONS, (v) => `appearance="soft" tone="${v}"`)}
    </Cluster>
    <Cluster>
${linhaDeBotoes(TAMANHOS, (v) => `appearance="soft" size="${v}"`)}
    </Cluster>
    <AppShell.SidebarToggle appearance="soft" tone="brand" glow={glow} ring={ring} quiet={quiet} />
    <Cluster>
      <Switch label="glow" checked={glow} onCheckedChange={setGlow} />
      <Switch label="ring" checked={ring} onCheckedChange={setRing} />
      <Switch label="quiet" checked={quiet} onCheckedChange={setQuiet} />
    </Cluster>
  </Stack>
</AppShell>`,
    render: () => h(BotaoEmCadaJeito),
  },
  {
    variant: "Sidebar to the top, with a bar",
    name: "A bar over the content alone",
    description: "Pass `topbar` and the bar comes back over the content column only, with the collapse button first in it. What goes in `topbarActions` sits at its far end, away from the title — search, the theme switch, the account. The sidebar keeps running from top to bottom.",
    uses: ["AppShell", "Sidebar", "SearchField"],
    embed: true,
    layoutProprio: true,
    tituloProprio: true,
    code: `<AppShell
  layout="sidebar"
  sidebarVariant="flush"
  sidebarCollapsible
  brand={<Sidebar.Brand logo="A" name="Acme" description="Workspace" />}
  topbar={<strong>Reports</strong>}
  topbarActions={<SearchField aria-label="Search" placeholder="Search…" />}
  navItems={items}
  currentNavId="reports"
>
  <h1>Reports</h1>
</AppShell>`,
    render: () => h(AppShellVivo, {
      layout: "sidebar", sidebarVariant: "flush", sidebarCollapsible: true,
      brand: h(A.Sidebar.Brand, {logo: "A", name: "Acme", description: "Workspace"}),
      // MNT-37: a busca vai na ponta (`topbarActions`). Antes, o exemplo empurrava a busca com `margin-inline-start: auto` no
      // `render`, e o código mostrado (sem o empurrão) a deixava colada no título.
      topbar: h("strong", null, "Reports"),
      topbarActions: h("div", {style: {minWidth: "180px"}}, h(A.SearchField, {"aria-label": "Search", placeholder: "Search…"})),
      navItems: [{id: "overview", label: "Overview", icon: "house", href: "#"}, {id: "reports", label: "Reports", icon: "file-text", href: "#"},
        {id: "exports", label: "Exports", icon: "export", href: "#"}],
      currentNavId: "reports",
    }, h("h1", null, "Reports"), h("p", {className: "muted"}, "Six months of runs, by outcome.")),
  },
  // O BLOCO 2 (0.44.0): as quinze laterais aprovadas pelo Victor em 21/10/2026, cada arranjo novo numa página — os jeitos de
  // recolher (cápsula e fora da tela), o botão dentro da lateral e a trilha das seções com o painel.
  {
    variant: "Capsule",
    name: "The sidebar that becomes a capsule",
    description: "`sidebarCollapsible=\"capsule\"`: collapsed, the floating sidebar keeps its rail of icons with the control radius — a capsule — instead of the card radius. The button at the seam collapses and expands it, and so does Ctrl+B (Cmd+B on a Mac).",
    uses: ["AppShell", "Sidebar"],
    embed: true,
    layoutProprio: true,
    tituloProprio: true,
    code: `<AppShell
  layout="sidebar"
  sidebarVariant="floating"
  themeToggle={false}
  sidebarCollapsible="capsule"
  defaultSidebarCollapsed
  brand={<Sidebar.Brand variant="plain" logo={<Icon name="cube" />} name="Acme" />}
  navItems={items}
  currentNavId="tasks"
>
  <div style={{display: "flex", alignItems: "center", gap: "var(--space-3)"}}>
    <AppShell.SidebarToggle />
    <h1>Tasks</h1>
  </div>
</AppShell>`,
    render: () => h(AppShellVivo, {
      layout: "sidebar", sidebarVariant: "floating", themeToggle: false, sidebarCollapsible: "capsule", defaultSidebarCollapsed: true,
      brand: h(A.Sidebar.Brand, {variant: "plain", logo: h(A.Icon, {name: "cube"}), name: "Acme"}),
      navItems: ITENS, currentNavId: "tasks",
    }, titulo("Tasks"), h("p", {className: "muted"}, "Three tasks are due this week.")),
  },
  {
    variant: "Off-canvas",
    name: "The sidebar that leaves the screen",
    description: "`sidebarCollapsible=\"offcanvas\"`: collapsed, the sidebar leaves the screen and the content takes the whole width. The button beside the title brings it back. This is the off-canvas mode.",
    uses: ["AppShell", "Sidebar"],
    embed: true,
    layoutProprio: true,
    tituloProprio: true,
    code: `<AppShell
  layout="sidebar"
  themeToggle={false}
  sidebarVariant="flush"
  sidebarCollapsible="offcanvas"
  brand={<Sidebar.Brand variant="plain" logo={<Icon name="cube" />} name="Acme" />}
  navItems={items}
  currentNavId="docs"
>
  <div style={{display: "flex", alignItems: "center", gap: "var(--space-3)"}}>
    <AppShell.SidebarToggle />
    <h1>Docs</h1>
  </div>
</AppShell>`,
    render: () => h(AppShellVivo, {
      layout: "sidebar", themeToggle: false, sidebarVariant: "flush", sidebarCollapsible: "offcanvas",
      brand: h(A.Sidebar.Brand, {variant: "plain", logo: h(A.Icon, {name: "cube"}), name: "Acme"}),
      navItems: ITENS, currentNavId: "docs",
    }, titulo("Docs"), h("p", {className: "muted"}, "Press the button beside the title to hide and bring back the sidebar.")),
  },
  {
    variant: "Button inside",
    name: "The collapse button inside the sidebar",
    description: "`sidebarToggle=\"none\"` keeps the shell from placing its own button, and the app puts `Sidebar.Toggle` where it wants — here, as the `action` of the brand at the top of the sidebar. Collapsed, the button moves under the logo.",
    uses: ["AppShell", "Sidebar"],
    embed: true,
    layoutProprio: true,
    tituloProprio: true,
    code: `<AppShell
  layout="sidebar"
  themeToggle={false}
  sidebarVariant="flush"
  sidebarCollapsible="icon"
  sidebarToggle="none"
  brand={<Sidebar.Brand variant="plain" logo={<Icon name="cube" />} name="Acme" action={<Sidebar.Toggle />} />}
  navItems={items}
  currentNavId="schedule"
>
  <h1>Schedule</h1>
</AppShell>`,
    render: () => h(AppShellVivo, {
      layout: "sidebar", themeToggle: false, sidebarVariant: "flush", sidebarCollapsible: "icon", sidebarToggle: "none",
      brand: h(A.Sidebar.Brand, {variant: "plain", logo: h(A.Icon, {name: "cube"}), name: "Acme", action: h(A.Sidebar.Toggle, null)}),
      navItems: ITENS, currentNavId: "schedule",
    }, h("h1", null, "Schedule"), h("p", {className: "muted"}, "The button lives in the sidebar, next to the brand.")),
  },
  {
    variant: "Sections, docked",
    name: "Sections with the list beside them",
    description: "`sidebarPanel=\"docked\"`: the first level of `navItems` becomes sections — a rail of icons — and the list of the chosen section sits in a panel beside it. Collapsing hides the panel and keeps the rail.",
    uses: ["AppShell", "Sidebar", "Badge"],
    embed: true,
    layoutProprio: true,
    tituloProprio: true,
    code: `<AppShell
  layout="sidebar"
  themeToggle={false}
  sidebarCollapsible
  sidebarPanel="docked"
  brand={<Sidebar.Brand variant="plain" logo={<Icon name="cube" />} name="Acme" />}
  navItems={[
    {id: "home", label: "Home", icon: "house", items: [
      {id: "overview", label: "Overview", icon: "squares-four", href: "/"},
      {id: "orders", label: "Orders", icon: "receipt", href: "/orders"},
    ]},
    {id: "dashboard", label: "Dashboard", icon: "chart-bar", items: [
      {id: "analytics", label: "Analytics", icon: "chart-line", href: "/analytics"},
    ]},
  ]}
  currentNavId="orders"
>
  <h1>Orders</h1>
</AppShell>`,
    render: () => h(AppShellVivo, {
      layout: "sidebar", themeToggle: false, sidebarCollapsible: true, sidebarPanel: "docked",
      brand: h(A.Sidebar.Brand, {variant: "plain", logo: h(A.Icon, {name: "cube"}), name: "Acme"}),
      navItems: SECOES, currentNavId: "orders",
    }, titulo("Orders"), h("p", {className: "muted"}, "Pick a section on the rail: its list opens beside it.")),
  },
  {
    variant: "Sections, overlay",
    name: "Sections with the list over the page",
    description: "`sidebarPanel=\"overlay\"`: the rail of sections stays narrow, and the list of a section opens over the page, next to its icon. Focus moves into the list, and Escape or a click outside closes it.",
    uses: ["AppShell", "Sidebar", "Badge"],
    embed: true,
    layoutProprio: true,
    tituloProprio: true,
    code: `<AppShell
  layout="sidebar"
  sidebarCollapsible={false}
  themeToggle={false}
  sidebarPanel="overlay"
  brand={<Sidebar.Brand variant="plain" logo={<Icon name="cube" />} name="Acme" />}
  navItems={sections}
  currentNavId="orders"
>
  <h1>Orders</h1>
</AppShell>`,
    render: () => h(AppShellVivo, {
      layout: "sidebar", sidebarCollapsible: false, themeToggle: false, sidebarPanel: "overlay",
      brand: h(A.Sidebar.Brand, {variant: "plain", logo: h(A.Icon, {name: "cube"}), name: "Acme"}),
      navItems: SECOES, currentNavId: "orders",
    }, h("h1", null, "Orders"), h("p", {className: "muted"}, "Press an icon on the rail: its list opens over the page.")),
  },
  {
    variant: "Current item",
    name: "The current item of the sidebar, five ways",
    description: "`sidebarIndicator` sets how the item you are on is drawn: `brand` (the default), `segment` (the capsule of the selected tab, with no line), `segment-dot`, `segment-line` and `subtle`. Switch them here, on the real shell.",
    uses: ["AppShell", "Sidebar", "RadioGroup"],
    embed: true,
    layoutProprio: true,
    tituloProprio: true,
    code: `const ways = [
  {label: "Brand", sidebarIndicator: "brand"},
  {label: "Segment", sidebarIndicator: "segment"},
  {label: "Dot", sidebarIndicator: "segment-dot"},
  {label: "Line", sidebarIndicator: "segment-line"},
  {label: "Subtle", sidebarIndicator: "subtle"},
] as const;

function Shell() {
  const [way, setWay] = useState<(typeof ways)[number]>(ways[1]);
  return (
    <AppShell
      layout="sidebar"
      sidebarIndicator={way.sidebarIndicator}
      brand={<Sidebar.Brand variant="plain" logo={<Icon name="cube" />} name="Acme" />}
      navItems={items}
      currentNavId="tasks"
    >
      <h1>Tasks</h1>
      <RadioGroup label="The current item" orientation="horizontal" value={way.sidebarIndicator}
        onValueChange={(v) => setWay(ways.find((w) => w.sidebarIndicator === v)!)}>
        {ways.map((w) => <Radio key={w.sidebarIndicator} value={w.sidebarIndicator} label={w.label} />)}
      </RadioGroup>
    </AppShell>
  );
}

<Shell />`,
    render: () => h(CincoJeitos),
  },
];
