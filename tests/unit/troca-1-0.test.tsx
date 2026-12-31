// ITEM 95: as frases que dizem "0.x" saem no dia da 1.0. A troca está pronta em `scripts/troca-1-0.mjs`; aqui está a
// trava — com a versão final em 1.0 ou mais, nenhuma sobra — e a conferência de que a troca pronta não envelheceu.
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {pathToFileURL} from "node:url";
import {describe, expect, test} from "vitest";

const modulo = () => import(/* @vite-ignore */ pathToFileURL(join(process.cwd(), "scripts/troca-1-0.mjs")).href);
const versao: string = JSON.parse(readFileSync(join(process.cwd(), "package.json"), "utf8")).version;

describe("o dia da 1.0", () => {
  test("com a versão final em 1.0 ou mais, nenhuma frase de antes sobra", async () => {
    const {sobras, ehFinalDaUm} = await modulo();
    if (!ehFinalDaUm(versao)) return;
    expect(sobras()).toEqual([]);
  });

  test("a trava enxerga as frases, e a candidata ainda não conta", async () => {
    const {sobras, ehFinalDaUm} = await modulo();
    expect([ehFinalDaUm("0.119.0"), ehFinalDaUm("1.0.0-rc.1"), ehFinalDaUm("1.0.0"), ehFinalDaUm("2.3.1")])
      .toEqual([false, false, true, true]);
    expect(sobras(() => "Aurea is still in `0.x`.").length).toBeGreaterThan(0);
    expect(sobras(() => "Aurea follows Semantic Versioning.")).toEqual([]);
  });

  test("antes da 1.0, a troca pronta ainda acha cada trecho, e depois dela só falta a Roadmap", async () => {
    const {TROCAS, trocado, sobras, ler, ehFinalDaUm} = await modulo();
    if (ehFinalDaUm(versao)) return;
    const novos = new Map(TROCAS.map((t: {arquivo: string}) => [t.arquivo, trocado(t.arquivo)]));
    const faltam: string[] = sobras((a: string) => (novos.get(a) as string) ?? ler(a)).map((s: {arquivo: string}) => s.arquivo);
    expect([...new Set(faltam)].sort()).toEqual(["apps/catalog/content/docs/roadmap.md", "apps/catalog/site-b/paginas/roadmap.mjs"]);
  });
});
