// A SONDA DE TIPO do botão redondo do nativo — a auditoria da Codex, lote C (o Victor, 11/12/2026: "Tirar do tipo"). O
// `IconButton` e o `ThemeToggle` herdavam do `Button` o SEGURAR PARA CONFIRMAR (`onHoldConfirm`, `holdDuration`,
// `holdConfirmed`) e não o usavam: segurar não enchia, e o toque agia na hora. Como na web, que já os omite.
// Compilada pelo `tsc` de verdade (o `icone-nome.test.tsx` compila esta pasta inteira); cada `@ts-expect-error` reprova se a
// linha de baixo voltar a compilar. Provado contra o defeito: com o `IconButtonBase` de antes, as seis diretivas sobram.
import {Button, IconButton, ThemeToggle} from "../../../packages/native/src/index.js";

export const bons = (
  <>
    <IconButton name="trash" label="Delete" onPress={() => {}} />
    <ThemeToggle size="lg" />
    <Button onHoldConfirm={() => {}} holdDuration={1500} holdConfirmed={false}>Hold to delete</Button>
  </>
);

export const ruins = (
  <>
    {/* @ts-expect-error — o botão redondo não segura para confirmar */}
    <IconButton name="trash" label="Delete" onHoldConfirm={() => {}} />
    {/* @ts-expect-error — o botão redondo não segura para confirmar */}
    <IconButton name="trash" label="Delete" holdDuration={1500} />
    {/* @ts-expect-error — o botão redondo não segura para confirmar */}
    <IconButton name="trash" label="Delete" holdConfirmed />
    {/* @ts-expect-error — o botão de tema não segura para confirmar */}
    <ThemeToggle onHoldConfirm={() => {}} />
    {/* @ts-expect-error — o botão de tema não segura para confirmar */}
    <ThemeToggle holdDuration={1500} />
    {/* @ts-expect-error — o botão de tema não segura para confirmar */}
    <ThemeToggle holdConfirmed={false} />
  </>
);
