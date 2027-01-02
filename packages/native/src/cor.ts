// Aurea nativo — as contas de cor da trilha de cor do `Slider` (`channel`), leva 9, 01/01/2027.
//
// Cópia das contas de `packages/react/src/color.ts` (ADR-0069): o pacote do celular não depende do da web. Quem mudar uma
// conta lá muda aqui; `tests/unit/native-leva9-cor.test.tsx` compara as duas, cor por cor.
import type {AureaStrings} from "./strings.js";

/** Os três canais de 0 a 255. */
export interface Rgb { r: number; g: number; b: number }
/** Matiz de 0 a 360; saturação e brilho de 0 a 1 (o HSV). */
export interface Hsb { h: number; s: number; b: number }
/** Matiz de 0 a 360; saturação e luminosidade de 0 a 1. */
export interface Hsl { h: number; s: number; l: number }
/** A cor de dentro das peças: HSB com o alfa (0 = transparente, 1 = opaca). */
export interface Cor extends Hsb { a: number }

export type ColorSpace = "rgb" | "hsl" | "hsb";
export type ColorChannel = "hue" | "saturation" | "brightness" | "lightness" | "red" | "green" | "blue" | "alpha";

const limitar = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

// ── O texto ─────────────────────────────────────────────────────────────────────────────────────────────────
// Texto de cor é entrada do usuário: o tamanho se corta ANTES da expressão, para nenhum texto enorme custar caro
// (o defeito de uma biblioteca de cor do mercado, alerta de 08/09/2026, era exatamente esse).
const HEX = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
/** `#rgb`, `#rgba`, `#rrggbb` ou `#rrggbbaa` (com ou sem `#`) → os canais e o alfa; o resto → `null`. */
export function parseHex(texto: string): (Rgb & {a: number}) | null {
  if (texto.length > 16) return null;
  const m = HEX.exec(texto.trim());
  if (!m) return null;
  const h = m[1].length <= 4 ? m[1].replace(/./g, (c) => c + c) : m[1];
  return {r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16),
    a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1};
}

/** Os canais → `#rrggbb` (minúscula, como o `<input type="color">`); com alfa abaixo de 1, `#rrggbbaa`. */
export function toHex({r, g, b, a}: Rgb & {a?: number}): string {
  const dois = (n: number) => Math.round(limitar(n, 0, 255)).toString(16).padStart(2, "0");
  const alfa = a === undefined || a >= 1 ? "" : dois(a * 255);
  return `#${dois(r)}${dois(g)}${dois(b)}${alfa}`;
}

// As funções do CSS que a referência aceita na entrada: rgb/rgba, hsl/hsla, hsb/hsba — vírgula ou espaço, `%` onde
// o CSS põe, e o alfa por `,` ou `/`. Números sem expoente e sem sinal: é texto de pessoa, não de máquina.
const NUM = "(\\d{1,3}(?:\\.\\d+)?)";
const FUNCAO = new RegExp(`^(rgb|hsl|hsb)a?\\(\\s*${NUM}(deg|%)?\\s*[, ]\\s*${NUM}(%)?\\s*[, ]\\s*${NUM}(%)?\\s*(?:[,/]\\s*(\\d*(?:\\.\\d+)?)(%)?\\s*)?\\)$`, "i");

/** Texto de cor → a cor de dentro: hex (3, 4, 6 ou 8 dígitos), `rgb()`, `hsl()` ou `hsb()`, com alfa. O resto →
 *  `null`. O matiz de `hsl()`/`hsb()` cinza é guardado (o hex o perderia). */
export function parseColor(texto: string): Cor | null {
  if (texto.length > 64) return null;
  const t = texto.trim();
  const hex = parseHex(t);
  if (hex) return {...rgbToHsb(hex), a: hex.a};
  const m = FUNCAO.exec(t);
  if (!m) return null;
  const [, fn, v1, , v2, , v3, , va, pa] = m;
  const n1 = Number(v1), n2 = Number(v2), n3 = Number(v3);
  const a = va === undefined || va === "" ? 1 : limitar(pa ? Number(va) / 100 : Number(va), 0, 1);
  const tipo = fn.toLowerCase();
  if (tipo === "rgb") {
    if (n1 > 255 || n2 > 255 || n3 > 255) return null;
    return {...rgbToHsb({r: n1, g: n2, b: n3}), a};
  }
  if (n1 > 360 || n2 > 100 || n3 > 100) return null;
  if (tipo === "hsb") return {h: n1 % 360, s: n2 / 100, b: n3 / 100, a};
  return {...hslParaHsb(n1 % 360, n2 / 100, n3 / 100), a};
}

/** A cor de dentro → hex (`#rrggbb`, ou `#rrggbbaa` com transparência). */
export const corToHex = (c: Cor): string => toHex({...hsbToRgb(c), a: c.a});

// ── As conversões ───────────────────────────────────────────────────────────────────────────────────────────
// O matiz pela fórmula de seis setores (a mesma do HSV e do HSL).
function matiz(r: number, g: number, b: number, max: number, d: number): number {
  if (d === 0) return 0;
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return h * 60;
}

export function rgbToHsb({r, g, b}: Rgb): Hsb {
  const [R, G, B] = [r / 255, g / 255, b / 255];
  const max = Math.max(R, G, B), d = max - Math.min(R, G, B);
  return {h: matiz(R, G, B, max, d), s: max === 0 ? 0 : d / max, b: max};
}

export function hsbToRgb({h, s, b}: Hsb): Rgb {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return 255 * (b - b * s * Math.max(0, Math.min(k, 4 - k, 1)));
  };
  return {r: f(5), g: f(3), b: f(1)};
}

export function rgbToHsl({r, g, b}: Rgb): Hsl {
  const [R, G, B] = [r / 255, g / 255, b / 255];
  const max = Math.max(R, G, B), min = Math.min(R, G, B), d = max - min, l = (max + min) / 2;
  return {h: matiz(R, G, B, max, d), s: d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1)), l};
}

export function hslToRgb({h, s, l}: Hsl): Rgb {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  };
  return {r: f(0), g: f(8), b: f(4)};
}

// HSB ↔ HSL direto, com o matiz passando por fora (pelo RGB ele se perderia no cinza).
function hsbParaHsl(c: Hsb): {s: number; l: number} {
  const l = c.b * (1 - c.s / 2);
  return {l, s: l === 0 || l === 1 ? 0 : (c.b - l) / Math.min(l, 1 - l)};
}
function hslParaHsb(h: number, s: number, l: number, anterior?: Hsb): Hsb {
  const b = l + s * Math.min(l, 1 - l);
  return {h, s: b === 0 ? (anterior?.s ?? 0) : 2 * (1 - l / b), b};
}

// ── Os canais ───────────────────────────────────────────────────────────────────────────────────────────────
/** A faixa de cada canal, a mesma da referência: matiz 0–360 (passo 1, salto 15); saturação, brilho e luminosidade
 *  0–100 (passo 1, salto 10); vermelho, verde e azul 0–255 (passo 1, salto 17); alfa 0–1 (passo 0,01, salto 0,1). */
export function channelRange(ch: ColorChannel): {min: number; max: number; step: number; page: number} {
  if (ch === "hue") return {min: 0, max: 360, step: 1, page: 15};
  if (ch === "red" || ch === "green" || ch === "blue") return {min: 0, max: 255, step: 1, page: 17};
  if (ch === "alpha") return {min: 0, max: 1, step: 0.01, page: 0.1};
  return {min: 0, max: 100, step: 1, page: 10};
}

/** O espaço em que um canal vive: luminosidade só no HSL, brilho só no HSB, vermelho/verde/azul só no RGB; matiz,
 *  saturação e alfa no espaço pedido (sem pedido, HSB). */
export function spaceOf(ch: ColorChannel, pedido?: ColorSpace): ColorSpace {
  if (ch === "lightness") return "hsl";
  if (ch === "brightness") return "hsb";
  if (ch === "red" || ch === "green" || ch === "blue") return "rgb";
  return pedido === "rgb" && ch !== "alpha" ? "hsb" : pedido ?? "hsb";
}

/** O valor de um canal, na faixa dele. */
export function getChannel(c: Cor, ch: ColorChannel, space: ColorSpace = spaceOf(ch)): number {
  if (ch === "alpha") return c.a;
  if (ch === "hue") return c.h;
  if (space === "rgb") { const rgb = hsbToRgb(c); return ch === "red" ? rgb.r : ch === "green" ? rgb.g : rgb.b; }
  if (space === "hsl") { const v = hsbParaHsl(c); return (ch === "lightness" ? v.l : v.s) * 100; }
  return (ch === "brightness" ? c.b : c.s) * 100;
}

/** A cor com um canal trocado (o valor é limitado à faixa). O matiz e a saturação de antes ficam quando a cor nova
 *  vira cinza ou preta. */
export function setChannel(c: Cor, ch: ColorChannel, v: number, space: ColorSpace = spaceOf(ch)): Cor {
  const {min, max} = channelRange(ch);
  const n = limitar(v, min, max);
  if (ch === "alpha") return {...c, a: n};
  if (ch === "hue") return {...c, h: n};
  if (space === "rgb") {
    const rgb = {...hsbToRgb(c), [ch === "red" ? "r" : ch === "green" ? "g" : "b"]: n};
    const novo = rgbToHsb(rgb);
    return {h: novo.s === 0 || novo.b === 0 ? c.h : novo.h, s: novo.b === 0 ? c.s : novo.s, b: novo.b, a: c.a};
  }
  if (space === "hsl") {
    const atual = hsbParaHsl(c);
    const s = ch === "saturation" ? n / 100 : atual.s, l = ch === "lightness" ? n / 100 : atual.l;
    return {...hslParaHsb(c.h, s, l, c), a: c.a};
  }
  return {...c, [ch === "brightness" ? "b" : "s"]: n / 100};
}

// ── O nome da cor (para o leitor de tela) ────────────────────────────────────────────────────────────────────
// As palavras moram no `AureaStrings` (inglês e português); daqui só sai a escolha delas. `colorNameFormat` é a
// ordem das palavras na língua, com `{lightness}`, `{chroma}` e `{hue}`.
export type ColorNameStrings = Pick<AureaStrings, "colorHue" | "colorTone" | "colorNameFormat">;
export type ColorHueName = keyof AureaStrings["colorHue"];
export type ColorToneName = keyof AureaStrings["colorTone"];

// A CLARIDADE ("escuro", "claro") é pelo HSL: a luminosidade dele põe o amarelo puro e o azul puro no MESMO meio
// (0,5), então as palavras dizem a mistura com branco ou preto, e não a claridade própria de cada matiz. A FORÇA
// ("vivo", "pálido", "acinzentado") é pelo HSB: no HSL um rosa pastel tem saturação 1 e sairia "vivo".
function matizPeloNome(h: number, l: number): ColorHueName {
  if (h >= 15 && h < 70 && l < 0.35) return "brown";
  if ((h >= 330 || h < 15) && l > 0.7) return "pink";
  if (h < 15 || h >= 345) return "red";
  if (h < 45) return "orange";
  if (h < 70) return "yellow";
  // O ciano é estreito (170–190): o azul-claro do CSS (`#add8e6`, 194,7°) e o azul-céu (197°) são azuis para quem vê.
  if (h < 170) return "green";
  if (h < 190) return "cyan";
  if (h < 255) return "blue";
  if (h < 290) return "purple";
  return "magenta";
}

/** O nome da cor na língua das frases: "vivid blue", "dark red", "rosa pálido". */
export function colorName(rgb: Rgb, s: ColorNameStrings): string {
  const {h, l} = rgbToHsl(rgb);
  const {s: forca, b: brilho} = rgbToHsb(rgb);
  let hue: ColorHueName;
  let claridade: ColorToneName | undefined;
  let croma: ColorToneName | undefined;
  if (l >= 0.95) hue = "white";
  else if (l <= 0.08) hue = "black";
  else if (forca < 0.12) hue = "gray";
  else {
    hue = matizPeloNome(h, l);
    croma = forca >= 0.8 && brilho >= 0.8 ? "vivid" : forca < 0.4 ? (brilho >= 0.85 ? "pale" : "grayish") : undefined;
  }
  // "Pálido" já diz claro; o branco, o preto, o marrom e o rosa já dizem a claridade no próprio nome.
  if (croma !== "pale" && hue !== "white" && hue !== "black" && hue !== "brown" && hue !== "pink") {
    claridade = l < 0.2 ? "veryDark" : l < 0.35 ? "dark" : l > 0.85 ? "veryLight" : l > 0.7 ? "light" : undefined;
  }
  return s.colorNameFormat
    .replace("{lightness}", claridade ? s.colorTone[claridade] : "")
    .replace("{chroma}", croma ? s.colorTone[croma] : "")
    .replace("{hue}", s.colorHue[hue])
    .replace(/\s+/g, " ").trim();
}

/** O valor de um canal escrito para o leitor de tela e a saída: "210°", "80%", "128", alfa "50%". */
export function formatChannel(ch: ColorChannel, v: number): string {
  if (ch === "hue") return `${Math.round(v)}°`;
  if (ch === "alpha") return `${Math.round(v * 100)}%`;
  if (ch === "red" || ch === "green" || ch === "blue") return `${Math.round(v)}`;
  return `${Math.round(v)}%`;
}

// ── A trilha ──────────────────────────────────────────────────────────────────────────────────
// Na web é um `linear-gradient` no CSS; aqui saem as CORES das paradas, e quem desenha é o `react-native-svg`.
/** As cores da trilha de um canal, do mínimo ao máximo, em paradas iguais. O alfa vai do transparente à cor opaca. */
export function trackColors(c: Cor, ch: ColorChannel, space: ColorSpace = spaceOf(ch)): {cor: string; alfa: number}[] {
  const {min, max} = channelRange(ch);
  const cheia = (cor: string) => ({cor, alfa: 1});
  if (ch === "hue") return [0, 60, 120, 180, 240, 300, 360].map((h) => cheia(puro(h)));
  if (ch === "alpha") return [{cor: opaca(c), alfa: 0}, cheia(opaca(c))];
  const pontos = ch === "lightness" ? [min, (max - min) / 2, max] : [min, max];
  return pontos.map((v) => cheia(opaca(setChannel(c, ch, v, space))));
}

const opaca = (c: Cor) => toHex(hsbToRgb(c));
const puro = (h: number) => opaca({h, s: 1, b: 1, a: 1});
/** A cor pura de um matiz, em hex — a cor do pino da trilha de matiz. */
export const pureHue = (h: number): string => puro(h);
