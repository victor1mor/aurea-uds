import {expect} from "@playwright/test";

// OS DEFEITOS DE PEÇA QUE AS PROVAS JÁ VEEM (item 97, 30/12/2026). Uma prova que passa a enxergar mais acha defeito que
// já existia; o conserto é da peça, e não do teste. Até ele sair, o defeito entra aqui, com o motivo, e a prova passa.
//
// A LISTA SÓ DIMINUI: cada entrada é cobrada nas páginas `ancoras`. Se o defeito não aparecer mais numa delas, a prova
// reprova e manda tirar a entrada. E o `tests/unit/defeitos-conhecidos.test.tsx` trava o tamanho.
export type Conhecido = {prova: string; chave: RegExp; ancoras: string[]; motivo: string};

// As entradas de `axe` com `@375` só aparecem na rodada semanal, que também mede no celular.
const SEMANAL = !!process.env.AUREA_SEMANAL;

export const CONHECIDOS: Conhecido[] = [
  {prova: "fonte", chave: /^\.code-block code → monospace$/, ancoras: ["button.html"],
    motivo: "peça (core): o `<code>` dentro do CodeBlock fica na monospace do navegador, e não na IBM Plex Mono"},
  {prova: "fonte", chave: /^code\.(hk-apagado)? → monospace$/, ancoras: ["native-accordion.html", "hooks.html"],
    motivo: "site: o `<code>` das tabelas das páginas do nativo e da página de hooks sem a fonte de código"},
  {prova: "fonte-skin", chave: /monospace/, ancoras: ["skin"],
    motivo: "o mesmo defeito do CodeBlock, medido no banco do skin.spec"},
  {prova: "axe", chave: /^costmeter\.html( @375)?: landmark-unique ·/, ancoras: ["costmeter.html"],
    motivo: "o CostMeter é uma região com o rótulo padrão; dois exemplos abertos na página viram duas regiões iguais"},
  {prova: "axe", chave: /^dependencygraph\.html( @375)?: color-contrast · <span class="graph-node-/, ancoras: ["dependencygraph.html"],
    motivo: "nós apagados do mapa (caminho em destaque) abaixo do contraste; falta decidir se é exceção de propósito"},
  {prova: "axe", chave: /^dependencygraph\.html @375: target-size ·/, ancoras: SEMANAL ? ["dependencygraph.html"] : [],
    motivo: "no celular o mapa encolhe e o nó fica menor que 24 × 24"},
];

export function conferirConhecidos(prova: string, achados: {chave: string; texto: string}[], paginas: readonly string[]) {
  const daProva = CONHECIDOS.filter((c) => c.prova === prova);
  const novos = achados.filter((a) => !daProva.some((c) => c.chave.test(a.chave))).map((a) => a.texto);
  expect(novos, `${prova}:\n${novos.join("\n")}`).toEqual([]);
  const sumiram = daProva.filter((c) => c.ancoras.some((p) => paginas.includes(p)) && !achados.some((a) => c.chave.test(a.chave)));
  expect(sumiram.map((c) => String(c.chave)), `${prova}: defeito conhecido que sumiu — tire de tests/visual/defeitos-conhecidos.ts`).toEqual([]);
}
