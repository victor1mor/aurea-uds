// A lista de campos, SEM diretiva: a página `/campo` a desenha no SERVIDOR e a `/campo-cliente` a desenha no cliente
// (item 8b). A prova no navegador compara as duas, campo a campo.
import {Card, Checkbox, CheckboxGroup, ColorField, ColorPicker, Combobox, Field, FileInput, Input, InputGroup, InputGroupAddon,
  MultiCombobox, NumberField, OTPField, PasswordField, Radio, RadioGroup, Range, SearchField, Select, Slider, Stack, Switch,
  Textarea} from "@aurea-uds/react";
import {DatePicker} from "@aurea-uds/react/calendar";
import {DateField, TimeField} from "@aurea-uds/react/inputs";
import {Suspense} from "react";
import {Preguicosa} from "./preguicosa";
import {MeuCalendario, MeuCheckbox, MeuDia, MeuInput, MeuNumero, MeuPar, MeuSelect, MinhaHora} from "./embrulhos";

export const cidades = [{value: "sp", label: "São Paulo"}, {value: "rj", label: "Rio"}];

/** O embrulho sem diretiva: na página de servidor ele roda no servidor, e o que chega ao `Field` é a peça de dentro. */
const CidadeSemDiretiva = (p: Omit<React.ComponentProps<typeof Select>, "items">) => <Select items={cidades} {...p}/>;

// um por controle da ficha do `Field`, direto
const DIRETOS: [string, React.ReactElement][] = [
  ["input", <Input/>], ["textarea", <Textarea/>], ["senha", <PasswordField/>], ["busca", <SearchField/>],
  ["numero", <NumberField/>], ["codigo", <OTPField length={3}/>], ["faixa", <Range/>], ["deslizante", <Slider label="Volume" defaultValue={30}/>],
  ["cor", <ColorField/>], ["seletorCor", <ColorPicker label="Pick"/>], ["combo", <Combobox items={cidades}/>],
  ["multi", <MultiCombobox items={cidades}/>], ["select", <Select items={cidades}/>],
  ["grupo", <InputGroup><InputGroupAddon>R$</InputGroupAddon><Input/></InputGroup>],
  ["caixa", <Checkbox label="Aceito"/>], ["chave", <Switch label="Ligado"/>], ["radio", <Radio label="Um" value="um"/>],
  ["radios", <RadioGroup label="Plano"><Radio label="A" value="a"/><Radio label="B" value="b"/></RadioGroup>],
  ["caixas", <CheckboxGroup label="Itens"><Checkbox label="X" value="x"/></CheckboxGroup>],
  ["data", <DateField/>], ["hora", <TimeField/>], ["escolheData", <DatePicker/>], ["arquivo", <FileInput/>],
  ["nativoInput", <input/>], ["nativoSelect", <select><option>1</option></select>], ["nativoTexto", <textarea/>],
];
// dentro de uma caixa de leiaute, e embrulhado pelo app
const EM_VOLTA: [string, React.ReactElement][] = [
  ["caixaDiv", <div><Input/></div>], ["caixaStack", <Stack><Select items={cidades}/></Stack>],
  ["caixaCard", <Card><Checkbox label="Aceito"/></Card>], ["caixaDupla", <div><span><Switch label="Ligado"/></span></div>],
  ["caixaGrupo", <div><InputGroup><InputGroupAddon>@</InputGroupAddon><Input/></InputGroup></div>],
  ["embrulhoInput", <MeuInput/>], ["embrulhoSelect", <MeuSelect/>], ["embrulhoCaixa", <MeuCheckbox label="Aceito"/>],
  ["embrulhoNumero", <MeuNumero/>], ["suspense", <Suspense fallback={<i>so o campo</i>}><Input/></Suspense>],
  ["suspenseLento", <Suspense fallback={<i>so o campo</i>}><Preguicosa/></Suspense>],
  ["embrulhoData", <MeuDia/>], ["embrulhoHora", <MinhaHora/>], ["embrulhoCalendario", <MeuCalendario/>], ["embrulhoServidor", <CidadeSemDiretiva/>], ["embrulhoNaCaixa", <div><MeuSelect/></div>],
];

export function Campos() {
  return <Stack>
    {[...DIRETOS, ...EM_VOLTA].map(([nome, controle]) =>
      <Field key={nome} data-campo={nome} label={`Rotulo ${nome}`} hint={`Dica ${nome}`} error={`Erro ${nome}`} required>{controle}</Field>)}
    {[...DIRETOS, ...EM_VOLTA].map(([nome, controle]) =>
      <Field key={nome} data-campo={`off-${nome}`} label={`Desligado ${nome}`} disabled>{controle}</Field>)}
    {/* dois controles: continua grupo com nome, e nenhum `id` repetido */}
    <Field data-campo="dois" label="Dois" hint="Dica dois"><div><Input/><Input/></div></Field>
    <Field data-campo="embrulhoPar" label="Par" hint="Dica par"><MeuPar/></Field>
  </Stack>;
}
