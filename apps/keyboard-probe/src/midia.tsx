// O BANCO DA TROCA DE ENDEREÇO (27/12/2026, o item 13 da prontidão da 1.0): o tocador que troca de faixa e a foto que
// troca de endereço, com o pacote da Aurea desta branch. Quem mede é `tests/visual/midia-troca.spec.ts`, que serve o áudio
// (um WAV gerado na prova) e as fotos em `/teste-midia/` — aberto à mão, sem a prova, nada disso chega. `?auto=1` liga o
// `autoPlay`. Os endereços se trocam pelos botões; o "Render again" só redesenha, sem mudar nada.
import {StrictMode, useCallback, useEffect, useRef, useState} from "react";
import {createRoot, hydrateRoot} from "react-dom/client";
import {renderToString} from "react-dom/server";
import {AureaProvider, Avatar, Button, Card, Gallery, Image, MediaPlayer} from "@aurea-uds/react";
import "@aurea-uds/core/css";

const q = new URLSearchParams(location.search);
const SPRITE = new URL("../../../packages/icons/dist/aurea-icons.svg", location.href).href;
const auto = q.get("auto") === "1";

const B = ({t, f, id}: {t: string; f: () => void; id: string}) => <Button data-teste={id} variant="tertiary" size="sm" onPress={f}>{t}</Button>;

function Player() {
  const [faixa, setFaixa] = useState("faixa-a");
  return <div data-teste="player" style={{display: "grid", gap: 8, maxWidth: 480}}>
    <MediaPlayer kind="audio" src={`/teste-midia/${faixa}.wav`} title={faixa} autoPlay={auto} />
    <div style={{display: "flex", gap: 8}}>
      <B id="faixa-b" t="Track B" f={() => setFaixa("faixa-b")} />
      <B id="faixa-ruim" t="Broken track" f={() => setFaixa("ruim")} />
      <B id="faixa-lenta" t="Slow track" f={() => setFaixa("lenta")} />
    </div>
  </div>;
}

/** A troca de áudio para vídeo, com o mesmo tocador; e a troca com um arquivo que demora, ou que não vem. */
function Troca() {
  const [{kind, faixa}, setMidia] = useState<{kind: "audio" | "video"; faixa: string}>({kind: "audio", faixa: "faixa-a"});
  return <div data-teste="troca" style={{display: "grid", gap: 8, maxWidth: 480}}>
    <MediaPlayer kind={kind} src={`/teste-midia/${faixa}.wav`} title="Audio or video" autoPlay={auto} />
    <div style={{display: "flex", gap: 8}}>
      <B id="trocar-kind" t="Audio or video" f={() => setMidia((m) => ({...m, kind: m.kind === "audio" ? "video" : "audio"}))} />
      <B id="kind-lenta" t="Slow video" f={() => setMidia({kind: "video", faixa: "lenta"})} />
      <B id="kind-ruim" t="Broken video" f={() => setMidia({kind: "video", faixa: "ruim"})} />
    </div>
  </div>;
}

/** A legenda que já vem ligada (`<track default>`). */
function Legenda() {
  return <div data-teste="legendas" style={{maxWidth: 480}}>
    <MediaPlayer src="/teste-midia/faixa-a.wav" title="Captions"><track default kind="subtitles" srcLang="en" src="/teste-midia/legenda.vtt" /></MediaPlayer>
  </div>;
}

/** A captura clara com `srcSet`, e a escura. */
function Dupla() {
  return <div data-teste="dupla" style={{width: 200}}>
    <Image src="/teste-midia/boa-1.svg" srcSet="/teste-midia/boa-1.svg 1x, /teste-midia/boa-2x.svg 2x" srcDark="/teste-midia/boa-escuro.svg" alt="Both themes" ratio="1/1" />
  </div>;
}

/** Quantas vezes o `onError` do app é chamado numa montagem comum, e ao montar outra vez o mesmo endereço. */
function Conta() {
  const [vez, setVez] = useState(0);
  const [avisos, setAvisos] = useState(0);
  return <div data-teste="conta" style={{width: 200, display: "grid", gap: 8}}>
    <Image key={vez} src="data:image/png;base64,AAAA" alt="Counted" loading="eager" ratio="1/1" onError={() => setAvisos((n) => n + 1)} />
    <span data-teste="avisos">{avisos}</span>
    <B id="montar" t="Mount again" f={() => setVez((v) => v + 1)} />
  </div>;
}

/** O `ref` do app no tocador. */
function ComRef() {
  const ref = useRef<HTMLVideoElement | null>(null);
  const ligacoes = useRef(0);
  const guardar = useCallback((el: HTMLVideoElement | null) => { ref.current = el; if (el) ligacoes.current++; }, []);
  const [visto, setVisto] = useState("");
  return <div data-teste="com-ref" style={{display: "grid", gap: 8, maxWidth: 480}}>
    <MediaPlayer kind="audio" src="/teste-midia/faixa-a.wav" title="With ref" ref={guardar} />
    <div style={{display: "flex", gap: 8}}>
      <B id="ler-ref" t="Read ref" f={() => setVisto(`${ref.current?.tagName ?? "nothing"} ${ligacoes.current}`)} />
      <span data-teste="ref-visto">{visto}</span>
    </div>
  </div>;
}

/** Várias `<source>`, trocadas com o tocador montado (o app chama `load()`, como o HTML pede). */
function Fontes() {
  const [lista, setLista] = useState(["faixa-a", "faixa-b"]);
  const caixa = useRef<HTMLDivElement>(null);
  const antes = useRef(lista);
  useEffect(() => { if (antes.current === lista) return; antes.current = lista; caixa.current!.querySelector("audio")!.load(); }, [lista]);
  return <div data-teste="fontes" ref={caixa} style={{display: "grid", gap: 8, maxWidth: 480}}>
    <MediaPlayer kind="audio" title="Sources" autoPlay={auto}>
      {lista.map((n) => <source key={n} src={`/teste-midia/${n}.wav`} type="audio/wav" />)}
    </MediaPlayer>
    <div style={{display: "flex", gap: 8}}>
      <B id="primeira-ruim" t="First source broken" f={() => setLista(["ruim-s1", "faixa-b"])} />
      <B id="todas-ruins" t="Every source broken" f={() => setLista(["ruim-s2", "ruim-s3"])} />
    </div>
  </div>;
}

/** A `Image` solta, na moldura e no `Card.Media`: `src` e, se houver, `srcDark`. */
function Foto() {
  const [src, setSrc] = useState<string | undefined>("ruim-1");
  const [escuro, setEscuro] = useState<string | undefined>(undefined);
  const [proprio, setProprio] = useState(false);
  const [n, setN] = useState(0);
  const url = (x: string | undefined) => (x ? `/teste-midia/${x}.svg` : x);
  return <div data-teste="foto" style={{display: "grid", gap: 8, width: 200}}>
    <div data-teste="caixa"><Image src={url(src)} srcDark={url(escuro)} alt="Front" ratio="1/1" fallback={proprio ? <span id="sem-foto">No photo</span> : undefined} /></div>
    <div data-teste="moldura"><Image frame="phone" src={url(src)} srcDark={url(escuro)} alt="Front in a phone" /></div>
    <div data-teste="cartao"><Card><Card.Media><Image src={url(src)} srcDark={url(escuro)} alt="Front in a card" ratio="1/1" /></Card.Media></Card></div>
    <B id="boa" t="Good photo" f={() => setSrc("boa-1")} />
    <B id="ruim" t="Bad photo" f={() => setSrc("ruim-2")} />
    <B id="sem" t="No address" f={() => setSrc(undefined)} />
    <B id="vazio" t="Empty address" f={() => setSrc("")} />
    <B id="escuro-ruim" t="Bad dark" f={() => setEscuro("ruim-escuro")} />
    <B id="escuro-bom" t="Good dark" f={() => setEscuro("boa-escuro")} />
    <B id="proprio" t="App fallback" f={() => setProprio(true)} />
    <B id="de-novo" t={`Render again ${n}`} f={() => setN((x) => x + 1)} />
  </div>;
}

/** Foto de enfeite (`alt=""`): solta, e na galeria com legenda, que manda o `alt` vazio. */
function Enfeite() {
  return <div style={{width: 320, display: "grid", gap: 8}}>
    <div data-teste="enfeite"><Image src="/teste-midia/ruim-enfeite.svg" alt="" ratio="1/1" /></div>
    <div data-teste="enfeite-botao"><Image src="/teste-midia/ruim-botao.svg" alt="" ratio="1/1" fallback={<button type="button">Try the photo again</button>} /></div>
    <div data-teste="sem-alt"><Image src="/teste-midia/ruim-semalt.svg" ratio="1/1" fallback={<button type="button">Send the photo again</button>} /></div>
    <div data-teste="legenda"><Gallery label="With captions" items={[{id: "c1", src: "/teste-midia/ruim-legenda.svg", alt: "Photo 2", caption: "Lobby"}]} /></div>
  </div>;
}

/** O mesmo `id` com endereço novo, como um app que assina de novo o link da foto. */
function Galeria() {
  const [src, setSrc] = useState("ruim-galeria");
  return <div data-teste="galeria" style={{width: 320}}>
    <Gallery label="Photos" items={[{id: "f1", src: `/teste-midia/${src}.svg`, alt: "Photo 1"}]} />
    <B id="galeria-boa" t="Good gallery photo" f={() => setSrc("boa-galeria")} />
  </div>;
}

// A PÁGINA PRONTA DO SERVIDOR (`?ssr=player` ou `?ssr=foto`): um botão põe o HTML do servidor, a mídia carrega (ou falha)
// sem React nenhum, e o outro acende a página.
function FotoDoServidor() {
  return <div data-teste="ssr-foto" style={{width: 200}}>
    <Image src="/teste-midia/ruim-ssr.svg" alt="Broken before" loading="eager" ratio="1/1" />
    <Image src="/teste-midia/boa-1.svg" alt="Good before" loading="eager" ratio="1/1" />
    <Image src="/teste-midia/semmedida.svg" alt="Sizeless" loading="eager" ratio="1/1" />
    <div style={{height: 6000}} />
    <Image src="/teste-midia/boa-escuro.svg" alt="Lazy, not started" ratio="1/1" />
  </div>;
}

/** A foto que falhou antes de acender: o aviso chega ao app, a reserva entra, o retrato cai nas iniciais. */
function AvisosDoServidor() {
  const [reserva, setReserva] = useState("/teste-midia/ruim-reserva.svg");
  const [n, setN] = useState({reserva: 0, comLoad: 0});
  return <div data-teste="ssr-aviso" style={{width: 200, display: "grid", gap: 8}}>
    <Image src={reserva} alt="With a backup" loading="eager" ratio="1/1" onError={() => { setN((v) => ({...v, reserva: v.reserva + 1})); setReserva("/teste-midia/boa-1.svg"); }} />
    <Image src="/teste-midia/ruim-comload.svg" alt="With onLoad" loading="eager" ratio="1/1" onLoad={() => {}} onError={() => setN((v) => ({...v, comLoad: v.comLoad + 1}))} />
    <Image src="/teste-midia/boa-galeria.svg" srcDark="/teste-midia/ruim-escuro-ssr.svg" alt="Dark broken" loading="eager" ratio="1/1" />
    <Avatar src="/teste-midia/ruim-avatar.svg" alt="Ana" fallback="AN" />
    <span data-teste="avisos-reserva">{n.reserva}</span>
    <span data-teste="avisos-load">{n.comLoad}</span>
  </div>;
}

/**
 * A TROCA SEM GESTO (`?sem-gesto=1` ou `=2`): a página troca sozinha, depois de um tempo, sem ninguém clicar — é quando o
 * navegador barra o `autoPlay` com som. 1: vídeo mudo tocando → áudio com som. 2: áudio parado → vídeo mudo com `autoPlay`.
 * 3: vídeo mudo tocando → o mesmo vídeo, outro endereço, com som.
 */
function SemGesto({caso}: {caso: string}) {
  const [depois, setDepois] = useState(false);
  const [antes, setAntes] = useState("");
  const caixa = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const t = setTimeout(() => {
      const m = caixa.current!.querySelector<HTMLMediaElement>("audio, video")!;
      setAntes(`${m.paused ? "parado" : "tocando"} ${m.muted ? "mudo" : "com som"}`);
      setDepois(true);
    }, 2500);
    return () => clearTimeout(t);
  }, []);
  const video = caso === "3" || (caso === "1" ? !depois : depois);
  return <div data-teste="sem-gesto" ref={caixa} style={{maxWidth: 480}}>
    <MediaPlayer kind={video ? "video" : "audio"} src={caso === "3" && depois ? "/teste-midia/faixa-b.wav" : "/teste-midia/faixa-a.wav"} title="No gesture"
      autoPlay={caso !== "2" || depois} muted={caso !== "2" ? !depois : depois ? true : undefined} />
    <span data-teste="antes">{antes}</span>
  </div>;
}

const raiz = document.getElementById("root")!;
const pagina = (conteudo: React.ReactNode) => <StrictMode>
  <AureaProvider spriteUrl={SPRITE}>
    <main style={{padding: 24, display: "grid", gap: 32, maxWidth: 900}}>{conteudo}</main>
  </AureaProvider>
</StrictMode>;

const ssr = q.get("ssr");
const semGesto = q.get("sem-gesto");
if (semGesto) {
  createRoot(raiz).render(pagina(<SemGesto caso={semGesto} />));
} else if (ssr) {
  const arvore = pagina(ssr === "foto" ? <FotoDoServidor /> : ssr === "aviso" ? <AvisosDoServidor /> : <MediaPlayer kind="audio" src="/teste-midia/faixa-a.wav" title="From the server" autoPlay={auto} />);
  const botao = (nome: string, f: () => void) => {
    const b = document.createElement("button"); b.textContent = nome; b.onclick = f; document.body.prepend(b);
  };
  botao("Light up", () => { hydrateRoot(raiz, arvore); });
  botao("Server page", () => { raiz.innerHTML = renderToString(arvore); });
} else {
  createRoot(raiz).render(pagina(<><Player /><Foto /><Galeria /><Troca /><ComRef /><Fontes /><Enfeite /><Legenda /><Dupla /><Conta /></>));
}
