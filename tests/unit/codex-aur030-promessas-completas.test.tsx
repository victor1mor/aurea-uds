// AUR-030 e a família: exemplo ou texto que promete "todos" ("every split", "every channel", a contagem) mostra todos.
// O Grid prometia todas as divisões das 12 e não tinha o 7 + 5; o ColorArea prometia cada canal em cada eixo e mostrava
// quatro dos seis por espaço de cor; o Badge contava três tamanhos e três ênfases, e são quatro e quatro.
import {describe, expect, it} from "vitest";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
// @ts-expect-error — conteúdo do catálogo, em .mjs sem tipos
import STARTERS from "../../apps/catalog/content/_starters.mjs";
// @ts-expect-error
import {DozeColunas} from "../../apps/catalog/content/_leiaute-vivo.mjs";
// @ts-expect-error
import colorArea from "../../apps/catalog/content/ColorArea.mjs";
// @ts-expect-error
import badge from "../../apps/catalog/content/Badge.mjs";
import surface from "../../packages/contracts/api-surface.json";

const componentes = Object.values((surface as any).modules).flatMap((m: any) => m.components) as any[];
const valores = (nome: string, prop: string): string[] => componentes.find((c) => c.name === nome).props.find((p: any) => p.name === prop).values;

describe("Grid: todas as divisões das 12", () => {
  const exemplo = STARTERS.Grid.examples.find((e: any) => e.title === "The twelve columns");
  const DIVISOES = [[6, 6], [7, 5], [8, 4], [9, 3], [10, 2], [11, 1]];

  it("o código mostra cada par que soma 12", () => {
    const spans = [...exemplo.code.matchAll(/<Grid\.Item span="(\d+)">/g)].map((m) => Number(m[1]));
    for (const [maior, menor] of DIVISOES) {
      const juntos = spans.some((s, i) => s === maior && spans[i + 1] === menor);
      expect(juntos, `${maior} + ${menor}`).toBe(true);
    }
  });

  it("a prévia oferece cada divisão e desenha todos os tamanhos de 1 a 11", () => {
    const html = renderToStaticMarkup(createElement(DozeColunas));
    for (const [maior, menor] of DIVISOES) expect(html).toContain(`${maior} + ${menor}`);
    for (let s = 1; s <= 11; s++) expect(html, `span ${s}`).toContain(`grid-span-${s}"`);
  });
});

describe("ColorArea: cada canal em cada eixo", () => {
  const exemplo = colorArea.examples.find((e: any) => e.title === "Every channel on each axis");
  const CANAIS: Record<string, string[]> = {
    hsb: ["hue", "saturation", "brightness"],
    hsl: ["hue", "saturation", "lightness"],
    rgb: ["red", "green", "blue"],
  };

  for (const [espaco, canais] of Object.entries(CANAIS)) {
    it(`${espaco}: os três canais atravessados e os três em pé`, () => {
      const areas = [...exemplo.code.matchAll(/<ColorArea [^>]*\/>/g)].map((m) => m[0]).filter((a) => a.includes(`colorSpace="${espaco}"`));
      const no = (prop: string) => areas.map((a) => a.match(new RegExp(`${prop}="(\\w+)"`))![1]).sort();
      expect(no("xChannel")).toEqual([...canais].sort());
      expect(no("yChannel")).toEqual([...canais].sort());
    });
  }
});

describe("Badge: a contagem do texto é a dos tipos", () => {
  const texto = badge.features.join(" ");
  const NUMERO = ["zero", "One", "Two", "Three", "Four", "Five", "Six"];

  it.each([["size", "sizes"], ["emphasis", "emphases"]])("%s", (prop, palavra) => {
    const todos = valores("Badge", prop);
    const frase = badge.features.find((f: string) => f.startsWith(`${NUMERO[todos.length]} ${palavra}`));
    expect(frase, `"${NUMERO[todos.length]} ${palavra}…" no texto`).toBeTruthy();
    for (const v of todos) expect(frase).toContain(`\`${v}\``);
    expect(texto).not.toMatch(/36 combinations/);
  });
});
