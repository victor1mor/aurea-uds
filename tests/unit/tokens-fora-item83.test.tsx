// Item 83 (30/12/2026): 19 cores que nenhuma peça usava saem antes da 1.0 (as 11 `--oracle-*` e as 8 cores de estado
// antigas). Aqui se cobra que elas não voltem por engano e que nada no código passe a pedi-las: um `var()` de cor que
// não existe some da tela sem erro nenhum.
import {readFileSync, readdirSync} from "node:fs";
import {join} from "node:path";
import {describe, expect, it} from "vitest";

const FORA = [
  "oracle-50", "oracle-100", "oracle-200", "oracle-300", "oracle-400", "oracle-500", "oracle-600", "oracle-700",
  "oracle-800", "oracle-900", "oracle-950", "danger-500", "danger-800", "info-500", "info-800", "success-500",
  "success-700", "warning-500", "warning-800",
];
const camelo = (n: string) => n.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());

/** Os fontes que desenham: CSS e código dos pacotes, o site e o app de prova do celular. */
function fontes(dir: string): string[] {
  return readdirSync(dir, {withFileTypes: true}).flatMap((e) => {
    const caminho = join(dir, e.name);
    if (e.isDirectory()) return ["node_modules", "dist", "assets", "releases"].includes(e.name) ? [] : fontes(caminho);
    return /\.(css|tsx?|mjs|jsx?)$/.test(e.name) ? [caminho] : [];
  });
}

describe("as 19 cores sem uso saíram", () => {
  const tokens = JSON.parse(readFileSync("packages/tokens/src/aurea.tokens.json", "utf8")) as object;

  it("não são mais declaradas em nenhum tema nem marca", () => {
    const achadas: string[] = [];
    const anda = (o: unknown, caminho: string) => {
      if (!o || typeof o !== "object") return;
      for (const [k, v] of Object.entries(o)) {
        if (FORA.includes(k)) achadas.push(`${caminho}/${k}`);
        anda(v, `${caminho}/${k}`);
      }
    };
    anda(tokens, "");
    expect(achadas).toEqual([]);
  });

  it("nenhum token aponta para uma delas, e nenhum código as pede", {timeout: 60_000}, () => {
    const pedidos = [
      // em CSS e em texto de `var()`
      new RegExp(`--(?:color-)?(?:${FORA.join("|")})(?![\\w-])`),
      // no celular: `t.color.warning500`
      new RegExp(`\\.color\\??\\.(?:${FORA.map(camelo).join("|")})\\b`),
    ];
    const referencia = new RegExp(`\\{(?:[a-z]+\\.)*(?:${FORA.join("|")})\\}`);
    expect(JSON.stringify(tokens)).not.toMatch(referencia);
    const usam = ["packages/core/src", "packages/react/src", "packages/native/src", "apps/catalog/site-b",
      "apps/catalog/content", "apps/native-smoke"]
      .flatMap(fontes)
      .filter((f) => pedidos.some((re) => re.test(readFileSync(f, "utf8"))));
    expect(usam).toEqual([]);
  });
});
