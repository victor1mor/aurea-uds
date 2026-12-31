// BANCO DO LOTE G DA LEVA 8 (itens 29, 30, 31, 32, 33 e 62): um caso por assunto, cada um numa caixa com o nome dele
// (`data-caso`). Tema e marca vêm do endereço (`?tema=dark&marca=ember&caso=s32a`; sem `caso`, todos).
import {StrictMode, useState, type ReactNode} from "react";
import {createRoot} from "react-dom/client";
import {
  Alert, AureaProvider, Badge, BlockEditor, Button, Card, Cluster, Input, ListBox, LogStream,
  NotificationCenter, OTPField, Progress, ProgressCircle, Select, Sidebar, Skeleton, SortableList, Stack, Tabs,
  Text,
} from "@aurea-uds/react";
import {Chart} from "@aurea-uds/react/chart";
import {HealthMatrix} from "@aurea-uds/react/agents";
import {DataGrid} from "@aurea-uds/react/data-grid";
import {CodeBlock} from "@aurea-uds/react";
import {BarChart, Bar, XAxis} from "recharts";
import "@aurea-uds/core/css";

const q = new URLSearchParams(location.search);
const tema = q.get("tema") === "dark" ? "dark" : "light";
const marca = q.get("marca");
const so = q.get("caso");
document.documentElement.dataset.theme = tema;
if (marca) document.documentElement.dataset.brand = marca;
const SPRITE = new URL("../../../packages/icons/dist/aurea-icons.svg", location.href).href;

const DADOS = [{m: "Jan", a: 40, b: 24}, {m: "Feb", a: 62, b: 30}, {m: "Mar", a: 35, b: 44}, {m: "Apr", a: 54, b: 20}];

function Caso({id, largura = 560, children}: {id: string; largura?: number; children: ReactNode}) {
  if (so && so !== id) return null;
  return <section data-caso={id} style={{width: largura, maxWidth: "100%", boxSizing: "border-box", padding: 16}}>{children}</section>;
}

function Selos() {
  const selos = <Stack gap="3">
    <Cluster gap="2">
      <Badge tone="success">Paid</Badge><Badge tone="warning">Pending</Badge><Badge tone="danger">Failed</Badge><Badge tone="info">New</Badge>
    </Cluster>
    <Cluster gap="2">
      <Badge tone="category-red">Design</Badge><Badge tone="category-green">Data</Badge><Badge tone="category-cyan">Docs</Badge><Badge tone="category-violet">Ops</Badge>
    </Cluster>
    <Alert tone="danger" appearance="soft" title="Payment failed">Check the card and try again.</Alert>
  </Stack>;
  return <Stack gap="3">{selos}<Card>{selos}</Card></Stack>;
}

function Tabela() {
  return <div className="table-wrap"><table className="table">
    <thead><tr><th>Invoice</th><th>Customer</th><th>Issued on</th><th>Payment method</th><th>Amount</th></tr></thead>
    <tbody>
      <tr><td>#1042</td><td>Northwind Traders</td><td>12 Dec 2026</td><td>Bank transfer</td><td>$1,280.00</td></tr>
      <tr><td>#1043</td><td>Contoso Studio</td><td>14 Dec 2026</td><td>Credit card</td><td>$940.00</td></tr>
    </tbody>
  </table></div>;
}

function Grade() {
  const [aberto, setAberto] = useState("a");
  const linhas = [{id: "a", nome: "Q4 report.pdf", tam: "2.4 MB"}, {id: "b", nome: "Brand guide.pdf", tam: "8.1 MB"}, {id: "c", nome: "Budget.xlsx", tam: "640 KB"}];
  return <DataGrid label="Files" fit data={linhas} getRowId={(l) => l.id} columns={[
    {accessorKey: "nome", header: "Name", cell: ({row}) => <Button variant="link" aria-pressed={aberto === row.original.id} onPress={() => setAberto(row.original.id)}>{row.original.nome}</Button>},
    {accessorKey: "tam", header: "Size"},
  ]}/>;
}

function Lista() {
  const [ordem, setOrdem] = useState(["Intro", "Pricing", "Questions", "Contact"]);
  const move = (de: number, para: number) => setOrdem((l) => { const n = [...l]; n.splice(para, 0, ...n.splice(de, 1)); return n; });
  return <SortableList items={ordem.map((t) => ({id: t, label: t}))} onReorder={move}/>;
}

function Blocos() {
  const [ordem, setOrdem] = useState(["Heading", "Paragraph", "Image"]);
  const move = (de: number, para: number) => setOrdem((l) => { const n = [...l]; n.splice(para, 0, ...n.splice(de, 1)); return n; });
  return <BlockEditor blocks={ordem.map((t) => ({id: t, children: <Text>{t} block</Text>}))} onReorder={move}
    onRemove={(i) => setOrdem((l) => l.filter((_, k) => k !== i))}/>;
}

function Campos() {
  const [aba, setAba] = useState("a");
  return <Stack gap="4">
    <Input aria-label="Name" placeholder="Your name"/>
    <Select aria-label="Plan" items={[{value: "free", label: "Free"}, {value: "pro", label: "Pro"}]} defaultValue="free"/>
    <Tabs label="Sections" value={aba} onChange={setAba} tabs={[{id: "a", label: "Overview", content: null}, {id: "b", label: "Activity", content: null}, {id: "c", label: "Files", content: null}]}/>
    <ListBox label="Fruit" defaultValue={["b"]} items={[{value: "a", label: "Apple"}, {value: "b", label: "Banana"}, {value: "c", label: "Cherry"}]}/>
  </Stack>;
}

function Banco() {
  return <AureaProvider defaultTheme={tema} spriteUrl={SPRITE}>
    <main style={{display: "flex", flexDirection: "column", gap: 24, padding: 8}}>
      <Caso id="s29"><Selos/></Caso>
      <Caso id="s30"><Tabela/></Caso>
      <Caso id="s31"><Card><Stack gap="4">
        <Chart label="Sales"><BarChart data={DADOS}><XAxis dataKey="m"/><Bar dataKey="a" fill="var(--chart-2)"/><Bar dataKey="b" fill="var(--chart-1)"/></BarChart></Chart>
        <HealthMatrix selectedId="api" entries={[{id: "api", name: "API", state: "operational", latency: [40, 52, 44, 68, 51, 47]}]}/>
        <Skeleton height={16}/><Skeleton height={16} width="70%"/>
        <Progress value={40} label="Upload"/><ProgressCircle value={40} label="Sync"/>
      </Stack></Card></Caso>
      <Caso id="s32a"><OTPField length={6} groupSize={3} defaultValue="4821" label="Code" aria-invalid="true"/></Caso>
      <Caso id="s32b" largura={120}><NotificationCenter label="Notifications" items={[{id: "1", title: "Deploy finished"}, {id: "2", title: "New comment"}, {id: "3", title: "Invite accepted"}]}/></Caso>
      <Caso id="s32c" largura={300}><div style={{height: 420, display: "flex"}}><Sidebar label="Catalog" current="sidebar" items={[
        {id: "components", label: "Components", items: [
          {id: "button", label: "Button", icon: "plus", href: "#button"},
          {id: "navigation", label: "Navigation", icon: "list-bullets", href: "#navigation", items: [
            {id: "navlist", label: "NavList", href: "#navlist"}, {id: "sidebar", label: "Sidebar", href: "#sidebar"},
          ]},
        ]},
        {id: "shells", label: "Shells", items: [{id: "appshell", label: "AppShell", href: "#appshell"}]},
      ]}/></div></Caso>
      <Caso id="s32d"><Stack gap="3">
        <LogStream lines={[{time: "10:21", level: "info", text: "Build started"}, {time: "10:22", level: "warn", text: "Slow query"}, {time: "10:22", level: "error", text: "Retry 1 of 3"}]}/>
        <CodeBlock language="ts">{"const total = items.length;\nconsole.log(total);"}</CodeBlock>
      </Stack></Caso>
      <Caso id="s32e"><Card><Grade/></Card></Caso>
      <Caso id="s32f"><Card><Stack gap="4">
        <Chart label="Sales"><BarChart data={DADOS}><XAxis dataKey="m"/><Bar dataKey="a" fill="var(--chart-2)"/><Bar dataKey="b" fill="var(--chart-1)"/></BarChart></Chart>
        <Chart label="Stacked"><BarChart data={DADOS}><XAxis dataKey="m"/><Bar dataKey="a" stackId="s" fill="var(--chart-2)"/><Bar dataKey="b" stackId="s" fill="var(--chart-1)"/></BarChart></Chart>
      </Stack></Card></Caso>
      <Caso id="s33" largura={360}><Campos/></Caso>
      <Caso id="s62" largura={360}><Stack gap="4"><Lista/><Blocos/></Stack></Caso>
    </main>
  </AureaProvider>;
}

createRoot(document.getElementById("root")!).render(<StrictMode><Banco/></StrictMode>);
