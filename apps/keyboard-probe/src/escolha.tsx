// O BANCO DOS CAMPOS DE ESCOLHA COM VIDA (o lote 148, a leva 147 a 152 — o resto dos efeitos do kit), com o pacote da Aurea
// desta branch, para a prova `tests/visual/lote148-escolha.spec.ts` medir: o destaque do rádio que desliza, a etiqueta que
// sai encolhendo, a data que desce quando fica antes, a faixa do intervalo que estica com o mouse, a janela que cresce do
// gatilho, a bolha do slider, a força na ponta, o impulso ao soltar e o selo do segmento. `?tema=dark&marca=ember` escolhem
// o tema e a marca.
import {StrictMode, useState} from "react";
import {createRoot} from "react-dom/client";
import {AureaProvider, Button, ColorPicker, RadioGroup, SegmentedControl, Slider, TagGroup} from "@aurea-uds/react";
import {DatePicker} from "@aurea-uds/react/calendar";
import "@aurea-uds/core/css";

const q = new URLSearchParams(location.search);
const SPRITE = new URL("../../../packages/icons/dist/aurea-icons.svg", location.href).href;
if (q.get("marca")) document.documentElement.dataset.brand = q.get("marca")!;
const DIA = 24 * 3600 * 1000;

function Banco() {
  const [entrega, setEntrega] = useState("normal");
  const [tags, setTags] = useState([{id: "a", label: "Design"}, {id: "b", label: "Code"}, {id: "c", label: "Data"}]);
  const [escolhidas, setEscolhidas] = useState<string[]>([]);
  const [dia, setDia] = useState(new Date(2026, 11, 4));
  const [salvo, setSalvo] = useState<number | null>(null);
  const [plano, setPlano] = useState("monthly");
  return <main style={{display: "grid", gap: 32, padding: 32, maxWidth: 480}}>
    <div data-teste="radio"><RadioGroup label="Delivery" value={entrega} onValueChange={setEntrega}>
      <RadioGroup.Item value="normal" label="Normal" description="5 to 7 days" />
      <RadioGroup.Item value="express" label="Express" description="2 to 3 days" />
      <RadioGroup.Item value="pickup" label="Pick up" description="Same day" /></RadioGroup></div>
    <div data-teste="tags"><TagGroup label="Topics" items={tags} onRemove={(ids) => setTags((x) => x.filter((t) => !ids.includes(t.id)))} /></div>
    <div data-teste="escolher"><TagGroup label="Filters" selectionMode="multiple" items={[{id: "x", label: "Open"}, {id: "y", label: "Closed"}, {id: "z", label: "Draft"}]}
      selectedKeys={escolhidas} onSelectionChange={setEscolhidas} /></div>
    <div data-teste="data"><DatePicker aria-label="Delivery date" value={dia} onChange={setDia} />
      <Button variant="secondary" onClick={() => setDia(new Date(dia.getTime() - DIA))}>Previous day</Button>
      <Button variant="secondary" onClick={() => setDia(new Date(dia.getTime() + DIA))}>Next day</Button></div>
    <div data-teste="intervalo"><DatePicker range aria-label="Trip" /></div>
    <div data-teste="cor"><ColorPicker label="Brand colour" defaultValue="#2f6bff" /></div>
    <div data-teste="slider"><Slider label="Volume" defaultValue={40} onValueCommitted={(v) => setSalvo(v as number)} />
      <output data-teste="salvo">{salvo ?? ""}</output></div>
    <div data-teste="plano"><SegmentedControl label="Billing" value={plano} onChange={setPlano}
      items={[{value: "monthly", label: "Monthly"}, {value: "yearly", label: "Yearly", badge: "Save 20%", selectedBadge: "You save $48"}]} />
      <SegmentedControl label="Price" value={plano} onChange={setPlano}
        items={[{value: "monthly", label: "Monthly", badge: "$59/mo"}, {value: "yearly", label: "Yearly", badge: "$708/yr", selectedBadge: "$564/yr", rollingBadge: true}]} /></div>
  </main>;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AureaProvider spriteUrl={SPRITE} defaultTheme={q.get("tema") === "dark" ? "dark" : "light"}>
      <Banco />
    </AureaProvider>
  </StrictMode>,
);
