// A SONDA DE TIPO do `Textarea` do nativo — a auditoria da Codex, 10/12/2026 (o Victor: "Tirar do tipo nos dois"). Ele
// herdava do `Input` as props de uma linha só: `multiline` (que ele ignorava) e `secureTextEntry` (esconder como senha).
// Compilada pelo `tsc` de verdade (o `icone-nome.test.tsx` compila esta pasta inteira); cada `@ts-expect-error` reprova se a
// linha de baixo voltar a compilar.
// Provado contra o defeito: com o `TextareaProps` de antes, as duas diretivas sobram ("Unused '@ts-expect-error'").
import {Textarea} from "../../../packages/native/src/index.js";

export const bons = (
  <>
    <Textarea rows={4} />
    <Textarea invalid placeholder="Escreva" />
  </>
);

export const ruins = (
  <>
    {/* @ts-expect-error — a caixa alta é sempre de várias linhas */}
    <Textarea multiline={false} />
    {/* @ts-expect-error — não esconde o texto como senha */}
    <Textarea secureTextEntry />
  </>
);
