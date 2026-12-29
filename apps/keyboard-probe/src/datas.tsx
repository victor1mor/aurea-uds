// O BANCO DAS DATAS (o item 12 da verificação da 1.0, 27/12/2026), com o pacote da Aurea desta branch, para a prova
// `tests/visual/datas-ano-e-limpar.spec.ts`: o que a tela mostra, o que o app recebe e o que o formulário envia.
//   • `DateField` controlado e solto — o app escreve o ano CRU (`getFullYear()`), para 26 e 1926 não se confundirem;
//   • `DatePicker` (data e intervalo), começando vazio e começando com data, com o botão "Limpar" do app;
//   • um `DatePicker` com o ano 26, para ver o que o formulário envia;
//   • a hora (`mode="time"`) com o mesmo "Limpar";
//   • o "Other record": um valor NOVO do app sem o foco sair do campo (o 29 de fevereiro);
//   • o "Limpar" com `undefined`, começando com valor e sem, e as peças desligadas no envio nativo do formulário.
// `?locale=pt-BR` (ou `ja-JP`) troca a língua dos `DateField`; `?varredura` mostra só o campo da varredura, que a prova
// remonta por cima de uma data (`window.sobre`); `?volta=<peça>&app=<jeito>` mostra uma peça só, com o app que guarda
// desse jeito (a prova `datas-a-volta-do-app.spec.ts`).
import {StrictMode, Suspense, startTransition, use, useEffect, useState, type FormEvent, type ReactNode} from "react";
import {createPortal, flushSync} from "react-dom";
import {createRoot} from "react-dom/client";
import {AureaProvider, Button, DateField, TimeField, type DateFieldProps} from "@aurea-uds/react";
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

// ── A VOLTA DO APP: uma peça só, e o app que guarda o que ela manda de um jeito (`?app=`) ─────────────────────────────
const PEDIDO = new URLSearchParams(location.search);
const APP = PEDIDO.get("app") ?? "na-hora";
const MINIMO = new Date(2027, 0, 10);

/** O `onChange` do app, do jeito de `?app=`. */
function guardador<T extends Date | string>(set: (v: T | null | undefined) => void, base: T) {
  const depois = (ms: number, d: T | null) => { setTimeout(() => set(d), ms); };
  return (d: T | null) => {
    switch (APP) {
      case "transicao": return startTransition(() => set(d));
      case "await": case "salvando": return depois(60, d);
      // grava na hora e CONFIRMA com a resposta do servidor, 200 ms depois (num objeto novo)
      case "confirma": set(d); return depois(200, d && (d instanceof Date ? new Date(+d) as T : d));
      // o mesmo, guardando `""` no lugar do vazio
      case "confirma-vazio": { const v = (d ?? "") as T; set(v); return depois(200, v); }
      case "involucro": case "salvando-lento": return depois(200, d);
      case "lento": return depois(200, d);
      case "ignora": return;
      case "ignora-nulo": if (d !== null) set(d); return;
      case "minimo": case "limite-relogio": return set(d && new Date(Math.max(+d, +MINIMO)) as T);
      case "minimo-mesmo-objeto": return set(d && +d < +MINIMO ? MINIMO as T : d);
      case "hoje": return set(d ?? new Date(base) as T);
      case "filtro-null": return set(d instanceof Date && d.getFullYear() < 1900 ? null : d);
      case "filtro-undefined": return set(d instanceof Date && d.getFullYear() >= 1900 ? d : undefined);
      case "comercial": return set(typeof d === "string" && d >= "08:00" && d <= "18:00" ? d : undefined);
      case "segundos": return set(d && `${d}:00` as T);
      case "segundos-transicao": return startTransition(() => set(d && `${d}:00` as T));
      default: return set(d);
    }
  };
}

/** O invólucro que ESPELHA o valor num estado, por efeito: o campo recebe a resposta um desenho depois. */
function DataEspelhada({value, onChange, ...resto}: DateFieldProps) {
  const [local, setLocal] = useState(value);
  useEffect(() => setLocal(value), [value]);
  return <DateField {...resto} value={local} onChange={onChange} />;
}

/** O invólucro com estado próprio: guarda na hora, avisa o pai e copia o valor do pai quando ele muda. */
function DataComEstado({value, onChange, ...resto}: DateFieldProps) {
  const [local, setLocal] = useState(value);
  useEffect(() => setLocal(value), [value]);
  return <DateField {...resto} value={local} onChange={(d) => { setLocal(d); onChange?.(d); }} />;
}

function Botoes<T>({set, igual}: {set: (v: T | null | undefined) => void; igual: () => T}) {
  return <>
    <Button variant="secondary" onMouseDown={(e) => e.preventDefault()} onClick={() => set(null)}>Empty, focus stays</Button>
    <Button variant="secondary" onClick={() => set(null)}>Empty with null</Button>
    <Button variant="secondary" onClick={() => set(undefined)}>Empty with undefined</Button>
    <Button variant="secondary" onClick={() => set(igual())}>Undo</Button>
  </>;
}

function VoltaData() {
  const [base] = useState(() => APP.startsWith("minimo") ? new Date(MINIMO) : new Date(2026, 3, 15));
  const [data, setData] = useState<Date | null | undefined>(() => PEDIDO.has("vazio") ? null : base);
  const Peca = APP === "espelho" ? DataEspelhada : APP === "involucro" ? DataComEstado : DateField;
  // "salvando": o app redesenha na hora (com o valor velho, num objeto novo a cada desenho) e guarda depois.
  const [, setSalvando] = useState(0);
  const guarda = guardador<Date>(setData, base);
  // "relogio": o app redesenha a cada 30 ms (um relógio na tela) e cria a data a cada desenho.
  const [, setTique] = useState(0);
  useEffect(() => {
    if (!APP.endsWith("relogio")) return;
    const t = setInterval(() => setTique((n) => n + 1), 30);
    return () => clearInterval(t);
  }, []);
  return <Caso nome="volta" app={texto(data)}>
    <Peca aria-label="Date" name="data" locale={LINGUA} value={APP.startsWith("salvando") || APP.endsWith("relogio") ? data && new Date(+data) : data}
      onChange={(d) => { setSalvando((n) => n + 1); guarda(d); }} />
    <Botoes set={setData} igual={() => new Date(base)} />
  </Caso>;
}

function VoltaHora() {
  const base = APP.startsWith("segundos") ? "14:00:00" : "14:00";
  const [hora, setHora] = useState<string | null | undefined>(base);
  // o relógio (12 ou 24 horas) e a língua trocam com a peça na tela
  const [ciclo, setCiclo] = useState(PEDIDO.has("ciclo") ? Number(PEDIDO.get("ciclo")) as 12 | 24 : undefined);
  const [lingua, setLingua] = useState(LINGUA);
  return <Caso nome="volta" app={String(hora)}>
    <TimeField aria-label="Time" name="data" locale={lingua} hourCycle={ciclo} {...(PEDIDO.has("solto") ? {defaultValue: base} : {value: hora})}
      onChange={guardador<string>(setHora, base)} />
    <Botoes set={setHora} igual={() => base} />
    <Button variant="secondary" onClick={() => setCiclo(ciclo === 24 ? 12 : 24)}>Clock</Button>
    <Button variant="secondary" onClick={() => setLingua(lingua === "pt-BR" ? "en-US" : "pt-BR")}>Language</Button>
  </Caso>;
}

/** Duas contas que vencem no mesmo dia; o app só lê o campo no envio. */
function Contas() {
  const [datas] = useState(() => [new Date(2026, 3, 15), new Date(2026, 3, 15)]);
  const [n, setN] = useState(0);
  return <Caso nome="volta" app={`${n + 1}: ${texto(datas[n])}`}>
    <DateField aria-label="Due" name="data" locale={LINGUA} value={datas[n]} onChange={() => {}} />
    <Button variant="secondary" onClick={() => setN(1 - n)}>Next account</Button>
  </Caso>;
}
/** Começo e fim: o app acerta o fim num EFEITO, para ele nunca ficar antes do começo. */
function Par() {
  const [{de, ate}, setPar] = useState<{de: string | null; ate: string | null}>({de: "08:00", ate: "17:00"});
  useEffect(() => { if (de && ate && ate < de) setPar({de, ate: de}); }, [de, ate]);
  return <Caso nome="volta" app={`${de} ${ate}`}>
    <TimeField aria-label="From" locale={LINGUA} value={de} onChange={(h) => setPar((x) => ({...x, de: h}))} />
    <TimeField aria-label="To" name="data" locale={LINGUA} value={ate} onChange={(h) => setPar((x) => ({...x, ate: h}))} />
  </Caso>;
}

/** A hora do `DatePicker`, que leva o dia junto: o dia de partida é 05/01/2020. */
function VoltaRelogio() {
  const [base] = useState(() => new Date(2020, 0, 5, 10, 45));
  const [data, setData] = useState<Date | null | undefined>(base);
  return <Caso nome="volta" app={data ? `${texto(data)} ${data.getHours()}:${data.getMinutes()}` : String(data)}>
    <DatePicker mode="time" aria-label="Time" name="data" value={data} defaultValue={base} onChange={setData} />
    <Botoes set={setData} igual={() => base} />
  </Caso>;
}
const VOLTA = {data: VoltaData, hora: VoltaHora, contas: Contas, par: Par, picker: VoltaRelogio}[PEDIDO.get("volta") ?? ""];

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

/** `?fora=sombra|quadro`: o campo desenhado noutro documento — dentro de um shadow root, ou num `iframe` (a prova
 *  `datas-no-celular.spec.ts`: a seleção e o foco são os da janela e da raiz da parte, nunca os da página). */
function Fora({onde}: {onde: string}) {
  const [alvo, setAlvo] = useState<Element | DocumentFragment | null>(null);
  const [data, setData] = useState<Date | null>(null);
  const montar = (el: HTMLElement | null) => {
    if (!el || alvo) return;
    if (onde === "sombra") return setAlvo(el.shadowRoot ?? el.attachShadow({mode: "open"}));
    const quadro = document.createElement("iframe");
    quadro.title = "frame";
    el.append(quadro);
    setAlvo(quadro.contentDocument!.body);
  };
  return <main style={{padding: 32}}>
    <div ref={montar} data-teste="fora" />
    {alvo && createPortal(<DateField aria-label="Date" locale={LINGUA} value={data} onChange={setData} />, alvo)}
    <output data-teste="app">{texto(data)}</output>
  </main>;
}
const FORA = new URLSearchParams(location.search).get("fora");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AureaProvider spriteUrl={SPRITE} defaultTheme="light">
      {FORA ? <Fora onde={FORA} /> : VOLTA ? <main style={{padding: 32, maxWidth: 480}}><VOLTA /></main> : VARREDURA ? <Varredura /> : <main style={{display: "grid", gap: 32, padding: 32, maxWidth: 480}}>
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
        <LimpaComUndefined />
        <Desligados />
      </main>}
    </AureaProvider>
  </StrictMode>,
);
