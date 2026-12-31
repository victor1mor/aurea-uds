// Item 75 (30/12/2026): o contrato publicado ensinava errado. `componentRules` era escrito à mão (5 variantes do `Button`,
// que tem 15; 9 peças que não existem, como `SeekBar`), o contrato citava um arquivo que não existe e números de ADR, e o
// arquivo da API saía com nomes de campo em português, que a 1.0 congelaria.
// A prova lê o que é publicado. Os `api-surface*.json` são gerados por `pnpm build:api-surface`.
import {existsSync, readFileSync, readdirSync} from "node:fs";
import {describe, expect, it} from "vitest";

const ler = (p: string) => readFileSync(p, "utf8");
const json = (p: string) => JSON.parse(ler(p));
const contrato = json("packages/contracts/aurea.contract.json");
const web = json("packages/contracts/api-surface.json");
const nativo = json("packages/contracts/api-surface-native.json");

const exportadas = new Set<string>([web, nativo].flatMap((s) =>
  Object.values(s.modules as Record<string, {components: {name: string; internal?: boolean}[]}>)
    .flatMap((m) => m.components.filter((c) => !c.internal).map((c) => c.name))));

const fichas = readdirSync("packages/contracts/registry").filter((f) => f.endsWith(".json"))
  .map((f) => json(`packages/contracts/registry/${f}`));

describe("os campos do arquivo da API são em inglês", () => {
  for (const [nome, arq] of [["web", web], ["native", nativo]] as const) {
    it(nome, () => {
      expect(Object.keys(arq)).toEqual(["_generated", "_rule", "schemaVersion", "totals", "_projection",
        "entryPoints", "internal", "aliases", "modules"]);
      expect(Object.keys(arq.totals)).toEqual(["modules", "components", "hooks", "literalAliases", "distinctProps",
        "publicComponents", "internalComponents", "internalHooks"]);
      for (const campo of ["_generated", "_rule", "_projection"]) expect(arq[campo]).not.toMatch(/[ãõçáéíóúâêô]/);
    });
  }
});

describe("as listas do contrato saem das peças", () => {
  const regras = contrato.componentRules as Record<string, any>;

  it("toda peça citada existe", () => {
    expect(Object.keys(regras).filter((n) => !exportadas.has(n))).toEqual([]);
  });

  it("toda ficha de peça está lá, com as variantes e os tamanhos dela", () => {
    const pecas = fichas.filter((f) => f.kind !== "hook" && f.maturity !== "Deprecated");
    expect(Object.keys(regras).sort()).toEqual(pecas.map((f) => f.name).sort());
    for (const f of pecas) {
      expect(regras[f.name].variants ?? [], f.name).toEqual(f.variants);
      expect(regras[f.name].sizes ?? [], f.name).toEqual(f.sizes);
    }
  });

  it("o Button tem as quinze variantes do código, e o Drawer diz em que prop elas vão", () => {
    expect(regras.Button.variants).toHaveLength(15);
    expect(regras.Button.variants).toContain("tertiary");
    expect(regras.Drawer.variantProp).toBe("side");
  });

  it("os pontos de quebra são os dos tokens", () => {
    const base = json("packages/tokens/src/aurea.tokens.json").base;
    const dosTokens = Object.fromEntries(Object.keys(base).filter((k) => k.startsWith("breakpoint-"))
      .map((k) => [k.slice("breakpoint-".length), base[k].$value.value]));
    expect(contrato.breakpoints).toEqual(dosTokens);
  });
});

describe("o contrato não aponta para o que não existe nem leva o processo interno", () => {
  const texto = ler("packages/contracts/aurea.contract.json");
  it("sem número de ADR", () => { expect(texto.match(/ADR-\d+/g)).toBeNull(); });
  it("sem o arquivo de referência que não está no repositório", () => {
    expect(contrato.referencePreset).toBeUndefined();
    expect(texto).not.toContain("legacy-reference");
    expect(existsSync("legacy-reference.html")).toBe(false);
  });
});
