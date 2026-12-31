// BANCO DAS PEÇAS DA WEB DA LEVA 7 (30/12/2026) — os doze consertos de aparência antes da 1.0 (itens 17 a 28 da
// verificação de 27/12). Cada caso é uma caixa com `data-caso`, e as provas (`tests/visual/*`) medem o que está dentro.
// O endereço escolhe o que aparece: `?tema=dark&marca=ember&caso=banner,mouse` (sem `caso`, todos).
import {StrictMode, type ReactNode} from "react";
import {createRoot} from "react-dom/client";
import {
  Accordion, Alert, AureaProvider, Badge, Banner, Button, Card, CodeBlock, Code, Collapsible, ColorSwatch, Combobox,
  DataList, DateField, EmptyState, Field, Grid, Header, HealthMatrix, Icon, Input, InputGroup, InputGroupAddon,
  InterAgentMessage, Kbd, KPI, LogStream, MediaPlayer, MemoryLedger, MessageList, ModelUsage, MultiCombobox,
  NumberField, PasswordField, Progress, ProgressCircle, Radio, SegmentedControl, Select, Slider, Stack, Stepper, Switch, Table,
  Tabs, Textarea, TagGroup, Cluster, ThemeToggle, Toolbar, ToolbarButton, ToolbarGroup, TraceTimeline, TreeView,
} from "@aurea-uds/react";
import {Calendar} from "@aurea-uds/react/calendar";
import {highlightCode} from "@aurea-uds/react/code-highlight";
import {Chart, ChartLegend, ChartTooltip} from "@aurea-uds/react/chart";
import {DependencyGraph} from "@aurea-uds/react/graph";
import {AreaChart, Area, BarChart, Bar, CartesianGrid, XAxis, YAxis} from "recharts";
import "@aurea-uds/core/css";
import "../../../packages/fonts/dist/fonts.css";
import "../../../node_modules/@xyflow/react/dist/base.css";
import sprite from "../../../packages/icons/dist/aurea-icons.svg?url";

const q = new URLSearchParams(location.search);
const tema = q.get("tema") === "dark" ? "dark" : "light";
const marca = q.get("marca");
const pedidos = q.get("caso")?.split(",");
document.documentElement.dataset.theme = tema;
if (marca) document.documentElement.dataset.brand = marca;

function Caso({id, largura, children}: {id: string; largura?: number; children: ReactNode}) {
  return <section data-caso={id} aria-label={id} style={{width: largura ?? 640, maxWidth: "100%"}}>{children}</section>;
}

const OPCOES = [{value: "a", label: "Analyst"}, {value: "b", label: "Curator"}, {value: "c", label: "Writer"}];
const MESES = [
  {m: "Jan", runs: 120, errors: 8}, {m: "Feb", runs: 180, errors: 12}, {m: "Mar", runs: 150, errors: 6},
  {m: "Apr", runs: 220, errors: 14}, {m: "May", runs: 260, errors: 9}, {m: "Jun", runs: 300, errors: 11},
];
const NOS = [
  {id: "a", label: "Gateway", position: {x: 0, y: 0}},
  {id: "b", label: "Queue", position: {x: 220, y: 0}},
  {id: "c", label: "Worker", position: {x: 440, y: 0}},
];

// Uma letra de um lado e de outra: o controle tem de ter a dele (item 20).
function Controles() {
  return <Stack gap={4}>
    <Field label="Name"><Input defaultValue="Ana"/></Field>
    <Field label="Notes"><Textarea defaultValue="Text"/></Field>
    <Field label="Role"><Select defaultValue="a"><option value="a">Analyst</option></Select></Field>
    <InputGroup aria-label="Site"><InputGroupAddon>https://</InputGroupAddon><Input aria-label="Domain" defaultValue="acme.dev"/></InputGroup>
    <NumberField label="Count" defaultValue={3}/>
    <Combobox items={OPCOES} label="Agent" defaultValue={OPCOES[0]}/>
    <MultiCombobox items={OPCOES} label="Agents" defaultValue={[OPCOES[0]!]}/>
    <DateField label="Date" defaultValue={new Date(2026, 7, 12)}/>
    <Tabs label="Sections" value="a" onChange={() => {}} tabs={[{id: "a", label: "Overview", content: "x"}, {id: "b", label: "Activity", content: "y"}]}/>
    <SegmentedControl label="Period" value="d" onChange={() => {}} items={[{value: "d", label: "Day"}, {value: "w", label: "Week"}]}/>
    <Stepper items={[{label: "Account", state: "done"}, {label: "Profile", state: "active"}, {label: "Done"}]}/>
    <TreeView label="Files" defaultExpandedIds={["s"]} items={[{id: "s", label: "src", children: [{id: "i", label: "index.ts"}]}]}/>
    <Radio name="r" label="Radio option"/>
    <Switch label="Switch option"/>
  </Stack>;
}

const CASOS: Array<[string, () => ReactNode]> = [
  // ── 17 ──
  ["banner", () => <Stack gap={4}>
    <Banner variant="success" title="Saved">Your changes are live.</Banner>
    <Banner variant="danger" title="Wrong credentials" onDismiss={() => {}}>Check both fields.</Banner>
    <Banner variant="info">Get <strong>20% off</strong> until Friday.</Banner>
  </Stack>],
  // ── 18 ──
  ["mouse-dia", () => <Calendar label="Date" mode="single" selected={new Date(2026, 7, 12)} defaultMonth={new Date(2026, 7, 1)}/>],
  ["mouse-botoes", () => <Stack gap={2} align="start">
    <Button variant="danger">Delete</Button>
    <Button variant="primary">Save</Button>
    <Button variant="secondary">Secondary</Button>
    <Button variant="tertiary">Tertiary</Button>
    <Button variant="outline">Outline</Button>
    <Button variant="ghost">Ghost</Button>
    <Button variant="danger-soft">Delete softly</Button>
    <Button variant="danger-outline">Delete outline</Button>
    <Button variant="danger-ghost">Delete ghost</Button>
    <Button variant="primary-outline">Primary outline</Button>
    <Button variant="primary-ghost">Primary ghost</Button>
    <Button variant="link">Link</Button>
    <Button variant="tertiary" tone="success">Success</Button>
    <Button variant="tertiary" tone="warning">Warning</Button>
    <Button variant="tertiary" tone="info">Info</Button>
  </Stack>],
  ["mouse-colaps", () => <Collapsible trigger="Advanced options">Hidden content</Collapsible>],
  // ── 19 ──
  ["codigo", () => <Stack gap={4}>
    <CodeBlock language="ts">{"const total = 1234567890;\nconsole.log(total);"}</CodeBlock>
    <CodeBlock language="ts" lineNumbers highlight={highlightCode} filename="index.ts">{"import {Button} from \"@aurea-uds/react\";\nexport const x = 1;"}</CodeBlock>
    <CodeBlock language="bash" copyable>{"npm i @aurea-uds/react"}</CodeBlock>
  </Stack>],
  // ── 20 ──
  ["letra-12", () => <div style={{fontSize: 12}}><Controles/></div>],
  ["letra-16", () => <div style={{fontSize: 16}}><Controles/></div>],
  ["letra-20", () => <div style={{fontSize: 20}}><Controles/></div>],
  // ── 21 ──
  ["calendario", () => <Calendar label="Month" mode="single" defaultMonth={new Date(2026, 7, 1)}/>],
  ["dica", () => <Stack gap={4}>
    <Field label="Email" hint="Optional"><Input/></Field>
    <Field label="Display name" hint="12/40"><Textarea/></Field>
  </Stack>],
  ["aviso", () => <Stack gap={4}>
    <Alert variant="info">Your changes are live.</Alert>
    <Alert variant="success" title="Saved">Your changes are live.</Alert>
    <Alert variant="warning" appearance="soft">Your changes are live.</Alert>
  </Stack>],
  ["saude", () => <HealthMatrix label="Services" entries={[
    {id: "api", name: "API", state: "operational", detail: "34 ms"},
    {id: "db", name: "Database", state: "degraded", detail: "210 ms"},
    {id: "s", name: "Search", state: "down"},
  ]}/>],
  ["saude-escolhe", () => <HealthMatrix label="Services" selectedId="db" onSelect={() => {}} entries={[
    {id: "api", name: "API", state: "operational", detail: "34 ms"}, {id: "db", name: "Database", state: "degraded"},
  ]}/>],
  ["conversa", () => <MessageList label="Thread" messages={[
    {id: "1", author: "Curator", body: "The report is ready.", time: "10:18", avatar: {fallback: "C"}},
    {id: "2", author: "You", body: "Send it to the team.", time: "10:19"},
    {id: "3", author: "Writer", body: "On it.", time: "10:20"},
  ]}/>],
  ["tabela", () => <Table variant="rows" caption="Runs">
    <thead><tr><th>Agent</th><th>Status</th><th>Time</th></tr></thead>
    <tbody><tr><td>Curator</td><td>Done</td><td>10:18</td></tr><tr><td>Writer</td><td>Queued</td><td>10:19</td></tr></tbody>
  </Table>],
  ["tabela-marca", () => <Table variant="rows" caption="Runs with mark">
    <thead><tr><th><input type="checkbox" className="checkbox" aria-label="All"/></th><th>Agent</th></tr></thead>
    <tbody><tr><td><input type="checkbox" className="checkbox" aria-label="Curator"/></td><td>Curator</td></tr></tbody>
  </Table>],
  ["copiar", () => <CodeBlock language="ts" copyable>{"import {Button} from \"@aurea-uds/react\";"}</CodeBlock>],
  ["sanfona", () => <Accordion size="lg" defaultValue={["a"]} items={[{id: "a", title: "Can I use it offline?", content: "Yes, everything ships in the package."}]}/>],
  ["sanfona-lado", () => <div style={{height: 420}}><Accordion orientation="horizontal" defaultValue={["a"]} items={[
    {id: "a", title: "Plan", content: "Pick the pieces you need."}, {id: "b", title: "Build", content: "Compose them."},
  ]}/></div>],
  // ── 22 ──
  ["uso", () => <ModelUsage entries={[
    {id: "o", model: "opus", tokens: 1_284_000}, {id: "h", model: "haiku-mini", tokens: 96_400}, {id: "e", model: "embedding-large", tokens: 8_200},
  ]}/>],
  ["rastro", () => <TraceTimeline label="Trace" spans={[
    {id: "1", label: "request", start: 0, end: 1200}, {id: "2", label: "plan", start: 0, end: 300, depth: 1},
    {id: "3", label: "search", start: 0, end: 300, depth: 2}, {id: "4", label: "answer", start: 0, end: 300, depth: 3},
  ]}/>],
  // ── 23 ──
  ["memoria", () => <MemoryLedger records={[
    {id: "1", operation: "recalled", scope: "procedural", content: "Deploys on Fridays are blocked", time: "10:18"},
  ]}/>],
  ["recado", () => <InterAgentMessage messages={[
    {id: "1", from: "Orchestrator", body: "Sharing the outline.", kind: "broadcast", time: "10:04"},
  ]}/>],
  ["dados", () => <Card><DataList items={[
    {term: "Amount due today", value: "USD 48.00"}, {term: "Charged every month after the trial", value: "USD 150.00"},
  ]}/></Card>],
  ["audio", () => <MediaPlayer kind="audio" title="Measuring instead of counting" subtitle="Episode 14 · Season 2"/>],
  ["audio-receita", () => <div style={{["--media-h" as string]: "192px", ["--media-ar" as string]: "auto"}}><MediaPlayer kind="audio" title="Measuring instead of counting" subtitle="Episode 14 · Season 2"/></div>],
  ["audio-baixo", () => <div style={{["--media-h" as string]: "96px", ["--media-ar" as string]: "auto"}}><MediaPlayer kind="audio" title="Measuring instead of counting" subtitle="Episode 14 · Season 2"/></div>],
  ["multi", () => <div style={{display: "grid", gap: "var(--space-4)"}}>
    <MultiCombobox items={[{value: "a", label: "Research and analysis"}, {value: "b", label: "Writing"}]} label="People" placeholder="Search…" onInputChange={() => {}}/>
  </div>],
  ["kpi-moeda", () => <div style={{display: "flex", gap: "var(--space-4)"}}>
    <div style={{inlineSize: 150}}><KPI label="Revenue" value={"R$\u00a012,400"} trend="+8% vs last month"/></div>
    <div style={{inlineSize: 150}}><KPI label="Revenue" value={"R$\u00a012,400"} trend="+8% vs last month"/></div>
  </div>],
  ["kpi-grade", () => <Grid min="xs"><KPI label="Runs" value="1,284,120"/><KPI label="Rate" value="98.7%"/></Grid>],
  ["kpi-fila", () => <div style={{display: "flex", gap: "var(--space-4)"}}>
    <KPI label="Rate" value="98.7%"/><KPI label="Cost" value={"USD\u00a012.40"}/>
  </div>],
  // ── 24 ──
  ["abas-em-pe", () => <Tabs label="Settings" orientation="vertical" value="p" onChange={() => {}} tabs={[
    {id: "p", label: "Profile", content: "Profile content"}, {id: "b", label: "Billing and invoices", content: "B"}, {id: "t", label: "Team", content: "T"},
  ]}/>],
  ["slider-em-pe", () => <div style={{height: 220, display: "flex", gap: 24}}>
    <Slider label="Hue" channel="hue" orientation="vertical" defaultValue="#7c3aed"/>
    <Slider label="Hue flat" channel="hue" defaultValue="#7c3aed"/>
  </div>],
  ["barra-em-pe", () => <Toolbar label="Rail" orientation="vertical">
    <ToolbarGroup label="Draw"><ToolbarButton>Pen</ToolbarButton><ToolbarButton>Shape</ToolbarButton></ToolbarGroup>
    <ToolbarGroup label="View"><ToolbarButton>Zoom</ToolbarButton><ToolbarButton>Fit</ToolbarButton></ToolbarGroup>
  </Toolbar>],
  // ── 25 ──
  ["etapas", () => <Stepper items={[{label: "Account", state: "done"}, {label: "Profile", state: "active"}, {label: "Billing"}, {label: "Done"}]}/>],
  ["registro", () => <LogStream lines={[
    {time: "10:18:00", level: "info", text: "Started"}, {time: "10:18:01", level: "warn", text: "Slow answer"},
    {time: "10:18:02", level: "error", text: "Timeout"}, {time: "10:18:03", level: "debug", text: "Retry 1"},
    {time: "10:18:04", level: "trace", text: "Payload"},
  ]}/>],
  ["quieto", () => <Stack gap={2} align="start"><Button variant="tertiary" quiet leading="sun">Theme</Button></Stack>],
  // ── 26 ──
  ["grafico", () => <Chart label="Runs per month"><BarChart data={MESES}>
    <CartesianGrid vertical={false}/><XAxis dataKey="m"/><YAxis/><ChartTooltip/><ChartLegend/>
    <Bar dataKey="runs" name="Runs" fill="var(--chart-1)"/><Bar dataKey="errors" name="Errors" fill="var(--chart-2)"/>
  </BarChart></Chart>],
  ["grafico-area", () => <Chart label="Runs over time"><AreaChart data={MESES}>
    <CartesianGrid vertical={false}/><XAxis dataKey="m" tickLine={false} axisLine={false}/><ChartTooltip/>
    <Area dataKey="runs" name="Runs" stroke="var(--chart-1)" fill="var(--chart-1)" fillOpacity={0.2}/>
  </AreaChart></Chart>],
  // ── 27 ──
  ["kpi-barras", () => <KPI variant="brand" label="Runs" value="1,284" bars={[
    {label: "Apr", amount: 920}, {label: "May", amount: 1100}, {label: "Jun", amount: 990}, {label: "Jul", amount: 1284},
  ]}/>],
  ["areas-de-texto", () => <Stack gap={3}>
    <Textarea size="sm" aria-label="small"/><Textarea aria-label="medium"/><Textarea size="lg" aria-label="large"/>
  </Stack>],
  ["amostras", () => <Stack gap={3}>
    <div style={{display: "flex", gap: 8}}><ColorSwatch color="#ffffff" label="White"/><ColorSwatch color="#f5f5f5" label="Page"/><ColorSwatch color="#09090b" label="Ink"/><ColorSwatch color="#f0b100" label="Yellow"/></div>
    <ColorSwatch name="c" label="Accent" options={["#ffffff", "#f5f5f5", "#f0b100", "#2563eb"]} defaultValue="#ffffff"/>
  </Stack>],
  ["sol", () => <div style={{display: "flex", gap: 16}}><ThemeToggle/><ThemeToggle mode="light-dark-system"/></div>],
  ["cabecalho", () => <Header brand={<strong>Acme</strong>} items={[{id: "a", label: "Docs", href: "#"}, {id: "b", label: "Pricing", href: "#"}]} itemsJustify="start"/>],
  ["prefixo", () => <Stack gap={3}>
    <InputGroup size="sm"><InputGroupAddon>https://</InputGroupAddon><Input aria-label="small" defaultValue="acme.dev"/></InputGroup>
    <InputGroup><InputGroupAddon>https://</InputGroupAddon><Input aria-label="medium" defaultValue="acme.dev"/></InputGroup>
    <InputGroup size="lg"><InputGroupAddon>https://</InputGroupAddon><Input aria-label="large" defaultValue="acme.dev"/></InputGroup>
    <PasswordField size="sm" aria-label="secret" leading={<Icon name="lock"/>} defaultValue="aurea"/>
  </Stack>],
  ["vazio", () => <div style={{display: "flex", gap: 16}}>
    <EmptyState title="No results" titleAs="h3"/><EmptyState title="No results" titleAs="p"/>
  </div>],
  // ── 28 ──
  ["mapa", () => <DependencyGraph label="Network" nodes={NOS} edges={[{id: "1", source: "a", target: "b"}, {id: "2", source: "b", target: "c"}]} height={220}/>],
  ["some-cinza", () => <Card variant="inset"><Stack gap={4}>
    <Slider label="Volume" defaultValue={30}/>
    <Progress label="Upload" value={40} showValue/>
    <ProgressCircle label="Goal" value={40}/>
    <Alert variant="warning">Spending is near the limit.</Alert>
    <Badge variant="danger">Failed</Badge>
    <p>Run <Code>pnpm build</Code> first.</p>
    <SegmentedControl label="Billing" value="m" onChange={() => {}} items={[{value: "m", label: "Monthly"}, {value: "y", label: "Yearly", badge: "Save 20%"}]}/>
    <Cluster gap={2}><Badge>Draft</Badge><Kbd>K</Kbd></Cluster>
    <TagGroup label="Tags" items={[{id: "a", label: "Design"}, {id: "b", label: "News"}]}/>
  </Stack></Card>],
  ["aviso-fica", () => <Stack gap={4}>
    <Card variant="outline"><Alert variant="warning">Outline</Alert></Card>
    <Card variant="danger"><Alert variant="warning">Danger</Alert></Card>
  </Stack>],
  ["some-perigo", () => <Card variant="danger"><Badge variant="danger">Error</Badge></Card>],
  ["some-cartao", () => <Card><Stack gap={4}>
    <Slider label="Volume" defaultValue={30}/>
    <Progress label="Upload" value={40} showValue/>
    <Alert variant="warning">Spending is near the limit.</Alert>
    <Badge variant="danger">Failed</Badge>
    <p>Run <Code>pnpm build</Code> first.</p>
    {(["info", "success", "warning", "danger"] as const).map((v) => <Alert key={v} variant={v} title="Title">Body text.</Alert>)}
  </Stack></Card>],
  ["some-pagina", () => <Stack gap={4}>
    <Slider label="Volume" defaultValue={30}/>
    <Progress label="Upload" value={40} showValue/>
    <Alert variant="warning">Spending is near the limit.</Alert>
    <Badge variant="danger">Failed</Badge>
    <p>Run <Code>pnpm build</Code> first.</p>
  </Stack>],
];

const LARGURAS: Record<string, number> = {
  "memoria": 260, "recado": 260, "dados": 220, "audio": 557, "audio-receita": 557, "audio-baixo": 320, "multi": 245, "sanfona-lado": 340,
  "cabecalho": 900, "kpi-grade": 300, "grafico": 560, "grafico-area": 560, "amostras": 320, "mapa": 700,
};

function Banco() {
  return <AureaProvider defaultTheme={tema} spriteUrl={sprite}>
    <main style={{padding: 24, display: "grid", gap: 32, justifyItems: "start", background: "var(--background)", color: "var(--foreground)"}}>
      {CASOS.filter(([id]) => !pedidos || pedidos.includes(id)).map(([id, peca]) =>
        <Caso key={id} id={id} largura={LARGURAS[id]}>{peca()}</Caso>)}
    </main>
  </AureaProvider>;
}

createRoot(document.getElementById("root")!).render(<StrictMode><Banco/></StrictMode>);
