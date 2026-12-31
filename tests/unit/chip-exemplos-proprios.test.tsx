// OS EXEMPLOS PRÓPRIOS DO CHIP (a revalidação da Codex da 0.115.0, 12/12/2026): a matriz do catálogo achou 11 valores do
// Chip mostrados só na página do Badge — nove tons (offline, review, red, orange, green, teal, cyan, violet, pink), o
// `showZero` e o `invisible`. Agora a página do Chip tem os dela: os 18 tons em três grupos e a contagem no canto.
// Esta prova cobra que TODO tom da ficha do Chip aparece no código de um exemplo da página DELE (não na do Badge), e que
// a contagem usa `showZero` e `invisible` com o `anchor` (fora do canto eles não fazem nada).
// Provado contra o defeito: com o `_starters.mjs` da 0.115.0 (o Chip só com o exemplo do topo), reprova em 15 tons.
import {describe, expect, it} from "vitest";
import {readFileSync} from "node:fs";
import {join} from "node:path";
// @ts-expect-error — módulo .mjs sem tipos
import starters from "../../apps/catalog/content/_starters.mjs";
// @ts-expect-error — módulo .mjs sem tipos
import {aparece} from "../../scripts/catalogo-fiel.mjs";

const ficha = JSON.parse(readFileSync(join(process.cwd(), "packages/contracts/registry/Chip.json"), "utf8"));
const chip = starters.Chip;
const codigo = [chip.code, ...(chip.examples ?? []).map((e: {code: string}) => e.code)].join("\n");

describe("a página do Chip mostra os valores com o nome Chip", () => {
  it("todo tom da ficha aparece num exemplo do Chip", () => {
    const faltam = (ficha.variants as string[]).filter((t) => !aparece(codigo, "tone", t === "primary" ? "brand" : t) || !/<Chip\b/.test(codigo));
    expect(faltam).toEqual([]);
  });
  it("a contagem no canto usa showZero e invisible", () => {
    const ex = (chip.examples ?? []).find((e: {code: string}) => /\banchor=/.test(e.code));
    expect(ex, "um exemplo com anchor").toBeTruthy();
    expect(aparece(ex.code, "showZero", true)).toBe(true);
    expect(aparece(ex.code, "invisible", true)).toBe(true);
    expect(ex.code).toMatch(/<Chip\b[^>]*\banchor=/);
  });
  it("todo exemplo novo desenha (tem render)", () => {
    for (const e of chip.examples ?? []) expect(typeof e.render, e.title).toBe("function");
  });
});
