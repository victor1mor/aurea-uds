// O Header do nativo no site (bloco 1, o 5-A — 23/10/2026). Todo valor das props do tipo em exemplo. Os exemplos saem de
// uma função com o nome da peça, porque o `Topbar` (o nome antigo, a mesma peça) mostra os mesmos com o nome dele.
import {createElement as h, useState} from "react";
import {ScrollView, View} from "react-native";
import {Button, Cluster, Header, IconButton, Text, useAureaTokens} from "../../../../packages/native/dist/index.js";
import {cada} from "../_eixos.mjs";

const largo = {width: "100%"};
const MENSAGENS = Array.from({length: 16}, (_, n) => `Message ${n + 1}: the weekly report is ready`);
// A lista que rola por baixo da barra, com o recuo da tela (o `page` do `inset`), dos tokens.
function Rolagem() {
  const t = useAureaTokens();
  return h(ScrollView, {focusable: true, contentContainerStyle: {paddingHorizontal: t.size.space4, gap: t.size.space2}},
    ...MENSAGENS.map((m) => h(Text, {key: m}, m)));
}
const coluna = {display: "grid", gap: "var(--space-4)", width: "100%"};
const acoes = () => h(Cluster, null,
  h(IconButton, {name: "bell", label: "Notifications"}),
  h(IconButton, {name: "user", label: "Account"}));
const ACOES = `  <Cluster>
    <IconButton name="bell" label="Notifications" />
    <IconButton name="user" label="Account" />
  </Cluster>`;

// O cabeçalho de site: o app guarda a página e a área abertas, e o toque troca.
const marca = h(Text, {weight: 700}, "Aurea");
const PAGINAS = [["docs", "Docs"], ["components", "Components"], ["releases", "Releases"]];
const AREAS = [["start", "Getting started"], ["components", "Components"], ["patterns", "Patterns"]];
function ComPaginas({Comp, ...props}) {
  const [aberta, setAberta] = useState("docs");
  return h("div", {style: largo},
    h(Comp, {brand: marca, current: aberta,
      items: PAGINAS.map(([id, label]) => ({id, label, onPress: () => setAberta(id)})), ...props}),
    h(Text, {tone: "muted"}, `Page: ${aberta}`));
}
function ComAreas({Comp, ...props}) {
  const [aberta, setAberta] = useState("start");
  return h("div", {style: largo},
    h(Comp, {variant: "flush", brand: marca, currentTab: aberta, tabsLabel: "Sections",
      tabs: AREAS.map(([id, label]) => ({id, label, onPress: () => setAberta(id)})), ...props}),
    h(Text, {tone: "muted"}, `Section: ${aberta}`));
}
const ITENS_CODIGO = `const items = [
  {id: "docs", label: "Docs", onPress: () => go("docs")},
  {id: "components", label: "Components", onPress: () => go("components")},
  {id: "releases", label: "Releases", href: "https://aureauds.dev/releases"},
];`;

export const apiDaBarra = {
  variant: "The skin. floating is a detached card with its own margin; flush merges into the background and frames the screen; pill is a centered capsule, as wide as what it holds.",
  inset: "Only on flush: the side padding. bar is 20, the default; page is 16, the Screen's, so the title lines up with the content below; none is for a bar that already sits inside padded content. floating and pill ignore it.",
  brand: "What goes first — the app's name or mark. When the bar is short of room it shrinks (a one-line title ends in an ellipsis); the actions beside it keep their size.",
  items: "The site links: {id, label, href?, onPress?}. From 768 wide they stay in the bar; narrower, a menu button opens a panel that drops below the bar. href opens https, mailto and tel addresses.",
  current: "The id of the open page: its link is marked and announced as selected.",
  actions: "What goes at the end of the bar, on every width.",
  menuActions: "Buttons at the foot of the phone menu, after the links.",
  tabs: "The site areas, a second row below: {id, label, href?, icon?, onPress?}.",
  currentTab: "The id of the open area: underlined.",
  tabsEnd: "At the end of the areas row, from 768 wide.",
  tabsLabel: "The accessible name of the areas row.",
  navLabel: "The accessible name of the links.",
  menuLabel: "The accessible name of the menu button.",
  itemsJustify: "Where the links sit in a wide bar: end (default) or start.",
  size: "md (default) or sm, a 56 bar.",
  maxWidth: "Holds the content in a centered column: sm, md, lg, xl, 2xl or full. pill becomes a strip with the capsule inside.",
  divider: "Only flush: a light line at the bottom of the bar.",
  children: "Everything beside the brand: actions, a search, the account. The bar does not stick by itself (React Native has no sticky): put it outside the ScrollView, and it stays.",
};

// `nome` vai no código; `Comp` é a peça que desenha (as duas são a mesma).
export const exemplosDaBarra = (nome, Comp) => [
  {
    title: "Usage",
    code: `<${nome} brand={<Text weight={700}>Aurea</Text>}>
${ACOES}
</${nome}>`,
    render: () => h("div", {style: largo}, h(Comp, {brand: h(Text, {weight: 700}, "Aurea")}, acoes())),
  },
  cada({titulo: "Variants", descricao: "floating is the detached card, flush merges into the background, pill is the centered capsule.",
    valores: ["floating", "flush", "pill"], estilo: coluna,
    codigo: v => `<${nome} variant="${v}" brand={<Text weight={700}>Aurea</Text>}>\n${ACOES}\n</${nome}>`,
    // Numa coluna do nativo, como numa tela: é nela que a `pill` se centraliza.
    peca: v => h(View, null, h(Comp, {variant: v, brand: h(Text, {weight: 700}, "Aurea")}, acoes()))}),
  cada({titulo: "Inset", descricao: "The side padding of the flush bar: 20, 16 to line up with the Screen's content, or none.",
    valores: ["bar", "page", "none"], estilo: coluna,
    codigo: v => `<${nome} variant="flush" inset="${v}" brand={<Text weight={700}>inset ${v}</Text>}>\n${ACOES}\n</${nome}>`,
    peca: v => h(Comp, {variant: "flush", inset: v, brand: h(Text, {weight: 700}, `inset ${v}`)}, acoes())}),
  {
    title: "Site links and the phone menu",
    description: "The links stay in the bar on a wide screen. On a phone, the menu button opens them in a panel that drops from the bar. Needs the list and x icons in the registry.",
    code: `${ITENS_CODIGO}

<${nome} brand={<Text weight={700}>Aurea</Text>} items={items} current={page}
  actions={<IconButton name="user" label="Account" />}
  menuActions={<Button tone="brand" onPress={signIn}>Sign in</Button>} />`,
    render: () => h(ComPaginas, {Comp, actions: h(IconButton, {name: "user", label: "Account"}),
      menuActions: h(Button, {tone: "brand"}, "Sign in")}),
  },
  cada({titulo: "Links justify", descricao: "Where the links sit in a wide bar; on a phone they are in the menu.",
    valores: ["end", "start"], estilo: coluna,
    codigo: v => `<${nome} brand={brand} items={items} current={page} itemsJustify="${v}" />`,
    peca: v => h(ComPaginas, {Comp, itemsJustify: v, navLabel: `Main, ${v}`, menuLabel: `Menu, ${v}`})}),
  {
    title: "Areas",
    description: "tabs is the second row, and currentTab underlines the open one.",
    code: `const tabs = [
  {id: "start", label: "Getting started", onPress: () => go("start")},
  {id: "components", label: "Components", onPress: () => go("components")},
  {id: "patterns", label: "Patterns", onPress: () => go("patterns")},
];

<${nome} variant="flush" brand={<Text weight={700}>Aurea</Text>}
  tabs={tabs} currentTab={area} tabsLabel="Sections" tabsEnd={<Text tone="muted">v1.0</Text>} divider />`,
    render: () => h(ComAreas, {Comp, tabsEnd: h(Text, {tone: "muted"}, "v1.0"), divider: true}),
  },
  cada({titulo: "Size and width", descricao: "sm is the 56 bar; maxWidth holds the content in a centered column.",
    valores: ["sm", "md"], estilo: coluna,
    codigo: v => `<${nome} size="${v}" maxWidth="sm" brand={brand} items={items} current={page} />`,
    peca: v => h(ComPaginas, {Comp, size: v, maxWidth: "sm", navLabel: `Main, size ${v}`, menuLabel: `Menu, size ${v}`})}),
  cada({titulo: "Every width", descricao: "The widths of the web Container, from sm (640) to 2xl (1536); full has no limit. They show on a wide screen — on a phone every one fills the bar.",
    valores: ["sm", "md", "lg", "xl", "2xl", "full"], estilo: coluna,
    codigo: v => `<${nome} variant="flush" maxWidth="${v}" brand={<Text weight={700}>${v}</Text>} actions={<Button size="sm">Sign in</Button>} />`,
    peca: v => h(Comp, {variant: "flush", maxWidth: v, brand: h(Text, {weight: 700}, v), actions: h(Button, {size: "sm"}, "Sign in")})}),
  {
    title: "A long title",
    description: "On a narrow screen the brand gives way: a one-line title ends in an ellipsis, and the actions beside it keep "
      + "their size and stay on the screen.",
    code: `<${nome} variant="flush" inset="page"
  brand={<Text weight={700} numberOfLines={1}>Quarterly report for the north region</Text>}>
  <IconButton name="dots-three" label="More options" />
</${nome}>`,
    render: () => h("div", {style: {width: "min(300px,100%)"}},
      h(Comp, {variant: "flush", inset: "page",
        brand: h(Text, {weight: 700, numberOfLines: 1}, "Quarterly report for the north region")},
      h(IconButton, {name: "dots-three", label: "More options"}))),
  },
  {
    title: "Staying on top",
    description: "The bar stays put because the screen puts it outside the ScrollView — the composition React Native has instead of sticky. Scroll the list: the bar does not move.",
    code: `<View style={{flex: 1}}>
  <${nome} variant="flush" inset="page" brand={<Text weight={700}>Inbox</Text>} />
  <ScrollView contentContainerStyle={{paddingHorizontal: t.size.space4, gap: t.size.space2}}>
    {messages.map(m => <Text key={m.id}>{m.subject}</Text>)}
  </ScrollView>
</View>`,
    render: () => h("div", {style: {width: "100%", height: "16rem", display: "flex", flexDirection: "column"}},
      h(View, {style: {flex: 1}},
        h(Comp, {variant: "flush", inset: "page", brand: h(Text, {weight: 700}, "Inbox")}),
        h(Rolagem))),
  },
];

export default {
  install: 'import {Header} from "@aurea-uds/native";',
  api: apiDaBarra,
  examples: exemplosDaBarra("Header", Header),
};
