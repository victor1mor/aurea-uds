// ITEM 93: os documentos de trabalho dizem o mesmo. Aqui, o que uma máquina confere: o índice das decisões não volta a
// pôr uma decisão COM ficha na tabela das que não têm, nenhuma ficha de versão já passada se diz por publicar, e o guia de
// construir não volta a contradizer o CLAUDE.md nas regras que mudaram.
import {readdirSync, readFileSync} from "node:fs";
import {join} from "node:path";
import {describe, expect, test} from "vitest";

const ler = (c: string) => readFileSync(join(process.cwd(), c), "utf8").replace(/\r\n/g, "\n");
const versao = JSON.parse(ler("package.json")).version.split(".").map(Number) as number[];
const antes = (v: string) => { const [a, b, c] = v.split(".").map(Number) as [number, number, number];
  return a < versao[0]! || (a === versao[0] && (b < versao[1]! || (b === versao[1] && c < versao[2]!))); };

describe("os documentos de trabalho", () => {
  test("decisão com ficha não fica na tabela das que não têm", () => {
    const indice = ler("decisions/README.md");
    const secao = indice.slice(indice.indexOf("## As decisões que NÃO ganharam ADR"), indice.indexOf("**Ainda abertas"));
    expect(secao.length).toBeGreaterThan(100);
    expect(secao.match(/\]\(\d{4}-[^)]*\)/g) ?? []).toEqual([]);
  });

  test("nenhuma ficha de uma versão que já passou se diz por publicar", () => {
    const velhas = readdirSync(join(process.cwd(), "decisions")).filter((f) => /^\d{4}-.*\.md$/.test(f)).flatMap((f) => {
      const estado = /- \*\*Estado:\*\*[^\n]*(?:\n  [^\n]*)*/.exec(ler(`decisions/${f}`))?.[0] ?? "";
      const m = /`(\d+\.\d+\.\d+)`\s*\(ainda não(?:\s+)publicada\)|em construção na `(\d+\.\d+\.\d+)`/.exec(estado);
      const v = m?.[1] ?? m?.[2];
      return v && antes(v) ? [`${f}: ${v}`] : [];
    });
    expect(velhas).toEqual([]);
  });

  test("o guia de construir segue as regras de hoje", () => {
    const guia = ler("docs/BUILDING.md");
    for (const trecho of ["ADR-0096", "Uma versão e um pedido por leva", "só a bancada e os testes do que mudou"]) {
      expect(guia, trecho).toContain(trecho);
    }
    expect(ler("docs/DIRECTION.md")).not.toMatch(/Nunca[^.]*`Utilities`/);
  });
});
