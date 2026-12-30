import {expect, test} from "@playwright/test";
import {readdirSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {abrir} from "./abrir-pagina";

// OS PADRÕES DO APPSHELL MOSTRAM A LATERAL (item 55 da prontidão da 1.0, 30/12/2026). As treze páginas falam dela, e em tela
// nenhuma ela aparecia: a lateral pede 1024 de largura (1280 para abrir inteira), e a moldura do exemplo tinha no máximo 1022.
// Agora a moldura tem 1280 e encolhe para caber; o botão do canto abre a mesma tela do tamanho de verdade.
const PAGINAS = readdirSync(fileURLToPath(new URL("../../apps/catalog", import.meta.url))).filter((f) => /^pattern-appshell-.*\.html$/.test(f));

test("há as treze páginas para medir", () => expect(PAGINAS.length).toBeGreaterThanOrEqual(13));

for (const [largura, altura] of [[1280, 663], [1440, 900], [1920, 1080]] as const) {
  test(`a ${largura}, a lateral aparece, e a tela inteira cabe na caixa`, async ({page}) => {
    test.setTimeout(3 * 60_000);
    await page.setViewportSize({width: largura, height: altura});
    await page.emulateMedia({reducedMotion: "reduce"});
    const falhas: string[] = [];
    for (const f of PAGINAS) {
      await abrir(page, `/apps/catalog/${f}`);
      const moldura = page.locator(".tela-de-app > .demo-frame");
      await moldura.scrollIntoViewIfNeeded();
      await expect(page.frameLocator(".tela-de-app > .demo-frame").locator("#root")).toHaveAttribute("data-ligada", "sim", {timeout: 15_000});
      const m = await moldura.evaluate((e: HTMLIFrameElement) => {
        const lateral = e.contentDocument!.querySelector(".sidebar")?.getBoundingClientRect();
        const pintada = e.getBoundingClientRect(), caixa = e.parentElement!.getBoundingClientRect(), demo = e.closest(".demo")!.getBoundingClientRect();
        return {lateral: lateral?.width ?? 0, larguraDaTela: e.contentWindow!.innerWidth, escala: pintada.width / e.offsetWidth,
          passa: Math.max(pintada.right - caixa.right, pintada.bottom - demo.bottom)};
      });
      if (m.lateral < 60) falhas.push(`${f}: lateral com ${m.lateral}`);
      if (m.larguraDaTela < 1280) falhas.push(`${f}: a tela tem ${m.larguraDaTela}`);
      if (m.escala < 0.65) falhas.push(`${f}: reduzida a ${Math.round(m.escala * 100)}%`);
      if (m.passa > 1) falhas.push(`${f}: passa ${Math.round(m.passa)} da caixa`);
    }
    expect(falhas).toEqual([]);
  });
}

test("dá para mexer na tela reduzida, e o botão a abre do tamanho de verdade, no tema escolhido", async ({page, context}) => {
  await page.setViewportSize({width: 1280, height: 900});
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.addInitScript(() => { localStorage.setItem("aurea-theme", "light"); localStorage.setItem("aurea-brand", "ember"); });
  await abrir(page, "/apps/catalog/pattern-appshell-the-sidebar-from-top-to-bottom.html");
  const moldura = page.locator(".tela-de-app > .demo-frame");
  await moldura.scrollIntoViewIfNeeded();
  await expect(page.frameLocator(".tela-de-app > .demo-frame").locator("#root")).toHaveAttribute("data-ligada", "sim", {timeout: 15_000});
  const lateral = () => moldura.evaluate((e: HTMLIFrameElement) => Math.round(e.contentDocument!.querySelector(".sidebar")!.getBoundingClientRect().width));
  const aberta = await lateral();
  // O lugar do clique, com a conta da redução: a ferramenta de teste erra a mira dentro de uma moldura reduzida.
  const alvo = await moldura.evaluate((e: HTMLIFrameElement) => {
    const r = e.getBoundingClientRect(), k = r.width / e.offsetWidth;
    const b = e.contentDocument!.querySelector('button[aria-label*="ollapse"]')!.getBoundingClientRect();
    return {x: r.left + (b.left + b.width / 2) * k, y: r.top + (b.top + b.height / 2) * k};
  });
  await page.mouse.click(alvo.x, alvo.y);
  await expect.poll(lateral).toBeLessThan(aberta);
  const link = page.getByRole("link", {name: "Open full size (opens in a new tab)"});
  const [aba] = await Promise.all([context.waitForEvent("page"), link.click()]);
  await expect(aba.locator(".sidebar")).toBeVisible();
  // O tema entra com o código da página, um instante depois do desenho que já vem pronto no HTML: espera, não lê uma vez só.
  await expect.poll(() => aba.evaluate(() => [document.documentElement.dataset.theme, document.documentElement.dataset.brand])).toEqual(["light", "ember"]);
});

test("no celular, a tela é a do celular, sem redução", async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await abrir(page, `/apps/catalog/${PAGINAS[0]}`);
  const m = await page.locator(".tela-de-app > .demo-frame").evaluate((e: HTMLElement) => ({escala: e.getBoundingClientRect().width / e.offsetWidth, largura: e.offsetWidth}));
  expect(m.escala).toBeCloseTo(1, 2);
  expect(m.largura).toBeLessThan(390);
});
