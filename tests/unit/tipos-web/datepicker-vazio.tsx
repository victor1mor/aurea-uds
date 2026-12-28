// A SONDA DE TIPO do `DatePicker` vazio — o item 12 da verificação da 1.0, 27/12/2026: `null` é o vazio que o app controla,
// na data, no intervalo e na hora (é com ele que se limpa). Compilada pelo `tsc` de verdade (o `icone-nome.test.tsx` compila esta
// pasta inteira). Provado contra o defeito: com os tipos de antes, os `null` de `bons` não compilam (TS2322).
import {DatePicker, type DatePickerProps} from "../../../packages/react/src/calendar.js";

export const bons = (
  <>
    <DatePicker value={null} onChange={(d) => d.getTime()} />
    <DatePicker defaultValue={null} />
    <DatePicker range value={null} onChange={(r) => r.from} />
    <DatePicker range defaultValue={null} />
    <DatePicker mode="time" value={null} onChange={(d) => d.getTime()} />
    <DatePicker mode="time" defaultValue={null} />
    {/* o que já compilava continua */}
    <DatePicker value={new Date()} />
    <DatePicker value={undefined} />
    <DatePicker range value={{from: new Date()}} />
  </>
);

/** Quem LÊ o `value` num invólucro passa a ter de tratar o `null` (é o que muda para quem usa; vai na nota da versão). */
export const leitura = (p: DatePickerProps) => {
  if (p.range || p.mode === "time" || p.value === undefined) return 0;
  // @ts-expect-error — `p.value` pode ser `null` (TS18047)
  return p.value.getTime();
};

export const ruins = (
  <>
    {/* @ts-expect-error — a data não é texto */}
    <DatePicker value="2026-12-27" />
    {/* @ts-expect-error — no intervalo, o valor é {from, to} */}
    <DatePicker range value={new Date()} />
  </>
);
