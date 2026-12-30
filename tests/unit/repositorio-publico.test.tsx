// ITEM 92: o repositório público não guarda a Aurea antiga, e quem procura o que mudou cai na página de versões, em inglês.
import {existsSync, readFileSync} from "node:fs";
import {join} from "node:path";
import {describe, expect, test} from "vitest";

const ler = (c: string) => readFileSync(join(process.cwd(), c), "utf8").replace(/\r\n/g, "\n");

describe("o que o repositório público mostra", () => {
  test("a página manual antiga e o exemplo que não compilava saíram", () => {
    expect(existsSync(join(process.cwd(), "apps/docs"))).toBe(false);
    expect(existsSync(join(process.cwd(), "examples/react"))).toBe(false);
  });

  test("o \"Changelog\" do rodapé e do menu, o README e o SECURITY levam à página de versões", () => {
    const gerador = ler("scripts/build-catalog.mjs");
    expect(gerador).toContain('href: "./releases.html"}, "Changelog")');
    expect(gerador).toContain('"data-changelog": "./releases.html"');
    for (const a of ["README.md", "SECURITY.md"]) expect(ler(a), a).not.toContain("](CHANGELOG.md)");
  });
});
