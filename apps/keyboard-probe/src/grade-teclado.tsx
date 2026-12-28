// BANCO DO TECLADO DA GRADE (item 14 da prontidão da 1.0, 27/12/2026): a `DataGrid` de VERDADE nas quatro formas de
// cabeçalho, nas duas direções, e a grade dos nomes (colunas sem título em texto). O caso vem do endereço:
// `?forma=simples|filtros|grupos|ambos|nomes&dir=ltr|rtl&alca=1&carregando=1&vazio=1&semcolunas=1&paginas=1&dentro=dialog|drawer&app=1`.
// Com `app=1`, um app que se redesenha: escreve as colunas na própria linha, marca linhas, abre o detalhe e liga, pelos
// botões de fora (que não roubam o foco da grade), os filtros, os grupos, a seleção, a ordem e o corte das linhas.
// Quem mede é o `tests/visual/datagrid-teclado.spec.ts`.
import {StrictMode, useState} from "react";
import {createRoot} from "react-dom/client";
import {AureaProvider, Button, Dialog, Drawer} from "@aurea-uds/react";
import {DataGrid} from "@aurea-uds/react/data-grid";
import "@aurea-uds/core/css";

const q = new URLSearchParams(location.search);
const forma = q.get("forma") ?? "simples";
const dir = q.get("dir") === "rtl" ? "rtl" : "ltr";
document.documentElement.dir = dir;
const SPRITE = new URL("../../../packages/icons/dist/aurea-icons.svg", location.href).href;

type Agente = {name: string; kind: string; runs: number};
const NOMES = ["Messenger", "Analyst", "Curator", "Writer", "Reviewer"];
const DADOS: Agente[] = Array.from({length: 25}, (_, i) => ({name: `${NOMES[i % 5]} ${i + 1}`, 
  // com `estado=1`, um valor está dentro do outro: é o que separa o filtro de lista do "contém" do motor
  kind: q.get("estado") ? (i % 2 ? "inactive" : "active") : i % 2 ? "reader" : "writer", runs: (i * 7) % 50}));

const NAME = {accessorKey: "name", header: "Name"};
const KIND = {accessorKey: "kind", header: "Kind"};
const RUNS = {accessorKey: "runs", header: "Runs"};
const AGRUPADAS = [{header: "Identity", columns: [NAME, KIND]}, RUNS];
const FILTROS = [{column: "name", label: "Name"}, {column: "kind", label: "Kind", facet: true}];
// Os quatro jeitos de dar o nome: texto (que ganha do `meta.label`); função com `meta.label`; função sem ele; e coluna
// sem `header`.
const NOMEADAS = [
  {...NAME, meta: {label: "Not this one"}},
  {accessorKey: "kind", header: () => <b>Kind</b>, meta: {label: "Kind of agent"}},
  {accessorKey: "runs", header: () => <i>Runs</i>},
  {id: "parity", accessorFn: (r: Agente) => r.runs % 2},
];

const grupos = forma === "grupos" || forma === "ambos";
const filtros = forma === "filtros" || forma === "ambos";
const nomes = forma === "nomes";
const semColunas = q.get("semcolunas") === "1";

function Grade() {
  return <DataGrid label="Agents" data={q.get("carregando") || q.get("vazio") ? [] : DADOS} state={q.get("carregando") ? "loading" : undefined}
    columns={(nomes ? NOMEADAS : grupos ? AGRUPADAS : [NAME, KIND, RUNS]) as never}
    filters={filtros ? FILTROS : undefined} resizableColumns={nomes || q.get("alca") === "1"}
    selectable={nomes} hideableColumns={nomes} renderDetail={nomes ? (r: Agente) => <p>{r.name}</p> : undefined}
    columnVisibility={semColunas ? {name: false, kind: false, runs: false} : undefined}
    pageSize={q.get("paginas") ? 10 : undefined}
    onColumnSizingChange={(s) => { document.body.dataset.larguras = JSON.stringify(s); }} />;
}

// O app que se redesenha: tudo escrito na própria linha, como um app escreve.
function App() {
  const [liga, setLiga] = useState({filtros: false, grupos: false, selecao: true, invertido: false, semTopo: false});
  const [, setMarcadas] = useState(0);
  const Liga = ({qual}: {qual: keyof typeof liga}) => <Button variant="secondary" size="sm" data-teste={qual}
    onMouseDown={(e: React.MouseEvent) => e.preventDefault()} onClick={() => setLiga((l) => ({...l, [qual]: !l[qual]}))}>{qual}</Button>;
  const linhas = [...DADOS].slice(liga.semTopo ? 2 : 0);
  if (liga.invertido) linhas.reverse();
  return <>
    <div style={{display: "flex", gap: "var(--space-2)"}}>
      <Liga qual="filtros" /><Liga qual="grupos" /><Liga qual="selecao" /><Liga qual="invertido" /><Liga qual="semTopo" />
    </div>
    <DataGrid label="Agents" data={linhas} getRowId={(r: Agente) => r.name}
      columns={liga.grupos ? [{header: "Identity", columns: [{accessorKey: "name", header: "Name"}, {accessorKey: "kind", header: "Kind"}]}, {accessorKey: "runs", header: "Runs"}]
        : [{accessorKey: "name", header: "Name"}, {accessorKey: "kind", header: "Kind"}, {accessorKey: "runs", header: "Runs"}]}
      filters={liga.filtros ? [{column: "name", label: "Name"}] : undefined}
      selectable={liga.selecao} onSelectionChange={(r) => setMarcadas(r.length)}
      renderDetail={(r: Agente) => <p>Detail of {r.name}</p>} />
  </>;
}

const dentro = q.get("dentro");
function Pagina() {
  const [aberta, setAberta] = useState(true);
  const miolo = q.get("app") ? <App /> : <Grade />;
  if (dentro === "dialog") return <Dialog open={aberta} title="Agents" size="lg" onClose={() => setAberta(false)}>{miolo}</Dialog>;
  if (dentro === "drawer") return <Drawer open={aberta} title="Agents" onClose={() => setAberta(false)}>{miolo}</Drawer>;
  return <main style={{padding: "var(--space-6)", display: "grid", gap: "var(--space-4)"}}>
    <Button variant="secondary" data-teste="antes">Before</Button>
    {miolo}
    <Button variant="secondary" data-teste="depois">After</Button>
  </main>;
}

createRoot(document.getElementById("root")!).render(<StrictMode>
  <AureaProvider direction={dir} spriteUrl={SPRITE}><Pagina /></AureaProvider>
</StrictMode>);
