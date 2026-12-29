// COMPONENTE DE SERVIDOR — sem `"use client"`, e é o ponto (item 8b): o `Field` recebe a peça de cliente com o tipo
// preguiçoso e a de marcação pura já desenhada. Em 27/12/2026 o campo saía sem nome, sem dica e sem erro.
import {Checkbox, Field, Input, InputGroup, InputGroupAddon, Radio, Select, Switch, Textarea} from "@aurea-uds/react";
import {Campos, cidades} from "./campos";
import {MeuDia, MeuForm, MeuSelect, MinhaHora} from "./embrulhos";

export default function Page() {
  return <main id="campo">
    <h1>Aurea — Field numa página de servidor</h1>
    <section id="lista"><Campos/></section>
    <section id="formulario">
      <MeuForm>
        <Field label="Cidade" name="cidade"><Select items={cidades} defaultValue="sp"/></Field>
        <Field label="Outra cidade" name="outra"><div><Select items={cidades}/></div></Field>
        <Field label="Embrulhada" name="embrulhada"><MeuSelect/></Field>
        <Field label="Dia" name="dia"><MeuDia/></Field>
        <Field label="Hora" name="horario"><MinhaHora/></Field>
        <Field label="Nome" name="nome"><Input defaultValue="ana"/></Field>
        <Field label="Texto" name="texto"><Textarea defaultValue="oi"/></Field>
        <Field label="Aceite" name="aceite"><Checkbox label="Aceito"/></Field>
        <Field label="Avisos" name="avisos"><div><Switch label="Ligado" defaultChecked/></div></Field>
        <Field label="Um so" name="um"><Radio label="Um" value="um" defaultChecked/></Field>
        <Field label="Preco" name="preco"><InputGroup><InputGroupAddon>R$</InputGroupAddon><Input defaultValue="10"/></InputGroup></Field>
      </MeuForm>
    </section>
  </main>;
}
