import {test, expect, type Page} from "@playwright/test";
import {createElement as h} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import * as A from "../../packages/react/dist/index.js";
import {DataGrid} from "../../packages/react/dist/data-grid.js";

// O item 30 da verificação de 27/12/2026: a `Table` e a `DataGrid` pediam 720 de largura e cortavam a última coluna, até com
// duas colunas e em tela grande. Agora cabem por padrão (a moldura só rola de lado quando nem com o texto quebrado cabe).
// Com o core da 0.120.0, reprovam os três primeiros (a caixa de 360 e a de 680 rolam).
async function abrir(p: Page, baseURL: string | undefined, largura: number, corpo: string) {
  await p.setViewportSize({width: 1280, height: 663});
  const url = `${baseURL}/__tabela-cabe`;
  await p.route(url, (r) => r.fulfill({contentType: "text/html; charset=utf-8",
    body: `<!doctype html><html data-theme="light"><head><meta charset="utf-8"><link rel="stylesheet" href="/packages/fonts/dist/fonts.css">
      <link rel="stylesheet" href="/packages/core/dist/aurea.css"></head><body style="margin:0;padding:16px"><div id="caixa" style="width:${largura}px">${corpo}</div></body></html>`}));
  await p.goto(url, {waitUntil: "networkidle"});
}
const tabela = (colunas: number, palavra: string, props: Record<string, unknown> = {}) => h(A.Table, {caption: "Preços", ...props},
  h("thead", null, h("tr", null, ...Array.from({length: colunas}, (_, i) => h("th", {key: i}, `Column ${i + 1}`)))),
  h("tbody", null, h("tr", null, ...Array.from({length: colunas}, (_, i) => h("td", {key: i}, palavra)))));
const medir = (p: Page, seletor: string) => p.evaluate((s) => {
  const caixa = document.querySelector<HTMLElement>(s)!; const ultima = caixa.querySelector("thead th:last-child")!.getBoundingClientRect();
  return {rola: caixa.scrollWidth > caixa.clientWidth, sobra: Math.round(caixa.getBoundingClientRect().right - ultima.right)};
}, seletor);

test("item 30 · duas colunas cabem em 360: a última coluna aparece inteira", async ({page: p, baseURL}) => {
  await abrir(p, baseURL, 360, renderToStaticMarkup(tabela(2, "Active")));
  const m = await medir(p, ".table-region");
  expect(m.rola, JSON.stringify(m)).toBe(false);
  expect(m.sobra, "a última coluna acaba dentro da moldura").toBeGreaterThanOrEqual(0);
});

test("item 30 · numa coluna de texto de 680, três colunas cabem sem rolar", async ({page: p, baseURL}) => {
  await abrir(p, baseURL, 680, renderToStaticMarkup(tabela(3, "Waiting for review by the team")));
  expect((await medir(p, ".table-region")).rola).toBe(false);
});

test("item 30 · a `DataGrid` também cabe por padrão", async ({page: p, baseURL}) => {
  await abrir(p, baseURL, 360, renderToStaticMarkup(h(A.AureaProvider, null,
    h(DataGrid, {label: "G", data: [{n: "Plano", v: "Ativo"}], columns: [{accessorKey: "n", header: "Name"}, {accessorKey: "v", header: "Status"}]}))));
  expect((await medir(p, ".table-wrap")).rola).toBe(false);
});

test("item 30 · quando não cabe nem com o texto quebrado, a moldura continua rolando de lado", async ({page: p, baseURL}) => {
  await abrir(p, baseURL, 360, renderToStaticMarkup(tabela(8, "Uncompressible")));
  const m = await medir(p, ".table-region");
  expect(m.rola, JSON.stringify(m)).toBe(true);
});
