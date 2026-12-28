// BANCO DO TECLADO DA GRADE (item 14 da prontidão da 1.0, 27/12/2026): a `DataGrid` de VERDADE nas quatro formas de
// cabeçalho, nas duas direções, e a grade dos nomes (colunas sem título em texto). O caso vem do endereço:
// `?forma=simples|filtros|grupos|ambos|nomes&dir=ltr|rtl&alca=1&carregando=1`. Quem mede é o `tests/visual/datagrid-teclado.spec.ts`.
import {StrictMode} from "react";
import {createRoot} from "react-dom/client";
import {AureaProvider, Button} from "@aurea-uds/react";
import {DataGrid} from "@aurea-uds/react/data-grid";
import "@aurea-uds/core/css";

const q = new URLSearchParams(location.search);
const forma = q.get("forma") ?? "simples";
const dir = q.get("dir") === "rtl" ? "rtl" : "ltr";
document.documentElement.dir = dir;
const SPRITE = new URL("../../../packages/icons/dist/aurea-icons.svg", location.href).href;

type Agente = {name: string; kind: string; runs: number};
const NOMES = ["Messenger", "Analyst", "Curator", "Writer", "Reviewer"];
const DADOS: Agente[] = Array.from({length: 25}, (_, i) => ({name: `${NOMES[i % 5]} ${i + 1}`, kind: i % 2 ? "reader" : "writer", runs: (i * 7) % 50}));

const NAME = {accessorKey: "name", header: "Name"};
const KIND = {accessorKey: "kind", header: "Kind"};
const RUNS = {accessorKey: "runs", header: "Runs"};
const AGRUPADAS = [{header: "Identity", columns: [NAME, KIND]}, RUNS];
const FILTROS = [{column: "name", label: "Name"}, {column: "kind", label: "Kind", facet: true}];
// Os quatro jeitos de dar o nome: texto; função com `meta.label`; função sem ele; e coluna sem `header`.
const NOMEADAS = [
  NAME,
  {accessorKey: "kind", header: () => <b>Kind</b>, meta: {label: "Kind of agent"}},
  {accessorKey: "runs", header: () => <i>Runs</i>},
  {id: "parity", accessorFn: (r: Agente) => r.runs % 2},
];

const grupos = forma === "grupos" || forma === "ambos";
const filtros = forma === "filtros" || forma === "ambos";
const nomes = forma === "nomes";

createRoot(document.getElementById("root")!).render(<StrictMode>
  <AureaProvider direction={dir} spriteUrl={SPRITE}>
    <main style={{padding: "var(--space-6)", display: "grid", gap: "var(--space-4)"}}>
      <Button variant="secondary" data-teste="antes">Before</Button>
      <DataGrid label="Agents" data={q.get("carregando") ? [] : DADOS} state={q.get("carregando") ? "loading" : undefined}columns={(nomes ? NOMEADAS : grupos ? AGRUPADAS : [NAME, KIND, RUNS]) as never}
        filters={filtros ? FILTROS : undefined} resizableColumns={nomes || q.get("alca") === "1"}
        selectable={nomes} hideableColumns={nomes} renderDetail={nomes ? (r: Agente) => <p>{r.name}</p> : undefined} />
      <Button variant="secondary" data-teste="depois">After</Button>
    </main>
  </AureaProvider>
</StrictMode>);
