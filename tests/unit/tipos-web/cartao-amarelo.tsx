// A SONDA DE TIPO do cartão amarelo na web — o lote 145, 04/12/2026 (o Victor, na bancada: "Bancada Aprovada"): o
// `Card variant="brand"` segue a regra do celular. Compilada pelo `tsc` de verdade (a chama o `icone-nome.test.tsx`, que
// compila esta pasta inteira). Cada `@ts-expect-error` é uma regra do TIPO: o `tsc` reprova se a linha de baixo compilar.
// Provado contra o defeito: com o `CardProps` da 0.108.0, as três diretivas sobram ("Unused '@ts-expect-error'").
import {Button, Card} from "../../../packages/react/src/index.js";

export const bons = (
  <>
    <Card variant="brand" action={<Button>Assinar</Button>}>Plano Pro</Card>
    {/* O apelido continua livre (o site o usa decorando e como link). */}
    <Card fill="brand">Destaque</Card>
    <Card variant="interactive" render={<a href="#a" />}>Link</Card>
  </>
);

export const ruins = (
  <>
    {/* @ts-expect-error — sem `action`, o cartão amarelo não compila */}
    <Card variant="brand">Plano Pro</Card>
    {/* @ts-expect-error — o cartão amarelo não é um link inteiro */}
    <Card variant="brand" action={<Button>Assinar</Button>} render={<a href="#a" />}>Plano Pro</Card>
    {/* @ts-expect-error — nem tocável inteiro */}
    <Card variant="brand" action={<Button>Assinar</Button>} onPress={() => {}}>Plano Pro</Card>
  </>
);
