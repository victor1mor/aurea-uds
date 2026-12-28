// O BANCO DOS AGENTES COM VIDA (o lote 138c, o 1.0-G, a onda 3), com o pacote da Aurea desta branch. Cada peça de agente
// com um botão que muda o dado dela, para a prova `tests/visual/lote138c-agentes.spec.ts` medir o movimento: o estado que
// troca, a tarefa que chega, o passo novo, a decisão, o evento novo, a barra que cresce, a célula que troca, o uso que muda,
// o gasto que sobe, a memória que chega e o filtro que fecha os vãos; e o botão de chamada com a seta que inclina.
// `?tema=dark&marca=ember` escolhem o tema e a marca. E desde o lote 152, um caso por efeito dele (no fim).
import {StrictMode, useEffect, useLayoutEffect, useRef, useState} from "react";
import {createPortal} from "react-dom";
import {createRoot} from "react-dom/client";
import {AgentStatus, AureaProvider, Button, ConfirmDialog, CostMeter, EventStream, HealthMatrix, HumanApproval, InvocationPanel, MemoryLedger,
  ModelUsage, TaskQueue, TraceTimeline, Code, type AgentState, type HealthState, type MemoryRecord, type QueueTask,
  type StreamEvent, MessageList, MessageComposer, KPI, AvatarGroup, Avatar, CodeBlock, Section, Badge, type ChatMessage,
  type ChatReaction, type TraceSpan, type HealthEntry} from "@aurea-uds/react";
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

// ── O LOTE 152 (os agentes, a conversa e os blocos de página): um caso por efeito, para a prova
// `tests/visual/lote152-agentes-conversa.spec.ts`. ──────────────────────────────────────────────────────────────────────────
const PALAVRAS = "The report is ready and the numbers look right after the second pass over the data".split(" ");
function Conversa() {
  const [ms, setMs] = useState<ChatMessage[]>(() => Array.from({length: 8}, (_, i) => ({id: `c${i}`, author: i % 2 ? "You" : "Analyst",
    direction: i % 2 ? "outgoing" as const : "incoming" as const, body: `Message ${i + 1} of the thread.`})));
  const [fluxo, setFluxo] = useState<{n: number; vivo: boolean} | null>(null);
  const [pensa, setPensa] = useState(false);
  const [reacoes, setReacoes] = useState<ChatReaction[]>([{id: "ok", emoji: "👍", label: "Thumbs up", count: 2}]);
  const timer = useRef<number>(0);
  const fluir = () => {
    let n = 0; setFluxo({n: 0, vivo: true}); window.clearInterval(timer.current);
    timer.current = window.setInterval(() => { n += 3; if (n >= PALAVRAS.length) { window.clearInterval(timer.current); setFluxo({n: PALAVRAS.length, vivo: false}); } else setFluxo({n, vivo: true}); }, 90);
  };
  const extra: ChatMessage[] = [];
  if (pensa) extra.push({id: "pensa", author: "Analyst", direction: "incoming", body: "", thinking: true});
  if (fluxo) extra.push({id: "fluxo", author: "Analyst", direction: "incoming", body: PALAVRAS.slice(0, Math.max(1, fluxo.n)).join(" "), streaming: fluxo.vivo});
  const reagir = (_m: ChatMessage, r: ChatReaction) => setReacoes((rs) => rs.map((x) => x.id === r.id ? {...x, selected: !x.selected, count: x.count + (x.selected ? -1 : 1)} : x));
  const todas = [...ms.slice(0, 1).map((m) => ({...m, reactions: reacoes})), ...ms.slice(1), ...extra];
  return <Caixa id="c152-conversa"><div style={{display: "flex", gap: 8, flexWrap: "wrap"}}>
    <B id="c152-chega" t="New message" f={() => setMs((x) => [...x, {id: `c${x.length}`, author: "Analyst", direction: "incoming", body: "One more message.\nWith a second line."}])} />
    <B id="c152-fluxo" t="Stream a reply" f={fluir} /><B id="c152-pensa" t="Think" f={() => setPensa((x) => !x)} />
    <B id="c152-reacao" t="Add reaction" f={() => setReacoes((rs) => rs.some((r) => r.id === "fogo") ? rs : [...rs, {id: "fogo", emoji: "🔥", label: "Fire", count: 1}])} /></div>
    <div data-teste="c152-caixa" style={{blockSize: 260, overflow: "auto"}}>
      <MessageList messages={todas} onReachStart={() => {}} onReact={reagir} />
    </div></Caixa>;
}
function Compositor() {
  const [gerando, setGerando] = useState(false);
  return <Caixa id="c152-compositor"><B id="c152-gerar" t="Start generating" f={() => setGerando(true)} />
    <MessageComposer onSend={() => setGerando(true)} generating={gerando} onStop={() => setGerando(false)} /></Caixa>;
}
// PARAR NUNCA ENVIA (o item 11 da verificação de 27/12/2026), prova em `tests/visual/parar-nao-envia.spec.ts`. O que parou e o
// que foi enviado ficam escritos na tela. Sem `espera`, o app desliga o `generating` no próprio clique (o que o exemplo do site
// faz); com `espera`, só depois. `parado`: começa sem resposta sendo gerada. `gera`: enviar começa a geração. `anexa`: com o
// clipe. O evento `parar:<id>` faz o que o app faz SEM um aperto no botão: a resposta acaba (`fim`), outra começa (`gerar`),
// uma edição começa (`editar`), a moldura nasce (`nascer`). `quebra`: o `onStop` do app desliga a geração e lança um erro.
// `trava`: o app desativa a peça enquanto gera. `pergunta`: parar abre uma confirmação. `edita`: parar abre a última pergunta
// para editar. `prende`: quando a resposta acaba, o desenho prende a tela por esse tempo. `onde`: a peça num shadow root, ou
// numa moldura (`iframe`) que nasce depois da página.
type Parada = {id: string; espera?: number; parado?: boolean; gera?: boolean; anexa?: boolean; quebra?: boolean; trava?: boolean;
  pergunta?: boolean; edita?: boolean; prende?: number; onde?: "sombra" | "quadro"};
function Fora({onde, nasceu, children}: {onde?: "sombra" | "quadro"; nasceu: boolean; children: React.ReactNode}) {
  const caixa = useRef<HTMLDivElement>(null);
  const [alvo, setAlvo] = useState<Element | DocumentFragment | null>(null);
  useEffect(() => { if (onde === "sombra") setAlvo(caixa.current!.shadowRoot ?? caixa.current!.attachShadow({mode: "open"})); }, [onde]);
  if (!onde) return <>{children}</>;
  return <div ref={caixa}>
    {onde === "quadro" && nasceu && <iframe title="Composer" srcDoc="<body></body>" style={{inlineSize: "100%", blockSize: 80}} onLoad={(e) => setAlvo(e.currentTarget.contentDocument!.body)} />}
    {alvo && createPortal(children, alvo)}
  </div>;
}
function PararSemEnviar({id, espera, parado, gera, anexa, quebra, trava, pergunta, edita, prende, onde}: Parada) {
  const [gerando, setGerando] = useState(!parado);
  const [paradas, setParadas] = useState(0);
  const [enviados, setEnviados] = useState<string[]>([]);
  const [edicao, setEdicao] = useState<{id: string; body: string} | null>(null);
  const [perguntando, setPerguntando] = useState(false);
  const [nasceu, setNasceu] = useState(false);
  const desligar = () => { if (espera === undefined) setGerando(false); else window.setTimeout(() => setGerando(false), espera); };
  const parar = () => {
    setParadas((x) => x + 1);
    if (pergunta) { setPerguntando(true); return; }
    desligar();
    if (edita) setEdicao({id: "m1", body: "an older message"});
    if (quebra) throw new Error("onStop do app falhou");
  };
  useEffect(() => {
    const porFora = (e: Event) => {
      const o = (e as CustomEvent<string>).detail;
      if (o === "editar") setEdicao({id: "m1", body: "an older message"});
      else if (o === "nascer") setNasceu(true);
      else setGerando(o === "gerar");
    };
    window.addEventListener(`parar:${id}`, porFora);
    return () => window.removeEventListener(`parar:${id}`, porFora);
  }, [id]);
  // o desenho da resposta final, pesado: o navegador só pinta quando isto acaba
  const antes = useRef(gerando);
  useLayoutEffect(() => {
    if (prende && antes.current && !gerando) { const ate = Date.now() + prende; while (Date.now() < ate); }
    antes.current = gerando;
  }, [gerando, prende]);
  return <Caixa id={id}><Fora onde={onde} nasceu={nasceu}><MessageComposer generating={gerando} onStop={parar} attach={anexa} editing={edicao} onCancelEdit={() => setEdicao(null)}
    disabled={trava && gerando} onSend={(t) => { setEnviados((x) => [...x, t]); if (gera) setGerando(true); }} /></Fora>
    {pergunta && <ConfirmDialog open={perguntando} title="Stop the reply?" description="The text so far is kept." confirmLabel="Stop it" onCancel={() => setPerguntando(false)} onConfirm={() => { setPerguntando(false); desligar(); }} />}
    <output data-teste={`${id}-log`}>{JSON.stringify({parou: paradas, enviados})}</output></Caixa>;
}
function EventosNovos() {
  const [ev, setEv] = useState<StreamEvent[]>([{id: "a", title: "Deploy started", unread: true}, {id: "b", title: "Tests passed", unread: true}, {id: "c", title: "Image built", unread: true}]);
  const [espera, setEspera] = useState(0);
  return <Caixa id="c152-eventos"><div style={{display: "flex", gap: 8}}><B id="c152-espera" t="Event arrives" f={() => setEspera((x) => x + 1)} />
    <B id="c152-lidos" t="Mark all read" f={() => setEv((x) => x.map((e) => ({...e, unread: false})))} /></div>
    <EventStream events={ev} pendingCount={espera} onShowPending={() => { setEv((x) => [...Array.from({length: espera}, (_, i) => ({id: `n${x.length + i}`, title: `New event ${i + 1}`, unread: true})), ...x]); setEspera(0); }} /></Caixa>;
}
function RastroVivo() {
  const [fim, setFim] = useState(false);
  const [n, setN] = useState(2);
  const spans: TraceSpan[] = [{id: "p", label: "plan", start: 0, end: 100}, {id: "s", label: "search", start: 20, end: 60, depth: 1},
    {id: "r", label: "read", start: 40, end: fim ? 90 : 70, depth: 1, active: !fim}, {id: "w", label: "write", start: 70, end: 95, depth: 2}];
  return <Caixa id="c152-rastro"><div style={{display: "flex", gap: 8}}><B id="c152-termina" t="Finish" f={() => setFim(true)} /><B id="c152-passo" t="Next span" f={() => setN((x) => Math.min(4, x + 1))} /></div>
    <TraceTimeline connectors spans={spans.slice(0, n + 1)} /></Caixa>;
}
function SaudeEscolhida() {
  const [esc, setEsc] = useState("api");
  const e: HealthEntry[] = [{id: "api", name: "API", state: "operational", latency: [120, 140, 130, 180, 160, 150]},
    {id: "db", name: "Database", state: "degraded", latency: [40, 80, 300, 260, 90, 60]}, {id: "q", name: "Queue", state: "operational", latency: [10, 12, 11, 30, 12, 10]}];
  return <Caixa id="c152-saude"><HealthMatrix entries={e} selectedId={esc} onSelect={setEsc} /></Caixa>;
}
function GastoLinha() {
  const [h, setH] = useState([2, 5, 9, 12]);
  return <Caixa id="c152-gasto"><B id="c152-gasta" t="Spend more" f={() => setH((x) => [...x, x[x.length - 1]! + 6])} /><CostMeter spent={h[h.length - 1]!} limit={50} history={h} /></Caixa>;
}
function MemoriaDoCampo() {
  const campo = useRef<HTMLInputElement>(null);
  const [rs, setRs] = useState<MemoryRecord[]>([{id: "x", content: "Prefers short answers", scope: "semantic", operation: "added"}]);
  return <Caixa id="c152-memoria"><input ref={campo} aria-label="New memory" className="input" defaultValue="Works in Lisbon" />
    <B id="c152-lembra" t="Remember" f={() => setRs((x) => [{id: `n${x.length}`, content: campo.current?.value ?? "", scope: "semantic", operation: "added"}, ...x])} />
    <MemoryLedger records={rs} enterFrom={campo} /></Caixa>;
}
function Indicador() {
  const [mes, setMes] = useState(false);
  return <Caixa id="c152-kpi"><B id="c152-periodo" t="Switch period" f={() => setMes((x) => !x)} /><KPI label={mes ? "This month" : "This week"} value={mes ? "1,240" : "310"} /></Caixa>;
}
const ROSTO = (cor: string) => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="${cor}"/><circle cx="20" cy="16" r="7" fill="#fff"/><rect x="9" y="26" width="22" height="14" rx="7" fill="#fff"/></svg>`);
function Retratos() {
  return <Caixa id="c152-retratos"><div style={{paddingBlockStart: 40}}><AvatarGroup label="Team">
    <Avatar src={ROSTO("#c9a227")} fallback="AN" alt="Ana Lima" /><Avatar src={ROSTO("#4589d2")} fallback="BR" alt="Bruno Reis" />
    <Avatar src={ROSTO("#3f9b6b")} fallback="CA" alt="Carla Alves" /></AvatarGroup></div></Caixa>;
}
function CodigoRecolhido() {
  return <Caixa id="c152-codigo"><CodeBlock maxLines={3} language="ts">{"const a = 1;\nconst b = 2;\nconst c = 3;\nconst d = 4;\nconst e = 5;"}</CodeBlock></Caixa>;
}
function Abertura() {
  const [k, setK] = useState(0);
  return <Caixa id="c152-abertura"><B id="c152-de-novo" t="Load again" f={() => setK((x) => x + 1)} />
    <Section key={k} variant="hero" reveal eyebrow={<Badge>New</Badge>} title="Build with Aurea" description="Components that read well." actions={<Button variant="primary">Get started</Button>} /></Caixa>;
}
function Rodape() {
  const [ok, setOk] = useState(false);
  return <Caixa id="c152-rodape"><form style={{display: "flex", gap: 8}} onSubmit={(e) => { e.preventDefault(); setOk(true); }}>
    <input className="input" aria-label="Email" defaultValue="me@example.com" style={{flex: 1}} />
    <Button data-teste="c152-assina" type="submit" variant="primary" keepWidth>{ok ? "Done" : "Subscribe"}</Button></form></Caixa>;
}

createRoot(document.getElementById("root")!).render(<StrictMode>
  <AureaProvider theme={q.get("tema") === "dark" ? "dark" : "light"} spriteUrl={SPRITE}>
    <main style={{display: "grid", gap: 32, padding: 24, background: "var(--background)", minHeight: "100vh"}}>
      <Estado /><Fila /><Execucao /><Aprovacao /><Eventos /><Rastro /><Saude /><Uso /><Gasto /><Memoria /><Chamada />
      <Conversa /><Compositor /><EventosNovos /><RastroVivo /><SaudeEscolhida /><GastoLinha /><MemoriaDoCampo /><Indicador />
      <Retratos /><CodigoRecolhido /><Abertura /><Rodape />
      <PararSemEnviar id="parar-no-clique" /><PararSemEnviar id="parar-depois" espera={150} />
      <PararSemEnviar id="enviar-so" parado /><PararSemEnviar id="enviar-e-gerar" parado gera /><PararSemEnviar id="com-anexo" parado anexa />
      <PararSemEnviar id="parar-com-erro" quebra /><PararSemEnviar id="parar-travado" trava />
      <PararSemEnviar id="parar-pergunta" pergunta /><PararSemEnviar id="parar-edita" edita /><PararSemEnviar id="tela-presa" prende={1500} />
      <PararSemEnviar id="parar-na-sombra" onde="sombra" /><PararSemEnviar id="parar-no-quadro" onde="quadro" />
    </main>
  </AureaProvider>
</StrictMode>);
