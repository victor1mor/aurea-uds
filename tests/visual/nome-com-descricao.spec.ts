import {test, expect} from "@playwright/test";
import {createElement as h} from "react";
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {renderToStaticMarkup} from "react-dom/server";
import * as A from "../../packages/react/dist/index.js";

// O NOME COM DESCRIÇÃO (o lote 142, 03/12/2026 — o Victor, na bancada das decisões: *"Rádio e chave iguais à caixa"*).
// Com `description`, a `Checkbox` mostra o nome no peso dos rótulos (500, 14) e a descrição pequena e regular (12/16,
// 400); o `Radio` e o `Switch` saíam com o nome em negrito (o `<strong>` sem a regra da caixa) e a descrição do tamanho
// do nome. Medido no navegador, com a letra CALCULADA, nos dois temas e na Ember. Com o CSS da 0.101.0, o `Radio` e o
// `Switch` reprovam (700 no nome, 14/500 na descrição).
const CSS = readFileSync(join(process.cwd(), "packages/core/dist/aurea.css"), "utf8");
const pecas = renderToStaticMarkup(h("div", null,
  h("div", {id: "caixa"}, h(A.Checkbox, {label: "Email", description: "A copy of every invoice"})),
  h("div", {id: "radio"}, h(A.Radio, {name: "r", label: "Email", description: "A copy of every invoice"})),
  h("div", {id: "chave"}, h(A.Switch, {label: "Email", description: "A copy of every invoice"})),
  h("div", {id: "cartao"}, h(A.RadioGroup, {label: "Plan", variant: "card"},
    h(A.Radio, {value: "a", label: "Email", description: "A copy of every invoice"})))));

for (const [tema, marca] of [["light", ""], ["dark", ""], ["light", "ember"], ["dark", "ember"]] as const) {
  test(`o rádio e a chave com descrição são iguais à caixa — ${tema}${marca ? ", ember" : ""}`, async ({page}) => {
    await page.setContent(`<!doctype html><html data-theme="${tema}"${marca ? ` data-brand="${marca}"` : ""}><head><meta charset="utf-8">`
      + `<style>${CSS}</style></head><body>${pecas}</body></html>`);
    const m = await page.evaluate(() => Object.fromEntries(["caixa", "radio", "chave", "cartao"].map((id) => {
      const raiz = document.getElementById(id)!;
      const nome = getComputedStyle(raiz.querySelector("strong")!), desc = getComputedStyle(raiz.querySelector("strong ~ .muted")!);
      return [id, {nome: `${nome.fontWeight}/${nome.fontSize}`, desc: `${desc.fontWeight}/${desc.fontSize}/${desc.lineHeight}`}];
    })));
    expect(m.caixa).toEqual({nome: "500/14px", desc: "400/12px/16px"});
    expect(m.radio).toEqual(m.caixa);
    expect(m.chave).toEqual(m.caixa);
    expect(m.cartao).toEqual(m.caixa);
  });
}
