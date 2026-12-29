// O BANCO DO COMBOBOX (item 9 da verificação de 27/12/2026): a opção escolhida se reconhece pelo `value`, o campo mantém o
// nome com a lista aberta, a etiqueta abre a lista em qualquer lugar e o Esc com a lista fechada não apaga as escolhas.
// Um jeito de lista por `?caso=`; `window.__valores` guarda o que o app recebeu em cada `onValueChange`, com a marca de ser
// (ou não) o mesmo objeto que está na lista daquele desenho. A prova é `tests/visual/combobox-pelo-valor.spec.ts`.
import {StrictMode, useState} from "react";
import {createRoot} from "react-dom/client";
import {
  AureaProvider, Button, Combobox, Dialog, Field, MultiCombobox, Table, Tabs, type ComboboxOption, type ComboboxOptGroup,
} from "@aurea-uds/react";
import {DataGrid} from "@aurea-uds/react/data-grid";
import "@aurea-uds/core/css";

const q = new URLSearchParams(location.search);
const CASO = q.get("caso") ?? "fixa";
const SPRITE = new URL("../../../packages/icons/dist/aurea-icons.svg", location.href).href;

const NOMES = ["Alfa", "Beta", "Gama"];
/** Uma lista NOVA a cada chamada (os mesmos valores, outros objetos). */
const lista = (): ComboboxOption[] => NOMES.map((n) => ({value: n.toLowerCase(), label: n}));
const FIXA = lista();

type Janela = {__valores: {valor: unknown; daLista: boolean}[]; __buscas: string[]; __redesenha?: () => void};
const janela = window as unknown as Janela;
janela.__valores = [];
janela.__buscas = [];
const anota = (items: unknown[], v: unknown) =>
  janela.__valores.push({
    valor: Array.isArray(v) ? v.map((i) => (i as ComboboxOption).value) : ((v as ComboboxOption | null)?.value ?? null),
    // o que acabou de ser escolhido (o último); o que já estava escolhido fica como estava
    daLista: (Array.isArray(v) ? v.slice(-1) : [v]).every((i) => i == null || items.includes(i)),
  });

/** `fixa`: a lista constante — o que já funcionava. `recriada`: a lista escrita no desenho, nova a cada vez. */
function Lista({recriada}: {recriada: boolean}) {
  const [um, setUm] = useState<ComboboxOption | null>(null);
  const [varios, setVarios] = useState<ComboboxOption[]>([]);
  const [n, setN] = useState(0);
  janela.__redesenha = () => setN((x) => x + 1);
  const items = recriada ? lista() : FIXA;
  return (
    <>
      <div data-teste="um"><Combobox label="One letter" items={items} value={um} onValueChange={(v) => { anota(items, v); setUm(v); }} /></div>
      <div data-teste="varios"><MultiCombobox label="Many letters" items={items} value={varios} onValueChange={(v) => { anota(items, v); setVarios(v); }} /></div>
      <span data-teste="desenhos">{n}</span>
    </>
  );
}

/** Busca no servidor: a resposta chega depois e cada uma traz objetos novos. */
function Servidor() {
  const [um, setUm] = useState<ComboboxOption | null>(null);
  const [varios, setVarios] = useState<ComboboxOption[]>([]);
  const [itensUm, setItensUm] = useState(lista);
  const [itensVarios, setItensVarios] = useState(lista);
  const responde = (set: (i: ComboboxOption[]) => void) => (texto: string) => {
    janela.__buscas.push(texto);
    setTimeout(() => set(lista().filter((i) => i.label.toLowerCase().includes(texto.toLowerCase()))), 60);
  };
  return (
    <>
      <div data-teste="um"><Combobox label="One letter" items={itensUm} value={um} searchDelay={0} onSearchChange={responde(setItensUm)} onValueChange={(v) => { anota(itensUm, v); setUm(v); }} /></div>
      <div data-teste="varios"><MultiCombobox label="Many letters" items={itensVarios} value={varios} onInputChange={responde(setItensVarios)} onValueChange={(v) => { anota(itensVarios, v); setVarios(v); }} /></div>
    </>
  );
}

/** A escolha salva, que vem do app com um rótulo antigo, e a lista que chega depois dela. Também sem estado (`defaultValue`). */
function Salva() {
  const [items, setItems] = useState<ComboboxOption[]>([]);
  const [um, setUm] = useState<ComboboxOption | null>({value: "beta", label: "Beta (old)"});
  const [varios, setVarios] = useState<ComboboxOption[]>([{value: "beta", label: "Beta (old)"}]);
  janela.__redesenha = () => setItems(lista());
  return (
    <>
      <div data-teste="um"><Combobox label="One letter" items={items} value={um} onValueChange={(v) => { anota(items, v); setUm(v); }} /></div>
      <div data-teste="varios"><MultiCombobox label="Many letters" items={items} value={varios} onValueChange={(v) => { anota(items, v); setVarios(v); }} /></div>
      <form data-teste="solto" onSubmit={(e) => { e.preventDefault(); (window as unknown as {__form: unknown}).__form = [...new FormData(e.currentTarget)]; }}>
        <Combobox label="Loose one" name="um" items={items} defaultValue={{value: "gama", label: "Gama"}} />
        <MultiCombobox label="Loose many" name="varios" items={items} defaultValue={[{value: "alfa", label: "Alfa"}]} />
        <button type="submit">Send</button>
      </form>
      <Button onClick={() => { setUm(null); setVarios([]); }}>Clear from app</Button>
    </>
  );
}

/** A mesma escolha num objeto só, guardado fora do desenho: o jeito que já funcionava, para comparar. */
const CONSTANTE = {value: "alfa", label: "Alfa"};

/** A escolha escrita NA PRÓPRIA LINHA (objeto novo a cada desenho), com busca no servidor. O app pode recusar (`?recusa=1`). */
function NaLinha() {
  const [id, setId] = useState("alfa");
  const [items, setItems] = useState(lista);
  const [n, setN] = useState(0);
  janela.__redesenha = () => setN((x) => x + 1);
  const nome = (v: string) => NOMES.find((x) => x.toLowerCase() === v)!;
  return (
    <>
      <div data-teste="um">
        <Combobox label="One letter" items={items} value={q.get("fixo") ? CONSTANTE : id ? {value: id, label: nome(id)} : null} searchDelay={0}
          onSearchChange={q.get("local") ? undefined : (t) => { janela.__buscas.push(t); setTimeout(() => setItems(lista().filter((i) => i.label.toLowerCase().includes(t.toLowerCase()))), 60); }}
          onValueChange={(v) => { anota(items, v); if (q.get("recusa")) setN((x) => x + 1); else setId(v?.value ?? ""); }} />
      </div>
      <span data-teste="escolhido">{id}</span><span data-teste="desenhos">{n}</span>
    </>
  );
}

/** O mesmo `value` em dois grupos, e o `value` vazio. */
function Grupos() {
  const grupos = (): ComboboxOptGroup[] => [
    {label: "Recent", items: [{value: "alfa", label: "Alfa"}, {value: "", label: "Nothing"}]},
    {label: "All", items: [{value: "alfa", label: "Alfa"}, {value: "beta", label: "Beta"}]},
  ];
  const [um, setUm] = useState<ComboboxOption | null>(null);
  const [varios, setVarios] = useState<ComboboxOption[]>([]);
  const items = grupos();
  return (
    <>
      <div data-teste="um"><Combobox label="One letter" items={items} value={um} onValueChange={(v) => { anota(items.flatMap((g) => g.items), v); setUm(v); }} /></div>
      <div data-teste="varios"><MultiCombobox label="Many letters" items={items} value={varios} onValueChange={(v) => { anota(items.flatMap((g) => g.items), v); setVarios(v); }} /></div>
    </>
  );
}

/** Os jeitos de dar nome ao campo. Cada um leva `data-teste`; o nome se lê na árvore, com a lista fechada e aberta. */
function Nomes() {
  return (
    <>
      <span id="fora">Outside name</span>
      <div data-teste="um-label"><Combobox label="Own label" items={FIXA} /></div>
      <div data-teste="um-field"><Field label="Field name" hint="pick one"><Combobox items={FIXA} /></Field></div>
      <div data-teste="um-field-name"><Field label="Field with name" name="x"><Combobox items={FIXA} /></Field></div>
      <div data-teste="um-arialabel"><Field label="Ignored"><Combobox aria-label="Aria wins" items={FIXA} /></Field></div>
      <div data-teste="um-labelledby"><Field label="Ignored too"><Combobox aria-labelledby="fora" items={FIXA} /></Field></div>
      <div data-teste="um-proprio-em-field"><Field label="Ignored again" name="z"><Combobox label="Own in named field" items={FIXA} /></Field></div>
      <div data-teste="um-ambos"><Combobox label="Visible" aria-label="Aria over label" items={FIXA} /></div>
      <div data-teste="um-labelledby-label"><Combobox label="Visible 2" aria-labelledby="fora" items={FIXA} /></div>
      <div data-teste="varios-label"><MultiCombobox label="Own label" items={FIXA} /></div>
      <div data-teste="varios-field"><Field label="Field name" hint="pick many"><MultiCombobox items={FIXA} /></Field></div>
      <div data-teste="varios-field-name"><Field label="Field with name" name="y"><MultiCombobox items={FIXA} /></Field></div>
      <div data-teste="varios-arialabel"><Field label="Ignored"><MultiCombobox aria-label="Aria wins" items={FIXA} /></Field></div>
      <div data-teste="varios-labelledby"><Field label="Ignored too"><MultiCombobox aria-labelledby="fora" items={FIXA} /></Field></div>
      <div data-teste="varios-etiqueta"><MultiCombobox label="With chips" items={FIXA} defaultValue={[FIXA[0]!]} /></div>
    </>
  );
}

const marcado = [{value: "alfa", label: "Alfa"}];
const Multi = ({nome}: {nome: string}) => <MultiCombobox aria-label={nome} items={lista()} defaultValue={marcado} />;

// fora do desenho: coluna escrita na linha remonta a célula a cada desenho do app
const COLUNAS = [{id: "pick", header: "Pick", cell: () => <Multi nome="In grid" />}] as never;
/** A etiqueta escolhida dentro de peças que põem uma caixa com `tabindex` em volta, e solta. */
function Etiquetas() {
  const [aba, setAba] = useState("a");
  return (
    <>
      <div data-teste="solta"><Multi nome="Loose" /></div>
      <div data-teste="desligada"><MultiCombobox aria-label="Off" disabled items={FIXA} defaultValue={[FIXA[0]!]} /></div>
      <div data-teste="aba"><Tabs label="Sections" value={aba} onChange={setAba} tabs={[{id: "a", label: "First", content: <Multi nome="In tab" />}, {id: "b", label: "Second", content: "x"}]} /></div>
      <div data-teste="tabela">
        <Table caption="Table"><tbody><tr><td><Multi nome="In table" /></td></tr></tbody></Table>
      </div>
      <div data-teste="grade">
        <DataGrid label="Grid" data={[{id: "r1"}]} columns={COLUNAS} />
      </div>
    </>
  );
}

/** O Esc: dentro de um `Dialog`, no seletor de colunas e na linha dos filtros da `DataGrid`. */
function Esc() {
  const [aberto, setAberto] = useState(true);
  return (
    <>
      <Button onClick={() => setAberto(true)}>Open</Button>
      <Dialog open={aberto} onClose={() => setAberto(false)} title="Pick">
        <div data-teste="dialogo"><MultiCombobox label="In dialog" items={FIXA} defaultValue={[FIXA[0]!, FIXA[1]!]} onValueChange={(v) => anota(FIXA, v)} /></div>
      </Dialog>
      <div data-teste="grade">
        <DataGrid label="Grid" hideableColumns filters={[{column: "nome", label: "Name filter", facet: true}]}
          data={[{id: "1", nome: "Messenger"}, {id: "2", nome: "Analyst"}]}
          columns={[{accessorKey: "nome", header: "Name"}, {accessorKey: "id", header: "Code"}] as never} />
      </div>
    </>
  );
}

const CASOS: Record<string, () => React.ReactNode> = {
  fixa: () => <Lista recriada={false} />, recriada: () => <Lista recriada />, servidor: () => <Servidor />,
  salva: () => <Salva />, linha: () => <NaLinha />, grupos: () => <Grupos />, nomes: () => <Nomes />,
  etiquetas: () => <Etiquetas />, esc: () => <Esc />,
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AureaProvider spriteUrl={SPRITE}>
      <main style={{padding: 24, maxWidth: 420, display: "grid", gap: 16}}>{CASOS[CASO]!()}</main>
    </AureaProvider>
  </StrictMode>,
);
