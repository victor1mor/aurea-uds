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
import {ComValor} from "./_estado.mjs";
import {cada, eixo} from "./_eixos.mjs";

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
    code: `<Chart label="Runs per month">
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
        code: `<Chart label="Where visits go" particles>
  <Sankey data={{nodes, links}} nodePadding={24} />
</Chart>`,
        render: () => h(Chart, {label: "Where visits go", particles: true},
          h(Sankey, {data: {nodes: [{name: "Visits"}, {name: "Sign-up"}, {name: "Left"}, {name: "Bought"}, {name: "Gave up"}],
            links: [{source: 0, target: 1, value: 60}, {source: 0, target: 2, value: 40}, {source: 1, target: 3, value: 35},
              {source: 1, target: 4, value: 25}]}, nodePadding: 24, margin: {top: 8, bottom: 8, left: 8, right: 8}})),
      },
    ],
  },
  ChartLegend: {
    install: 'import {Chart, ChartLegend} from "@aurea-uds/react/chart";',
    code: `<Chart label="Runs and errors">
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
    code: `<Chart label="Runs per month">
  <AreaChart data={data}>
    <XAxis dataKey="month" tickLine={false} axisLine={false} />
    <Area dataKey="runs" name="Runs" stroke="var(--chart-2)" fill="var(--chart-2)" fillOpacity={0.15} />
    <ChartTooltip />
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
  onChange={setSource}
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
  data={[{name: "Messenger", role: "Owner"}, {name: "Analyst", role: "Editor"}]}
  columns={[
    {accessorKey: "name", header: "Name"},
    {accessorKey: "role", header: "Role"},
  ]}
/>`,
    render: () => h("div", {style: wide}, h(DataGrid, {
      label: "Members", filterable: true,
      data: [{name: "Messenger", role: "Owner"}, {name: "Analyst", role: "Editor"},
        {name: "Curator", role: "Viewer"}],
      columns: [{accessorKey: "name", header: "Name"}, {accessorKey: "role", header: "Role"}],
    })),
    examples: [
      eixo({titulo: "Every state", descricao: "loading and error replace the rows; the other states keep the rows you already had and put the notice above them.",
        Comp: DataGrid, nome: "DataGrid", prop: "state",
        valores: ["loading", "error", "stale", "partial", "degraded", "offline", "waiting_user", "waiting_approval", "waiting_dependency"],
        baseCodigo: (v) => `label="Members, ${v}" data={members} columns={columns}`,
        base: (v) => ({label: `Members, ${v}`, data: [{name: "Messenger", role: "Owner"}, {name: "Analyst", role: "Editor"}],
          columns: [{accessorKey: "name", header: "Name"}, {accessorKey: "role", header: "Role"}]}),
        estilo: {display: "grid", gap: "var(--space-4)", ...wide}}),
      {
        title: "Dividers",
        description: "dividers draws a light line between the body rows, none after the last — the frame stays.",
        code: `<DataGrid label="Members, with dividers" dividers data={members} columns={columns} />`,
        render: () => h("div", {style: wide}, h(DataGrid, {label: "Members, with dividers", dividers: true,
          data: [{name: "Messenger", role: "Owner"}, {name: "Analyst", role: "Editor"}, {name: "Curator", role: "Viewer"}],
          columns: [{accessorKey: "name", header: "Name"}, {accessorKey: "role", header: "Role"}]})),
      },
      {
        title: "Fit",
        description: "fit drops the 720 minimum that makes a wide grid scroll sideways — for a grid of a few columns in a " +
          "narrow column of text. The same fit as Table.",
        code: `<DataGrid label="Members, fitted" fit data={members} columns={columns} />`,
        render: () => h("div", {style: {width: "min(24rem, 100%)"}}, h(DataGrid, {label: "Members, fitted", fit: true,
          data: [{name: "Messenger", role: "Owner"}, {name: "Analyst", role: "Editor"}],
          columns: [{accessorKey: "name", header: "Name"}, {accessorKey: "role", header: "Role"}]})),
      },
      {
        title: "Header pinned to the page",
        description: "stickyHeader=\"page\" keeps the header under whatever stays fixed at the top of the page while the page " +
          "scrolls — no box with its own scroll. stickyHeader alone pins it inside a box with a ceiling instead.",
        code: `<DataGrid label="Devices, header pinned to the page" stickyHeader="page" data={devices} columns={columns} />`,
        render: () => h("div", {style: wide}, h(DataGrid, {label: "Devices, header pinned to the page", stickyHeader: "page",
          data: ["core-sw-01", "core-sw-02", "edge-rt-01", "edge-rt-02", "ap-floor-1", "ap-floor-2"].map((name, i) => ({name, uptime: `${i * 7 + 1} d`})),
          columns: [{accessorKey: "name", header: "Device"}, {accessorKey: "uptime", header: "Uptime"}]})),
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
    code: `<DependencyGraph
  nodes={[
    {id: "ingest", label: "Ingest", kind: "source"},
    {id: "embed", label: "Embed", kind: "model"},
    {id: "index", label: "Index", kind: "store"},
    {id: "answer", label: "Answer", kind: "agent"},
  ]}
  edges={[
    {from: "ingest", to: "embed"},
    {from: "embed", to: "index"},
    {from: "index", to: "answer"},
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
        codigo: v => `<DependencyGraph layout="${v}" nodes={nodes} edges={edges} height="18rem" />`,
        peca: v => h(DependencyGraph, {layout: v, height: "18rem", nodes: NOS, edges: LINHAS})}),
      cada({titulo: "Large text", descricao: "textSize=\"lg\" makes the names on the nodes and lines larger, for people who see little.",
        valores: ["lg"], estilo: {display: "grid", width: "100%"},
        codigo: v => `<DependencyGraph textSize="${v}" nodes={nodes} edges={edges} height="18rem" />`,
        peca: v => h(DependencyGraph, {textSize: v, height: "18rem", nodes: NOS, edges: LINHAS})}),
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
  },
};
