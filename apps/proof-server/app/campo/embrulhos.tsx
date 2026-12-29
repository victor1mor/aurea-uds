"use client";
// O componente do app em volta de um controle (item 8b): o `Field` não sabe pelo tipo o que há dentro.
import {useState} from "react";
import {Button, Checkbox, DateField, Form, Input, NumberField, Select, TimeField} from "@aurea-uds/react";
import {DatePicker} from "@aurea-uds/react/calendar";

const cidades = [{value: "sp", label: "São Paulo"}, {value: "rj", label: "Rio"}];

export const MeuInput = (p: React.ComponentProps<typeof Input>) => <Input {...p}/>;
export const MeuSelect = (p: Omit<React.ComponentProps<typeof Select>, "items">) => <Select items={cidades} {...p}/>;
export const MeuCheckbox = (p: React.ComponentProps<typeof Checkbox>) => <Checkbox {...p}/>;
export const MeuNumero = (p: React.ComponentProps<typeof NumberField>) => <NumberField {...p}/>;
export const MeuDia = (p: React.ComponentProps<typeof DateField>) => <DateField defaultValue={new Date(2026, 11, 15)} {...p}/>;
export const MinhaHora = (p: React.ComponentProps<typeof TimeField>) => <TimeField defaultValue="10:30" {...p}/>;
export const MeuCalendario = (p: Record<string, unknown>) => <DatePicker {...p}/>;
export const MeuPar = (p: Record<string, unknown>) => <div><Input {...p}/><Input {...p}/></div>;

/** O `Form` do app: a página de servidor entrega os `Field` como filhos. */
export function MeuForm({children}: {children: React.ReactNode}) {
  const [erros, setErros] = useState<Record<string, string>>({});
  return <Form errors={erros} onSubmit={v => {
    (window as unknown as {__envios: string[]}).__envios ??= [];
    (window as unknown as {__envios: string[]}).__envios.push(JSON.stringify(v));
    setErros({});
  }}>{children}<Button type="submit">Send</Button></Form>;
}
