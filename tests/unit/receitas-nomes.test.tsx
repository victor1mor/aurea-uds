// AS RECEITAS SÓ CITAM O QUE EXISTE (item 88 da verificação da 1.0, 30/12/2026). Vinte e uma das 23 mandavam usar classes
// que o core não tem mais (`.flow-panel`, `.pattern-kpis`, `.builder-canvas`…): quem copiava não via nada acontecer. Aqui
// toda `.classe` entre crases em `patterns/` tem de existir no CSS do core, e todo nome com maiúscula tem de ser uma peça
// do pacote ou um padrão do contrato.
import {readdirSync, readFileSync} from "node:fs";
import {join} from "node:path";

const RAIZ = join(__dirname, "../..");
const css = readFileSync(join(RAIZ, "packages/core/src/aurea.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const classes = new Set([...css.matchAll(/\.([a-zA-Z][\w-]*)/g)].map(m => m[1]));
const contrato = JSON.parse(readFileSync(join(RAIZ, "packages/contracts/aurea.contract.json"), "utf8"));
const pecas = readdirSync(join(RAIZ, "packages/contracts/registry")).map(f => f.replace(/\.json$/, ""));
// Nomes de padrão do contrato (aplicação e operação) e o tipo que a ficha do `FileInput` exporta.
const nomes = new Set([...pecas, ...Object.keys(contrato.applicationPatterns.patterns ?? {}),
  ...Object.keys(contrato.operationalPatterns.patterns ?? {}), "FileRejection",
  ...Object.values(contrato.applicationPatterns.archetypes).flatMap((a: any) => a.patterns)]);

/** O que o texto cita entre crases e que não existe. */
export function inexistentes(md: string): string[] {
  const fora: string[] = [];
  for (const [, trecho] of md.matchAll(/`([^`\n]+)`/g)) {
    for (const [, classe] of trecho.matchAll(/(?<![\w/)\]-])\.([a-z][a-z0-9]*(?:-[a-z0-9]+)*\*?)(?![\w(-])/g)) {
      if (/^(md|tsx|ts|js|mjs|css|json)$/.test(classe)) continue;
      const existe = classe.endsWith("*") ? [...classes].some(c => c.startsWith(classe.replace(/[-*]+$/, ""))) : classes.has(classe);
      if (!existe) fora.push(`.${classe}`);
    }
    if (/^[A-Z][a-z]+[A-Za-z]*$/.test(trecho) && !nomes.has(trecho)) fora.push(trecho);
  }
  return fora;
}

test("controle: acha a classe e a peça que não existem, e aceita as que existem", () => {
  expect(inexistentes("The `.flow-panel` of a `Wizard`; a `.stepper` in a `Stepper`, in `saas_admin.md`."))
    .toEqual([".flow-panel", "Wizard"]);
});

test.each(readdirSync(join(RAIZ, "patterns")).filter(f => f.endsWith(".md")))("%s cita só o que existe", f => {
  expect(inexistentes(readFileSync(join(RAIZ, "patterns", f), "utf8"))).toEqual([]);
});
