import {expect, test} from "@playwright/test";

// OS DEFEITOS DE PEÇA QUE AS PROVAS JÁ VEEM (item 97, 30/12/2026). Uma prova que passa a enxergar mais acha defeito que
// já existia; o conserto é da peça, e não do teste. Até ele sair, o defeito entra aqui, com o motivo, e a prova passa.
//
// A LISTA SÓ DIMINUI: cada entrada é cobrada nas páginas `ancoras`. Se o defeito não aparecer mais numa delas, a prova
// reprova e manda tirar a entrada. E o `tests/unit/defeitos-conhecidos.test.tsx` trava o tamanho.
// `menos`: o navegador em que a prova não enxerga o defeito — nele, a falta não reprova.
export type Conhecido = {prova: string; chave: RegExp; ancoras: string[]; motivo: string; menos?: string[]};

// As entradas de `axe` com `@375` só aparecem na rodada semanal, que também mede no celular.
const SEMANAL = !!process.env.AUREA_SEMANAL;

export const CONHECIDOS: Conhecido[] = [
  {prova: "axe", chave: /^dependencygraph\.html( @375)?: color-contrast · <span class="graph-node-/, ancoras: ["dependencygraph.html"], menos: ["firefox"],
    motivo: "EXCEÇÃO DE PROPÓSITO (ADR-0064): com um caminho em destaque, o mapa apaga o resto; sem destaque, todo nó tem o contraste inteiro"},
  {prova: "axe", chave: /^dependencygraph\.html @375: target-size ·/, ancoras: SEMANAL ? ["dependencygraph.html"] : [],
    motivo: "no celular o mapa encolhe e o nó fica menor que 24 × 24"},
];

export function conferirConhecidos(prova: string, achados: {chave: string; texto: string}[], paginas: readonly string[]) {
  const daProva = CONHECIDOS.filter((c) => c.prova === prova);
  const novos = achados.filter((a) => !daProva.some((c) => c.chave.test(a.chave))).map((a) => a.texto);
  expect(novos, `${prova}:\n${novos.join("\n")}`).toEqual([]);
  const sumiram = daProva.filter((c) => !c.menos?.includes(test.info().project.name) && c.ancoras.some((p) => paginas.includes(p)) && !achados.some((a) => c.chave.test(a.chave)));
  expect(sumiram.map((c) => String(c.chave)), `${prova}: defeito conhecido que sumiu — tire de tests/visual/defeitos-conhecidos.ts`).toEqual([]);
}
