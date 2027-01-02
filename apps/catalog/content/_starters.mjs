// STARTERS — o par preview + CÓDIGO de todo componente que ainda não tem arquivo de conteúdo
// próprio. Existe por causa da ADR-0001 (Fase 7): preview e código são NÚCLEO do modelo de
// página, obrigatórios em todo tipo de item. Antes desta lista, 28 páginas de componente não
// tinham preview nenhum ("Preview unavailable") e 16 tinham preview sem código — a aba Code
// simplesmente não existia, então não havia o que copiar.
//
// O arquivo começa como o `fallback` que morava DENTRO de scripts/build-catalog.mjs. Saiu de lá
// por duas razões: conteúdo de produto não mora na ferramenta que o gera (é a lição do achado
// A6), e a versão que morava lá tinha 9 entradas MORTAS — componentes que já tinham arquivo de
// conteúdo próprio e nunca caíam no fallback.
//
// Um componente com arquivo próprio (Button.mjs, Input.mjs…) NÃO entra aqui: o gate reprova a
// entrada duplicada, que é como as 9 mortas apareceram. Starter é o mínimo do modelo; conteúdo
// rico (`features` e `examples`) continua como dívida de conteúdo. `props` não entra mais nessa
// frase: o achado M8 fechou na Parte E e todas as fichas publicam a API.
//
// `note` foi a concessão declarada da página estática: componente cujo conteúdo vive num PORTAL
// (Dialog, Drawer, Tooltip, Popover, os dois menus, NotificationCenter) não existe no HTML pronto —
// renderToStaticMarkup não renderiza portal (medido em 30/07/2026: Dialog aberto = 0 bytes). Desde
// 21/10/2026 a parte viva acende toda caixa: o HTML pronto mostra o DISPARADOR, e o vivo abre a
// janela (ver "OS EXEMPLOS QUE ABREM", abaixo). A nota ficou só onde diz algo além disso.
import {createElement as h, Fragment, useEffect, useRef, useState} from "react";
import * as A from "../../../packages/react/dist/index.js";
// As cores do código, para o exemplo do `CodeBlock` (lote V, 20/10/2026).
// Os módulos de motor opcional vêm por subpath — o catálogo consome a biblioteca como um
// consumidor consome, e é assim que se descobre se a fronteira da Fase 9 é usável. Os pesados (gráficos, editor,
// grade, mapa, QR) moram no `_starters-motores.mjs` desde 21/10/2026; aqui fica o calendário, que é leve.
import {Calendar} from "../../../packages/react/dist/calendar.js";
import {ComAtual, ComIndice, ComOrdem, ComTrilha, ComValor, NavComAtual} from "./_estado.mjs";
// O atual que o clique move (06/11/2026): o shell guarda o item atual da lateral, como a rota do app guardaria (`ComAtual`).
const AppShellVivo = (p) => h(ComAtual, {componente: A.AppShell, valor: "currentNavId", lista: "navItems", ...p});
// O exemplo de cada valor de variação, com o código e a peça da mesma lista (bloco 1, o catálogo fiel — 23/10/2026).
import {cada, eixo} from "./_eixos.mjs";
// Auditoria Codex, lote C, grupo W3 (11/12/2026): o exemplo que funciona como num app.
import {Pedido, CodigoDeVerificacao, SenhaNova} from "./_campos-vivos.mjs";
// Auditoria Codex, lote C, grupos W4 e W5 (11/12/2026): o leiaute e o texto que funcionam como num app.
import {VitrineDeProdutos, DozeColunas, FotoAteABorda, ListaDeArtigos, PagamentoRecusado, PlanosQueSobem, BuscaVazia, AlinhamentoDoTexto, PerfilCarregando, ColunaEstreita, ColunaDeValores, ListaQueReordena, CamadaDoApp} from "./_leiaute-vivo.mjs";
// Auditoria Codex, lote C2, grupos W7 e W8 (11/12/2026): as listas que carregam, os avisos e a navegação, funcionando.
import {ConversaLonga, GaleriaQueCarrega, PainelQueAguenta, EventosAoVivo} from "./_listas-vivas.mjs";
import {FaixaSemControles, CarrosselSozinho, PaletaSemDica, JanelaQueSegura, VideoParado, BarraDeMenus, BuscaQueEspera, PedidosComChip} from "./_avisos-vivos.mjs";
// O botão de recolher em todos os jeitos (a reauditoria da Codex da 0.115.1, as 43 linhas só em composição): o padrão do
// AppShell entra também na página do próprio AppShell, onde se procura o `AppShell.SidebarToggle`.
import PADROES_DO_SHELL from "./patterns/AppShell.mjs";
const BOTAO_EM_CADA_JEITO = PADROES_DO_SHELL.find((p) => p.name === "The collapse button in every look");

// O lote 124 — os números que rolam no KPI, e o brilho de "trabalhando" no Text, com o botão que liga e desliga.
function KPIQueRola() {
  const [v, setV] = useState(9998);
  return h("div", {style: {display: "grid", gap: "var(--space-3)", inlineSize: "100%", maxInlineSize: "19rem"}},
    h(A.KPI, {label: "Revenue", value: "$" + v.toLocaleString("en-US"), trend: "+12% vs last month", direction: "up"}),
    h("div", {style: {display: "flex", gap: "var(--space-2)"}},
      h(A.Button, {variant: "secondary", onPress: () => setV(v + 1)}, "+1"),
      h(A.Button, {variant: "secondary", onPress: () => setV(v + 1200)}, "Up"),
      h(A.Button, {variant: "secondary", onPress: () => setV(Math.max(0, v - 1200))}, "Down")));
}
function TextoQueBrilha() {
  const [ativo, setAtivo] = useState(true);
  return h("div", {style: {display: "grid", gap: "var(--space-3)", justifyItems: "start"}},
    h(A.Text, {shimmer: ativo, type: "h4"}, ativo ? "Generating summary" : "Summary ready"),
    h(A.Button, {variant: "secondary", onPress: () => setAtivo(!ativo)}, ativo ? "Stop" : "Work again"));
}

// A fileira que quebra centraliza cada linha, como a `linha` do `_eixos.mjs` (bloco 1, 23/10/2026).
export const row = {display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "var(--space-3)"};
const stack = {display: "grid", gap: "var(--space-3)"};
// Os 18 tons do Chip em três grupos, na ordem da ficha (o exemplo próprio do Chip; o código e o desenho saem daqui).
const CHIP_GRUPOS = [
  {nome: "How things are", tons: [["neutral", "Draft"], ["primary", "New"], ["info", "Note"], ["success", "Paid"], ["warning", "Due soon"], ["danger", "Overdue"]]},
  {nome: "What a process is doing", tons: [["running", "Running"], ["paused", "Paused"], ["offline", "Offline"], ["review", "In review"]]},
  {nome: "Categories", tons: [["red", "Billing"], ["orange", "Support"], ["green", "Growth"], ["teal", "Data"], ["cyan", "Infra"], ["blue", "Design"], ["violet", "Research"], ["pink", "Brand"]]},
];
// O LIMITE DA PEÇA NA CAIXA (06/11/2026): `--demo-limite`, 30rem na largura normal; no modo "Full width" o site o põe
// em 100% (`_tela-cheia.js`), e a peça ocupa a caixa — antes a caixa crescia e a peça ficava nos 480 (o desenho do
// FigCraft aprovado pelo Victor). O número continua aqui como reserva: fora do site, nada muda.
// A régua a um terço (item 47): a caixa do exemplo tem menos de 640, e os tamanhos de largura saíam todos iguais. Os
// tokens de largura ficam três vezes menores só dentro do exemplo; o texto continua do tamanho normal.
const REGUA_A_UM_TERCO = {"--breakpoint-sm": "213px", "--breakpoint-md": "256px", "--breakpoint-lg": "341px",
  "--breakpoint-xl": "427px", "--breakpoint-2xl": "512px", "--docs-width": "277px"};
export const wide = {width: "min(var(--demo-limite, 30rem),100%)"};
// O mesmo limite, para peça que tem a largura do conteúdo (21/10/2026): a caixa encolhe até ela e o painel a
// centraliza. Com `wide`, a lista curta ficava encostada à esquerda de uma caixa de 30rem (o Victor apontou).
const ate = {maxWidth: "min(var(--demo-limite, 30rem),100%)"};
// O de dentro dos exemplos de arranjo (bloco 1, o catálogo fiel — 23/10/2026): o mesmo grupo em cada valor, para só o
// arranjo mudar de uma linha para a outra.
const GRUPO_DE_TRES = {codigo: "\n  <Badge>one</Badge>\n  <Badge>two</Badge>\n  <Badge>three</Badge>\n",
  elemento: ["one", "two", "three"].map(n => h(A.Badge, {key: n}, n))};
const DOIS_CARTOES = {codigo: "\n  <Card>First</Card>\n  <Card>Second</Card>\n",
  elemento: ["First", "Second"].map(n => h(A.Card, {key: n}, n))};
const TRES_ESTILOS = {codigo: `
  <Toggle value="bold">Bold</Toggle>
  <Toggle value="italic">Italic</Toggle>
  <Toggle value="underline">Underline</Toggle>
`, elemento: [["bold", "Bold"], ["italic", "Italic"], ["underline", "Underline"]].map(([v, r]) => h(A.Toggle, {key: v, value: v}, r))};

// OS EXEMPLOS QUE ABREM (21/10/2026). Com a parte viva em toda caixa, o botão do exemplo abre a janela, como no código
// ao lado — antes, a caixa era HTML pronto e o botão era só a forma, com uma nota dizendo isso. No HTML pronto a janela
// fechada não desenha nada, então a caixa continua mostrando o botão. Cada um é o código da aba "Code", com o estado.
function AbreDialog() {
  const [open, setOpen] = useState(false);
  return h(Fragment, null,
    h(A.Button, {variant: "danger", onPress: () => setOpen(true)}, "Delete project"),
    h(A.Dialog, {open, onClose: () => setOpen(false), title: "Delete project", icon: "trash", iconTone: "danger",
      footer: h(Fragment, null,
        h(A.Button, {variant: "tertiary", onPress: () => setOpen(false)}, "Cancel"),
        h(A.Button, {variant: "danger", onPress: () => setOpen(false)}, "Delete"))},
      "This removes every component and token in it. It cannot be undone."));
}
// O lote 151: a olhada rápida — a janela nasce do cartão (`origin`) e volta para ele.
function OlhadaRapida() {
  const [open, setOpen] = useState(false);
  const card = useRef(null);
  return h(Fragment, null,
    h("div", {style: {width: "min(18rem, 100%)"}},
      h(A.Card, {ref: card, variant: "interactive", render: h("button", {type: "button"}), onPress: () => setOpen(true)},
        h(A.Card.Header, null, h(A.Card.Title, null, "Arc chair"), h(A.Card.Description, null, "Oak and linen · $129")))),
    h(A.Dialog, {open, onClose: () => setOpen(false), title: "Arc chair", origin: card,
      footer: h(A.Button, {onPress: () => setOpen(false)}, "Close")},
      "Solid oak frame and a washable linen seat. Ships in five working days."));
}
// O lote 151: a coluna em destaque da tabela de planos anda quando o plano muda.
const PLANOS = ["Basic", "Team", "Business"];
function ColunaDoPlano() {
  const [plano, setPlano] = useState(2);
  const [anual, setAnual] = useState(false);
  return h("div", {style: {display: "grid", gap: "var(--space-3)", width: "100%"}},
    h(A.SegmentedControl, {label: "Plan", value: String(plano), onValueChange: (v) => setPlano(Number(v)),
      items: PLANOS.map((p, i) => ({value: String(i + 1), label: p}))}),
    h(A.Switch, {label: "Yearly prices", checked: anual, onChange: (e) => setAnual(e.target.checked)}),
    h(A.Table, {caption: "Plans", fit: true, highlightColumn: plano},
      h("thead", null, h("tr", null, h("th", null, "Feature"),
        ...PLANOS.map((p, i) => h("th", {key: p}, p, plano === i + 1 ? h(Fragment, null, " ", h(A.Badge, null, "Chosen")) : null)))),
      h("tbody", null, h("tr", {key: "price"}, h("th", {scope: "row"}, anual ? "Price a year" : "Price a month"),
        ...[19, 49, 129].map((p, i) => h("td", {key: i, "data-roll": ""}, `$${anual ? p * 10 : p}`))),
        ...[["Unlimited projects", [false, true, true]], ["Chat support", [true, true, true]], ["Single sign-on", [false, false, true]]]
        .map(([nome, tem]) => h("tr", {key: nome}, h("th", {scope: "row"}, nome),
          ...tem.map((t, i) => h("td", {key: i}, t ? h(A.Icon, {name: "check", label: "Yes"}) : h("span", {className: "muted"}, "—"))))))));
}
function AbreConfirmDialog() {
  const [open, setOpen] = useState(false);
  return h(Fragment, null,
    h(A.Button, {variant: "danger", onPress: () => setOpen(true)}, "Delete article"),
    h(A.ConfirmDialog, {open, title: "Delete this article?",
      description: "It leaves the site immediately, and this cannot be undone.",
      confirmLabel: "Delete", destructive: true, icon: "trash",
      onConfirm: () => setOpen(false), onCancel: () => setOpen(false)}));
}
// UM BOTÃO POR VALOR (bloco 1, o catálogo fiel — 23/10/2026): a janela só se vê aberta, então o exemplo de cada valor de
// uma variação dela é uma fileira de botões, e cada um abre a janela com aquele valor. `props(valor, fecha)` dá as
// props da janela; `codigo(valor)`, a linha do código — os dois da mesma lista.
function CadaJanela({Comp, prop, valores, props}) {
  const [aberto, setAberto] = useState(null);
  const fecha = () => setAberto(null);
  return h("div", {style: row},
    ...valores.map(v => h(A.Button, {key: `b-${v}`, variant: "secondary", onPress: () => setAberto(v)}, `${prop}: ${v}`)),
    ...valores.map(v => h(Comp, {key: `j-${v}`, ...props(v, fecha), [prop]: v, open: aberto === v})));
}
// O AppShell é página inteira (dono do <main> e do h1): cada exemplo dele mora numa moldura própria, como o principal.
// Um exemplo junta vários valores de uma vez, e o código diz os mesmos que a moldura usa.
// O Stepper com o conteúdo da etapa (o lote 149): o quadro entra de lado e muda de altura com a mola.
function EtapasComQuadro() {
  const [i, setI] = useState(0);
  const passos = ["Account", "Address", "Review"];
  const conteudo = [h("p", {key: 0}, "Name and e-mail."),
    h("div", {key: 1}, h("p", null, "Street and number."), h("p", null, "City and state."), h("p", null, "Postcode.")),
    h("p", {key: 2}, "All set. Check and confirm.")];
  return h("div", {style: {display: "grid", gap: "var(--space-4)", width: "min(32rem, 100%)", justifyItems: "center", textAlign: "center"}},
    h(A.Stepper, {label: "Sign-up", items: passos.map((label, n) => ({label, optional: n === i ? "Now" : undefined,
      state: n < i ? "done" : n === i ? "active" : "default"}))}, conteudo[i]),
    h("div", {style: {display: "flex", gap: "var(--space-2)"}},
      h(A.Button, {variant: "outline", size: "sm", disabled: i === 0, onPress: () => setI((x) => x - 1)}, "Back"),
      h(A.Button, {size: "sm", disabled: i === 2, onPress: () => setI((x) => x + 1)}, "Next")));
}
const cascaDeApp = (titulo, descricao, props) => ({
  title: titulo, description: descricao, embed: true, layoutProprio: true, tituloProprio: true,
  code: `<AppShell\n${Object.entries(props).map(([k, v]) => `  ${k}="${v}"`).join("\n")}\n  brand={<strong>Acme</strong>}\n`
    + `  navigation={<nav aria-label="Contents"><a href="/inbox" aria-current="page">Inbox</a></nav>}\n`
    + `  aside={<p>On this page</p>}\n>\n  <h1>Inbox</h1>\n</AppShell>`,
  render: () => h(AppShellVivo, {...props, brand: h("strong", null, "Acme"),
    navigation: h(NavComAtual, {className: "doc-nav", label: "Contents", itens: [{rotulo: "Inbox"}, {rotulo: "Archive"}], atual: "Inbox", classeAtiva: "active"}),
    aside: h("p", null, "On this page"), asideLabel: "On this page"},
    h("h1", null, "Inbox"), h("p", null, "Twelve new messages since yesterday.")),
});
const janelas = ({titulo, descricao, Comp, prop, valores, props, codigo}) => ({
  title: titulo, description: descricao,
  // Cada valor com o botão que abre a janela dele (item 36): copiado, o exemplo abre e fecha como o desenho ao lado.
  code: (valores.every(v => typeof v === "boolean") ? 'const lines = Array.from({length: 40}, (_, n) => <p key={n}>Event {n + 1}: a line of the log.</p>);\n' : "")
    + "const [open, setOpen] = useState<string | null>(null);\n\n"
    + valores.map(v => `<Button variant="secondary" onPress={() => setOpen("${v}")}>${typeof v === "boolean" ? `scroll={"{${v}}"}` : v}</Button>\n`
      + codigo(v).replace("open={open}", `open={open === "${v}"}`).replaceAll("{close}", "{() => setOpen(null)}").replaceAll("{confirm}", "{() => setOpen(null)}")).join("\n"),
  render: () => h(CadaJanela, {Comp, prop, valores, props}),
});
// O lote 130 (01/12/2026): o `loading` do `Skeleton` — a caixa e o conteúdo se revezam no mesmo lugar.
// O lote 130: a imagem que não carrega. O endereço quebrado entra DEPOIS de a página acender — no HTML pronto o erro da
// imagem acontece antes de a parte viva ouvir, e o substituto nunca apareceria.
function ImagemQuebrada(props) {
  const [src, setSrc] = useState(undefined);
  useEffect(() => { setSrc(props.src); }, [props.src]);
  return h(A.Image, {...props, src});
}
function EsqueletoQueCarrega() {
  const [carregando, setCarregando] = useState(true);
  return h("div", {style: {display: "grid", gap: "var(--space-3)", justifyItems: "center", ...wide}},
    h(A.Button, {variant: "secondary", size: "sm", onPress: () => setCarregando(c => !c)}, carregando ? "Load the content" : "Back to the box"),
    h(A.Skeleton, {loading: carregando, width: "60%", height: "0.875rem"}, h("p", {style: {margin: 0}}, "Twelve new messages since yesterday.")));
}
function GaleriaDeVarias() {
  const [escolhidas, setEscolhidas] = useState(["front"]);
  return h(A.Gallery, {label: "Photos to share", selectionMode: "multiple", selectedIds: escolhidas,
    onSelectionChange: setEscolhidas,
    items: ["Front", "Back", "In use", "Packaging"].map(t => ({id: t.toLowerCase().replace(" ", ""), src: FOTO, alt: t, caption: t}))});
}
// Os exemplos do AureaProvider mexem no provedor DO SITE (bloco 1, o catálogo fiel — 23/10/2026): um segundo provedor na
// página monta uma segunda região de avisos com o mesmo nome (o achado e do item 105, o 2-C da fila).
function DensidadeDoSite() {
  const {density, setDensity} = A.useAureaTheme();
  return h(A.SegmentedControl, {label: "Density", value: density ?? "comfortable", onValueChange: setDensity,
    items: [{value: "compact", label: "Compact"}, {value: "comfortable", label: "Comfortable"}, {value: "spacious", label: "Spacious"}]});
}
// A marca pelo provedor (o lote 119, 27/11/2026): um provedor de dentro com `brand` escreve o `data-brand` da página — a
// página inteira troca de cor, ao vivo, como a densidade acima. Na Gold (sem marca), o provedor não escreve nada.
const MARCAS = ["ember", "sun", "honey", "orange", "magenta", "violet", "indigo", "cobalt", "cyan", "turquoise", "emerald", "lime"];
function MarcaDoSite() {
  const [marca, setMarca] = useState("gold");
  return h(A.AureaProvider, {brand: marca === "gold" ? undefined : marca},
    h("div", {style: row},
      h(A.Select, {"aria-label": "Brand", value: marca, onValueChange: setMarca,
        items: [{value: "gold", label: "Aurea Gold (no brand)"}, ...MARCAS.map(m => ({value: m, label: m}))]}),
      h(A.Button, {variant: "primary"}, "Primary")));
}
function MostraUmAviso() {
  const toast = A.useToast();
  return h(A.Button, {variant: "secondary", onPress: () => toast.add({title: "Saved", description: "A toast, where this site puts them."})},
    "Show a toast");
}
function AbreDrawer() {
  const [open, setOpen] = useState(false);
  return h(Fragment, null,
    h(A.Button, {onPress: () => setOpen(true)}, "Edit member"),
    h(A.Drawer, {open, onClose: () => setOpen(false), title: "Edit member", side: "right",
      footer: h(A.Button, {variant: "primary", onPress: () => setOpen(false)}, "Save")},
      h(A.Field, {label: "Name"}, h(A.Input, {defaultValue: "Analyst"}))));
}
function AbrePaleta() {
  const [open, setOpen] = useState(false);
  const fecha = () => setOpen(false);
  return h(Fragment, null,
    h(A.Button, {leadingIcon: "magnifying-glass", kbd: "⌘K", onPress: () => setOpen(true)}, "Search"),
    h(A.CommandPalette, {open, onClose: fecha, items: [
      {id: "button", label: "Button", icon: "squares-four", group: "Components", run: fecha},
      {id: "close", label: "CloseButton", icon: "squares-four", group: "Components", run: fecha},
      {id: "theme", label: "Toggle theme", icon: "moon", kbd: "⌘T", group: "Actions", run: fecha}]}));
}
// O `PasswordField` controlado (o lote 119, 27/11/2026): uma caixa de marcar mostra as duas senhas juntas.
function SenhasJuntas() {
  const [ver, setVer] = useState(false);
  return h("div", {style: {display: "grid", gap: "var(--space-3)", width: "min(320px, 100%)"}},
    h(A.Field, {label: "New password"}, h(A.PasswordField, {autoComplete: "new-password", defaultValue: "correct-horse",
      visible: ver, onVisibleChange: setVer})),
    h(A.Field, {label: "Confirm password"}, h(A.PasswordField, {autoComplete: "new-password", defaultValue: "correct-horse",
      visible: ver, onVisibleChange: setVer})),
    h(A.Checkbox, {label: "Show both passwords", checked: ver, onChange: (e) => setVer(e.target.checked)}));
}
// O item desativado (o lote 117, 27/11/2026): fica à vista, apagado, e nem o clique nem o Enter o executam.
function AbrePaletaDesativada() {
  const [open, setOpen] = useState(false);
  const fecha = () => setOpen(false);
  return h(Fragment, null,
    h(A.Button, {leadingIcon: "magnifying-glass", onPress: () => setOpen(true)}, "Search, with a disabled item"),
    h(A.CommandPalette, {open, onClose: fecha, items: [
      {id: "new", label: "New document", icon: "file-text", kbd: "N", run: fecha},
      {id: "delete", label: "Delete", icon: "trash", kbd: "Del", disabled: true, run: fecha},
      {id: "duplicate", label: "Duplicate", icon: "copy", kbd: "D", run: fecha}]}));
}
// As palavras escondidas (item 53): o nome do comando é um, a pessoa digita outro.
function AbrePaletaComPalavras() {
  const [open, setOpen] = useState(false);
  const fecha = () => setOpen(false);
  return h(Fragment, null,
    h(A.Button, {leadingIcon: "magnifying-glass", onPress: () => setOpen(true)}, "Search by another word"),
    h(A.CommandPalette, {open, onClose: fecha, placeholder: "Try “logout” or “dark”", items: [
      {id: "invite", label: "Invite a teammate", icon: "user-plus", keywords: ["add user", "member"], run: fecha},
      {id: "look", label: "Appearance", icon: "palette", keywords: ["dark mode", "theme"], run: fecha},
      {id: "out", label: "Sign out", icon: "sign-out", keywords: ["logout", "exit"], run: fecha}]}));
}
// A busca grande (o site B, 0.54.0): os mesmos itens com descrição e a cor do círculo, a prévia do ativo e o pé.
function AbrePaletaGrande() {
  const [open, setOpen] = useState(false);
  const fecha = () => setOpen(false);
  return h(Fragment, null,
    h(A.Button, {leadingIcon: "magnifying-glass", onPress: () => setOpen(true)}, "Search, large"),
    h(A.CommandPalette, {open, onClose: fecha, size: "lg", items: [
      {id: "button", label: "Button", description: "The action a person takes.", icon: "cursor-click", tone: "blue", group: "Components", run: fecha},
      {id: "card", label: "Card", description: "A floating surface for related content.", icon: "cards", tone: "blue", group: "Components", run: fecha},
      {id: "theme", label: "Theming", description: "Brands, themes and densities.", icon: "palette", tone: "green", group: "Getting Started", run: fecha}],
      preview: (item) => h("div", {style: {display: "grid", gap: "var(--space-2)"}}, h("strong", null, item.label), h("span", null, item.description)),
      footer: h("span", {className: "muted"}, "Footer content from the app")}));
}
function AvisosLidos() {
  const [items, setItems] = useState([
    {id: "1", title: "Build passed", time: "2m", group: "Today", read: false},
    {id: "2", title: "New member", time: "1h", group: "Today", read: true}]);
  return h(A.NotificationCenter, {items, onMarkAllRead: () => setItems(items.map((item) => ({...item, read: true})))});
}
function AbreCasca() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const fecha = () => setOpen(false);
  return h(Fragment, null,
    h(A.Button, {leadingIcon: "magnifying-glass", onPress: () => setOpen(true)}, "Open palette"),
    h(A.CommandPaletteShell, {open, query, onQueryChange: setQuery, onClose: fecha},
      h("div", {className: "menu"},
        h("button", {className: "menu-item", type: "button", onClick: fecha}, "Go to Button"),
        h("button", {className: "menu-item", type: "button", onClick: fecha}, "Toggle theme"))));
}
// Os três ganchos que mexem na PÁGINA (tema, densidade, aviso): o exemplo vivo mexe nesta página, como no app.
function UsaLateral() {
  const lateral = A.useSidebar();
  if (!lateral) return null;
  return h(A.Button, {onPress: lateral.toggle}, lateral.collapsed ? "Show the sidebar" : "Hide the sidebar");
}
function UsaTema() {
  const {theme, toggleTheme} = A.useTheme();
  return h(A.IconButton, {icon: theme === "light" ? "moon" : "sun",
    label: theme === "light" ? "Switch to dark" : "Switch to light", onPress: toggleTheme});
}
function UsaDensidade() {
  const {density, setDensity} = A.useDensity();
  return h(A.SegmentedControl, {value: density ?? "comfortable", onValueChange: setDensity, items: [
    {value: "compact", label: "Compact"},
    {value: "comfortable", label: "Comfortable"},
    {value: "spacious", label: "Spacious"}]});
}
// Os dois ganchos que só LEEM do provedor: o exemplo mostra o que eles leem (eram `render: null`, caixa vazia).
function MostraFrase() {
  const s = A.useAureaStrings();
  return h("p", null, s.loading);
}
function MostraGlifo() {
  const url = A.useSpriteUrl();
  return h("svg", {className: "icon", "aria-hidden": true}, h("use", {href: `${url}#i-caret-down`}));
}
function UsaAviso() {
  const toast = A.useToast();
  const send = () => new Promise((done) => setTimeout(done, 1500));
  return h(A.Cluster, null,
    h(A.Button, {onPress: () => toast.add({title: "Saved", type: "success"})}, "Save"),
    h(A.Button, {variant: "secondary", onPress: () => toast.add({title: "Conversation deleted",
      actionProps: {children: "Undo", onClick: () => toast.add({title: "Restored"})}})}, "Delete"),
    h(A.Button, {variant: "secondary", onPress: () => toast.promise(send(),
      {loading: "Sending…", success: "Sent", error: "Could not send"})}, "Send"));
}

// A "foto" das páginas de imagem e de galeria (e da abertura, `patterns/Section.mjs`): SVG em data URI, porque o catálogo é gerado e
// commitado e um preview que busca bytes na rede não sobrevive a uma máquina sem rede — nem ao
// `dist == build` da CI. 3:2 de propósito, para as caixas de 16/9 e 1/1 terem o que cortar.
export const FOTO = "data:image/svg+xml," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200">'
  + '<rect width="300" height="200" fill="#3f3f46"/>'
  + '<circle cx="150" cy="100" r="54" fill="#eab308"/></svg>');

// GAR-15 (0.28.0): a "captura" de uma tela de app para a moldura de celular — em pé, 9 por 19,5,
// uma clara e uma escura (`srcDark`), com o desenho de cartões e linhas e nada mais.
const tela = (fundo, cartao, linha) => "data:image/svg+xml," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="180" height="390">'
  + `<rect width="180" height="390" fill="${fundo}"/>`
  + `<rect x="14" y="40" width="96" height="14" rx="7" fill="${linha}"/>`
  + `<rect x="14" y="70" width="152" height="70" rx="14" fill="${cartao}"/>`
  + `<rect x="14" y="152" width="152" height="150" rx="14" fill="${cartao}"/>`
  + `<rect x="14" y="316" width="152" height="24" rx="12" fill="#eab308"/></svg>`);
const TELA_CLARA = tela("#f5f5f5", "#ffffff", "#242424");
const TELA_ESCURA = tela("#1f1f1f", "#292929", "#ffffff");

// A capa do `MediaEmbed`: uma cena neutra, sem amarelo. Com a `FOTO` de cima a pastilha de tocar,
// que é amarela, se confundia com o círculo amarelo da foto — a prévia ensinava o caso ruim.
const CAPA = "data:image/svg+xml," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180">'
  + '<rect width="320" height="180" fill="#27272a"/>'
  + '<path d="M0 180 L90 90 L150 140 L220 60 L320 160 L320 180 Z" fill="#52525b"/>'
  + '<circle cx="262" cy="42" r="16" fill="#a1a1aa"/></svg>');

// A capa EM PÉ (0.79.0, a Rodada 1 das decisões em bloco): a mesma cena neutra, de 9 por 16, para o exemplo do vídeo
// gravado em pé — a capa aparece inteira, com a cópia desfocada atrás.
const CAPA_EM_PE = "data:image/svg+xml," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="180" height="320">'
  + '<rect width="180" height="320" fill="#27272a"/>'
  + '<path d="M0 320 L40 190 L90 250 L130 150 L180 230 L180 320 Z" fill="#52525b"/>'
  + '<circle cx="132" cy="62" r="16" fill="#a1a1aa"/></svg>');

const MES_FIXO = new Date(2026, 7, 1);

export default {
  // 0.33.0: o terceiro com `action`, o botão do aviso da referência ("Upgrade"), antes do X.
  Alert: {
    code: `<Alert tone="info" title="Heads up">Contextual information.</Alert>
<Alert tone="danger" title="Upload failed">The file exceeds 10 MB.</Alert>
<Alert title="You have 2 credits left" action={<Button variant="tertiary">Upgrade</Button>}>
  Get a paid plan for more credits
</Alert>`,
    render: () => h("div", {style: {...stack, ...wide}},
      h(A.Alert, {tone: "info", title: "Heads up"}, "Contextual information."),
      h(A.Alert, {tone: "danger", title: "Upload failed"}, "The file exceeds 10 MB."),
      h(A.Alert, {title: "You have 2 credits left", action: h(A.Button, {variant: "tertiary"}, "Upgrade")},
        "Get a paid plan for more credits")),

    examples: [
      eixo({titulo: "Variants", descricao: "How serious it is. danger interrupts the screen reader (role=alert); the others wait for a pause (role=status).",
        Comp: A.Alert, nome: "Alert", prop: "tone", valores: ["info", "success", "warning", "danger", "brand"],
        estilo: {display: "grid", gap: "var(--space-3)", ...wide}, filho: (v) => `A ${v} alert.`}),
      eixo({titulo: "Appearance", descricao: "card is the card surface, the default. soft fills the alert with the state color at 14%, with no shadow and the body at 16 in the text color.",
        Comp: A.Alert, nome: "Alert", prop: "appearance", valores: ["card", "soft"],
        estilo: {display: "grid", gap: "var(--space-3)", ...wide}, filho: (v) => `A ${v} alert.`}),
      eixo({titulo: "Every state", descricao: "What is happening, apart from how serious it is. Without children, the alert says the state in words of its own.",
        Comp: A.Alert, nome: "Alert", prop: "state", valores: ["stale", "partial", "degraded", "offline", "waiting_user", "waiting_approval", "waiting_dependency"], estilo: {display: "grid", gap: "var(--space-3)", ...wide}}),
    ],
  },
  AppShell: {
    // O único componente de PÁGINA: ele é dono do <main>, do <header> e do <aside> do documento.
    // Renderizado dentro de outra página vira main duplicado e complementary aninhado (axe,
    // medido em 30/07/2026). Por isso o preview dele mora num documento próprio — ver `embed`.
    // O AppShell monta os PRÓPRIOS landmarks e o próprio h1 (a marca no topo). Sem estas duas
    // chaves o gerador acrescentaria um segundo `<main>` e um segundo `h1`, e a varredura
    // reprova com "2 h1 na página" — medido em 18/08/2026.
    layoutProprio: true,
    tituloProprio: true,
    embed: true,
    description: "The frame of an application. With no arrangement props, the sidebar runs from the top to the "
      + "bottom with the brand at its top, the button that collapses it comes first in the top bar and the light/dark "
      + "switch comes last. It owns the page landmarks, so this preview runs in a document of its own.",
    code: `<AppShell
  brand={<strong>Acme</strong>}
  navigation={<nav aria-label="Contents"><a href="/inbox" aria-current="page">Inbox</a><a href="/archive">Archive</a></nav>}
  header={<Button variant="primary" size="sm">New</Button>}
>
  <h1>Inbox</h1>
</AppShell>`,
    render: () => h(AppShellVivo, {
      brand: h("strong", null, "Acme"),
      // `.doc-nav` é a pele de navegação do PRÓPRIO catálogo, não do sistema: link de
      // navegação lateral ainda não é componente da Aurea (é o achado A8, Fase 8). Sem
      // classe nenhuma o link sai com a cor padrão e reprova contraste sobre a lateral —
      // medido. O código mostra o <nav> puro porque é isso que o consumidor tem hoje.
      navigation: h(NavComAtual, {className: "doc-nav", label: "Contents", itens: [{rotulo: "Inbox"}, {rotulo: "Archive"}], atual: "Inbox", classeAtiva: "active"}),
      header: h(A.Button, {variant: "primary", size: "sm"}, "New"),
    }, h("h1", null, "Inbox")),
    examples: [
      cascaDeApp("The documentation arrangement", "layout=\"docs\" is the arrangement of this site: one block in the middle "
        + "of the screen with the sidebar, the text and the table of contents. Here the sidebar, the content and the aside "
        + "have no box (plain).", {layout: "docs", sidebarVariant: "plain", contentVariant: "plain", asideVariant: "plain"}),
      cascaDeApp("A floating aside, and the scrollbar always on", "asideVariant=\"floating\" puts the right column in a card "
        + "of its own; sidebarScrollbar=\"visible\" keeps the sidebar's scrollbar showing, instead of only under the pointer.",
        {layout: "app", asideVariant: "floating", sidebarScrollbar: "visible"}),
      cascaDeApp("The top bar that turns solid when scrolled", "headerScrollEffect=\"solid\": once the page scrolls a "
        + "little, the top bar takes the solid card color, on a spring; with headerBlurred, it stops blurring. Back at the top, it undoes. Scroll inside the frame.",
        {layout: "app", headerVariant: "flush", headerScrollEffect: "solid"}),
      cascaDeApp("The top bar that folds when scrolled", "headerScrollEffect=\"compact\": once the page scrolls a little, "
        + "the top bar folds to the smaller height, on a spring; back at the top, it unfolds. Scroll inside the frame.",
        {layout: "app", headerVariant: "flush", headerScrollEffect: "compact"}),
      cascaDeApp("A flush aside", "asideVariant=\"flush\" glues the right column to the edge of the window, like the flush sidebar.",
        {layout: "app", asideVariant: "flush", sidebarVariant: "flush"}),
      cascaDeApp("The pill on top", "headerVariant=\"pill\" puts the top bar in a capsule that floats over the page, as wide as "
        + "the block; with layout=\"docs\" the columns sit 28 apart and the aside is as tall as what it shows. headerBlurred "
        + "blurs what scrolls under the capsule.", {layout: "docs", headerVariant: "pill", sidebarIndicator: "segment-dot"}),
      // O alto contraste e o texto grande (ADR-0090, 0.56.0): numa moldura própria, como todo exemplo do shell — o modo
      // marca a raiz do documento, e aqui o documento é a moldura, não a página do site.
      {
        title: "High contrast and large text",
        description: "highContrast draws an outline on fields, cards and buttons, darkens the supporting text and underlines "
          + "links; textSize=\"lg\" makes every text step 2px larger and the medium control 44px tall. Both mark the page "
          + "root, so menus and dialogs match.",
        embed: true, layoutProprio: true, tituloProprio: true,
        code: `<AppShell
  highContrast
  textSize="lg"
  brand={<strong>Acme</strong>}
  navigation={<nav aria-label="Contents"><a href="/inbox" aria-current="page">Inbox</a></nav>}
>
  <h1>Inbox</h1>
  <Field label="Search the inbox">
    <Input placeholder="Sender or subject" />
  </Field>
  <p>Read the <Link href="/help">inbox guide</Link>.</p>
  <Button variant="primary">New message</Button>
</AppShell>`,
        render: () => h(AppShellVivo, {highContrast: true, textSize: "lg", brand: h("strong", null, "Acme"),
          navigation: h(NavComAtual, {className: "doc-nav", label: "Contents", itens: [{rotulo: "Inbox"}, {rotulo: "Archive"}], atual: "Inbox", classeAtiva: "active"})},
          h("h1", null, "Inbox"),
          h(A.Field, {label: "Search the inbox"}, h(A.Input, {placeholder: "Sender or subject"})),
          h("p", null, "Read the ", h(A.Link, {href: "#"}, "inbox guide"), "."),
          h(A.Button, {variant: "primary"}, "New message")),
      },
      {
        title: BOTAO_EM_CADA_JEITO.name, description: BOTAO_EM_CADA_JEITO.description.replace(/`/g, ""), code: BOTAO_EM_CADA_JEITO.code,
        embed: true, layoutProprio: true, tituloProprio: true, render: BOTAO_EM_CADA_JEITO.render,
      },
    ],
  },
  AureaProvider: {
    description: "Configuration for the whole app, once: where the icon sprite lives, the "
      + "text direction and the UI strings. It renders no box of its own.",
    code: `<AureaProvider spriteUrl="/aurea-icons.svg" direction="ltr" strings={{close: "Fechar"}}>
  <Icon name="check" />
  <span>Icons resolve through the provider.</span>
</AureaProvider>`,
    // Sem um SEGUNDO provedor (21/10/2026): a caixa já mora sob o do site, e cada provedor monta a sua região de avisos
    // — com a parte viva, a página ganhava duas com o mesmo nome (o `landmark-unique` do axe). O ícone que resolve é o
    // efeito do provedor; a aba "Code" ensina o provedor.
    render: () => h("div", {style: row},
      h(A.Icon, {name: "check"}), h("span", null, "Icons resolve through the provider.")),
    examples: [
      {
        title: "Theme",
        description: "defaultTheme seeds the theme and lets the user change it; theme controls it from your state. "
          + "\"system\" follows the computer and keeps following it. The switch below is this site's own provider, live.",
        code: `<AureaProvider defaultTheme="light">…</AureaProvider>
<AureaProvider defaultTheme="dark">…</AureaProvider>
<AureaProvider defaultTheme="system">…</AureaProvider>
<AureaProvider theme="light" onThemePreferenceChange={setTheme}>…</AureaProvider>
<AureaProvider theme="dark" onThemePreferenceChange={setTheme}>…</AureaProvider>
<AureaProvider theme="system" onThemePreferenceChange={setTheme}>…</AureaProvider>`,
        render: () => h(A.ThemeToggle, {mode: "light-dark-system"}),
      },
      {
        title: "Brand",
        description: "brand sets the palette — one of the twelve brands, the same names as the native provider and as "
          + "data-brand. The provider writes data-brand on <html>; without brand it leaves the document alone, so a "
          + "data-brand written by hand still works. A brand changes color only. The control below sets this page's brand, "
          + "live, through a provider.",
        code: MARCAS.map(m => `<AureaProvider brand="${m}">…</AureaProvider>`).join("\n"),
        render: () => h(MarcaDoSite),
      },
      {
        title: "Density",
        description: "The same two forms for the density: defaultDensity seeds it, density controls it. The control below "
          + "changes this site's density, live — every control on the page follows.",
        code: `<AureaProvider defaultDensity="compact">…</AureaProvider>
<AureaProvider defaultDensity="comfortable">…</AureaProvider>
<AureaProvider defaultDensity="spacious">…</AureaProvider>
<AureaProvider density="compact" onDensityChange={setDensity}>…</AureaProvider>
<AureaProvider density="comfortable" onDensityChange={setDensity}>…</AureaProvider>
<AureaProvider density="spacious" onDensityChange={setDensity}>…</AureaProvider>`,
        render: () => h(DensidadeDoSite),
      },
      {
        title: "Direction",
        description: "direction=\"rtl\" tells the engine that the inline axis runs right to left, so popups and arrow keys "
          + "mirror. The CSS mirrors on its own from the dir attribute — the box below is a dir=\"rtl\" page in miniature.",
        code: `<html dir="rtl">
  <AureaProvider direction="rtl">…</AureaProvider>
</html>`,
        render: () => h("div", {dir: "rtl", style: {...stack, ...wide}},
          h(A.InputGroup, null, h(A.InputGroupAddon, null, h(A.Icon, {name: "magnifying-glass"})),
            h(A.Input, {placeholder: "Search", "aria-label": "Search, right to left"})),
          h("div", {style: row}, h(A.Button, {variant: "primary"}, "Save"), h(A.Button, {variant: "secondary"}, "Cancel"))),
      },
      {
        title: "Where the toasts appear",
        description: "toastPlacement picks one of six places for the messages of useToast(). bottom, the middle of the "
          + "bottom edge, is the default — and the one this site uses: the button shows it.",
        code: ["top-start", "top", "top-end", "bottom-start", "bottom", "bottom-end"]
          .map(v => `<AureaProvider toastPlacement="${v}">…</AureaProvider>`).join("\n"),
        render: () => h(MostraUmAviso),
      },
    ],
  },
  // 0.33.0: com `tone` e `emphasis="soft"` — a cor da letra e o fundo clarinho do tom, como os da referência.
  Avatar: {
    code: `<Avatar fallback="AU" />
<Avatar fallback="VM" size="lg" />
<Avatar fallback="B" tone="info" emphasis="soft" />
<Avatar fallback={<Icon name="floppy-disk" />} tone="warning" emphasis="soft" />`,
    render: () => h("div", {style: row}, h(A.Avatar, {fallback: "AU"}), h(A.Avatar, {fallback: "VM", size: "lg"}),
      h(A.Avatar, {fallback: "B", tone: "info", emphasis: "soft"}),
      h(A.Avatar, {fallback: h(A.Icon, {name: "floppy-disk"}), tone: "warning", emphasis: "soft"})),
    examples: [
      eixo({titulo: "Tones", descricao: "The color of the fallback, with soft emphasis: the tone tints the circle and the letters stay readable.",
        Comp: A.Avatar, nome: "Avatar", prop: "tone", valores: ["neutral", "brand", "info", "success", "warning", "danger"],
        base: {fallback: "AU", emphasis: "soft"}}),
      eixo({titulo: "Sizes", descricao: "Three sizes from the control scale.", Comp: A.Avatar, nome: "Avatar", prop: "size",
        valores: ["sm", "md", "lg"], base: {fallback: "AU"}}),
    ],
  },
  Banner: {
    code: `const [shown, setShown] = useState(true);

{shown && <Banner tone="success" title="Saved" icon="check" onDismiss={() => setShown(false)}>
  Your changes are live.
</Banner>}`,
    render: () => h("div", {style: wide}, h(A.Banner, {tone: "success", title: "Saved",
      icon: "check", onDismiss: () => {}}, "Your changes are live.")),

    examples: [
      eixo({titulo: "Variants", descricao: "The same live-region rule as Alert: danger interrupts, the others wait. The cookie notice, consent, has a page of its own on the site.",
        Comp: A.Banner, nome: "Banner", prop: "tone", valores: ["info", "success", "warning", "danger"],
        estilo: {display: "grid", gap: "var(--space-3)", ...wide}, filho: (v) => `A ${v} banner.`}),
      eixo({titulo: "Every state", descricao: "The condition, apart from the severity. Without a tone, the state picks it; without children, it supplies the message.",
        Comp: A.Banner, nome: "Banner", prop: "state", valores: ["stale", "partial", "degraded", "offline", "waiting_user", "waiting_approval", "waiting_dependency"], estilo: {display: "grid", gap: "var(--space-3)", ...wide}}),
      // Auditoria Codex, lote C2, grupo W8 (11/12/2026): o exemplo que funciona como num app.
      {
        title: "An announcement bar without the buttons",
        description: "messages takes turns, one at a time, every interval. controls={false} drops previous, pause and next — for a short bar of two or three messages. It still stops under the pointer and while the keyboard is inside it. Turn the switch on to get the buttons back.",
        code: `const [withControls, setWithControls] = useState(false);

<Banner
  tone="info"
  icon="megaphone"
  messages={["Free shipping on orders over $50.", "New: pay in three instalments.", "Support is open until 10 pm."]}
  interval={4000}
  controls={withControls}
/>
<Switch label="Previous, pause and next" checked={withControls} onCheckedChange={setWithControls} />`,
        render: () => h(FaixaSemControles),
      },
    ],
  },
  Breadcrumb: {
    code: `<Breadcrumb items={[
  {label: "Home", href: "/"},
  {label: "Patterns", href: "/patterns"},
  {label: "QR code"},
]} />`,
    render: () => h(ComTrilha, {componente: A.Breadcrumb, items: [{label: "Home", href: "#"},
      {label: "Patterns", href: "#"}, {label: "QR code"}]}),
  },
  // 0.33.0: as partes da referência — o cabeçalho com título e descrição colados, o conteúdo e o rodapé, 12 entre elas.
  Card: {
    code: `<Card>
  <Card.Header>
    <Card.Title>A floating surface</Card.Title>
    <Card.Description>Radius 22px, no line, no shadow stack.</Card.Description>
  </Card.Header>
  <Card.Content>
    <p>The parts are optional: a card can hold anything.</p>
  </Card.Content>
  <Card.Footer>
    <Button variant="primary">Save</Button>
    <Button variant="tertiary">Cancel</Button>
  </Card.Footer>
</Card>`,
    render: () => h("div", {style: wide}, h(A.Card, null,
      h(A.Card.Header, null,
        h(A.Card.Title, null, "A floating surface"),
        h(A.Card.Description, null, "Radius 22px, no line, no shadow stack.")),
      h(A.Card.Content, null, h("p", {style: {margin: 0}}, "The parts are optional: a card can hold anything.")),
      h(A.Card.Footer, null, h(A.Button, {variant: "primary"}, "Save"), h(A.Button, {variant: "tertiary"}, "Cancel")))),
    examples: [
      cada({titulo: "Variants", descricao: "base is the floating surface, with the small surface shadow (every card has it, except inset, outline and brand); interactive answers the pointer; inset sinks into the page; outline is the one card with a line; selected and danger mark a state; contrast is the dark theme inside the card; brand is the card in the brand color, always with its button (action), the same card as fill=\"brand\"; variant is the React Native name.",
        valores: ["base", "raised", "interactive", "inset", "outline", "selected", "danger", "contrast", "brand"],
        estilo: {display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(10rem, 1fr))", gap: "var(--space-3)", width: "100%"},
        // O cartão amarelo leva sempre o botão (`action`, a regra do celular — o lote 145; a ficha do Card).
        codigo: (v) => v === "interactive" ? `<Card variant="interactive" render={<a href="#" />}>variant interactive</Card>`
          : v === "brand" ? `<Card variant="brand" action={<Button tone="neutral">Upgrade</Button>}>variant brand</Card>`
          : `<Card variant="${v}">variant ${v}</Card>`,
        peca: (v) => h(A.Card, v === "interactive" ? {variant: v, render: h("a", {href: "#"})}
          : v === "brand" ? {variant: v, action: h(A.Button, {tone: "neutral"}, "Upgrade")} : {variant: v}, `variant ${v}`)}),
      cada({titulo: "Brand fill", descricao: "fill=\"brand\" paints the whole card in the brand color, with the ink on top — for the one card that leads a row.",
        valores: ["brand"],
        estilo: {display: "grid", inlineSize: "min(100%, 16rem)"},
        codigo: (v) => `<Card fill="${v}">\n  <Card.Title>Props</Card.Title>\n  <Card.Description>appearance, tone, variant, size</Card.Description>\n</Card>`,
        peca: (v) => h(A.Card, {fill: v}, h(A.Card.Title, null, "Props"), h(A.Card.Description, null, "appearance, tone, variant, size"))}),
      {
        title: "A clickable card you cannot open yet",
        description: "disabled on the interactive card dims it, the press does nothing and a link does not navigate; the "
          + "screen reader hears it as unavailable, and it stays in the Tab order. The same prop as the native package.",
        code: `<Card variant="interactive" disabled render={<a href="/reports" />}>
  <strong>Reports</strong>
  <p>Available on the Team plan.</p>
</Card>`,
        render: () => h("div", {style: {display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(12rem, 1fr))", gap: "var(--space-4)", ...wide}},
          h(A.Card, {variant: "interactive", render: h("a", {href: "#reports"})}, h("strong", null, "Projects"), h("p", {className: "muted", style: {margin: 0}}, "Open the list.")),
          h(A.Card, {variant: "interactive", disabled: true, render: h("a", {href: "#reports"})}, h("strong", null, "Reports"), h("p", {className: "muted", style: {margin: 0}}, "Available on the Team plan."))),
      },
      {
        title: "A photo to the edge",
        description: "padding=\"none\" lets the media reach the edges; the 22 corner stays and clips it. Like the photo.",
        code: `const [liked, setLiked] = useState(false);

<Card padding="none">
  <Card.Media><img src={photo} alt="A mountain lake at dawn" /></Card.Media>
  <Cluster>
    <Text weight="semibold">Lake Tahoe, 6:10</Text>
    <IconButton icon="heart" label={liked ? "Unlike" : "Like"} onPress={() => setLiked(!liked)} />
  </Cluster>
</Card>`,
        render: () => h(FotoAteABorda),
      },
      {
        title: "A list with the photo beside",
        description: "orientation=\"horizontal\" puts Card.Media on the left at thumbnail width and the content beside it — a list of articles. Save one for later.",
        code: `<Card orientation="horizontal">
  <Card.Media><img src={thumbnail} alt="" /></Card.Media>
  <Stack gap="tight">
    <Text weight="semibold">Packing for a week of rain</Text>
    <Text color="muted">6 min read</Text>
    <Button size="sm" appearance="soft" onPress={save}>{saved ? "Saved" : "Save for later"}</Button>
  </Stack>
</Card>`,
        render: () => h(ListaDeArtigos),
      },
      {
        title: "A danger stroke on top",
        description: "accent=\"danger\" draws the red stroke over a declined payment; the title still says what happened, so the color adds nothing a reader needs. Try again: the stroke turns to success.",
        code: `const [state, setState] = useState("failed");
const retry = () => { setState("busy"); setTimeout(() => setState("paid"), 1500); };   // your own request

{state === "paid" ? (
  <Card accent="success">
    <Text weight="semibold">Payment received</Text>
  </Card>
) : (
  <Card accent="danger">
    <Text weight="semibold">The payment was declined</Text>
    <Button variant="primary" loading={state === "busy"} onPress={retry}>Try again</Button>
  </Card>
)}`,
        render: () => h(PagamentoRecusado),
      },
      {
        title: "Cards that rise",
        description: "lift, with variant=\"interactive\": the card rises on hover instead of changing its fill. Point at a plan and choose it.",
        code: `const [plan, setPlan] = useState("");

<Grid minColumnWidth="xs">
  {[["Starter", "$0"], ["Team", "$12"], ["Business", "$29"]].map(([name, price]) => (
    <Card key={name} variant="interactive" lift render={<button type="button" onClick={() => setPlan(name)} />}>
      <Stack gap="tight">
        <Text weight="semibold">{name}</Text>
        <Text color="muted">{price} a month</Text>
      </Stack>
    </Card>
  ))}
</Grid>`,
        render: () => h(PlanosQueSobem),
      },
    ],
  },
  // Image (L4). A foto é um SVG em data URI porque o catálogo é HTML gerado e COMMITADO: preview
  // que busca bytes na rede reprova sem rede, e um byte diferente move o gate de pixel.
  // A imagem QUEBRADA fica de fora daqui de propósito, e não por descuido: um `src` inexistente
  // vira 404, e o `catalog-sweep` cobra console limpo em todas as páginas. O estado quebrado se
  // prova onde dá para provar sem sujar o console — no teste de unidade e na pele.
  // Duas proporções na mesma linha porque é isso que o componente promete: as duas caixas ficam
  // reservadas com o tamanho certo ANTES de qualquer byte chegar.
  Image: {
    description: "An <img> that reserves its box before the bytes arrive — that is the "
      + "layout-shift fix — and falls back to a named box, keeping the alt text, when they never do.",
    code: `<Image src="/photo.jpg" alt="The product, from the front" ratio="16/9" />
<div style={{background: "var(--surface-2)", borderRadius: "var(--radius-card)"}}>
  <Image src="/photo.jpg" alt="The same photo, uncropped" ratio="1/1" fit="contain" />
</div>
<Image src="/home.png" srcDark="/home-dark.png" alt="The app's home screen" frame="phone" />`,
    // GAR-15 (0.28.0): a moldura de celular, genérica, com a captura de cada tema.
    render: () => h("div", {style: {display: "grid", gridTemplateColumns: "1fr 1fr 8rem",
      alignItems: "start", gap: "var(--space-3)", width: "min(36rem,100%)"}},
      h(A.Image, {src: FOTO, alt: "The product, from the front", ratio: "16/9"}),
      // O contain não corta: sobra espaço em cima e embaixo, e a caixa com fundo mostra que é de propósito (item 47).
      h("div", {style: {background: "var(--surface-2)", borderRadius: "var(--radius-card)"}},
        h(A.Image, {src: FOTO, alt: "The same photo, uncropped", ratio: "1/1", fit: "contain"})),
      h(A.Image, {src: TELA_CLARA, srcDark: TELA_ESCURA, alt: "The app's home screen", frame: "phone"})),
    examples: [
      {
        title: "When the picture does not load",
        description: "fallback is what shows in place of an image that did not load; fallbackIcon changes the drawing of the "
          + "usual stand-in, or false leaves the box empty. The box keeps the alt as its name. The same prop as the native package.",
        code: `<figure>
  <Image src="/missing.jpg" alt="Team photo" ratio="4/3" fallbackIcon="users-three" />
  <figcaption>Own icon</figcaption>
</figure>
<figure>
  <Image src="/missing.jpg" alt="Team photo" ratio="4/3" fallback={<span>No photo yet</span>} />
  <figcaption>Own text</figcaption>
</figure>
<figure>
  <Image src="/missing.jpg" alt="Team photo" ratio="4/3" fallbackIcon={false} />
  <figcaption>Empty box</figcaption>
</figure>`,
        render: () => h("div", {style: {display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(10rem, 1fr))", gap: "var(--space-4)", ...wide}},
          ...[["Own icon", "AA1=", {alt: "Team photo, own drawing", fallbackIcon: "users-three"}],
            ["Own text", "AA2=", {alt: "Team photo, own text", fallback: h("span", null, "No photo yet")}],
            ["Empty box", "AA3=", {alt: "Team photo, empty box", fallbackIcon: false}]].map(([legenda, b, props]) =>
            h("figure", {key: legenda, style: {margin: 0, display: "grid", gap: "var(--space-2)"}},
              h(ImagemQuebrada, {src: `data:image/png;base64,${b}`, ratio: "4/3", ...props}),
              h("figcaption", {className: "muted"}, legenda)))),
      },
    ],
  },
  // Gallery (L2). O `zoom` fica LIGADO no exemplo e a nota diz por que o diálogo não aparece: é a
  // mesma concessão declarada dos outros componentes de portal. O selecionado entra para a prévia
  // mostrar a linguagem de "escolhido" que a casa já tem — a mesma da aba ativa.
  Gallery: {
    description: "A grid of pictures you can pick from. Enlarging opens the Dialog this library "
      + "already has — no second floating surface is born for it.",
    code: `const photos = [
  {id: "front", src: "/photos/front.jpg", alt: "Front", caption: "Front"},
  {id: "back", src: "/photos/back.jpg", alt: "Back", caption: "Back"},
  {id: "inuse", src: "/photos/in-use.jpg", alt: "In use", caption: "In use"},
  {id: "packaging", src: "/photos/packaging.jpg", alt: "Packaging", caption: "Packaging"},
];
const [chosen, setChosen] = useState("back");

<Gallery
  label="Product photos"
  items={photos}
  selectedId={chosen}
  onSelect={setChosen}
  zoom
/>`,
    // SEM caixa estreita à volta, e o motivo é medido: com `min(30rem)` a grade caía para 3
    // colunas, quebrava em duas linhas e a prévia passava 9px da caixa de demonstração — que a
    // ADR-0002 proíbe, e o `catalog-sweep` reprovou. Solta, a grade preenche a largura do painel
    // numa linha só, que é justamente o que `auto-fill` existe para fazer.
    // `width:100%` no invólucro: o painel da prévia é flex e centraliza, então o `div` solto
    // encolhia até a largura mínima e a grade caía para DUAS colunas em duas linhas — 10px além
    // da caixa depois da escala de letra da 0.8.8. Com a largura do painel, fica uma linha só.
    // E a largura de QUATRO colunas, e não a do painel inteiro (21/10/2026): a grade reparte o painel em colunas de
    // `--gallery-min`, e as que sobram ficavam vazias à direita — as quatro fotos encostadas à esquerda.
    render: () => h("div", {style: {width: "min(100%, calc(var(--gallery-min, 8rem) * 4 + var(--space-3) * 3))"}},
      h(A.Gallery, {label: "Product photos", selectedId: "back", zoom: true,
        items: ["Front", "Back", "In use", "Packaging"].map(t =>
          ({id: t.toLowerCase().replace(" ", ""), src: FOTO, alt: t, caption: t}))})),
    examples: [
      {
        title: "Choosing several",
        description: 'With selectionMode="multiple" every tile is a toggle: click to add or remove it, in the order chosen.',
        code: `<Gallery
  label="Photos to share"
  items={photos}
  selectionMode="multiple"
  selectedIds={chosen}
  onSelectionChange={setChosen}
/>`,
        render: () => h("div", {style: {width: "min(100%, calc(var(--gallery-min, 8rem) * 4 + var(--space-3) * 3))"}}, h(GaleriaDeVarias)),
      },
      {
        // O lote 138a (a paridade): o `minTileWidth` do nativo chega à web, com o mesmo padrão (8rem, os 128 do nativo).
        title: "Tile width",
        description: "minTileWidth sets how narrow a tile can get before the grid drops a column — a number is pixels, "
          + "text is any CSS length. 8rem (128) by default, the same as native.",
        code: `<Gallery label="Product photos" items={photos} ratio="16/9" minTileWidth={200} />`,
        render: () => h("div", {style: {width: "100%"}},
          h(A.Gallery, {label: "Wide product photos", ratio: "16/9", minTileWidth: 200,
            items: ["Front", "Back", "In use"].map(t => ({id: "w-" + t.toLowerCase().replace(" ", ""), src: FOTO, alt: t, caption: t}))})),
      },
      // Auditoria Codex, lote C2, grupo W7 (11/12/2026): a galeria que carrega ao chegar no fim.
      {
        title: "Loading more at the end",
        description: "hasMore puts a row after the last photo; when it scrolls into view, onEndReached asks for the next eight and "
          + "loading shows the spinner while they come. Scroll the album to the end until all 24 are in.",
        code: `const [shown, setShown] = useState(8);
const [loading, setLoading] = useState(false);

<div role="region" aria-label="Album, scrolls inside" tabIndex={0} style={{blockSize: "18rem", overflow: "auto"}}>
  <Gallery
    label="Album"
    items={photos.slice(0, shown)}
    hasMore={shown < photos.length}
    loading={loading}
    onEndReached={() => loadEight(setShown, setLoading)}
  />
</div>`,
        render: () => h(GaleriaQueCarrega),
      },
    ],
  },
  // SortableList (L3). A prévia é ESTÁTICA e reordenar exige estado, então o que ela mostra é a
  // anatomia: alça focável, rótulo, e a lista na ordem que o consumidor mandou. O código traz o
  // `onReorder` inteiro, porque é ele que o consumidor precisa copiar.
  SortableList: {
    description: "Reorder by dragging with mouse, touch or pen — and by keyboard, which is not an "
      + "extra here: without it the component would not ship. Space picks up, arrows move, Space "
      + "drops, Escape puts it back, and every step is announced.",
    code: `const [items, setItems] = useState([
  {id: "a", label: "Draft"},
  {id: "b", label: "In review"},
  {id: "c", label: "Published"},
]);

<SortableList
  label="Pipeline stages"
  items={items}
  onReorder={(from, to) => setItems(prev => {
    const next = [...prev];
    next.splice(to, 0, ...next.splice(from, 1));
    return next;
  })}
/>`,
    render: () => h("div", {style: {width: "min(24rem,100%)"}},
      h(ComOrdem, {componente: A.SortableList, label: "Pipeline stages", items: [
        {id: "a", label: "Draft"}, {id: "b", label: "In review"}, {id: "c", label: "Published"}]})),
  },
  // BlockEditor (N1). A PRÉVIA É A EXPLICAÇÃO DO COMPONENTE: o que aparece com pele da Aurea é a
  // moldura — trilho, alça, remover, e a caixa onde o bloco mora. O que está DENTRO dos blocos é
  // conteúdo do consumidor (um título, um campo, uma figura com legenda), e é por isso que o
  // exemplo mistura três coisas diferentes lá dentro sem o componente saber o que são. Nada de
  // negrito ou itálico aqui, e não é omissão: o motor de texto rico não é nosso (ADR-0025).
  BlockEditor: {
    description: "The frame around content blocks — order, handle, removal, and the slot where "
      + "your own editor goes. Aurea does not own the rich text: no bold, no bubble menu, no "
      + "paste handling. That engine stays with you, along with the sanitizing it requires.",
    code: `const [blocks, setBlocks] = useState([
  {id: "t", kind: "Heading", children: <h2>The star that runs away</h2>},
  {id: "p", kind: "Text", children: <Textarea aria-label="Paragraph" defaultValue="The star leaves when you get close." />},
  {id: "i", kind: "Image", children: (
    <figure><Image src="/star.jpg" alt="The star" ratio="16/9" /><figcaption>The star, at rest</figcaption></figure>
  )},
]);

<BlockEditor
  label="Article"
  blocks={blocks}
  onReorder={(from, to) => setBlocks(prev => {
    const next = [...prev];
    next.splice(to, 0, ...next.splice(from, 1));
    return next;
  })}
  onRemove={i => setBlocks(prev => prev.filter((_, n) => n !== i))}
/>`,
    // A caixa de demo tem teto e a ADR-0002 proíbe prévia que exige rolagem. Foi medido duas
    // vezes: a primeira versão dava 502px numa caixa de 354, e com foto menor ainda dava 382. Ficam
    // os DOIS blocos que o próprio item N1 nomeia — texto e imagem com legenda —, que é o que a
    // prévia tem para dizer: uma moldura só, conteúdos diferentes dentro. O bloco de título saiu da
    // prévia e continua no `code` abaixo, onde não custa altura.
    render: () => h("div", {style: {width: "min(22rem,100%)"}},
      h(ComOrdem, {componente: A.BlockEditor, lista: "blocks", label: "Article", onRemove: () => {}, blocks: [
        {id: "p", kind: "Text", children: h(A.Textarea, {"aria-label": "Paragraph", rows: 2,
          defaultValue: "The star leaves when you get close."})},
        {id: "i", kind: "Image", children: h("figure", {style: {margin: 0}},
          h(A.Image, {src: FOTO, alt: "The star", ratio: "3/1"}),
          h("figcaption", null, "The star, at rest"))}]})),
  },
  // Prose (L5). O exemplo é JSX à mão, e não Markdown, de propósito: o componente NÃO é o parser,
  // e mostrar um `react-markdown` aqui ensinaria o contrário. O que a prévia prova é que elementos
  // crus — título, parágrafo, citação, lista, código e tabela — chegam legíveis sem uma classe.
  Prose: {
    description: "The skin for long-form text. Bring your own Markdown renderer; Prose styles the "
      + "elements it produces, and every rule is scoped so it never leaks into the rest of the page.",
    code: `<Prose>
  <h2>The star that runs away</h2>
  <p>The star on the home page keeps its distance from <a href="#">the pointer</a>. Get close, and it is gone before you can click it.</p>
  <blockquote>You can chase it. Nobody has caught it yet.</blockquote>
  <ul><li>Slow pointer: it walks</li><li>Fast pointer: it flies</li></ul>
</Prose>`,
    render: () => h(A.Prose, null,
      h("h2", null, "The star that runs away"),
      h("p", null, "The star on the home page keeps its distance from ",
        h("a", {href: "#"}, "the pointer"), ". Get close, and it is gone before you can click it."),
      h("blockquote", null, "You can chase it. Nobody has caught it yet."),
      h("ul", null, h("li", null, "Slow pointer: it walks"), h("li", null, "Fast pointer: it flies"))),
  },
  // ThemeToggle (25/09/2026): a prévia troca o tema do catálogo DE VERDADE — é a prova de que o
  // botão manda no `<html>`, e de que o ícone muda de cor junto (lua escura, sol amarelo).
  ThemeToggle: {
    description: "The light/dark switch, with color in the glyph: a dark moon in the light theme, "
      + "the brand yellow sun in the dark one. It shows where it goes, and its name says so.",
    code: `<ThemeToggle />`,
    render: () => h(A.ThemeToggle, null),
    examples: [
      {
        title: "Three positions — light, dark and the system",
        description: "mode=\"light-dark-system\" is the switch at the top of this site: three choices in one capsule, "
          + "and \"System\" follows the computer. It is a radio group named \"Theme\": Tab enters on the chosen one, "
          + "the arrows move and choose.",
        code: `<ThemeToggle mode="light-dark-system" />`,
        render: () => h(A.ThemeToggle, {mode: "light-dark-system"}),
      },
      {
        title: "How the new theme arrives",
        description: "transition=\"reveal\" (the default) grows the new theme from the button in a circle across the page; "
          + "\"eclipse\" crosses it from left to right; \"none\" switches at once. The sun and the moon swap with a turn. "
          + "It uses the browser's view transition; without it, or with reduced motion, the switch is immediate.",
        code: `<ThemeToggle transition="reveal" />
<ThemeToggle transition="eclipse" />
<ThemeToggle transition="none" />`,
        render: () => h("div", {style: {display: "flex", gap: "var(--space-4)"}},
          h(A.ThemeToggle, {transition: "reveal"}), h(A.ThemeToggle, {transition: "eclipse"}), h(A.ThemeToggle, {transition: "none"})),
      },
      eixo({titulo: "Sizes", descricao: "The control sizes, from xs to xl; on a touch screen every size floors at 44.",
        Comp: A.ThemeToggle, nome: "ThemeToggle", prop: "size", valores: ["xs", "sm", "md", "lg", "xl"]}),
    ],
  },
  // Tipografia (B-02, 25/09/2026), no molde da referência: uma lista fechada de papéis. As
  // prévias mostram a lista INTEIRA de cada peça, porque o que se escolhe é o papel — ver todos lado
  // a lado é o que ensina que não existe "um tamanho entre o h3 e o h4".
  Text: {
    description: "Text in one of a closed list of roles — a heading level, body text or code — "
      + "never a loose size. It stays a span; for a real heading, paragraph or code use those pieces.",
    code: `<Text>Body text</Text>
<Text type="body-sm" color="muted">Supporting text</Text>
<Text type="h4">Looks like a heading, reads as text</Text>
<Text weight="semibold">Semibold</Text>
<Text weight="extrabold">Extrabold, for a cover title</Text>
<Text numeric>$ 41,118.00</Text>`,
    // GAR-16 (0.28.0): o 800 opcional e os algarismos da mesma largura.
    render: () => h(A.Stack, {gap: "tight"},
      h(A.Text, null, "Body text"),
      h(A.Text, {type: "body-sm", color: "muted"}, "Supporting text"),
      h(A.Text, {type: "h4"}, "Looks like a heading, reads as text"),
      h(A.Text, {weight: "semibold"}, "Semibold"),
      h(A.Text, {weight: "extrabold"}, "Extrabold, for a cover title"),
      h(A.Text, {numeric: true}, "$ 41,118.00")),

    examples: [
      {
        title: "Working shimmer",
        description: "shimmer sweeps a band of light across the words while something works, and marks the text busy. Outside the band the letters are the muted text color, so the line stays readable. Keep it to one short line; turn it off when the work ends. It stops with reduced motion.",
        code: `<Text type="h4" shimmer={working}>
  {working ? "Generating summary" : "Summary ready"}
</Text>`,
        render: () => h(TextoQueBrilha),
      },
      eixo({titulo: "Roles", descricao: "The closed list of roles. A role is a size, a weight and a line height together — there is no size between h3 and h4.",
        Comp: A.Text, nome: "Text", prop: "type", valores: ["h1", "h2", "h3", "h4", "h5", "h6", "body", "body-sm", "body-xs", "code"],
        filho: (v) => `Role ${v}`, coluna: true}),
      eixo({titulo: "Weights", descricao: "The role keeps its size; weight only changes how heavy it reads. extrabold (800) is for a cover title.",
        Comp: A.Text, nome: "Text", prop: "weight", valores: ["normal", "medium", "semibold", "bold", "extrabold"], filho: (v) => `Weight ${v}`, coluna: true}),
      eixo({titulo: "Tones", descricao: "The text color, with the same names as the native package. Every tone passes 4.5:1 on the page in both themes.",
        Comp: A.Text, nome: "Text", prop: "tone", valores: ["default", "muted", "subtle", "brand", "link", "info", "success", "warning", "danger"], filho: (v) => `Tone ${v}`, coluna: true}),
      eixo({titulo: "Alignment", descricao: "auto, the default, follows the container. start and end follow the writing direction, so the same value mirrors in a right-to-left page; left and right are the side of the screen, as on native.",
        Comp: A.Text, nome: "Text", prop: "align", valores: ["auto", "start", "center", "end", "justify", "left", "right"], filho: (v) => `Aligned to ${v}` + (v === "justify" ? " — every line but the last reaches both edges of the box, so it takes a second line, and here it has one, to show what justify does" : ""), estilo: {display: "grid", gap: "var(--space-3)", width: "100%"}}),
      // O lote 138c deu ao Text da web as opções do nativo (font, leading, tracking, italic); a leva 0.103–0.108 as
      // declara na ficha, e cada valor aparece aqui (a trava do catálogo fiel).
      eixo({titulo: "Fonts", descricao: "The font family, with the native names: ui is Inter, heading is Sora, code is IBM Plex Mono. It wins over the role's font.",
        Comp: A.Text, nome: "Text", prop: "font", valores: ["ui", "heading", "code"], filho: (v) => `Font ${v}`, coluna: true}),
      eixo({titulo: "Line height", descricao: "The line height, with the native names. It wins over the role's line height.",
        Comp: A.Text, nome: "Text", prop: "leading", valores: ["none", "tight", "normal", "relaxed"], filho: (v) => `Leading ${v}: a longer line of text that wraps onto a second line when the box is narrow`, coluna: true}),
      eixo({titulo: "Letter spacing", descricao: "The letter spacing, with the native names. It wins over the role's letter spacing.",
        Comp: A.Text, nome: "Text", prop: "tracking", valores: ["tight", "normal", "wide", "wider", "widest"], filho: (v) => `Tracking ${v}`, coluna: true}),
      {
        title: "Italic",
        description: "italic exists only in the body font (Inter); on headings and code it changes nothing, and the browser does not slant the letters on its own.",
        code: `<Text italic>An aside, in italic</Text>`,
        render: () => h(A.Text, {italic: true}, "An aside, in italic"),
      },
      {
        title: "Cut with an ellipsis",
        description: "truncate keeps the text on one line and cuts it with an ellipsis when the column is too narrow. Turn the narrow column on and off.",
        code: `const [narrow, setNarrow] = useState(true);

<Switch label="Narrow column" checked={narrow} onCheckedChange={setNarrow} />
<Card style={{width: narrow ? "14rem" : "100%"}}>
  <Heading level={3} truncate>Quarterly report for the finance team</Heading>
  <Paragraph truncate>Sent by Writer on Monday, with the figures of every store.</Paragraph>
  <Text truncate color="muted" title={fileName}>{fileName}</Text>
</Card>`,
        render: () => h(ColunaEstreita),
      },
    ],
  },
  Heading: {
    // Do 2 ao 6, e não do 1: uma página tem UM h1, e aqui ele é o título da própria página do
    // catálogo (a varredura cobra). É também a lição da peça — o h1 é o título da tela, uma vez só.
    description: "A heading, h1 to h6. The level picks both the element and the size — "
      + "keep levels in order, and use level 1 once per page, for its title.",
    code: `<Heading level={2}>This month</Heading>
<Heading level={3}>By team</Heading>
<Heading level={4}>Analyst</Heading>
<Heading level={5}>Notes</Heading>
<Heading level={6}>Footnote</Heading>`,
    render: () => h(A.Stack, {gap: "tight"},
      ...[["2", "This month"], ["3", "By team"], ["4", "Analyst"], ["5", "Notes"], ["6", "Footnote"]]
        .map(([n, t]) => h(A.Heading, {key: n, level: Number(n)}, t))),

    examples: [
      // Numa página própria (`embed`): o `h1` do exemplo é o título dela, e não um segundo título desta.
      {...eixo({titulo: "The React Native names", descricao: "type takes the names of the native package: h2 is the same as level 2. Use the one your team already writes; type wins when both are given.",
        Comp: A.Heading, nome: "Heading", prop: "type", valores: ["h1", "h2", "h3", "h4", "h5", "h6"], filho: (v) => `Heading, ${v}`, coluna: true}),
        embed: true, tituloProprio: true},
      eixo({titulo: "Weights", descricao: "The role keeps its size; weight only changes how heavy it reads. extrabold (800) is for a cover title.",
        Comp: A.Heading, nome: "Heading", base: {level: 3}, prop: "weight", valores: ["normal", "medium", "semibold", "bold", "extrabold"], filho: (v) => `Heading, ${v}`, coluna: true}),
      eixo({titulo: "Tones", descricao: "The text color, with the same names as the native package. Every tone passes 4.5:1 on the page in both themes.",
        Comp: A.Heading, nome: "Heading", base: {level: 3}, prop: "tone", valores: ["default", "muted", "subtle", "brand", "link", "info", "success", "warning", "danger"], filho: (v) => `Heading, ${v}`, coluna: true}),
      eixo({titulo: "Alignment", descricao: "start and end follow the writing direction, so the same value mirrors in a right-to-left page.",
        Comp: A.Heading, nome: "Heading", base: {level: 3}, prop: "align", valores: ["start", "center", "end", "justify"], filho: (v) => `Heading, ${v}` + (v === "justify" ? " — every line but the last reaches both edges of the box, so it takes a second line, and here it has one, to show what justify does" : ""), estilo: {display: "grid", gap: "var(--space-3)", width: "100%"}}),
      {
        title: "Cut with an ellipsis",
        description: "truncate keeps the text on one line and cuts it with an ellipsis when the column is too narrow. Turn the narrow column on and off.",
        code: `const [narrow, setNarrow] = useState(true);

<Switch label="Narrow column" checked={narrow} onCheckedChange={setNarrow} />
<Card style={{width: narrow ? "14rem" : "100%"}}>
  <Heading level={3} truncate>Quarterly report for the finance team</Heading>
  <Paragraph truncate>Sent by Writer on Monday, with the figures of every store.</Paragraph>
  <Text truncate color="muted" title={fileName}>{fileName}</Text>
</Card>`,
        render: () => h(ColunaEstreita),
      },
    ],
  },
  Paragraph: {
    description: "A paragraph of body text at 16, 14 or 12px, with relaxed leading.",
    code: `<Paragraph>The weekly report is ready for review.</Paragraph>
<Paragraph size="sm">Generated by Writer at 09:40.</Paragraph>
<Paragraph size="xs" color="muted">Figures are rounded to the nearest unit.</Paragraph>`,
    render: () => h(A.Stack, {gap: "tight"},
      h(A.Paragraph, null, "The weekly report is ready for review."),
      h(A.Paragraph, {size: "sm"}, "Generated by Writer at 09:40."),
      h(A.Paragraph, {size: "xs", color: "muted"}, "Figures are rounded to the nearest unit.")),

    examples: [
      eixo({titulo: "The React Native names", descricao: "type takes the names of the native package: body, body-sm and body-xs are the sizes base, sm and xs. It wins when both are given.",
        Comp: A.Paragraph, nome: "Paragraph", prop: "type", valores: ["body", "body-sm", "body-xs"], filho: (v) => `A paragraph in ${v}.`, coluna: true}),
      eixo({titulo: "Weights", descricao: "The role keeps its size; weight only changes how heavy it reads. extrabold (800) is for a cover title.",
        Comp: A.Paragraph, nome: "Paragraph", prop: "weight", valores: ["normal", "medium", "semibold", "bold", "extrabold"], filho: (v) => `A paragraph in ${v}.`, coluna: true}),
      eixo({titulo: "Tones", descricao: "The text color, with the same names as the native package. Every tone passes 4.5:1 on the page in both themes.",
        Comp: A.Paragraph, nome: "Paragraph", prop: "tone", valores: ["default", "muted", "subtle", "brand", "link", "info", "success", "warning", "danger"], filho: (v) => `A paragraph in ${v}.`, coluna: true}),
      eixo({titulo: "Alignment", descricao: "start and end follow the writing direction, so the same value mirrors in a right-to-left page.",
        Comp: A.Paragraph, nome: "Paragraph", prop: "align", valores: ["start", "center", "end", "justify"], filho: (v) => `A paragraph aligned to ${v}: the weekly report is ready for review, with the figures rounded to the nearest unit and the notes at the end.`, coluna: true}),
      {
        title: "Cut with an ellipsis",
        description: "truncate keeps the text on one line and cuts it with an ellipsis when the column is too narrow. Turn the narrow column on and off.",
        code: `const [narrow, setNarrow] = useState(true);

<Switch label="Narrow column" checked={narrow} onCheckedChange={setNarrow} />
<Card style={{width: narrow ? "14rem" : "100%"}}>
  <Heading level={3} truncate>Quarterly report for the finance team</Heading>
  <Paragraph truncate>Sent by Writer on Monday, with the figures of every store.</Paragraph>
  <Text truncate color="muted" title={fileName}>{fileName}</Text>
</Card>`,
        render: () => h(ColunaEstreita),
      },
    ],
  },
  Code: {
    description: "A short piece of code inside a sentence. For a block with copy and highlighting, CodeBlock.",
    code: `<Paragraph>Run <Code>pnpm build</Code> before you publish.</Paragraph>`,
    render: () => h(A.Paragraph, null, "Run ", h(A.Code, null, "pnpm build"), " before you publish."),

    examples: [
      eixo({titulo: "Weights", descricao: "The role keeps its size; weight only changes how heavy it reads. extrabold (800) is for a cover title.",
        Comp: A.Code, nome: "Code", prop: "weight", valores: ["normal", "medium", "semibold", "bold", "extrabold"], filho: (v) => `weight-${v}`, coluna: true}),
      eixo({titulo: "Tones", descricao: "The text color, with the same names as the native package. Every tone passes 4.5:1 on the page in both themes.",
        Comp: A.Code, nome: "Code", prop: "tone", valores: ["default", "muted", "subtle", "brand", "link", "info", "success", "warning", "danger"], filho: (v) => `tone-${v}`, coluna: true}),
      eixo({titulo: "Alignment", descricao: "start and end follow the writing direction, so the same value mirrors in a right-to-left page.",
        Comp: A.Code, nome: "Code", prop: "align", valores: ["start", "center", "end", "justify"], filho: (v) => `align-${v}` + (v === "justify" ? " — every line but the last reaches both edges of the box, so it takes a second line, and here it has one, to show what justify does" : ""), estilo: {display: "grid", gap: "var(--space-3)", width: "100%"}}),
      // O `numeric` e o `truncate` do `Code` (a auditoria da Codex, 10/12/2026: nenhum exemplo os mostrava, e o `numeric`
      // nem funcionava — ia para o HTML).
      {
        title: "Numbers and long values",
        description: "numeric marks a figure, as on Text. Code is already set in IBM Plex Mono, whose digits share one "
          + "width, so it looks the same; the prop is there so the four text pieces take the same props. truncate cuts a "
          + "long value with an ellipsis instead of breaking the line.",
        code: [
          '<Stack gap="tight">',
          '  <Paragraph>Bundle size: <Code numeric>118.5 KB</Code></Paragraph>',
          '  <div style={{maxInlineSize: 240}}>',
          '    <Code truncate>sha256-9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08</Code>',
          '  </div>',
          '</Stack>',
        ].join("\n"),
        render: () => h(A.Stack, {gap: "tight"},
          h(A.Paragraph, null, "Bundle size: ", h(A.Code, {numeric: true}, "118.5 KB")),
          h("div", {style: {maxInlineSize: 240}},
            h(A.Code, {truncate: true}, "sha256-9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08"))),
      },
      {
        title: "Figures that line up, switched live",
        description: "numeric gives every digit the same width, so values in a column line up; numeric={false}, the default, lets each digit take its own width. Turn it off and watch the column move.",
        code: `const [aligned, setAligned] = useState(true);

<Code numeric={aligned}>#1041 · 1,118.00</Code>
<Code numeric={aligned}>#1042 · 74.50</Code>
<Code numeric={aligned}>#1043 · 9,001.11</Code>
<Switch label="Same-width figures" checked={aligned} onCheckedChange={setAligned} />`,
        render: () => h(ColunaDeValores),
      },
    ],
  },
  // O carrossel (L1) não tem motor, e esta página é a prova: o catálogo é HTML ESTÁTICO, sem uma
  // linha de JavaScript, e a faixa continua rolando com o dedo, com a roda e com as setas do
  // teclado — porque quem rola é o contêiner nativo. O que não funciona aqui são as setas e os
  // pontos, que precisam saber em qual slide se está. É exatamente a fronteira do componente.
  Carousel: {
    description: "Slides that snap, in a native scroll container — no carousel engine. How many "
      + "show at once is CSS (--carousel-slide), not a prop, because that is a layout decision.",
    code: `<Carousel label="Product photos" style={{"--carousel-slide": "50%"} as CSSProperties}>
  <Card>Front</Card>
  <Card>Back</Card>
  <Card>In use</Card>
  <Card>Packaging</Card>
</Carousel>`,
    render: () => h("div", {style: wide},
      h(A.Carousel, {label: "Product photos", style: {"--carousel-slide": "50%"}},
        ...["Front", "Back", "In use", "Packaging"].map((t, i) =>
          h(A.Card, {key: i}, h("div", {style: stack},
            h("strong", null, t), h("span", {className: "muted"}, `Photo ${i + 1}`)))))),
    examples: [
      {
        title: "Rotation",
        description: "autoplay moves to the next slide on its own — true is 6 s a slide, a number is the milliseconds. The "
          + "current dot drains with the time left. It stops under the pointer, with the keyboard on the dots, off screen "
          + "and with the Pause button. With reduced motion it does not rotate.",
        code: `<Carousel label="Product photos" autoplay={5000}>
  <Card>Front</Card>
  <Card>Back</Card>
  <Card>In use</Card>
</Carousel>`,
        render: () => h("div", {style: wide},
          h(A.Carousel, {label: "Rotating product photos", autoplay: 5000},
            ...["Front", "Back", "In use"].map((t, i) =>
              h(A.Card, {key: i}, h("div", {style: stack},
                h("strong", null, t), h("span", {className: "muted"}, `Photo ${i + 1}`)))))),
      },
      // Auditoria Codex, lote C2, grupo W8 (11/12/2026): o exemplo que funciona como num app.
      {
        title: "Without arrows or dots",
        description: "controls={false} takes the arrows away and indicators={false} the dots: the slides still scroll with a swipe, the wheel and the arrow keys on the track. autoplay rotates every 6 s — only while the dots are there, because the pause lives beside them. Try each switch.",
        code: `const [arrows, setArrows] = useState(false);
const [dots, setDots] = useState(false);
const [rotating, setRotating] = useState(false);

<Carousel label="Product photos, swipe" controls={arrows} indicators={dots} autoplay={rotating}>
  <Card>Front</Card>
  <Card>Back</Card>
  <Card>In use</Card>
  <Card>Packaging</Card>
</Carousel>
<Switch label="Arrows" checked={arrows} onCheckedChange={setArrows} />
<Switch label="Dots" checked={dots} onCheckedChange={setDots} />
<Switch label="Rotate" checked={rotating} onCheckedChange={setRotating} />`,
        render: () => h(CarrosselSozinho),
      },
    ],
  },
  // Mês fixo (agosto de 2026) e não "hoje": preview de página estática que muda sozinha faz o
  // gate de pixel reprovar todo dia 1º, e o diff não diria nada a ninguém.
  // `today` TAMBÉM é fixo, e isso não foi previsão: congelar só o mês deixou `data-today` cair
  // numa célula diferente a cada dia, e o `dist == build` da CI reprovou o commit — na minha
  // máquina era 1º de agosto, no runner já era 2. Preview gerado não pode ler o relógio.
  Calendar: {
    install: 'import {Calendar} from "@aurea-uds/react/calendar";',
    description: "Pick a range, with the days before check-in closed. This is what a native date "
      + "input cannot do — for one plain date in a form, DatePicker is the field that opens it.",
    code: `<Calendar
  mode="range"
  label="Stay"
  defaultMonth={new Date(2026, 7, 1)}
  selected={{from: new Date(2026, 7, 12), to: new Date(2026, 7, 18)}}
  disabled={{before: new Date(2026, 7, 6)}}
/>`,
    render: () => h(Calendar, {mode: "range", label: "Stay",
      defaultMonth: MES_FIXO, today: MES_FIXO,
      selected: {from: new Date(2026, 7, 12), to: new Date(2026, 7, 18)},
      disabled: {before: new Date(2026, 7, 6)}}),
  },
  Chip: {
    description: "Another name for Badge: the same component, the same props, the same look. "
      + "Use whichever name your team reads more easily; every example on the Badge page works with Chip.",
    code: `<Cluster>
  <Chip tone="success">Paid</Chip>
  <Chip tone="brand" emphasis="solid">New</Chip>
  <Chip tone="blue">Design</Chip>
</Cluster>`,
    render: () => h(A.Cluster, null, h(A.Chip, {tone: "success"}, "Paid"),
      h(A.Chip, {tone: "brand", emphasis: "solid"}, "New"), h(A.Chip, {tone: "blue"}, "Design")),
    // Os exemplos PRÓPRIOS do Chip (a revalidação da Codex da 0.115.0, 12/12/2026): antes, os tons e a contagem só
    // apareciam na página do Badge. Aqui, com o nome Chip: os 18 tons em três grupos e a contagem no canto que some no
    // zero, mostra o zero e se esconde.
    examples: [
      {
        title: "Every tone, in three groups",
        description: "Six tones say how things are, four say what a process is doing, and eight are categories with no "
          + "meaning of their own. The word inside carries the meaning, never the color alone.",
        code: `<Stack gap="normal">
  <Cluster>
    ${CHIP_GRUPOS[0].tons.map(([t, n]) => `<Chip tone="${t}">${n}</Chip>`).join("\n    ")}
  </Cluster>
  <Cluster>
    ${CHIP_GRUPOS[1].tons.map(([t, n]) => `<Chip tone="${t}">${n}</Chip>`).join("\n    ")}
  </Cluster>
  <Cluster>
    ${CHIP_GRUPOS[2].tons.map(([t, n]) => `<Chip tone="${t}">${n}</Chip>`).join("\n    ")}
  </Cluster>
</Stack>`,
        render: () => h(A.Stack, {gap: "normal"}, ...CHIP_GRUPOS.map((g) => h(A.Stack, {key: g.nome, gap: "tight"},
          h(A.Text, {color: "muted", size: "sm"}, g.nome),
          h(A.Cluster, null, ...g.tons.map(([t, n]) => h(A.Chip, {key: t, tone: t}, n)))))),
      },
      // AUR-035: dez valores das props só apareciam na página do Badge. Aqui, com o nome Chip.
      {
        title: "Emphasis, dot, fit and ring",
        description: "Chip takes every prop of Badge, and the Badge page explains each one. flat is the soft tone without "
          + "the line around it; outline is the contour; dot adds a status dot. In a column a chip follows the column's "
          + "width, and fit=\"content\" keeps it as wide as its text. ring is a finish: ring={false} takes it out of one "
          + "chip inside a container with data-ring.",
        code: `<Cluster>
  <Chip tone="success" emphasis="flat">Flat</Chip>
  <Chip tone="success" emphasis="outline">Outline</Chip>
  <Chip tone="success" dot>Online</Chip>
</Cluster>
<Stack>
  <Chip tone="info">Follows the column</Chip>
  <Chip tone="info" fit="content">As wide as its text</Chip>
</Stack>
<Cluster>
  <Chip tone="brand" ring>With ring</Chip>
</Cluster>
<Cluster data-ring="true">
  <Chip tone="warning">Review</Chip>
  <Chip tone="warning" ring={false}>Without ring</Chip>
</Cluster>`,
        render: () => h(A.Stack, {gap: "normal", style: {width: "min(18rem, 100%)"}},
          h(A.Cluster, {justify: "center"}, h(A.Chip, {tone: "success", emphasis: "flat"}, "Flat"),
            h(A.Chip, {tone: "success", emphasis: "outline"}, "Outline"), h(A.Chip, {tone: "success", dot: true}, "Online")),
          h(A.Stack, {gap: "tight"}, h(A.Chip, {tone: "info"}, "Follows the column"),
            h(A.Chip, {tone: "info", fit: "content"}, "As wide as its text")),
          h(A.Cluster, {justify: "center"}, h(A.Chip, {tone: "brand", ring: true}, "With ring")),
          h(A.Cluster, {justify: "center", "data-ring": "true"}, h(A.Chip, {tone: "warning"}, "Review"),
            h(A.Chip, {tone: "warning", ring: false}, "Without ring"))),
      },
      {
        title: "A count on the corner: zero, and hidden",
        description: "With anchor, the chip is the count on the corner of something else. It disappears at zero; "
          + "showZero keeps a 0. invisible hides the count without moving the button — while it loads, for example. "
          + "Add orders, ship them all, and turn the two switches.",
        code: `const [items, setItems] = useState(2);
const [zero, setZero] = useState(false);
const [hidden, setHidden] = useState(false);

<Chip anchor="top-end" count={items} showZero={zero} invisible={hidden} tone="brand" emphasis="solid">
  <IconButton icon="package" variant="secondary" label={\`Orders, \${items} to ship\`} />
</Chip>
<Button variant="secondary" size="sm" onPress={() => setItems((n) => n + 1)}>An order arrives</Button>
<Button variant="secondary" size="sm" onPress={() => setItems(0)}>Ship them all</Button>
<Switch label="Show zero" checked={zero} onCheckedChange={setZero} />
<Switch label="Hide the count" checked={hidden} onCheckedChange={setHidden} />`,
        render: () => h(PedidosComChip),
      },
      {
        title: "Any corner, and a round parent",
        description: "anchor hangs the chip on any of the four corners. On a round parent, anchorShape=\"circle\" pulls it "
          + "back onto the circle, so it does not float off the edge. The count goes in the button's name.",
        code: `<Chip anchor="top-start" count={3} emphasis="solid" tone="danger">
  <IconButton icon="bell" variant="secondary" label="Alerts, 3 unread" />
</Chip>
<Chip anchor="bottom-end" count={5} emphasis="solid" tone="danger">
  <IconButton icon="bell" variant="secondary" label="Messages, 5 unread" />
</Chip>
<Chip anchor="bottom-start" count={2} emphasis="solid" tone="danger">
  <IconButton icon="bell" variant="secondary" label="Tasks, 2 open" />
</Chip>
<Chip anchor="top-end" anchorShape="circle" dot emphasis="solid" tone="success">
  <Avatar alt="Ana Prado" fallback="AP" />
</Chip>`,
        render: () => h(A.Cluster, {justify: "center", gap: "loose"},
          ...[["top-start", 3, "Alerts, 3 unread"], ["bottom-end", 5, "Messages, 5 unread"], ["bottom-start", 2, "Tasks, 2 open"]]
            .map(([anchor, count, rotulo]) => h(A.Chip, {key: anchor, anchor, count, emphasis: "solid", tone: "danger"},
              h(A.IconButton, {icon: "bell", variant: "secondary", label: rotulo}))),
          h(A.Chip, {anchor: "top-end", anchorShape: "circle", dot: true, emphasis: "solid", tone: "success"},
            h(A.Avatar, {alt: "Ana Prado", fallback: "AP"}))),
      },
    ],
  },
  Cluster: {
    code: `<Cluster>
  <Badge>one</Badge>
  <Badge>two</Badge>
  <Badge>three</Badge>
</Cluster>`,
    render: () => h(A.Cluster, null, h(A.Badge, null, "one"), h(A.Badge, null, "two"),
      h(A.Badge, null, "three")),
    examples: [
      eixo({titulo: "Gap", descricao: "The space between the items, from the density scale: tight, normal or loose.",
        Comp: A.Cluster, nome: "Cluster", prop: "gap", valores: ["tight", "normal", "loose"], coluna: true, filho: () => GRUPO_DE_TRES}),
      eixo({titulo: "Gap from the spacing scale", descricao: "gap also takes any step of the spacing scale that already exists, " +
          "from \"05\" (2) to \"24\" (96) — the name of the step is the name of the token.",
        Comp: A.Cluster, nome: "Cluster", prop: "gap", valores: ["05", "1", "2", "3", "4", "5", "6", "7", "8", "10", "12", "16", "20", "24"],
        coluna: true, filho: () => GRUPO_DE_TRES}),
      eixo({titulo: "Justify", descricao: "Where the row sits along the line. between pushes the first and the last item to the ends.",
        Comp: A.Cluster, nome: "Cluster", prop: "justify", valores: ["start", "center", "end", "between"],
        estilo: {display: "grid", gap: "var(--space-3)", width: "100%"}, filho: () => GRUPO_DE_TRES}),
      eixo({titulo: "Align", descricao: "How items of different heights line up across the row. baseline lines up the text.",
        Comp: A.Cluster, nome: "Cluster", prop: "align", valores: ["start", "center", "end", "baseline"], coluna: true,
        filho: () => ({codigo: `
  <Button size="lg">Large</Button>
  <Badge>Small</Badge>
`, elemento: [h(A.Button, {key: 1, size: "lg"}, "Large"), h(A.Badge, {key: 2}, "Small")]})}),
    ],
  },
  CommandPalette: {
    description: "The palette with the engine wired up: commands are data, it filters as you "
      + "type, moves with the arrows and runs with Enter. Closing happens BEFORE the command "
      + "runs, so one that navigates does not leave the palette over the new screen. For a "
      + "palette whose chrome you compose yourself, the Shell is next door.",
    install: 'import {CommandPalette} from "@aurea-uds/react";',
    code: `const {toggleTheme} = useAureaTheme();

<Button leadingIcon="magnifying-glass" kbd="⌘K" onPress={() => setOpen(true)}>Search</Button>

<CommandPalette open={open} onClose={() => setOpen(false)} items={[
  {id: "button", label: "Button", icon: "squares-four", group: "Components", run: () => location.assign("/button")},
  {id: "close", label: "CloseButton", icon: "squares-four", group: "Components", run: () => location.assign("/closebutton")},
  {id: "theme", label: "Toggle theme", icon: "moon", kbd: "⌘T", group: "Actions", run: toggleTheme},
]} />
// Items with a group come together under its title; the line under the list teaches the keys.`,
    render: () => h(AbrePaleta),
    examples: [
      {
        title: "Large",
        description: "size=\"lg\" is the site search: a 1024 window, a 52 field with Esc inside, the filters you pass, "
          + "group titles with their count, items with a tinted icon circle and a description, the preview of the active "
          + "item beside the list (it goes below 1240), and your footer next to the keys.",
        code: `const run = () => setOpen(false);   // what the command does

<Button leadingIcon="magnifying-glass" onPress={() => setOpen(true)}>Search, large</Button>
<CommandPalette size="lg" open={open} onClose={() => setOpen(false)} items={[
  {id: "button", label: "Button", description: "The action a person takes.", icon: "cursor-click", tone: "blue", group: "Components", run},
  {id: "theme", label: "Theming", description: "Brands, themes and densities.", icon: "palette", tone: "green", group: "Getting Started", run},
]} preview={(item) => <p>{item.description}</p>} footer={<Badge>Web</Badge>} />`,
        render: () => h(AbrePaletaGrande),
      },
      {
        title: "Hidden search words",
        description: "keywords are words the search reads and never shows: what people type when they don't know your "
          + "name for a command. An item that has them is searched by its label, its description and these words, and "
          + "a match in the label comes first, then one in the description. Without keywords, only the label counts; "
          + "pass [] to add just the description.",
        code: `const run = () => setOpen(false);   // what the command does

<Button leadingIcon="magnifying-glass" onPress={() => setOpen(true)}>Search by another word</Button>
<CommandPalette open={open} onClose={() => setOpen(false)} placeholder="Try “logout” or “dark”" items={[
  {id: "invite", label: "Invite a teammate", icon: "user-plus", keywords: ["add user", "member"], run},
  {id: "look", label: "Appearance", icon: "palette", keywords: ["dark mode", "theme"], run},
  {id: "out", label: "Sign out", icon: "sign-out", keywords: ["logout", "exit"], run},
]} />`,
        render: () => h(AbrePaletaComPalavras),
      },
      {
        title: "Disabled item",
        description: "disabled on an item keeps it in the list, dimmed, with the not-allowed cursor: neither a click nor "
          + "Enter runs it. Use it for a command that exists but does not apply right now.",
        code: `const run = () => setOpen(false);   // what the command does

<Button leadingIcon="magnifying-glass" onPress={() => setOpen(true)}>Search, with a disabled item</Button>
<CommandPalette open={open} onClose={() => setOpen(false)} items={[
  {id: "new", label: "New document", icon: "file-text", kbd: "N", run},
  {id: "delete", label: "Delete", icon: "trash", kbd: "Del", disabled: true, run},
  {id: "duplicate", label: "Duplicate", icon: "copy", kbd: "D", run},
]} />`,
        render: () => h(AbrePaletaDesativada),
      },
      // Auditoria Codex, lote C2, grupo W8 (11/12/2026): o exemplo que funciona como num app.
      {
        title: "Without the keys line",
        description: "shortcuts={false} drops the line under the list that teaches the arrows, Enter and Escape — for an app where people already know them, or on a phone. The keys still work. Open it with the switch off, then on.",
        code: `const [open, setOpen] = useState(false);
const [hints, setHints] = useState(false);

<Button leadingIcon="magnifying-glass" onPress={() => setOpen(true)}>Search</Button>
<Switch label="Teach the keys" checked={hints} onCheckedChange={setHints} />
<CommandPalette open={open} onClose={() => setOpen(false)} shortcuts={hints} items={[
  {id: "new", label: "New document", icon: "file-text", run: newDocument},
  {id: "share", label: "Share", icon: "share-network", run: share},
  {id: "theme", label: "Toggle theme", icon: "moon", run: toggleTheme},
]} />`,
        render: () => h(PaletaSemDica),
      },
    ],
  },
  CommandPaletteShell: {
    // O texto e o exemplo ficaram para trás quando a casca virou janela do motor, com `onClose` (lote R, 16/10/2026):
    // diziam "não modal" e abriam a paleta já aberta. Com a parte viva (21/10/2026), aberta de saída ela cobria a página
    // inteira e prendia o foco ao carregar. Agora é como a CommandPalette ao lado: o botão abre.
    description: "The window of the palette, with the search field on top: you compose the list, and you own open and "
      + "query. It is a modal dialog — Esc and a click outside call onClose. For the palette with the commands wired "
      + "up, use CommandPalette.",
    code: `const [query, setQuery] = useState("");

<Button leadingIcon="magnifying-glass" onPress={() => setOpen(true)}>Open palette</Button>

<CommandPaletteShell open={open} query={query} onQueryChange={setQuery} onClose={() => setOpen(false)}>
  <div className="menu">
    <button className="menu-item" type="button">Go to Button</button>
    <button className="menu-item" type="button">Toggle theme</button>
  </div>
</CommandPaletteShell>`,
    render: () => h(AbreCasca),
  },
  ContextMenu: {
    code: `<ContextMenu label="Row actions" items={[
  {label: "Rename", leadingIcon: "pencil-simple"},
  "separator",
  {label: "Delete", leadingIcon: "trash"},
]}>
  <Card>Right-click me, or focus and press Shift+F10.</Card>
</ContextMenu>`,
    render: () => h("div", {style: wide}, h(A.ContextMenu, {label: "Row actions", items: [
      {label: "Rename", leadingIcon: "pencil-simple"}, "separator",
      {label: "Delete", leadingIcon: "trash"},
    ]}, h(A.Card, null, "Right-click me, or focus and press Shift+F10."))),
  },
  DataList: {
    code: `<DataList items={[
  {term: "Plan", value: "Pro"},
  {term: "Seats", value: "12"},
]} />`,
    render: () => h("div", {style: ate}, h(A.DataList, {items: [{term: "Plan", value: "Pro"},
      {term: "Seats", value: "12"}]})),
    examples: [
      eixo({titulo: "Layout", descricao: "auto (the default) puts the term beside the value and stacks them on a narrow screen, " +
          "below 40em. stacked always puts the term above the value; inline always keeps them side by side — for short pairs " +
          "that fit even on a phone. The same names as on the native DataList.",
        Comp: A.DataList, nome: "DataList", prop: "layout", valores: ["auto", "stacked", "inline"],
        base: {items: [{term: "Plan", value: "Pro"}, {term: "Seats", value: "12"}]},
        baseCodigo: `items={[{term: "Plan", value: "Pro"}, {term: "Seats", value: "12"}]}`,
        estilo: {display: "grid", gap: "var(--space-6)", ...ate}}),
    ],
  },
  DataState: {
    description: "The same screen has four faces, and the one everyone gets wrong is the fourth: "
      + "when the data is merely OLD, the content stays and the notice goes above it. Hiding what "
      + "the reader already had, because it went stale, loses information they were using — the "
      + "same decision DataGrid took.",
    install: 'import {DataState} from "@aurea-uds/react";',
    code: `<Stack>
  <DataState state="loading"><p>120 rows</p></DataState>
  <DataState state="empty" emptyTitle="No invoices"><p>120 rows</p></DataState>
  <DataState state="stale"><p>120 rows</p></DataState>
</Stack>`,
    render: () => h("div", {style: {...stack, ...wide}},
      // TRÊS faces e não as quatro: com a de erro junto, a prévia media 374px numa caixa de 354
      // e passava a rolar — a ADR-0002 diz que quem cede é o conteúdo. A face de erro é um Alert,
      // e o Alert já aparece na de `stale`; o que cada uma faz está na lede e no código.
      h(A.DataState, {state: "loading"}, h("p", null, "120 rows")),
      h(A.DataState, {state: "empty", emptyTitle: "No invoices"}, h("p", null, "120 rows")),
      // o quarto: o conteudo CONTINUA, com o aviso em cima
      h(A.DataState, {state: "stale"}, h("p", null, "120 rows"))),

    examples: [
      eixo({titulo: "Every state", descricao: "The three terminal faces (loading, error, empty) replace the content; every other state keeps the content and puts its notice above it.",
        Comp: A.DataState, nome: "DataState", prop: "state", valores: ["loading", "error", "empty", ...["stale", "partial", "degraded", "offline", "waiting_user", "waiting_approval", "waiting_dependency"]], coluna: true,
        estilo: {display: "grid", gap: "var(--space-4)", ...wide},
        filho: () => ({codigo: "<p>120 rows</p>", elemento: h("p", null, "120 rows")})}),
      // Auditoria Codex, lote C2, grupo W7 (11/12/2026): a região que segura o próprio erro.
      {
        title: "A region that catches its own error",
        description: "Send broken data and the revenue card throws while it draws. With catchErrors, only that region turns "
          + "into the error face, with Try again — send good data and try again. Turn the switch off and catchErrors={false} "
          + "lets the error go up to the app's own boundary: the whole dashboard goes.",
        code: `const [data, setData] = useState({revenue: 1280.5});
const [protect, setProtect] = useState(true);

<DataState catchErrors={protect} onCatch={(error) => report(error)}>
  <Text type="h4">Revenue: \${data.revenue.toFixed(2)}</Text>
</DataState>
<Button variant="secondary" onPress={() => setData(brokenResponse)}>Send broken data</Button>
<Button variant="secondary" onPress={() => setData(goodResponse)}>Send good data</Button>
<Switch label="Catch errors in the revenue card" checked={protect} onCheckedChange={setProtect} />`,
        render: () => h(PainelQueAguenta),
      },
    ],
  },
  Dialog: {
    code: `<Button variant="danger" onPress={() => setOpen(true)}>Delete project</Button>

<Dialog
  open={open}
  onClose={() => setOpen(false)}
  title="Delete project"
  icon="trash"
  iconTone="danger"
  footer={<><Button variant="tertiary" onPress={() => setOpen(false)}>Cancel</Button>
    <Button variant="danger" onPress={() => setOpen(false)}>Delete</Button></>}
>
  This removes every component and token in it. It cannot be undone.
</Dialog>`,
    render: () => h(AbreDialog),
    examples: [
      janelas({titulo: "Placement", descricao: "auto, the default, sits at the bottom on a phone (where the thumb is) and in the "
        + "center from 640 up. bottom, center and top fix it in one place on every screen.",
        Comp: A.Dialog, prop: "placement", valores: ["auto", "bottom", "center", "top"],
        props: (v, fecha) => ({onClose: fecha, title: `Placement ${v}`, children: `This dialog uses placement="${v}".`}),
        codigo: v => `<Dialog open={open} onClose={close} title="Placement ${v}" placement="${v}">…</Dialog>`}),
      janelas({titulo: "Sizes", descricao: "The width: xs 320, sm 384, md 448 (the default), lg 512, xl 1024 and full, the whole "
        + "screen.", Comp: A.Dialog, prop: "size", valores: ["xs", "sm", "md", "lg", "xl", "full"],
        props: (v, fecha) => ({onClose: fecha, title: `Size ${v}`, children: `This dialog uses size="${v}".`}),
        codigo: v => `<Dialog open={open} onClose={close} title="Size ${v}" size="${v}">…</Dialog>`}),
      janelas({titulo: "Icon tones", descricao: "The color of the circle behind the icon: the state colors, or brand.",
        Comp: A.Dialog, prop: "iconTone", valores: ["neutral", "brand", "info", "success", "warning", "danger"],
        props: (v, fecha) => ({onClose: fecha, title: `Icon tone ${v}`, icon: "info", children: `This dialog uses iconTone="${v}".`}),
        codigo: v => `<Dialog open={open} onClose={close} title="Icon tone ${v}" icon="info" iconTone="${v}">…</Dialog>`}),
      janelas({titulo: "Content that scrolls on its own", descricao: "scroll, on by default, makes the body scroll with the "
        + "title and the footer held in place. Turn it off when the content already scrolls by itself — a long list, a "
        + "conversation: the body hands it the height that is left, and there is only one scrollbar. The same prop as the native package.",
        Comp: A.Dialog, prop: "scroll", valores: [true, false],
        props: (v, fecha) => ({onClose: fecha, title: `scroll={${v}}`, children: v ? Array.from({length: 40}, (_, n) => h("p", {key: n, style: {margin: 0}}, `Event ${n + 1}: a line of the log.`))
          : h("div", {role: "region", "aria-label": "Activity", tabIndex: 0, style: {overflowY: "auto"}},
            ...Array.from({length: 40}, (_, n) => h("p", {key: n, style: {margin: "0 0 var(--space-2)"}}, `Event ${n + 1}: a line of the log.`)))}),
        codigo: v => v ? `<Dialog open={open} onClose={close} title="Activity">{lines}</Dialog>`
          : `<Dialog open={open} onClose={close} title="Activity" scroll={false}>\n  <div role="region" aria-label="Activity" tabIndex={0} style={{overflowY: "auto"}}>{lines}</div>\n</Dialog>`}),
      {
        title: "Born from a card (a quick look)",
        description: "origin is the ref of the element the dialog is born from. On open, the dialog leaves the card's box and "
          + "grows to its place; on close, it goes back into the card. With reduced motion it opens as usual.",
        code: `const card = useRef<HTMLDivElement>(null);

<Card ref={card} variant="interactive" render={<button type="button" />} onPress={() => setOpen(true)}>…</Card>
<Dialog open={open} onClose={() => setOpen(false)} title="Arc chair" origin={card}>…</Dialog>`,
        render: () => h(OlhadaRapida),
      },
      // Auditoria Codex, lote C2, grupo W8 (11/12/2026): o exemplo que funciona como num app.
      {
        title: "It cannot close mid-operation",
        description: "Start the export: while it runs, dismissible={false} holds the window — Escape and a click outside do nothing, and the X is disabled instead of hidden, so the header does not move. When it ends, the window closes as usual.",
        code: `const [running, setRunning] = useState(false);
const [done, setDone] = useState(0);
// Stands for your own export: 10% at a time.
const startExport = () => {
  setRunning(true);
  for (let n = 1; n <= 10; n++) setTimeout(() => { setDone(n * 10); if (n === 10) setRunning(false); }, n * 300);
};

<Button onPress={() => setOpen(true)}>Export the report</Button>
<Dialog
  open={open} onClose={() => setOpen(false)} title="Export the report" icon="download-simple"
  dismissible={!running}
  footer={<>
    <Button variant="tertiary" disabled={running} onPress={() => setOpen(false)}>Cancel</Button>
    <Button variant="primary" loading={running} onPress={startExport}>Start the export</Button>
  </>}
>
  <Progress value={done} label="Export" showValue />
</Dialog>`,
        render: () => h(JanelaQueSegura),
      },
    ],
  },
  AccessGate: {
    description: "You decide who can do what; this decides how the answer LOOKS. Two ways, and "
      + "picking wrong is the common mistake: hide when the action would mean nothing to this "
      + "person, disable when they should know it exists and why it is closed. It is not "
      + "security — hiding a button stops nobody from calling the API.",
    install: 'import {AccessGate} from "@aurea-uds/react";',
    // AUR-037: os dois modos com o acesso NEGADO, e um com o acesso permitido ao lado. Antes o exemplo principal era o
    // permitido, o Playground clonava ele, e a escolha entre esconder e desabilitar não mudava nada. O `fallback` mostra
    // ONDE o botão foi escondido.
    code: `const reader = {canPublish: false};  // the person, from your own session
const editor = {canPublish: true};

<AccessGate allowed={reader.canPublish} mode="disable" reason="Only editors can publish.">
  <Button variant="primary">Publish</Button>
</AccessGate>

<AccessGate allowed={reader.canPublish} mode="hide" fallback={<Text color="muted">Publish is hidden</Text>}>
  <Button variant="primary">Publish</Button>
</AccessGate>

<AccessGate allowed={editor.canPublish}>
  <Button variant="primary">Publish</Button>
</AccessGate>`,
    render: () => h("div", {style: row},
      // O balão do motivo vive num portal e só aparece no hover, como em toda dica — a lede explica.
      h(A.AccessGate, {allowed: false, mode: "disable", reason: "Only editors can publish."},
        h(A.Button, {variant: "primary"}, "Publish")),
      h(A.AccessGate, {allowed: false, mode: "hide", fallback: h(A.Text, {color: "muted"}, "Publish is hidden")},
        h(A.Button, {variant: "primary"}, "Publish")),
      h(A.AccessGate, {allowed: true}, h(A.Button, {variant: "primary"}, "Publish"))),
  },
  ConfirmDialog: {
    description: "The difference from Dialog is not how it looks — it is that a click outside cannot answer for the "
      + "user, and the focus opens on the safe button.",
    code: `<Button variant="danger" onPress={() => setOpen(true)}>Delete article</Button>

<ConfirmDialog
  open={open}
  title="Delete this article?"
  description="It leaves the site immediately, and this cannot be undone."
  confirmLabel="Delete"
  destructive
  icon="trash"
  onConfirm={() => { /* delete it here */ setOpen(false); }}
  onCancel={() => setOpen(false)}
/>`,
    render: () => h(AbreConfirmDialog),
    examples: [
      janelas({titulo: "Placement", descricao: "The same four places as Dialog: auto (bottom on a phone, center from 640 up), "
        + "bottom, center and top.", Comp: A.ConfirmDialog, prop: "placement", valores: ["auto", "bottom", "center", "top"],
        props: (v, fecha) => ({title: `Placement ${v}`, description: `This confirmation opens at ${v}.`,
          confirmLabel: "Confirm", onConfirm: fecha, onCancel: fecha}),
        codigo: v => `<ConfirmDialog open={open} title="Placement ${v}" description="This confirmation opens at ${v}." placement="${v}" onConfirm={confirm} onCancel={close} />`}),
      janelas({titulo: "Icon tones", descricao: "The color of the circle behind the icon. destructive picks danger on its own.",
        Comp: A.ConfirmDialog, prop: "iconTone", valores: ["neutral", "brand", "info", "success", "warning", "danger"],
        props: (v, fecha) => ({title: `Icon tone ${v}`, description: `The circle behind the icon is ${v}.`, icon: "info",
          confirmLabel: "Confirm", onConfirm: fecha, onCancel: fecha}),
        codigo: v => `<ConfirmDialog open={open} title="Icon tone ${v}" description="The circle behind the icon is ${v}." icon="info" iconTone="${v}" onConfirm={confirm} onCancel={close} />`}),
    ],
  },
  Drawer: {
    code: `<Button onPress={() => setOpen(true)}>Edit member</Button>

<Drawer open={open} onClose={() => setOpen(false)} title="Edit member" side="right"
  footer={<Button variant="primary">Save</Button>}>
  <Field label="Name"><Input defaultValue="Analyst" /></Field>
</Drawer>

// On a phone, the panel that rises from the bottom (swipe down to close):
<Drawer open={open} onClose={() => setOpen(false)} title="Filters" side="bottom">…</Drawer>`,
    render: () => h(AbreDrawer),
    examples: [
      janelas({titulo: "Sides", descricao: "Which edge the panel comes from. bottom is the sheet that rises on a phone, with a 32 corner.",
        Comp: A.Drawer, prop: "side", valores: ["right", "left", "top", "bottom"],
        props: (v, fecha) => ({onClose: fecha, title: `Side ${v}`, children: `This panel uses side="${v}".`}),
        codigo: v => `<Drawer open={open} onClose={close} title="Side ${v}" side="${v}">…</Drawer>`}),
      janelas({titulo: "Content that scrolls on its own", descricao: "scroll, on by default, makes the body scroll. Turn it off "
        + "when the content already scrolls by itself: the body hands it the height that is left, and there is only one "
        + "scrollbar. The same prop as the native package.",
        Comp: A.Drawer, prop: "scroll", valores: [true, false],
        props: (v, fecha) => ({onClose: fecha, side: "right", title: `scroll={${v}}`, children: v ? Array.from({length: 40}, (_, n) => h("p", {key: n, style: {margin: 0}}, `Event ${n + 1}: a line of the log.`))
          : h("div", {role: "region", "aria-label": "Activity", tabIndex: 0, style: {overflowY: "auto"}},
            ...Array.from({length: 40}, (_, n) => h("p", {key: n, style: {margin: "0 0 var(--space-2)"}}, `Event ${n + 1}: a line of the log.`)))}),
        codigo: v => v ? `<Drawer open={open} onClose={close} side="right" title="Activity">{lines}</Drawer>`
          : `<Drawer open={open} onClose={close} side="right" title="Activity" scroll={false}>\n  <div role="region" aria-label="Activity" tabIndex={0} style={{overflowY: "auto"}}>{lines}</div>\n</Drawer>`}),
    ],
  },
  DropdownMenu: {
    code: `<DropdownMenu
  label="Record actions"
  trigger={<Button variant="outline" trailingIcon="caret-down">Actions</Button>}
  items={[
    {label: "Duplicate", leadingIcon: "copy"},
    {label: "Rename", leadingIcon: "pencil-simple"},
    "separator",
    {label: "Delete", leadingIcon: "trash"},
  ]}
/>`,
    render: () => h(A.DropdownMenu, {label: "Record actions",
      trigger: h(A.Button, {variant: "outline", trailingIcon: "caret-down"}, "Actions"),
      items: [{label: "Duplicate", leadingIcon: "copy"}, {label: "Rename", leadingIcon: "pencil-simple"},
        "separator", {label: "Delete", leadingIcon: "trash"}]}),
    examples: [
      cada({titulo: "Sides", descricao: "Which side of the trigger it opens on. When there is no room on that side, it flips to the opposite one.", valores: ["top", "right", "bottom", "left"],
        codigo: v => `<DropdownMenu label="Side ${v}" side="${v}" trigger={<Button variant="outline">Side ${v}</Button>} items={[{label: "Duplicate"}, {label: "Rename"}]} />`,
        peca: v => h(A.DropdownMenu, {label: `Side ${v}`, side: v, trigger: h(A.Button, {variant: "outline"}, `Side ${v}`),
          items: [{label: "Duplicate"}, {label: "Rename"}]})}),
      cada({titulo: "Alignment", descricao: "How the menu lines up with the trigger. end puts the menu's edge on the trigger's edge — the split button of a page's actions opens this way.", valores: ["start", "center", "end"],
        codigo: v => `<DropdownMenu label="Align ${v}" align="${v}" trigger={<Button variant="outline">Align ${v}</Button>} items={[{label: "Duplicate"}, {label: "Rename"}]} />`,
        peca: v => h(A.DropdownMenu, {label: `Align ${v}`, align: v, trigger: h(A.Button, {variant: "outline"}, `Align ${v}`),
          items: [{label: "Duplicate"}, {label: "Rename"}]})}),
      {
        title: "A bottom sheet on a phone",
        description: "mobileSheet: on a narrow screen (below 48em) the menu rises from the bottom edge at the full width of the "
          + "screen, near the thumb, with a scrim behind; the handle follows a downward drag, and pulling it down closes it. "
          + "On a wide screen, the menu anchored to the trigger, as always — narrow the window to see the sheet.",
        code: `<DropdownMenu
  label="Account"
  mobileSheet
  trigger={<Button variant="outline" leadingIcon="user">My account</Button>}
  items={[{label: "Profile", leadingIcon: "user"}, {label: "Settings", leadingIcon: "gear"}, "separator",
    {label: "Sign out", leadingIcon: "sign-out", destructive: true}]}
/>`,
        render: () => h(A.DropdownMenu, {label: "Account", mobileSheet: true,
          trigger: h(A.Button, {variant: "outline", leadingIcon: "user"}, "My account"),
          items: [{label: "Profile", leadingIcon: "user"}, {label: "Settings", leadingIcon: "gear"}, "separator",
            {label: "Sign out", leadingIcon: "sign-out", destructive: true}]}),
      },
      {
        title: "Destructive item and a single choice",
        description: "destructive paints an item that deletes something in the red of an error message — the label, the icon and, "
          + "when highlighted, a soft red background, the same as on native. Picking an option of a radiogroup closes the menu; "
          + "a checkbox item keeps it open.",
        code: `<DropdownMenu
  label="File actions"
  trigger={<Button variant="outline" trailingIcon="caret-down">File</Button>}
  items={[
    {kind: "radiogroup", label: "Sort by", defaultValue: "date", items: [
      {value: "date", label: "Date"},
      {value: "name", label: "Name"},
    ]},
    {kind: "checkbox", label: "Show hidden files"},
    "separator",
    {label: "Delete", leadingIcon: "trash", destructive: true, onPress: remove},
  ]}
/>`,
        render: () => h(A.DropdownMenu, {label: "File actions",
          trigger: h(A.Button, {variant: "outline", trailingIcon: "caret-down"}, "File"),
          items: [
            {kind: "radiogroup", label: "Sort by", defaultValue: "date", items: [{value: "date", label: "Date"}, {value: "name", label: "Name"}]},
            {kind: "checkbox", label: "Show hidden files"},
            "separator",
            {label: "Delete", leadingIcon: "trash", destructive: true}]}),
      },
      {
        title: "Descriptions and an end icon",
        description: "description puts a line under the label, in the small muted text; trailingIcon sits at the end — arrow-square-out says a link opens another site.",
        code: `<DropdownMenu
  label="Page actions"
  align="end"
  trigger={<Button variant="tertiary" trailingIcon="caret-down">Page actions</Button>}
  items={[
    {kind: "link", label: "View as Markdown", description: "View page as Markdown format", leadingIcon: "file-text", href: "/page.md"},
    {kind: "link", label: "Open in a chat", description: "Ask questions about this page", leadingIcon: "chat-circle",
      trailingIcon: "arrow-square-out", href: "https://example.com", target: "_blank", rel: "noreferrer"},
  ]}
/>`,
        render: () => h(A.DropdownMenu, {label: "Page actions", align: "end",
          trigger: h(A.Button, {variant: "tertiary", trailingIcon: "caret-down"}, "Page actions"),
          items: [{kind: "link", label: "View as Markdown", description: "View page as Markdown format", leadingIcon: "file-text", href: "#"},
            {kind: "link", label: "Open in a chat", description: "Ask questions about this page", leadingIcon: "chat-circle",
              trailingIcon: "arrow-square-out", href: "https://example.com", target: "_blank", rel: "noreferrer"}]}),
      },
    ],
  },
  EmptyState: {
    code: `<EmptyState
  titleAs="h2"
  title="No results"
  description="Try a different filter."
  action={<Button variant="primary" leadingIcon="plus">New project</Button>}
/>`,
    render: () => h("div", {style: wide}, h(A.EmptyState, {titleAs: "h2", title: "No results",
      description: "Try a different filter.",
      action: h(A.Button, {variant: "primary", leadingIcon: "plus"}, "New project")})),

    examples: [
      eixo({titulo: "Every state", descricao: "With a state, the empty view says why it is empty. It stays neutral on purpose: an absence is not an alarm.",
        Comp: A.EmptyState, nome: "EmptyState", prop: "state", valores: ["stale", "partial", "degraded", "offline", "waiting_user", "waiting_approval", "waiting_dependency"], base: {titleAs: "h4", title: "Nothing to show"},
        estilo: {display: "grid", gap: "var(--space-4)", ...wide}}),
      eixo({titulo: "The title's tag", descricao: "The heading level belongs to the page, not to the component: h3 by default, the level that fits where it sits, or p when it is not a heading at all.",
        Comp: A.EmptyState, nome: "EmptyState", prop: "titleAs", valores: ["h3", "h4", "p"], base: {title: "No results", description: "Try a different filter."},
        estilo: {display: "grid", gap: "var(--space-4)", ...wide}}),
      {
        title: "A search with no results, framed",
        description: "framed puts the icon inside a round frame of 64, as the native package does by default. Clear the filters, then filter again.",
        code: `const [filtered, setFiltered] = useState(true);

{filtered ? (
  <EmptyState framed icon="magnifying-glass" titleAs="h3" title="No projects match"
    description="Nothing is tagged “Archived” and “Urgent” at the same time."
    action={<Button variant="primary" onPress={() => setFiltered(false)}>Clear the filters</Button>} />
) : (
  <Button onPress={() => setFiltered(true)}>Filter again</Button>
)}`,
        render: () => h(BuscaVazia),
      },
    ],
  },
  Form: {
    description: "Aurea shows the error; you decide what an error is. Pass what you already "
      + "validated — a schema, a server action, the API's answer — keyed by the field's name, "
      + "and it lands on the control itself: red on screen AND invalid to a screen reader. No "
      + "form library is a dependency here, because marrying one would force every project using "
      + "Aurea to adopt it.",
    install: 'import {Form, Field, Input, Button} from "@aurea-uds/react";',
    code: `// What your schema or your API answered, by the name of the field.
const errors = {email: "An account with this e-mail already exists"};

<Form errors={errors} onSubmit={(values) => console.log(values)}>
  <Field label="E-mail" name="email"><Input name="email" type="email" defaultValue="team@acme.dev" /></Field>
  <Field label="Display name" name="nickname"><Input name="nickname" defaultValue="Analyst" /></Field>
  <Button type="submit" variant="primary">Save</Button>
</Form>`,
    render: () => h("div", {style: wide},
      h(A.Form, {errors: {email: "An account with this e-mail already exists"}},
        h(A.Field, {label: "E-mail", name: "email"}, h(A.Input, {name: "email", type: "email", defaultValue: "team@acme.dev"})),
        h(A.Field, {label: "Display name", name: "nickname"}, h(A.Input, {name: "nickname", defaultValue: "Analyst"})),
        h(A.Button, {type: "submit", variant: "primary"}, "Save"))),
  },
  Grid: {
    code: `<Grid>
  <Card>One</Card>
  <Card>Two</Card>
  <Card>Three</Card>
</Grid>`,
    render: () => h("div", {style: {width: "100%"}}, h(A.Grid, null,
      h(A.Card, null, "One"), h(A.Card, null, "Two"), h(A.Card, null, "Three"))),
    examples: [
      eixo({titulo: "Gap", descricao: "The space between the cells, from the density scale: tight, normal or loose.",
        Comp: A.Grid, nome: "Grid", prop: "gap", valores: ["tight", "normal", "loose"], estilo: {display: "grid", gap: "var(--space-6)", width: "100%"},
        filho: () => ({codigo: `
  <Card>One</Card>
  <Card>Two</Card>
  <Card>Three</Card>
`, elemento: ["One", "Two", "Three"].map(n => h(A.Card, {key: n}, n))})}),
      eixo({titulo: "Gap from the spacing scale", descricao: "gap also takes any step of the spacing scale that already exists, " +
          "from \"05\" (2) to \"24\" (96) — the name of the step is the name of the token.",
        Comp: A.Grid, nome: "Grid", prop: "gap", valores: ["05", "1", "2", "3", "4", "5", "6", "7", "8", "10", "12", "16", "20", "24"],
        base: {columns: 3}, estilo: {display: "grid", gap: "var(--space-6)", width: "100%"},
        filho: () => ({codigo: `
  <Card>One</Card>
  <Card>Two</Card>
  <Card>Three</Card>
`, elemento: ["One", "Two", "Three"].map(n => h(A.Card, {key: n}, n))})}),
      {
        title: "The native name: minColumnWidth",
        description: "minColumnWidth is the native package's name for min, and the same grid comes out: by name, as a CSS "
          + "length, or as a number of pixels. min keeps working; with both, minColumnWidth wins.",
        code: `<Grid minColumnWidth="sm">…</Grid>
<Grid minColumnWidth={160}>…</Grid>
<Grid minColumnWidth="lg">…</Grid>`,
        // `lg` (20rem) também (auditoria Codex, lote C, grupo W4, 11/12/2026): a lacuna do nome do nativo no maior passo.
        render: () => h("div", {style: {display: "grid", gap: "var(--space-6)", ...wide}},
          h(A.Grid, {minColumnWidth: "sm"}, ...["One", "Two", "Three", "Four"].map(t => h(A.Card, {key: t, variant: "inset"}, t))),
          h(A.Grid, {minColumnWidth: 160}, ...["One", "Two", "Three", "Four"].map(t => h(A.Card, {key: t, variant: "inset"}, t))),
          h(A.Grid, {minColumnWidth: "lg"}, ...["One", "Two", "Three", "Four"].map(t => h(A.Card, {key: t, variant: "inset"}, t)))),
      },
      {
        title: "Cards that never get narrower than 20rem",
        description: "min=\"lg\" makes every column at least 20rem: four products sit in a row on a wide screen and stack on a phone, without a breakpoint. Add a few to the cart; widen and narrow the window.",
        code: `const [cart, setCart] = useState(0);

<Grid minColumnWidth="lg">
  {products.map((p) => (
    <Card key={p.name}>
      <Text weight="semibold">{p.name}</Text>
      <Text color="muted">\${p.price}</Text>
      <Button size="sm" variant="tertiary" onPress={() => setCart(cart + 1)}>Add to cart</Button>
    </Card>
  ))}
</Grid>
<Text>Cart: {cart} items.</Text>`,
        render: () => h(VitrineDeProdutos),
      },
      {
        title: "The twelve columns",
        description: "With columns={12}, each Grid.Item takes span columns of the twelve. Choose a layout for the main area and the side panel; below, every split of the twelve.",
        code: `const [split, setSplit] = useState<GridSpan>("8");

<SegmentedControl label="Layout" value={split} onValueChange={(v) => setSplit(v as GridSpan)} items={layouts} />
<Grid columns={12}>
  <Grid.Item span={split}>Main</Grid.Item>
  <Grid.Item span={String(12 - Number(split)) as GridSpan}>Side</Grid.Item>
</Grid>

<Grid columns={12}>
  <Grid.Item span="7">7</Grid.Item>
  <Grid.Item span="5">5</Grid.Item>
  <Grid.Item span="8">8</Grid.Item>
  <Grid.Item span="4">4</Grid.Item>
  <Grid.Item span="9">9</Grid.Item>
  <Grid.Item span="3">3</Grid.Item>
  <Grid.Item span="10">10</Grid.Item>
  <Grid.Item span="2">2</Grid.Item>
  <Grid.Item span="11">11</Grid.Item>
  <Grid.Item span="1">1</Grid.Item>
  <Grid.Item span="6">6</Grid.Item>
  <Grid.Item span="6">6</Grid.Item>
</Grid>`,
        render: () => h(DozeColunas),
      },
    ],
  },
  // GAR-02 a GAR-05 (06/10/2026): a página de site. A prévia mostra as três peças juntas, porque é
  // assim que elas trabalham: a faixa de ponta a ponta, o container de leitura, e a grade de 12.
  Container: {
    description: "The reading width of a website page: centered, capped at 1280 by default, with a "
      + "side gutter of 16 that grows to 32 from the md breakpoint. It goes inside a Section.",
    code: `<Container size="sm">
  <Card>Content, centered and capped</Card>
</Container>`,
    render: () => h("div", {style: {width: "100%"}}, h(A.Container, {size: "sm"},
      h(A.Card, null, "Content, centered and capped"))),
    examples: [
      eixo({titulo: "Sizes", descricao: "The cap, on the width scale: sm 640, md 768, lg 1024, xl 1280 (the default), 2xl 1536, docs (the text column of a documentation page) and full, no cap. The widths are drawn at a third here, so the seven fit in the box.",
        Comp: A.Container, nome: "Container", prop: "size", valores: ["sm", "md", "lg", "xl", "2xl", "docs", "full"],
        estilo: {display: "grid", gap: "var(--space-3)", width: "100%", ...REGUA_A_UM_TERCO},
        filho: (v) => ({codigo: `<Card>size ${v}</Card>`, elemento: h(A.Card, null, `size ${v}`)})}),
    ],
  },
  Section: {
    description: "An edge-to-edge band of a website page, with its own surface and site spacing. "
      + "theme=\"dark\" makes a dark band inside a light page; nothing of the page's light theme leaks in.",
    code: `<Section theme="dark" aria-labelledby="t-app">
  <Container>
    <Grid columns={12} style={{alignItems: "center"}}>
      <Grid.Item span={{base: "12", viewport: {md: "7"}}}>
        <Heading id="t-app" level={2}>A dark band</Heading>
      </Grid.Item>
      <Grid.Item span={{base: "12", viewport: {md: "5"}}}>
        <Button variant="primary-outline">Its own theme</Button>
      </Grid.Item>
    </Grid>
  </Container>
</Section>`,
    render: () => h("div", {style: {width: "100%"}}, h(A.Section, {theme: "dark", spacing: "sm"},
      h(A.Container, null, h(A.Grid, {columns: 12, style: {alignItems: "center"}},
        h(A.Grid.Item, {span: {base: "12", viewport: {md: "7"}}}, h("strong", null, "A dark band")),
        h(A.Grid.Item, {span: {base: "12", viewport: {md: "5"}}}, h(A.Button, {variant: "primary-outline"}, "Its own theme")))))),
    examples: [
      eixo({titulo: "Surfaces", descricao: "The band's background: the page's (the default), a card surface, or the recessed inset one.",
        Comp: A.Section, nome: "Section", prop: "surface", valores: ["background", "card", "inset"], base: {spacing: "sm"},
        estilo: {display: "grid", width: "100%"},
        filho: (v) => ({codigo: `<Container>surface ${v}</Container>`, elemento: h(A.Container, null, `surface ${v}`)})}),
      eixo({titulo: "A theme for the band", descricao: "The band takes its own theme, whatever the page's: a dark band in a light page, or the other way round.",
        Comp: A.Section, nome: "Section", prop: "theme", valores: ["light", "dark"], base: {spacing: "sm"},
        estilo: {display: "grid", width: "100%"},
        filho: (v) => ({codigo: `<Container>theme ${v}</Container>`, elemento: h(A.Container, null, `theme ${v}`)})}),
      cada({titulo: "Footer widths", descricao: "On the footer, how far the content grows, on the Container's scale. The widths are drawn at a third here, so the seven fit in the box.",
        valores: ["sm", "md", "lg", "xl", "2xl", "docs", "full"],
        estilo: {display: "grid", width: "100%", ...REGUA_A_UM_TERCO},
        codigo: (v) => `<Section variant="footer" maxWidth="${v}" legal="© 2026 Acme · ${v}" />`,
        peca: (v) => h(A.Section, {variant: "footer", maxWidth: v, legal: `© 2026 Acme · ${v}`})}),
      {
        title: "An opening that rises",
        description: "With reveal, on load the eyebrow, title, description and actions rise in reading order, and the media after them. "
          + "They rise from behind a line, without fading, and the media settles from a slight 3D tilt. With reduced motion, the opening appears still.",
        code: `<Section variant="hero" reveal titleAs="h2" title="Reports, ready by nine"
  description="Every team gets its numbers before the first meeting."
  actions={<Button variant="primary">Get started</Button>}
  media={<Card>…</Card>} />`,
        render: () => h(Abertura152),
      },
      eixo({titulo: "An opening further down", descricao: "On the hero, the title is the page's h1 by default; titleAs=\"h2\" when the band opens a section further down the page.",
        Comp: A.Section, nome: "Section", prop: "titleAs", valores: ["h2"],
        base: {variant: "hero", spacing: "sm", title: "Reports, ready by nine", description: "Every team gets its numbers before the first meeting."},
        estilo: {display: "grid", width: "100%"}}),
    ],
  },
  Icon: {
    description: "One <svg><use> pointing at the shared icon sprite. The sprite URL comes "
      + "from the AureaProvider, never from the call site.",
    code: `<Icon name="magnifying-glass" />
<Icon name="plus" size="lg" />
<Icon name="check" size="xl" />`,
    render: () => h("div", {style: row}, h(A.Icon, {name: "magnifying-glass"}),
      h(A.Icon, {name: "plus", size: "lg"}), h(A.Icon, {name: "check", size: "xl"})),
    examples: [
      eixo({titulo: "Weights", descricao: "regular is the line icon; bold is heavier for small sizes; fill is the solid shape the chosen item uses.",
        Comp: A.Icon, nome: "Icon", prop: "weight", valores: ["regular", "bold", "fill"], base: {name: "star"}}),
      eixo({titulo: "Sizes", descricao: "From the icon scale; the icon follows the text size when no size is given.",
        Comp: A.Icon, nome: "Icon", prop: "size", valores: ["sm", "md", "lg", "xl"], base: {name: "star"}}),
      {
        title: "Color and a name",
        description: "color paints the drawing; without it, it takes the color of the text around. label gives the icon a "
          + "name for the screen reader — without it the icon is decorative and hidden, which is right when text beside it "
          + "says the same thing. The same prop as the native package.",
        code: `<Icon name="check-circle" color="var(--success-400)" label="Passed" />
<Icon name="warning" color="var(--warning-400)" label="Needs attention" />`,
        render: () => h("div", {style: row},
          h(A.Icon, {name: "check-circle", size: "lg", color: "var(--success-400)", label: "Passed"}),
          h(A.Icon, {name: "warning", size: "lg", color: "var(--warning-400)", label: "Needs attention"})),
      },
    ],
  },
  KPI: {
    code: `<KPI label="Revenue" value="$48.2k" trend="+12% vs last month" />`,
    render: () => h("div", {style: wide}, h(A.KPI, {label: "Revenue", value: "$48.2k",
      trend: "+12% vs last month"})),
    examples: [
      {
        title: "Count up (a stats band)",
        description: "countUp rolls the number up from zero the first time it is on screen; side by side, each starts a "
          + "moment after the one before. The screen reader always hears the value.",
        code: `<Grid minColumnWidth="sm">
  <KPI countUp label="Customers" value="12,480" />
  <KPI countUp label="Revenue" value="$98.3k" />
  <KPI countUp label="Satisfaction" value="97%" />
</Grid>`,
        render: () => h("div", {style: {display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(10rem, 1fr))", gap: "var(--space-3)", width: "100%"}},
          h(A.KPI, {countUp: true, label: "Customers", value: "12,480"}),
          h(A.KPI, {countUp: true, label: "Revenue", value: "$98.3k"}),
          h(A.KPI, {countUp: true, label: "Satisfaction", value: "97%"})),
      },
      eixo({titulo: "Tones", descricao: "What the change means, apart from its direction: a cost going up is bad news, so the tone is set by you, not guessed.",
        Comp: A.KPI, nome: "KPI", prop: "tone", valores: ["neutral", "success", "danger"],
        base: {label: "Revenue", value: "$48.2k", trend: "+12% vs last month", direction: "up"},
        estilo: {display: "grid", gap: "var(--space-3)", ...wide}}),
      {
        title: "Brand, with bars",
        description: "variant=\"brand\" is the yellow card; bars puts a bar per period under the number. Each bar is a " +
          "button: hover, focus or click chooses it, and the reading above says its label and value.",
        code: `<KPI variant="brand" label="Revenue" value="$48.2k" trend="+12%" direction="up" bars={[
  {label: "Jan", value: "$31k", amount: 31}, {label: "Feb", value: "$35k", amount: 35},
  {label: "Mar", value: "$33k", amount: 33}, {label: "Apr", value: "$40k", amount: 40},
  {label: "May", value: "$44k", amount: 44}, {label: "Jun", value: "$48.2k", amount: 48.2},
]} />`,
        render: () => h("div", {style: {inlineSize: "100%", maxInlineSize: "19rem"}}, h(A.KPI, {variant: "brand", label: "Revenue", value: "$48.2k",
          trend: "+12%", direction: "up", bars: [
            {label: "Jan", value: "$31k", amount: 31}, {label: "Feb", value: "$35k", amount: 35},
            {label: "Mar", value: "$33k", amount: 33}, {label: "Apr", value: "$40k", amount: 40},
            {label: "May", value: "$44k", amount: 44}, {label: "Jun", value: "$48.2k", amount: 48.2}]})),
      },
      {
        title: "Numbers that roll",
        description: "A text or number value rolls when it changes: each digit turns the way the number moved, and the digits stop from left to right. From 9,999 to 10,000 a new column opens. At rest it is the same text, and the screen reader hears the value, never the reels.",
        code: `<KPI label="Revenue" value={"$" + revenue.toLocaleString("en-US")} trend="+12% vs last month" direction="up" />`,
        render: () => h(KPIQueRola),
      },
    ],
  },
  Kbd: {
    code: `Press <Kbd>⌘</Kbd> <Kbd>K</Kbd> to search.`,
    render: () => h("span", {style: row}, "Press", h(A.Kbd, null, "⌘"), h(A.Kbd, null, "K"), "to search."),
  },
  LogStream: {
    code: `<LogStream lines={[
  {time: "09:14:02", text: "build started"},
  {time: "09:14:07", level: "warn", text: "2 baselines missing for linux"},
  {time: "09:14:09", level: "error", text: "exit 1"},
]} />`,
    render: () => h("div", {style: wide}, h(A.LogStream, {lines: [
      {time: "09:14:02", text: "build started"},
      {time: "09:14:07", level: "warn", text: "2 baselines missing for linux"},
      {time: "09:14:09", level: "error", text: "exit 1"},
    ]})),
  },
  MediaPlayer: {
    description: "Headless over the native <video>/<audio>: the engine is the browser, the "
      + "skin and the state are Aurea. Every control is a real button or range input.",
    code: `<MediaPlayer
  kind="audio"
  src="/media/episode-14.mp3"
  title="Episode 14"
  subtitle="Measuring instead of counting"
/>`,
    // `--media-h`/`--media-ar` é a válvula que o Victor autorizou em 11/08/2026 (item I7), e aqui
    // ela conserta um defeito que existia desde a Fase 5: com o default (`min-height:360px` +
    // `aspect-ratio:16/9`) o player media **482px** num vão de 354 e a prévia ROLAVA, contra a
    // ADR-0002. `16rem` porque é onde o transporte e o título respiram sem sobrar tela vazia.
    render: () => h("div", {style: {width: "100%", "--media-h": "16rem", "--media-ar": "auto"}},
      h(A.MediaPlayer, {kind: "audio", title: "Episode 14", subtitle: "Measuring instead of counting"})),
  },
  // MediaEmbed (achado N-10). A prévia mostra a FACHADA, e é o estado que importa: é o que a
  // pessoa vê antes de pedir o vídeo, e nada do site de fora carrega nela. O catálogo é HTML
  // estático sem rede, então um <iframe> do YouTube aqui seria uma caixa vazia — a fachada não é.
  // `28rem` de largura: em 16/9 dá 252px de altura, e com o link embaixo cabe no vão de 354.
  MediaEmbed: {
    description: "A video page from another site — YouTube, Vimeo — inside the Aurea frame. With a "
      + "poster, nothing from that site loads until the play button is pressed.",
    code: `<MediaEmbed
  src="https://www.youtube.com/embed/VIDEO_ID"
  title="Official trailer"
  poster="/trailers/cover.jpg"
  href="https://www.youtube.com/watch?v=VIDEO_ID"
/>`,
    render: () => h("div", {style: {width: "min(28rem,100%)"}},
      h(A.MediaEmbed, {src: "https://www.youtube.com/embed/VIDEO_ID", title: "Official trailer",
        poster: CAPA, href: "https://www.youtube.com/watch?v=VIDEO_ID"})),
    examples: [
      {
        title: "An upright video",
        description: "A poster taller than it is wide — a video shot upright on a phone — is shown whole, with a blurred "
          + "copy of it filling the frame behind. A landscape poster fills the frame.",
        code: `<MediaEmbed
  src="https://www.youtube.com/embed/VIDEO_ID"
  title="Behind the scenes"
  poster="/shorts/cover.jpg"
/>`,
        render: () => h("div", {style: {width: "min(28rem,100%)"}},
          h(A.MediaEmbed, {src: "https://www.youtube.com/embed/VIDEO_ID", title: "Behind the scenes", poster: CAPA_EM_PE})),
      },
      // Auditoria Codex, lote C2, grupo W8 (11/12/2026): o exemplo que funciona como num app.
      {
        title: "Open the player without playing",
        description: "With a poster, the click loads the player and, by default, asks it to play: the person already asked. autoplay={false} loads it stopped, for a page where the sound would surprise. Press the cover and read the address the player gets; turn the switch on and press it again.",
        code: `const [playAtOnce, setPlayAtOnce] = useState(false);

<MediaEmbed
  src="https://www.youtube.com/embed/VIDEO_ID"
  title="Product tour"
  poster="/tours/cover.jpg"
  href="https://www.youtube.com/watch?v=VIDEO_ID"
  autoplay={playAtOnce}
/>
<Switch label="Start playing after the click" checked={playAtOnce} onCheckedChange={setPlayAtOnce} />`,
        render: () => h(VideoParado),
      },
    ],
  },
  MediaPlayerShell: {
    description: "The frame of a player, without the player: the dark canvas, the clipping, the "
      + "stacking context that keeps overlay and controls above the picture, and the fixed "
      + "proportion that stops the page from jumping before the media has measured itself. It "
      + "brings no state and no buttons — you compose the chrome. Reach for it when the default "
      + "chrome would be WRONG, not when you dislike it: a live stream is the clean case, because "
      + "there is no duration to show and nothing to seek through, so MediaPlayer's seek bar would "
      + "be a control that lies. Everything else is MediaPlayer, which wires the engine up.",
    // Badge e não Status: a tela do player é escura nos DOIS temas (--media-canvas), e o core
    // tem override de Badge para dentro dela. O rótulo do Status não — medido com axe, o texto
    // "on air" reprovava contraste. Componente que entra numa superfície própria precisa da
    // regra dessa superfície.
    code: `<MediaPlayerShell role="group" aria-label="Camera 3">
  <div className="media-viewport">
    <div className="media-placeholder"><Icon name="video-camera" /><strong>Standing by</strong></div>
  </div>
  <div className="media-overlay-title">
    <div><strong>Camera 3</strong><span>Loading dock</span></div>
    <Badge tone="danger">on air</Badge>
  </div>
  <div className="media-controls">
    <div className="media-control-row">
      <div className="media-control-group">
        <button className="media-control" type="button" aria-label="Play"><Icon name="play" /></button>
        {/* sem barra de busca: ao vivo não tem para onde voltar */}
        <span className="media-time">LIVE</span>
      </div>
      <div className="media-control-group">
        <button className="media-control" type="button" aria-label="Mute"><Icon name="speaker-high" /></button>
        <button className="media-control" type="button" aria-label="Full screen"><Icon name="arrows-out" /></button>
      </div>
    </div>
  </div>
</MediaPlayerShell>`,
    // Mesma válvula do `MediaPlayer` acima, pelo mesmo motivo medido: 482px num vão de 354.
    // O preview monta as PEÇAS que a casca existe para hospedar (.media-viewport,
    // .media-overlay-title, .media-controls) — antes ele punha um <div> solto com "Live" e a
    // caixa saía preta e vazia, sem mostrar nada do que o componente faz.
    render: () => h("div", {style: {width: "100%", "--media-h": "16rem", "--media-ar": "auto"}},
      h(A.MediaPlayerShell, {role: "group", "aria-label": "Camera 3"},
        h("div", {className: "media-viewport"},
          h("div", {className: "media-placeholder"},
            h(A.Icon, {name: "video-camera"}), h("strong", null, "Standing by"))),
        h("div", {className: "media-overlay-title"},
          h("div", null, h("strong", null, "Camera 3"), h("span", null, "Loading dock")),
          h(A.Badge, {tone: "danger"}, "on air")),
        h("div", {className: "media-controls"},
          h("div", {className: "media-control-row"},
            h("div", {className: "media-control-group"},
              h("button", {className: "media-control", type: "button", "aria-label": "Play"},
                h(A.Icon, {name: "play"})),
              h("span", {className: "media-time"}, "LIVE")),
            h("div", {className: "media-control-group"},
              h("button", {className: "media-control", type: "button", "aria-label": "Mute"},
                h(A.Icon, {name: "speaker-high"})),
              h("button", {className: "media-control", type: "button", "aria-label": "Full screen"},
                h(A.Icon, {name: "arrows-out"}))))))),
  },
  MessageComposer: {
    code: `<MessageComposer
  icon="chat"
  placeholder="Message the team…"
  onSend={(text) => console.log(text)}
/>`,
    render: () => h("div", {style: wide}, h(A.MessageComposer,
      {placeholder: "Message the team…", onSend: () => {}})),
    examples: [
      {
        title: "Send becomes stop",
        description: "While generating is true and onStop is given, the send button becomes the stop button. It is the same button; "
          + "the arrow morphs into the square. Send something to see it.",
        code: `<MessageComposer
  onSend={text => ask(text)}
  generating={generating}
  onStop={() => stop()}
/>`,
        render: () => h(Gerar152),
      },
    ],
  },
  MessageList: {
    code: `<MessageList messages={[
  {id: "1", author: "Analyst", time: "09:12", body: "The sweep is green.", avatar: {fallback: "AN"}},
  {id: "2", author: "You", time: "09:14", body: "Shipping it.", status: {label: "sent", variant: "success"}},
]} />`,
    render: () => h("div", {style: wide}, h(A.MessageList, {messages: [
      {id: "1", author: "Analyst", time: "09:12", body: "The sweep is green.", avatar: {fallback: "AN"}},
      {id: "2", author: "You", time: "09:14", body: "Shipping it.",
        status: {label: "sent", variant: "success"}},
    ]})),
    examples: [
      {
        title: "In a scrolling box",
        description: "When the conversation scrolls inside a box and the latest message leaves the view, a round button "
          + "appears at the bottom and takes you back to it. It takes no space, so showing it never moves a message.",
        code: `{/* A box that scrolls takes the keyboard: tabIndex and a name. */}
<div role="region" aria-label="Conversation history" tabIndex={0} style={{blockSize: 280, overflow: "auto"}}>
  <MessageList messages={messages} />
</div>`,
        render: () => h("div", {style: {...wide, blockSize: 280, overflow: "auto"}, "data-exemplo": "conversa-rola",
          role: "region", "aria-label": "Conversation history", tabIndex: 0},
          h(A.MessageList, {label: "Team conversation", messages: Array.from({length: 12}, (_, i) => ({
            id: String(i + 1), author: i % 2 ? "You" : "Analyst", time: `09:${String(10 + i).padStart(2, "0")}`,
            direction: i % 2 ? "outgoing" : "incoming", avatar: i % 2 ? undefined : {fallback: "AN"},
            body: `Message ${i + 1} of the long thread.`}))})),
      },
      {
        title: "A reply that streams in",
        description: "While streaming is true and the body is text, each new chunk fades in and the text already on screen stays still. "
          + "When it turns false, the reply is one text again. thinking shows the working shimmer above it.",
        code: `<MessageList messages={[
  {id: "1", author: "You", direction: "outgoing", body: "Summarize the report."},
  {id: "2", author: "Analyst", direction: "incoming", body: partial, streaming: !done, thinking: !partial},
]} />`,
        render: () => h(Conversa152),
      },
      {
        title: "Reactions",
        description: "Reactions are pills under the bubble. A new one grows in and the count rolls. With onReact, each is a toggle button; "
          + "aria-pressed says whether you reacted.",
        code: `<MessageList
  messages={[{id: "1", author: "Analyst", body: "The sweep is green.",
    reactions: [{id: "up", emoji: "👍", label: "Thumbs up", count: 3, selected: true}]}]}
  onReact={(message, reaction) => toggle(message.id, reaction.id)}
/>`,
        render: () => h(Reacoes152),
      },
      {
        title: "Parts that fold",
        description: "A <details> inside a message (the reasoning, a tool's output) opens by height on the smooth spring.",
        code: `<MessageList messages={[{id: "1", author: "Analyst", body: <>
  <details><summary>Thought for 4 seconds</summary><p>Checked the three files first.</p></details>
  <p>All three files agree.</p>
</>}]} />`,
        render: () => h("div", {style: wide}, h(A.MessageList, {label: "Folding parts", messages: [{id: "1", author: "Analyst", avatar: {fallback: "AN"},
          body: h(Fragment, null, h("details", null, h("summary", null, "Thought for 4 seconds"), h("p", null, "Checked the three files first.")),
            h("p", null, "All three files agree."))}]})),
      },
      // Auditoria Codex, lote C2, grupo W7 (11/12/2026): a janela que desliza, como num app.
      {
        title: "A long conversation, loaded in parts",
        description: "The app keeps at most 30 of 60 messages. Scroll up: hasMoreBefore puts a row on top, onStartReached loads "
          + "ten older ones and loadingBefore shows the spinner while they come — the message you were reading stays put. "
          + "Past 30, the app drops the newest; hasMoreAfter, onEndReached and loadingAfter bring them back at the bottom.",
        code: `const [range, setRange] = useState([41, 60]);
const [loadingBefore, setLoadingBefore] = useState(false);
const [loadingAfter, setLoadingAfter] = useState(false);
const [first, last] = range;

<div role="region" aria-label="Long conversation" tabIndex={0} style={{blockSize: "20rem", overflow: "auto"}}>
  <MessageList
    label="Long conversation"
    messages={messagesBetween(first, last)}
    hasMoreBefore={first > 1}
    loadingBefore={loadingBefore}
    onStartReached={() => loadOlder(setRange, setLoadingBefore)}
    hasMoreAfter={last < 60}
    loadingAfter={loadingAfter}
    onEndReached={() => loadNewer(setRange, setLoadingAfter)}
  />
</div>`,
        render: () => h(ConversaLonga),
      },
    ],
  },
  NotificationCenter: {
    code: `const [items, setItems] = useState([
  {id: "1", title: "Build passed", time: "2m", group: "Today", read: false},
  {id: "2", title: "New member", time: "1h", group: "Today", read: true},
]);

<NotificationCenter
  items={items}
  onMarkAllRead={() => setItems(items.map((item) => ({...item, read: true})))}
/>`,
    render: () => h(AvisosLidos),
    examples: [
      cada({titulo: "Sides", descricao: "Which side of the trigger it opens on. When there is no room on that side, it flips to the opposite one.", valores: ["top", "right", "bottom", "left"],
        codigo: v => `<NotificationCenter label="Notifications, side ${v}" side="${v}" items={items} />
<Text color="muted">${v}</Text>`,
        peca: v => h("div", {style: {display: "grid", justifyItems: "center", gap: "var(--space-2)"}},
          h(A.NotificationCenter, {label: `Notifications, side ${v}`, side: v,
            items: [{id: "1", title: "Build passed", time: "2m", group: "Today"}]}),
          h(A.Text, {color: "muted"}, v))}),
    ],
  },
  Popover: {
    code: `<Popover
  title="Filters"
  arrow
  trigger={<Button variant="outline">Filters</Button>}
>
  <Checkbox label="Only mine" />
  <Checkbox label="Archived" />
</Popover>`,
    render: () => h(A.Popover, {title: "Filters", arrow: true, trigger: h(A.Button, {variant: "outline"}, "Filters")},
      h(A.Checkbox, {label: "Only mine"}), h(A.Checkbox, {label: "Archived"})),
    examples: [
      cada({titulo: "Sides", descricao: "Which side of the trigger it opens on. When there is no room on that side, it flips to the opposite one.", valores: ["top", "right", "bottom", "left"],
        codigo: v => `<Popover title="Side ${v}" side="${v}" arrow trigger={<Button variant="outline">Side ${v}</Button>}>…</Popover>`,
        peca: v => h(A.Popover, {title: `Side ${v}`, side: v, arrow: true, trigger: h(A.Button, {variant: "outline"}, `Side ${v}`)},
          h("p", null, `This popover opens on the ${v}.`))}),
    ],
  },
  // Parte H — a camada operacional (09/08/2026). Os três primeiros da família.
  AgentStatus: {
    install: 'import {AgentStatus} from "@aurea-uds/react";',
    code: `<AgentStatus state="idle" />
<AgentStatus state="running" />
<AgentStatus state="paused" />
<AgentStatus state="error" />
<AgentStatus state="completed" />`,
    render: () => h("div", {className: "cluster"},
      h(A.AgentStatus, {key: "i", state: "idle"}),
      h(A.AgentStatus, {key: "r", state: "running"}),
      h(A.AgentStatus, {key: "p", state: "paused"}),
      h(A.AgentStatus, {key: "e", state: "error"}),
      h(A.AgentStatus, {key: "c", state: "completed"})),

    examples: [
      eixo({titulo: "Every state", descricao: "thinking is the one between running and the answer: the agent is working, and has nothing to show yet.",
        Comp: A.AgentStatus, nome: "AgentStatus", prop: "state", valores: ["idle", "running", "thinking", "paused", "error", "completed"]}),
    ],
  },
  AgentCard: {
    install: 'import {AgentCard} from "@aurea-uds/react";',
    code: `<AgentCard
  name="Curator"
  model="opus-5"
  state="running"
  description="Keeps the archive tidy."
  capabilities={[{name: "search", icon: "magnifying-glass"}, {name: "summarise"}]}
/>`,
    render: () => h(A.AgentCard, {name: "Curator", model: "opus-5", state: "running",
      description: "Keeps the archive tidy.",
      capabilities: [{name: "search", icon: "magnifying-glass"}, {name: "summarise"}]}),

    examples: [
      eixo({titulo: "Every state", descricao: "The state is a word on the card, not only a color: idle, running, thinking, paused, error, completed.",
        Comp: A.AgentCard, nome: "AgentCard", prop: "state", valores: ["idle", "running", "thinking", "paused", "error", "completed"], base: {name: "Curator", model: "opus-5"},
        estilo: {display: "grid", gap: "var(--space-3)", ...wide}}),
    ],
  },
  AgentInspector: {
    install: 'import {AgentInspector} from "@aurea-uds/react";',
    code: `<AgentInspector
  title="Curator"
  sections={[{label: "Configuration", items: [{term: "Model", value: "opus-5"}]}]}
/>`,
    render: () => h(A.AgentInspector, {title: "Curator", sections: [
      {label: "Configuration", items: [{term: "Model", value: "opus-5"}, {term: "Temperature", value: "0.2"}]},
      {label: "Tools", items: [{term: "search", value: "read-only"}]}]}),
  },
  InvocationPanel: {
    install: 'import {InvocationPanel} from "@aurea-uds/react";',
    code: `<InvocationPanel
  title="Summarise the changelog"
  input="Summarise the last 20 entries."
  steps={[{id: "1", label: "read", detail: "20 entries", state: "done"}]}
  output="Three themes: performance, a11y, packaging."
/>`,
    render: () => h(A.InvocationPanel, {title: "Summarise the changelog",
      input: "Summarise the last 20 entries.",
      steps: [{id: "1", label: "read", detail: "20 entries", state: "done"},
              {id: "2", label: "cluster", state: "running", content: h("p", null, "Grouping by theme.")}],
      output: "Three themes: performance, a11y, packaging.", running: true}),
    examples: [
      {
        title: "Steps not started yet",
        description: "state=\"pending\" is a step that has not started: its text is dimmed. A step without a state is " +
          "still done, as always — pass pending for the ones still waiting.",
        code: `<InvocationPanel
  title="Draft the release note"
  running
  steps={[
    {id: "1", label: "read", detail: "20 entries", state: "done"},
    {id: "2", label: "cluster", state: "running"},
    {id: "3", label: "write the summary", state: "pending"},
    {id: "4", label: "check the links", state: "pending"},
  ]}
/>`,
        render: () => h(A.InvocationPanel, {title: "Draft the release note", running: true, steps: [
          {id: "1", label: "read", detail: "20 entries", state: "done"},
          {id: "2", label: "cluster", state: "running"},
          {id: "3", label: "write the summary", state: "pending"},
          {id: "4", label: "check the links", state: "pending"}]}),
      },
    ],
  },
  TaskQueue: {
    install: 'import {TaskQueue} from "@aurea-uds/react";',
    code: `<TaskQueue tasks={[
  {id: "1", title: "Index the archive", state: "running", progress: 0.4},
  {id: "2", title: "Rebuild the sitemap", state: "queued", priority: "high"},
]} />`,
    render: () => h(A.TaskQueue, {tasks: [
      {id: "1", title: "Index the archive", state: "running", progress: 0.4, description: "12 of 30 folders"},
      {id: "2", title: "Rebuild the sitemap", state: "queued", priority: "high"},
      {id: "3", title: "Purge the cache", state: "failed"}]}),
  },
  HumanApproval: {
    install: 'import {HumanApproval} from "@aurea-uds/react";',
    code: `<HumanApproval
  title="Delete 12 archived records"
  risk="high"
  details={[{term: "Table", value: "invoices"}, {term: "Rows", value: "12"}]}
  onApprove={() => {}}
  onDeny={() => {}}
/>`,
    render: () => h(A.HumanApproval, {title: "Delete 12 archived records", risk: "high",
      description: "Removes rows that were archived more than a year ago.",
      details: [{term: "Table", value: "invoices"}, {term: "Rows", value: "12"}],
      reasoning: "They no longer appear in any report.", deadline: "in 2 hours"}),

    examples: [
      eixo({titulo: "Risk", descricao: "How much the action can break. The word goes on the card; the color only repeats it.",
        Comp: A.HumanApproval, nome: "HumanApproval", prop: "risk", valores: ["low", "medium", "high"],
        base: (v) => ({title: `Send the weekly report (${v} risk)`}), estilo: {display: "grid", gap: "var(--space-3)", ...wide}}),
      eixo({titulo: "Decided", descricao: "Once decided, the pair of buttons becomes the result instead of disappearing, so the trace of the choice stays.",
        Comp: A.HumanApproval, nome: "HumanApproval", prop: "decision", valores: ["approved", "denied"],
        base: (v) => ({title: `Send the weekly report (${v})`, risk: "low"}), estilo: {display: "grid", gap: "var(--space-3)", ...wide}}),
    ],
  },
  ToolPermission: {
    install: 'import {ToolPermission} from "@aurea-uds/react";',
    code: `<ToolPermission tools={[
  {id: "1", name: "read", scope: "/docs", permission: "always"},
  {id: "2", name: "write", scope: "/docs", permission: "ask"},
]} />`,
    render: () => h(A.ToolPermission, {tools: [
      {id: "1", name: "read", scope: "/docs", permission: "always"},
      {id: "2", name: "write", scope: "/docs", permission: "ask", description: "creates and edits files"},
      {id: "3", name: "shell", permission: "never"}]}),
  },
  EventStream: {
    install: 'import {EventStream} from "@aurea-uds/react";',
    code: `<EventStream events={[
  {id: "1", title: "Run started", time: "10:02", group: "Today"},
  {id: "2", title: "Tool denied", time: "10:04", tone: "danger"},
]} />`,
    render: () => h(A.EventStream, {events: [
      {id: "1", title: "Run started", time: "10:02", group: "Today", tone: "info"},
      {id: "2", title: "Index rebuilt", time: "10:03", tone: "success", detail: "1 204 documents"},
      {id: "3", title: "Tool denied", time: "10:04", tone: "danger", detail: "shell, out of scope"}]}),
    examples: [
      {
        title: "New events wait behind a button",
        description: "pendingCount new events wait behind a button above the list, so nothing slides under the reader. "
          + "The button opens its own row; pressing it calls onShowPending, and the app puts them on top.",
        code: `<EventStream
  events={events}
  pendingCount={waiting.length}
  onShowPending={() => showWaiting()}
/>`,
        render: () => h(Espera152),
      },
      {
        title: "Unread events",
        description: "An unread event has a dot in the brand color at the end of its row. When several are marked read at once, "
          + "a hairline sweeps down the list and each dot lets go as it passes.",
        code: `<EventStream events={[
  {id: "1", title: "Run started", time: "10:02", unread: true},
  {id: "2", title: "Index rebuilt", time: "10:03", unread: true},
]} />`,
        render: () => h(Lidos152),
      },
      // Auditoria Codex, lote C2, grupo W7 (11/12/2026): acompanhar o que chega, por uma chave.
      {
        title: "Following what arrives",
        description: "With follow, the list scrolls to each new event — only the box it lives in, never the page around it. "
          + "It is off by default on purpose: someone reading the middle of the list is not dragged down. Press the button "
          + "with the switch off, then on.",
        code: `const [following, setFollowing] = useState(false);

<div role="region" aria-label="Event history" tabIndex={0} style={{blockSize: "14rem", overflow: "auto"}}>
  <EventStream label="Deploy events" events={events} follow={following} />
</div>
<Button variant="secondary" onPress={addEvent}>An event arrives</Button>
<Switch label="Follow new events" checked={following} onCheckedChange={setFollowing} />`,
        render: () => h(EventosAoVivo),
      },
    ],
  },
  TraceTimeline: {
    install: 'import {TraceTimeline} from "@aurea-uds/react";',
    code: `<TraceTimeline spans={[
  {id: "1", label: "invoke", start: 0, end: 900},
  {id: "2", label: "retrieve", start: 40, end: 380, depth: 1, kind: "tool"},
]} />`,
    render: () => h(A.TraceTimeline, {spans: [
      {id: "1", label: "invoke", start: 0, end: 900},
      {id: "2", label: "retrieve", start: 40, end: 380, depth: 1, kind: "tool"},
      {id: "3", label: "generate", start: 400, end: 880, depth: 1, kind: "model"},
      {id: "4", label: "guardrail", start: 880, end: 900, depth: 2, error: true}]}),
    examples: [
      {
        title: "A span still running, and connectors",
        description: "active marks the span still running: its leading edge is square and shines, and when it ends the corner rounds off. "
          + "connectors links each nested span to the one it came from; a new one draws in from the top.",
        code: `<TraceTimeline connectors spans={[
  {id: "1", label: "invoke", start: 0, end: 900},
  {id: "2", label: "retrieve", start: 40, end: 380, depth: 1},
  {id: "3", label: "generate", start: 400, end: 700, depth: 1, active: true},
]} />`,
        render: () => h(Rastro152),
      },
    ],
  },
  HealthMatrix: {
    install: 'import {HealthMatrix} from "@aurea-uds/react";',
    code: `<HealthMatrix entries={[
  {id: "1", name: "API", state: "operational"},
  {id: "2", name: "Workers", state: "degraded"},
]} />`,
    // `width:100%` como os outros starters de peça larga, e aqui ele conserta a prévia INTEIRA.
    // Medido em 11/08/2026: sem ele a matriz saía com **192px** num painel de 856 — a caixa
    // centraliza, o grid encolhe ao mínimo do `minmax(12rem,1fr)` e as quatro células empilham em
    // UMA coluna, 362px de altura num vão de 354. A prévia mentia sobre o componente (matriz é
    // matriz porque tem colunas) e ainda rolava. Varrido o catálogo: das três classes que o core
    // declara com `auto-fill` — `.grid`, `.icon-grid`, `.health-matrix` — esta era a única
    // colapsada, então o conserto é aqui e não numa regra.
    render: () => h("div", {style: {width: "100%"}}, h(A.HealthMatrix, {entries: [
      {id: "1", name: "API", state: "operational", detail: "p95 82 ms"},
      {id: "2", name: "Workers", state: "degraded", detail: "2 of 6 lagging"},
      {id: "3", name: "Search", state: "down"},
      {id: "4", name: "Billing", state: "maintenance"}]})),
    examples: [
      {
        title: "Choose a component",
        description: "With selectedId the chosen cell is tinted, and the highlight glides to the next one. onSelect makes each cell a toggle button. "
          + "When the chosen entry has latency, its line shows under the grid and morphs between components.",
        code: `<HealthMatrix
  selectedId={selected}
  onSelect={setSelected}
  entries={[
    {id: "api", name: "API", state: "operational", latency: [120, 140, 130, 180]},
    {id: "db", name: "Database", state: "degraded", latency: [40, 300, 260, 60]},
  ]}
/>`,
        render: () => h(Saude152),
      },
    ],
  },
  InterAgentMessage: {
    install: 'import {InterAgentMessage} from "@aurea-uds/react";',
    code: `<InterAgentMessage messages={[
  {id: "1", from: "Curator", to: "Writer", kind: "handoff",
   body: "Draft ready for review.", time: "10:02"},
  {id: "2", from: "Orchestrator", kind: "broadcast",
   body: "Rate limit reached, pausing.", time: "10:04"},
]} />`,
    render: () => h(A.InterAgentMessage, {messages: [
      {id: "1", from: "Curator", to: "Writer", kind: "handoff", time: "10:02",
       body: "Draft ready for review.",
       reason: "Highest intent match for “long-form”.",
       details: [{term: "Confidence", value: "0.91"}]},
      // Sem o `request` (Writer → Analyst): com a escala de letra da 0.8.8 as quatro mensagens
      // passavam 6px da caixa. Ficam três tipos — passar a vez, aviso geral e erro —, e o
      // `request` desenha igual ao `handoff`, só muda a etiqueta.
      {id: "3", from: "Orchestrator", kind: "broadcast", time: "10:04",
       body: "Rate limit reached, pausing every worker."},
      {id: "4", from: "Analyst", to: "Writer", kind: "error", time: "10:06",
       body: "Query timed out after 30s."}]}),
  },
  AutomationCard: {
    install: 'import {AutomationCard} from "@aurea-uds/react";',
    code: `const [reindex, setReindex] = useState(true);
const [purge, setPurge] = useState(false);

<AutomationCard
  name="Nightly reindex"
  trigger="Every day at 02:00 UTC"
  action="Run the indexer on changed documents"
  enabled={reindex}
  onToggle={setReindex}
  lastRun="yesterday, 02:00"
  lastResult="success"
/>
<AutomationCard
  name="Purge stale drafts"
  trigger="On draft older than 30 days"
  action="Move it to the archive"
  enabled={purge}
  onToggle={setPurge}
  lastRun="6 days ago"
  lastResult="failure"
/>`,
    render: () => h("div", {style: stack},
      h(ComValor, {componente: A.AutomationCard, valor: "enabled", aviso: "onToggle", name: "Nightly reindex", enabled: true,
        // sem `description`: com a escala de letra da 0.8.8 a linha dela empurrava o segundo
        // cartão 18px para fora da caixa, e o código ao lado nunca a mostrou.
        trigger: "Every day at 02:00 UTC", action: "Run the indexer on changed documents",
        lastRun: "yesterday, 02:00", lastResult: "success"}),
      h(ComValor, {componente: A.AutomationCard, valor: "enabled", aviso: "onToggle", name: "Purge stale drafts",
        trigger: "On draft older than 30 days", action: "Move it to the archive",
        lastRun: "6 days ago", lastResult: "failure"})),
  },
  ModelUsage: {
    install: 'import {ModelUsage} from "@aurea-uds/react";',
    code: `<ModelUsage metric="tokens" entries={[
  {id: "1", model: "opus", provider: "anthropic", tokens: 1_840_000},
  {id: "2", model: "haiku", provider: "anthropic", tokens: 620_000},
]} />`,
    render: () => h(A.ModelUsage, {entries: [
      {id: "1", model: "opus", provider: "anthropic", tokens: 1840000},
      {id: "2", model: "haiku", provider: "anthropic", tokens: 620000},
      {id: "3", model: "embed-3", provider: "local", tokens: 95000}]}),

    examples: [
      eixo({titulo: "Metrics", descricao: "Which measure the bars compare: tokens, cost or requests. The rows sort by the one in view.",
        Comp: A.ModelUsage, nome: "ModelUsage", prop: "metric", valores: ["tokens", "cost", "requests"],
        baseCodigo: (v) => `label="Model usage, ${v}" entries={entries}`, base: (v) => ({label: `Model usage, ${v}`, entries: [
          {id: "1", model: "opus", provider: "anthropic", tokens: 1840000, cost: 27.6, requests: 410},
          {id: "2", model: "haiku", provider: "anthropic", tokens: 620000, cost: 0.78, requests: 1290},
          {id: "3", model: "embed-3", provider: "local", tokens: 95000, cost: 0, requests: 3020}]}),
        estilo: {display: "grid", gap: "var(--space-4)", ...wide}}),
    ],
  },
  CostMeter: {
    install: 'import {CostMeter} from "@aurea-uds/react";',
    code: `<CostMeter spent={84.2} limit={100} softLimit={80} period="This month" />`,
    render: () => h(A.CostMeter, {spent: 84.2, limit: 100, softLimit: 80, period: "This month",
      segments: [{id: "i", label: "Input", amount: 31.4},
                 {id: "o", label: "Output", amount: 49.7},
                 {id: "c", label: "Cache read", amount: 3.1}]}),
    examples: [
      {
        title: "The spend line",
        description: "history is the cumulative spend over the period. It becomes the line under the number; with limit, its height is the share of it. "
          + "When a point arrives, only the new stretch draws.",
        code: `<CostMeter label="Spend this month" spent={30} limit={100} history={[4, 11, 19, 30]} period="This month" />`,
        render: () => h(Gasto152),
      },
      {
        title: "Segments as bars",
        description: "segmentsLayout=\"bars\" gives each segment a bar, and the bars fill one after another when the meter appears. "
          + "The largest segment fills its bar; the others are in proportion to it. With reduced motion, they appear full.",
        code: `<CostMeter spent={72.3} limit={100} period="This month" segmentsLayout="bars" segments={[
  {id: "m", label: "Models", amount: 41.2},
  {id: "s", label: "Search", amount: 18.6},
  {id: "st", label: "Storage", amount: 9.4},
  {id: "e", label: "Email", amount: 3.1},
]} />`,
        render: () => h(Partes153),
      },
    ],
  },
  MemoryLedger: {
    install: 'import {MemoryLedger} from "@aurea-uds/react";',
    code: `<MemoryLedger records={[
  {id: "1", content: "Prefers metric units", scope: "semantic",
   operation: "added", time: "10:02", source: "conversation"},
  {id: "2", content: "Old shipping address", scope: "episodic",
   operation: "forgotten", time: "10:41"},
]} />`,
    render: () => h(A.MemoryLedger, {records: [
      {id: "1", content: "Prefers metric units", scope: "semantic", operation: "added", time: "10:02",
       source: "Stated in conversation, turn 12.",
       details: [{term: "Confidence", value: "high"}, {term: "Session", value: "s-4471"}]},
      {id: "2", content: "Deploys on Fridays are blocked", scope: "procedural", operation: "recalled", time: "10:18",
       source: "Team runbook, section 4."},
      {id: "3", content: "Old shipping address", scope: "episodic", operation: "forgotten", time: "10:41"}]}),
    examples: [
      {
        title: "From the field where it was written",
        description: "enterFrom is the element a new memory comes from. The new row glides from there to its place while its slot opens.",
        code: `const field = useRef<HTMLInputElement>(null);

<Field label="New memory"><Input ref={field} /></Field>
<MemoryLedger records={records} enterFrom={field} />`,
        render: () => h(Memoria152),
      },
    ],
  },
  Skeleton: {
    code: `<Skeleton style={{height: "0.875rem", width: "70%"}} />
<Skeleton style={{height: "0.875rem", width: "90%"}} />`,
    render: () => h("div", {style: {...stack, ...wide}},
      h(A.Skeleton, {style: {height: "0.875rem", width: "70%"}}),
      h(A.Skeleton, {style: {height: "0.875rem", width: "90%"}})),
    examples: [
      eixo({titulo: "Animation", descricao: "pulse breathes while loading; none stays still — and with reduced motion, pulse stays still too.",
        Comp: A.Skeleton, nome: "Skeleton", prop: "animation", valores: ["pulse", "none"],
        baseCodigo: 'style={{height: "0.875rem", width: "70%"}}', base: {style: {height: "0.875rem", width: "70%"}},
        estilo: {display: "grid", gap: "var(--space-3)", ...wide}}),
      {
        title: "Size and corner as props",
        description: "width, height and radius size the box without writing style. On the web the size is a CSS length "
          + "(a token, rem or a percentage) and the corner is an Aurea corner — control, the capsule; card. The native package takes numbers. The same prop as the native package.",
        code: `<Skeleton width="var(--space-12)" height="var(--space-12)" radius="control" />
<Skeleton width="60%" height="0.875rem" />
<Skeleton height="var(--space-24)" radius="card" />`,
        render: () => h("div", {style: {display: "grid", gap: "var(--space-3)", ...wide}},
          h(A.Skeleton, {width: "var(--space-12)", height: "var(--space-12)", radius: "control"}),
          h(A.Skeleton, {width: "60%", height: "0.875rem"}),
          h(A.Skeleton, {height: "var(--space-24)", radius: "card"})),
      },
      {
        title: "The real content takes its place",
        description: "loading={false} swaps the box for the children, in the same place. The same prop as the native package.",
        code: `<Skeleton loading={loading} width="60%" height="0.875rem">
  <p>Twelve new messages since yesterday.</p>
</Skeleton>`,
        render: () => h(EsqueletoQueCarrega),
      },
      {
        title: "Loading, with the small corner",
        description: "radius=\"sm\" is the usual corner of a line of text; loading swaps the box for the real content when it arrives. Press Reload.",
        code: `const [loading, setLoading] = useState(false);
const reload = () => { setLoading(true); setTimeout(() => setLoading(false), 1500); };   // your own request

<Skeleton loading={loading} radius="sm" width="60%">
  <Text weight="semibold">Kate Moore</Text>
</Skeleton>
<Skeleton loading={loading} radius="sm" width="90%">
  <Text color="muted">Product designer in Lisbon.</Text>
</Skeleton>
<Button size="sm" onPress={reload} disabled={loading}>Reload</Button>`,
        render: () => h(PerfilCarregando),
      },
    ],
  },
  Stack: {
    code: `<Stack>
  <Card>First</Card>
  <Card>Second</Card>
</Stack>`,
    render: () => h("div", {style: wide}, h(A.Stack, null,
      h(A.Card, null, "First"), h(A.Card, null, "Second"))),
    examples: [
      eixo({titulo: "Gap", descricao: "The space between the items, from the density scale: tight, normal or loose.",
        Comp: A.Stack, nome: "Stack", prop: "gap", valores: ["tight", "normal", "loose"], estilo: {display: "grid", gap: "var(--space-6)", ...wide},
        filho: () => DOIS_CARTOES}),
      eixo({titulo: "Align", descricao: "Where each item sits across the column. stretch, the default, makes every item as wide as the stack.",
        Comp: A.Stack, nome: "Stack", prop: "align", valores: ["start", "center", "end", "stretch"], estilo: {display: "grid", gap: "var(--space-6)", ...wide},
        filho: () => ({codigo: `
  <Button>Save</Button>
  <Button variant="secondary">Cancel</Button>
`, elemento: [h(A.Button, {key: 1}, "Save"), h(A.Button, {key: 2, variant: "secondary"}, "Cancel")]})}),
      {
        title: "Justify",
        description: "Where the column puts the height left over: start keeps the items at the top (the default), center " +
          "and end move them, between spreads them — the title at the top, the button at the bottom. It only shows when the " +
          "stack is taller than its content.",
        code: ["start", "center", "end", "between"].map(v => `<Card variant="inset">
  <Stack justify="${v}" style={{blockSize: "12rem"}}>
    <strong>Invite people</strong>
    <Button>Send</Button>
  </Stack>
</Card>`).join("\n"),
        render: () => h("div", {style: {display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(11rem, 1fr))", gap: "var(--space-4)", ...wide}},
          ...["start", "center", "end", "between"].map(v => h(A.Card, {key: v, variant: "inset"},
            h(A.Stack, {justify: v, style: {blockSize: "12rem"}}, h("strong", null, "Invite people"), h(A.Button, null, "Send"))))),
      },
      cada({titulo: "Gap from the spacing scale", descricao: "Besides tight, normal and loose, gap takes any step of the spacing " +
          "scale that already exists — \"05\" is --space-05 (2), \"1\" is --space-1 (4), up to \"24\" (96). No new measure: the " +
          "name of the step is the name of the token. The same on Cluster and Grid.",
        valores: ["05", "1", "2", "3", "4", "5", "6", "7", "8", "10", "12", "16", "20", "24"],
        estilo: {display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(9rem, 1fr))", gap: "var(--space-6)", ...wide},
        codigo: (v) => `<Stack gap="${v}">\n  <Card>gap ${v}</Card>\n  <Card>Second</Card>\n</Stack>`,
        peca: (v) => h(A.Stack, {gap: v}, h(A.Card, null, `gap ${v}`), h(A.Card, null, "Second"))}),
    ],
  },
  Table: {
    code: `<Table fit caption="Team">
  <thead><tr><th>Name</th><th>Role</th></tr></thead>
  <tbody>
    <tr><td>Messenger</td><td>Owner</td></tr>
    <tr><td>Analyst</td><td>Editor</td></tr>
  </tbody>
</Table>`,
    // A largura do painel (21/10/2026): na caixa de 30rem a tabela de 720 rolava de lado, cortada na coluna "Role", com
    // 814 de painel sobrando — o Victor apontou.
    render: () => h("div", {style: {width: "100%"}}, h(A.Table, {fit: true, caption: "Team"},
      h("thead", null, h("tr", null, h("th", null, "Name"), h("th", null, "Role"))),
      h("tbody", null,
        h("tr", null, h("td", null, "Messenger"), h("td", null, "Owner")),
        h("tr", null, h("td", null, "Analyst"), h("td", null, "Editor"))))),
    examples: [
      {
        title: "Highlighted column (plans)",
        description: "highlightColumn gives one column the highlight; when it changes, the highlight glides to the new one. "
          + "Say which one is chosen in text too — here, a Badge in the header. The checks draw in when the table comes into view, "
          + "and a cell marked data-roll rolls its price when it changes.",
        code: `<Table caption="Plans" fit highlightColumn={plan}>
  <thead><tr><th>Feature</th><th>Basic</th><th>Team</th><th>Business <Badge>Chosen</Badge></th></tr></thead>
  <tbody>
    <tr><th scope="row">Price a month</th><td data-roll>{price.basic}</td><td data-roll>{price.team}</td><td data-roll>{price.business}</td></tr>
    <tr><th scope="row">Single sign-on</th><td>—</td><td>—</td><td><Icon name="check" label="Yes" /></td></tr>
  </tbody>
</Table>`,
        render: () => h(ColunaDoPlano),
      },
      {
        title: "Rows",
        description: "variant=\"rows\" drops the frame: each row is a capsule, 4 apart, gray on hover; the row the app " +
          "marked with data-selected is yellow. It fits the width.",
        code: `<Table variant="rows" caption="Members">
  <thead><tr><th>Name</th><th>Role</th></tr></thead>
  <tbody>
    <tr><td>Messenger</td><td>Owner</td></tr>
    <tr data-selected=""><td>Analyst</td><td>Editor</td></tr>
    <tr><td>Curator</td><td>Viewer</td></tr>
  </tbody>
</Table>`,
        render: () => h("div", {style: {width: "100%"}}, h(A.Table, {variant: "rows", caption: "Members"},
          h("thead", null, h("tr", null, h("th", null, "Name"), h("th", null, "Role"))),
          h("tbody", null,
            h("tr", null, h("td", null, "Messenger"), h("td", null, "Owner")),
            h("tr", {"data-selected": ""}, h("td", null, "Analyst"), h("td", null, "Editor")),
            h("tr", null, h("td", null, "Curator"), h("td", null, "Viewer"))))),
      },
      {
        title: "Striped",
        description: "striped gives every other body row a fill — the 1st, the 3rd — so the eye can follow a row across " +
          "a wide table. It works with both variants; in rows, the striped row takes the 16 corner.",
        code: `<Table variant="rows" striped caption="The three attributes">
  <thead><tr><th>Attribute</th><th>Values</th></tr></thead>
  <tbody>
    <tr><td>data-theme</td><td>light, dark</td></tr>
    <tr><td>data-density</td><td>compact, comfortable, spacious</td></tr>
    <tr><td>data-brand</td><td>ember, sun, honey…</td></tr>
  </tbody>
</Table>`,
        render: () => h("div", {style: {width: "100%"}}, h(A.Table, {variant: "rows", striped: true, caption: "The three attributes"},
          h("thead", null, h("tr", null, h("th", null, "Attribute"), h("th", null, "Values"))),
          h("tbody", null,
            h("tr", null, h("td", null, "data-theme"), h("td", null, "light, dark")),
            h("tr", null, h("td", null, "data-density"), h("td", null, "compact, comfortable, spacious")),
            h("tr", null, h("td", null, "data-brand"), h("td", null, "ember, sun, honey…"))))),
      },
      {
        title: "Dividers",
        description: "dividers draws a light line between the body rows, none after the last — the frame stays and nothing " +
          "moves. Without it, the rows are told apart by the white of the cells alone.",
        code: `<Table fit dividers caption="Team, with dividers">
  <thead><tr><th>Name</th><th>Role</th></tr></thead>
  <tbody>
    <tr><td>Messenger</td><td>Owner</td></tr>
    <tr><td>Analyst</td><td>Editor</td></tr>
    <tr><td>Curator</td><td>Viewer</td></tr>
  </tbody>
</Table>`,
        render: () => h("div", {style: {width: "100%"}}, h(A.Table, {fit: true, dividers: true, caption: "Team, with dividers"},
          h("thead", null, h("tr", null, h("th", null, "Name"), h("th", null, "Role"))),
          h("tbody", null,
            h("tr", null, h("td", null, "Messenger"), h("td", null, "Owner")),
            h("tr", null, h("td", null, "Analyst"), h("td", null, "Editor")),
            h("tr", null, h("td", null, "Curator"), h("td", null, "Viewer"))))),
      },
    ],
  },
  TableOfContents: {
    description: "The “On this page” column of every page in this catalog. Presentational: "
      + "whoever knows the sections passes them in.",
    code: `<TableOfContents label="On this page" current="preview" items={[
  {id: "preview", label: "Preview"},
  {id: "installation", label: "Installation"},
  {id: "reference", label: "Reference"},
]} />`,
    // rótulo próprio: o padrão é "On this page", e a página já tem um índice com esse nome —
    // dois <nav> com o mesmo nome acessível é violação (axe landmark-unique), medido.
    // Numa caixa simples (21/10/2026): o índice se prende ao TOPO (`.toc`: `align-self:start`, `sticky`), que é o certo
    // ao lado do texto e saía grudado no alto da prévia. A caixa é que o painel centraliza.
    render: () => h("div", null, h(ComIndice, {componente: A.TableOfContents, label: "Example sections", current: "preview", items: [
      {id: "preview", label: "Preview"}, {id: "installation", label: "Installation"},
      {id: "reference", label: "Reference"},
    ]})),
    examples: [{
      title: "Reading ring, raised current item",
      description: "progress puts a ring in place of the heading icon, with how much of the page has been read, in ring and "
        + "number; indicator=\"segment\" raises the current item in a capsule, like the Sidebar's.",
      code: `<TableOfContents progress indicator="segment" current="preview" items={items} />`,
      render: () => h("div", null, h(ComIndice, {componente: A.TableOfContents, label: "Sections, with the ring", progress: true, indicator: "segment",
        current: "preview", items: [{id: "preview", label: "Preview"}, {id: "installation", label: "Installation"},
          {id: "reference", label: "Reference"}]})),
    }, {
      title: "The reading line",
      description: "indicator=\"track\" draws a track beside the headings that bends where a heading is nested (sub) and "
        + "fills as the page is read, with its tip marked; each section fills from its heading to the next. It follows the "
        + "scroll on a spring, and stays out of the screen reader.",
      code: `<TableOfContents indicator="track" items={[
  {id: "install", label: "Installation"},
  {id: "web", label: "On the web", sub: true},
  {id: "usage", label: "Usage"},
]} />`,
      render: () => h("div", null, h(ComIndice, {componente: A.TableOfContents, label: "Sections, with the reading line", indicator: "track",
        current: "preview", items: [{id: "preview", label: "Preview"}, {id: "installation", label: "Installation"},
          {id: "reference", label: "Reference", sub: true}]})),
    }],
  },
  AvatarGroup: {
    code: `<AvatarGroup max={3} total={9} label="Reviewers">
  <Avatar fallback="AM" />
  <Avatar fallback="CT" />
  <Avatar fallback="RS" />
  <Avatar fallback="JP" />
</AvatarGroup>`,
    render: () => h(A.AvatarGroup, {max: 3, total: 9, label: "Reviewers"},
      h(A.Avatar, {key: 1, fallback: "AM"}), h(A.Avatar, {key: 2, fallback: "CT"}),
      h(A.Avatar, {key: 3, fallback: "RS"}), h(A.Avatar, {key: 4, fallback: "JP"})),
    examples: [
      eixo({titulo: "Sizes", descricao: "The size reaches every avatar in the group and the counter at the end.",
        Comp: A.AvatarGroup, nome: "AvatarGroup", prop: "size", valores: ["sm", "md", "lg"], base: {max: 3, total: 9, label: "Reviewers"}, coluna: true,
        filho: () => ({codigo: `
  <Avatar fallback="AM" />
  <Avatar fallback="CT" />
  <Avatar fallback="RS" />
`, elemento: ["AM", "CT", "RS"].map(f => h(A.Avatar, {key: f, fallback: f}))})}),
    ],
  },
  Stepper: {
    code: `<Stepper label="Publishing" items={[
  {label: "Setup", state: "done"},
  {label: "Access", state: "done"},
  {label: "Checks", state: "error"},
  {label: "Publish", optional: "Optional"},
]} />`,
    render: () => h("div", {style: wide}, h(A.Stepper, {label: "Publishing", items: [
      {label: "Setup", state: "done"},
      {label: "Access", state: "done"},
      {label: "Checks", state: "error"},
      {label: "Publish", optional: "Optional"},
    ]})),
    examples: [
      {
        title: "The content of each step",
        description: "children is the content of the current step, under the steps — a form in several steps. Going forward, "
          + "the new content comes in from the end of the line; going back, from the start; and the frame springs to the new "
          + "height. A step note (optional) that changes rises in.",
        code: `const steps = ["Account", "Address", "Review"];
const [step, setStep] = useState(0);

<Stepper label="Sign-up" items={steps.map((label, n) => ({label,
  state: n < step ? "done" : n === step ? "active" : "default"}))}>
  {step === 0 ? <p>Your account</p> : step === 1 ? <p>Your address</p> : <p>Review and send</p>}
</Stepper>
<Button variant="outline" size="sm" disabled={step === 0} onPress={() => setStep(step - 1)}>Back</Button>
<Button size="sm" disabled={step === 2} onPress={() => setStep(step + 1)}>Next</Button>`,
        render: () => h(EtapasComQuadro),
      },
      {
        title: "Disabled step",
        description: "disabled on a step dims it and shows the not-allowed cursor; a click does nothing. A step with " +
          "onPress or href becomes a <button aria-disabled> — a disabled link does not exist in HTML — and stays in the Tab " +
          "order, like the disabled tab and the unavailable row of NavList.",
        code: `<Stepper label="Publishing" items={[
  {label: "Configure", state: "done", onPress: () => go(0)},
  {label: "Permissions", state: "active", onPress: () => go(1)},
  {label: "Review", onPress: () => go(2)},
  {label: "Publish", onPress: () => go(3), disabled: true},
]} />`,
        render: () => h("div", {style: wide}, h(A.Stepper, {label: "Publishing", items: [
          {label: "Configure", state: "done", onPress: () => {}},
          {label: "Permissions", state: "active", onPress: () => {}},
          {label: "Review", onPress: () => {}},
          {label: "Publish", onPress: () => {}, disabled: true},
        ]})),
      },
      {
        title: "Path",
        description: "variant=\"path\" is a path you choose on: big numbered dots on one thick rail, the chosen one " +
          "inverted and larger, and two ends that do not click. On a narrow container, four per row and no rail.",
        code: `<Stepper variant="path" label="Before 1.0" leading="0.x" trailing="1.0" items={[
  {label: "Finish the open requests", onPress: () => {}},
  {label: "Review every component", state: "active", onPress: () => {}},
  {label: "Run on iOS devices", onPress: () => {}},
  {label: "An independent audit", onPress: () => {}},
]} />`,
        render: () => h("div", {style: {width: "100%"}}, h(A.Stepper, {variant: "path", label: "Before 1.0", leading: "0.x", trailing: "1.0", items: [
          {label: "Finish the open requests", onPress: () => {}},
          {label: "Review every component", state: "active", onPress: () => {}},
          {label: "Run on iOS devices", onPress: () => {}},
          {label: "An independent audit", onPress: () => {}},
        ]})),
      },
      {
        title: "Bar",
        description: "variant=\"bar\" is progress in parts: each part is the link to its step and turns green when the " +
          "step is done. leading names the bar; trailing counts, and is announced when it changes.",
        code: `<Stepper variant="bar" label="Setup progress" leading="Your setup" trailing="2 of 4 done" items={[
  {label: "Install, done", state: "done", href: "#install"},
  {label: "Import the styles, done", state: "done", href: "#styles"},
  {label: "Add the provider", href: "#provider"},
  {label: "Your first component", href: "#first"},
]} />`,
        render: () => h("div", {style: wide}, h(A.Stepper, {variant: "bar", label: "Setup progress", leading: "Your setup", trailing: "2 of 4 done", items: [
          {label: "Install, done", state: "done", href: "#install"},
          {label: "Import the styles, done", state: "done", href: "#styles"},
          {label: "Add the provider", href: "#provider"},
          {label: "Your first component", href: "#first"},
        ]})),
      },
      {
        title: "Your own done and error marks",
        description: "doneIcon and errorIcon change the drawing of a finished step and of a step with an error — a sprite "
          + "name or the app's own drawing. false shows the number instead. The same prop as the native package.",
        code: `<Stepper label="Release" doneIcon="seal-check" errorIcon="warning" items={[
  {label: "Build", state: "done"},
  {label: "Tests", state: "error"},
  {label: "Publish"},
]} />
<Stepper label="Release" doneIcon={false} errorIcon={false} items={[
  {label: "Build", state: "done"},
  {label: "Tests", state: "error"},
  {label: "Publish"},
]} />`,
        render: () => h("div", {style: {display: "grid", gap: "var(--space-6)", ...wide}},
          h(A.Stepper, {label: "Release, own marks", doneIcon: "seal-check", errorIcon: "warning",
            items: [{label: "Build", state: "done"}, {label: "Tests", state: "error"}, {label: "Publish"}]}),
          h(A.Stepper, {label: "Release, numbers only", doneIcon: false, errorIcon: false,
            items: [{label: "Build", state: "done"}, {label: "Tests", state: "error"}, {label: "Publish"}]})),
      },
    ],
  },
  Menubar: {
    code: `<Menubar label="Main" menus={[
  {label: "File", items: [{label: "New"}, {label: "Open"}, "separator", {label: "Quit"}]},
  {label: "Edit", items: [{label: "Undo"}, {label: "Redo"}]},
  {label: "View", items: [{label: "Zoom in"}, {label: "Zoom out"}]},
]} />`,
    render: () => h(A.Menubar, {
      label: "Main",
      menus: [
        {label: "File", items: [{label: "New"}, {label: "Open"}, "separator", {label: "Quit"}]},
        {label: "Edit", items: [{label: "Undo"}, {label: "Redo"}]},
        {label: "View", items: [{label: "Zoom in"}, {label: "Zoom out"}]},
      ],
    }),
    examples: [
      // Auditoria Codex, lote C2, grupo W8 (11/12/2026): o exemplo que funciona como num app.
      {
        title: "A bar that leaves the page usable",
        description: "modal={false}: with a menu open, the document below still takes clicks and typing — open Edit and click the text. loopFocus={false}: the arrows stop at File and at Insert instead of going round. Each item does what it says.",
        code: `const [text, setText] = useState("Meeting notes");

<Menubar label="Editor" modal={false} loopFocus={false} menus={[
  {label: "File", items: [{label: "New", onPress: () => setText("")},
    {label: "Duplicate", onPress: () => setText(text + "\\n" + text)}]},
  {label: "Edit", items: [{label: "Uppercase", onPress: () => setText(text.toUpperCase())},
    {label: "Lowercase", onPress: () => setText(text.toLowerCase())}]},
  {label: "Insert", items: [{label: "Date", onPress: () => setText(text + "\\n11 Dec 2026")},
    {label: "Signature", onPress: () => setText(text + "\\n— Kate")}]},
]} />
<Textarea aria-label="Document" value={text} onChange={(e) => setText(e.target.value)} rows={4} />`,
        render: () => h(BarraDeMenus),
      },
    ],
  },

  AspectRatio: {
    code: `<AspectRatio ratio={16 / 9}>
  <img src="/cover.jpg" alt="" />
</AspectRatio>`,
    render: () => h("div", {style: {width: "min(360px, 100%)"}},
      h(A.AspectRatio, {ratio: 16 / 9, style: {background: "var(--surface-2)", borderRadius: "var(--radius-card)"}},
        h("div", {style: {display: "grid", placeItems: "center", color: "var(--muted-foreground)"}}, "16 : 9"))),
  },

  ContainerScope: {
    code: `<ContainerScope>
  <Toolbar orientation={{base: "vertical", container: {xs: "horizontal"}}}>
    <ToolbarButton variant="primary">Save</ToolbarButton>
    <ToolbarButton variant="tertiary">Discard</ToolbarButton>
  </Toolbar>
</ContainerScope>`,
    // Dois contêineres lado a lado, MESMA viewport: é o que a primitive existe para permitir, e
    // ver os dois juntos é o que explica a diferença para uma media query.
    render: () => h("div", {style: {width: "100%", display: "flex", flexWrap: "wrap", gap: "var(--space-4)", alignItems: "flex-start", justifyContent: "center"}},
      // 520 e o degrau xs (480): com 480 e o degrau sm (640), as duas caixas saíam iguais, uma embaixo da outra.
      ...[220, 520].map((w) => h(A.ContainerScope, {key: w, style: {inlineSize: w, maxInlineSize: "100%", padding: "var(--space-3)",
        background: "var(--surface-2)", borderRadius: "var(--radius-lg)"}},
        h(A.Toolbar, {label: `Actions, ${w}`, orientation: {base: "vertical", container: {xs: "horizontal"}}},
          // Pelo `ToolbarButton` (a mesma causa do AUR-019, a reauditoria da 0.115.1): soltos, eram duas paradas de Tab.
          h(A.ToolbarButton, {variant: "primary"}, "Save"), h(A.ToolbarButton, {variant: "tertiary"}, "Discard"))))),
  },

  useResponsiveValue: {
    code: `const anchor = useRef<HTMLDivElement>(null);
const orientation = useResponsiveValue<"vertical" | "horizontal">(
  {base: "vertical", container: {xs: "horizontal"}},
  "horizontal",
  anchor,
);

<div ref={anchor} className="container-scope">
  <ToggleGroup label="Align" orientation={orientation}>
    <Toggle value="left">Left</Toggle>
    <Toggle value="center">Center</Toggle>
  </ToggleGroup>
</div>`,
    // O hook resolve; quem mostra o resultado é o componente que o consome. O preview mostra o
    // efeito, que é o que se pode ver — o valor em si é um string.
    render: () => h("div", {style: {width: "100%", display: "flex", flexWrap: "wrap", gap: "var(--space-4)", alignItems: "flex-start", justifyContent: "center"}},
      ...[220, 520].map((w) => h(A.ContainerScope, {key: w, style: {inlineSize: w, maxInlineSize: "100%", padding: "var(--space-3)",
        background: "var(--surface-2)", borderRadius: "var(--radius-lg)"}},
        h(A.ToggleGroup, {label: `Align, ${w}`, orientation: {base: "vertical", container: {xs: "horizontal"}}},
          h(A.Toggle, {value: "e"}, "Left"), h(A.Toggle, {value: "c"}, "Center"))))),
  },

  useValorResponsivo: {
    description: "The old name of useResponsiveValue (renamed in 0.81.0, like the other public hooks). Same hook, "
      + "still works the same; use useResponsiveValue.",
    code: `const anchor = useRef<HTMLDivElement>(null);
const orientation = useValorResponsivo<"vertical" | "horizontal">(
  {base: "vertical", container: {xs: "horizontal"}},
  "horizontal",
  anchor,
);

<div ref={anchor} className="container-scope">
  <ToggleGroup label="Align" orientation={orientation}>
    <Toggle value="left">Left</Toggle>
    <Toggle value="center">Center</Toggle>
  </ToggleGroup>
</div>`,
    // O hook resolve; quem mostra o resultado é o componente que o consome. O preview mostra o
    // efeito, que é o que se pode ver — o valor em si é um string.
    render: () => h("div", {style: {width: "100%", display: "flex", flexWrap: "wrap", gap: "var(--space-4)", alignItems: "flex-start", justifyContent: "center"}},
      ...[220, 520].map((w) => h(A.ContainerScope, {key: w, style: {inlineSize: w, maxInlineSize: "100%", padding: "var(--space-3)",
        background: "var(--surface-2)", borderRadius: "var(--radius-lg)"}},
        h(A.ToggleGroup, {label: `Align, ${w}`, orientation: {base: "vertical", container: {xs: "horizontal"}}},
          h(A.Toggle, {value: "e"}, "Left"), h(A.Toggle, {value: "c"}, "Center"))))),
  },

  // ── Os três hooks que o merge de 28/08/2026 trouxe da outra linhagem ────────────────────────
  useAureaTheme: {
    code: `const {theme, toggleTheme} = useAureaTheme();   // and density, setTheme, setDensity

// Lê direto do <html> e acompanha quem mudar o atributo por fora.
// Use este quando a APLICAÇÃO é dona do data-theme; use useTheme quando
// quem guarda a escolha é o AureaProvider.
<IconButton
  icon={theme === "light" ? "moon" : "sun"}
  label={theme === "light" ? "Switch to dark" : "Switch to light"}
  onPress={toggleTheme}
/>`,
    render: () => h(A.IconButton, {icon: "sun", label: "Switch to dark"}),
  },
  // O código é um arquivo inteiro, com os imports (AUR-001, a auditoria da Codex, 10/12/2026): o gancho nunca tinha saído
  // pela porta do pacote, e o exemplo antigo nem importava.
  usePortalContainer: {
    code: `import {useState, type ReactNode} from "react";
import {createPortal} from "react-dom";
import {AureaProvider, Button, Card, usePortalContainer} from "@aurea-uds/react";

// Your own popup lands in the same node as every Aurea popup.
function MyPopup({children}: {children: ReactNode}) {
  const container = usePortalContainer();
  return createPortal(<Card>{children}</Card>, container ?? document.body);
}

export function App() {
  const [layer, setLayer] = useState<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <AureaProvider portalContainer={layer}>
        <Button variant="tertiary" onPress={() => setOpen(!open)}>{open ? "Close my popup" : "Open my popup"}</Button>
        {open ? <MyPopup>Hello from the layer.</MyPopup> : null}
      </AureaProvider>
      <p>The layer:</p>
      <div ref={setLayer} />
    </>
  );
}`,
    render: () => h(CamadaDoApp),
  },
  // O ESTADO DA LATERAL (o bloco 2, 0.44.0): o gancho dentro de um `Sidebar.Provider`. A prévia mostra o estado e o muda.
  useSidebar: {
    code: `function FocusMode() {
  const sidebar = useSidebar();
  if (!sidebar) return null;
  return (
    <Button onPress={sidebar.toggle}>
      {sidebar.collapsed ? "Show the sidebar" : "Hide the sidebar"}
    </Button>
  );
}

<Sidebar.Provider>
  <FocusMode />
</Sidebar.Provider>`,
    note: "The state lives in Sidebar.Provider (or in an AppShell with sidebarCollapsible). Ctrl+B toggles it too, except while you type in a field.",
    render: () => h(A.Sidebar.Provider, {shortcut: false}, h(UsaLateral)),
  },
  useReorder: {
    code: `import {useState} from "react";
import {IconButton, useReorder} from "@aurea-uds/react";

export function Playlist() {
  const [songs, setSongs] = useState(["Intro", "Verse", "Chorus"]);
  const list = useReorder<HTMLUListElement>({
    count: songs.length,
    order: songs,
    rowSelector: "li",
    handleSelector: "button",
    onReorder: (from, to) => setSongs((s) => {
      const next = [...s];
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    }),
  });
  // Grab with Space, move with the arrows, drop with Space, cancel with Escape:
  // every step is announced in the live region.
  return (
    <>
      <ul ref={list.ref}>
        {songs.map((song, i) => (
          <li key={song}>
            <IconButton icon="dots-six-vertical" label={\`Move \${song}\`} variant="tertiary" aria-pressed={list.grabbed === i}
              onKeyDown={(e) => list.onHandleKeyDown(e, i)} onPointerDown={(e) => list.onHandlePointerDown(e, i)}
              onPointerMove={list.onPointerMove} onPointerUp={list.onPointerUp} onPointerCancel={list.onPointerUp} />
            {song}
          </li>
        ))}
      </ul>
      <div role="status" aria-live="polite" className="sr-only">{list.announcement}</div>
    </>
  );
}`,
    render: () => h(ListaQueReordena),
  },
  useTheme: {
    code: `const {theme, toggleTheme} = useTheme();

<IconButton
  icon={theme === "light" ? "moon" : "sun"}
  label={theme === "light" ? "Switch to dark" : "Switch to light"}
  onPress={toggleTheme}
/>`,
    // O rótulo diz a AÇÃO, não o estado: um botão rotulado "Dark" não diz se liga ou desliga,
    // e um leitor de tela anuncia exatamente o rótulo. É a mesma regra do `passwordShow`.
    note: "Reads and writes data-theme on the document root, so the whole page follows — this button switches the theme of this page.",
    render: () => h(UsaTema),
  },

  useDensity: {
    code: `const {density, setDensity} = useDensity();

<SegmentedControl
  value={density ?? "comfortable"}
  onValueChange={(v) => setDensity(v as AureaDensity)}
  items={[
    {value: "compact", label: "Compact"},
    {value: "comfortable", label: "Comfortable"},
    {value: "spacious", label: "Spacious"},
  ]}
/>`,
    note: "Density is the third axis of the system, next to theme and direction: it changes control height, row height and padding across every component at once.",
    render: () => h(UsaDensidade),
  },

  useToast: {
    code: `const toast = useToast();
// Stands for your own request.
const send = () => new Promise<void>((done) => setTimeout(done, 1500));

<Cluster>
  <Button onPress={() => toast.add({title: "Saved", type: "success"})}>Save</Button>
  <Button variant="secondary" onPress={() => toast.add({title: "Conversation deleted",
    actionProps: {children: "Undo", onClick: () => toast.add({title: "Restored"})}})}>
    Delete
  </Button>
  <Button variant="secondary" onPress={() => toast.promise(send(),
    {loading: "Sending…", success: "Sent", error: "Could not send"})}>
    Send
  </Button>
</Cluster>`,
    note: "Call it from an event, as here, never while the component draws. The toast list is mounted by AureaProvider, and "
      + "its toastPlacement says where the list lives (the default is the bottom middle).",
    render: () => h(UsaAviso),
  },

  useAureaStrings: {
    code: `const s = useAureaStrings();

<p>{s.loading}</p>   // "Loading" — or your own dictionary`,
    note: "Reads the dictionary the provider is using. Nothing renders on its own: the preview prints one entry.",
    render: () => h(MostraFrase),
  },

  useSpriteUrl: {
    code: `const url = useSpriteUrl();

<svg><use href={\`\${url}#i-caret-down\`} /></svg>`,
    note: "Reads where the provider is loading glyphs from. Nothing renders on its own: the preview draws one glyph "
      + "with it. On this site the sprite is inside the page, so the address is empty.",
    render: () => h(MostraGlifo),
  },

  InputGroup: {
    code: `<InputGroup>
  <InputGroupAddon>https://</InputGroupAddon>
  <Input placeholder="acme.dev" />
</InputGroup>`,
    render: () => h("div", {style: {display: "grid", gap: "var(--space-3)", width: "min(360px, 100%)"}},
      h(A.InputGroup, null,
        h(A.InputGroupAddon, null, "https://"),
        h(A.Input, {placeholder: "acme.dev", "aria-label": "Domain"})),
      h(A.InputGroup, null,
        h(A.Input, {placeholder: "you", "aria-label": "Handle"}),
        h(A.InputGroupAddon, {side: "end", layout: "inline"}, "@acme.dev"))),
    // O erro também na página do componente (13/11/2026): a 0.67.0 o pôs só em Patterns, e o Victor procurou aqui.
    examples: [
      {
        title: "With an error",
        description: "Inside a Field with error, the whole group turns red and the field in the middle is named by the label and reads the message. Outside a Field, pass aria-invalid.",
        code: `<Field label="Website" error="Enter a full address">
  <InputGroup>
    <InputGroupAddon>https://</InputGroupAddon>
    <Input defaultValue="example" />
  </InputGroup>
</Field>`,
        render: () => h("div", {style: {width: "min(420px, 100%)"}},
          h(A.Field, {label: "Website", error: "Enter a full address"},
            h(A.InputGroup, null, h(A.InputGroupAddon, null, "https://"), h(A.Input, {defaultValue: "example"})))),
      },
      {
        title: "Size and disabled from the group",
        description: "size and disabled on the group reach the field and the buttons inside, as on native — what a field or a button says itself wins.",
        code: `<InputGroup size="sm">
  <InputGroupAddon>https://</InputGroupAddon>
  <Input placeholder="acme.dev" aria-label="Domain, small" />
</InputGroup>
<InputGroup size="md">
  <InputGroupAddon>https://</InputGroupAddon>
  <Input placeholder="acme.dev" aria-label="Domain, medium" />
</InputGroup>
<InputGroup size="lg">
  <InputGroupAddon>https://</InputGroupAddon>
  <Input placeholder="acme.dev" aria-label="Domain" />
</InputGroup>
<InputGroup disabled>
  <Input defaultValue="you@acme.dev" aria-label="E-mail" />
  <InputGroupAddon side="end" layout="inline"><Button variant="ghost" size="sm" onPress={copy}>Copy</Button></InputGroupAddon>
</InputGroup>`,
        render: () => h("div", {style: {display: "grid", gap: "var(--space-3)", width: "min(360px, 100%)"}},
          h(A.InputGroup, {size: "sm"}, h(A.InputGroupAddon, null, "https://"), h(A.Input, {placeholder: "acme.dev", "aria-label": "Domain, small"})),
          h(A.InputGroup, {size: "md"}, h(A.InputGroupAddon, null, "https://"), h(A.Input, {placeholder: "acme.dev", "aria-label": "Domain, medium"})),
          h(A.InputGroup, {size: "lg"}, h(A.InputGroupAddon, null, "https://"), h(A.Input, {placeholder: "acme.dev", "aria-label": "Domain"})),
          h(A.InputGroup, {disabled: true}, h(A.Input, {defaultValue: "you@acme.dev", "aria-label": "E-mail"}),
            h(A.InputGroupAddon, {side: "end", layout: "inline"}, h(A.Button, {variant: "ghost", size: "sm", onPress: () => {}}, "Copy")))),
      },
    ],
  },

  InputGroupAddon: {
    code: `<InputGroupAddon side="start" layout="inline"><Icon name="magnifying-glass" /></InputGroupAddon>
<InputGroupAddon side="end" layout="inline">.00</InputGroupAddon>`,
    render: () => h("div", {style: {width: "min(360px, 100%)"}},
      h(A.InputGroup, null,
        h(A.InputGroupAddon, null, h(A.Icon, {name: "magnifying-glass"})),
        h(A.Input, {placeholder: "Search", "aria-label": "Search"}),
        h(A.InputGroupAddon, {side: "end", layout: "inline"}, "\u2318K"))),
    examples: [
      {
        title: "On its own line",
        description: 'layout="block" puts the addon on its own line above the control instead of beside it.',
        code: `<InputGroup>
  <InputGroupAddon side="start" layout="block">Search the reports</InputGroupAddon>
  <Input defaultValue="quarterly revenue" aria-label="Search the reports" />
</InputGroup>`,
        render: () => h("div", {style: {width: "min(360px, 100%)"}}, h(A.InputGroup, null,
          h(A.InputGroupAddon, {side: "start", layout: "block"}, "Search the reports"),
          h(A.Input, {defaultValue: "quarterly revenue", "aria-label": "Search the reports"}))),
      },
    ],
  },

  Label: {
    code: `<Label htmlFor="workspace">Workspace</Label>
<Input id="workspace" defaultValue="acme" />`,
    render: () => h("div", {style: {display: "grid", gap: "var(--space-2)", width: "min(320px, 100%)"}},
      h(A.Label, {htmlFor: "starter-label-workspace"}, "Workspace"),
      h(A.Input, {id: "starter-label-workspace", defaultValue: "acme"})),
    examples: [
      {
        title: "Something at the other end",
        description: "trailing puts something at the other end of the label — \"Optional\", a character count. The same prop as the native package.",
        code: `<Label htmlFor="bio" trailing={<span className="muted">Optional</span>}>Bio</Label>
<Input id="bio" />`,
        render: () => h("div", {style: {display: "grid", gap: "var(--space-2)", width: "min(22rem, 100%)"}},
          h(A.Label, {htmlFor: "lote130-bio", trailing: h("span", {className: "muted"}, "Optional")}, "Bio"),
          h(A.Input, {id: "lote130-bio"})),
      },
    ],
  },

  PasswordField: {
    code: `<Field label="Password">
  <PasswordField autoComplete="new-password" />
</Field>`,
    render: () => h("div", {style: {width: "min(320px, 100%)"}},
      h(A.Field, {label: "Password"}, h(A.PasswordField, {defaultValue: "correct-horse"}))),
    examples: [
      eixo({titulo: "Sizes", descricao: "The control sizes; the show/hide button keeps a 44 target on touch at every size.",
        Comp: A.PasswordField, nome: "PasswordField", prop: "size", valores: ["sm", "md", "lg"], base: {"aria-label": "Password"},
        estilo: {display: "grid", gap: "var(--space-3)", width: "min(320px, 100%)"}}),
      {
        title: "Shown from outside",
        description: "visible and onVisibleChange let the app decide: one \"show both passwords\" box opens the password and " +
          "its confirmation together, and the eye of either field still works — it calls onVisibleChange. Without visible, " +
          "defaultVisible seeds it as always.",
        code: `const [visible, setVisible] = useState(false);

<Field label="New password">
  <PasswordField autoComplete="new-password" visible={visible} onVisibleChange={setVisible} />
</Field>
<Field label="Confirm password">
  <PasswordField autoComplete="new-password" visible={visible} onVisibleChange={setVisible} />
</Field>
<Checkbox label="Show both passwords" checked={visible} onChange={(e) => setVisible(e.target.checked)} />`,
        render: () => h(SenhasJuntas),
      },
      {
        title: "A glyph in front, tidy on leaving",
        description: "leading puts a drawing before the field, inside the same box, as on native. formatOnBlur rewrites the text when the focus leaves — here it trims the spaces a paste brings along. When the password shows, a slash draws itself over the eye; hiding erases it, faster.",
        code: `<Field label="Password">
  <PasswordField leading={<Icon name="lock" />} formatOnBlur={(text) => text.trim()} />
</Field>`,
        render: () => h("div", {style: {width: "min(320px, 100%)"}},
          h(A.Field, {label: "Password"}, h(A.PasswordField, {leading: h(A.Icon, {name: "lock"}), formatOnBlur: (t) => t.trim(), defaultValue: "  correct-horse  "}))),
      },
      {
        title: "Shown from the start",
        description: "defaultVisible starts with the password showing, for a new password the person is choosing; the eye still hides it.",
        code: `<Field label="New password" hint="Shown while you type it; the eye hides it.">
  <PasswordField defaultVisible autoComplete="new-password" />
</Field>
<Button type="submit" variant="primary">Save the password</Button>`,
        render: () => h(SenhaNova),
      },
    ],
  },

  Collapsible: {
    code: `<Collapsible trigger="Advanced options" defaultOpen>
  <p>Everything here is optional.</p>
</Collapsible>`,
    render: () => h("div", {style: {maxWidth: "min(420px, 100%)"}},
      h(A.Collapsible, {trigger: "Advanced options", defaultOpen: true},
        h("p", {className: "muted"}, "Everything here is optional."))),
  },


  ToggleGroup: {
    code: `<ToggleGroup label="Text style" multiple defaultValue={["bold"]}>
  <Toggle value="bold">Bold</Toggle>
  <Toggle value="italic">Italic</Toggle>
  <Toggle value="underline">Underline</Toggle>
</ToggleGroup>`,
    render: () => h("div", {style: row},
      h(A.ToggleGroup, {label: "Text style", multiple: true, defaultValue: ["bold"]},
        h(A.Toggle, {value: "bold"}, "Bold"),
        h(A.Toggle, {value: "italic"}, "Italic"),
        h(A.Toggle, {value: "underline"}, "Underline"))),
    examples: [
      eixo({titulo: "Orientation", descricao: "vertical stacks the toggles; the arrow keys follow the direction.",
        Comp: A.ToggleGroup, nome: "ToggleGroup", prop: "orientation", valores: ["horizontal", "vertical"],
        base: {label: "Text style", multiple: true, defaultValue: ["bold"]}, filho: () => TRES_ESTILOS}),
      eixo({titulo: "Sizes", descricao: "The size reaches every toggle in the group.", Comp: A.ToggleGroup, nome: "ToggleGroup",
        prop: "size", valores: ["sm", "md", "lg", "xl"], base: {label: "Text style", multiple: true, defaultValue: ["bold"]}, coluna: true,
        filho: () => TRES_ESTILOS}),
      {
        title: "Filling the panel",
        description: "fullWidth fills the parent's width and shares it equally between the toggles. Choose an alignment.",
        code: `const [align, setAlign] = useState<("start" | "center" | "end")[]>(["start"]);

<ToggleGroup label="Alignment" fullWidth value={align} onValueChange={(v) => setAlign(v as typeof align)}>
  <Toggle value="start">Left</Toggle>
  <Toggle value="center">Center</Toggle>
  <Toggle value="end">Right</Toggle>
</ToggleGroup>
<Text align={align[0]} style={{display: "block"}}>The quarterly report is ready.</Text>`,
        render: () => h(AlinhamentoDoTexto),
      },
    ],
  },

  Spinner: {
    code: `<Spinner size="sm" />
<Spinner label="Loading results" />
<Spinner size="lg" />`,
    render: () => h("div", {style: row},
      h(A.Spinner, {size: "sm"}),
      h(A.Spinner, {label: "Loading results"}),
      h(A.Spinner, {size: "lg"})),
    examples: [
      eixo({titulo: "Sizes", descricao: "Four sizes; the label is what the screen reader says.", Comp: A.Spinner, nome: "Spinner",
        prop: "size", valores: ["sm", "md", "lg", "xl"], base: {label: "Loading"}}),
      // Auditoria Codex, lote C2, grupo W8 (11/12/2026): o exemplo que funciona como num app.
      {
        title: "Decorative, beside words that already say it",
        description: "When a text next to it already says what is being waited for, decorative hides the spinner from screen readers, so the wait is not announced twice. Type a city.",
        code: `const cities = ["Lisbon", "London", "Lima", "Lyon", "Porto"];
const [query, setQuery] = useState("");
const [busy, setBusy] = useState(false);
const found = cities.filter((city) => city.toLowerCase().includes(query.toLowerCase()));
const search = (text: string) => { setQuery(text); setBusy(true); setTimeout(() => setBusy(false), 800); };   // your own request

<Input aria-label="City" placeholder="Search a city…" value={query} onChange={(e) => search(e.target.value)} />
<Cluster gap="tight" aria-live="polite">
  {busy && <Spinner decorative size="sm" />}
  <Text color="muted">{busy ? "Searching…" : \`\${found.length} cities\`}</Text>
</Cluster>`,
        render: () => h(BuscaQueEspera),
      },
    ],
  },
  // O segundo campo é o item L6 do lado do número: moeda sem biblioteca de moeda. O motor formata
  // pelo `Intl` da plataforma e no BLUR, e guarda o número cru num input escondido — então o que o
  // formulário envia é 1234.5, nunca o texto formatado.
  NumberField: {
    description: "Minus, field and plus in one piece. With `format` it also does money, percent "
      + "and units — the platform's Intl formats it, so no currency library is needed for this.",
    code: `<NumberField defaultValue={1} min={0} max={99} label="Quantity" />

<NumberField
  label="Price"
  name="price"
  defaultValue={1234.5}
  format={{style: "currency", currency: "BRL"}}
  locale="pt-BR"
/>`,
    render: () => h("div", {style: stack},
      h(A.NumberField, {defaultValue: 1, min: 0, max: 99, label: "Quantity"}),
      h(A.NumberField, {label: "Price", name: "price", defaultValue: 1234.5,
        format: {style: "currency", currency: "BRL"}, locale: "pt-BR"})),
    examples: [
      eixo({titulo: "Sizes", descricao: "The field's step, as on native. The digits roll when the buttons, the arrow keys, the wheel or the drag change the number — never while typing.",
        Comp: A.NumberField, nome: "NumberField", prop: "size", valores: ["sm", "md", "lg"],
        base: {defaultValue: 8, min: 0, max: 99, label: "Quantity"}, coluna: true}),
      eixo({titulo: "Drag to change", descricao: "scrubbable adds a handle you pull to change the value; scrubDirection says which way. The buttons and the keys keep working.",
        Comp: A.NumberField, nome: "NumberField", prop: "scrubDirection", valores: ["horizontal", "vertical"],
        base: {scrubbable: true, defaultValue: 50, min: 0, max: 100, label: "Opacity"}, coluna: true}),
      // O erro também na página do componente (13/11/2026): a 0.67.0 o pôs só em Patterns.
      {
        title: "With an error",
        description: "Inside a Field with error, the field turns red, is named by the label and reads the message. Outside a Field, pass aria-invalid.",
        code: `<Field label="Seats" error="Pick at least one seat">
  <NumberField defaultValue={0} min={0} />
</Field>`,
        render: () => h(A.Field, {label: "Seats", error: "Pick at least one seat"}, h(A.NumberField, {defaultValue: 0, min: 0})),
      },
      {
        title: "Required, read only and turned off, in an order",
        description: "required keeps the form from going without a quantity; readOnly shows a number the person cannot change — the total follows the quantity, and its − and + stay still; disabled turns a field off until something else allows it. Fill in the quantity, turn the coupon on, and place the order.",
        code: `const [qty, setQty] = useState<number | null>(null);
const [coupon, setCoupon] = useState(false);

<form onSubmit={placeOrder}>
  <Field label="Quantity" required>
    <NumberField name="qty" required min={1} max={20} value={qty} onValueChange={setQty} />
  </Field>
  <Field label="Total" hint="$12 each. It follows the quantity.">
    <NumberField readOnly value={(qty ?? 0) * 12} format={{style: "currency", currency: "USD"}} locale="en-US" />
  </Field>
  <Switch label="I have a coupon" checked={coupon} onCheckedChange={setCoupon} />
  <Field label="Discount (%)">
    <NumberField disabled={!coupon} defaultValue={10} min={0} max={50} />
  </Field>
  <Button type="submit" variant="primary">Place the order</Button>
</form>`,
        render: () => h(Pedido),
      },
    ],
  },
  // 0.33.0: o segundo com `groupSize`, o tracinho do 3 + 3 da referência.
  OTPField: {
    // Quatro dígitos no primeiro: ele é também o exemplo do alto, numa caixa de 291, onde seis círculos de 40 não cabem.
    code: `<OTPField length={4} label="Verification code" />
<OTPField length={6} groupSize={3} label="Verification code, in two groups" />`,
    render: () => h("div", {style: stack}, h(A.OTPField, {length: 4, label: "Verification code"}),
      h(A.OTPField, {length: 6, groupSize: 3, label: "Verification code, in two groups"})),
    examples: [
      {
        title: "Variants",
        description: "primary is the field on the page; secondary is the one inside a card or a dialog, a step darker.",
        code: `<OTPField length={6} variant="primary" label="Code, primary" />
<OTPField length={6} variant="secondary" label="Code, secondary" />`,
        render: () => h("div", {style: stack}, h(A.OTPField, {length: 6, variant: "primary", label: "Code, primary"}),
          h(A.OTPField, {length: 6, variant: "secondary", label: "Code, secondary"})),
      },
      // O erro também na página do componente (13/11/2026): a do nativo tinha, a da web só em Patterns.
      {
        title: "With an error",
        description: "Inside a Field with error, every box turns red, adds the label to its name and reads the message. Outside a Field, pass aria-invalid.",
        code: `<Field label="Verification code" error="That code did not match">
  <OTPField length={6} defaultValue="123" />
</Field>`,
        render: () => h(A.Field, {label: "Verification code", error: "That code did not match"},
          h(A.OTPField, {length: 6, defaultValue: "123"})),
      },
      {
        title: "Required, hidden and turned off while checking",
        description: "required keeps the form from going without the code; mask hides the digits like a password; disabled holds the boxes while the code is checked. Type six digits and verify.",
        code: `const [code, setCode] = useState("");
const [hidden, setHidden] = useState(true);
const [checking, setChecking] = useState(false);
const verify = (event: FormEvent) => {
  event.preventDefault();
  setChecking(true);
  setTimeout(() => setChecking(false), 1500);   // your own request
};

<form onSubmit={verify}>
  <OTPField length={6} label="Verification code" required mask={hidden} disabled={checking}
    value={code} onValueChange={setCode} />
  <Switch label="Hide the code" checked={hidden} onCheckedChange={setHidden} />
  <Button type="submit" variant="primary" loading={checking}>Verify</Button>
</form>`,
        render: () => h(CodigoDeVerificacao),
      },
    ],
  },
  // O disparador é um `Button variant="link"`, não um `<a>` cru: um link sem pele da Aurea
  // reprovou contraste AA no tema claro dentro do painel de demo — pego pelo axe da varredura.
  // É o mesmo achado da Fase 7 visto de novo: link solto não é componente do sistema.
  HoverCard: {
    code: `<HoverCard trigger={<Button variant="link" href="#curator">Curator</Button>}>
  <strong>Curator</strong>
  <p className="muted">Reviews and files what comes in.</p>
</HoverCard>`,
    render: () => h(A.HoverCard, {trigger: h(A.Button, {variant: "link", href: "#curator"}, "Curator")},
      h("strong", null, "Curator"), h("p", {className: "muted"}, "Reviews and files what comes in.")),
    examples: [
      cada({titulo: "Sides", descricao: "Which side of the trigger it opens on. When there is no room on that side, it flips to the opposite one.", valores: ["top", "right", "bottom", "left"],
        codigo: v => `<HoverCard side="${v}" trigger={<Button variant="link" href="#side-${v}">Side ${v}</Button>}>…</HoverCard>`,
        peca: v => h(A.HoverCard, {side: v, trigger: h(A.Button, {variant: "link", href: `#side-${v}`}, `Side ${v}`)},
          h("p", null, `This card opens on the ${v}.`))}),
    ],
  },
  Timeline: {
    code: `<Timeline items={[
  {title: "Created", description: "by Curator", time: "09:00"},
  {title: "Shipped", time: "14:20"},
]} />`,
    render: () => h("div", {style: ate}, h(A.Timeline, {items: [
      {title: "Created", description: "by Curator", time: "09:00"},
      {title: "Shipped", time: "14:20"},
    ]})),
    // O lote 115 (27/11/2026): `icon`, `tone`, `trailing` e `between`, os do nativo — os mesmos exemplos da página dele.
    examples: [
      {
        title: "Icons, value and the time between",
        description: "icon puts a glyph in a round frame in place of the dot; trailing goes to the right of the title; between is written beside the line, up to the next event.",
        code: `<Timeline items={[
  {title: "Report sent", icon: <Icon name="upload-simple" />, time: "Oct 1", trailing: "$1,240", between: "6 days later"},
  {title: "Approved", icon: <Icon name="check-circle" />, tone: "success", time: "Oct 7", trailing: <Badge tone="success">Paid</Badge>},
]} />`,
        render: () => h("div", {style: {width: "min(28rem, 100%)"}}, h(A.Timeline, {items: [
          {title: "Report sent", icon: h(A.Icon, {name: "upload-simple"}), time: "Oct 1", trailing: "$1,240", between: "6 days later"},
          {title: "Approved", icon: h(A.Icon, {name: "check-circle"}), tone: "success", time: "Oct 7", trailing: h(A.Badge, {tone: "success"}, "Paid")},
        ]})),
      },
      {
        title: "Tones",
        description: "The color of the icon's frame, with the Badge's words. Without an icon, tone does nothing.",
        code: `<Timeline items={[
${["neutral", "primary", "info", "success", "warning", "danger"].map((v) => `  {title: "tone ${v}", icon: <Icon name="info" />, tone: "${v}"},`).join("\n")}
]} />`,
        render: () => h("div", {style: {width: "fit-content", maxWidth: "min(28rem, 100%)"}}, h(A.Timeline, {items: ["neutral", "brand", "info", "success", "warning", "danger"]
          .map((v) => ({title: `tone ${v}`, icon: h(A.Icon, {name: "info"}), tone: v}))})),
      },
    ],
  },
  Tooltip: {
    code: `<Tooltip content="Copy to clipboard" side="top">
  <IconButton icon="copy" label="Copy" />
</Tooltip>

// with the arrow; on plain text the trigger becomes focusable by itself
<Tooltip content="Monthly recurring revenue" arrow>
  <span>MRR</span>
</Tooltip>`,
    render: () => h("div", {style: row},
      h(A.Tooltip, {content: "Copy to clipboard", side: "top"}, h(A.IconButton, {icon: "copy", label: "Copy"})),
      h(A.Tooltip, {content: "Monthly recurring revenue", arrow: true}, h("span", null, "MRR"))),
    examples: [
      cada({titulo: "Sides", descricao: "Which side of the trigger it opens on. When there is no room on that side, it flips to the opposite one.", valores: ["top", "right", "bottom", "left"],
        codigo: v => `<Tooltip content="Opens on the ${v}" side="${v}"><Button variant="outline">Side ${v}</Button></Tooltip>`,
        peca: v => h(A.Tooltip, {content: `Opens on the ${v}`, side: v}, h(A.Button, {variant: "outline"}, `Side ${v}`))}),
    ],
  },
  Header: {
    description: "The top bar of an app or a website — header, navbar, top bar. With items it is the "
      + "website header: the links with the current page marked, the actions on the right, and below "
      + "768px a menu button that drops the links under the bar, with no script.",
    code: `<Header
  variant="flush"
  divider
  maxWidth="xl"
  brand={<strong>Acme</strong>}
  items={[
    {id: "home", label: "Home", href: "/"},
    {id: "pricing", label: "Pricing", href: "/pricing"},
    {id: "docs", label: "Docs", href: "/docs"},
  ]}
  current="pricing"
  actions={<Button variant="primary" size="sm">Sign up</Button>}
/>`,
    render: () => h("div", {style: {width: "100%", position: "relative"}}, h(A.Header, {variant: "flush", divider: true,
      maxWidth: "xl", brand: h("strong", null, "Acme"),
      items: [{id: "home", label: "Home", href: "#"}, {id: "pricing", label: "Pricing", href: "#"}, {id: "docs", label: "Docs", href: "#"}],
      current: "pricing", actions: h(A.Button, {variant: "primary", size: "sm"}, "Sign up")})),
    examples: [
      cada({titulo: "Variants", descricao: "floating is a detached card; flush merges into the page and frames the window; pill is a capsule floating over the content.",
        valores: ["floating", "flush", "pill"], estilo: {display: "grid", gap: "var(--space-4)", width: "100%"},
        codigo: (v) => `<Header variant="${v}" brand={<strong>Acme</strong>} actions={<Button size="sm" variant="tertiary">Sign in</Button>} />`,
        peca: (v) => h(A.Header, {variant: v, brand: h("strong", null, "Acme"), actions: h(A.Button, {size: "sm", variant: "tertiary"}, "Sign in")})}),
      cada({titulo: "Content widths", descricao: "How far the bar's content grows, on the Container's scale, so the bar lines up with the page below it. The widths are drawn at a third here, so the seven fit in the box.",
        valores: ["sm", "md", "lg", "xl", "2xl", "docs", "full"],
        estilo: {display: "grid", gap: "var(--space-2)", width: "100%", ...REGUA_A_UM_TERCO},
        codigo: (v) => `<Header variant="flush" maxWidth="${v}" brand={<strong>${v}</strong>} actions={<Button size="sm" variant="tertiary">Sign in</Button>} />`,
        peca: (v) => h(A.Header, {variant: "flush", maxWidth: v, brand: h("strong", null, v), actions: h(A.Button, {size: "sm", variant: "tertiary"}, "Sign in")})}),
      {
        title: "A wide pill that blurs",
        description: "On the pill, maxWidth makes the capsule itself as wide as the Container, and blurred lets what scrolls "
          + "under it show through, blurred. With reduced transparency, or no blur in the browser, the fill is solid.",
        code: `<Header variant="pill" maxWidth="full" blurred brand={<strong>Acme</strong>} />`,
        render: () => h("div", {style: {width: "100%", position: "relative"}}, h(A.Header, {variant: "pill", maxWidth: "full",
          blurred: true, brand: h("strong", null, "Acme")})),
      },
      {
        title: "Links at the start",
        description: "itemsJustify=\"start\" puts the links right after the brand; end, the default, puts them just before the actions.",
        code: `<Header
  variant="flush"
  brand={<strong>Acme</strong>}
  items={[{id: "home", label: "Home", href: "/"}, {id: "docs", label: "Docs", href: "/docs"}]}
  current="home"
  itemsJustify="start"
  navLabel="Links at the start"
  menuId="header-start-menu"
/>`,
        render: () => h("div", {style: {width: "100%", position: "relative"}}, h(A.Header, {variant: "flush",
          brand: h("strong", null, "Acme"), items: [{id: "home", label: "Home", href: "#"}, {id: "docs", label: "Docs", href: "#"}],
          current: "home", itemsJustify: "start", navLabel: "Links at the start", menuId: "header-start-menu"})),
      },
      {
        title: "The side space of the flush bar",
        description: "inset sets the space on the sides of the flush bar: bar, the usual 20; page, the 16 of the page "
          + "content, so the title lines up with the text below; none, for a bar already inside padded content. The same prop as the native package.",
        code: ["bar", "page", "none"].map(v => `<Header variant="flush" inset="${v}" brand={<strong>Acme</strong>} />`).join("\n"),
        render: () => h("div", {style: {display: "grid", gap: "var(--space-4)", ...wide}},
          ...["bar", "page", "none"].map(v => h("div", {key: v, style: {display: "grid", gap: "var(--space-1)", background: "var(--fill-1)", borderRadius: "var(--radius-card)", overflow: "hidden"}},
            h(A.Header, {variant: "flush", inset: v, brand: h("strong", null, `Acme — inset="${v}"`), "aria-label": `Header, inset ${v}`}),
            h("p", {style: {margin: 0, paddingInline: "var(--space-4)", paddingBlockEnd: "var(--space-3)"}}, "The page content starts 16 from the edge.")))),
      },
    ],
  },
  Topbar: {
    description: "The old name of Header (renamed on 07/10/2026). Same component, still works the same; "
      + "use Header. Three skins: floating, flush and pill.",
    code: `<Topbar variant="floating" brand={<strong>Acme</strong>}>
  <Button variant="primary" size="sm">New</Button>
</Topbar>`,
    render: () => h("div", {style: {width: "100%"}}, h(A.Topbar,
      {variant: "floating", brand: h("strong", null, "Acme")},
      h(A.Button, {variant: "primary", size: "sm"}, "New"))),
  },
  TreeView: {
    code: `<TreeView
  label="Files"
  defaultExpandedIds={["src"]}
  onSelect={node => open(node.id)}
  items={[
    {id: "src", label: "src", children: [
      {id: "index", label: "index.tsx"},
      {id: "tokens", label: "tokens.css"},
    ]},
    {id: "readme", label: "README.md"},
  ]}
/>`,
    render: () => h("div", {style: ate}, h(A.TreeView, {label: "Files",
      defaultExpandedIds: ["src"], items: [
        {id: "src", label: "src", children: [{id: "index", label: "index.tsx"},
          {id: "tokens", label: "tokens.css"}]},
        {id: "readme", label: "README.md"},
      ]})),
    examples: [
      {
        title: "Disabled item",
        description: "disabled on a node dims it, shows the not-allowed cursor and leaves it gray under the mouse; it cannot " +
          "be selected, opened or closed. The arrows still reach it (aria-disabled), like the unavailable row of NavList and " +
          "the disabled tab, so keyboard users know it is there.",
        code: `<TreeView
  label="Project files"
  defaultExpandedIds={["src"]}
  items={[
    {id: "src", label: "src", children: [
      {id: "index", label: "index.tsx"},
      {id: "secrets", label: "secrets.env", disabled: true},
    ]},
    {id: "build", label: "build", disabled: true, children: [{id: "out", label: "out.js"}]},
    {id: "readme", label: "README.md"},
  ]}
/>`,
        render: () => h("div", {style: ate}, h(A.TreeView, {label: "Project files", defaultExpandedIds: ["src"], items: [
          {id: "src", label: "src", children: [{id: "index", label: "index.tsx"},
            {id: "secrets", label: "secrets.env", disabled: true}]},
          {id: "build", label: "build", disabled: true, children: [{id: "out", label: "out.js"}]},
          {id: "readme", label: "README.md"},
        ]})),
      },
    ],
  },
};

// ── Os exemplos do lote 152 (os agentes, a conversa e os blocos com vida): cada um com o botão que muda o dado, para o
// movimento se ver na página da peça. ─────────────────────────────────────────────────────────────────────────────────────
const RESPOSTA_152 = "All three reports agree: revenue grew in every region, and the north grew the most.".split(" ");
function Conversa152() {
  const [n, setN] = useState(-1);
  useEffect(() => {
    if (n < 0 || n >= RESPOSTA_152.length) return;
    const t = setTimeout(() => setN((x) => Math.min(RESPOSTA_152.length, x + 3)), n === 0 ? 900 : 120);
    return () => clearTimeout(t);
  }, [n]);
  const msgs = [{id: "1", author: "You", direction: "outgoing", body: "Summarize the report."}];
  if (n >= 0) msgs.push({id: "2", author: "Analyst", direction: "incoming", avatar: {fallback: "AN"},
    body: RESPOSTA_152.slice(0, n).join(" "), streaming: n < RESPOSTA_152.length, thinking: n === 0});
  return h("div", {style: {...stack, ...wide}}, h(A.Button, {variant: "secondary", size: "sm", onPress: () => setN(0)}, "Ask again"),
    h(A.MessageList, {label: "Streaming reply", messages: msgs}));
}
function Reacoes152() {
  const [rs, setRs] = useState([{id: "up", emoji: "👍", label: "Thumbs up", count: 3, selected: true}, {id: "eyes", emoji: "👀", label: "Eyes", count: 1}]);
  const alternar = (_m, r) => setRs((x) => x.map((y) => y.id === r.id ? {...y, selected: !y.selected, count: y.count + (y.selected ? -1 : 1)} : y));
  return h("div", {style: {...stack, ...wide}},
    h(A.Button, {variant: "secondary", size: "sm", onPress: () => setRs((x) => x.some((y) => y.id === "fire") ? x : [...x, {id: "fire", emoji: "🔥", label: "Fire", count: 1}])}, "Add a reaction"),
    h(A.MessageList, {label: "Reactions", onReact: alternar, messages: [{id: "1", author: "Analyst", avatar: {fallback: "AN"}, body: "The sweep is green.", reactions: rs}]}));
}
function Gerar152() {
  const [g, setG] = useState(false);
  return h("div", {style: wide}, h(A.MessageComposer, {placeholder: "Ask something…", onSend: () => setG(true), generating: g, onStop: () => setG(false)}));
}
function Espera152() {
  const [ev, setEv] = useState([{id: "1", title: "Run started", time: "10:02"}, {id: "2", title: "Index rebuilt", time: "10:03", tone: "success"}]);
  const [n, setN] = useState(0);
  return h("div", {style: {...stack, ...wide}}, h(A.Button, {variant: "secondary", size: "sm", onPress: () => setN((x) => x + 1)}, "An event arrives"),
    h(A.EventStream, {label: "Waiting events", events: ev, pendingCount: n, onShowPending: () => {
      setEv((x) => [...Array.from({length: n}, (_, i) => ({id: `w${x.length + i}`, title: `New event ${x.length + i - 1}`, time: "10:05"})), ...x]); setN(0); }}));
}
function Lidos152() {
  const [lidos, setLidos] = useState(false);
  const ev = ["Run started", "Index rebuilt", "Tool approved", "Run finished"].map((t, i) => ({id: String(i), title: t, time: `10:0${i + 2}`, unread: !lidos}));
  return h("div", {style: {...stack, ...wide}}, h(A.Button, {variant: "secondary", size: "sm", onPress: () => setLidos((x) => !x)}, lidos ? "Mark as unread" : "Mark all as read"),
    h(A.EventStream, {label: "Unread events", events: ev}));
}
function Rastro152() {
  const [fim, setFim] = useState(false);
  return h("div", {style: {...stack, width: "100%"}}, h(A.Button, {variant: "secondary", size: "sm", onPress: () => setFim((x) => !x)}, fim ? "Run again" : "Finish the span"),
    h(A.TraceTimeline, {connectors: true, label: "Trace with connectors", spans: [{id: "1", label: "invoke", start: 0, end: 900},
      {id: "2", label: "retrieve", start: 40, end: 380, depth: 1, kind: "tool"},
      {id: "3", label: "generate", start: 400, end: fim ? 880 : 700, depth: 1, kind: "model", active: !fim},
      ...(fim ? [{id: "4", label: "guardrail", start: 880, end: 900, depth: 2}] : [])]}));
}
function Saude152() {
  const [esc, setEsc] = useState("api");
  return h("div", {style: {width: "100%"}}, h(A.HealthMatrix, {label: "Services", selectedId: esc, onSelect: setEsc, entries: [
    {id: "api", name: "API", state: "operational", detail: "p95 82 ms", latency: [120, 140, 130, 180, 160, 150, 140]},
    {id: "db", name: "Database", state: "degraded", detail: "slow queries", latency: [40, 80, 300, 260, 90, 60, 70]},
    {id: "q", name: "Queue", state: "operational", latency: [10, 12, 11, 30, 12, 10, 11]}]}));
}
function Gasto152() {
  const [hs, setHs] = useState([4, 11, 19, 30]);
  return h("div", {style: {...stack, ...wide}}, h(A.Button, {variant: "secondary", size: "sm", onPress: () => setHs((x) => x[x.length - 1] > 90 ? [4, 11, 19, 30] : [...x, x[x.length - 1] + 12])}, "Spend more"),
    h(A.CostMeter, {label: "Spend this month", spent: hs[hs.length - 1], limit: 100, softLimit: 80, period: "This month", history: hs}));
}
function Memoria152() {
  const campo = {current: null};
  const [rs, setRs] = useState([{id: "1", content: "Prefers metric units", scope: "semantic", operation: "added", time: "10:02"}]);
  const ref = (el) => { campo.current = el; };
  const guardar = () => setRs((x) => [{id: String(x.length + 1), content: campo.current?.value || "A new fact", scope: "semantic", operation: "added", time: "10:30"}, ...x]);
  return h("div", {style: {...stack, ...wide}}, h(A.Field, {label: "New memory"}, h(A.Input, {ref, defaultValue: "Works from Lisbon"})),
    h(A.Button, {variant: "secondary", size: "sm", onPress: guardar}, "Remember"), h(A.MemoryLedger, {label: "Memory", records: rs, enterFrom: campo}));
}
function Partes153() {
  const [k, setK] = useState(0);
  return h("div", {style: {display: "grid", width: "100%", maxWidth: "var(--breakpoint-xs)", gap: "var(--space-3)"}},
    h(A.Button, {variant: "secondary", size: "sm", onPress: () => setK((x) => x + 1)}, "Load it again"),
    h(A.CostMeter, {key: k, spent: 72.3, limit: 100, period: "This month", segmentsLayout: "bars", segments: [
      {id: "m", label: "Models", amount: 41.2}, {id: "s", label: "Search", amount: 18.6},
      {id: "st", label: "Storage", amount: 9.4}, {id: "e", label: "Email", amount: 3.1}]}));
}
function Abertura152() {
  const [k, setK] = useState(0);
  return h("div", {style: {display: "grid", width: "100%", gap: "var(--space-3)"}}, h(A.Button, {variant: "secondary", size: "sm", onPress: () => setK((x) => x + 1)}, "Load it again"),
    h(A.Section, {key: k, variant: "hero", reveal: true, spacing: "sm", titleAs: "h2", title: "Reports, ready by nine",
      description: "Every team gets its numbers before the first meeting.", actions: h(A.Button, {variant: "primary"}, "Get started"),
      media: h(A.Card, null, h(A.Card.Header, null, h(A.Card.Title, null, "Monday report"), h(A.Card.Description, null, "Ready at 8:52")),
        h(A.Card.Content, null, h(A.KPI, {label: "Orders", value: "1,284", trend: "+12%", direction: "up", tone: "success", variant: "plain"})))}));
}
