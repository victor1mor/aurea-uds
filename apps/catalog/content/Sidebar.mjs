import {createElement as h, Fragment, useEffect, useRef, useState} from "react";
import {Sidebar, Badge, Avatar, IconButton, Kbd, SearchField, Header, Text, Icon, useSidebar, useResponsiveValue, Stack, Cluster, Switch} from "../../../packages/react/dist/index.js";
import {ComAtual} from "./_estado.mjs";
// O atual que o clique move (06/11/2026): o exemplo guarda o atual, como a rota do app guardaria — ver `ComAtual`.
const SidebarVivo = (p) => h(ComAtual, {componente: Sidebar, ...p});

// A MOLDURA É UM APP EM MINIATURA (09/12/2026). O Victor: "o botão sozinho não serve pra nada" e todos os exemplos com o
// botão de recolher funcionando, num lugar que faça sentido, como num app. Cada exemplo tem a lateral e, ao lado, o
// conteúdo com a barra de cima — o `Sidebar.Toggle` à esquerda e o título da página —, como os apps fazem. O estado mora no
// `Sidebar.Provider`: o exemplo que mostra a lateral recolhida começa com `defaultCollapsed`, os outros abertos.
// A FILA É UM `flex`, e a coluna acompanha sozinha: fora do `AppShell` a lateral tem a largura dela (aberta, a
// `--sidebar-width`; recolhida, a `--sidebar-rail`; a flutuante com a margem dela — o PV-14) e dobra com a mola. A moldura
// não calcula coluna nenhuma (a de antes, 18/08/2026, calculava, de quando a lateral solta esticava pela largura toda).
// O que continua da moldura de antes: o embed é um DOCUMENTO de verdade (`embed: true`, viewport própria, onde `100vh`
// significa o que diz); o `<main>` fica AO LADO da lateral, nunca em volta (`landmark-complementary-is-top-level`); o `h1`
// quem dá é o gerador, e o título da barra é texto (`Text type="h6"`), não um segundo `h1`; e `--topbar-height: 0px`,
// porque a lateral reserva no topo a barra do `AppShell`, que aqui não existe (a barra mora no conteúdo).
// A BARRA PINTA O FUNDO DA PÁGINA (`--background`), e a moldura do site é a cor da caixa de prévia (`--surface-inset`): a
// barra saía como uma faixa de outra cor (245 contra 239, no claro). A moldura não pinta fundo próprio (21/10/2026, e o
// `moldura-da-previa.spec` cobra); ela diz que a "página" do app em miniatura é a caixa — `--background` vale a cor da caixa
// aqui dentro, como o `--topbar-height` acima. A peça não muda.
// Com `placement="right"` a lateral vai para a direita, e o botão para a ponta da barra, do lado dela.
const TITULO = "Components";
const barraDoApp = (direita = false) => h(Header, {variant: "flush", size: "sm",
  brand: direita ? h(Text, {type: "h6"}, TITULO) : h(Fragment, null, h(Sidebar.Toggle, null), h(Text, {type: "h6"}, TITULO)),
  actions: direita ? h(Sidebar.Toggle, null) : undefined});
// A MOLDURA CRESCE QUANDO A LATERAL RECOLHE (09/12/2026). Recolhida, a pessoa do pé fica empilhada (a foto e o sair) e mais
// alta, e o último item da lista ficava escondido embaixo dela — a trilha não mostra a barra de rolagem, e ninguém via que
// havia mais. A página do site cresce a moldura até o conteúdo caber (ADR-0093) quando o documento dela avisa: ao carregar,
// ao mudar de tamanho (`resize`)... — e recolher não muda o tamanho de nada que ela observa. Aqui o exemplo avisa pelo
// mesmo caminho, no quadro seguinte à troca (o primeiro desenho a página já mede).
function AvisaAMoldura() {
  const recolhida = useSidebar()?.collapsed;
  const primeira = useRef(true);
  useEffect(() => {
    if (primeira.current) { primeira.current = false; return undefined; }
    const q = requestAnimationFrame(() => dispatchEvent(new Event("resize")));
    return () => cancelAnimationFrame(q);
  }, [recolhida]);
  return null;
}
const filaDoApp = (lateral, direita = false) => {
  // `overflow: hidden`: numa moldura estreita (320, 375) com a lateral aberta, a coluna do conteúdo fica com 56, e a barra e o
  // título passavam dela e faziam a página rolar de lado (a varredura do WebKit e do Chromium achou, 09/12/2026).
  const conteudo = h("main", {style: {flex: "1 1 0", minWidth: 0, overflow: "hidden"}}, barraDoApp(direita));
  return h("div", {style: {display: "flex", height: "100vh", "--background": "var(--surface-inset)", "--topbar-height": "0px"}},
    direita ? conteudo : lateral, direita ? lateral : conteudo, h(AvisaAMoldura, null));
};
const app = ({recolhida = false, collapsible, ...props}) => h(Sidebar.Provider, {defaultCollapsed: recolhida, collapsible},
  filaDoApp(h(SidebarVivo, props), props.placement === "right"));
// O código mostrado é o do app: o provedor, a fila, a lateral e a barra com o botão.
const recuar = (texto, n) => texto.split("\n").map((l) => " ".repeat(n) + l).join("\n");
const codigoDoApp = (lateral, {recolhida = false, collapsible, direita = false} = {}) => {
  const provedor = ["Sidebar.Provider", recolhida && "defaultCollapsed", collapsible && `collapsible="${collapsible}"`].filter(Boolean).join(" ");
  const barra = direita
    ? '<Header variant="flush" size="sm" brand={<Text type="h6">Components</Text>} actions={<Sidebar.Toggle />} />'
    : '<Header variant="flush" size="sm" brand={<><Sidebar.Toggle /><Text type="h6">Components</Text></>} />';
  const conteudo = `<main style={{flex: 1, minWidth: 0, overflow: "hidden"}}>\n  ${barra}\n</main>`;
  return `<${provedor}>\n  <div style={{display: "flex", height: "100vh"}}>\n${recuar(direita ? conteudo : lateral, 4)}\n`
    + `${recuar(direita ? lateral : conteudo, 4)}\n  </div>\n</Sidebar.Provider>`;
};

// O topo e o pé fixos (4-C, 23/10/2026): a marca do app em cima, a pessoa e o sair embaixo — a variação 11 das quinze
// laterais aprovadas pelo Victor. Os mesmos três itens: a lista do meio é a de sempre.
const marcaDoApp = h(Sidebar.Brand, {logo: "A", name: "Acme Plans", description: "Workspace"});
const pessoa = h(Sidebar.User, {avatar: h(Avatar, {fallback: "KM", alt: ""}), name: "Kate Moore", description: "Admin",
  action: h(IconButton, {icon: "sign-out", label: "Log out", size: "sm"})});
const busca = [
  h(Sidebar.Show, {key: "a", when: "expanded"}, h(SearchField, {placeholder: "Search", "aria-label": "Search"})),
  h(Sidebar.Show, {key: "r", when: "collapsed"}, h(IconButton, {icon: "magnifying-glass", label: "Search"})),
];

const ITENS = [
  {id: "button", label: "Button", icon: "plus", href: "../button.html",
    badge: h(Badge, {variant: "primary"}, "12")},
  {id: "navlist", label: "NavList", icon: "list-bullets", href: "../navlist.html"},
  {id: "sidebar", label: "Sidebar", icon: "layout", href: "../sidebar.html"},
];

// Uma lista longa, para a barra de rolagem existir: com três itens a lateral não rola, e o `scrollbar` não teria o que
// mostrar. Os nomes são páginas de verdade do site.
const MUITOS = ["Accordion", "Alert", "Avatar", "Badge", "Banner", "Breadcrumb", "Button", "ButtonGroup", "Calendar",
  "Card", "Checkbox", "ColorArea", "ColorField", "Combobox", "DataGrid", "DatePicker", "Dialog", "Drawer", "Field",
  "Input", "Progress", "Radio", "Select", "Sidebar", "Slider", "Switch", "Tabs", "Textarea", "Toggle", "Tooltip"]
  .map((nome) => ({id: nome.toLowerCase(), label: nome, icon: "file-text", href: `../${nome.toLowerCase()}.html`}));

// O bloco 2 (0.44.0): as listas e o arranjo dos exemplos novos.
const INDICADORES = [["brand", "Brand"], ["segment", "Segment"], ["segment-dot", "Segment with a dot"],
  ["segment-line", "Segment with a line"], ["subtle", "Subtle"]];
const SECOES = [
  {id: "s-home", label: "Home", icon: "house", items: [
    {id: "overview", label: "Overview", icon: "squares-four", href: "#"},
    {id: "orders", label: "Orders", icon: "receipt", href: "#"},
    {id: "inbox", label: "Inbox", icon: "tray", href: "#", badge: h(Badge, null, "4")},
  ]},
  {id: "s-dash", label: "Dashboard", icon: "chart-bar", items: [
    {id: "d-overview", label: "Overview", icon: "squares-four", href: "#"},
    {id: "analytics", label: "Analytics", icon: "chart-line", href: "#"},
  ]},
];
const DOBRA = [
  {id: "file", label: "File", collapsible: true, action: h(IconButton, {icon: "plus", label: "Add to File", size: "xs"}), items: [
    {id: "store", label: "Store", icon: "storefront", href: "#", action: h(IconButton, {icon: "dots-three", label: "Store options", size: "xs"})},
    {id: "company", label: "Company", icon: "buildings", href: "#"},
  ]},
  {id: "archive", label: "Archive", collapsible: true, defaultOpen: false, items: [
    {id: "old", label: "Old projects", icon: "archive", href: "#"},
  ]},
];
const TIMES = [
  {id: "home", label: "Home", icon: "house", href: "#"},
  "separator",
  {id: "catalog", label: "Catalog", avatar: {fallback: "CA"}, href: "#", badge: h(Kbd, null, "⌘1")},
  {id: "warpspeed", label: "Warpspeed", avatar: {fallback: "WA"}, href: "#", badge: h(Kbd, null, "⌘2")},
];
// A lateral solta com o estado no provedor: a coluna dela acompanha o estado (aberta, a largura da lateral; fora da tela,
// zero), e o botão de recolher mora ao lado do título.
function Arranjo() {
  const estado = useSidebar();
  // Na tela estreita, a coluna deixa sempre o lugar do botão ao lado (64): a 320 ele passava da tela.
  const coluna = estado?.collapsed ? "0px" : "min(calc(var(--sidebar-width) + var(--space-4) * 2), calc(100% - var(--space-16)))";
  // A barra de cima, como nos outros exemplos (09/12/2026): o botão e o título, e não o botão sozinho no conteúdo.
  return h("div", {style: {display: "grid", gridTemplateColumns: `${coluna} minmax(0,1fr)`, height: "100vh",
    "--background": "var(--surface-inset)", "--topbar-height": "0px"}},
    h(SidebarVivo, {label: "Components offcanvas", current: "button", items: ITENS, footer: h(Sidebar.Toggle, {variant: "item"})}),
    // `gridColumn: 2`: fora da tela, a lateral sai do fluxo (`display: none`), e o conteúdo caía na coluna dela, de 0 — a
    // barra se espremia ali, e o botão ficava com 22 de largura.
    // `overflow: hidden`: aberta numa moldura estreita (320, 375), a coluna do conteúdo fica com 64, e a barra passava dela —
    // a página rolava de lado (a varredura do Chromium e do Firefox achou, 09/12/2026).
    h("main", {style: {minWidth: 0, gridColumn: 2, overflow: "hidden"}}, barraDoApp()));
}
// A NAVEGAÇÃO DO APP (`children`) também recolhe: ela lê o estado (`useSidebar`) e esconde o nome para os olhos, como a lista
// da lateral faz — o nome fica para o leitor de tela.
function NavDoProjeto() {
  const recolhida = useSidebar()?.collapsed ?? false;
  const [atual, setAtual] = useState("Button");
  return h("nav", {className: "sidebar-nav", "aria-label": "Project"},
    ...[["Button", "plus", "../button.html"], ["Sidebar", "layout", "../sidebar.html"]].map(([rotulo, icone, href]) =>
      h("a", {key: rotulo, href, className: "sidebar-item", "aria-current": rotulo === atual ? "page" : undefined,
        onClick: (e) => { e.preventDefault(); setAtual(rotulo); }},
        h(Icon, {name: icone, weight: rotulo === atual ? "fill" : undefined}),
        h("span", {className: recolhida ? "sidebar-label sr-only" : "sidebar-label"}, rotulo))));
}
// As cinco formas do atual: uma barra só, e o botão recolhe as cinco (o provedor é um só; cada lateral tem o `id` dela, e o
// botão aponta para a caixa das cinco).
function CincoJeitos() {
  const estado = useSidebar();
  // A barra mora DENTRO do `main`, como no app em miniatura dos outros exemplos: solta no corpo, ela era um segundo marco de
  // topo da página (a moldura já tem o dela) — o axe acusou `landmark-no-duplicate-banner` (09/12/2026).
  return h("main", null, barraDoApp(),
    h("div", {id: estado?.id, style: {display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: "var(--space-4)", padding: "var(--space-4)"}},
      ...INDICADORES.map(([valor, rotulo]) => h(SidebarVivo, {key: valor, id: `indicador-${valor}`, indicator: valor, label: rotulo,
        "aria-label": rotulo, current: "button", items: ITENS,
        // maxHeight: a lateral flutuante desconta os 32 da margem dela da altura; sem a margem, o desconto cortava o terceiro
        // item de cada uma (124 em 94 — a varredura de 06/11/2026; o Victor viu o antes e a proposta: "Pode")
        style: {position: "static", height: "auto", maxHeight: "none", margin: 0}}))));
}

// O BOTÃO DE RECOLHER EM CADA JEITO (a auditoria da Codex, 10/12/2026: 19 valores do `Sidebar.Toggle` sem exemplo próprio). O
// mesmo app em miniatura; no conteúdo, uma fileira por eixo — a aparência, o tom e o tamanho —, e cada botão recolhe a lateral
// de verdade (todos leem o mesmo `Sidebar.Provider`). O brilho, o fio e o `quiet` ligam e desligam por chave, ao vivo.
const APARENCIAS = ["soft", "solid", "outline", "link", "nav"];
const TONS = ["brand", "info", "success", "warning", "danger"];
const TAMANHOS = ["xs", "sm", "md", "lg", "xl"];
const fileira = (rotulo, botoes) => h(Stack, {gap: "tight"}, h(Text, {type: "body-sm", color: "muted"}, rotulo), h(Cluster, null, ...botoes));
function CadaJeito() {
  const [glow, setGlow] = useState(true);
  const [ring, setRing] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const lateral = h(SidebarVivo, {label: "Components looks", current: "button", items: ITENS});
  // `auto`, e não `hidden`: as fileiras são mais altas que a moldura, e é pela rolagem que a moldura sabe que tem de crescer.
  const conteudo = h("main", {style: {flex: "1 1 0", minWidth: 0, overflow: "auto"}}, barraDoApp(),
    h("div", {style: {padding: "var(--space-4)"}}, h(Stack, {gap: "normal"},
      fileira("Appearance", APARENCIAS.map((v) => h(Sidebar.Toggle, {key: v, appearance: v}))),
      fileira("Tone", TONS.map((v) => h(Sidebar.Toggle, {key: v, appearance: "soft", tone: v}))),
      fileira("Size", TAMANHOS.map((v) => h(Sidebar.Toggle, {key: v, appearance: "soft", size: v}))),
      fileira("Finish", [h(Sidebar.Toggle, {key: "f", appearance: "soft", tone: "brand", glow, ring, quiet})]),
      h(Cluster, null,
        h(Switch, {label: "glow", checked: glow, onCheckedChange: setGlow}),
        h(Switch, {label: "ring", checked: ring, onCheckedChange: setRing}),
        h(Switch, {label: "quiet", checked: quiet, onCheckedChange: setQuiet})))));
  return h("div", {style: {display: "flex", height: "100vh", "--background": "var(--surface-inset)", "--topbar-height": "0px"}},
    lateral, conteudo, h(AvisaAMoldura, null));
}
// No celular a lateral começa recolhida: aberta, ela deixava uns 80 de largura para as fileiras, e os nomes saíam cortados.
function CadaJeitoNoProvedor() {
  const tela = useResponsiveValue({base: "phone", viewport: {md: "wide"}}, "phone");
  return h(Sidebar.Provider, {key: tela, defaultCollapsed: tela === "phone"}, h(CadaJeito));
}
const linhaDeBotoes = (valores, props) => valores.map((v) => `          <Sidebar.Toggle ${props(v)} />`).join("\n");
const CODIGO_CADA_JEITO = `const [glow, setGlow] = useState(true);
const [ring, setRing] = useState(false);
const [quiet, setQuiet] = useState(false);
const isPhone = useResponsiveValue({base: "phone", viewport: {md: "wide"}}, "phone") === "phone";

<Sidebar.Provider defaultCollapsed={isPhone}>
  <div style={{display: "flex", height: "100vh"}}>
    <Sidebar label="Components" current="button" items={items} />
    <main style={{flex: 1, minWidth: 0, overflow: "auto"}}>
      <Header variant="flush" size="sm" brand={<><Sidebar.Toggle /><Text type="h6">Components</Text></>} />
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
        <Sidebar.Toggle appearance="soft" tone="brand" glow={glow} ring={ring} quiet={quiet} />
        <Cluster>
          <Switch label="glow" checked={glow} onCheckedChange={setGlow} />
          <Switch label="ring" checked={ring} onCheckedChange={setRing} />
          <Switch label="quiet" checked={quiet} onCheckedChange={setQuiet} />
        </Cluster>
      </Stack>
    </main>
  </div>
</Sidebar.Provider>`;

export default {
  description:
    "Sidebar is the <aside> the AppShell composes, and the navigation inside it. Pass `items` "
    + "and it renders the list — icons, groups, one level of nesting, and the current item "
    + "marked with aria-current. Pass children instead and the markup is entirely yours.",
  install: 'import {Sidebar} from "@aurea-uds/react";',
  features: [
    "One item shape covers both: an item with `items` and no `href` is a group heading; with an "
    + "href it is a parent with a sublist.",
    "The current item is marked with aria-current=\"page\" — the same attribute the screen "
    + "reader announces and the skin paints, so they cannot drift apart.",
    "Collapsed turns it into an icon rail. The labels stay in the DOM as screen-reader-only "
    + "text. The panel narrows to --sidebar-rail; a floating shell track also preserves its two "
    + "outer margins.",
    "It FLOATS by default — margin, card radius, its own surface. That is what this "
    + "design system looks like everywhere. `variant=\"flush\"` is the one exception it makes to "
    + "that rule, and it is opt-in: against the edges, full height, separated from the content by "
    + "a single rule. It was measured against four shipping admin dashboards. "
    + "Aurea's own pages stay floating; flush is for the "
    + "applications that want it.",
    "AppShell forwards it: `<AppShell sidebarVariant=\"flush\">`. Without that the variant would "
    + "be unreachable for anyone composing through the shell, which is the normal path.",
    "A fixed top and bottom: `header` (the app brand, a search) and `footer` (the person and the sign-out, a short "
    + "list) stay put, and only the list in the middle scrolls. Four parts fill them — `Sidebar.Brand`, `Sidebar.User`, "
    + "`Sidebar.Nav` and `Sidebar.Show` — and each one knows when the sidebar is collapsed.",
    "Below the lg breakpoint (1024px) the AppShell turns it into a drawer with the native "
    + "popover — Escape and click-outside stay native, and the shell normalises focus across "
    + "the three browser engines.",
    "No roving tabindex: site navigation has no APG pattern, and in a sidebar people expect "
    + "Tab to walk the items one by one.",
    "Three ways to collapse (collapsible): the icon rail, the rail as a capsule, and off the screen. Outside the AppShell, "
    + "Sidebar.Provider keeps the state, Sidebar.Toggle collapses it from anywhere, useSidebar reads it, and Ctrl+B (Cmd+B "
    + "on a Mac) toggles it — except while you type in a field.",
    "Groups that fold (collapsible), an action beside a group or an item (action), a gap between sections (\"separator\"), "
    + "a photo in place of the icon (avatar), sections with a panel (panel) and five ways to draw the current item "
    + "(indicator).",
    "A dark sidebar on any page (contrast): dark on the light theme, darker than the page on the dark one.",
  ],
  examples: [
    {
      title: "Full · floating — the default",
      description: "Icons, an accessory on the right, and the item you are on.",
      code: codigoDoApp(`<Sidebar
  label="Components"
  current="button"
  items={[
    {id: "button", label: "Button", icon: "plus", href: "../button.html", badge: <Badge variant="primary">12</Badge>},
    {id: "navlist", label: "NavList", icon: "list-bullets", href: "../navlist.html"},
    {id: "sidebar", label: "Sidebar", icon: "layout", href: "../sidebar.html"},
  ]}
/>`),
      embed: true,
      layoutProprio: true,
      render: () => app({label: "Components", current: "button", items: ITENS}),
    },
    {
      title: "Groups and one level of nesting",
      description:
        "A group has a label and no link of its own. A parent that navigates keeps its link and "
        + "gains a sublist.",
      code: codigoDoApp(`<Sidebar
  label="Catalog"
  current="sidebar"
  items={[
    {id: "components", label: "Components", items: [
      {id: "button", label: "Button", icon: "plus", href: "../button.html"},
      {id: "navigation", label: "Navigation", icon: "list-bullets", href: "../navlist.html", items: [
        {id: "navlist", label: "NavList", href: "../navlist.html"},
        {id: "sidebar", label: "Sidebar", href: "../sidebar.html"},
      ]},
    ]},
    {id: "shells", label: "Shells", items: [
      {id: "appshell", label: "AppShell", href: "../appshell.html"},
    ]},
  ]}
/>`),
      embed: true,
      layoutProprio: true,
      render: () => app({
        label: "Catalog", current: "sidebar",
        items: [
          {id: "components", label: "Components", items: [
            {id: "button", label: "Button", icon: "plus", href: "../button.html"},
            {id: "navigation", label: "Navigation", icon: "list-bullets", href: "../navlist.html", items: [
              {id: "navlist", label: "NavList", href: "../navlist.html"},
              {id: "sidebar", label: "Sidebar", href: "../sidebar.html"},
            ]},
          ]},
          {id: "shells", label: "Shells", items: [
            {id: "appshell", label: "AppShell", href: "../appshell.html"},
          ]},
        ],
      }),
    },
    {
      title: "Slim · floating — the icon rail",
      description:
        "Same list, same DOM. The labels become screen-reader-only, so the rail never turns into "
        + "a column of unnamed icons.",
      code: codigoDoApp(`<Sidebar label="Components" current="button" items={items} />`, {recolhida: true}),
      embed: true,
      layoutProprio: true,
      render: () => app({recolhida: true, label: "Components rail", current: "button", items: ITENS}),
    },
    {
      title: "Full · flush — the one exception",
      description: "The variant that gives up the floating box: it sits against the edges, takes "
        + "the full height and is separated from the content by a single rule instead of a gap. "
        + "The rows inside keep the same radius in both variants — what changes is the panel, "
        + "not the line.",
      code: codigoDoApp(`<Sidebar variant="flush" label="Components" current="button" items={items} />`),
      embed: true,
      layoutProprio: true,
      render: () => app({label: "Components flush", variant: "flush", current: "button", items: ITENS}),
    },
    {
      title: "Slim · flush — the rail against the edge",
      description: "The fourth combination: collapsed AND flush. Other systems do the opposite "
        + "of this one — their narrow column floats as a card while the wide one sits flush, "
        + "measured on their own docs: 68px floating against 280px flush. Both pairings exist "
        + "because the two props are separate axes.",
      code: codigoDoApp(`<Sidebar variant="flush" label="Components" current="button" items={items} />`, {recolhida: true}),
      embed: true,
      layoutProprio: true,
      render: () => app({recolhida: true, label: "Components rail flush", variant: "flush", current: "button", items: ITENS}),
    },
    {
      title: "A fixed top and bottom",
      description: "The brand at the top and the person at the bottom stay put; only the list scrolls. Sidebar.Brand "
        + "puts the logo in a square of the primary color; Sidebar.User puts the person in a box, with the action "
        + "beside the name.",
      code: codigoDoApp(`<Sidebar
  variant="flush"
  label="Components"
  current="button"
  items={items}
  header={<Sidebar.Brand logo="A" name="Acme Plans" description="Workspace" />}
  footer={
    <Sidebar.User
      avatar={<Avatar fallback="KM" alt="" />}
      name="Kate Moore"
      description="Admin"
      action={<IconButton icon="sign-out" label="Log out" size="sm" />}
    />
  }
/>`),
      embed: true,
      layoutProprio: true,
      render: () => app({label: "Components with parts", variant: "flush", current: "button", items: ITENS,
        header: marcaDoApp, footer: pessoa}),
    },
    {
      title: "A fixed top and bottom, collapsed",
      description: "Collapsed, the brand keeps only its logo, the search turns into a button (Sidebar.Show), and the "
        + "person becomes the avatar with the action under it. The names stay for screen readers.",
      code: codigoDoApp(`<Sidebar variant="flush" label="Components" current="button" items={items}
  header={<>
    <Sidebar.Brand logo="A" name="Acme Plans" description="Workspace" />
    <Sidebar.Show when="expanded"><SearchField placeholder="Search" aria-label="Search" /></Sidebar.Show>
    <Sidebar.Show when="collapsed"><IconButton icon="magnifying-glass" label="Search" /></Sidebar.Show>
  </>}
  footer={<Sidebar.User avatar={<Avatar fallback="KM" alt="" />} name="Kate Moore" description="Admin"
    action={<IconButton icon="sign-out" label="Log out" size="sm" />} />}
/>`, {recolhida: true}),
      embed: true,
      layoutProprio: true,
      render: () => app({recolhida: true, label: "Components with parts rail", variant: "flush", current: "button",
        items: ITENS, header: h(Fragment, null, marcaDoApp, ...busca), footer: pessoa}),
    },
    {
      title: "Bring your own navigation",
      description:
        "children still works and is not legacy: when the list comes from a router or a CMS, the "
        + "<nav> and its label are yours.",
      code: `function ProjectNav() {
  const collapsed = useSidebar()?.collapsed;
  return (
    <nav className="sidebar-nav" aria-label="Project">
      <a className="sidebar-item" href="../button.html" aria-current="page">
        <Icon name="plus" weight="fill" />
        <span className={collapsed ? "sidebar-label sr-only" : "sidebar-label"}>Button</span>
      </a>
      <a className="sidebar-item" href="../sidebar.html">
        <Icon name="layout" />
        <span className={collapsed ? "sidebar-label sr-only" : "sidebar-label"}>Sidebar</span>
      </a>
    </nav>
  );
}

` + codigoDoApp(`<Sidebar>
  <ProjectNav />
</Sidebar>`),
      embed: true,
      layoutProprio: true,
      render: () => h(Sidebar.Provider, null, filaDoApp(h(Sidebar, null, h(NavDoProjeto, null)))),
    },
    {
      title: "Plain — no box",
      description: "No background, no line, no shadow: the items sit loose on the page, in the floating sidebar's "
        + "place and height. It is the \"On this page\" column of a documentation site.",
      code: codigoDoApp(`<Sidebar variant="plain" label="Components" current="button" items={items} />`),
      embed: true,
      layoutProprio: true,
      render: () => app({label: "Components", variant: "plain", current: "button", items: ITENS}),
    },
    {
      title: "An item you cannot open",
      description: "disabled on an item dims it, and it neither navigates nor runs its press; it stays in the Tab order, so "
        + "keyboard users know it is there.",
      code: codigoDoApp(`<Sidebar label="Components" current="button"
  items={[...items, {id: "billing", label: "Billing", icon: "credit-card", href: "../billing.html", disabled: true}]} />`),
      embed: true,
      layoutProprio: true,
      render: () => app({label: "Components", current: "button",
        items: [...ITENS, {id: "billing", label: "Billing", icon: "credit-card", href: "../billing.html", disabled: true}]}),
    },
    {
      title: "On the right",
      description: "placement=\"right\" puts the sidebar on the other side of the screen, with the content before it. "
        + "It is the AppShell's aside column.",
      code: codigoDoApp(`<Sidebar placement="right" label="Components" current="button" items={items} />`, {direita: true}),
      embed: true,
      layoutProprio: true,
      render: () => app({label: "Components", placement: "right", current: "button", items: ITENS}),
    },
    {
      title: "Scrollbar always on",
      description: "By default the scrollbar is light and hidden at rest, and comes back with the pointer, with focus "
        + "inside, and always on a touch screen. scrollbar=\"visible\" keeps it on screen all the time.",
      code: codigoDoApp(`<Sidebar scrollbar="visible" label="Components" current="button" items={items} />`),
      embed: true,
      layoutProprio: true,
      // a moldura que mostra a rolagem fica na altura de sempre (ADR-0093): crescida, a lista caberia e a barra sumiria
      alturaFixa: true,
      render: () => app({label: "Components", scrollbar: "visible", current: "button", items: MUITOS}),
    },
    // O BLOCO 2 (0.44.0) — o que faltava das quinze laterais aprovadas pelo Victor em 21/10/2026, cada coisa num exemplo vivo.
    {
      title: "The current item, five ways",
      description: "indicator sets how the item you are on is drawn. brand is the default. segment is the capsule of the "
        + "selected tab, with the text color and no line; segment-dot and segment-line add a yellow dot or the yellow line; "
        + "subtle is the gray alone.",
      code: `<Sidebar.Provider>
  <Header variant="flush" size="sm" brand={<><Sidebar.Toggle /><Text type="h6">Components</Text></>} />
  <Sidebar indicator="brand" label="Brand" current="button" items={items} />
  <Sidebar indicator="segment" label="Segment" current="button" items={items} />
  <Sidebar indicator="segment-dot" label="Segment with a dot" current="button" items={items} />
  <Sidebar indicator="segment-line" label="Segment with a line" current="button" items={items} />
  <Sidebar indicator="subtle" label="Subtle" current="button" items={items} />
</Sidebar.Provider>`,
      embed: true,
      layoutProprio: true,
      render: () => h("div", {style: {minHeight: "100vh", "--background": "var(--surface-inset)", "--topbar-height": "0px"}},
        h(Sidebar.Provider, {id: "indicators"}, h(CincoJeitos, null))),
    },
    // MNT-36 (0.50.0): a lateral de contraste — a forma A da bancada das 13 marcas.
    {
      title: "Dark on any page",
      description: "contrast keeps the sidebar dark in both themes: it carries the dark theme inside, like the contrast card. "
        + "On a light page it is the dark card; on a dark page it goes darker than the page, so it still stands apart. "
        + "AppShell forwards it as sidebarContrast.",
      code: codigoDoApp(`<Sidebar
  contrast
  label="Components"
  current="button"
  items={items}
  header={<Sidebar.Brand logo="A" name="Acme Plans" description="Workspace" />}
  footer={<Sidebar.User avatar={<Avatar fallback="KM" alt="" />} name="Kate Moore" description="Admin"
    action={<IconButton icon="sign-out" label="Log out" size="sm" />} />}
/>`),
      embed: true,
      layoutProprio: true,
      render: () => app({label: "Components on a dark sidebar", contrast: true, current: "button", items: ITENS,
        header: marcaDoApp, footer: pessoa}),
    },
    {
      title: "Dark, against the edge",
      description: "contrast works with every arrangement. With variant=\"flush\" the dark sidebar sits against the edge, "
        + "full height, with square corners; in the AppShell, sidebarVariant=\"flush\" sidebarContrast.",
      code: codigoDoApp(`<Sidebar
  contrast
  variant="flush"
  label="Components"
  current="button"
  items={items}
  header={<Sidebar.Brand logo="A" name="Acme Plans" description="Workspace" />}
  footer={<Sidebar.User avatar={<Avatar fallback="KM" alt="" />} name="Kate Moore" description="Admin"
    action={<IconButton icon="sign-out" label="Log out" size="sm" />} />}
/>`),
      embed: true,
      layoutProprio: true,
      render: () => app({label: "Components on a dark flush sidebar", contrast: true, variant: "flush", current: "button",
        items: ITENS, header: marcaDoApp, footer: pessoa}),
    },
    {
      title: "Collapsed into a capsule",
      description: "collapsible=\"capsule\": the rail of icons keeps the control radius instead of the card radius. In the AppShell "
        + "it is sidebarCollapsible=\"capsule\".",
      code: codigoDoApp(`<Sidebar label="Components" current="button" items={items} />`, {recolhida: true, collapsible: "capsule"}),
      embed: true,
      layoutProprio: true,
      render: () => app({recolhida: true, collapsible: "capsule", label: "Components capsule", current: "button", items: ITENS}),
    },
    {
      title: "Off the screen, with its own state",
      description: "Outside the AppShell, Sidebar.Provider keeps the state, and Sidebar.Toggle collapses it from anywhere: here "
        + "beside the title, and as a row at the bottom of the sidebar. collapsible=\"offcanvas\" takes the sidebar off the "
        + "screen. Ctrl+B (Cmd+B on a Mac) toggles it too, except while you type in a field.",
      code: codigoDoApp(`<Sidebar label="Components" current="button" items={items}
  footer={<Sidebar.Toggle variant="item" />} />`, {collapsible: "offcanvas"}),
      embed: true,
      layoutProprio: true,
      render: () => h(Sidebar.Provider, {collapsible: "offcanvas"}, h(Arranjo, null)),
    },
    {
      title: "Sections with a panel beside the rail",
      description: "panel=\"docked\": the first level of items becomes sections, shown as a rail of icons, and the list of the "
        + "chosen section sits in a panel beside it. Collapsed, only the rail stays.",
      code: codigoDoApp(`<Sidebar panel="docked" label="Sections" current="orders" items={[
  {id: "home", label: "Home", icon: "house", items: [
    {id: "overview", label: "Overview", icon: "squares-four", href: "/"},
    {id: "orders", label: "Orders", icon: "receipt", href: "/orders"},
  ]},
  {id: "dashboard", label: "Dashboard", icon: "chart-bar", items: [
    {id: "analytics", label: "Analytics", icon: "chart-line", href: "/analytics"},
  ]},
]} />`),
      embed: true,
      layoutProprio: true,
      render: () => h(Sidebar.Provider, null,
        filaDoApp(h(SidebarVivo, {panel: "docked", label: "Sections", current: "orders", items: SECOES}))),
    },
    {
      title: "Sections in a panel over the page",
      description: "panel=\"overlay\": the rail stays narrow, and the list of a section opens over the page, next to its icon. "
        + "Focus moves into the list, and Escape or a click outside closes it.",
      code: `<Sidebar panel="overlay" label="Sections" current="orders" items={sections} />`,
      embed: true,
      layoutProprio: true,
      render: () => h("div", {style: {display: "flex", height: "100vh"}},
        h(SidebarVivo, {panel: "overlay", label: "Sections", current: "orders", items: SECOES}), h("main", null)),
    },
    {
      title: "Groups that fold, with actions",
      description: "A group with collapsible folds its list: the name becomes a button with aria-expanded. action puts a small "
        + "button beside the group (\"+\") or beside an item (\"⋯\") — next to the link, never inside it.",
      code: codigoDoApp(`<Sidebar label="Files" current="store" items={[
  {id: "file", label: "File", collapsible: true,
    action: <IconButton icon="plus" label="Add to File" size="xs" />, items: [
    {id: "store", label: "Store", icon: "storefront", href: "/store",
      action: <IconButton icon="dots-three" label="Store options" size="xs" />},
    {id: "company", label: "Company", icon: "buildings", href: "/company"},
  ]},
  {id: "archive", label: "Archive", collapsible: true, defaultOpen: false, items: [
    {id: "old", label: "Old projects", icon: "archive", href: "/old"},
  ]},
]} />`),
      embed: true,
      layoutProprio: true,
      render: () => app({label: "Files", current: "store", items: DOBRA}),
    },
    {
      title: "Separators and avatars",
      description: "The string \"separator\" between items splits the list with a gap — no line. avatar puts a photo or a team "
        + "logo in place of the icon, and it stays on the rail when the sidebar collapses.",
      code: codigoDoApp(`<Sidebar label="Teams" current="catalog" items={[
  {id: "home", label: "Home", icon: "house", href: "/"},
  "separator",
  {id: "catalog", label: "Catalog", avatar: {fallback: "CA"}, href: "/catalog", badge: <Kbd>⌘1</Kbd>},
  {id: "warpspeed", label: "Warpspeed", avatar: {fallback: "WA"}, href: "/warpspeed", badge: <Kbd>⌘2</Kbd>},
]} />`),
      embed: true,
      layoutProprio: true,
      render: () => app({label: "Teams", current: "catalog", items: TIMES}),
    },
    {
      title: "The collapse button in every look",
      description: "Sidebar.Toggle takes the looks of IconButton: appearance, tone, size, glow, ring and quiet. Every button "
        + "here collapses the sidebar — they all read the same Sidebar.Provider. Flip the switches to see glow, ring and quiet.",
      code: CODIGO_CADA_JEITO,
      embed: true,
      layoutProprio: true,
      render: () => h(CadaJeitoNoProvedor),
    },
  ],
};
