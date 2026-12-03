// O BANCO DOS DADOS COM VIDA (o lote 138b, o 1.0-G, a onda 3), com o pacote da Aurea desta branch. Na aprovação, a bancada
// mostrava hoje × proposta lado a lado (fora do git); aprovado, fica a proposta, para a prova
// `tests/visual/lote138b-dados.spec.ts` medir: a tabela e a grade que reordenam, a lista que se pega, a árvore que abre, o
// número com a variação e a linha do tempo que recebe. `?tema=dark&marca=ember` escolhem o tema e a marca. O gráfico não
// entra aqui (o banco não carrega o motor dele): o tempo dele é provado no `tests/unit/lote138b-dados.test.tsx`.
import {StrictMode, useState} from "react";
import {createRoot} from "react-dom/client";
import {AureaProvider, Button, KPI, SortableList, Table, Timeline, TreeView} from "@aurea-uds/react";
import {DataGrid} from "@aurea-uds/react/data-grid";
import "@aurea-uds/core/css";

const q = new URLSearchParams(location.search);
const SPRITE = new URL("../../../packages/icons/dist/aurea-icons.svg", location.href).href;
if (q.get("marca")) document.documentElement.dataset.brand = q.get("marca")!;
const B = ({t, f, id}: {t: string; f: () => void; id: string}) => <Button data-teste={id} variant="tertiary" size="sm" onPress={f}>{t}</Button>;

type Prod = {nome: string; preco: number};
const PRODUTOS: Prod[] = [{nome: "Pen", preco: 12}, {nome: "Notebook", preco: 30}, {nome: "Backpack", preco: 180}, {nome: "Ruler", preco: 8},
  {nome: "Case", preco: 45}];
function Tabela() {
  const [ordem, setOrdem] = useState<"nome" | "preco">("nome");
  const linhas = [...PRODUTOS].sort((a, b) => ordem === "nome" ? a.nome.localeCompare(b.nome) : a.preco - b.preco);
  return <div data-teste="tabela" style={{display: "grid", gap: 8, maxWidth: 420}}>
    <div style={{display: "flex", gap: 8}}><B id="por-nome" t="By name" f={() => setOrdem("nome")} /><B id="por-preco" t="By price" f={() => setOrdem("preco")} /></div>
    <Table caption="Products"><thead><tr><th>Product</th><th>Price</th></tr></thead>
      <tbody>{linhas.map((p) => <tr key={p.nome} data-nome={p.nome}><td>{p.nome}</td><td>{p.preco}</td></tr>)}</tbody></Table>
  </div>;
}
const DISP = ["Gate", "Camera 1", "Camera 2", "Turnstile", "Server"].map((nome, i) => ({nome, dias: (i * 7) % 30 + 1}));
function Grade() {
  return <div data-teste="grade" style={{maxWidth: 420}}>
    <DataGrid label="Devices" data={DISP} columns={[{accessorKey: "nome", header: "Device"}, {accessorKey: "dias", header: "Days up"}] as never} />
  </div>;
}
function Lista() {
  const [itens, setItens] = useState(["Review the text", "Pick the photos", "Send to the client"].map((label, i) => ({id: `i${i}`, label})));
  return <div data-teste="lista" style={{maxWidth: 420}}>
    <SortableList label="Tasks" items={itens}
      onReorder={(de, para) => setItens((x) => { const y = [...x]; const [m] = y.splice(de, 1); y.splice(para, 0, m); return y; })} />
  </div>;
}
const ARVORE = [{id: "docs", label: "Documents", icon: "folder" as const, children: [{id: "r1", label: "March.pdf"}, {id: "r2", label: "April.pdf"},
  {id: "r3", label: "May.pdf"}]}];
function Arvore() {
  return <div data-teste="arvore" style={{maxWidth: 360}}><TreeView label="Files" items={ARVORE} /></div>;
}
const PASSOS = [{v: "48.2k", t: "+8%", d: "up"}, {v: "44.0k", t: "−9%", d: "down"}] as const;
function Numero() {
  const [i, setI] = useState(0);
  const p = PASSOS[i % 2];
  return <div data-teste="kpi" style={{display: "grid", gap: 8, maxWidth: 320}}>
    <B id="proximo" t="Next month" f={() => setI((x) => x + 1)} />
    <KPI label="Revenue" value={p.v} trend={p.t} direction={p.d} />
  </div>;
}
const EVENTOS = ["Order placed", "Payment approved", "Packed", "Out for delivery", "Delivered"];
function Trilha() {
  const [n, setN] = useState(2);
  const itens = EVENTOS.slice(0, n).map((title, i) => ({title, time: `${9 + i}:00`})).reverse();
  return <div data-teste="trilha" style={{display: "grid", gap: 8, maxWidth: 420}}>
    <B id="novidade" t="New event" f={() => setN((x) => Math.min(EVENTOS.length, x + 1))} />
    <Timeline items={itens} />
  </div>;
}

createRoot(document.getElementById("root")!).render(<StrictMode>
  <AureaProvider theme={q.get("tema") === "dark" ? "dark" : "light"} spriteUrl={SPRITE}>
    <main style={{display: "grid", gap: 32, padding: 24, background: "var(--background)", minHeight: "100vh"}}>
      <Tabela /><Grade /><Lista /><Arvore /><Numero /><Trilha />
    </main>
  </AureaProvider>
</StrictMode>);
