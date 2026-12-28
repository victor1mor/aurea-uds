// O BANCO DAS DATAS (o item 12 da verificação da 1.0, 27/12/2026), com o pacote da Aurea desta branch, para a prova
// `tests/visual/datas-ano-e-limpar.spec.ts`: o que a tela mostra, o que o app recebe e o que o formulário envia.
//   • `DateField` controlado e solto — o app escreve o ano CRU (`getFullYear()`), para 26 e 1926 não se confundirem;
//   • `DatePicker` (data e intervalo), começando vazio e começando com data, com o botão "Limpar" do app;
//   • um `DatePicker` com o ano 26, para ver o que o formulário envia;
//   • a hora (`mode="time"`) com o mesmo "Limpar";
//   • o "Other record": um valor NOVO do app sem o foco sair do campo (o 29 de fevereiro).
// `?locale=pt-BR` (ou `ja-JP`) troca a língua dos `DateField`.
import {StrictMode, useState, type FormEvent, type ReactNode} from "react";
import {createRoot} from "react-dom/client";
import {AureaProvider, Button, DateField} from "@aurea-uds/react";
import {DatePicker} from "@aurea-uds/react/calendar";
import "@aurea-uds/core/css";

const SPRITE = new URL("../../../packages/icons/dist/aurea-icons.svg", location.href).href;
const LINGUA = new URLSearchParams(location.search).get("locale") ?? "en-US";
const texto = (d: Date | null | undefined) => d ? `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` : String(d);
type Faixa = {from: Date | undefined; to?: Date};
const faixa = (r: Faixa | null | undefined) => r ? `${texto(r.from)}/${texto(r.to)}` : String(r);

/** O bloco de um caso: a peça dentro de um formulário, o que o app tem e o que o formulário enviou. */
function Caso({nome, app, children}: {nome: string; app: string; children: ReactNode}) {
  const [enviado, setEnviado] = useState("");
  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setEnviado(String(new FormData(e.currentTarget).get("data")));
  };
  return <form data-teste={nome} onSubmit={enviar} style={{display: "grid", gap: 8, justifyItems: "start"}}>
    {children}
    <button type="submit">Send</button>
    <output data-teste="app">{app}</output>
    <output data-teste="enviado">{enviado}</output>
  </form>;
}

function Campo({controlado}: {controlado: boolean}) {
  const [data, setData] = useState<Date | null>(null);
  const [recebido, setRecebido] = useState<string[]>([]);
  return <Caso nome={controlado ? "controlado" : "solto"} app={recebido.join(" ")}>
    <DateField aria-label="Date" name="data" locale={LINGUA} {...(controlado ? {value: data} : null)}
      onChange={(d) => { setData(d); setRecebido((x) => [...x, texto(d)]); }} />
    {/* o `preventDefault` no mouse deixa o foco onde está: o valor novo chega com o ano ainda em digitação */}
    {controlado && <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => setData(new Date(2010, 2, 15))}>Other record</button>}
  </Caso>;
}

function Uma({nome, inicio}: {nome: string; inicio: Date | null}) {
  const [data, setData] = useState<Date | null>(inicio);
  return <Caso nome={nome} app={texto(data)}>
    <DatePicker aria-label="Date" name="data" value={data} onChange={setData} />
    <Button variant="secondary" onClick={() => setData(null)}>Clear</Button>
  </Caso>;
}

function Intervalo({nome, inicio}: {nome: string; inicio: Faixa | null}) {
  const [r, setR] = useState<Faixa | null>(inicio);
  return <Caso nome={nome} app={faixa(r)}>
    <DatePicker range aria-label="Trip" name="data" value={r} onChange={setR} />
    <Button variant="secondary" onClick={() => setR(null)}>Clear</Button>
  </Caso>;
}

/** O `undefined` fica como era: a peça guarda o que foi escolhido nela. */
function ComUndefined() {
  const [data, setData] = useState<Date | undefined>(undefined);
  return <Caso nome="indefinido" app={texto(data)}>
    <DatePicker aria-label="Date" name="data" value={data} onChange={setData} />
    <Button variant="secondary" onClick={() => setData(undefined)}>Clear</Button>
  </Caso>;
}

function Hora() {
  const [hora, setHora] = useState<Date | null>(null);
  return <Caso nome="hora" app={hora ? `${hora.getHours()}:${hora.getMinutes()}` : String(hora)}>
    <DatePicker mode="time" aria-label="Time" name="data" value={hora} onChange={setHora} />
    <Button variant="secondary" onClick={() => setHora(null)}>Clear</Button>
  </Caso>;
}

function Antigo() {
  const d = new Date(2000, 11, 15);
  d.setFullYear(26);
  return <Caso nome="antigo" app={texto(d)}><DatePicker aria-label="Date" name="data" value={d} /></Caso>;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AureaProvider spriteUrl={SPRITE} defaultTheme="light">
      <main style={{display: "grid", gap: 32, padding: 32, maxWidth: 480}}>
        <Campo controlado />
        <Campo controlado={false} />
        <Uma nome="data-vazia" inicio={null} />
        <Uma nome="data-cheia" inicio={new Date(2026, 11, 10)} />
        <Intervalo nome="intervalo-vazio" inicio={null} />
        <Intervalo nome="intervalo-cheio" inicio={{from: new Date(2026, 11, 8), to: new Date(2026, 11, 11)}} />
        <ComUndefined />
        <Antigo />
        <Hora />
      </main>
    </AureaProvider>
  </StrictMode>,
);
