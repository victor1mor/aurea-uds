// GAR-05 (06/10/2026) · uma faixa escura dentro de uma página clara não pode herdar as regras de
// tema claro. O `aurea.css` tinha 22 seletores `[data-theme="light"] X`, e eles continuavam valendo
// dentro de `<section data-theme="dark">`: o botão de contorno saía com a tinta escurecida do claro
// sobre o fundo escuro.
//
// Toda regra assim leva a guarda de força zero (a de dois níveis até a 0.91.0; a de hoje, do D19 — lote 127, 01/12/2026 —,
// vê o tema mais perto do elemento, ele mesmo ou um ancestral, até quatro temas um dentro do outro: `guarda()`, no
// `scripts/tema-implicito.mjs`)
// e este teste lê o CSS e reprova seletor de tema claro sem ela — o de hoje e o de amanhã. O
// efeito no navegador é medido em `tests/visual/tema-na-secao.spec.ts`.
// Provado contra o defeito: com o CSS de antes, reprova listando os 22.
import {readFileSync} from "node:fs";
import {guarda} from "../../scripts/tema-implicito.mjs";

const GUARDA = guarda("dark", "light");
const GUARDA_ESCURO = guarda("light", "dark");
const css = readFileSync("packages/core/src/aurea.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

// Separa uma lista de seletores pelas vírgulas de FORA dos parênteses.
const separar = (lista: string) => {
  const partes: string[] = [];
  let nivel = 0, atual = "";
  for (const c of lista) {
    if (c === "(") nivel++;
    if (c === ")") nivel--;
    if (c === "," && nivel === 0) { partes.push(atual.trim()); atual = ""; } else atual += c;
  }
  if (atual.trim()) partes.push(atual.trim());
  return partes;
};

// Os seletores de toda regra comum (não `@media`/`@container`/`@property`, que não têm `[data-theme`).
const seletores = [...css.matchAll(/([^{}]+)\{/g)].flatMap((m) => separar(m[1].replace(/^[\s\S]*;/, "")));
const deTemaClaro = seletores.filter((s) => s.startsWith('[data-theme="light"] '));

describe("GAR-05 · regra de tema claro não vaza para a faixa escura", () => {
  test("existem regras de tema claro com descendente (o teste não passa por vacuidade)", () => {
    expect(deTemaClaro.length).toBeGreaterThanOrEqual(22);
  });

  test("toda regra `[data-theme=\"light\"] X` termina com a guarda", () => {
    expect(deTemaClaro.filter((s) => !s.endsWith(GUARDA))).toEqual([]);
  });
});

// D19 (lote 127, 01/12/2026): a guarda de dois níveis deixava o de dentro de escuro → claro → escuro com a regra do claro
// (o campo saía com a cor do cartão), e o `Card variant="contrast"` — que É o escuro — com a regra do claro de fora.
// Com a guarda de antes, este teste reprova as 51.
describe("D19 · tema dentro de tema", () => {
  const deTemaEscuro = seletores.filter((s) => s.startsWith('[data-theme="dark"] '));
  test("toda regra `[data-theme=\"dark\"] X` termina com a guarda do escuro", () => {
    expect(deTemaEscuro.length).toBeGreaterThanOrEqual(10);
    expect(deTemaEscuro.filter((s) => !s.endsWith(GUARDA_ESCURO))).toEqual([]);
  });
  test("a guarda de dois níveis não sobrou em lugar nenhum", () => {
    expect(css).not.toContain(':where(:not([data-theme="dark"] *),[data-theme="dark"] [data-theme="light"] *)');
    expect(css).not.toContain(':where(:not([data-theme="light"] *),[data-theme="light"] [data-theme="dark"] *)');
  });
});
