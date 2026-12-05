// AS PEÇAS DO BANCO DOS AVISOS E DAS JANELAS (o lote 150, o 1.0-G, a onda 3). Cada uma com o botão que provoca a troca que
// o lote anima: a gaveta com alturas, o cartão de prévia seguido, a linha do aviso que sai e a cascata do "lidas", o
// conteúdo que se revela, a pilha de avisos, o balão da dica que muda de tamanho, o anel dos dias, a barra de anúncios, o
// aviso de cookies que vira painel e o círculo que enche. Usado pelo banco `avisos-janelas.html` (a prova da CI) e pela
// bancada do lote (fora do git), que monta este mesmo arquivo com o pacote de antes e com o de agora.
import {useEffect, useState} from "react";
import {
  Banner, Button, DataState, Drawer, HoverCard, NotificationCenter, ProgressCircle, Skeleton, Tooltip, useToast,
  type NotificationItem,
} from "@aurea-uds/react";

const Secao = ({id, titulo, children}: {id: string; titulo: string; children: React.ReactNode}) =>
  <section data-teste={id} style={{display: "grid", gap: 12, padding: 16, maxWidth: 560}}><h3 style={{margin: 0}}>{titulo}</h3>{children}</section>;

export function Gaveta() {
  const [folha, setFolha] = useState(false);
  const [lado, setLado] = useState(false);
  return <Secao id="gaveta" titulo="Drawer">
    <div style={{display: "flex", gap: 8}}>
      <Button variant="secondary" onPress={() => setFolha(true)}>Open sheet</Button>
      <Button variant="secondary" onPress={() => setLado(true)}>Open side drawer</Button>
    </div>
    <Drawer open={folha} onClose={() => setFolha(false)} title="Filters" snapPoints={[0.4, 0.85]}>
      <p>Drag the handle: the sheet stops at 40% and at 85% of the screen.</p>
      {Array.from({length: 12}, (_, i) => <p key={i}>Line {i + 1}</p>)}
    </Drawer>
    <Drawer open={lado} onClose={() => setLado(false)} side="right" title="Details"><p>Pull it inward: it gives a little.</p></Drawer>
  </Secao>;
}

export function Cartoes() {
  const card = (nome: string) => <HoverCard trigger={<a href="#" data-pessoa={nome}>{nome}</a>}><strong>{nome}</strong><p>Product designer</p></HoverCard>;
  return <Secao id="cartoes" titulo="HoverCard"><p style={{display: "flex", gap: 24}}>{card("Ana")}{card("Bruno")}{card("Carla")}</p></Secao>;
}

const AVISOS: NotificationItem[] = [
  {id: "a", title: "Ana commented", description: "Looks good to me", time: "2m"},
  {id: "b", title: "Build finished", description: "main · 3 min", time: "5m"},
  {id: "c", title: "Bruno invited you", time: "1h"},
  {id: "d", title: "Weekly report ready", time: "3h"},
];
export function Avisos() {
  const [itens, setItens] = useState(AVISOS);
  return <Secao id="avisos" titulo="NotificationCenter">
    <div style={{display: "flex", gap: 8, flexWrap: "wrap"}}>
      <Button variant="secondary" size="sm" onPress={() => setTimeout(() => setItens((l) => l.filter((i) => i.id !== "b" && i.id !== "c")), 1500)}>Remove two in a moment</Button>
      <Button variant="secondary" size="sm" onPress={() => setItens(AVISOS)}>Reset</Button>
    </div>
    <NotificationCenter items={itens} onMarkAllRead={() => setItens((l) => l.map((i) => ({...i, read: true})))} />
  </Secao>;
}

export function Esqueleto() {
  const [carregando, setCarregando] = useState(true);
  const [estado, setEstado] = useState<"loading" | undefined>("loading");
  return <Secao id="esqueleto" titulo="Skeleton and DataState">
    <div style={{display: "flex", gap: 8}}>
      <Button variant="secondary" size="sm" onPress={() => { setCarregando((c) => !c); setEstado((e) => (e ? undefined : "loading")); }}>Toggle loading</Button>
    </div>
    <div data-teste="esqueleto-solto"><Skeleton isLoading={carregando} height="1rem"><p style={{margin: 0}}>The report is ready. It has three sections, two charts and a long summary that wraps onto a second line.</p></Skeleton></div>
    <DataState state={estado} data-teste="regiao"><p style={{margin: 0}}>Twelve projects</p><p style={{margin: 0}}>Updated a minute ago</p><p style={{margin: 0}}>Three need review</p></DataState>
  </Secao>;
}

export function Pilha() {
  const avisos = useToast();
  return <Secao id="pilha" titulo="Toast stack">
    <Button variant="secondary" onPress={() => ["Saved", "Copied", "Sent"].forEach((t, i) => setTimeout(() => avisos.add({title: t, description: "Just now", timeout: 0}), i * 120))}>Add three</Button>
  </Secao>;
}

export function Dica() {
  const [copiado, setCopiado] = useState(false);
  // a tecla "c" troca o texto com a dica aberta (o mouse continua em cima do botão)
  useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key === "c") setCopiado((x) => !x); }; addEventListener("keydown", f); return () => removeEventListener("keydown", f); }, []);
  return <Secao id="dica" titulo="Tooltip">
    <Tooltip content={copiado ? "Copied to the clipboard" : "Copy"}>
      <Button variant="secondary" onPress={() => setCopiado((c) => !c)}>Copy link</Button>
    </Tooltip>
  </Secao>;
}

export function Faixas() {
  const [dias, setDias] = useState(9);
  const [ate] = useState(() => Date.now() + (2 * 86400 + 5 * 3600 + 12 * 60) * 1000);
  return <Secao id="faixas" titulo="Banner">
    <div data-teste="teste-gratis"><Banner variant={dias <= 3 ? "warning" : "info"} progress={{value: dias, max: 14, label: "Trial days left"}} title={`${dias} days left in your Pro trial`}>Add a payment method to keep your seats.</Banner></div>
    <Button variant="secondary" size="sm" onPress={() => setDias((d) => Math.max(0, d - 2))}>Two days later</Button>
    <div data-teste="anuncios"><Banner variant="info" interval={3000} messages={["Version 2 is out — see what changed.", "Join the live demo on Thursday.", "Docs now have a search with suggestions and a much longer line that wraps."]} /></div>
    <div data-teste="contagem"><Banner variant="success" title="Launch week" countdown={ate}>The sale ends in</Banner></div>
  </Secao>;
}

export function Cookies() {
  return <Secao id="cookies" titulo="Cookie consent">
    <Banner variant="consent" preferences="inline" categories={[
      {id: "needed", label: "Necessary", description: "Sign-in and security.", required: true},
      {id: "stats", label: "Statistics", description: "How the site is used."},
      {id: "ads", label: "Marketing", description: "Ads on other sites."},
    ]}>We use cookies to keep you signed in and to understand how the site is used.</Banner>
  </Secao>;
}

export function Circulo() {
  const [mostra, setMostra] = useState(false);
  const [valor, setValor] = useState(40);
  return <Secao id="circulo" titulo="ProgressCircle">
    <div style={{display: "flex", gap: 8}}>
      <Button variant="secondary" size="sm" onPress={() => setMostra((m) => !m)}>Show</Button>
      <Button variant="secondary" size="sm" onPress={() => setValor((v) => (v >= 90 ? 40 : v + 25))}>More</Button>
    </div>
    {mostra && <div style={{display: "flex", gap: 16}}><ProgressCircle size="lg" value={valor} tone={valor >= 80 ? "danger" : "brand"} label="Storage" /></div>}
  </Secao>;
}

export function TodasAsPecas() {
  return <div style={{display: "grid", gap: 8}}><Gaveta /><Cartoes /><Avisos /><Esqueleto /><Pilha /><Dica /><Faixas /><Cookies /><Circulo /></div>;
}
