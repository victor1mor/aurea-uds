// O BANCO DA LISTA, DOS GRUPOS DE OPÇÃO E DA BUSCA (29/12/2026, o item 15a da prontidão da 1.0). Cada `?caso=` é um jeito de
// app; quem mede é `tests/visual/opcoes-em-caixas.spec.ts`. O que o app recebeu fica em `window.avisos`.
import {Fragment, StrictMode, startTransition, useEffect, useState, type ReactNode} from "react";
import {createRoot, hydrateRoot} from "react-dom/client";
import {renderToString} from "react-dom/server";
import {AureaProvider, Button, Card, Checkbox, CheckboxGroup, Dialog, Drawer, Field, Form, ListBox, Popover, Radio, RadioGroup,
  SearchField, Stack, type ListBoxItem} from "@aurea-uds/react";
import "@aurea-uds/core/css";

declare global { interface Window { avisos: unknown[] } }
window.avisos = [];
const avisar = (...a: unknown[]) => { window.avisos.push(a.length === 1 ? a[0] : a); };

const q = new URLSearchParams(location.search);
const caso = q.get("caso") ?? "lista";
const SPRITE = new URL("../../../packages/icons/dist/aurea-icons.svg", location.href).href;

// ─── A lista ──────────────────────────────────────────────────────────────────────────────────────────────────────────────
const NOMES = ["Alfa", "Beta", "Gama", "Delta"];
const itensDe = (nomes: string[]): ListBoxItem[] => nomes.map((n) => ({id: n, label: n}));

/** Escolher (clique ou Enter) num item o tira da lista: o app que "arquiva". `?modo=` diz o que mais acontece. */
function Lista() {
  const [nomes, setNomes] = useState(NOMES);
  const [busca, setBusca] = useState("");
  const [desligado, setDesligado] = useState<string | undefined>();
  const modo = q.get("modo") ?? "tirar";
  const itens = itensDe(nomes.filter((n) => n.toLowerCase().includes(busca.toLowerCase())))
    .map((i) => ({...i, disabled: i.id === desligado}));
  return <div style={{display: "grid", gap: 8, width: 260}}>
    <SearchField aria-label="Search names" value={busca} onChange={(e) => setBusca(e.currentTarget.value)} />
    <ListBox label="Names" items={itens} defaultValue={q.get("escolhido") ? [q.get("escolhido")!] : []}
      onAction={(id) => {
        avisar("action", id);
        if (modo === "tirar") setNomes((n) => n.filter((x) => x !== id));
        if (modo === "desligar") setDesligado(id);
      }} />
    <Button data-teste="depois" variant="tertiary">After the list</Button>
  </div>;
}

/** Duas listas com os MESMOS ids, e ids com espaço. */
function DuasListas() {
  const itens = [{id: "Plano anual", label: "Anual", description: "Com fidelidade"},
    {id: "Plano  mensal", label: "Mensal", description: "Sem fidelidade"},
    {id: "Plano\tsemanal", label: "Semanal", description: "Sete dias"}];
  return <div style={{display: "flex", gap: 24}}>
    <ListBox label="First" items={itens} />
    <ListBox label="Second" items={[{title: "Planos", items: itens}]} />
  </div>;
}

// ─── Os grupos ────────────────────────────────────────────────────────────────────────────────────────────────────────────
const Plano = (p: React.ComponentProps<typeof Radio>) => <Stack><Radio {...p} /></Stack>;
const PlanoFixo = () => <div><Radio value="c" label="Fixed" /></div>;
const Item = (p: React.ComponentProps<typeof RadioGroup.Item>) => <div><RadioGroup.Item {...p} /></div>;
const Opcao = (p: React.ComponentProps<typeof Checkbox>) => <Stack><Checkbox {...p} /></Stack>;
const OpcaoFixa = () => <div><Checkbox value="c" label="Fixed" /></div>;

/** A caixa em volta, escolhida por `?caixa=`. */
function embrulhar(caixa: string, filhos: ReactNode) {
  if (caixa === "fragment") return <Fragment>{filhos}</Fragment>;
  if (caixa === "stack") return <Stack>{filhos}</Stack>;
  if (caixa === "div") return <div><section><div>{filhos}</div></section></div>;
  if (caixa === "card") return <Card><Card.Content>{filhos}</Card.Content></Card>;
  return filhos;
}

// Listas, e não `Fragment`: o caso "direto" são filhos diretos de verdade, como os de um `.map()`.
const opcoesDeRadio = () => [
  <Radio key="a" value="a" label="Alpha" onChange={() => avisar("proprio", "a")} />,
  <Radio key="b" value="b" label="Beta" onChange={() => avisar("proprio", "b")} />,
  <Radio key="c" value="c" label="Gamma" />,
];
const opcoesDeCaixa = () => [
  <Checkbox key="a" value="a" label="Alpha" onChange={() => avisar("proprio", "a")} />,
  <Checkbox key="b" value="b" label="Beta" onChange={() => avisar("proprio", "b")} />,
  <Checkbox key="c" value="c" label="Gamma" />,
];

/** `?grupo=radio|caixa&caixa=...&valor=solto|controlado|recusa|tarde|sem&erro=1&desligado=1&exigido=1` */
function Grupo() {
  const radio = q.get("grupo") !== "checkbox";
  const jeito = q.get("valor") ?? "solto";
  const caixa = q.get("caixa") ?? "direto";
  const quem = q.get("quem") ?? "simples";
  const [um, setUm] = useState<string | undefined>("b");
  const [varios, setVarios] = useState<string[]>(["b"]);
  const [n, setN] = useState(0);
  const aplicar = (v: any) => {
    avisar("valor", v);
    if (jeito === "recusa") return;
    const gravar = () => (radio ? setUm(v) : setVarios(v));
    if (jeito === "tarde") setTimeout(gravar, 120); else if (jeito === "transicao") startTransition(gravar); else gravar();
  };
  const filhos = quem === "componente"
    ? (radio
      ? [<Plano key="a" value="a" label="Alpha" onChange={() => avisar("proprio", "a")} />, <Plano key="b" value="b" label="Beta" onChange={() => avisar("proprio", "b")} />, <PlanoFixo key="c" />]
      : [<Opcao key="a" value="a" label="Alpha" onChange={() => avisar("proprio", "a")} />, <Opcao key="b" value="b" label="Beta" onChange={() => avisar("proprio", "b")} />, <OpcaoFixa key="c" />])
    : (radio ? opcoesDeRadio() : opcoesDeCaixa());
  const comuns = {
    label: "Plan",
    name: q.get("nome") === "nao" ? undefined : "plan",
    disabled: q.has("desligado"),
    required: q.has("exigido"),
    error: q.has("erro") ? "Choose one" : undefined,
  };
  const controle = jeito === "controlado" || jeito === "recusa" || jeito === "tarde" || jeito === "transicao";
  return <form data-teste="form" onSubmit={(e) => { e.preventDefault(); avisar("form", [...new FormData(e.currentTarget).entries()]); }}>
    {radio
      ? <RadioGroup {...comuns} {...(controle ? {value: um} : jeito === "sem" ? {} : {defaultValue: "b"})} onValueChange={aplicar}>
          {embrulhar(caixa, filhos)}
        </RadioGroup>
      : <CheckboxGroup {...comuns} {...(controle ? {value: varios} : jeito === "sem" ? {} : {defaultValue: ["b"]})} onValueChange={aplicar}>
          {embrulhar(caixa, filhos)}
        </CheckboxGroup>}
    <Button type="submit">Send</Button>
    <button type="reset" data-teste="zerar">Reset</button>
    <button type="button" data-teste="redesenhar" onClick={() => setN(n + 1)}>Render again {n}</button>
  </form>;
}

/** A opção que aparece depois, por estado do próprio componente do app (o grupo não se redesenha). */
function Tarde() {
  const [aberto, setAberto] = useState(false);
  const [rotulo, setRotulo] = useState("Gamma");
  const [travada, setTravada] = useState(false);
  return <Stack>
    <button type="button" data-teste="mais" onClick={() => setAberto(true)}>More</button>
    <button type="button" data-teste="renomear" onClick={() => setRotulo("Gamma again")}>Rename</button>
    <button type="button" data-teste="travar" onClick={() => setTravada(!travada)}>Lock</button>
    <Radio value="a" label="Alpha" />
    {aberto && <><Radio value="c" label={rotulo} disabled={travada} /><Checkbox value="c" label="Gamma box" /></>}
  </Stack>;
}
function GrupoTarde() {
  const radio = q.get("grupo") !== "checkbox";
  const [travado, setTravado] = useState(false);
  return <>
    {radio
      ? <RadioGroup label="Plan" name="plan" disabled={travado} defaultValue="c" onValueChange={(v) => avisar("valor", v)}><Tarde /></RadioGroup>
      : <CheckboxGroup label="Plan" name="plan" disabled={travado} defaultValue={["c"]} onValueChange={(v) => avisar("valor", v)}><Tarde /></CheckboxGroup>}
    <button type="button" data-teste="grupo-travar" onClick={() => setTravado(!travado)}>Disable group</button>
  </>;
}

/** Grupo dentro de grupo, opção com `disabled` próprio, e ícones no `RadioGroup.Item` embrulhado. */
function Aninhado() {
  return <Stack>
    <RadioGroup label="Outer" name="outer" defaultValue="a" onValueChange={(v) => avisar("fora", v)}>
      <Stack>
        <Radio value="a" label="Outer A" />
        <Radio value="b" label="Outer B" />
        <RadioGroup label="Inner" name="inner" defaultValue="y" onValueChange={(v) => avisar("dentro", v)}>
          <Stack><Radio value="x" label="Inner X" /><Radio value="y" label="Inner Y" /></Stack>
        </RadioGroup>
        <CheckboxGroup label="Extras" defaultValue={["k"]} onValueChange={(v) => avisar("caixas", v)}>
          <Stack><Checkbox value="k" label="Extra K" /></Stack>
        </CheckboxGroup>
      </Stack>
    </RadioGroup>
    <RadioGroup label="Disabled own" name="d" disabled defaultValue="a">
      <Radio value="a" label="Own on" disabled={false} />
      <Stack><Radio value="b" label="Own off" disabled /><Radio value="c" label="Group off" /></Stack>
    </RadioGroup>
    <RadioGroup label="Icons" name="i" defaultValue="a">
      <Stack><RadioGroup.Item value="a" label="Home" icon="house" /></Stack>
      <Item value="b" label="Bell" icon="bell" />
    </RadioGroup>
  </Stack>;
}

/** Dentro de `Field` e `Form` da Aurea: o envio e o erro. */
function NoForm() {
  return <Form onSubmit={(v) => avisar("form", v)}>
    <Field label="Plan" name="plan">
      <RadioGroup label="Plan" defaultValue="a"><Stack><Radio value="a" label="Alpha" /><Radio value="b" label="Beta" /></Stack></RadioGroup>
    </Field>
    <Field label="Extras" name="extras">
      <CheckboxGroup label="Extras" defaultValue={["x"]}><Stack><Checkbox value="x" label="Ex" /><Checkbox value="y" label="Why" /></Stack></CheckboxGroup>
    </Field>
    <Button type="submit">Send</Button>
  </Form>;
}

// ─── A busca ──────────────────────────────────────────────────────────────────────────────────────────────────────────────
/** `?em=dialog|drawer|popover|fora&jeito=solto|controlado|recusa|tarde|acerta|leitura` */
function Busca() {
  const em = q.get("em") ?? "dialog";
  const jeito = q.get("jeito") ?? "solto";
  const [aberta, setAberta] = useState(true);
  const [texto, setTexto] = useState("ana");
  const campo = <div onKeyDown={(e) => { if (e.key === "Escape") avisar("esc-no-app", e.defaultPrevented); }}>
    <SearchField aria-label="Find"
      {...(jeito === "solto" || jeito === "leitura" ? {defaultValue: "ana"} : {value: texto})}
      readOnly={jeito === "leitura"}
      onChange={(e) => {
        const v = e.currentTarget.value;
        avisar("muda", v);
        if (jeito === "controlado") setTexto(v);
        if (jeito === "tarde") setTimeout(() => setTexto(v), 200);
        if (jeito === "acerta") setTexto(v === "" ? "*" : v);
      }} />
    <button type="button" data-teste="valor-do-app" onClick={() => setTexto("ana")}>Restore</button>
  </div>;
  const fechar = (nome: string) => () => { avisar("fechou", nome); setAberta(false); };
  if (em === "fora") return campo;
  if (em === "dialog") return <Dialog open={aberta} title="Search" onClose={fechar("dialog")}>{campo}</Dialog>;
  if (em === "drawer") return <Drawer open={aberta} title="Search" onClose={fechar("drawer")}>{campo}</Drawer>;
  return <Popover trigger={<Button>Open</Button>} title="Search">{campo}</Popover>;
}

const CASOS: Record<string, () => ReactNode> = {
  lista: () => <Lista />, duas: () => <DuasListas />, grupo: () => <Grupo />, tarde: () => <GrupoTarde />,
  aninhado: () => <Aninhado />, form: () => <NoForm />, busca: () => <Busca />,
};
const pagina = <StrictMode><AureaProvider spriteUrl={SPRITE}><main style={{padding: 24}}>{CASOS[caso]()}</main></AureaProvider></StrictMode>;
const raiz = document.getElementById("root")!;
// `?ssr=1`: a página pronta do servidor, que se acende depois de a pessoa já ter mexido nela.
if (q.has("ssr")) {
  const botao = document.createElement("button");
  botao.textContent = "Light up";
  botao.onclick = () => { hydrateRoot(raiz, pagina); };
  document.body.prepend(botao);
  raiz.innerHTML = renderToString(pagina);
} else {
  createRoot(raiz).render(pagina);
}
