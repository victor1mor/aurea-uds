// O BANCO DA NAVEGAÇÃO COM VIDA (o lote 136, o 1.0-G, a onda 3), com o pacote da Aurea desta branch. Na aprovação, a bancada
// mostrava hoje × proposta lado a lado (fora do git); aprovado (*"Pode, aprovado"*, 02/12/2026), fica a proposta, para a prova
// `tests/visual/lote136-navegacao.spec.ts` medir: as abas, as páginas, as etapas, a trilha, a busca e a lateral.
// `?tema=dark&marca=ember` escolhem o tema e a marca.
import {StrictMode, useState} from "react";
import {createRoot} from "react-dom/client";
import {AureaProvider, Breadcrumb, Button, CommandPalette, Pagination, Sidebar, Stepper, Tabs} from "@aurea-uds/react";
import "@aurea-uds/core/css";

const q = new URLSearchParams(location.search);
const SPRITE = new URL("../../../packages/icons/dist/aurea-icons.svg", location.href).href;
if (q.get("marca")) document.documentElement.dataset.brand = q.get("marca")!;

const Linhas = ({n}: {n: number}) => <div>{Array.from({length: n}, (_, i) => <p key={i}>Line {i + 1} of the panel.</p>)}</div>;

function Abas() {
  const [v, setV] = useState("a");
  return <div data-teste="abas"><Tabs label="Order" value={v} onChange={setV} tabs={[
    {id: "a", label: "Summary", content: <Linhas n={2} />},
    {id: "b", label: "Details", content: <Linhas n={6} />},
  ]} /></div>;
}
function Paginas() {
  const [p, setP] = useState(3);
  return <div data-teste="paginas"><Pagination page={p} total={10} onPageChange={setP} /></div>;
}
const PASSOS = ["Account", "Address", "Payment", "Review"];
function Etapas() {
  const [atual, setAtual] = useState(1);
  return <div data-teste="etapas">
    <Button data-teste="avancar" variant="tertiary" onPress={() => setAtual((a) => Math.min(PASSOS.length, a + 1))}>Next</Button>
    <Stepper label="Checkout" items={PASSOS.map((label, i) => ({label, state: i < atual ? "done" : i === atual ? "active" : "default"}))} />
  </div>;
}
function Trilha() {
  const PASTAS = ["Home", "Projects", "Aurea", "Designs", "Screens"];
  const [n, setN] = useState(3);
  return <div data-teste="trilha">
    <Button data-teste="entrar" variant="tertiary" onPress={() => setN((x) => Math.min(PASTAS.length, x + 1))}>Open a folder</Button>
    <Breadcrumb items={PASTAS.slice(0, n).map((label, i) => ({label, href: i < n - 1 ? "#" : undefined}))} />
  </div>;
}
function Busca() {
  const [aberta, setAberta] = useState(false);
  const nomes = ["Open file", "Open folder", "Save", "Save as", "Export as PDF", "Print", "Switch theme", "Settings", "Keyboard shortcuts", "Help", "Sign out", "New file"];
  return <div>
    <Button data-teste="busca" variant="tertiary" onPress={() => setAberta(true)}>Open search</Button>
    <CommandPalette open={aberta} onClose={() => setAberta(false)} label="Commands" placeholder="Search a command"
      items={nomes.map((label, i) => ({id: `c${i}`, label, run: () => setAberta(false)}))} />
  </div>;
}
function Lateral() {
  const [rec, setRec] = useState(false);
  return <div data-teste="lateral" style={{display: "flex", gap: 16, height: 320}}>
    <Button data-teste="recolher" variant="tertiary" onPress={() => setRec((r) => !r)}>{rec ? "Expand" : "Collapse"}</Button>
    <Sidebar collapsible="icon" collapsed={rec} current="home" label="Main" items={[
      {id: "home", label: "Home", icon: "house", href: "#"},
      {id: "files", label: "Files", icon: "folder", href: "#"},
      {id: "team", label: "Team", icon: "users", href: "#"},
    ]} />
  </div>;
}

createRoot(document.getElementById("root")!).render(<StrictMode>
  <AureaProvider defaultTheme={q.get("tema") === "dark" ? "dark" : "light"} spriteUrl={SPRITE}>
    <main style={{padding: 24, display: "grid", gap: 32, maxWidth: 900}}>
      <Abas /><Paginas /><Etapas /><Trilha /><Busca /><Lateral />
    </main>
  </AureaProvider>
</StrictMode>);
