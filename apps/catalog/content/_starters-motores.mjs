// OS EXEMPLOS DE PARTIDA COM MOTOR PESADO (21/10/2026) — os gráficos (Recharts), o editor de código (CodeMirror), a
// grade (TanStack Table), o mapa de rede (React Flow) e o QR. Saíram do `_starters.mjs` quando o site ganhou a parte
// viva em toda caixa: num arquivo só, a parte viva pesaria 1,16 MB comprimida em TODA página (medido); sem eles, 436 KB.
// O gerador junta os dois arquivos — para ele é uma lista só — e a página de um componente DAQUI carrega o
// `assets/live-motores.js`, que traz os motores; as outras carregam o `assets/live.js`, leve. Componente novo com motor
// opcional entra AQUI, e não no `_starters.mjs`.
import {createElement as h, useState} from "react";
import {CodeEditor} from "../../../packages/react/dist/code-editor.js";
import {Stack, Switch} from "../../../packages/react/dist/index.js";

// Auditoria Codex, lote C, grupo W3 (11/12/2026): o editor que trava e destrava sem perder o texto (`readOnly`).
function EditorQueTrava() {
  const [locked, setLocked] = useState(true);
  return h(Stack, {gap: "normal", style: wide},
    h(CodeEditor, {defaultValue: "const total = items.reduce((n, i) => n + i.price, 0);", readOnly: locked}),
    h(Switch, {label: "Read only", checked: locked, onCheckedChange: setLocked}));
}
import {DataGrid} from "../../../packages/react/dist/data-grid.js";
import {QRCode} from "../../../packages/react/dist/qrcode.js";
import {DependencyGraph} from "../../../packages/react/dist/graph.js";
import {Chart, ChartTooltip, ChartLegend} from "../../../packages/react/dist/chart.js";
import {AreaChart, Area, BarChart, Bar, CartesianGrid, XAxis, Sankey} from "recharts";
import {row, wide} from "./_starters.mjs";
// O CodeBlock com cores (14/12/2026, a reauditoria, AUR-008): o `highlightCode` traz as gramáticas e o CodeMirror (os
// pares opcionais do `@aurea-uds/react/code-highlight`), ~350 KB que iam no `live.js` de TODA página de componente. Os
// exemplos do CodeBlock moram aqui desde então, e a página dele carrega o `live-motores.js`, como a do CodeEditor.
import {highlightCode} from "../../../packages/react/dist/code-highlight.js";
import * as A from "../../../packages/react/dist/index.js";
import {ComValor} from "./_estado.mjs";
import {cada, eixo} from "./_eixos.mjs";
// Auditoria Codex, lote C2 (11/12/2026): os exemplos que funcionam como num app — o mapa, a grade, o gráfico e o QR.
import {MapaDeLeitura, MapaDeArrumar, MapaComPainelFechado, MapaGrande, GradeNoServidor, GradeDeColunas,
  FluxoComPontos, QRDeCorrecao} from "./_motores-vivos.mjs";

// O mapa dos exemplos de arranjo (bloco 1, o catálogo fiel — 23/10/2026): o mesmo do principal, com um galho a mais,
// para a árvore e o círculo terem o que abrir.
const NOS = [
  {id: "ingest", label: "Ingest", kind: "source"}, {id: "embed", label: "Embed", kind: "model"},
  {id: "index", label: "Index", kind: "store"}, {id: "answer", label: "Answer", kind: "agent"},
  {id: "audit", label: "Audit", kind: "agent"}];
const LINHAS = [{from: "ingest", to: "embed"}, {from: "embed", to: "index"}, {from: "embed", to: "answer"},
  {from: "index", to: "audit"}];

// Série de exemplo das três páginas de Chart. Uma só, para que as três mostrem o mesmo dado
// visto de três jeitos — é o que faz a página da legenda e a do tooltip serem comparáveis.
const SERIE = [{month: "Jan", runs: 128, errors: 9}, {month: "Feb", runs: 194, errors: 14},
  {month: "Mar", runs: 173, errors: 6}, {month: "Apr", runs: 241, errors: 11},
  {month: "May", runs: 287, errors: 8}, {month: "Jun", runs: 264, errors: 17}];

export default {
  // ── Chart (Lote 3) ────────────────────────────────────────────────────────────────────────
  // `prerender: true` porque o Recharts 3 monta o desenho por EFEITO: renderToStaticMarkup
  // devolve a <div> embrulho e nenhum <svg> (medido em 01/08/2026, 127 bytes). O gerador monta
  // estas três num DOM de verdade e grava o HTML — ver o bloco PRERENDER do build-catalog.
  // O código continua sendo o componente, sem nada de prerender: é assim que o consumidor usa.
  Chart: {
    install: 'import {Chart} from "@aurea-uds/react/chart";',
    code: `const data = [
  {month: "Jan", runs: 128}, {month: "Feb", runs: 194},
  {month: "Mar", runs: 173}, {month: "Apr", runs: 241},
  {month: "May", runs: 287}, {month: "Jun", runs: 264},
];

<Chart label="Runs per month">
  <AreaChart data={data}>
    <CartesianGrid vertical={false} />
    <XAxis dataKey="month" tickLine={false} axisLine={false} />
    <Area dataKey="runs" name="Runs" stroke="var(--chart-2)" fill="var(--chart-2)" fillOpacity={0.15} />
  </AreaChart>
</Chart>`,
    prerender: true,
    render: () => h(Chart, {label: "Runs per month"},
      h(AreaChart, {data: SERIE},
        h(CartesianGrid, {vertical: false}),
        h(XAxis, {dataKey: "month", tickLine: false, axisLine: false}),
        h(Area, {dataKey: "runs", name: "Runs", stroke: "var(--chart-2)",
          fill: "var(--chart-2)", fillOpacity: 0.15}))),
    examples: [
      {
        title: "A flow with particles",
        description: "A Sankey wears the Aurea ramp and grows in from the middle; when the data change, the ribbons change "
          + "shape. particles adds dots that run along each ribbon at one speed — they stop off screen and do not exist with "
          + "reduced motion.",
        // Auditoria Codex, lote C2, grupo W8 (11/12/2026): a semana troca os dados e a chave tira os pontos (`particles`).
        code: `const [week, setWeek] = useState("This week");
const [moving, setMoving] = useState(true);

<SegmentedControl label="Week" value={week} onValueChange={setWeek} items={weeks} />
<Chart label={\`Where visits go, \${week}\`} particles={moving}>
  <Sankey data={{nodes, links: linksOf(week)}} nodePadding={24} />
</Chart>
<Switch label="Moving dots" checked={moving} onCheckedChange={setMoving} />`,
        render: () => h(FluxoComPontos),
      },
    ],
  },
  ChartLegend: {
    install: 'import {Chart, ChartLegend} from "@aurea-uds/react/chart";',
    code: `const data = [
  {month: "Jan", runs: 128, errors: 9}, {month: "Feb", runs: 194, errors: 14},
  {month: "Mar", runs: 173, errors: 6}, {month: "Apr", runs: 241, errors: 11},
  {month: "May", runs: 287, errors: 8}, {month: "Jun", runs: 264, errors: 17},
];

<Chart label="Runs and errors">
  <BarChart data={data}>
    <XAxis dataKey="month" tickLine={false} axisLine={false} />
    <Bar dataKey="runs" name="Runs" fill="var(--chart-2)" />
    <Bar dataKey="errors" name="Errors" fill="var(--chart-4)" />
    <ChartLegend />
  </BarChart>
</Chart>`,
    prerender: true,
    render: () => h(Chart, {label: "Runs and errors"},
      h(BarChart, {data: SERIE},
        h(XAxis, {dataKey: "month", tickLine: false, axisLine: false}),
        h(Bar, {dataKey: "runs", name: "Runs", fill: "var(--chart-2)"}),
        h(Bar, {dataKey: "errors", name: "Errors", fill: "var(--chart-4)"}),
        h(ChartLegend, {}))),
  },
  ChartTooltip: {
    install: 'import {Chart, ChartTooltip} from "@aurea-uds/react/chart";',
    // `defaultIndex` fixa o ponto ativo. Numa página estática não há ponteiro, e sem ele o
    // tooltip nunca apareceria no preview; num app real ele é opcional.
    description: "The tooltip follows the pointer. Here it starts pinned to one point, so it shows before you move; "
      + "point at the chart and it follows.",
    code: `const data = [
  {month: "Jan", runs: 128}, {month: "Feb", runs: 194},
  {month: "Mar", runs: 173}, {month: "Apr", runs: 241},
  {month: "May", runs: 287}, {month: "Jun", runs: 264},
];

<Chart label="Runs per month">
  <AreaChart data={data}>
    <XAxis dataKey="month" tickLine={false} axisLine={false} />
    <Area dataKey="runs" name="Runs" stroke="var(--chart-2)" fill="var(--chart-2)" fillOpacity={0.15} />
    <ChartTooltip defaultIndex={3} />
  </AreaChart>
</Chart>`,
    prerender: true,
    render: () => h(Chart, {label: "Runs per month"},
      h(AreaChart, {data: SERIE},
        h(XAxis, {dataKey: "month", tickLine: false, axisLine: false}),
        h(Area, {dataKey: "runs", name: "Runs", stroke: "var(--chart-2)",
          fill: "var(--chart-2)", fillOpacity: 0.15}),
        h(ChartTooltip, {defaultIndex: 3}))),
  },
  CodeEditor: {
    install: 'import {CodeEditor} from "@aurea-uds/react/code-editor";',
    description: "CodeMirror 6 with the Aurea theme. The editor mounts on the client: without JavaScript, the page "
      + "shows only its host element.",
    code: `import {javascript} from "@codemirror/lang-javascript";

<CodeEditor
  defaultValue={'const total = items.reduce((n, i) => n + i.price, 0);'}
  extensions={[javascript()]}
  onValueChange={(text) => console.log(text)}
/>`,
    render: () => h("div", {style: wide}, h(CodeEditor,
      {defaultValue: "const total = items.reduce((n, i) => n + i.price, 0);"})),
    examples: [
      {
        title: "Read only, switched live",
        description: "readOnly stops typing and keeps everything else: the text, the selection, the history and the copy. "
          + "Turning it off and on does not rebuild the editor. Try to type, then turn Read only off.",
        code: `import {javascript} from "@codemirror/lang-javascript";

const [locked, setLocked] = useState(true);

<CodeEditor defaultValue={source} extensions={[javascript()]} readOnly={locked} />
<Switch label="Read only" checked={locked} onCheckedChange={setLocked} />`,
        render: () => h(EditorQueTrava),
      },
    ],
  },
  DataGrid: {
    install: 'import {DataGrid} from "@aurea-uds/react/data-grid";',
    code: `<DataGrid
  label="Members"
  filterable
  fit
  data={[{name: "Messenger", role: "Owner"}, {name: "Analyst", role: "Editor"}]}
  columns={[
    {accessorKey: "name", header: "Name"},
    {accessorKey: "role", header: "Role"},
  ]}
/>`,
    render: () => h("div", {style: wide}, h(DataGrid, {
      label: "Members", filterable: true, fit: true,
      data: [{name: "Messenger", role: "Owner"}, {name: "Analyst", role: "Editor"},
        {name: "Curator", role: "Viewer"}],
      columns: [{accessorKey: "name", header: "Name"}, {accessorKey: "role", header: "Role"}],
    })),
    examples: [
      eixo({titulo: "Every state", descricao: "loading and error replace the rows; the other states keep the rows you already had and put the notice above them.",
        Comp: DataGrid, nome: "DataGrid", prop: "state",
        valores: ["loading", "error", "stale", "partial", "degraded", "offline", "waiting_user", "waiting_approval", "waiting_dependency"],
        baseCodigo: (v) => `label="Members, ${v}" fit data={members} columns={columns}`,
        base: (v) => ({label: `Members, ${v}`, fit: true, data: [{name: "Messenger", role: "Owner"}, {name: "Analyst", role: "Editor"}],
          columns: [{accessorKey: "name", header: "Name"}, {accessorKey: "role", header: "Role"}]}),
        estilo: {display: "grid", gap: "var(--space-4)", ...wide}}),
      {
        title: "Dividers",
        description: "dividers draws a light line between the body rows, none after the last — the frame stays.",
        code: `<DataGrid label="Members, with dividers" fit dividers data={members} columns={columns} />`,
        render: () => h("div", {style: wide}, h(DataGrid, {label: "Members, with dividers", fit: true, dividers: true,
          data: [{name: "Messenger", role: "Owner"}, {name: "Analyst", role: "Editor"}, {name: "Curator", role: "Viewer"}],
          columns: [{accessorKey: "name", header: "Name"}, {accessorKey: "role", header: "Role"}]})),
      },
      {
        title: "Fit",
        description: "The grid fits its box by default and scrolls sideways only when the content does not fit. fit, the same " +
          "as on Table, stays for compatibility.",
        code: `<DataGrid label="Members, fitted" fit data={members} columns={columns} />`,
        render: () => h("div", {style: {width: "min(24rem, 100%)"}}, h(DataGrid, {label: "Members, fitted", fit: true,
          data: [{name: "Messenger", role: "Owner"}, {name: "Analyst", role: "Editor"}],
          columns: [{accessorKey: "name", header: "Name"}, {accessorKey: "role", header: "Role"}]})),
      },
      {
        title: "Header pinned to the page",
        description: "stickyHeader=\"page\" keeps the header under whatever stays fixed at the top of the page while the page " +
          "scrolls — no box with its own scroll. stickyHeader alone pins it inside a box with a ceiling instead.",
        code: `<DataGrid label="Devices, header pinned to the page" fit stickyHeader="page" data={devices} columns={columns} />`,
        render: () => h("div", {style: wide}, h(DataGrid, {label: "Devices, header pinned to the page", fit: true, stickyHeader: "page",
          data: ["core-sw-01", "core-sw-02", "edge-rt-01", "edge-rt-02", "ap-floor-1", "ap-floor-2"].map((name, i) => ({name, uptime: `${i * 7 + 1} d`})),
          columns: [{accessorKey: "name", header: "Device"}, {accessorKey: "uptime", header: "Uptime"}]})),
      },
      // Auditoria Codex, lote C2, grupo W7 (11/12/2026): a grade do servidor e as colunas da pessoa, como num app.
      {
        title: "The server sorts, filters and pages",
        description: "With manualSorting, manualFiltering and manualPagination the grid does none of it in memory: it reports "
          + "the header click, the search and the page, the app asks the server, and data is the one page that comes back. "
          + "rowCount is the total, so the pagination knows how many pages exist. Sort by Amount, search for a client, turn the page.",
        code: `const [sorting, setSorting] = useState<{id: string; desc: boolean}[]>([]);
const [filter, setFilter] = useState("");
const [page, setPage] = useState(1);
const {rows, total} = useInvoices({sorting, filter, page, pageSize: 8}); // your request

<DataGrid
  label="Invoices" fit data={rows} columns={columns}
  rowCount={total} pageSize={8} filterable
  manualSorting manualFiltering manualPagination
  sorting={sorting} onSortingChange={setSorting}
  globalFilter={filter} onGlobalFilterChange={(f) => { setFilter(f); setPage(1); }}
  page={page} onPageChange={setPage}
/>`,
        render: () => h(GradeNoServidor),
      },
      {
        title: "Columns the reader picks and widens",
        description: "hideableColumns adds the picker that turns columns off and on. resizableColumns adds a handle at the end "
          + "of each header: drag it, or focus it and press the arrows, 16 px a press. Each one is on a switch.",
        code: `const [choose, setChoose] = useState(true);
const [resize, setResize] = useState(true);

<DataGrid
  label="Devices" fit data={devices} columns={columns}
  hideableColumns={choose}
  resizableColumns={resize}
  onColumnVisibilityChange={(visibility) => save(visibility)}
/>
<Switch label="Choose columns" checked={choose} onCheckedChange={setChoose} />
<Switch label="Resize columns" checked={resize} onCheckedChange={setResize} />`,
        render: () => h(GradeDeColunas),
      },
    ],
  },
  DependencyGraph: {
    // Subpath próprio + a folha ESTRUTURAL do motor. Só ela: o `style.css` dele é a
    // identidade deles e não entra (ver a ficha e o REFERENCES.md).
    install: 'import {DependencyGraph} from "@aurea-uds/react/graph";\nimport "@xyflow/react/dist/base.css";',
    // A prévia RENDERIZA, e isso é correção de 09/08/2026. A primeira versão dizia que grafo
    // não cabia em HTML estático e mostrava uma caixa vazia com uma frase dentro — o Victor
    // perguntou "cadê?" e estava certo. A conclusão era minha, não medida: o motor tem caminho
    // de SSR documentado, e são três coisas no componente (`initialWidth`, `initialHeight` e
    // `handles` por nó, mais o viewport inicial no provider). Sem elas o motor não tem o que
    // medir e não desenha; com elas, `renderToStaticMarkup` devolve o grafo inteiro.
    code: `const [selected, setSelected] = useState<string | null>("embed");

<DependencyGraph
  height="20rem"
  nodes={[
    {id: "ingest", label: "Ingest", kind: "source"},
    {id: "embed", label: "Embed", kind: "model"},
    {id: "index", label: "Index", kind: "store"},
    {id: "answer", label: "Answer", kind: "agent"},
  ]}
  edges={[
    {from: "ingest", to: "embed"},
    {from: "embed", to: "index"},
    {from: "embed", to: "answer", animated: true},
  ]}
  onSelect={setSelected}
  selectedId={selected}
/>`,
    // Quatro nos em TRES colunas, e a escolha e medida: o enquadramento nunca amplia, entao a
    // profundidade do exemplo decide a escala. Cinco em cadeia caiam a 0,46 num painel de
    // 635px e o rotulo ficava ilegivel; com tres colunas fica ~0,8, e ainda mostra um RAMO,
    // que e o que um grafo existe para mostrar.
    render: () => h(ComValor, {componente: DependencyGraph, valor: "selectedId", aviso: "onSelect",
      height: "20rem", selectedId: "embed",
      nodes: [
        {id: "ingest", label: "Ingest", kind: "source"},
        {id: "embed", label: "Embed", kind: "model"},
        {id: "index", label: "Index", kind: "store"},
        {id: "answer", label: "Answer", kind: "agent"}],
      edges: [
        {from: "ingest", to: "embed"},
        {from: "embed", to: "index"},
        {from: "embed", to: "answer", animated: true}]}),
    examples: [
      cada({titulo: "Tree and circle", descricao: "Besides the layers, two arrangements of its own: tree, from the root down, and radial, the root in the middle with the rest around it.",
        valores: ["tree", "radial"], estilo: {display: "grid", gap: "var(--space-4)", width: "100%"},
        codigo: v => `<DependencyGraph layout="${v}" nodes={nodes} edges={edges} height="30rem" />`,
        peca: v => h(DependencyGraph, {layout: v, height: "30rem", nodes: NOS, edges: LINHAS})}),
      cada({titulo: "Large text", descricao: "textSize=\"lg\" makes the names on the nodes and lines larger, for people who see little.",
        valores: ["lg"], estilo: {display: "grid", width: "100%"},
        codigo: v => `<DependencyGraph textSize="${v}" nodes={nodes} edges={edges} height="18rem" />`,
        peca: v => h(DependencyGraph, {textSize: v, height: "18rem", nodes: NOS, edges: LINHAS})}),
      // Auditoria Codex, lote C2, grupo W6 (11/12/2026): o mapa que liga e desliga, como num app.
      {
        title: "Switch what the reader sees",
        description: "An office network with each reading aid on a switch. legend explains the drawing of the lines; "
          + "groupParallel joins the two cables between the internet and the firewall into one line with its count; "
          + "highlightNeighbors lights the chosen device and what touches it — pick another device; highContrast draws every "
          + "line and border in the text color, twice as thick.",
        code: `const [selected, setSelected] = useState<string | null>("core");
const [legend, setLegend] = useState(true);
const [grouped, setGrouped] = useState(true);
const [neighbours, setNeighbours] = useState(true);
const [contrast, setContrast] = useState(false);

<DependencyGraph
  label="Office network" orientation="vertical" rootId="internet" edgeShape="step"
  nodes={nodes} edges={edges}
  selectedId={selected} onSelect={setSelected}
  legend={legend}
  groupParallel={grouped}
  highlightNeighbors={neighbours}
  highContrast={contrast}
/>
<Switch label="Legend" checked={legend} onCheckedChange={setLegend} />
<Switch label="Join repeated cables" checked={grouped} onCheckedChange={setGrouped} />
<Switch label="Light the neighbours" checked={neighbours} onCheckedChange={setNeighbours} />
<Switch label="High contrast" checked={contrast} onCheckedChange={setContrast} />`,
        render: () => h(MapaDeLeitura),
      },
      {
        title: "Arrange the map",
        description: "editable is the arrange mode: drag a device, draw a lasso, align and undo from the toolbar. grid makes "
          + "a moved device snap to 16 px steps — turn it off to place it freely. connectable shows the handles: drag from one "
          + "device to another and onConnect gets the new cable. collapsible gives each switch the button that closes what "
          + "hangs from it.",
        code: `const [edges, setEdges] = useState(cables);
const [editing, setEditing] = useState(true);
const [snap, setSnap] = useState(true);
const [linking, setLinking] = useState(false);

<DependencyGraph
  label="Office network, to arrange" orientation="vertical" rootId="internet"
  nodes={nodes} edges={edges} legend collapsible
  editable={editing}
  grid={snap}
  connectable={linking}
  onConnect={({from, to}) => setEdges([...edges, {from, to, legend: "Copper"}])}
  onLayoutChange={(layout) => save(layout)}
/>
<Switch label="Arrange" checked={editing} onCheckedChange={setEditing} />
<Switch label="Snap to the grid" checked={snap} onCheckedChange={setSnap} />
<Switch label="Draw new cables" checked={linking} onCheckedChange={setLinking} />`,
        render: () => h(MapaDeArrumar),
      },
      {
        title: "The legend starts closed",
        description: "With legendCollapsible, defaultLegendOpen={false} starts the legend as its button only — press Legend "
          + "to open it. defaultMinimapOpen starts the overview shown; turn the switch off and minimapToggle={false} takes "
          + "its button away, so the overview stays on screen.",
        code: `const [button, setButton] = useState(true);

<DependencyGraph
  label="Office network, panels tucked away" orientation="vertical" rootId="internet"
  nodes={nodes} edges={edges} controls
  legend legendCollapsible defaultLegendOpen={false}
  minimap minimapToggle={button} defaultMinimapOpen
/>
<Switch label="Overview button" checked={button} onCheckedChange={setButton} />`,
        render: () => h(MapaComPainelFechado),
      },
      {
        title: "A very large map",
        description: "Eight floors of eight desks, 73 devices. visibleOnly draws only what is on screen — zoom in and drag "
          + "the map, and the devices are drawn as they arrive.",
        code: `<DependencyGraph
  label="Building network, 73 devices" orientation="vertical" rootId="core"
  nodes={devices} edges={cables}
  controls minimap
  visibleOnly
/>`,
        render: () => h(MapaGrande),
      },
    ],
  },
  QRCode: {
    description: "Three sizes, side by side, because the choice is about SCANNING and not about "
      + "layout: the smaller the box, the fewer pixels each module gets, and below roughly four "
      + "an ordinary phone camera starts to miss it. The preview showed only sm, which is why "
      + "this page used to display a code nobody could read.",
    install: 'import {QRCode} from "@aurea-uds/react/qrcode";',
    code: `<QRCode value="https://aureauds.dev" size="sm" />
<QRCode value="https://aureauds.dev" size="md" />
<QRCode value="https://aureauds.dev" size="lg" />`,
    // `flex-end` alinha os três pela BASE: comparação de tamanho com as caixas centradas na
    // vertical faria o `sm` parecer flutuando, e o que a página compara é altura.
    render: () => h("div", {style: {...row, alignItems: "flex-end", gap: "var(--space-5)"}},
      [["sm", "7.5rem"], ["md", "10rem"], ["lg", "15rem"]].map(([tam, medida]) =>
        h("div", {key: tam, style: {display: "grid", gap: "var(--space-2)", justifyItems: "center"}},
          h(QRCode, {value: "https://aureauds.dev", size: tam}),
          h("span", {className: "muted"}, `${tam} · ${medida}`)))),
    examples: [
      // Auditoria Codex, lote C2, grupo W8 (11/12/2026): os quatro níveis de correção, para o endereço que a pessoa escreve.
      {
        title: "Error correction",
        description: "ecc is how much of the code can be dirty or covered and still scan: low 7%, medium 15%, quartile 25% "
          + "(the default here, because round dots cover less than squares) and high 30%. More correction means more dots. "
          + "Type another link and the four codes follow; scan any of them.",
        code: `const [link, setLink] = useState("https://aureauds.dev");

<Input aria-label="Link" value={link} onChange={(e) => setLink(e.target.value)} />
<QRCode value={link} ecc="low" label={\`\${link}, low correction\`} />
<QRCode value={link} ecc="medium" label={\`\${link}, medium correction\`} />
<QRCode value={link} ecc="quartile" label={\`\${link}, quartile correction\`} />
<QRCode value={link} ecc="high" label={\`\${link}, high correction\`} />`,
        render: () => h(QRDeCorrecao),
      },
    ],
  },
  CodeBlock: {
    description: "Code to read and copy. With lineNumbers, the number of each line; with highlight, the colors — pass "
      + "highlightCode from @aurea-uds/react/code-highlight (its grammars are optional peers). Without them, plain text.",
    code: `const code = 'import {Button} from "@aurea-uds/react";\\n\\nexport function Actions() {\\n  return <Button variant="primary" size="sm">Save</Button>;\\n}';

<CodeBlock language="tsx" copyable lineNumbers highlight={highlightCode}>
  {code}
</CodeBlock>`,
    render: () => h("div", {style: wide}, h(A.CodeBlock, {language: "tsx", copyable: true, lineNumbers: true, highlight: highlightCode},
      `import {Button} from "@aurea-uds/react";

// Saves the draft, then goes back.
export function Actions() {
  return <Button variant="primary" size="sm">Save</Button>;
}`)),
    examples: [
      {
        title: "With a file name",
        description: "filename puts a head on the block: the file name on the left and, with copyable, Copy written out " +
          "(it turns to Copied). The block becomes a card, and a long line wraps instead of scrolling.",
        code: `<CodeBlock filename="terminal" language="bash" copyable>
  pnpm add @aurea-uds/react @aurea-uds/core @aurea-uds/fonts @aurea-uds/icons
</CodeBlock>`,
        render: () => h("div", {style: wide}, h(A.CodeBlock, {filename: "terminal", language: "bash", copyable: true},
          "pnpm add @aurea-uds/react @aurea-uds/core @aurea-uds/fonts @aurea-uds/icons")),
      },
      {
        title: "Example box",
        description: "preview turns the block into an example box. previewLayout=\"tabs\" (the default) switches between Preview " +
          "and Code; previewLayout=\"stacked\" puts the example on top and the code under it, collapsed past five lines with " +
          "Expand code.",
        code: `<CodeBlock language="tsx" copyable lineNumbers preview={<Button variant="primary">Save</Button>} previewLayout="stacked">
  {code}
</CodeBlock>`,
        render: () => h("div", {style: {...wide, display: "grid", gap: "var(--space-4)"}},
          ...["tabs", "stacked"].map(v => h(A.CodeBlock, {key: v, language: "tsx", copyable: true, lineNumbers: true, highlight: highlightCode, previewLayout: v,
            preview: h(A.Button, {variant: "primary"}, "Save")},
            `import {Button} from "@aurea-uds/react";\n\nexport function Example() {\n  return (\n    <Button variant="primary">Save</Button>\n  );\n}`))),
      },
      // As três variações do lote 125 (30/11/2026 — a bancada, o Victor: "Aprovo as três").
      {
        title: "Wrap long lines",
        description: "wrap makes a long line wrap instead of scrolling sideways. With lineNumbers, the rest of the line starts " +
          "under the code, not under the number. A block with filename wraps by default; wrap={false} makes it scroll.",
        code: `<CodeBlock language="tsx" copyable lineNumbers highlight={highlightCode} wrap>
  {code}
</CodeBlock>`,
        render: () => h("div", {style: wide}, h(A.CodeBlock, {language: "tsx", copyable: true, lineNumbers: true, highlight: highlightCode, wrap: true},
          `import {Button} from "@aurea-uds/react";\n\nexport function Save({onSave, disabled}: {onSave: () => void; disabled?: boolean}) {\n  return <Button onPress={onSave} disabled={disabled} aria-describedby="save-help">Save changes</Button>;\n}`)),
      },
      {
        title: "Highlighted lines and diff",
        description: "highlightedLines calls out lines with a light fill in the brand color and a bar at the start. diff marks " +
          "the lines that were removed (red, −) and added (green, +). Lines count from 1. The sign is not copied, and screen " +
          "readers hear Removed line and Added line.",
        code: `<CodeBlock language="tsx" lineNumbers highlight={highlightCode} highlightedLines={[4]}>
  {code}
</CodeBlock>
<CodeBlock language="tsx" lineNumbers highlight={highlightCode} diff={{removed: [5], added: [6]}}>
  {code}
</CodeBlock>`,
        render: () => h("div", {style: {...wide, display: "grid", gap: "var(--space-4)"}},
          h(A.CodeBlock, {language: "tsx", lineNumbers: true, highlight: highlightCode, highlightedLines: [4]},
            `import {KPI} from "@aurea-uds/react";\n\nexport function Total({items}: {items: Item[]}) {\n  const sum = items.reduce((t, i) => t + i.price, 0);\n  return <KPI label="Total" value={sum} />;\n}`),
          h(A.CodeBlock, {language: "tsx", lineNumbers: true, highlight: highlightCode, diff: {removed: [5], added: [6]}},
            `import {KPI} from "@aurea-uds/react";\n\nexport function Total({items}: {items: Item[]}) {\n  const sum = items.reduce((t, i) => t + i.price, 0);\n  return <KPI label="Total" value={sum} />;\n  return <KPI label="Total" value={sum} format="currency" />;\n}`)),
      },
      {
        title: "Collapse long code",
        description: "maxLines shows only that many lines, fading out, with Expand code at the bottom (Collapse code once open). " +
          "Shorter code shows in full, without the button.",
        code: `<CodeBlock language="tsx" copyable lineNumbers highlight={highlightCode} maxLines={8}>
  {code}
</CodeBlock>`,
        render: () => h("div", {style: wide}, h(A.CodeBlock, {language: "tsx", copyable: true, lineNumbers: true, highlight: highlightCode, maxLines: 8},
          `import {Card, KPI, Stack} from "@aurea-uds/react";\n\nconst items = [\n  {label: "Sales", value: 128400},\n  {label: "Orders", value: 1204},\n  {label: "Customers", value: 342},\n  {label: "Returns", value: 12},\n];\n\nexport function Overview() {\n  return (\n    <Stack gap="loose">\n      {items.map((i) => (\n        <Card key={i.label}>\n          <KPI label={i.label} value={i.value} />\n        </Card>\n      ))}\n    </Stack>\n  );\n}`)),
      },
    ],
  },
};
