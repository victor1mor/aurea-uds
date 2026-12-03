import {test, expect} from "@playwright/test";
import {createElement as h} from "react";
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {renderToStaticMarkup} from "react-dom/server";
import * as A from "../../packages/react/dist/index.js";

// A PERGUNTA DO ACCORDION É UM TÍTULO (o lote 142 — decidido pelo Victor em 24/11/2026, *"Sim, antes da 1.0"*). Quem usa
// leitor de tela pula de título em título; a pergunta tem de estar nessa lista, com o nível 3 do nativo. E na tela nada
// muda: o `h3` tem a letra do gatilho — solto, dentro do `Prose` (que dá tamanho e peso ao `h3`) e nas variações `lg` e
// `plus`. Com o pacote da 0.101.0 a primeira prova reprova (a pergunta era um `<span>`, sem título nenhum).
const CSS = readFileSync(join(process.cwd(), "packages/core/dist/aurea.css"), "utf8");
const itens = [{id: "a", title: "Can I cancel?", content: "Yes, any time."}, {id: "b", title: "Is there a trial?", content: "Fourteen days."}];
const pecas = renderToStaticMarkup(h("div", null,
  h("div", {id: "solto"}, h(A.Accordion, {items: itens})),
  h("div", {id: "prosa", className: "prose"}, h(A.Accordion, {items: itens})),
  h("div", {id: "grande"}, h(A.Accordion, {items: itens, size: "lg", indicator: "plus"}))));

for (const [tema, marca] of [["light", ""], ["dark", "ember"]] as const) {
  test(`a pergunta é um título de nível 3, com a letra do gatilho — ${tema}${marca ? ", ember" : ""}`, async ({page}) => {
    await page.setContent(`<!doctype html><html data-theme="${tema}"${marca ? ` data-brand="${marca}"` : ""}><head><meta charset="utf-8">`
      + `<style>${CSS}</style></head><body>${pecas}</body></html>`);
    await expect(page.getByRole("heading", {level: 3, name: "Can I cancel?"})).toHaveCount(3);
    await expect(page.getByRole("heading", {level: 3, name: "Is there a trial?"})).toHaveCount(3);
    const m = await page.evaluate(() => ["solto", "prosa", "grande"].map((id) => {
      const s = document.querySelector(`#${id} summary`)!, t = s.querySelector(".accordion-title")!;
      const cs = getComputedStyle(s), ct = getComputedStyle(t);
      const letra = (c: CSSStyleDeclaration) => [c.fontFamily, c.fontSize, c.fontWeight, c.lineHeight, c.letterSpacing, c.color].join(" | ");
      return {id, gatilho: letra(cs), titulo: letra(ct), margem: ct.margin};
    }));
    for (const x of m) {
      expect(x.titulo, `${x.id}: a letra do título é a do gatilho`).toBe(x.gatilho);
      expect(x.margem, `${x.id}: sem a margem do navegador`).toBe("0px");
    }
  });
}
