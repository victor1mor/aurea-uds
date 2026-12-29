// A SONDA DE TIPO do `DatePicker` vazio no nativo — o item 12 da verificação da 1.0, 27/12/2026: `null` é vazio, como na web.
// Compilada pelo `tsc` de verdade (o `icone-nome.test.tsx` compila esta pasta inteira). Provado contra o defeito: com o tipo
// de antes, o `null` não compila (TS2322).
import {DatePicker} from "../../../packages/native/src/sistema.js";

export const bons = (
  <>
    <DatePicker value={null} onChange={(d) => d.getTime()} />
    <DatePicker mode="time" value={null} />
    <DatePicker value={new Date()} />
    <DatePicker value={undefined} />
  </>
);

export const ruins = (
  <>
    {/* @ts-expect-error — a data não é texto */}
    <DatePicker value="2026-12-27" />
  </>
);
