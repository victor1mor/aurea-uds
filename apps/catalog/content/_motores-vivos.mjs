// AS PEÇAS COM MOTOR QUE FUNCIONAM (auditoria Codex, lote C2, grupos W6, W7 e W8 — 11/12/2026).
//
// A regra do Victor de 09/12/2026: o exemplo do site funciona como num app. Aqui moram as peças vivas dos exemplos novos
// das páginas de motor pesado (o mapa de rede, a grade, o gráfico e o QR): cada comportamento ligado por uma chave, com o
// resultado à vista. O código de cada exemplo mora na página dele (`_starters-motores.mjs`). Este arquivo só é importado
// por lá, para os motores continuarem fora da parte viva leve (`live.js`).
import {createElement as h, useEffect, useRef, useState} from "react";
import {DependencyGraph} from "../../../packages/react/dist/graph.js";
import {DataGrid} from "../../../packages/react/dist/data-grid.js";
import {QRCode} from "../../../packages/react/dist/qrcode.js";
import {Chart} from "../../../packages/react/dist/chart.js";
import {Sankey} from "recharts";
import {Cluster, Input, SegmentedControl, Stack, Switch, Text} from "../../../packages/react/dist/index.js";

const largo = {width: "100%"};
const chaves = (...lista) => h(Cluster, {gap: "normal"}, ...lista.map(([label, checked, set]) =>
  h(Switch, {key: label, label, checked, onCheckedChange: set})));

// ══ W6 · O MAPA DE REDE ═══════════════════════════════════════════════════════════════════════════════════════════════
// A rede de um escritório: a internet em cima, o firewall, o núcleo e dois andares; dois cabos repetidos entre a internet e
// o firewall (o `groupParallel` os junta), a fibra desenhada dupla (a legenda diz) e uma câmera fora do ar.
export const REDE = [
  {id: "internet", label: "Internet", kind: "Cloud", icon: "globe"},
  {id: "fw", label: "Firewall", kind: "Firewall", icon: "shield"},
  {id: "core", label: "Core", kind: "Layer 3 switch", icon: "network"},
  {id: "floor1", label: "Floor 1", kind: "Access switch", icon: "network"},
  {id: "floor2", label: "Floor 2", kind: "Access switch", icon: "network"},
  {id: "cam", label: "Gate camera", kind: "IP camera", icon: "security-camera", status: {label: "Unreachable", tone: "danger"}},
  {id: "ap", label: "Wi-Fi 2", kind: "Access point", icon: "wifi-high"},
];
export const CABOS = [
  {from: "internet", to: "fw", legend: "Copper"},
  {from: "internet", to: "fw", legend: "Copper"},
  {from: "fw", to: "core", pattern: "double", legend: "Fibre"},
  {from: "core", to: "floor1", legend: "Copper"},
  {from: "core", to: "floor2", legend: "Copper"},
  {from: "floor1", to: "cam", legend: "Copper", status: {label: "Down", tone: "danger", mark: "cross"}},
  {from: "floor2", to: "ap", legend: "Copper"},
];
// 34rem: com 22, o mapa de quatro camadas parava no zoom mínimo e duas das sete caixas ficavam cortadas.
const mapa = {orientation: "vertical", rootId: "internet", edgeShape: "step", height: "34rem", nodes: REDE};

// O mapa de leitura: a legenda, os cabos repetidos juntos, os vizinhos acesos e o alto contraste, cada um por uma chave.
export function MapaDeLeitura() {
  const [selected, setSelected] = useState("core");
  const [legend, setLegend] = useState(true);
  const [grouped, setGrouped] = useState(true);
  const [neighbours, setNeighbours] = useState(true);
  const [contrast, setContrast] = useState(false);
  return h(Stack, {gap: "normal", style: largo},
    h(DependencyGraph, {...mapa, label: "Office network", edges: CABOS, selectedId: selected, onSelect: setSelected,
      legend, groupParallel: grouped, highlightNeighbors: neighbours, highContrast: contrast}),
    chaves(["Legend", legend, setLegend], ["Join repeated cables", grouped, setGrouped],
      ["Light the neighbours", neighbours, setNeighbours], ["High contrast", contrast, setContrast]));
}

// O modo de arrumar: arrastar, a grade que puxa, as alças para ligar dois aparelhos e o botão que fecha um galho.
export function MapaDeArrumar() {
  const [edges, setEdges] = useState(CABOS);
  const [editing, setEditing] = useState(true);
  const [snap, setSnap] = useState(true);
  const [linking, setLinking] = useState(false);
  const [news, setNews] = useState("Drag a device, or press the button on a switch to close what hangs from it.");
  const ligar = (e) => {
    if (e.from === e.to) return;
    setEdges((atual) => [...atual, {from: e.from, to: e.to, legend: "Copper"}]);
    setNews(`New cable: ${REDE.find((n) => n.id === e.from)?.label} to ${REDE.find((n) => n.id === e.to)?.label}.`);
  };
  return h(Stack, {gap: "normal", style: largo},
    h(DependencyGraph, {...mapa, label: "Office network, to arrange", edges, legend: true, collapsible: true,
      editable: editing, grid: snap, connectable: linking, onConnect: ligar,
      onLayoutChange: () => setNews("Arrangement changed. Undo is in the toolbar.")}),
    h(Text, {color: "muted", "aria-live": "polite"}, news),
    chaves(["Arrange", editing, setEditing], ["Snap to the grid", snap, setSnap], ["Draw new cables", linking, setLinking]));
}

// A legenda e a visão geral que dão lugar: a legenda começa fechada; a visão geral começa aberta, e com o botão dela
// desligado fica sempre à vista.
export function MapaComPainelFechado() {
  const [button, setButton] = useState(true);
  return h(Stack, {gap: "normal", style: largo},
    h(DependencyGraph, {...mapa, label: "Office network, panels tucked away", edges: CABOS, controls: true,
      legend: true, legendCollapsible: true, defaultLegendOpen: false,
      minimap: true, minimapToggle: button, defaultMinimapOpen: true}),
    chaves(["Overview button", button, setButton]));
}

// O mapa grande: oito andares de oito aparelhos, e o motor desenha só o que está na tela.
const ANDARES = Array.from({length: 8}, (_, a) => a + 1);
export const REDE_GRANDE = [{id: "core", label: "Core", kind: "Layer 3 switch", icon: "network"},
  ...ANDARES.flatMap((a) => [{id: `f${a}`, label: `Floor ${a}`, kind: "Access switch", icon: "network"},
    ...Array.from({length: 8}, (_, i) => ({id: `f${a}-${i + 1}`, label: `Desk ${a}.${i + 1}`, kind: "Workstation", icon: "desktop"}))])];
export const CABOS_GRANDES = ANDARES.flatMap((a) => [{from: "core", to: `f${a}`},
  ...Array.from({length: 8}, (_, i) => ({from: `f${a}`, to: `f${a}-${i + 1}`}))]);
export function MapaGrande() {
  return h("div", {style: largo}, h(DependencyGraph, {label: "Building network, 73 devices", orientation: "vertical",
    rootId: "core", height: "22rem", controls: true, minimap: true, visibleOnly: true,
    nodes: REDE_GRANDE, edges: CABOS_GRANDES}));
}

// ══ W7 · A GRADE ══════════════════════════════════════════════════════════════════════════════════════════════════════
// O "servidor" de mentira: 48 faturas, que ele ordena, filtra e corta em páginas de 8, com 350 ms de espera. A grade só
// desenha a página que chega — `manualSorting`, `manualFiltering` e `manualPagination` dizem que o trabalho é dele.
const CLIENTES = ["Northwind", "Contoso", "Fabrikam", "Tailspin", "Litware", "Adatum"];
export const FATURAS = Array.from({length: 48}, (_, i) => ({id: `INV-${1001 + i}`, client: CLIENTES[(i * 5) % 6],
  amount: ((i * 37) % 90 + 10) * 10, status: ["Paid", "Open", "Overdue"][(i * 7) % 3]}));
const COLUNAS_FATURA = [{accessorKey: "id", header: "Invoice"}, {accessorKey: "client", header: "Client"},
  {accessorKey: "amount", header: "Amount", cell: ({getValue}) => `$${getValue()}`}, {accessorKey: "status", header: "Status"}];
const POR_PAGINA = 8;
function servidor({sorting, filter, page}) {
  const busca = filter.trim().toLowerCase();
  let linhas = busca ? FATURAS.filter((f) => Object.values(f).some((v) => String(v).toLowerCase().includes(busca))) : FATURAS;
  const [ordem] = sorting;
  if (ordem) linhas = [...linhas].sort((a, b) => (a[ordem.id] > b[ordem.id] ? 1 : a[ordem.id] < b[ordem.id] ? -1 : 0) * (ordem.desc ? -1 : 1));
  return {rows: linhas.slice((page - 1) * POR_PAGINA, page * POR_PAGINA), total: linhas.length};
}
export function GradeNoServidor() {
  const [sorting, setSorting] = useState([]);
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [answer, setAnswer] = useState(() => servidor({sorting: [], filter: "", page: 1}));
  const [waiting, setWaiting] = useState(false);
  useEffect(() => {
    setWaiting(true);
    const t = setTimeout(() => { setAnswer(servidor({sorting, filter, page})); setWaiting(false); }, 350);
    return () => clearTimeout(t);
  }, [sorting, filter, page]);
  const ordem = sorting[0] ? `, sorted by ${sorting[0].id}${sorting[0].desc ? ", descending" : ""}` : "";
  return h(Stack, {gap: "normal", style: largo},
    h(DataGrid, {label: "Invoices", fit: true, data: answer.rows, columns: COLUNAS_FATURA, rowCount: answer.total, pageSize: POR_PAGINA,
      filterable: true, manualSorting: true, manualFiltering: true, manualPagination: true,
      sorting, onSortingChange: setSorting, globalFilter: filter, onGlobalFilterChange: (f) => { setFilter(f); setPage(1); },
      page, onPageChange: setPage}),
    h(Text, {color: "muted", "aria-live": "polite"}, waiting ? "Asking the server…"
      : `The server sent ${answer.rows.length} of ${answer.total} invoices${ordem}.`));
}

// As colunas que a pessoa escolhe e alarga: o seletor de colunas e a alça no fim de cada cabeçalho (que também anda pelas
// setas do teclado), cada um por uma chave.
const APARELHOS = [
  {device: "core-sw-01", site: "Lisbon", model: "SW-48", uptime: "41 d", owner: "Network team"},
  {device: "edge-rt-01", site: "Lisbon", model: "RT-8", uptime: "12 d", owner: "Network team"},
  {device: "ap-floor-1", site: "Porto", model: "AP-6", uptime: "3 d", owner: "Facilities"},
  {device: "cam-gate", site: "Porto", model: "CAM-2", uptime: "0 d", owner: "Security"},
];
const COLUNAS_APARELHO = [{accessorKey: "device", header: "Device"}, {accessorKey: "site", header: "Site"},
  {accessorKey: "model", header: "Model"}, {accessorKey: "uptime", header: "Uptime"}, {accessorKey: "owner", header: "Owner"}];
export function GradeDeColunas() {
  const [choose, setChoose] = useState(true);
  const [resize, setResize] = useState(true);
  const [hidden, setHidden] = useState([]);
  return h(Stack, {gap: "normal", style: largo},
    h(DataGrid, {label: "Devices", fit: true, data: APARELHOS, columns: COLUNAS_APARELHO, hideableColumns: choose, resizableColumns: resize,
      onColumnVisibilityChange: (v) => setHidden(Object.keys(v).filter((k) => v[k] === false))}),
    h(Text, {color: "muted", "aria-live": "polite"}, hidden.length ? `Hidden: ${hidden.join(", ")}.` : "Every column is shown."),
    chaves(["Choose columns", choose, setChoose], ["Resize columns", resize, setResize]));
}

// ══ W8 · O GRÁFICO E O QR ═════════════════════════════════════════════════════════════════════════════════════════════
const SEMANAS = {"This week": [60, 40, 35, 25], "Last week": [45, 55, 15, 30]};
export function FluxoComPontos() {
  const [week, setWeek] = useState("This week");
  const [moving, setMoving] = useState(true);
  const [a, b, c, d] = SEMANAS[week];
  return h(Stack, {gap: "normal", style: largo},
    h(SegmentedControl, {label: "Week", value: week, onValueChange: setWeek,
      items: Object.keys(SEMANAS).map((s) => ({value: s, label: s}))}),
    h(Chart, {label: `Where visits go, ${week.toLowerCase()}`, particles: moving},
      h(Sankey, {data: {nodes: [{name: "Visits"}, {name: "Sign-up"}, {name: "Left"}, {name: "Bought"}, {name: "Gave up"}],
        links: [{source: 0, target: 1, value: a}, {source: 0, target: 2, value: b}, {source: 1, target: 3, value: c},
          {source: 1, target: 4, value: d}]}, nodePadding: 24, margin: {top: 8, bottom: 8, left: 8, right: 8}})),
    chaves(["Moving dots", moving, setMoving]));
}

// Os quatro níveis de correção lado a lado, para o mesmo endereço: quanto mais correção, mais pontos — e mais o código
// aguenta um pedaço sujo ou coberto. Escreva outro endereço e os quatro mudam.
const NIVEIS = [["low", "Low · 7%"], ["medium", "Medium · 15%"], ["quartile", "Quartile · 25%"], ["high", "High · 30%"]];
export function QRDeCorrecao() {
  const [link, setLink] = useState("https://aureauds.dev");
  const valor = link.trim() || "https://aureauds.dev";
  return h(Stack, {gap: "normal", style: largo},
    h(Input, {"aria-label": "Link", value: link, onChange: (e) => setLink(e.target.value)}),
    h(Cluster, {gap: "loose", justify: "center"}, ...NIVEIS.map(([ecc, nome]) =>
      h(Stack, {key: ecc, gap: "tight", align: "center"},
        h(QRCode, {value: valor, ecc, size: "md", label: `${valor}, ${nome} correction`}),
        h(Text, {color: "muted"}, nome)))));
}
