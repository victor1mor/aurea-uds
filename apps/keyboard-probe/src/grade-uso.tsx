// BANCO DO USO DA GRADE (item 14b da prontidão da 1.0, 29/12/2026): a `DataGrid` de VERDADE nos casos em que um app a
// usa e ela desandava. O caso vem do endereço, em `grade-teclado.html?caso=…`:
//   • `pagina`: um app que escreve `columns={[…]}` e `data={itens.filter(…)}` na própria linha, com `pageSize` e
//     seleção. `id=1` passa o `getRowId`; `pag=app` controla a página; `servidor=1` pagina no servidor; `busca=app` o app
//     controla a busca da grade. Botões: redesenhar, encolher a lista e voltar.
//   • `preso`: o cabeçalho preso à página, um `Select` numa célula, a lista de colunas, e botões que trocam as colunas e
//     ligam a seleção.
//   • `painel`: o detalhe com um campo solto, e um botão no painel que passa à linha seguinte.
//   • `marca`: 26 linhas com seleção. `recusa=1` o app tira a última; `ignora=1` o app não muda nada; `confirma=ms` o app
//     grava na hora e confirma depois sem a última; `trava=1` a última e a primeira não se marcam (`isRowSelectable`);
//     `tudotravado=1` nenhuma se marca; `presa=1` a primeira já vem marcada.
//   • `receita&qual=support_service|file_cloud`: a receita do site, como ela é desenhada.
// Quem mede é o `tests/visual/datagrid-uso.spec.ts`.
import {useMemo, useState, type MouseEvent, type ReactNode} from "react";
import {Button, Select} from "@aurea-uds/react";
import {DataGrid} from "@aurea-uds/react/data-grid";
// @ts-expect-error as receitas do catálogo são `.mjs` sem tipos
import suporte from "../../catalog/content/recipes/support_service.mjs";
// @ts-expect-error idem
import arquivos from "../../catalog/content/recipes/file_cloud.mjs";

const q = new URLSearchParams(location.search);
const NOMES = ["Messenger", "Analyst", "Curator", "Writer", "Reviewer"];
type Linha = {id: string; name: string; runs: number};
const linhas = (n: number): Linha[] => Array.from({length: n}, (_, i) => ({id: `r${i + 1}`, name: `${NOMES[i % 5]} ${i + 1}`, runs: (i * 7) % 50}));

/** Um botão do app que não tira o foco de onde ele está. */
const Botao = ({id, onClick}: {id: string; onClick: () => void}) =>
  <Button variant="secondary" size="sm" data-teste={id} onMouseDown={(e: MouseEvent) => e.preventDefault()} onClick={onClick}>{id}</Button>;
const Botoes = ({children}: {children: ReactNode}) => <div style={{display: "flex", gap: "var(--space-2)", flexWrap: "wrap"}}>{children}</div>;
/** O que o app recebeu, para o teste ler. */
const anota = (chave: string, valor: unknown) => { document.body.dataset[chave] = JSON.stringify(valor); };

function Pagina() {
  const [total, setTotal] = useState(35);
  const [vez, setVez] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [busca, setBusca] = useState("");
  const servidor = q.get("servidor") === "1";
  const todas = useMemo(() => linhas(total), [total]);
  return <>
    <Botoes>
      <Botao id="redesenha" onClick={() => setVez((v) => v + 1)} />
      <Botao id="encolhe" onClick={() => setTotal(12)} />
      <Botao id="vazia" onClick={() => setTotal(0)} />
      <Botao id="cresce" onClick={() => setTotal(35)} />
      <span data-teste="vez">{vez}</span>
    </Botoes>
    {q.get("busca") === "app" && <input aria-label="App search" value={busca} onChange={(e) => setBusca(e.target.value)} />}
    <DataGrid label="Members" selectable filterable pageSize={10}
      getRowId={q.get("id") ? (r: Linha) => r.id : undefined}
      data={servidor ? todas.slice((pagina - 1) * 10, pagina * 10) : todas.filter((r) => r.runs >= 0)}
      {...(q.get("pag") === "app" || servidor ? {page: pagina, onPageChange: (p: number) => { anota("paginas", [...JSON.parse(document.body.dataset.paginas ?? "[]"), p]); setPagina(p); }} : {})}
      {...(q.get("busca") === "app" ? {globalFilter: busca, onGlobalFilterChange: setBusca} : {})}
      manualPagination={servidor || undefined} rowCount={servidor ? total : undefined}
      onSelectionChange={(r: Linha[]) => { anota("marcadas", r.length); setVez((v) => v + 1); }}
      columns={[{accessorKey: "name", header: "Name"}, {accessorKey: "runs", header: "Runs"}]} />
  </>;
}

// muitas opções: a lista precisa rolar por dentro
const NIVEIS = Array.from({length: 60}, (_, i) => ({value: `n${i}`, label: `Level ${i + 1}`}));
function Preso() {
  const [outras, setOutras] = useState(false);
  const [selecao, setSelecao] = useState(false);
  const [escondidas, setEscondidas] = useState<Record<string, boolean>>({runs: false});
  const dados = linhas(40);
  return <>
    <Botoes>
      <Botao id="colunas" onClick={() => setOutras((v) => !v)} />
      <Botao id="selecao" onClick={() => setSelecao((v) => !v)} />
      <Botao id="mostrar" onClick={() => setEscondidas({})} />
    </Botoes>
    <DataGrid label="Members" stickyHeader="page" data={dados} getRowId={(r: Linha) => r.id} selectable={selecao}
      hideableColumns columnVisibility={escondidas} onColumnVisibilityChange={setEscondidas}
      columns={[{accessorKey: outras ? "id" : "name", header: outras ? "Code" : "Name"}, {accessorKey: "runs", header: "Runs"},
        {id: "level", header: "Level", cell: ({row}: {row: {original: Linha}}) => <Select items={NIVEIS} defaultValue="n0" aria-label={`Level of ${row.original.name}`} />}]} />
    <div style={{height: 1200}} />
  </>;
}

function Painel() {
  const [vez, setVez] = useState(0);
  const [aberta, setAberta] = useState<string | null>(null);
  const dados = linhas(12);
  return <>
    <Botoes>
      <Botao id="redesenha" onClick={() => setVez((v) => v + 1)} />
      <span data-teste="vez">{vez}</span>
    </Botoes>
    <DataGrid label="Members" data={dados} getRowId={(r: Linha) => r.id} detailRowId={aberta} onDetailRowIdChange={setAberta}
      columns={[{accessorKey: "name", header: "Name"}, {accessorKey: "runs", header: "Runs"}]}
      renderDetail={(r: Linha) => <div>
        <p>Note for {r.name}</p>
        <input aria-label="Note" />
        <Button size="sm" onClick={() => setAberta(`r${Number(r.id.slice(1)) + 1}`)}>Next row</Button>
      </div>} />
  </>;
}

function Marca() {
  const DADOS = linhas(26);
  const recusa = q.get("recusa") === "1", ignora = q.get("ignora") === "1", trava = q.get("trava") === "1";
  const confirma = Number(q.get("confirma") ?? 0);
  const controlado = recusa || ignora || !!confirma || !!q.get("presa");
  const [escolhidas, setEscolhidas] = useState<Record<string, boolean>>(q.get("presa") ? {r1: true} : {});
  const sem26 = (s: Record<string, boolean>) => { const {r26: _, ...resto} = s; return resto; };
  const pede = (s: Record<string, boolean>) => {
    anota("pedidos", [...JSON.parse(document.body.dataset.pedidos ?? "[]"), Object.keys(s).length]);
    if (ignora) return;
    if (confirma) { setEscolhidas(s); setTimeout(() => setEscolhidas(sem26(s)), confirma); return; }
    setEscolhidas(recusa ? sem26(s) : s);
  };
  const ignoraComeco = ignora && !q.get("presa");
  // o app que ignora começa com 25 das 26
  const inicio = () => Object.fromEntries(DADOS.slice(0, 25).map((r) => [r.id, true]));
  const [fixas] = useState<Record<string, boolean>>(inicio);
  return <>
    <p data-teste="quantas">{Object.keys(ignoraComeco ? fixas : escolhidas).length}</p>
    <DataGrid label="Members" selectable filterable={q.get("filtro") === "1"} data={DADOS} getRowId={(r: Linha) => r.id}
      isRowSelectable={trava ? (r: Linha) => r.id !== "r1" && r.id !== "r26" : q.get("tudotravado") ? () => false : undefined}
      {...(controlado ? {rowSelection: ignoraComeco ? fixas : escolhidas, onRowSelectionChange: pede} : {
        rowSelection: undefined, onRowSelectionChange: (s: Record<string, boolean>) => anota("marcadas", Object.keys(s).length),
      })}
      columns={[{accessorKey: "name", header: "Name"}]} />
  </>;
}

const RECEITAS: Record<string, {render: () => ReactNode}> = {support_service: suporte, file_cloud: arquivos};
export function Uso() {
  const caso = q.get("caso");
  if (caso === "pagina") return <Pagina />;
  if (caso === "preso") return <Preso />;
  if (caso === "painel") return <Painel />;
  if (caso === "marca") return <Marca />;
  return <>{RECEITAS[q.get("qual") ?? "support_service"].render()}</>;
}
