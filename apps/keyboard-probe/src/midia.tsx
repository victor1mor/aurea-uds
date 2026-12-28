// O BANCO DA TROCA DE ENDEREÇO (27/12/2026, o item 13 da prontidão da 1.0): o tocador que troca de faixa e a foto que
// troca de endereço, com o pacote da Aurea desta branch. Quem mede é `tests/visual/midia-troca.spec.ts`, que serve o áudio
// (um WAV gerado na prova) e as fotos em `/teste-midia/` — aberto à mão, sem a prova, nada disso chega. `?auto=1` liga o
// `autoPlay`. Os endereços se trocam pelos botões; o "Render again" só redesenha, sem mudar nada.
import {StrictMode, useState} from "react";
import {createRoot} from "react-dom/client";
import {AureaProvider, Button, Gallery, Image, MediaPlayer} from "@aurea-uds/react";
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

/** A `Image` solta: `src` e, se houver, `srcDark`. */
function Foto() {
  const [src, setSrc] = useState("ruim-1");
  const [escuro, setEscuro] = useState<string | undefined>(undefined);
  const [n, setN] = useState(0);
  return <div data-teste="foto" style={{display: "grid", gap: 8, width: 200}}>
    <div data-teste="caixa"><Image src={`/teste-midia/${src}.svg`} srcDark={escuro && `/teste-midia/${escuro}.svg`} alt="Front" ratio="1/1" /></div>
    <div data-teste="moldura"><Image frame="phone" src={`/teste-midia/${src}.svg`} srcDark={escuro && `/teste-midia/${escuro}.svg`} alt="Front in a phone" /></div>
    <B id="boa" t="Good photo" f={() => setSrc("boa-1")} />
    <B id="ruim" t="Bad photo" f={() => setSrc("ruim-2")} />
    <B id="escuro-ruim" t="Bad dark" f={() => setEscuro("ruim-escuro")} />
    <B id="escuro-bom" t="Good dark" f={() => setEscuro("boa-escuro")} />
    <B id="de-novo" t={`Render again ${n}`} f={() => setN((x) => x + 1)} />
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

createRoot(document.getElementById("root")!).render(<StrictMode>
  <AureaProvider spriteUrl={SPRITE}>
    <main style={{padding: 24, display: "grid", gap: 32, maxWidth: 900}}>
      <Player /><Foto /><Galeria />
    </main>
  </AureaProvider>
</StrictMode>);
