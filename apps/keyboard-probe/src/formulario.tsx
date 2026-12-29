// O BANCO DO FORMULÁRIO (item 8 da verificação de 27/12/2026): um `Form` com um `Field` COM `name` para cada controle
// da Aurea que se usa dentro dele, para a prova `tests/visual/form-field-name.spec.ts` medir o que chega no `onSubmit`,
// a lista do `Select` e o erro do servidor no nó que recebe o foco.
// `?erros=1` liga um erro do servidor em cada campo; `?erros=a,b` só nesses. `?caso=` troca o formulário (`formulario-casos.tsx`).
import {StrictMode, useState} from "react";
import {createRoot} from "react-dom/client";
import {
  AureaProvider, Button, Checkbox, CheckboxGroup, ColorField, Combobox, DateField, Field, Form, Input, MultiCombobox,
  NumberField, OTPField, PasswordField, Radio, RadioGroup, Range, SearchField, Select, Slider, Switch, Textarea, TimeField,
} from "@aurea-uds/react";
import {DatePicker} from "@aurea-uds/react/calendar";
import {FileInput} from "@aurea-uds/react";
import "@aurea-uds/core/css";
import {CASOS} from "./formulario-casos";

const q = new URLSearchParams(location.search);
const SPRITE = new URL("../../../packages/icons/dist/aurea-icons.svg", location.href).href;

const CIDADES = [{value: "sp", label: "Sao Paulo"}, {value: "rj", label: "Rio"}];
const FRUTAS = [{value: "apple", label: "Apple"}, {value: "banana", label: "Banana"}, {value: "cherry", label: "Cherry"}];
const DIA = new Date(2026, 11, 27);

const NOMES = [
  "input", "textarea", "senha", "busca", "numero", "otp", "faixa", "deslizante", "cor", "combo", "multi",
  "select", "selectControlado", "caixa", "caixaMarcada", "caixaValor", "chave", "chaveLigada", "data", "dataVazia",
  "hora", "horaVazia", "escolheData", "escolheDataVazia", "intervalo", "escolheHora", "radio", "radioVazio",
  "grupo", "grupoVazio", "selectVazio", "comDica", "selectDica", "arquivo",
  "comboDica", "multiDica", "desligadaCaixa", "desligadaData", "desligadoRadio", "desligadoGrupo",
];
const PEDIDOS = q.get("erros") === "1" ? NOMES : (q.get("erros")?.split(",") ?? []);
const ERROS = Object.fromEntries(PEDIDOS.map((n) => [n, `server: ${n}`]));

function Banco() {
  const [cidade, setCidade] = useState("sp");
  return (
    <main style={{padding: 24, maxWidth: 420}}>
      <Form
        errors={PEDIDOS.length ? ERROS : undefined}
        onSubmit={(v) => {
          const w = window as unknown as {__envios: string[]};
          (w.__envios ||= []).push(JSON.stringify(v, (_, x) => (x === undefined ? "__undefined__" : x)));
        }}
      >
        <div data-teste="input"><Field label="Input" name="input"><Input defaultValue="ana" /></Field></div>
        <div data-teste="textarea"><Field label="Textarea" name="textarea"><Textarea defaultValue="oi" /></Field></div>
        <div data-teste="senha"><Field label="Password" name="senha"><PasswordField defaultValue="s3" /></Field></div>
        <div data-teste="busca"><Field label="Search" name="busca"><SearchField defaultValue="rua" /></Field></div>
        <div data-teste="numero"><Field label="Number" name="numero"><NumberField defaultValue={3} /></Field></div>
        <div data-teste="otp"><Field label="Code" name="otp"><OTPField length={4} defaultValue="1234" /></Field></div>
        <div data-teste="faixa"><Field label="Range" name="faixa"><Range min={0} max={100} defaultValue={40} /></Field></div>
        <div data-teste="deslizante"><Field label="Slider" name="deslizante"><Slider label="Volume" min={0} max={100} defaultValue={30} /></Field></div>
        <div data-teste="cor"><Field label="Color" name="cor"><ColorField defaultValue="#ff0000" /></Field></div>
        <div data-teste="combo"><Field label="Combo" name="combo"><Combobox label="Fruit" items={FRUTAS} defaultValue={FRUTAS[0]} /></Field></div>
        <div data-teste="multi"><Field label="Multi" name="multi"><MultiCombobox label="Fruits" items={FRUTAS} defaultValue={[FRUTAS[1]!]} /></Field></div>
        <div data-teste="select"><Field label="City" name="select"><Select items={CIDADES} defaultValue="sp" /></Field></div>
        <div data-teste="selectControlado"><Field label="City 2" name="selectControlado"><Select items={CIDADES} value={cidade} onValueChange={setCidade} /></Field></div>
        <div data-teste="caixa"><Field label="Terms" name="caixa"><Checkbox label="Accept" /></Field></div>
        <div data-teste="caixaMarcada"><Field label="News" name="caixaMarcada"><Checkbox label="Send news" defaultChecked /></Field></div>
        <div data-teste="caixaValor"><Field label="Terms 2" name="caixaValor"><Checkbox label="Accept 2" value="aceito" /></Field></div>
        <div data-teste="chave"><Field label="Alerts" name="chave"><Switch label="Alerts on" /></Field></div>
        <div data-teste="chaveLigada"><Field label="Sound" name="chaveLigada"><Switch label="Sound on" defaultChecked /></Field></div>
        <div data-teste="data"><Field label="Date" name="data"><DateField defaultValue={DIA} /></Field></div>
        <div data-teste="dataVazia"><Field label="Date 2" name="dataVazia"><DateField /></Field></div>
        <div data-teste="hora"><Field label="Time" name="hora"><TimeField defaultValue="14:30" /></Field></div>
        <div data-teste="horaVazia"><Field label="Time 2" name="horaVazia"><TimeField /></Field></div>
        <div data-teste="escolheData"><Field label="Pick" name="escolheData"><DatePicker defaultValue={DIA} /></Field></div>
        <div data-teste="escolheDataVazia"><Field label="Pick 2" name="escolheDataVazia"><DatePicker /></Field></div>
        <div data-teste="intervalo"><Field label="Range of days" name="intervalo"><DatePicker range defaultValue={{from: DIA, to: new Date(2026, 11, 30)}} /></Field></div>
        <div data-teste="escolheHora"><Field label="Pick time" name="escolheHora"><DatePicker mode="time" defaultValue={new Date(2026, 11, 27, 9, 5)} /></Field></div>
        <div data-teste="radio"><Field label="Plan" name="radio">
          <RadioGroup label="Plan kind" defaultValue="b">
            <Radio value="a" label="A" />
            <Radio value="b" label="B" />
          </RadioGroup>
        </Field></div>
        <div data-teste="radioVazio"><Field label="Plan 2" name="radioVazio">
          <RadioGroup label="Plan kind 2">
            <Radio value="a" label="A2" />
            <Radio value="b" label="B2" />
          </RadioGroup>
        </Field></div>
        <div data-teste="grupo"><Field label="Extras" name="grupo">
          <CheckboxGroup label="Extra items" defaultValue={["x"]}>
            <Checkbox value="x" label="X" />
            <Checkbox value="y" label="Y" />
          </CheckboxGroup>
        </Field></div>
        <div data-teste="grupoVazio"><Field label="Extras 2" name="grupoVazio">
          <CheckboxGroup label="Extra items 2">
            <Checkbox value="x" label="X2" />
            <Checkbox value="y" label="Y2" />
          </CheckboxGroup>
        </Field></div>
        <div data-teste="selectVazio"><Field label="City 3" name="selectVazio"><Select items={CIDADES} placeholder="Pick" /></Field></div>
        <div data-teste="comDica"><Field label="With hint" name="comDica" hint="Help here" description="More help"><Input defaultValue="x" /></Field></div>
        <div data-teste="selectDica"><Field label="City hint" name="selectDica" hint="Help city"><Select items={CIDADES} defaultValue="sp" /></Field></div>
        <div data-teste="arquivo"><Field label="File" name="arquivo"><FileInput /></Field></div>
        <div data-teste="comboDica"><Field label="Combo hint" name="comboDica" hint="Help combo"><Combobox label="Fruit hint" items={FRUTAS} /></Field></div>
        <div data-teste="multiDica"><Field label="Multi hint" name="multiDica" hint="Help multi"><MultiCombobox label="Fruits hint" items={FRUTAS} /></Field></div>
        <div data-teste="desligadaCaixa"><Field label="Off box" name="desligadaCaixa"><Checkbox label="Disabled box" disabled defaultChecked /></Field></div>
        <div data-teste="desligadaData"><Field label="Off date" name="desligadaData" disabled><DateField defaultValue={DIA} /></Field></div>
        <div data-teste="desligadoRadio"><Field label="Off plan" name="desligadoRadio">
          <RadioGroup label="Off kind" defaultValue="a" disabled><Radio value="a" label="Off A" /></RadioGroup>
        </Field></div>
        <div data-teste="desligadoGrupo"><Field label="Off extras" name="desligadoGrupo">
          <CheckboxGroup label="Off items" defaultValue={["x"]} disabled><Checkbox value="x" label="Off X" /></CheckboxGroup>
        </Field></div>
        <Button type="submit">Send</Button>
      </Form>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AureaProvider spriteUrl={SPRITE} defaultTheme="light">
      {q.get("caso") ? <main style={{padding: 24, maxWidth: 420}}>{CASOS[q.get("caso")!]!()}</main> : <Banco />}
    </AureaProvider>
  </StrictMode>,
);
