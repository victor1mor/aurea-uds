// O BANCO DO QUE ABRE POR CIMA, COM VIDA (o lote 137, o 1.0-G, a onda 3), com o pacote da Aurea desta branch, para a prova
// `tests/visual/lote137-abre-por-cima.spec.ts` medir: o menu (a entrada, a cascata, o destaque que desliza), o ícone que
// se transforma, a janela, a janelinha, a dica, a barra, o esqueleto, o estado vazio, o sino e o encaixe livre do botão.
// `?tema=dark&marca=ember` escolhem o tema e a marca.
import {StrictMode, useState} from "react";
import {createRoot} from "react-dom/client";
import {
  AureaProvider, Button, Dialog, DropdownMenu, EmptyState, IconButton, NotificationCenter, Popover, Progress, Skeleton,
  Tooltip,
} from "@aurea-uds/react";
import "@aurea-uds/core/css";

const q = new URLSearchParams(location.search);
const SPRITE = new URL("../../../packages/icons/dist/aurea-icons.svg", location.href).href;
if (q.get("marca")) document.documentElement.dataset.brand = q.get("marca")!;

function Menu() {
  return <div data-teste="menu"><DropdownMenu label="Actions" trigger={<Button variant="tertiary">Open menu</Button>} items={[
    {label: "Copy", leadingIcon: "copy"}, {label: "Paste", leadingIcon: "clipboard"}, {label: "Duplicate", leadingIcon: "copy-simple"},
    {label: "Share", leadingIcon: "share"}, {label: "Delete", leadingIcon: "trash", destructive: true},
  ]} /></div>;
}
function Icone() {
  const [copiado, setCopiado] = useState(false);
  return <div data-teste="icone"><IconButton label={copiado ? "Copied" : "Copy"} icon={copiado ? "check" : "copy"}
    onPress={() => setCopiado((c) => !c)} /></div>;
}
function Janela() {
  const [aberta, setAberta] = useState(false);
  const [n, setN] = useState(1);
  return <div data-teste="janela">
    <Button variant="tertiary" onPress={() => setAberta(true)}>Open dialog</Button>
    <Dialog open={aberta} onClose={() => setAberta(false)} title={`Step ${n}`}
      footer={<Button onPress={() => setN((x) => x + 1)}>Next step</Button>}>
      <p>The title changes when you go to the next step.</p>
    </Dialog>
  </div>;
}
function Janelinha() {
  return <div data-teste="janelinha"><Popover title="About" trigger={<Button variant="tertiary">Open popover</Button>}>
    A short explanation.</Popover></div>;
}
function Dica() {
  return <div data-teste="dica"><Tooltip content="Save the file" delay={0}><Button variant="tertiary">Hover for a tip</Button></Tooltip></div>;
}
function Barra() {
  const [v, setV] = useState(20);
  return <div data-teste="barra" style={{display: "grid", gap: 8, maxWidth: 320}}>
    <Progress value={v} label="Upload" showValue />
    <Button data-teste="avancar" variant="tertiary" onPress={() => setV((x) => (x >= 100 ? 20 : x + 40))}>Advance</Button>
  </div>;
}
function Esqueleto() {
  return <div data-teste="esqueleto" style={{display: "grid", gap: 8, maxWidth: 320}}>
    {[0, 1, 2, 3].map((i) => <Skeleton key={i} style={{height: 16}} />)}
  </div>;
}
function Vazio() {
  const [filtro, setFiltro] = useState(false);
  return <div data-teste="vazio" style={{maxWidth: 360}}>
    <Button data-teste="filtrar" variant="tertiary" onPress={() => setFiltro((f) => !f)}>Toggle filter</Button>
    <EmptyState framed title={filtro ? "No results" : "No projects yet"}
      description={filtro ? "Try another filter, or clear the search to see every project you have." : "Create the first one."} />
  </div>;
}
function Sino() {
  return <div data-teste="sino"><NotificationCenter label="Notifications" items={[
    {id: "a", title: "New comment", description: "On the home screen"},
    {id: "b", title: "Build passed", read: true},
  ]} /></div>;
}
function Encaixe() {
  return <div data-teste="encaixe"><Button leading={<span data-teste="logo">◆</span>} trailing={<span data-teste="selo">3</span>}>Inbox</Button></div>;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AureaProvider spriteUrl={SPRITE} defaultTheme={q.get("tema") === "dark" ? "dark" : "light"}>
      <main style={{display: "grid", gap: 32, padding: 32, maxWidth: 720}}>
        <Menu /><Icone /><Janela /><Janelinha /><Dica /><Barra /><Esqueleto /><Vazio /><Sino /><Encaixe />
      </main>
    </AureaProvider>
  </StrictMode>,
);
