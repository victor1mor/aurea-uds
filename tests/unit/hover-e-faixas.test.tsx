// O LOTE 120b (29/11/2026) · a segunda parte dos defeitos de CSS que o Victor decidiu "antes da 1.0" (24/11/2026):
//   D5 · o "mouse em cima" (`:hover`) sem guarda: no celular, depois de um toque, a peça ficava acesa com a cor de mouse em
//        cima. Toda regra com `:hover` mora dentro de `@media (hover:hover)` — o padrão de mercado. A regra que misturava o
//        mouse com outro estado (`:focus-visible`, `[data-highlighted]`, `.active`, `:active`, `:focus-within`, `:checked`) foi separada: o outro estado continua valendo no toque.
//   D2 · as frestas entre os pontos de quebra: `max-width:47.9375em` × `min-width:48em` deixava a largura quebrada (767,5,
//        com zoom ou tela de alta densidade) sem nenhum dos dois arranjos; e `max-width:40em` × `min-width:40em` valiam os
//        dois em 640. A pergunta de "abaixo de" é a faixa (`width < 48em`), que não deixa buraco.
// Vale para o core, o topo do site (o `chrome` do `build-catalog.mjs`), as páginas do site e as perguntas do JavaScript.
// Provado contra o defeito: com os arquivos de antes (o `main` em `5007b8b4`), os dois blocos reprovam — 113 regras de
// mouse sem guarda no core, 24 no site, e 92 consultas com `max-width`.
import {readFileSync, readdirSync} from "node:fs";
import {join} from "node:path";
import {describe, expect, it} from "vitest";

const raiz = join(__dirname, "..", "..");
const ler = (p: string) => readFileSync(join(raiz, p), "utf8");
const chrome = () => {
  const t = ler("scripts/build-catalog.mjs");
  const a = t.indexOf("const chrome = `") + "const chrome = `".length;
  return t.slice(a, t.indexOf("\n`", a));
};
const paginas = readdirSync(join(raiz, "apps/catalog/site-b/css")).filter((f) => f.endsWith(".css"))
  .map((f) => [`site-b/css/${f}`, ler(`apps/catalog/site-b/css/${f}`)] as const);
const FOLHAS: (readonly [string, string])[] = [
  ["packages/core/src/aurea.css", ler("packages/core/src/aurea.css")],
  ["packages/core/dist/aurea.css", ler("packages/core/dist/aurea.css")],
  ["build-catalog.mjs (chrome)", chrome()],
  ...paginas,
];

// Comentário e texto entre aspas viram espaço (o mesmo tamanho): `{` dentro deles não abre bloco.
function semComentario(css: string) {
  return css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "))
    .replace(/"[^"\n]*"|'[^'\n]*'/g, (m) => m[0] + "x".repeat(m.length - 2) + m[0]);
}

/** As regras com `:hover` que não estão dentro de um `@media` que pergunta pelo mouse. */
export function mouseSemGuarda(css: string): string[] {
  const t = semComentario(css);
  const pilha: string[] = [];
  const achadas: string[] = [];
  let ini = 0;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (c === "{") {
      const sel = t.slice(ini, i).trim();
      if (sel.includes(":hover") && !sel.startsWith("@") && !pilha.some((p) => p.startsWith("@media") && /\bhover\s*:\s*hover\b/.test(p)))
        achadas.push(sel.replace(/\s+/g, " "));
      pilha.push(sel);
      ini = i + 1;
    } else if (c === "}") { pilha.pop(); ini = i + 1; }
    else if (c === ";") ini = i + 1;
  }
  return achadas;
}

/** As consultas de mídia e de contêiner que perguntam "até" (`max-width`) — a forma que deixa a fresta. */
export function consultasComMax(css: string): string[] {
  return [...semComentario(css).matchAll(/@(?:media|container)\b[^{;]*/g)].map((m) => m[0].trim())
    .filter((q) => /\bmax-(?:width|height|inline-size|block-size)\s*:/.test(q));
}

describe("D5 · o mouse em cima só onde há mouse", () => {
  for (const [nome, css] of FOLHAS)
    it(`${nome}: nenhuma regra de :hover fora do @media (hover:hover)`, () => {
      expect(mouseSemGuarda(css)).toEqual([]);
    });

  it("o outro estado da regra separada continua valendo no toque", () => {
    const core = ler("packages/core/src/aurea.css");
    // Sem guarda (fora de qualquer @media do mouse): o teclado, o motor do menu e a aba ativa.
    for (const s of [".list-box-item:focus-visible { background:var(--secondary); }",
      ".menu-item[data-highlighted] { background:var(--surface-3); }",
      ".code-tab.active { color:var(--foreground); }",
      ".topbar-tab[aria-current] { color:var(--foreground); }",
      ".datagrid-resizer:focus-visible { background:var(--primary); }"])
      expect(core).toContain("\n" + s);
  });

  it("o achador acha o defeito (a forma de antes reprova)", () => {
    expect(mouseSemGuarda(".btn:hover { color:red } .x:focus-visible, .x:hover { color:blue }")).toHaveLength(2);
    expect(mouseSemGuarda("@media (hover:hover) { .btn:hover { color:red } }")).toEqual([]);
    expect(mouseSemGuarda("@media (prefers-reduced-motion:reduce) { .btn:hover { color:red } }")).toHaveLength(1);
  });
});

describe("D2 · nenhuma fresta entre os pontos de quebra", () => {
  for (const [nome, css] of FOLHAS)
    it(`${nome}: nenhuma consulta pergunta max-width (a faixa width < N no lugar)`, () => {
      expect(consultasComMax(css)).toEqual([]);
    });

  it("os pares do core fecham sem buraco: abaixo de N é `width < N`, e N em diante é `min-width:N`", () => {
    const core = ler("packages/core/src/aurea.css");
    for (const n of ["40em", "48em", "64em", "80em"]) {
      expect(core).toContain(`(width < ${n})`);
      expect(core).toContain(`(min-width:${n})`);
    }
    // As três grafias de 640 (40em, 39.99875em e 39.9375em) viraram uma só.
    expect(semComentario(core)).not.toMatch(/39\.99875em|39\.9375em|47\.9375em|63\.9375em|79\.9375em/);
  });

  it("as perguntas do JavaScript à tela também são faixa", () => {
    for (const p of ["packages/core/src/aurea.js", "packages/react/src/layout-client.tsx", "apps/catalog/live/tema.tsx"])
      expect(ler(p), p).not.toMatch(/max-width\s*:/);
    expect(ler("packages/react/src/layout-client.tsx")).toContain("(width < ${ESCALA.xl/16}em)");
    expect(ler("apps/catalog/live/tema.tsx")).toContain('"(width < 64em)"');
  });

  it("o achador acha o defeito (a forma de antes reprova)", () => {
    expect(consultasComMax("@media (max-width:47.9375em) { .a { color:red } }")).toHaveLength(1);
    expect(consultasComMax("@container g1 (max-width:39.99rem) { .a { color:red } }")).toHaveLength(1);
    expect(consultasComMax("@media (width < 48em) { .a { color:red } }")).toEqual([]);
  });
});
