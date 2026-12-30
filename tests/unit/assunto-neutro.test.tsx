import {describe, expect, it} from "vitest";
import {readdirSync, readFileSync, statSync} from "node:fs";
import {join, resolve} from "node:path";

// O ASSUNTO DOS EXEMPLOS É NEUTRO (item 57 da prontidão da 1.0, 30/12/2026). O validador procura NOMES de projetos; o ASSUNTO de um
// app consumidor passava por ele, e seis exemplos do site e o README do pacote nativo falavam do ramo dele. A forma atravessa, o
// assunto não: o exemplo fala de planos, relatórios, equipes.
const PALAVRAS = /\b(garage|fuel|mileage|odometer|gasoline|ethanol|vehicles?|kgfm|horsepower|tyres?|brakes|engine oil|quilometragem|combust[ií]vel|ve[ií]culos?|motocicletas?|motos)\b/i;
const RAIZ = resolve(__dirname, "../..");

function arquivos(pasta: string, tipo: RegExp): string[] {
  return readdirSync(pasta).flatMap((n) => {
    const p = join(pasta, n);
    return statSync(p).isDirectory() ? (n === "node_modules" ? [] : arquivos(p, tipo)) : tipo.test(n) ? [p] : [];
  });
}

describe("o assunto dos exemplos é neutro", () => {
  it("no conteúdo do site, nas fichas e nos READMEs dos pacotes", () => {
    const lidos = [...arquivos(join(RAIZ, "apps/catalog/content"), /\.(mjs|md)$/), ...arquivos(join(RAIZ, "packages/contracts/registry"), /\.json$/),
      ...["react", "native", "core", "tokens", "icons", "fonts", "contracts"].map((p) => join(RAIZ, `packages/${p}/README.md`))];
    const achados = lidos.flatMap((f) => readFileSync(f, "utf8").split("\n").flatMap((l, i) => {
      const m = l.match(PALAVRAS);
      return m ? [`${f.slice(RAIZ.length + 1)}:${i + 1} «${m[0]}»`] : [];
    }));
    expect(achados).toEqual([]);
    // Lê centenas de arquivos: com a máquina cheia, os 5 s de sempre não bastam.
  }, 30_000);
});
