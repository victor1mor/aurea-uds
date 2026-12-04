// A FOLHA COMPACTADA (o lote 146, 04/12/2026): `dist/aurea.min.css` é a folha montada sem comentário e sem espaço entre
// as partes, e é o que o `@aurea-uds/core/css` entrega. Aqui: o pacote aponta para ela; ela é bem menor; e as declarações
// (cada uma com o caminho de regras e `@` até ela) são as mesmas da legível, na mesma ordem — nenhuma regra some, nenhum
// prefixo entra ou sai. No navegador, a mesma prova: `tests/visual/css-compactado.spec.ts`.
// Provado contra o defeito: sem a folha compactada (o `main` em `74afe13ec`), os três reprovam; e com uma regra apagada da
// compactada, a comparação reprova.
import {readFileSync, existsSync} from "node:fs";
import {describe, expect, it} from "vitest";
import {compactar, regras} from "../../scripts/compactar-css.mjs";

const LEGIVEL = "packages/core/dist/aurea.css";
const MIN = "packages/core/dist/aurea.min.css";

describe("a folha compactada", () => {
  it("é o que o pacote entrega em @aurea-uds/core/css", () => {
    const pkg = JSON.parse(readFileSync("packages/core/package.json", "utf8"));
    expect(pkg.exports["./css"].default).toBe("./dist/aurea.min.css");
    expect(existsSync(MIN)).toBe(true);
  });
  it("tem as mesmas declarações da legível, na mesma ordem, e é bem menor", () => {
    const legivel = readFileSync(LEGIVEL, "utf8");
    const min = readFileSync(MIN, "utf8");
    expect(min).toBe(compactar(legivel));
    const a = regras(legivel), b = regras(min);
    expect(a.length).toBeGreaterThan(10000);
    expect(b).toEqual(a);
    expect(min.length).toBeLessThan(legivel.length * 0.65);
    expect(min).not.toMatch(/\/\*/);
  });
  it("a comparação pega uma regra a menos", () => {
    const min = readFileSync(MIN, "utf8");
    const quebrada = min.replace(/-webkit-backdrop-filter:[^;}]*;?/, "");
    expect(regras(quebrada)).not.toEqual(regras(min));
  });
});
