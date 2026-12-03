// O BANCO DOS AGENTES COM VIDA (o lote 138c, o 1.0-G, a onda 3), com o pacote da Aurea desta branch. Cada peça de agente
// com um botão que muda o dado dela, para a prova `tests/visual/lote138c-agentes.spec.ts` medir o movimento: o estado que
// troca, a tarefa que chega, o passo novo, a decisão, o evento novo, a barra que cresce, a célula que troca, o uso que muda,
// o gasto que sobe, a memória que chega e o filtro que fecha os vãos; e o botão de chamada com a seta que inclina.
// `?tema=dark&marca=ember` escolhem o tema e a marca.
import {StrictMode, useState} from "react";
import {createRoot} from "react-dom/client";
import {AgentStatus, AureaProvider, Button, CostMeter, EventStream, HealthMatrix, HumanApproval, InvocationPanel, MemoryLedger,
  ModelUsage, TaskQueue, TraceTimeline, Code, type AgentState, type HealthState, type MemoryRecord, type QueueTask,
  type StreamEvent} from "@aurea-uds/react";
import "@aurea-uds/core/css";

const q = new URLSearchParams(location.search);
const SPRITE = new URL("../../../packages/icons/dist/aurea-icons.svg", location.href).href;
if (q.get("marca")) document.documentElement.dataset.brand = q.get("marca")!;
const B = ({t, f, id}: {t: string; f: () => void; id: string}) => <Button data-teste={id} variant="tertiary" size="sm" onPress={f}>{t}</Button>;
const Caixa = ({id, children}: {id: string; children: React.ReactNode}) => <div data-teste={id} style={{display: "grid", gap: 8, maxWidth: 520}}>{children}</div>;

const ESTADOS: AgentState[] = ["running", "completed", "thinking"];
function Estado() {
  const [i, setI] = useState(0);
  return <Caixa id="estado"><B id="estado-troca" t="Next state" f={() => setI((x) => x + 1)} /><div><AgentStatus state={ESTADOS[i % 3]} /></div></Caixa>;
}
function Fila() {
  const [n, setN] = useState(0);
  const base: QueueTask[] = [{id: "a", title: "Index the docs", state: "completed"}, {id: "b", title: "Write the summary", state: "queued"}];
  const novas: QueueTask[] = Array.from({length: n}, (_, i) => ({id: `n${i}`, title: `Translate part ${i + 1}`, state: "running" as const}));
  return <Caixa id="fila"><B id="fila-nova" t="New task" f={() => setN((x) => x + 1)} /><TaskQueue tasks={[...novas.reverse(), ...base]} /></Caixa>;
}
function Execucao() {
  const [n, setN] = useState(1);
  const passos = [{id: "s1", label: "Search the files", detail: "3 found", content: <p>notes.md, plan.md, todo.md</p>},
    {id: "s2", label: "Read notes.md"}, {id: "s3", label: "Write the answer"}];
  return <Caixa id="execucao"><B id="execucao-passo" t="Next step" f={() => setN((x) => Math.min(3, x + 1))} />
    <InvocationPanel title="Answer the question" steps={passos.slice(0, n).map((p, i) => ({...p, state: i === n - 1 ? "running" as const : "done" as const}))} /></Caixa>;
}
function Aprovacao() {
  const [pedido, setPedido] = useState(0);
  const [decisao, setDecisao] = useState<"approved" | "denied" | undefined>();
  return <Caixa id="aprovacao"><B id="aprovacao-proximo" t="Next request" f={() => {setPedido((x) => x + 1); setDecisao(undefined);}} />
    <HumanApproval title={pedido % 2 ? "Send the report" : "Delete 3 files"} risk={pedido % 2 ? "low" : "high"} decision={decisao}
      onApprove={() => setDecisao("approved")} onDeny={() => setDecisao("denied")} /></Caixa>;
}
function Eventos() {
  const [n, setN] = useState(2);
  const TODOS = ["Deploy started", "Tests passed", "Image built", "Deploy finished", "Cache cleared"];
  const ev: StreamEvent[] = TODOS.slice(0, n).map((title, i) => ({id: `e${i}`, title, time: `${10 + i}:00`, severity: i === 3 ? "success" : "info"}));
  return <Caixa id="eventos"><B id="eventos-novo" t="New event" f={() => setN((x) => Math.min(TODOS.length, x + 1))} /><EventStream events={ev} /></Caixa>;
}
function Rastro() {
  const [t, setT] = useState(0);
  const spans = [{id: "t1", label: "plan", start: 0, end: 40}, {id: "t2", label: "search", start: 40, end: 70 + t * 30, depth: 1}];
  return <Caixa id="rastro"><B id="rastro-tempo" t="Time passes" f={() => setT((x) => x + 1)} /><TraceTimeline spans={spans} /></Caixa>;
}
function Saude() {
  const [ruim, setRuim] = useState(false);
  const e: {id: string; name: string; state: HealthState}[] = [{id: "api", name: "API", state: ruim ? "degraded" : "operational"},
    {id: "db", name: "Database", state: "operational"}];
  return <Caixa id="saude"><B id="saude-troca" t="Flip API" f={() => setRuim((x) => !x)} /><HealthMatrix entries={e} /></Caixa>;
}
function Uso() {
  const [k, setK] = useState(0);
  const e = [{id: "m1", model: "Model A", tokens: 1200 + k * 900}, {id: "m2", model: "Model B", tokens: 2400}, {id: "m3", model: "Model C", tokens: 800}];
  return <Caixa id="uso"><B id="uso-mais" t="More usage" f={() => setK((x) => x + 1)} /><ModelUsage entries={e} /></Caixa>;
}
function Gasto() {
  const [g, setG] = useState(12);
  return <Caixa id="gasto"><B id="gasto-mais" t="Spend $9" f={() => setG((x) => x + 9)} /><CostMeter spent={g} limit={50} /></Caixa>;
}
function Memoria() {
  const [n, setN] = useState(0);
  const [so, setSo] = useState(false);
  const base: MemoryRecord[] = [{id: "r2", content: "Deploys on Fridays", scope: "procedural", operation: "added"},
    {id: "r1", content: "Prefers short answers", scope: "semantic", operation: "added", source: "Chat of 02/12"},
    {id: "r3", content: "Asked about the invoice", scope: "episodic", operation: "recalled"}];
  const novas: MemoryRecord[] = Array.from({length: n}, (_, i) => ({id: `m${i}`, content: `New fact ${i + 1}`, scope: "semantic", operation: "added"}));
  const todas = [...novas.reverse(), ...base];
  return <Caixa id="memoria"><div style={{display: "flex", gap: 8}}><B id="memoria-nova" t="Remember" f={() => setN((x) => x + 1)} />
    <B id="memoria-filtro" t="Only semantic" f={() => setSo((x) => !x)} /></div>
    <MemoryLedger records={so ? todas.filter((r) => r.scope === "semantic") : todas} /></Caixa>;
}
function Chamada() {
  return <Caixa id="chamada"><div><Button data-teste="chamada-botao" variant="primary" trailingIcon="arrow-right">Get started</Button></div>
    <p style={{margin: 0}}>Run <Code>pnpm add @aurea-uds/react</Code> to begin.</p></Caixa>;
}

createRoot(document.getElementById("root")!).render(<StrictMode>
  <AureaProvider theme={q.get("tema") === "dark" ? "dark" : "light"} spriteUrl={SPRITE}>
    <main style={{display: "grid", gap: 32, padding: 24, background: "var(--background)", minHeight: "100vh"}}>
      <Estado /><Fila /><Execucao /><Aprovacao /><Eventos /><Rastro /><Saude /><Uso /><Gasto /><Memoria /><Chamada />
    </main>
  </AureaProvider>
</StrictMode>);
