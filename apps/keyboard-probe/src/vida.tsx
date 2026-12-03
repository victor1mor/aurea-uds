// O BANCO DAS PEÇAS COM VIDA (o lote 124, ADR-0096), com o pacote da Aurea desta branch. Na aprovação, a bancada mostrava
// hoje × proposta lado a lado (fora do git); aprovado (*"Aprovo os 7, e o item 8 tambem"*), fica a proposta, para a prova
// `tests/visual/vida.spec.ts` medir: o botão que se transforma, segurar, os números que rolam, o slider elástico, o tema
// que atravessa a tela, o escolhido que desliza e o brilho. `?tema=dark&marca=ember` escolhem o tema e a marca.
import {StrictMode, useState} from "react";
import {createRoot} from "react-dom/client";
import {AureaProvider, Button, IconButton, KPI, SegmentedControl, Slider, Text, ThemeToggle} from "@aurea-uds/react";
import "@aurea-uds/core/css";

const q = new URLSearchParams(location.search);
const SPRITE = new URL("../../../packages/icons/dist/aurea-icons.svg", location.href).href;
if (q.get("marca")) document.documentElement.dataset.brand = q.get("marca")!;

function Publicar() {
  const [e, setE] = useState<"idle" | "busy" | "done">("idle");
  return <Button data-teste="publicar" loading={e === "busy"} leadingIcon={e === "done" ? "check" : undefined}
    trailingIcon={e === "idle" ? "arrow-right" : undefined}
    onPress={() => setE(e === "idle" ? "busy" : e === "busy" ? "done" : "idle")}>
    {e === "idle" ? "Publish" : e === "busy" ? "Publishing" : "Published"}</Button>;
}
function Segurar() {
  const [feito, setFeito] = useState(false);
  return <Button data-teste="segurar" variant="danger-soft" leadingIcon={feito ? "check" : "trash"} holdConfirmed={feito}
    onHoldConfirm={() => setFeito(true)}>{feito ? "Deleted" : "Hold to delete"}</Button>;
}
function Numero() {
  const [v, setV] = useState(9999);
  return <div><KPI data-teste="kpi" label="Revenue" value={"$" + v.toLocaleString("en-US")} />
    <Button data-teste="mais1" variant="secondary" onPress={() => setV(v + 1)}>+1</Button></div>;
}
function Escolha() {
  const [v, setV] = useState("a");
  return <div data-teste="segmento"><SegmentedControl label="Range" value={v} onChange={setV}
    items={[{value: "a", label: "Day"}, {value: "b", label: "Week"}, {value: "c", label: "The whole month"}]} /></div>;
}
function Brilho() {
  const [ativo, setAtivo] = useState(true);
  return <div><Text data-teste="brilho" shimmer={ativo}>{ativo ? "Generating summary" : "Summary ready"}</Text>
    <Button data-teste="parar" variant="secondary" onPress={() => setAtivo(false)}>Stop</Button></div>;
}

createRoot(document.getElementById("root")!).render(<StrictMode>
  <AureaProvider defaultTheme={q.get("tema") === "dark" ? "dark" : "light"} spriteUrl={SPRITE}>
    <main style={{display: "grid", gap: "var(--space-6)", padding: "var(--space-6)", justifyItems: "start"}}>
      <Publicar />
      <Segurar />
      <Numero />
      <div style={{inlineSize: 360}}><Slider label="Volume" defaultValue={40} elastic /></div>
      <div style={{display: "flex", gap: "var(--space-4)"}}>
        <ThemeToggle data-teste="revelar" />
        <ThemeToggle data-teste="eclipse" transition="eclipse" />
        <IconButton data-teste="fantasma" icon="gear" label="Settings" variant="ghost" />
        <Button data-teste="ghost" variant="ghost">Skip</Button>
      </div>
      <Escolha />
      <Brilho />
    </main>
  </AureaProvider>
</StrictMode>);
