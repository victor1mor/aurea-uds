// Os casos da auditoria do item 8 (27/12/2026), um por `?caso=`: o que o `Form` entrega com o controle embrulhado pelo
// app, repetido, desligado, trocado, carregando ou com o erro escrito na própria linha.
import {useEffect, useMemo, useRef, useState, type ComponentProps, type ReactNode, type Ref} from "react";
import {
  Button, Checkbox, CheckboxGroup, ColorArea, ColorField, ColorPicker, Combobox, DateField, Field, FileInput, Form, Input,
  InputGroup, InputGroupAddon, ListBox, NumberField, OTPField, PasswordField, Radio, RadioGroup, Range, SearchField, SegmentedControl, Select, Slider,
  MultiCombobox, Stack, Switch, TagGroup, Textarea, TimeField, Toggle,
} from "@aurea-uds/react";
import {createPortal} from "react-dom";
import {DatePicker} from "@aurea-uds/react/calendar";

const q = new URLSearchParams(location.search);
const CIDADES = [{value: "sp", label: "Sao Paulo"}, {value: "rj", label: "Rio"}];
const FRUTAS = [{value: "apple", label: "Apple"}, {value: "banana", label: "Banana"}];
const DIA = new Date(2026, 11, 27);

type Mundo = {__envios?: string[]; __avisos?: unknown[]};
const avisar = (...x: unknown[]) => { ((window as unknown as Mundo).__avisos ||= []).push(x); };
const guardar = (v: Record<string, unknown>) => {
  ((window as unknown as Mundo).__envios ||= []).push(JSON.stringify(v, (_, x) => (x === undefined ? "__undefined__" : x)));
};

/** Um `Form` com o botão de enviar; `?erros=a,b` liga o erro do servidor nesses nomes. */
function Caso({children, erros}: {children: ReactNode; erros?: Record<string, string>}) {
  const pedidos = q.get("erros")?.split(",");
  const [fixos] = useState(() => erros ?? (pedidos ? Object.fromEntries(pedidos.map((n) => [n, `server: ${n}`])) : undefined));
  return <Form errors={fixos} onSubmit={guardar}>{children}<Button type="submit">Send</Button></Form>;
}
const T = ({id, children}: {id: string; children: ReactNode}) => <div data-teste={id}>{children}</div>;

const MinhaCaixa = (p: ComponentProps<typeof Checkbox>) => <Checkbox {...p} />;
const MinhaChave = (p: ComponentProps<typeof Switch>) => <Switch {...p} />;
const MeuCampo = () => <Input defaultValue="txt" />;
const MeuNumero = () => <NumberField defaultValue={2} />;
const MeuCombo = () => <Combobox label="wrapped" items={FRUTAS} defaultValue={FRUTAS[0]} />;
const MeuMulti = () => <MultiCombobox label="wrapped many" items={FRUTAS} defaultValue={[FRUTAS[1]!]} />;
const MeuCodigo = () => <OTPField length={3} defaultValue="123" />;
const MeuComboVazio = () => <Combobox label="empty" items={FRUTAS} />;
const MeuMultiVazio = () => <MultiCombobox label="empty many" items={FRUTAS} />;

// como um app embrulha: as props que chegam seguem para a peça
type Repasse = Record<string, unknown>;
const MeuRadio = (p: Repasse) => <RadioGroup {...p} label="mine r"><Radio value="a" label="ra" /><Radio value="b" label="rb" /></RadioGroup>;
const MeuGrupo = (p: Repasse) => <CheckboxGroup {...p} label="mine g" defaultValue={["y"]}><Checkbox value="x" label="gx" /><Checkbox value="y" label="gy" /></CheckboxGroup>;
const MinhaCor = (p: Repasse) => <ColorField {...p} defaultValue="#ff0000" />;
const MeuSeletor = (p: Repasse) => <ColorPicker {...p} label="mine p" defaultValue="#00ff00" />;
const MinhaEntrada = (p: Repasse) => <InputGroup {...p}><InputGroupAddon>@</InputGroupAddon><Input defaultValue="g" /></InputGroup>;

/** O grupo, a cor e a entrada embrulhados, com o erro do servidor: mudar apaga a frase e o valor é o da tela. */
function MeusGrupos() {
  return <Caso>
    <T id="radio"><Field label="h" name="radio"><MeuRadio /></Field></T>
    <T id="grupo"><Field label="i" name="grupo"><MeuGrupo /></Field></T>
    <T id="cor"><Field label="j" name="cor"><MinhaCor /></Field></T>
    <T id="seletor"><Field label="k" name="seletor"><MeuSeletor /></Field></T>
    <T id="entrada"><Field label="l" name="entrada"><MinhaEntrada /></Field></T>
  </Caso>;
}

function MeusControles() {
  return <Caso>
    <Field label="a" name="campo"><MeuCampo /></Field>
    <Field label="b" name="numero"><MeuNumero /></Field>
    <Field label="c" name="combo"><MeuCombo /></Field>
    <Field label="d" name="multi"><MeuMulti /></Field>
    <Field label="e" name="codigo"><MeuCodigo /></Field>
    <Field label="f" name="comboVazio"><MeuComboVazio /></Field>
    <Field label="g" name="multiVazio"><MeuMultiVazio /></Field>
  </Caso>;
}

function NomeDoSelect() {
  return <Caso>
    <T id="cidade"><Field label="City" name="cidade">
      <Select items={CIDADES} placeholder="Pick" onChange={(e) => avisar("select", (e.target as {name?: string}).name, e.target.value)} />
    </Field></T>
  </Caso>;
}

function GrupoForaDeOrdem() {
  const [fase, setFase] = useState<"a" | "b" | "fora">("a");
  return <Caso>
    <T id="grupo"><Field label="Extras" name="extras">
      {fase === "a" ? <CheckboxGroup key="a" label="Items" defaultValue={["x"]}><Checkbox value="x" label="X" /><Checkbox value="y" label="Y" /></CheckboxGroup>
        : fase === "b" ? <CheckboxGroup key="b" label="Items" defaultValue={["z"]}><Checkbox value="z" label="Z" /></CheckboxGroup>
        : <span>gone</span>}
    </Field></T>
    <Button onClick={() => setFase("b")}>Swap</Button>
    <Button onClick={() => setFase("fora")}>Remove</Button>
    <Button onClick={() => setFase("a")}>Bring back</Button>
    <Button type="reset">Reset</Button>
  </Caso>;
}

function RadioComErro() {
  return <Caso>
    <T id="radio"><Field label="Plan" name="plano">
      <RadioGroup label="Kind" error="Pick one"><Radio value="a" label="A" /></RadioGroup>
    </Field></T>
  </Caso>;
}

function OpcaoDescrita() {
  return <Caso>
    <span id="d-radio">radio own text</span><span id="d-caixa">box own text</span>
    <T id="radio"><Field label="Plan" name="plano">
      <RadioGroup label="Kind"><Radio value="a" label="A" aria-describedby="d-radio" /></RadioGroup>
    </Field></T>
    <T id="grupo"><Field label="Extras" name="extras">
      <CheckboxGroup label="Items"><Checkbox value="x" label="X" aria-describedby="d-caixa" /></CheckboxGroup>
    </Field></T>
  </Caso>;
}

function MesmoNome() {
  return <Caso>
    <Field label="On" name="doc"><Input defaultValue="vivo" /></Field>
    <Field label="Off" name="doc"><Input defaultValue="morto" disabled /></Field>
    <Field label="On box" name="ok"><Checkbox label="yes" defaultChecked /></Field>
    <Field label="Off box" name="ok"><Checkbox label="no" disabled /></Field>
  </Caso>;
}

function campos(sufixo: string, desligado: boolean) {
  const d = desligado || undefined;
  return <>
    <Field label="input" name={`input${sufixo}`}><Input defaultValue="a" disabled={d} /></Field>
    <Field label="number" name={`numero${sufixo}`}><NumberField defaultValue={1} disabled={d} /></Field>
    <Field label="otp" name={`otp${sufixo}`}><OTPField length={2} defaultValue="12" disabled={d} /></Field>
    <Field label="range" name={`faixa${sufixo}`}><Range defaultValue={1} disabled={d} /></Field>
    <Field label="slider" name={`deslizante${sufixo}`}><Slider label="S" defaultValue={1} disabled={d} /></Field>
    <Field label="color" name={`cor${sufixo}`}><ColorField defaultValue="#ff0000" disabled={d} /></Field>
    <Field label="picker" name={`seletor${sufixo}`}><ColorPicker label="Brand" defaultValue="#ff0000" disabled={d} /></Field>
    <Field label="combo" name={`combo${sufixo}`}><Combobox label="c" items={FRUTAS} defaultValue={FRUTAS[0]} disabled={d} /></Field>
    <Field label="select" name={`select${sufixo}`}><Select items={CIDADES} defaultValue="sp" disabled={d} /></Field>
    <Field label="group" name={`entrada${sufixo}`}><InputGroup disabled={d}><InputGroupAddon>@</InputGroupAddon><Input defaultValue="g" /></InputGroup></Field>
    <Field label="box" name={`caixa${sufixo}`}><Checkbox label="b" disabled={d} /></Field>
    <Field label="date" name={`data${sufixo}`}><DateField defaultValue={DIA} disabled={d} /></Field>
    <Field label="pick" name={`escolha${sufixo}`}><DatePicker defaultValue={DIA} disabled={d} /></Field>
    <Field label="radios" name={`radio${sufixo}`}><RadioGroup label="rg" defaultValue="a" disabled={d}><Radio value="a" label="ra" /></RadioGroup></Field>
  </>;
}
function Desligados() {
  return <Caso>
    <div data-teste="por-prop">{campos("", true)}</div>
    <fieldset disabled data-teste="fieldset">{campos("F", false)}</fieldset>
    <Field label="alive" name="vivo"><Input defaultValue="ok" readOnly /></Field>
  </Caso>;
}

function Numeros() {
  return <Caso>
    <T id="n"><Field label="n" name="n"><NumberField defaultValue={3} /></Field></T>
    <T id="vazio"><Field label="empty" name="vazio"><NumberField /></Field></T>
    <T id="moeda"><Field label="money" name="moeda"><NumberField defaultValue={9.5} format={{style: "currency", currency: "USD"}} /></Field></T>
    <T id="s"><Field label="s" name="s"><Slider label="one" defaultValue={30} /></Field></T>
    <T id="s2"><Field label="s2" name="s2"><Slider label="two" defaultValue={[20, 60]} /></Field></T>
    <T id="f"><Field label="f" name="f"><Range defaultValue={40} /></Field></T>
  </Caso>;
}

function Embrulhados() {
  return <Caso>
    <T id="minha"><Field label="a" name="minha"><MinhaCaixa label="Mine" /></Field></T>
    <T id="chave"><Field label="b" name="chave"><MinhaChave label="Wrapped switch" /></Field></T>
    <T id="crua"><Field label="c" name="crua"><input type="checkbox" value="v" /></Field></T>
    <T id="solto"><Field label="d" name="solto"><Radio value="v" label="Lone" /></Field></T>
    <T id="obrigatoria"><Field label="e" name="obrigatoria"><MinhaCaixa label="Required" required /></Field></T>
  </Caso>;
}

function GrupoEntrada() {
  return <Caso>
    <T id="g"><Field label="Handle" name="apelido" hint="Help group">
      <InputGroup><InputGroupAddon>@</InputGroupAddon><Input /></InputGroup>
    </Field></T>
    <T id="moeda"><Field label="Price" name="preco">
      <InputGroup><Input defaultValue="10" /><InputGroupAddon side="end"><Select items={CIDADES} defaultValue="rj" aria-label="unit" /></InputGroupAddon></InputGroup>
    </Field></T>
  </Caso>;
}

function Cores() {
  const [seg, setSeg] = useState("um");
  return <Caso>
    <T id="cor"><Field label="Color" name="cor"><ColorField defaultValue="#ff0000" /></Field></T>
    <T id="seletor"><Field label="Picker" name="seletor"><ColorPicker label="Brand" defaultValue="#00ff00" swatches={["#0000ff"]} /></Field></T>
    <T id="sem-nome"><Field label="No name" hint="pick one"><ColorPicker label="Plain" defaultValue="#112233" /></Field></T>
    <T id="area"><Field label="Area" name="area"><ColorArea aria-label="area" defaultValue="#ff0000" /></Field></T>
    <T id="segmento"><Field label="Seg" name="segmento"><SegmentedControl label="seg" value={seg} onChange={setSeg} items={[{value: "um", label: "One"}, {value: "dois", label: "Two"}]} /></Field></T>
    <T id="lista"><Field label="List" name="lista"><ListBox label="lb" items={[{id: "i1", label: "Item 1"}, {id: "i2", label: "Item 2"}]} /></Field></T>
    <T id="tags"><Field label="Tags" name="tags"><TagGroup label="tg" selectionMode="single" items={[{id: "t1", label: "Tag 1"}]} /></Field></T>
    <T id="liga"><Field label="Toggle" name="liga"><Toggle label="Bold" /></Field></T>
  </Caso>;
}

/** `?servidor=linha|estado`: o servidor recusa sempre com a mesma frase, com `errors` escrito na linha ou guardado em
 *  estado; `atraso` é quanto ele demora, e `enviando=1` redesenha a tela na hora do envio. */
function ErroNaLinha() {
  const [cidade, setCidade] = useState("x");
  const [outro, setOutro] = useState("");
  const [resposta, setResposta] = useState(0);
  const [guardado, setGuardado] = useState<Record<string, string>>();
  const [, setEnviando] = useState(false);
  const [, setDesenho] = useState(0);
  const modo = q.get("servidor");
  return (
    <Form
      // o jeito mais comum: o objeto escrito na própria linha, novo a cada desenho
      errors={modo === "estado" ? guardado : modo ? (resposta ? {cidade: "server: cidade"} : undefined) : {cidade: "server: cidade"}}
      onSubmit={(v) => {
        guardar(v);
        if (!modo) return;
        if (q.get("enviando")) setEnviando(true);
        setTimeout(() => { setEnviando(false); setResposta((n) => n + 1); setGuardado({cidade: "server: cidade"}); }, Number(q.get("atraso") ?? 50));
      }}
    >
      <T id="cidade"><Field label="City" name="cidade"><Input value={cidade} onChange={(e) => setCidade(e.target.value)} /></Field></T>
      <T id="outro"><Field label="Other" name="outro"><Input value={outro} onChange={(e) => setOutro(e.target.value)} /></Field></T>
      <Button onClick={() => setDesenho((n) => n + 1)}>Redraw</Button>
      <Button type="submit">Send</Button>
    </Form>
  );
}

/** O envio nativo (`new FormData(form)`): o campo escondido de um controle desligado não vai. */
function EnvioNativo() {
  return <Caso>
    <Field label="a" name="corCampo" disabled><ColorField defaultValue="#ff0000" /></Field>
    <ColorField aria-label="off" name="corOff" defaultValue="#ff0000" disabled />
    <ColorPicker label="off picker" name="seletorOff" defaultValue="#ff0000" disabled />
    <ColorArea aria-label="off area" name="areaOff" defaultValue="#ff0000" disabled />
    <Slider channel="hue" label="off hue" name="canalOff" defaultValue="#ff0000" disabled />
    <ColorField aria-label="on" name="corOn" defaultValue="#ff0000" />
    <ColorPicker label="on picker" name="seletorOn" defaultValue="#ff0000" />
    <ColorArea aria-label="on area" name="areaOn" defaultValue="#ff0000" />
    <Slider channel="hue" label="on hue" name="canalOn" defaultValue="#ff0000" />
  </Caso>;
}

function Dicas() {
  return <Caso>
    <T id="otp"><Field label="Code" name="otp" hint="hint otp" description="desc otp"><OTPField length={2} /></Field></T>
    <T id="numero"><Field label="Number" name="numero" hint="hint numero"><NumberField /></Field></T>
    <T id="g"><Field label="Group" name="g" hint="hint g"><InputGroup><Input /></InputGroup></Field></T>
    <T id="data"><Field label="Date" name="data" hint="hint data"><DateField /></Field></T>
    <T id="hora"><Field label="Time" name="hora" hint="hint hora"><TimeField /></Field></T>
    <T id="escolha"><Field label="Pick" name="escolha" hint="hint escolha"><DatePicker /></Field></T>
    <T id="arquivo"><Field label="File" name="arquivo" hint="hint arquivo"><FileInput /></Field></T>
  </Caso>;
}

function Filhos() {
  const [carregou, setCarregou] = useState(false);
  return <Caso>
    <T id="dois"><Field label="Two" name="dois"><Input defaultValue="1" aria-label="um" /><Input defaultValue="2" aria-label="dois" /></Field></T>
    <T id="falso"><Field label="Cond" name="falso">{false && <span>x</span>}<Input defaultValue="um so" /></Field></T>
    <T id="carregando"><Field label="Loading" name="carregando">{carregou ? <Input defaultValue="chegou" /> : null}</Field></T>
    <T id="leiaute"><Field label="Layout" name="leiaute"><Stack><Input aria-label="tres" /><Input aria-label="quatro" /></Stack></Field></T>
    <Button onClick={() => setCarregou(true)}>Load</Button>
  </Caso>;
}

function DoApp() {
  return <Caso>
    <T id="caixa"><Field label="a" name="caixa"><Checkbox label="Box" onChange={(e) => avisar("caixa", e.target.checked)} /></Field></T>
    <T id="radio"><Field label="b" name="radio">
      <RadioGroup label="Radio kind" onValueChange={(v) => avisar("radio", v)}><Radio value="a" label="A" onChange={() => avisar("opcao")} /></RadioGroup>
    </Field></T>
    <T id="grupo"><Field label="c" name="grupo">
      <CheckboxGroup label="Group kind" onValueChange={(v) => avisar("grupo", v)}><Checkbox value="x" label="X" /></CheckboxGroup>
    </Field></T>
    <T id="data"><Field label="d" name="data"><DateField onChange={(d) => avisar("data", d?.getFullYear() ?? null)} /></Field></T>
    <T id="hora"><Field label="e" name="hora"><TimeField onChange={(t) => avisar("hora", t)} /></Field></T>
    <T id="cor"><Field label="f" name="cor"><ColorField onValueChange={(c) => avisar("cor", c)} /></Field></T>
    <T id="arquivo"><Field label="g" name="arquivo"><FileInput onChange={(a) => avisar("arquivo", a.length)} /></Field></T>
  </Caso>;
}

// ── a segunda volta da auditoria: comparado com a versão publicada ──────────────────────────────────────────────────
// Toda peça dentro de um componente do app, que repassa as props que recebe.
type P = Record<string, unknown>;
const EMBRULHOS: Record<string, (p: P) => ReactNode> = {
  input: (p) => <Input {...p} defaultValue="txt" />,
  texto: (p) => <Textarea {...p} defaultValue="area" />,
  senha: (p) => <PasswordField {...p} defaultValue="pw" />,
  busca: (p) => <SearchField {...p} defaultValue="find" />,
  numero: (p) => <NumberField {...p} defaultValue={1234} />,
  codigo: (p) => <OTPField {...p} length={3} defaultValue="123" />,
  faixa: (p) => <Range {...p} defaultValue={40} />,
  desliza: (p) => <Slider {...p} label="one" defaultValue={30} />,
  desliza2: (p) => <Slider {...p} label="two" defaultValue={[20, 60]} />,
  cor: (p) => <ColorField {...p} defaultValue="#ff0000" />,
  seletor: (p) => <ColorPicker {...p} label="picker" defaultValue="#00ff00" />,
  combo: (p) => <Combobox {...p} label="c" items={FRUTAS} defaultValue={FRUTAS[0]} />,
  multi: (p) => <MultiCombobox {...p} label="m" items={FRUTAS} defaultValue={[FRUTAS[1]!]} />,
  entrada: (p) => <InputGroup {...p}><InputGroupAddon>@</InputGroupAddon><Input defaultValue="g" /></InputGroup>,
  preco: (p) => <InputGroup {...p}><InputGroupAddon><Select items={CIDADES} defaultValue="rj" aria-label="unit" /></InputGroupAddon><Input defaultValue="10" aria-label="amount" /></InputGroup>,
  caixa: (p) => <Checkbox {...p} label="box" defaultChecked />,
  chave: (p) => <Switch {...p} label="switch" />,
  radio: (p) => <Radio {...p} value="v" label="lone" />,
  radios: (p) => <RadioGroup {...p} label="group r" defaultValue="a"><Radio value="a" label="ra" /><Radio value="b" label="rb" /></RadioGroup>,
  caixas: (p) => <CheckboxGroup {...p} label="group c" defaultValue={["x"]}><Checkbox value="x" label="gx" /></CheckboxGroup>,
};
function Embrulhos() {
  return <Caso>{Object.entries(EMBRULHOS).map(([nome, Meu]) => <T id={nome} key={nome}><Field label={nome} name={nome}><Meu /></Field></T>)}</Caso>;
}

// Componentes do app com mais de um campo dentro, e campos que moram onde não deviam contar.
const Telefone = (p: P) => <div><Select items={[{value: "+55", label: "+55"}]} defaultValue="+55" aria-label="country" /><Input {...p} defaultValue="999" /></div>;
const Endereco = (p: P) => <div><input type="hidden" value="codigo" /><Input {...p} defaultValue="Main St" /></div>;
const Etiquetas = ({name}: {name?: string}) => <div><input aria-label="new tag" defaultValue="half" /><input type="hidden" name={name} value="a,b" /></div>;
function Juntas() {
  return <Caso>
    <Field label="a" name="telefone"><Telefone /></Field>
    <Field label="b" name="endereco"><Endereco /></Field>
    <Field label="c" name="etiquetas"><Etiquetas /></Field>
    <T id="outro"><Field label="d" name="outro"><RadioGroup label="why" defaultValue="o"><Radio value="p" label="Price" /><Radio value="o" label="Other" /><Input aria-label="which" defaultValue="too heavy" /></RadioGroup></Field></T>
    <Field label="e" name="rotulo"><Checkbox defaultChecked label={<>Warn in <input aria-label="days" defaultValue="3" /> days</>} /></Field>
    <Field label="f" name="moeda"><InputGroup><Select items={CIDADES} defaultValue="rj" aria-label="unit in" /><Input defaultValue="10" aria-label="amount in" /></InputGroup></Field>
    <Field label="g" name="dica" hint={<input aria-label="in the hint" defaultValue="hint value" />}><Input defaultValue="main" /></Field>
    <Field label="h" name="dataDica" hint={<input aria-label="hint date" defaultValue="hint value" />}><DateField defaultValue={DIA} /></Field>
    <Field label="i" name="radioDesligado"><RadioGroup label="plan" defaultValue="b"><Radio value="a" label="A" /><Radio value="b" label="B" disabled /></RadioGroup></Field>
    <Field label="j" name="caixaDesligada"><CheckboxGroup label="extras" defaultValue={["x", "y"]}><Checkbox value="x" label="X" /><Checkbox value="y" label="Y" disabled /></CheckboxGroup></Field>
  </Caso>;
}

// O app guarda a lista de outro jeito (texto) e o passa como `value` para o componente dele.
function Dias({value, ...p}: {value: string}) {
  return <CheckboxGroup {...p} label="Days" value={value.split(",")}><Checkbox value="mon" label="Mon" /><Checkbox value="tue" label="Tue" /></CheckboxGroup>;
}
function GrupoTexto() {
  return <Caso><Field label="Days" name="dias"><Dias value="mon" /></Field></Caso>;
}

// A `ref` de função que devolve a limpeza (React 19).
function RefLimpeza() {
  const medir = (el: HTMLElement | null) => { el!.dataset.ref = "1"; return () => { delete el!.dataset.ref; }; };
  const [ver, setVer] = useState(true);
  const r = medir as Ref<never>;
  return <Caso>
    {ver && <>
      <T id="field"><Field label="a" name="a" ref={r}><Input defaultValue="1" /></Field></T>
      <T id="radios"><RadioGroup label="rg" ref={r}><Radio value="a" label="A" /></RadioGroup></T>
      <T id="busca"><SearchField aria-label="search" ref={r} /></T>
      <T id="senha"><PasswordField aria-label="pass" ref={r} /></T>
    </>}
    <Button onClick={() => setVer((v) => !v)}>Toggle</Button>
  </Caso>;
}

// Dois `Field` com o mesmo nome, o segundo desligado, nas peças que o motor conhece.
function MesmoNomeMotor() {
  return <Caso>
    <Field label="a" name="combo"><Combobox label="on" items={FRUTAS} defaultValue={FRUTAS[0]} /></Field>
    <Field label="b" name="combo"><Combobox label="off" items={FRUTAS} defaultValue={FRUTAS[1]} disabled /></Field>
    <Field label="c" name="multi"><MultiCombobox label="on m" items={FRUTAS} defaultValue={[FRUTAS[0]!]} /></Field>
    <Field label="d" name="multi"><MultiCombobox label="off m" items={FRUTAS} defaultValue={[FRUTAS[1]!]} disabled /></Field>
    <Field label="e" name="codigo"><OTPField length={2} defaultValue="11" /></Field>
    <Field label="f" name="codigo"><OTPField length={2} defaultValue="22" disabled /></Field>
    <Field label="g" name="cidade"><Select items={CIDADES} defaultValue="sp" /></Field>
    <fieldset disabled><Field label="h" name="cidade"><Select items={CIDADES} defaultValue="rj" /></Field></fieldset>
  </Caso>;
}

/** Um componente do app que guarda o valor e o avisa num efeito. `?jeito=montagem`: avisa só ao montar e ao mudar;
 *  `sem-lista`: o efeito sem lista de dependências. */
function Avisa({onChange, ...p}: {onChange?: (v: string) => void}) {
  const [v, setV] = useState("abc");
  const semLista = q.get("jeito") === "sem-lista";
  useEffect(() => { onChange?.(v); }, semLista ? undefined : [v, onChange]);
  return <Input {...p} value={v} onChange={(e) => setV(e.target.value)} />;
}
function AvisaNoEfeito() {
  const Meu = q.get("peca") === "grupo" ? AvisaEmCaixa : Avisa;
  return <Caso><T id="meu"><Field label="Mine" name="meu"><Meu /></Field></T></Caso>;
}
function AvisaEmCaixa(p: {onChange?: (v: string) => void}) {
  return <div><Avisa {...p} /></div>;
}

/** O app confere o que se digita: no próprio desenho (`?modo=desenho`), ou num efeito, depois do primeiro envio. */
function Conferencia() {
  const [senha, setSenha] = useState("");
  const [repete, setRepete] = useState("");
  const [guardado, setGuardado] = useState<Record<string, string>>({});
  const conferir = () => (senha === repete ? {} : {repete: "Passwords differ"}) as Record<string, string>;
  const noDesenho = useMemo(conferir, [senha, repete]);
  const modo = q.get("modo") ?? "desenho";
  useEffect(() => { if (modo === "efeito") setGuardado(conferir()); }, [senha, repete]);
  return <>
    <Form errors={modo === "efeito" ? guardado : noDesenho} onSubmit={guardar}>
      <T id="senha"><Field label="Password" name="senha"><Input value={senha} onChange={(e) => setSenha(e.target.value)} /></Field></T>
      <T id="repete"><Field label="Again" name="repete"><Input value={repete} onChange={(e) => setRepete(e.target.value)} /></Field></T>
      <Button type="submit">Save</Button>
    </Form>
  </>;
}

/** O formulário desenhado dentro de um `iframe`: outro documento, com as suas próprias classes de nó. */
function NoQuadro() {
  const [alvo, setAlvo] = useState<HTMLElement | null>(null);
  return <>
    <iframe title="form frame" style={{width: 460, height: 700}} ref={(f) => { if (f && !alvo) setAlvo(f.contentDocument!.body); }} />
    {alvo && createPortal(<Caso>
      <T id="obrigatoria"><Field label="a" name="obrigatoria"><MinhaCaixa label="Required" required /></Field></T>
      <T id="arquivo"><Field label="b" name="arquivo"><FileInput /></Field></T>
    </Caso>, alvo)}
  </>;
}

/** O erro escrito na própria linha, com o valor em estado: o app redesenha, e manda o erro de novo, a cada mudança. */
function LinhaEmEstado() {
  const [nome, setNome] = useState("Ana"), [motivo, setMotivo] = useState("price"), [aviso, setAviso] = useState(false);
  return <Form errors={{nome: "server: nome", motivo: "server: motivo", aviso: "server: aviso"}}>
    <T id="nome"><Field label="a" name="nome"><Input value={nome} onChange={(e) => setNome(e.target.value)} /></Field></T>
    <T id="motivo"><Field label="b" name="motivo"><RadioGroup label="Why" value={motivo} onValueChange={setMotivo}><Radio value="price" label="price" /><Radio value="other" label="other" /></RadioGroup></Field></T>
    <T id="aviso"><Field label="c" name="aviso"><Checkbox label="Remind me" checked={aviso} onChange={(e) => setAviso(e.target.checked)} /></Field></T>
  </Form>;
}

/** O app que confere a cada tecla e mostra a frase desde que o formulário abre. */
function ConfereDesdeAAbertura() {
  const [cor, setCor] = useState("ab"), [plano, setPlano] = useState("a");
  return <Form errors={{...(cor.length < 5 ? {cor: "Too short"} : {}), ...(plano !== "c" ? {plano: "Pick c"} : {})}} onSubmit={guardar}>
    <T id="cor"><Field label="Color" name="cor"><Input value={cor} onChange={(e) => setCor(e.target.value)} /></Field></T>
    <T id="plano"><Field label="Plan" name="plano"><RadioGroup label="Plan" value={plano} onValueChange={setPlano}>{["a", "b", "c"].map((v) => <Radio key={v} value={v} label={v} />)}</RadioGroup></Field></T>
    <Button type="submit">Send</Button>
  </Form>;
}

/** O servidor recusa: a N-ésima resposta acende os campos do N-ésimo item de `?erros=` (`mail+fone,fone`).
 *  `?modo=linha` manda o objeto escrito na própria linha. */
function Recusa() {
  const alvos = (q.get("erros") ?? "mail").split(",");
  const [erros, setErros] = useState<Record<string, string>>();
  const [vez, setVez] = useState(0);
  return <Form errors={q.get("modo") === "linha" && erros ? {...erros} : erros} onSubmit={(v) => {
    guardar(v);
    setTimeout(() => { setVez(vez + 1); setErros(Object.fromEntries((alvos[vez] ?? alvos.at(-1)!).split("+").map((n) => [n, `server: ${n}`]))); }, 120);
  }}>
    <T id="nome"><Field label="Name" name="nome" required><Input defaultValue="Ana" /></Field></T>
    <T id="mail"><Field label="E-mail" name="mail"><Input defaultValue="ana@x" /></Field></T>
    <T id="fone"><Field label="Phone" name="fone"><Input defaultValue="1" /></Field></T>
    <Button type="submit">Send</Button>
  </Form>;
}

const SliderDoApp = (p: ComponentProps<typeof Slider<number>>) => <Slider {...p} />;

/** A conferência do app a cada mudança de valor, com a peça que muda por gesto. `?peca=`; `?modo=efeito` confere depois. */
function Gesto() {
  const peca = q.get("peca") ?? "desliza";
  const [v, setV] = useState<any>(peca === "cor" ? "#ff0000" : peca === "arquivo" ? [] : peca === "numero" ? 5 : 40);
  const conferir = () => ({desliza: v > 50, embrulhado: v > 50, cor: v !== "#ff0000", numero: v > 7, arquivo: v.length > 0} as Record<string, boolean>)[peca]
    ? {x: "Not allowed"} : undefined;
  const [guardado, setGuardado] = useState(conferir);
  useEffect(() => { setGuardado(conferir()); }, [v]);
  const peças: Record<string, ReactNode> = {
    desliza: <Slider label="s" value={v} onValueChange={setV} />,
    embrulhado: <SliderDoApp label="s" value={v} onValueChange={setV} />,
    cor: <ColorPicker label="p" value={v} onValueChange={setV} />,
    numero: <NumberField value={v} onValueChange={setV} />,
    arquivo: <FileInput onChange={setV} />,
  };
  return <Form errors={q.get("modo") === "efeito" ? guardado : conferir()} onSubmit={guardar}>
    <T id="x"><Field label="X" name="x">{peças[peca]}</Field></T>
    <Button type="submit">Send</Button>
  </Form>;
}

/** O que o item 8 deixou para o 8b. `?peca=` é o controle; o servidor responde 120 ms depois, recusando. */
function RecusaEm() {
  const peca = q.get("peca") ?? "radio";
  const [erros, setErros] = useState<Record<string, string>>();
  const pecas: Record<string, ReactNode> = {
    radio: <RadioGroup label="r"><Radio value="a" label="ra" /><Radio value="b" label="rb" /></RadioGroup>,
    grupo: <CheckboxGroup label="g"><Checkbox value="x" label="gx" /><Checkbox value="y" label="gy" /></CheckboxGroup>,
    data: <DateField />, hora: <TimeField />, escolheData: <DatePicker />, arquivo: <FileInput />,
    entrada: <InputGroup><InputGroupAddon>@</InputGroupAddon><Input /></InputGroup>,
  };
  return <Form errors={erros} onSubmit={(v) => {
    guardar(v);
    setTimeout(() => setErros({x: "server: x", depois: "server: depois"}), Number(q.get("atraso") ?? 120));
  }}>
    <T id="x"><Field label="X" name="x">{pecas[peca]}</Field></T>
    <T id="depois"><Field label="Later" name="depois"><Input defaultValue="1" /></Field></T>
    <Button type="submit">Send</Button>
  </Form>;
}

/** O app muda o valor por um botão dele ("Select all", "Today") com o erro do servidor aceso. */
function PeloApp() {
  const peca = q.get("peca") ?? "caixa";
  const [v, setV] = useState<any>({caixa: false, chave: false, radio: "a", grupo: [], data: null, hora: null, escolheData: null}[peca]);
  const [erros, setErros] = useState<Record<string, string>>();
  const novo = ({caixa: true, chave: true, radio: "b", grupo: ["x", "y"], data: DIA, hora: "10:30", escolheData: DIA} as Record<string, unknown>)[peca];
  const pecas: Record<string, ReactNode> = {
    caixa: <Checkbox label="c" checked={v} onChange={(e) => setV(e.target.checked)} />,
    chave: <Switch label="s" checked={v} onCheckedChange={setV} />,
    radio: <RadioGroup label="r" value={v} onValueChange={setV}><Radio value="a" label="ra" /><Radio value="b" label="rb" /></RadioGroup>,
    grupo: <CheckboxGroup label="g" value={v} onValueChange={setV}><Checkbox value="x" label="gx" /><Checkbox value="y" label="gy" /></CheckboxGroup>,
    data: <DateField value={v} onChange={setV} />, hora: <TimeField value={v} onChange={setV} />,
    escolheData: <DatePicker value={v} onChange={setV} />,
  };
  return <Form errors={erros} onSubmit={(x) => {
    guardar(x);
    if (!erros) setErros({x: "server: x"}); else setErros(undefined);
  }}>
    <T id="x"><Field label="X" name="x">{pecas[peca]}</Field></T>
    <Button onClick={() => setV(novo)}>All</Button>
    <Button type="submit">Send</Button>
  </Form>;
}

/** O filtro que envia ao escolher. */
function AoEscolher() {
  const peca = q.get("peca") ?? "select";
  const f = useRef<HTMLFormElement>(null);
  const envia = () => f.current!.requestSubmit();
  const pecas: Record<string, ReactNode> = {
    select: <Select items={CIDADES} defaultValue="sp" onValueChange={envia} />,
    combo: <Combobox label="c" items={FRUTAS} onValueChange={envia} />,
    data: <DateField defaultValue={DIA} onChange={envia} />,
    escolheData: <DatePicker defaultValue={DIA} onChange={envia} />,
    hora: <TimeField defaultValue="10:30" onChange={envia} />,
    numero: <NumberField defaultValue={2} onValueChange={envia} />,
    desliza: <Slider label="s" defaultValue={40} onValueChange={envia} />,
    cor: <ColorField defaultValue="#ff0000" onValueChange={envia} />,
  };
  return <Form ref={f} onSubmit={guardar}><T id="x"><Field label="X" name="x">{pecas[peca]}</Field></T></Form>;
}

/** O envio adiado (item 8b): o Enter sem botão, o `requestSubmit` duas vezes e o formulário que sai no meio. */
function EnvioAdiado() {
  const peca = q.get("peca") ?? "enter";
  const f = useRef<HTMLFormElement>(null);
  const [aberto, setAberto] = useState(true);
  const envia = () => f.current!.requestSubmit();
  if (!aberto) return <p>closed</p>;
  return <Form ref={f} onSubmit={guardar}>
    <T id="x"><Field label="X" name="x">{peca === "enter" ? <Input />
      : <Select items={CIDADES} defaultValue="sp" onValueChange={() => { envia(); if (peca === "duas") envia(); else setAberto(false); }} />}</Field></T>
    {peca === "duas" && <Button onClick={() => { envia(); envia(); }}>Twice</Button>}
  </Form>;
}

export const CASOS: Record<string, () => ReactNode> = {
  "envio-adiado": () => <EnvioAdiado />,
  "recusa-em": () => <RecusaEm />,
  "pelo-app": () => <PeloApp />,
  "ao-escolher": () => <AoEscolher />,
  recusa: () => <Recusa />,
  gesto: () => <Gesto />,
  "desde-a-abertura": () => <ConfereDesdeAAbertura />,
  "linha-em-estado": () => <LinhaEmEstado />,
  quadro: () => <NoQuadro />,
  embrulhos: () => <Embrulhos />,
  juntas: () => <Juntas />,
  "grupo-texto": () => <GrupoTexto />,
  "ref-limpeza": () => <RefLimpeza />,
  "mesmo-nome-motor": () => <MesmoNomeMotor />,
  "avisa-no-efeito": () => <AvisaNoEfeito />,
  conferencia: () => <Conferencia />,
  "nome-do-select": () => <NomeDoSelect />,
  grupo: () => <GrupoForaDeOrdem />,
  "radio-com-erro": () => <RadioComErro />,
  "opcao-descrita": () => <OpcaoDescrita />,
  "mesmo-nome": () => <MesmoNome />,
  desligados: () => <Desligados />,
  numeros: () => <Numeros />,
  embrulhados: () => <Embrulhados />,
  "meus-controles": () => <MeusControles />,
  "meus-grupos": () => <MeusGrupos />,
  "grupo-entrada": () => <GrupoEntrada />,
  cores: () => <Cores />,
  "na-linha": () => <ErroNaLinha />,
  nativo: () => <EnvioNativo />,
  dicas: () => <Dicas />,
  filhos: () => <Filhos />,
  "do-app": () => <DoApp />,
};
