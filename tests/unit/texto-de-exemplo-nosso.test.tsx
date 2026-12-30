import {describe, expect, it} from "vitest";
import {readdirSync, readFileSync, statSync} from "node:fs";
import {join, resolve} from "node:path";

// O TEXTO DE EXEMPLO É NOSSO (item 51 da prontidão da 1.0, 30/12/2026). O `Prose` e o `BlockEditor` mostravam a história de
// demonstração de outra biblioteca, conhecida de muita gente e sem crédito. As frases dela não voltam: nem no conteúdo, nem nas
// páginas montadas, nem nos textos para assistentes. Montadas aqui em pedaços, para este arquivo não ser o achado.
const FRASES = [["joke", "tax"], ["jokes in the", "kingdom"], ["king thought long", "and hard"], ["enjoys a", "good joke"]].map((p) => p.join(" "));
const RAIZ = resolve(__dirname, "../..");

function arquivos(pasta: string): string[] {
  return readdirSync(pasta).flatMap((n) => {
    const p = join(pasta, n);
    if (statSync(p).isDirectory()) return /node_modules|\.nativo|fonts/.test(n) ? [] : arquivos(p);
    return /\.(mjs|md|html|txt|js|tsx?)$/.test(n) ? [p] : [];
  });
}

describe("o texto de exemplo é nosso", () => {
  it("nenhuma frase da história de outra biblioteca no site nem nos testes", () => {
    const achados = [...arquivos(join(RAIZ, "apps/catalog")), ...arquivos(join(RAIZ, "tests"))].flatMap((f) => {
      const t = readFileSync(f, "utf8").toLowerCase();
      return FRASES.filter((x) => t.includes(x)).map((x) => `${f.slice(RAIZ.length + 1)}: ${x}`);
    });
    expect(achados).toEqual([]);
  }, 60_000);
});
