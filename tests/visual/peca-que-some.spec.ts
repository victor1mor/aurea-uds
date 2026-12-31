import {expect, test, type Page} from "@playwright/test";
import {contraste, cores} from "./cor-desenhada.js";

// Item 28 da leva 7: a peça que some quando cai sobre outra da mesma cor (1,00 a 1,04). Só ali ela ganha o fundo da
// ADR-0072, o texto a 10%; no resto da página, fica como era.
const abrir = (page: Page, caso: string, tema: string, marca = "") =>
  page.goto(`/apps/keyboard-probe/out/pecas-leva7.html?caso=${caso}&tema=${tema}${marca ? `&marca=${marca}` : ""}`, {waitUntil: "networkidle"});

/** A cor desenhada de um seletor (o fundo, ou o traço do SVG) e a de baixo dele, os fundos empilhados. */
const par = (page: Page, seletor: string) => page.locator(seletor).first().evaluate((no) => {
  const c = document.createElement("canvas"); c.width = c.height = 1; const x = c.getContext("2d", {willReadFrequently: true})!;
  const rgba = (cor: string) => { x.clearRect(0, 0, 1, 1); x.fillStyle = cor; x.fillRect(0, 0, 1, 1); return Array.from(x.getImageData(0, 0, 1, 1).data); };
  const empilhar = (de: Element | null) => {
    const camadas: number[][] = [];
    for (let n = de; n; n = n.parentElement) { const [r, g, b, a] = rgba(getComputedStyle(n).backgroundColor); if (a) camadas.push([r!, g!, b!, a / 255]); if (a === 255) break; }
    let f = [255, 255, 255];
    for (const [r, g, b, a] of camadas.reverse()) f = [r!, g!, b!].map((v, i) => v * a! + f[i]! * (1 - a!));
    return f;
  };
  const baixo = empilhar(no.parentElement);
  const traco = no instanceof SVGElement ? getComputedStyle(no).stroke : null;
  let fundo = empilhar(no);
  if (traco && traco !== "none") { const [r, g, b, a] = rgba(traco); fundo = [r!, g!, b!].map((v, i) => v * (a! / 255) + baixo[i]! * (1 - a! / 255)); }
  const letra = rgba(getComputedStyle(no).color).slice(0, 3);
  return {fundo, baixo, letra};
});

const NO_CINZA = [".slider-track", ".progress", ".progress-circle-track", ".tag", ".segmented", ".typography-code", ".kbd", ".badge:not(.badge-danger)", ".segmented-badge"];
for (const tema of ["light", "dark"]) {
  for (const marca of ["", "ember"]) {
    const nome = `${tema}, ${marca || "gold"}`;
    test(`no cartão cinza, cada peça se vê (${nome})`, async ({page}) => {
      await abrir(page, "some-cinza", tema, marca);
      for (const s of NO_CINZA) {
        const {fundo, baixo} = await par(page, `[data-caso="some-cinza"] ${s}`);
        expect(contraste(fundo, baixo), `${s} ${JSON.stringify({fundo, baixo})}`).toBeGreaterThanOrEqual(1.08);
      }
      // e a letra de cada uma se lê: a cinza da tecla e da opção não escolhida também
      for (const s of [".kbd", ".segmented button >> nth=1", ".tag", ".typography-code", ".badge:not(.badge-danger)", ".segmented-badge"]) {
        const {fundo, letra} = await par(page, `[data-caso="some-cinza"] ${s}`);
        expect(contraste(letra, fundo), `letra de ${s} ${JSON.stringify({fundo, letra})}`).toBeGreaterThanOrEqual(4.5);
      }
      const aviso = await par(page, '[data-caso="some-cinza"] .alert');
      expect(contraste(aviso.fundo, aviso.baixo)).toBeGreaterThanOrEqual(1.08);
    });
    test(`no cartão e no cartão de perigo, o aviso e o selo se veem e se leem (${nome})`, async ({page}) => {
      await abrir(page, "some-cartao,some-perigo", tema, marca);
      const aviso = await par(page, '[data-caso="some-cartao"] .alert');
      expect(contraste(aviso.fundo, aviso.baixo), JSON.stringify(aviso)).toBeGreaterThanOrEqual(1.08);
      // O título colorido e o texto de cada aviso se leem sobre o fundo novo (a 10% o azul media 4,32 no claro).
      const letras = page.locator('[data-caso="some-cartao"] .alert :is(strong,div)');
      expect(await letras.count()).toBeGreaterThanOrEqual(8);
      for (const l of await letras.all()) { const c = await cores(l); expect(contraste(c.letra, c.fundo), await l.innerText()).toBeGreaterThanOrEqual(4.5); }
      const selo = await par(page, '[data-caso="some-perigo"] .badge');
      expect(contraste(selo.fundo, selo.baixo), JSON.stringify(selo)).toBeGreaterThanOrEqual(1.08);
      expect(contraste(selo.letra, selo.fundo), JSON.stringify(selo)).toBeGreaterThanOrEqual(4.5);
    });
  }
}

test("no escuro, a caixa do mapa se separa do fundo do mapa", async ({page}) => {
  await abrir(page, "mapa", "dark");
  const no = await par(page, '[data-caso="mapa"] .graph-node-body');
  expect(contraste(no.fundo, no.baixo), JSON.stringify(no)).toBeGreaterThanOrEqual(1.15);
});

test("na página, o trilho, o aviso e o mapa do claro ficam como eram", async ({page}) => {
  await abrir(page, "some-pagina", "light");
  const de = (s: string) => page.locator(`[data-caso="some-pagina"] ${s}`).first().evaluate((e) => getComputedStyle(e).backgroundColor);
  const referencia = async (v: string) => page.evaluate((v) => { const d = document.createElement("div"); d.style.background = `var(${v})`; document.body.appendChild(d); const c = getComputedStyle(d).backgroundColor; d.remove(); return c; }, v);
  expect(await de(".slider-track")).toBe(await referencia("--secondary"));
  expect(await de(".progress")).toBe(await referencia("--surface-3"));
  expect(await de(".alert")).toBe(await referencia("--card"));
  // e nos cartões de outra cor, onde ele já aparecia, o aviso continua com o fundo dele
  await abrir(page, "aviso-fica", "light");
  const avisos = page.locator('[data-caso="aviso-fica"] .alert');
  await expect(avisos).toHaveCount(2);
  const doCartao = await referencia("--card");
  for (let i = 0; i < 2; i++) expect(await avisos.nth(i).evaluate((e) => getComputedStyle(e).backgroundColor)).toBe(doCartao);
  await abrir(page, "mapa", "light");
  expect(await page.locator('[data-caso="mapa"] .graph-node-body').first().evaluate((e) => getComputedStyle(e).backgroundColor)).toBe(await referencia("--fill-2-solid"));
});
