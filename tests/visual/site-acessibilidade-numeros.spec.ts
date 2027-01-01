import {expect, test, type Page} from "@playwright/test";
import {abrir} from "./abrir-pagina";

// A PÁGINA "Accessibility" DIZ A VERDADE (item 87 da verificação da 1.0, 30/12/2026). Duas coisas, na tela:
//   1. cada texto no lugar dele — as quatro concessões numeradas, o que passa no aviso verde, a frase sobre a norma no
//      aviso amarelo (a falha do botão da Ember saía no verde, com o visto);
//   2. os números dos campos são os da tela: o campo, a caixa, o rádio e a chave desligada são medidos no pixel pintado,
//      nos dois temas, soltos na página e dentro de um cartão, e o número tem de estar escrito na página.

test("cada concessão no lugar dela", async ({page}) => {
  await abrir(page, "/apps/catalog/docs-accessibility.html");
  const cartoes = page.locator(".acc-concessao h3");
  await expect(cartoes).toHaveCount(4);
  await expect(cartoes.nth(3)).toContainText("Aurea Ember in the light theme");
  await expect(page.locator(".alert-success", {hasText: "Accent text in the light theme passes"})).toHaveCount(1);
  await expect(page.locator(".alert-warning", {hasText: "If your product must meet WCAG AA in full"})).toHaveCount(1);
  await expect(page.locator(".alert-success", {hasText: "primary button"})).toHaveCount(0);
});

const PECAS = `<input class="input" data-m="campo" aria-label="Field">
  <label class="checkbox"><input type="checkbox"><span class="control-mark" data-m="controle"></span>Box</label>
  <label class="radio"><input type="radio" name="m"><span class="control-mark" data-m="controle"></span>Radio</label>
  <label class="switch"><input type="checkbox" role="switch"><span class="switch-track" data-m="controle"></span>Switch</label>`;

/** A razão de contraste entre o meio da peça e o que está atrás dela, no pixel que o navegador pintou. */
async function medir(page: Page, seletor: string): Promise<number> {
  const caixa = (await page.locator(seletor).boundingBox())!;
  // Um pixel dentro da peça, longe do texto e da bolinha da chave, e um logo acima dela.
  const dentro = {x: caixa.x + caixa.width * 0.75, y: caixa.y + caixa.height / 2};
  const fora = {x: dentro.x, y: caixa.y - 10};
  const foto = (await page.screenshot({animations: "disabled", scale: "css"})).toString("base64");
  return page.evaluate(async ([base64, a, b]) => {
    // `Image` e `<canvas>` da página: nem todo WebKit tem `OffscreenCanvas`.
    const img = Object.assign(new Image(), {src: `data:image/png;base64,${base64}`});
    await img.decode();
    const tela = Object.assign(document.createElement("canvas"), {width: img.width, height: img.height}).getContext("2d")!;
    tela.drawImage(img, 0, 0);
    const luz = ({x, y}: {x: number, y: number}) => [...tela.getImageData(Math.floor(x), Math.floor(y), 1, 1).data].slice(0, 3)
      .map(c => c / 255).map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
      .reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
    const [maior, menor] = [luz(a), luz(b)].sort((p, q) => q - p);
    return (maior + 0.05) / (menor + 0.05);
  }, [foto, dentro, fora] as const);
}

test("os números dos campos e dos controles são os da tela", async ({page}) => {
  await page.setViewportSize({width: 1280, height: 900});
  await abrir(page, "/apps/catalog/docs-accessibility.html");
  const escrito = await page.locator("main").innerText();
  const barras = await page.locator(".acc-limites").first().innerText();
  // As peças de verdade do core, soltas na página e dentro de um cartão.
  await page.evaluate(pecas => {
    document.body.innerHTML = `<div style="display:flex;gap:16px;padding:32px" data-s="pagina">${pecas}</div>
      <div style="margin:32px"><div class="card" style="display:flex;gap:16px;padding:32px" data-s="cartao">${pecas}</div></div>`;
  }, PECAS);
  const medidas: Record<string, number[]> = {};
  for (const marca of ["", "ember"]) for (const tema of ["light", "dark"]) {
    await page.evaluate(([t, m]) => {
      document.documentElement.dataset.theme = t;
      if (m) document.documentElement.dataset.brand = m; else delete document.documentElement.dataset.brand;
    }, [tema, marca]);
    await page.waitForTimeout(400);
    for (const onde of ["pagina", "cartao"]) for (const [qual, peca] of [["campo", "[data-m=campo]"], ["controle", ".switch-track"]]) {
      medidas[`${marca || "gold"}-${tema}-${onde}-${qual}`] = [await medir(page, `[data-s=${onde}] ${peca}`)];
    }
  }
  const um = (chave: string) => medidas[chave][0];
  // O que o texto e as barras afirmam, peça por peça (folga de 0,03: o arredondamento do pixel).
  const declarado: [string, number][] = [];
  const achar = (re: RegExp) => { const m = escrito.match(re); expect(m, `a página não diz ${re}`).not.toBeNull(); return m!.slice(1).map(Number); };
  const [claroPagina, claroCartao] = achar(/measures ([\d.]+):1 against the page and ([\d.]+):1 inside a white card/);
  const [emberCartao] = achar(/translucent fill there, at ([\d.]+):1/);
  const [escuroPagina, escuroCartao] = achar(/dark theme a field has a translucent fill: ([\d.]+):1 on the page and ([\d.]+):1 inside a card/);
  const [controleClaro, controleEscuro, controleEscuroCartao] = achar(/measures ([\d.]+):1 in the light theme, and ([\d.]+):1 to ([\d.]+):1 in the dark/);
  declarado.push(["gold-light-pagina-campo", claroPagina], ["gold-light-cartao-campo", claroCartao], ["ember-light-cartao-campo", emberCartao],
    ["gold-dark-pagina-campo", escuroPagina], ["gold-dark-cartao-campo", escuroCartao], ["gold-light-pagina-controle", controleClaro],
    ["gold-light-cartao-controle", controleClaro], ["gold-dark-pagina-controle", controleEscuro], ["gold-dark-cartao-controle", controleEscuroCartao]);
  for (const [chave, valor] of declarado) expect(Math.abs(um(chave) - valor), `${chave}: a tela mede ${um(chave).toFixed(3)} e a página diz ${valor}`).toBeLessThan(0.03);
  // As barras repetem os mesmos números.
  for (const valor of [claroPagina, claroCartao, escuroPagina, controleClaro, controleEscuro]) expect(barras).toContain(`${valor.toFixed(2)} : 1`);
});
