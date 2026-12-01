import {describe, expect, it} from "vitest";
import {readdirSync} from "node:fs";
import {join} from "node:path";
import {BLOCOS, emBlocos, pisoDoBloco} from "../visual/blocos";

// O lote 129 (01/12/2026) partiu as varreduras de página em blocos para a CI rodar em partes. A promessa é que nada
// deixa de ser medido: os blocos juntos são a lista inteira, cada página uma vez só.
describe("as varreduras em blocos de páginas", () => {
  it("os blocos juntos são a lista inteira, sem repetir e sem perder página", () => {
    const dir = join(process.cwd(), "apps/catalog");
    const paginas = [...readdirSync(dir).filter((f) => f.endsWith(".html")).sort(),
      ...readdirSync(join(dir, "embeds")).filter((f) => f.endsWith(".html")).sort().map((f) => `embeds/${f}`)];
    expect(paginas.length).toBeGreaterThan(BLOCOS * 10);
    const blocos = emBlocos(paginas);
    expect(blocos).toHaveLength(BLOCOS);
    const juntos = blocos.flat();
    expect(juntos).toHaveLength(paginas.length);
    expect(new Set(juntos).size).toBe(paginas.length);
    expect([...juntos].sort()).toEqual([...paginas].sort());
    // Blocos do mesmo tamanho (no máximo um a mais), para as partes da CI terminarem juntas.
    const tamanhos = blocos.map((b) => b.length);
    expect(Math.max(...tamanhos) - Math.min(...tamanhos)).toBeLessThanOrEqual(1);
  });

  it("uma lista curta (a `AUREA_PAGINAS`) com um bloco só fica inteira", () => {
    expect(emBlocos(["a.html", "b.html"], 1)).toEqual([["a.html", "b.html"]]);
  });

  it("o piso da guarda é a fração do bloco", () => {
    const lista = Array.from({length: 120}, (_, i) => i);
    expect(pisoDoBloco(100, emBlocos(lista)[0], lista)).toBe(8);
    expect(pisoDoBloco(100, lista, lista)).toBe(100);
  });
});
