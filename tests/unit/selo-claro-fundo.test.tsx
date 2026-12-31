// O item 29 da verificação de 27/12/2026: no claro da Gold, o selo de estado quase não tinha fundo (o `danger` a 1,002 contra a
// página) — o texto parecia solto. A regra que se mede: o fundo suave se vê sobre o cartão branco (pelo menos 1,12:1, o
// degrau em que o da Ember já estava) e a letra continua acima de 4,5:1 sobre ele, também com o mouse em cima do botão suave.
// Com os tokens da 0.120.0, reprovam os quatro estados (1,04 a 1,09) e quatro das oito categorias (1,12 a 1,14 com o L 0,96).
import {readFileSync} from "node:fs";
import {describe, expect, test} from "vitest";

const tokens = readFileSync("packages/tokens/dist/aurea.tokens.css", "utf8");
const core = readFileSync("packages/core/src/aurea.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

const bloco = (sel: string) => {
  const i = tokens.indexOf(`${sel}{`) >= 0 ? tokens.indexOf(`${sel}{`) : tokens.indexOf(`${sel} {`);
  expect(i, `o bloco ${sel} existe`).toBeGreaterThanOrEqual(0);
  return tokens.slice(i, tokens.indexOf("}", i));
};
const valor = (b: string, nome: string) => b.match(new RegExp(`--${nome}:([^;]+);`))?.[1].trim();

type Rgb = [number, number, number];
const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const delin = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
function cor(texto: string): Rgb {
  if (texto.startsWith("#")) return [1, 3, 5].map((i) => parseInt(texto.slice(i, i + 2), 16) / 255) as Rgb;
  const [L, C, H] = texto.match(/oklch\(([^)]*)\)/)![1].trim().split(/\s+/).map(Number);
  const a = C * Math.cos((H * Math.PI) / 180), b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.6144767309 * s].map((v) => delin(Math.min(1, Math.max(0, v)))) as Rgb;
}
const luz = (c: Rgb) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const contraste = (a: Rgb, b: Rgb) => { const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
// `color-mix(in oklab, cor P%, fundo)` — a mistura em OKLab, como o navegador faz.
function paraOklab([r, g, b]: Rgb): Rgb {
  const [R, G, B] = [lin(r), lin(g), lin(b)];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B),
    m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B),
    s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function misturar(a: Rgb, p: number, b: Rgb): Rgb {
  const [x, y] = [paraOklab(a), paraOklab(b)];
  const [L, A, B] = [0, 1, 2].map((i) => x[i] * p + y[i] * (1 - p));
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3,
    s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.6144767309 * s].map((v) => delin(Math.min(1, Math.max(0, v)))) as Rgb;
}

const claro = bloco('[data-theme="light"]');
const laranja = bloco('[data-brand="orange"] [data-theme="light"]');
const branco = cor(valor(claro, "card")!);

describe("item 29 · no claro, o fundo suave de estado se vê e a letra continua legível", () => {
  test.each(["success", "warning", "danger", "info"])("%s", (estado) => {
    const fundo = cor(valor(claro, `${estado}-bg`)!), letra = cor(valor(claro, `${estado}-400`)!);
    expect(contraste(fundo, branco), "o fundo sobre o cartão").toBeGreaterThanOrEqual(1.12);
    expect(contraste(letra, fundo), "a letra sobre o fundo").toBeGreaterThanOrEqual(4.5);
  });

  test("a marca orange troca o aviso: o fundo dela também se vê", () => {
    const fundo = cor(valor(laranja, "warning-bg")!), letra = cor(valor(laranja, "warning-400")!);
    expect(contraste(fundo, branco)).toBeGreaterThanOrEqual(1.12);
    expect(contraste(letra, fundo)).toBeGreaterThanOrEqual(4.5);
  });

  test.each(["red", "orange", "green", "teal", "cyan", "blue", "violet", "pink"])("categoria %s", (nome) => {
    const fundo = cor(valor(claro, `category-${nome}-bg`)!), letra = cor(valor(claro, `category-${nome}`)!);
    expect(contraste(fundo, branco)).toBeGreaterThanOrEqual(1.2);
    expect(contraste(letra, fundo)).toBeGreaterThanOrEqual(4.5);
  });

  // O botão suave com o mouse em cima mistura a cor cheia no fundo: a letra ainda precisa dos 4,5:1.
  test.each([["success", "success"], ["warning", "warning"], ["danger", "destructive"], ["info", "info"]])(
    "o botão suave %s com o mouse em cima", (estado, cheia) => {
      const regra = [...core.matchAll(/\.btn-soft\.btn-tone-(\w+):hover[^{]*\{\s*--btn-bg:color-mix\(in oklab, var\(--\w+\) (\d+)%/g)]
        .filter((m) => m[1] === estado);
      expect(regra.length, "a regra do hover existe").toBeGreaterThan(0);
      // A do claro é a última escrita (e a mais específica): é a que o navegador usa no tema claro.
      const p = Number(regra[regra.length - 1][2]) / 100;
      const fundo = misturar(cor(valor(claro, cheia)!), p, cor(valor(claro, `${estado}-bg`)!));
      expect(contraste(cor(valor(claro, `${estado}-400`)!), fundo)).toBeGreaterThanOrEqual(4.5);
    });
});
