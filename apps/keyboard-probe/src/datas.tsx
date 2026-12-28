// O BANCO DAS DATAS (o item 12 da verificação da 1.0, 27/12/2026), com o pacote da Aurea desta branch, para a prova
// `tests/visual/datas-ano-e-limpar.spec.ts`: o que a tela mostra, o que o app recebe e o que o formulário envia.
//   • `DateField` controlado e solto — o app escreve o ano CRU (`getFullYear()`), para 26 e 1926 não se confundirem;
//   • `DatePicker` (data e intervalo), começando vazio e começando com data, com o botão "Limpar" do app;
//   • um `DatePicker` com o ano 26, para ver o que o formulário envia;
//   • a hora (`mode="time"`) com o mesmo "Limpar";
//   • o "Other record": um valor NOVO do app sem o foco sair do campo (o 29 de fevereiro);
//   • o "Limpar" com `undefined`, começando com valor e sem, e as peças desligadas no envio nativo do formulário.
// `?locale=pt-BR` (ou `ja-JP`) troca a língua dos `DateField`; `?varredura` mostra só o campo da varredura, que a prova
// remonta por cima de uma data (`window.sobre`).
import {StrictMode, Suspense, startTransition, use, useEffect, useState, type FormEvent, type ReactNode} from "react";
import {flushSync} from "react-dom";
import {createRoot} from "react-dom/client";
import {AureaProvider, Button, DateField, Field, Form, TimeField} from "@aurea-uds/react";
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

/** Começa sem valor: o `undefined` do "Limpar" limpa o que foi escolhido na peça. */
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

/** O app que começa SEM valor (`useState<Date>()`) e limpa com `undefined`. */
function SemValor() {
  const [data, setData] = useState<Date>();
  const [hora, setHora] = useState<string>();
  return <>
    <Caso nome="sem-valor" app={texto(data)}>
      <DateField aria-label="Date" name="data" locale={LINGUA} value={data} onChange={(d) => setData(d ?? undefined)} />
      <Button variant="secondary" onClick={() => setData(undefined)}>Clear</Button>
    </Caso>
    <Caso nome="hora-sem-valor" app={String(hora)}>
      <TimeField aria-label="Time" name="data" value={hora} onChange={(h) => setHora(h ?? undefined)} />
      <Button variant="secondary" onClick={() => setHora(undefined)}>Clear</Button>
    </Caso>
  </>;
}

/** O app que soma 1900 ao ano curto por conta própria: o que se digita não pode recomeçar a cada resposta dele. */
function Soma1900() {
  const [data, setData] = useState<Date | null>(null);
  return <Caso nome="soma1900" app={texto(data)}>
    <DateField aria-label="Date" name="data" value={data} onChange={(d) => {
      if (d && d.getFullYear() < 100) { const c = new Date(d); c.setFullYear(d.getFullYear() + 1900); setData(c); }
      else setData(d);
    }} />
  </Caso>;
}

/** `undefined` DEPOIS de um valor é o app limpando: quem começa COM valor, e o intervalo e a hora de quem começa sem. */
function LimpaComUndefined() {
  const [data, setData] = useState<Date | undefined>(() => new Date(2026, 11, 15));
  const [hora, setHora] = useState<string | undefined>("09:45");
  const [dia, setDia] = useState<Date | undefined>(() => new Date(2026, 11, 8));
  const [trecho, setTrecho] = useState<Faixa | undefined>(() => ({from: new Date(2026, 11, 8), to: new Date(2026, 11, 11)}));
  const [relogio, setRelogio] = useState<Date | undefined>(() => new Date(2026, 11, 27, 10, 45));
  const [trechoVazio, setTrechoVazio] = useState<Faixa>();
  const [relogioVazio, setRelogioVazio] = useState<Date>();
  const horas = (d: Date | undefined) => d ? `${d.getHours()}:${d.getMinutes()}` : String(d);
  return <>
    <Caso nome="u-data" app={texto(data)}>
      <DateField aria-label="Date" name="data" value={data} onChange={(d) => setData(d ?? undefined)} />
      <Button variant="secondary" onClick={() => setData(undefined)}>Clear</Button>
    </Caso>
    <Caso nome="u-hora" app={String(hora)}>
      <TimeField aria-label="Time" name="data" value={hora} onChange={(h) => setHora(h ?? undefined)} />
      <Button variant="secondary" onClick={() => setHora(undefined)}>Clear</Button>
    </Caso>
    <Caso nome="u-dia" app={texto(dia)}>
      <DatePicker aria-label="Date" name="data" value={dia} onChange={setDia} />
      <Button variant="secondary" onClick={() => setDia(undefined)}>Clear</Button>
    </Caso>
    <Caso nome="u-trecho" app={faixa(trecho)}>
      <DatePicker range aria-label="Trip" name="data" value={trecho} onChange={setTrecho} />
      <Button variant="secondary" onClick={() => setTrecho(undefined)}>Clear</Button>
    </Caso>
    <Caso nome="u-relogio" app={horas(relogio)}>
      <DatePicker mode="time" aria-label="Time" name="data" value={relogio} onChange={setRelogio} />
      <Button variant="secondary" onClick={() => setRelogio(undefined)}>Clear</Button>
    </Caso>
    <Caso nome="u-trecho-vazio" app={faixa(trechoVazio)}>
      <DatePicker range aria-label="Trip" name="data" value={trechoVazio} onChange={setTrechoVazio} />
      <Button variant="secondary" onClick={() => setTrechoVazio(undefined)}>Clear</Button>
    </Caso>
    <Caso nome="u-relogio-vazio" app={horas(relogioVazio)}>
      <DatePicker mode="time" aria-label="Time" name="data" value={relogioVazio} onChange={setRelogioVazio} />
      <Button variant="secondary" onClick={() => setRelogioVazio(undefined)}>Clear</Button>
    </Caso>
  </>;
}

/** As mesmas peças, desligadas e ligadas, num formulário só: no envio do próprio navegador, só as ligadas vão. */
function Desligados() {
  const dia = new Date(2026, 11, 15), trecho = {from: new Date(2026, 11, 8), to: new Date(2026, 11, 11)}, relogio = new Date(2026, 11, 27, 10, 45);
  return <form data-teste="desligado">
    {[true, false].map((desligado) => {
      const n = desligado ? "desligado" : "ligado";
      return <div key={n}>
        <DateField aria-label={`${n} 1`} name={`${n}-campo-data`} disabled={desligado} defaultValue={dia} />
        <TimeField aria-label={`${n} 2`} name={`${n}-campo-hora`} disabled={desligado} defaultValue="09:45" />
        <DatePicker aria-label={`${n} 3`} name={`${n}-data`} disabled={desligado} defaultValue={dia} />
        <DatePicker range aria-label={`${n} 4`} name={`${n}-intervalo`} disabled={desligado} defaultValue={trecho} />
        <DatePicker mode="time" aria-label={`${n} 5`} name={`${n}-hora`} disabled={desligado} defaultValue={relogio} />
      </div>;
    })}
  </form>;
}

// Outro registro, com um vizinho que carrega por Suspense: o React desenha, joga o desenho fora e desenha de novo.
const DATAS = [new Date(2026, 3, 15), new Date(2027, 7, 20)];
const HORAS = ["09:45", "18:30"];
const detalhes = new Map<number, Promise<string>>();
function detalhe(n: number) {
  if (!detalhes.has(n)) detalhes.set(n, new Promise((ok) => setTimeout(() => ok(`record ${n + 1}`), 300)));
  return detalhes.get(n)!;
}
function Detalhe({n}: {n: number}) { return <p data-teste="detalhe">{use(detalhe(n))}</p>; }
function Registro() {
  const [n, setN] = useState(0);
  return <div data-teste="registro">
    <div data-teste="registro-data"><DateField aria-label="Due" name="due" value={DATAS[n]} /></div>
    <div data-teste="registro-hora"><TimeField aria-label="At" name="at" value={HORAS[n]} /></div>
    <Suspense fallback={<p>loading</p>}><Detalhe n={n} /></Suspense>
    <button type="button" onClick={() => startTransition(() => setN(1))}>Next record</button>
  </div>;
}

/** O erro do servidor num formulário da Aurea, com a hora: o app tira o erro quando o `onChange` chega. */
function ErroDoServidor() {
  const [hora, setHora] = useState(() => new Date(2026, 11, 27, 10, 45));
  const [erros, setErros] = useState<Record<string, string>>({time: "That slot is taken"});
  const [enviado, setEnviado] = useState("");
  return <div data-teste="erro">
    <Form errors={erros} onSubmit={(v) => setEnviado(JSON.stringify(v))}>
      <Field name="time" label="Slot"><DatePicker mode="time" name="time" value={hora} onChange={(d) => { setHora(d); setErros({}); }} /></Field>
      <button type="submit">Save</button>
    </Form>
    <output data-teste="app">{`${hora.getHours()}:${hora.getMinutes()}`}</output>
    <output data-teste="enviado">{enviado}</output>
  </div>;
}

// A VARREDURA: o campo remontado por cima de uma data, para a prova digitar outra em cima.
type Alvo = {vez: number; base: Date; controlado: boolean};
declare global { interface Window { sobre: (ano: number, mes: number, dia: number, controlado: boolean) => void } }
function CampoAlvo({base, controlado}: {base: Date; controlado: boolean}) {
  const [data, setData] = useState<Date | null>(base);
  return <div data-teste="alvo">
    <DateField aria-label="Date" name="data" locale={LINGUA} {...(controlado ? {value: data} : {defaultValue: base})} onChange={setData} />
    <output>{texto(data)}</output>
  </div>;
}
function Varredura() {
  const [alvo, setAlvo] = useState<Alvo | null>(null);
  useEffect(() => {
    window.sobre = (ano, mes, dia, controlado) => flushSync(() => setAlvo((a) => ({vez: (a?.vez ?? 0) + 1, base: new Date(ano, mes - 1, dia), controlado})));
  }, []);
  return alvo && <CampoAlvo key={alvo.vez} base={alvo.base} controlado={alvo.controlado} />;
}
const VARREDURA = new URLSearchParams(location.search).has("varredura");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AureaProvider spriteUrl={SPRITE} defaultTheme="light">
      {VARREDURA ? <Varredura /> : <main style={{display: "grid", gap: 32, padding: 32, maxWidth: 480}}>
        <Campo controlado />
        <Campo controlado={false} />
        <Uma nome="data-vazia" inicio={null} />
        <Uma nome="data-cheia" inicio={new Date(2026, 11, 10)} />
        <Intervalo nome="intervalo-vazio" inicio={null} />
        <Intervalo nome="intervalo-cheio" inicio={{from: new Date(2026, 11, 8), to: new Date(2026, 11, 11)}} />
        <ComUndefined />
        <Antigo />
        <Hora />
        <SemValor />
        <Soma1900 />
        <Registro />
        <ErroDoServidor />
        <LimpaComUndefined />
        <Desligados />
      </main>}
    </AureaProvider>
  </StrictMode>,
);
