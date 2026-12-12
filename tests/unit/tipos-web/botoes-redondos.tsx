// A SONDA DE TIPO dos botões redondos — a auditoria da Codex, lote C, grupo W2 (o Victor, 11/12/2026: "Aprovo tudo", tirar do
// tipo). O `IconButton`, o `CloseButton` e o `ThemeToggle` herdavam do `Button` a largura que fica (`keepWidth`), que não faz
// nada num botão redondo sem texto que troca; e o `ThemeToggle` herdava o `grow`, que fazia dele uma área larga e vazia.
// Compilada pelo `tsc` de verdade (o `icone-nome.test.tsx` compila esta pasta inteira); cada `@ts-expect-error` reprova se a
// linha de baixo voltar a compilar. Provado contra o defeito: com os tipos de antes, as quatro diretivas sobram.
import {CloseButton, IconButton, ThemeToggle} from "../../../packages/react/src/index.js";

export const bons = (
  <>
    <IconButton icon="plus" label="Add" fullWidth grow quiet glow ring />
    <CloseButton label="Close notice" />
    <ThemeToggle size="lg" mode="light-dark-system" />
  </>
);

export const ruins = (
  <>
    {/* @ts-expect-error — redondo, sem texto que troca */}
    <IconButton icon="plus" label="Add" keepWidth />
    {/* @ts-expect-error — redondo, sem texto que troca */}
    <CloseButton keepWidth />
    {/* @ts-expect-error — redondo, sem texto que troca */}
    <ThemeToggle keepWidth />
    {/* @ts-expect-error — crescer fazia dele uma área larga e vazia */}
    <ThemeToggle grow />
  </>
);
