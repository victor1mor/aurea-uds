// AS DECLARAÇÕES PUBLICADAS NÃO DEPENDEM DE COMO AS PASTAS FORAM INSTALADAS (14/12/2026, a reauditoria da 0.115.1).
//
// Quando o `tsc` escreve um tipo inferido no `.d.ts`, ele põe um `import("…")` em cada referência, e o nome do módulo sai
// de onde o tipo é alcançável NA INSTALAÇÃO de quem monta. A Codex montou o `@aurea-uds/react` com o armazém virtual do
// pnpm fora do projeto, e o `data-grid.d.ts` saiu com 40 `import("@tanstack/table-core")` — um pacote que quem instala a
// Aurea não tem direto —, onde a instalação padrão escreve `import("@tanstack/react-table")`. O mesmo commit, dois
// pacotes diferentes.
//
// As duas regras:
//   1. o `data-grid.d.ts` não tem `import("…")` nenhum (o tipo dos recursos da grade é escrito, com os nomes importados
//      no topo) — o arquivo de antes tem 40, e reprova;
//   2. em todo `.d.ts` dos pacotes React e nativo, o `import("…")` que sobrar só pode nomear um pacote que o
//      `package.json` dele declara (dependência ou par), ou um caminho relativo — nunca um pacote de dentro de outro.
import {describe, expect, test} from "vitest";
import {readdirSync, readFileSync} from "node:fs";
import {join} from "node:path";

const inline = (texto: string) => [...texto.matchAll(/import\("([^"]+)"\)/g)].map((m) => m[1]);
const pacoteDe = (especificador: string) =>
  especificador.startsWith("@") ? especificador.split("/").slice(0, 2).join("/") : especificador.split("/")[0];

describe("as declarações publicadas não dependem da instalação", () => {
  test("o data-grid.d.ts não tem import() inline (o tipo dos recursos é escrito)", () => {
    const dts = readFileSync("packages/react/dist/data-grid.d.ts", "utf8");
    expect(inline(dts)).toEqual([]);
    expect(dts).not.toContain("@tanstack/table-core");
    // e o tipo público continua o mesmo nome, ligado aos recursos da grade
    expect(dts).toContain("export type DataGridFeatures = typeof recursosDaGrade;");
  });

  for (const pacote of ["react", "native"]) {
    test(`@aurea-uds/${pacote}: todo import() inline nomeia um pacote declarado`, () => {
      const pj = JSON.parse(readFileSync(join("packages", pacote, "package.json"), "utf8"));
      const declarados = new Set([...Object.keys(pj.dependencies ?? {}), ...Object.keys(pj.peerDependencies ?? {})]);
      const dist = join("packages", pacote, "dist");
      const fora: string[] = [];
      for (const f of readdirSync(dist).filter((f) => f.endsWith(".d.ts"))) {
        for (const e of inline(readFileSync(join(dist, f), "utf8"))) {
          if (e.startsWith(".")) continue;
          if (!declarados.has(pacoteDe(e))) fora.push(`${f}: import("${e}")`);
        }
      }
      expect(fora).toEqual([]);
    });
  }
});
