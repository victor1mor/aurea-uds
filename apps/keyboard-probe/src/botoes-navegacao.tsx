// O BANCO DOS BOTÕES E DA NAVEGAÇÃO COM VIDA (o lote 149, o 1.0-G, a leva dos efeitos do kit), com o pacote da Aurea desta
// branch. Na aprovação, a bancada mostrava hoje × proposta lado a lado (fora do git); aqui fica a proposta, para a prova
// `tests/visual/lote149-botoes-navegacao.spec.ts` medir. `?tema=dark&marca=ember` escolhem o tema e a marca;
// `?peca=topo` e `?peca=indice` abrem as duas peças que pedem a página inteira (a rolagem).
import {StrictMode, useState} from "react";
import {createRoot} from "react-dom/client";
import {AppShell, AureaProvider, Breadcrumb, Button, CommandPalette, DropdownMenu, Icon, Pagination, Sidebar, Stepper, TableOfContents,
  ThemeToggle, Toggle} from "@aurea-uds/react";
import "@aurea-uds/core/css";

const q = new URLSearchParams(location.search);
const SPRITE = new URL("../../../packages/icons/dist/aurea-icons.svg", location.href).href;
if (q.get("marca")) document.documentElement.dataset.brand = q.get("marca")!;

function Botoes() {
  const [salvo, setSalvo] = useState(false), [ocupado, setOcupado] = useState(false), [circulo, setCirculo] = useState(false);
  return <div data-teste="botoes" style={{display: "flex", gap: 12, flexWrap: "wrap"}}>
    <Button data-teste="salvar" tone={salvo ? "success" : undefined} leadingIcon={salvo ? "check" : undefined} trailingIcon={salvo ? undefined : "arrow-right"}
      onPress={() => setSalvo((v) => !v)}>{salvo ? "Saved" : "Save"}</Button>
    <Button data-teste="texto-ocupado" loading={ocupado} loadingText="Saving…" onPress={() => setOcupado((v) => !v)}>Save</Button>
    <Button data-teste="circulo" loading={circulo} loadingText={false} trailingIcon="arrow-right" onPress={() => setCirculo((v) => !v)}>Send the order</Button>
    <Button data-teste="desligar-circulo" appearance="outline" onPress={() => setCirculo(false)}>Stop</Button>
  </div>;
}
function Icones() {
  const [sino, setSino] = useState(false), [coracao, setCoracao] = useState(false);
  return <div data-teste="icones" style={{display: "flex", gap: 12}}>
    <Toggle label="Alerts" pressed={sino} onPressedChange={setSino}><Icon name="bell" weight={sino ? "fill" : "regular"} /></Toggle>
    <Toggle label="Favorite" pressed={coracao} onPressedChange={setCoracao}><Icon name="heart" weight={coracao ? "fill" : "regular"} /></Toggle>
  </div>;
}
const MENU = [{label: "Profile"}, {label: "Sign out", destructive: true}];
function Menu() {
  return <div data-teste="menu"><DropdownMenu label="Account" mobileSheet trigger={<Button appearance="outline">Account</Button>} items={MENU} /></div>;
}
function Trilha() {
  const [meio, setMeio] = useState(false);
  return <div data-teste="trilha">
    <Button data-teste="pôr-no-meio" variant="tertiary" onPress={() => setMeio((v) => !v)}>Toggle the middle crumb</Button>
    <Breadcrumb items={[{label: "Home", href: "#"}, ...(meio ? [{label: "Design team", href: "#d"}] : []), {label: "Projects", href: "#p"}, {label: "Report"}]} />
  </div>;
}
const COMANDOS = ["Open project", "Open report", "Archive", "Find people", "Share", "Copy link", "Duplicate", "Export PDF", "Print", "Move to…"]
  .map((l, i) => ({id: String(i), label: l, run: () => {}}));
function Busca() {
  const [aberta, setAberta] = useState(false);
  return <div data-teste="busca"><Button data-teste="abrir-busca" onPress={() => setAberta(true)}>Search</Button>
    <CommandPalette open={aberta} onClose={() => setAberta(false)} items={COMANDOS} /></div>;
}
function Lateral() {
  const [n, setN] = useState(4);
  const [favs, setFavs] = useState(["Launch", "Research", "Brand"]);
  const [secao] = useState("s1");
  return <div data-teste="lateral" style={{display: "flex", gap: 24, alignItems: "flex-start"}}>
    <div style={{height: 420, display: "flex"}}><Sidebar label="Navigation" current="inbox" items={[
      {id: "inbox", label: "Inbox", icon: "house", href: "#", badge: n},
      {id: "favs", label: "Favorites", collapsible: true, items: favs.map((f) => ({id: f, label: f, href: "#"}))},
    ]} /></div>
    <div style={{display: "grid", gap: 8}}>
      <Button data-teste="chegaram" variant="tertiary" onPress={() => setN((x) => x + 7)}>Seven arrived</Button>
      <Button data-teste="reordenar" variant="tertiary" onPress={() => setFavs((f) => [f[f.length - 1], ...f.slice(0, -1)])}>Move the last up</Button>
    </div>
    <div data-teste="painel" style={{height: 240, display: "flex"}}><Sidebar label="Sections" panel="docked" current={secao === "s1" ? "d1" : "e1"} items={[
      {id: "s1", label: "Documents", icon: "house", items: [{id: "d1", label: "Contracts", href: "#"}]},
      {id: "s2", label: "Team", icon: "user", items: [{id: "e1", label: "People", href: "#"}]},
    ]} /></div>
  </div>;
}
function Paginas() {
  const [p, setP] = useState(6);
  return <div data-teste="paginas"><Pagination page={p} total={20} onPageChange={setP} /></div>;
}
function Etapas() {
  const [i, setI] = useState(0);
  return <div data-teste="etapas">
    <Button data-teste="avancar" variant="tertiary" onPress={() => setI((x) => Math.min(2, x + 1))}>Next</Button>
    <Stepper label="Form" items={["Account", "Address", "Review"].map((label, n) => ({label, optional: n === i ? `Step ${n + 1} now` : undefined,
      state: n < i ? "done" : n === i ? "active" : "default"}))}>
      {i === 0 ? <p>Name and e-mail.</p> : <div><p>Street.</p><p>Number.</p><p>City.</p><p>State.</p></div>}
    </Stepper>
  </div>;
}
function Pecas() {
  return <div style={{display: "grid", gap: 32, padding: 24}}>
    <Botoes /><Icones /><div data-teste="tema" style={{display: "flex", gap: 12}}><ThemeToggle transition="none" /><ThemeToggle mode="light-dark-system" /></div>
    <Menu /><Trilha /><Busca /><Lateral /><Paginas /><Etapas />
  </div>;
}
function Topo() {
  return <AppShell themeToggle={false} brand={<strong>Aurea</strong>} topbarVariant="flush" topbarBlurred topbarScrollEffect={(q.get("efeito") ?? "solid") as "solid" | "compact"}
    topbarTabs={[{id: "a", label: "Docs", href: "#"}, {id: "b", label: "Components", href: "#"}]} topbarCurrentTab="a">
    <div>{Array.from({length: 40}, (_, i) => <p key={i}>Paragraph {i + 1}.</p>)}</div>
  </AppShell>;
}
const SECOES = [{id: "intro", label: "Intro"}, {id: "inst", label: "Install"}, {id: "web", label: "On the web", sub: true}, {id: "uso", label: "Usage"}];
function Indice() {
  return <div style={{display: "grid", gridTemplateColumns: "1fr 240px", gap: 32, padding: 24}}>
    <article>{SECOES.map((s) => <section key={s.id}><h2 id={s.id}>{s.label}</h2>
      {Array.from({length: 10}, (_, i) => <p key={i}>Text of {s.label}, part {i + 1}.</p>)}</section>)}</article>
    <TableOfContents data-teste="indice" items={SECOES} indicator="track" style={{alignSelf: "start"}} />
  </div>;
}
const peca = q.get("peca");
createRoot(document.getElementById("root")!).render(<StrictMode>
  <AureaProvider defaultTheme={(q.get("tema") ?? "light") as "light" | "dark"} spriteUrl={SPRITE}>
    {peca === "topo" ? <Topo /> : peca === "indice" ? <Indice /> : <Pecas />}
  </AureaProvider>
</StrictMode>);
