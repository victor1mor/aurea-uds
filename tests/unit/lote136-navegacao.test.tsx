// O LOTE 136 (02/12/2026), a parte da web que se prova sem navegador: o canto do anel de foco do `Link`. O Victor viu na
// bancada o 8 de antes ao lado do 12 da referência principal e escolheu o 12 (*"ok, link com 12"*); a escala de cantos não
// tem 12, então é um token só do link, como o da dica (`--tooltip-radius`). O movimento da navegação se mede no navegador,
// em `tests/visual/lote136-navegacao.spec.ts`.
// Provado contra o defeito: com o CSS de antes (`border-radius:var(--radius-sm)`, o 8), os três reprovam.
import {describe, expect, it} from "vitest";
import {readFileSync} from "node:fs";
import {resolve} from "node:path";

const raiz = resolve(__dirname, "../..");
const ler = (p: string) => readFileSync(resolve(raiz, p), "utf8");

describe("Link · o canto do anel de foco é 12", () => {
  it("o token existe, com 12, e não é degrau da escala de cantos", () => {
    const tokens = JSON.parse(ler("packages/tokens/src/aurea.tokens.json"));
    const achar = (o: Record<string, unknown>): {$value: {value: number; unit: string}} | undefined => {
      for (const [k, v] of Object.entries(o)) {
        if (k === "link-radius") return v as never;
        if (v && typeof v === "object") { const r = achar(v as Record<string, unknown>); if (r) return r; }
      }
    };
    expect(achar(tokens)?.$value).toEqual({value: 12, unit: "px"});
    expect(ler("packages/tokens/dist/aurea.tokens.css")).toMatch(/--link-radius:12px/);
  });
  it("a regra do `.link` usa o token, e não o `--radius-sm` de antes", () => {
    const css = ler("packages/core/src/aurea.css");
    const regra = /\n\.link \{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(regra).toContain("border-radius:var(--link-radius)");
    expect(regra).not.toContain("--radius-sm");
  });
  it("na folha montada, onde há canto contínuo, ele vai a 1,5 vez (18), como os outros cantos", () => {
    expect(ler("packages/core/dist/aurea.css")).toMatch(/\.link\{corner-shape:superellipse\(1\.65\);border-radius:calc\(var\(--link-radius\) \* 1\.5\)\}/);
  });
});
