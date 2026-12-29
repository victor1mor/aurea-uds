// BANCO DO TECLADO DA GRADE (item 14 da prontidão da 1.0, 27/12/2026): a `DataGrid` de VERDADE nas quatro formas de
// cabeçalho, nas duas direções, e a grade dos nomes (colunas sem título em texto). O caso vem do endereço:
// `?forma=simples|filtros|grupos|ambos|nomes&dir=ltr|rtl&alca=1&carregando=1&vazio=1&semcolunas=1&paginas=1`.
// `dentro=dialog|drawer|shadow|iframe`: a grade dentro de uma janela, num shadow root ou no documento de um `iframe`.
// `app=1`: um app que se redesenha (escreve as colunas na própria linha, marca linhas, abre o detalhe) e liga, por botões
// que não roubam o foco, os filtros, os grupos, a seleção, o detalhe, a ordem e o corte das linhas.
// Os casos da auditoria: `detalhe=1` (painel em qualquer forma), `desiguais=1` e `limites=1` (larguras), `invertida=1`
// (o grupo por último), `preso=1|pagina` (cabeçalho preso), `pontos=1` (colunas sem id simples), `servidor=1`
// (paginação no servidor), `longo=1` (texto que dobra), `excluir=1` (o filtro do app), `fecha=busca|confirma|tarde` (o
// app que decide para onde vai o foco ao fechar), `celula=editor|motor|aninhada|menu` (controles do app dentro da célula)
// e `botao=1` (com `app=1`, um botão do app em cada linha).
// Quem mede é o `tests/visual/datagrid-teclado.spec.ts`.
import {StrictMode, useRef, useState, type ReactNode} from "react";
import {createRoot} from "react-dom/client";
import {Checkbox} from "@base-ui/react/checkbox";
import {AureaProvider, Button, Combobox, ConfirmDialog, ContextMenu, Dialog, Drawer, MultiCombobox, Select, Tooltip} from "@aurea-uds/react";
import {DataGrid} from "@aurea-uds/react/data-grid";
import "@aurea-uds/core/css";
import {Uso} from "./grade-uso";

const q = new URLSearchParams(location.search);
const forma = q.get("forma") ?? "simples";
const dir = q.get("dir") === "rtl" ? "rtl" : "ltr";
document.documentElement.dir = dir;
const SPRITE = new URL("../../../packages/icons/dist/aurea-icons.svg", location.href).href;

type Agente = {name: string; kind: string; runs: number; info: {kind: string}};
const NOMES = ["Messenger", "Analyst", "Curator", "Writer", "Reviewer"];
const DADOS: Agente[] = Array.from({length: 25}, (_, i) => {
  // com `estado=1`, um valor está dentro do outro: é o que separa o filtro de lista do "contém" do motor
  const kind = q.get("estado") ? (i % 2 ? "inactive" : "active") : i % 2 ? "reader" : "writer";
  return {name: `${NOMES[i % 5]} ${i + 1}`, kind, runs: (i * 7) % 50, info: {kind}};
});

const tamanho = (size: number) => (q.get("desiguais") ? {size} : {});
// texto que dobra quando a tabela aperta: é o que muda a altura das linhas ao abrir o painel
const LONGO = {cell: ({getValue}: {getValue: () => unknown}) => <div style={{whiteSpace: "normal"}}>
  {String(getValue())} of the accounts receivable reconciliation team, with a note that only fits on one line when the table is wide</div>};
const NAME = {accessorKey: "name", header: "Name", ...(q.get("longo") ? LONGO : {}), ...tamanho(200), ...(q.get("limites") ? {minSize: 100, maxSize: 180} : {})};
const KIND = {accessorKey: "kind", header: "Kind", ...tamanho(100),
  // o filtro do app: tira o que foi escolhido, o contrário do da grade
  ...(q.get("excluir") ? {filterFn: (row: {getValue: (id: string) => unknown}, id: string, v: string[]) => !v.includes(String(row.getValue(id)))} : {})};
const RUNS = {accessorKey: "runs", header: "Runs"};
const IDENTITY = {header: "Identity", columns: [NAME, KIND]};
const AGRUPADAS = q.get("invertida") ? [RUNS, IDENTITY] : [IDENTITY, RUNS];
const FILTROS = [{column: "name", label: "Name"}, {column: "kind", label: "Kind", facet: true}];
// Os quatro jeitos de dar o nome: texto (que ganha do `meta.label`); função com `meta.label`; função sem ele; e coluna
// sem `header`.
const NOMEADAS = [
  {...NAME, meta: {label: "Not this one"}},
  {accessorKey: "kind", header: () => <b>Kind</b>, meta: {label: "Kind of agent"}},
  {accessorKey: "runs", header: () => <i>Runs</i>},
  {id: "parity", accessorFn: (r: Agente) => r.runs % 2},
];
// Colunas cujo id o motor calcula: o ponto vira "_", e sem `id` nem `accessorKey` vale o título.
const PONTOS = [NAME, {accessorKey: "info.kind", header: "Kind"}, {accessorFn: (r: Agente) => (r.kind.startsWith("in") ? "unseen" : "seen"), header: "Seen"}];
const FILTROS_PONTOS = [{column: "info_kind", label: "Kind", facet: true}, {column: "Seen", label: "Seen", facet: true}];

const ITENS = [{value: "low", label: "Low"}, {value: "high", label: "High"}];
/** Um editor do app na célula, com o cancelamento dele no Esc. O `Combobox` e o `MultiCombobox` sem valor escolhido: com
 * valor, o motor usa o Esc para apagá-lo e o segura (na versão publicada também). */
function Editor({nome, qual}: {nome: string; qual: "select" | "combobox" | "multi"}) {
  return <div onKeyDown={(e) => { if (e.key === "Escape") document.body.dataset.cancelou = String(Number(document.body.dataset.cancelou ?? 0) + 1); }}>
    {qual === "select" ? <Select items={ITENS} defaultValue="low" aria-label={`Level of ${nome}`} />
      : qual === "combobox" ? <Combobox items={ITENS} aria-label={`Priority of ${nome}`} />
        : <MultiCombobox items={ITENS} aria-label={`Tags of ${nome}`} />}
  </div>;
}
const DENTRO = [NAME, {id: "inner", header: "History", cell: () => <DataGrid label="History" data={DADOS.slice(0, 3)}
  columns={[{accessorKey: "kind", header: "Past kind"}, {accessorKey: "runs", header: "Past runs"}]} />}];
// Um controle do app com uma caixa focável em volta dele: o menu de contexto e a dica de um botão desativado.
const aperta = (qual: string) => () => { document.body.dataset.apertou = qual; };
const COM_MENU = (dentro: ReactNode) => <ContextMenu label="Row actions" items={[{label: "Rename", onSelect: aperta("rename")}]}>{dentro}</ContextMenu>;
const MENUS = [NAME,
  {id: "open", header: "Open", cell: () => COM_MENU(<Button size="sm" onClick={aperta("open")}>Open</Button>)},
  {id: "link", header: "Link", cell: () => COM_MENU(<a href="#docs">Docs</a>)},
  {id: "why", header: "Why", cell: () => <>
    <Tooltip content="No permission"><span tabIndex={0}><Button size="sm" disabled>Delete</Button></span></Tooltip>
    <Button size="sm" onClick={aperta("edit")}>Edit</Button></>}];
const CELULAS: Record<string, unknown[]> = {
  editor: [NAME, ...([["priority", "Priority", "combobox"], ["level", "Level", "select"], ["tags", "Tags", "multi"]] as const).map(
    ([id, header, qual]) => ({id, header, cell: ({row}: {row: {original: Agente}}) => <Editor nome={row.original.name} qual={qual} />}))],
  motor: [NAME, {id: "done", header: "Done", cell: () => <Checkbox.Root aria-label="Done" data-teste="motor"><Checkbox.Indicator>x</Checkbox.Indicator></Checkbox.Root>}],
  aninhada: DENTRO,
  menu: MENUS,
};

const grupos = forma === "grupos" || forma === "ambos";
const filtros = forma === "filtros" || forma === "ambos";
const nomes = forma === "nomes";
const semColunas = q.get("semcolunas") === "1";
const servidor = q.get("servidor") === "1";
const celula = q.get("celula");
const colunas = celula ? CELULAS[celula] : q.get("pontos") ? PONTOS : nomes ? NOMEADAS : grupos ? AGRUPADAS : [NAME, KIND, RUNS];
const dados = q.get("carregando") || q.get("vazio") ? [] : servidor || celula === "aninhada" ? DADOS.slice(0, 5) : DADOS;
const preso = q.get("preso");

function Grade() {
  const detalhe = nomes || !!q.get("detalhe");
  // o app que decide o que fazer quando o painel pede para fechar
  const fecha = q.get("fecha");
  const [aberta, setAberta] = useState<string | null>(null);
  const [confirma, setConfirma] = useState(false);
  const busca = useRef<HTMLInputElement>(null);
  const controle = fecha ? {detailRowId: aberta, onDetailRowIdChange: (id: string | null) => {
    if (id !== null) setAberta(id);
    else if (fecha === "busca") { busca.current?.focus(); setAberta(null); }
    else if (fecha === "confirma") setConfirma(true);
    else setTimeout(() => setAberta(null), 200);
  }} : {};
  return <>
    {fecha && <input ref={busca} aria-label="App search" />}
    <DataGrid label="Agents" data={dados} state={q.get("carregando") ? "loading" : undefined}
      columns={colunas as never} stickyHeader={preso === "pagina" ? "page" : preso ? true : undefined}
      filters={q.get("pontos") ? FILTROS_PONTOS : filtros ? FILTROS : undefined} resizableColumns={nomes || q.get("alca") === "1"}
      selectable={nomes} hideableColumns={nomes} renderDetail={detalhe ? (r: Agente) => <p>Detail of {r.name}</p> : undefined}
      columnVisibility={semColunas ? {name: false, kind: false, runs: false} : undefined}
      pageSize={servidor ? 5 : q.get("paginas") ? 10 : undefined} manualPagination={servidor || undefined} rowCount={servidor ? 500 : undefined}
      onColumnSizingChange={(s) => { document.body.dataset.larguras = JSON.stringify(s); }} {...controle} />
    <ConfirmDialog open={confirma} title="Close the panel?" description="Nothing is lost." confirmLabel="Close it"
      onConfirm={() => { setConfirma(false); setAberta(null); }} onCancel={() => setConfirma(false)} />
  </>;
}

// O app que se redesenha: tudo escrito na própria linha, como um app escreve.
function App() {
  const [liga, setLiga] = useState({filtros: false, grupos: false, selecao: true, detalhe: true, invertido: false, semTopo: false});
  const [, setMarcadas] = useState(0);
  const Liga = ({qual}: {qual: keyof typeof liga}) => <Button variant="secondary" size="sm" data-teste={qual}
    onMouseDown={(e: React.MouseEvent) => e.preventDefault()} onClick={() => setLiga((l) => ({...l, [qual]: !l[qual]}))}>{qual}</Button>;
  const linhas = [...DADOS].slice(liga.semTopo ? 2 : 0);
  if (liga.invertido) linhas.reverse();
  return <>
    <div style={{display: "flex", gap: "var(--space-2)", flexWrap: "wrap"}}>
      <Liga qual="filtros" /><Liga qual="grupos" /><Liga qual="selecao" /><Liga qual="detalhe" /><Liga qual="invertido" /><Liga qual="semTopo" />
    </div>
    <DataGrid label="Agents" data={linhas} getRowId={(r: Agente) => r.name} stickyHeader={preso === "pagina" ? "page" : undefined}
      columns={[...(liga.grupos ? [{header: "Identity", columns: [{accessorKey: "name", header: "Name"}, {accessorKey: "kind", header: "Kind"}]}, {accessorKey: "runs", header: "Runs"}]
        : [{accessorKey: "name", header: "Name"}, {accessorKey: "kind", header: "Kind"}, {accessorKey: "runs", header: "Runs"}]),
        ...(q.get("botao") ? [{id: "open", header: "Open", cell: () => <Button size="sm">Open</Button>}] : [])]}
      filters={liga.filtros ? [{column: "name", label: "Name"}] : undefined}
      selectable={liga.selecao} onSelectionChange={(r) => setMarcadas(r.length)}
      renderDetail={liga.detalhe ? (r: Agente) => <p>Detail of {r.name}</p> : undefined} />
  </>;
}

const dentro = q.get("dentro");
function Pagina() {
  const [aberta, setAberta] = useState(true);
  const miolo = q.get("caso") ? <Uso /> : q.get("app") ? <App /> : <Grade />;
  if (dentro === "dialog") return <Dialog open={aberta} title="Agents" size="lg" onClose={() => setAberta(false)}>{miolo}</Dialog>;
  if (dentro === "drawer") return <Drawer open={aberta} title="Agents" onClose={() => setAberta(false)}>{miolo}</Drawer>;
  return <main style={{padding: "var(--space-6)", display: "grid", gap: "var(--space-4)"}}>
    <Button variant="secondary" data-teste="antes">Before</Button>
    {miolo}
    <Button variant="secondary" data-teste="depois">After</Button>
  </main>;
}

const raiz = document.getElementById("root")!;
let onde: HTMLElement = raiz;
if (dentro === "shadow") {
  // o documento da grade é o shadow root; a folha vai junto para dentro dele
  const sombra = raiz.attachShadow({mode: "open"});
  for (const folha of document.querySelectorAll('link[rel="stylesheet"],style')) sombra.append(folha.cloneNode(true));
  onde = sombra.appendChild(document.createElement("div"));
}
if (dentro === "iframe") {
  const quadro = raiz.appendChild(Object.assign(document.createElement("iframe"), {title: "frame", width: "1200", height: "700"}));
  const doc = quadro.contentDocument!;
  for (const folha of document.querySelectorAll('link[rel="stylesheet"],style')) doc.head.append(folha.cloneNode(true));
  onde = doc.body.appendChild(doc.createElement("div"));
}
createRoot(onde).render(<StrictMode>
  <AureaProvider direction={dir} spriteUrl={SPRITE}><Pagina /></AureaProvider>
</StrictMode>);
