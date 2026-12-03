// O BANCO DO CONTEÚDO COM VIDA (o lote 138a, o 1.0-G, a onda 3), com o pacote da Aurea desta branch. Na aprovação, a
// bancada mostrava hoje × proposta lado a lado (fora do git); aprovado, fica a proposta, para a prova
// `tests/visual/lote138a-conteudo.spec.ts` medir: o selo, o retrato, o grupo, o cartão, o carrossel, o player, a conversa,
// a faixa da caixa de mensagem, o código recolhido e a galeria. `?tema=dark&marca=ember` escolhem o tema e a marca.
// As fotos são desenhos no próprio endereço (nenhum arquivo de fora); a foto que DEMORA vem de `/teste-138a/`, que a prova
// atende com atraso (aberto à mão, ela não chega e o retrato mostra as iniciais).
import {StrictMode, useState, type CSSProperties} from "react";
import {createRoot} from "react-dom/client";
import {AureaProvider, Avatar, AvatarGroup, Badge, Button, Card, Carousel, CodeBlock, Gallery, MediaPlayer, MessageComposer,
  MessageList, type ChatMessage, type ComposerReply} from "@aurea-uds/react";
import "@aurea-uds/core/css";

const q = new URLSearchParams(location.search);
const SPRITE = new URL("../../../packages/icons/dist/aurea-icons.svg", location.href).href;
if (q.get("marca")) document.documentElement.dataset.brand = q.get("marca")!;

const CORES = ["#3b6fd8", "#d8553b", "#3bd87a", "#b33bd8", "#d8c13b", "#3bc6d8"];
const foto = (n: number) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="120"><rect width="160" height="120" fill="${CORES[n % CORES.length]}"/><circle cx="80" cy="60" r="30" fill="#fff8"/></svg>`)}`;
const B = ({t, f, id}: {t: string; f: () => void; id: string}) => <Button data-teste={id} variant="tertiary" size="sm" onPress={f}>{t}</Button>;

function Selo() {
  const SIT = ["Draft", "In review", "Published"];
  const [i, setI] = useState(0);
  const [n, setN] = useState(8);
  const [avisos, setAvisos] = useState(3);
  return <div data-teste="selo" style={{display: "grid", gap: 12}}>
    <div style={{display: "flex", gap: 12, alignItems: "center"}}>
      <Badge tone="info">{SIT[i]}</Badge>
      <Badge count={n} tone="danger" emphasis="solid" />
      <Badge anchor="top-end" count={avisos} tone="danger" emphasis="solid"><Button variant="secondary">Inbox</Button></Badge>
    </div>
    <div style={{display: "flex", gap: 8}}>
      <B id="trocar" t="Change the text" f={() => setI((x) => (x + 1) % SIT.length)} />
      <B id="mais7" t="Count +7" f={() => setN((x) => x + 7)} />
      <B id="avisos" t="Toggle the alerts" f={() => setAvisos((x) => (x ? 0 : 3))} />
    </div>
  </div>;
}
function Retrato() {
  const [v, setV] = useState(0);
  return <div data-teste="retrato" style={{display: "flex", gap: 12, alignItems: "center"}}>
    <Avatar src={v === 0 ? foto(1) : `/teste-138a/foto-${v}.svg`} alt="Ana" fallback="AN" size="lg" />
    <B id="foto" t="Change the photo" f={() => setV((x) => x + 1)} />
  </div>;
}
const PESSOAS = ["Ana", "Bruno", "Carla", "Davi", "Elisa", "Fabio"];
function Grupo() {
  const [quem, setQuem] = useState(PESSOAS.slice(0, 3));
  return <div data-teste="grupo" style={{display: "flex", gap: 12, alignItems: "center"}}>
    <AvatarGroup max={4} label="Team">{quem.map((p, i) => <Avatar key={p} src={foto(i)} alt={p} fallback={p.slice(0, 2)} />)}</AvatarGroup>
    <B id="entra" t="Add a person" f={() => setQuem((x) => { const p = PESSOAS.find((y) => !x.includes(y)); return p ? [...x, p] : x; })} />
    <B id="sai" t="Remove the second" f={() => setQuem((x) => x.filter((_, i) => i !== 1))} />
  </div>;
}
function Cartao() {
  return <div data-teste="cartao" style={{maxWidth: 300}}>
    <Card variant="interactive" render={<a href="#c" onClick={(e) => e.preventDefault()} />}>
      <Card.Media><img src={foto(2)} alt="" style={{aspectRatio: "16/9", objectFit: "cover"}} /></Card.Media>
      <Card.Header><Card.Title>March report</Card.Title><Card.Description>Ready to review.</Card.Description></Card.Header>
    </Card>
  </div>;
}
function Carrossel() {
  return <div data-teste="carrossel" style={{maxWidth: 520}}>
    <Carousel label="Product photos" style={{"--carousel-slide": "70%"} as CSSProperties}>{[0, 1, 2, 3].map((i) => <img key={i} src={foto(i)} alt={`Photo ${i + 1}`} style={{display: "block", width: "100%", aspectRatio: "4/3"}} />)}</Carousel>
  </div>;
}
function Player() {
  const [i, setI] = useState(0);
  return <div data-teste="player" style={{display: "grid", gap: 8, maxWidth: 480}}>
    <MediaPlayer src={`/teste-138a/clip-${i}.webm`} title={i ? "Lesson 2 — Colors" : "Lesson 1 — Start"} subtitle="Sample course" />
    <B id="proximo" t="Next video" f={() => setI((x) => (x + 1) % 2)} />
  </div>;
}
let seq = 10;
function Conversa() {
  const [msgs, setMsgs] = useState<ChatMessage[]>([{id: "1", body: "Is the report out?", author: "Ana", direction: "in", time: "09:01"}]);
  return <div data-teste="conversa" style={{display: "grid", gap: 8, maxWidth: 480}}>
    <div style={{height: 220, overflow: "auto"}}><MessageList label="Chat with Ana" messages={msgs} /></div>
    <B id="mandar" t="Send one" f={() => setMsgs((m) => [...m, {id: String(++seq), body: "Here it is.", author: "Me", direction: "out", time: "09:02"}])} />
  </div>;
}
function Compositor() {
  const [resp, setResp] = useState<ComposerReply | null>(null);
  return <div data-teste="compositor" style={{display: "grid", gap: 8, maxWidth: 480}}>
    <MessageComposer label="Message" onSend={() => setResp(null)} replyTo={resp} onCancelReply={() => setResp(null)} />
    <B id="responder" t="Reply to Ana" f={() => setResp(resp ? null : {id: "1", author: "Ana", body: "Is the report out?"})} />
  </div>;
}
const CODIGO = Array.from({length: 14}, (_, i) => `const line${i} = "value ${i}";`).join("\n");
function Codigo() {
  return <div data-teste="codigo" style={{maxWidth: 560}}><CodeBlock language="tsx" maxLines={4}>{CODIGO}</CodeBlock></div>;
}
function Galeria() {
  return <div data-teste="galeria" style={{width: 800}}>
    <Gallery label="Photos" ratio="16/9" minTileWidth={200} items={[0, 1, 2, 3].map((i) => ({id: `f${i}`, src: foto(i), alt: `Photo ${i + 1}`}))} />
  </div>;
}

createRoot(document.getElementById("root")!).render(<StrictMode>
  <AureaProvider defaultTheme={q.get("tema") === "dark" ? "dark" : "light"} spriteUrl={SPRITE}>
    <main style={{padding: 24, display: "grid", gap: 32, maxWidth: 900}}>
      <Selo /><Retrato /><Grupo /><Cartao /><Carrossel /><Player /><Conversa /><Compositor /><Codigo /><Galeria />
    </main>
  </AureaProvider>
</StrictMode>);
