// O mascote do Início (o Victor, 28/12/2026): passeia, foge e o mouse NUNCA o alcança.
// O toque se mede pelo DESENHO da estrela (o contorno do SVG), e não pela caixa em volta, que cresce quando ela gira.
import {test, expect, type Page} from "@playwright/test";

const INICIO = "/apps/catalog/index.html";
declare global { interface Window { __m: {p: number[] | null; vistos: number; toques: number} } }

async function vigiar(page: Page) {
  await page.addInitScript(() => {
    window.__m = {p: null, vistos: 0, toques: 0};
    addEventListener("pointermove", (e) => { window.__m.p = [e.clientX, e.clientY]; }, true);
    const medir = () => {
      const m = window.__m, c = document.querySelector(".mascote");
      if (!c || !m.p || c.classList.contains("mascote-fora")) return;
      const forma = c.querySelector("svg path") as SVGPathElement, volta = forma.getScreenCTM()!.inverse();
      const toca = (dx: number, dy: number) => forma.isPointInFill(new DOMPoint(m.p![0] + dx, m.p![1] + dy).matrixTransform(volta));
      m.vistos++;
      // o ponteiro e 8px em volta dele (o desenho do cursor)
      if ([[0, 0], [8, 0], [-8, 0], [0, 8], [0, -8]].some(([dx, dy]) => toca(dx, dy))) m.toques++;
    };
    // medido depois de cada quadro: é o que foi para a tela
    const volta = () => { setTimeout(medir, 0); requestAnimationFrame(volta); };
    requestAnimationFrame(volta);
  });
}
const meio = (page: Page) => page.evaluate(() => {
  const c = document.querySelector(".mascote");
  if (!c || c.classList.contains("mascote-fora")) return null;
  const r = c.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
});

test("o mouse persegue, lento, brusco e no canto, e nunca encosta nele", async ({page}) => {
  test.setTimeout(90_000);
  await page.setViewportSize({width: 1280, height: 663});
  await vigiar(page);
  await page.goto(INICIO);
  await expect(page.locator(".mascote")).not.toHaveClass(/mascote-fora/);
  let x = 10, y = 300;
  for (let i = 0; i < 60; i++) {                       // lento
    const a = await meio(page);
    if (a) { const d = Math.hypot(a[0] - x, a[1] - y) || 1; x += (a[0] - x) / d * 8; y += (a[1] - y) / d * 8; }
    await page.mouse.move(x, y);
    await page.waitForTimeout(16);
  }
  for (let i = 0; i < 20; i++) {                       // brusco: direto em cima
    const a = await meio(page);
    if (a) await page.mouse.move(a[0], a[1]);
    await page.waitForTimeout(90);
  }
  for (const canto of [[1278, 661], [2, 661], [1278, 90], [2, 90]]) {   // encurralando
    for (let i = 0; i < 30; i++) {
      const a = await meio(page);
      if (!a) break;
      const d = Math.hypot(canto[0] - a[0], canto[1] - a[1]) || 1;
      await page.mouse.move(
        Math.max(1, Math.min(1279, a[0] - (canto[0] - a[0]) / d * 80)),
        Math.max(1, Math.min(662, a[1] - (canto[1] - a[1]) / d * 80)), {steps: 2});
      await page.waitForTimeout(25);
    }
  }
  const m = await page.evaluate(() => window.__m);
  expect(m.vistos).toBeGreaterThan(100);
  expect(m.toques).toBe(0);
});

test("com menos movimento ele fica parado", async ({page}) => {
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto(INICIO);
  const ler = () => page.locator(".mascote").evaluate((c) => c.outerHTML);
  const antes = await ler();
  for (let i = 0; i < 8; i++) { await page.mouse.move(900 - i * 60, 500 - i * 30); await page.waitForTimeout(150); }
  expect(await ler()).toBe(antes);
});

test("o botão esconde, a escolha fica guardada, e ele traz de volta", async ({page}) => {
  await page.goto(INICIO);
  await page.getByRole("button", {name: "Hide mascot"}).click();
  await page.reload();
  await expect(page.locator(".mascote")).toHaveClass(/mascote-fora/);
  await page.getByRole("button", {name: "Show mascot"}).click();
  await expect(page.locator(".mascote")).not.toHaveClass(/mascote-fora/);
});

test("só o Início o tem", async ({page}) => {
  await page.goto("/apps/catalog/button.html");
  await expect(page.locator(".mascote, .mascote-botao")).toHaveCount(0);
});

test.describe("no toque", () => {
  test.use({viewport: {width: 375, height: 812}, hasTouch: true, isMobile: true});
  test("sem mouse ele não aparece", async ({page}) => {
    await page.goto(INICIO);
    await expect(page.locator(".mascote, .mascote-botao")).toHaveCount(0);
  });
});
