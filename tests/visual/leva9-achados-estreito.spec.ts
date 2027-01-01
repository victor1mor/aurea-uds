// LEVA 9, sessão M: três defeitos da WEB na tela estreita, nos exemplos do site.
//   1. `NumberField` com `scrubbable`: o botão de somar saía cortado (até 485 de largura).
//   2. `FileInput`: com um arquivo na lista, o campo crescia com o nome e passava da borda (até 435).
//   3. `FileInput` com miniatura e soma: o nome do arquivo sumia, virava "p.." (até 445).
// Em 1280, cada linha de arquivo continua numa linha só.
import {expect, test, type Locator, type Page} from "@playwright/test";

const csv = {name: "quarterly-report.csv", mimeType: "text/csv", buffer: Buffer.alloc(20480, 65)};
const png = {name: "photo-of-the-team.png", mimeType: "image/png", buffer: Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAFElEQVR4nGP4z8CAFWEXHbQSACj/P8Fu7N9hAAAAAElFTkSuQmCC", "base64")};

async function painel(page: Page, pagina: string, titulo: string) {
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto(`/apps/catalog/${pagina}.html`);
  await page.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }));
  const p = page.locator(`xpath=//h3[normalize-space()="${titulo}"]/following::div[contains(concat(" ",@class," ")," demo-panel ")][1]`);
  await p.scrollIntoViewIfNeeded();
  await expect(p).toHaveAttribute("data-ligada", "sim"); // o arquivo só se escolhe com o exemplo vivo
  return p;
}
/** Quanto a peça passa da borda de dentro do painel do exemplo (0 ou menos: cabe). */
const sobra = (p: Locator, peca: string) => p.evaluate((el, s) =>
  el.querySelector(s)!.getBoundingClientRect().right - (el.getBoundingClientRect().right - parseFloat(getComputedStyle(el).paddingRight)), peca);
/** A distância entre o centro mais alto e o mais baixo das partes da linha: perto de 0, está tudo numa linha só. */
const desnivel = (p: Locator) => p.evaluate((el) => {
  const c = [...el.querySelector(".file-item")!.children].map((x) => { const r = x.getBoundingClientRect(); return (r.top + r.bottom) / 2; });
  return Math.max(...c) - Math.min(...c);
});

for (const largura of [320, 390]) {
  test.describe(`a ${largura}`, () => {
    test.use({viewport: {width: largura, height: 800}});

    test("NumberField com a alça: o botão de somar cabe inteiro", async ({page}) => {
      const p = await painel(page, "numberfield", "Drag to change");
      await expect(p.locator(".number-field-increment").first()).toBeVisible();
      await expect.poll(() => sobra(p, ".number-field-group")).toBeLessThanOrEqual(.5);
      expect(await sobra(p, ".number-field-increment")).toBeLessThanOrEqual(.5);
    });

    test("FileInput: a linha do arquivo pronto não passa da borda", async ({page}) => {
      const p = await painel(page, "fileinput", "Real upload");
      await p.locator("input[type=file]").first().setInputFiles(csv);
      await expect(p.locator(".file-done")).toBeVisible();
      expect(await sobra(p, ".file-item")).toBeLessThanOrEqual(.5);
      expect(await sobra(p, ".dropzone")).toBeLessThanOrEqual(.5);
      // o botão do recibo desce de linha, em vez de passar do cartão
      expect(await p.locator(".file-receipt").evaluate((el) =>
        el.querySelector("button")!.getBoundingClientRect().right - el.getBoundingClientRect().right)).toBeLessThanOrEqual(.5);
    });

    test("FileInput com miniatura e soma: o nome continua legível", async ({page}) => {
      const p = await painel(page, "fileinput", "Thumbnails and checksums");
      await p.locator("input[type=file]").first().setInputFiles(png);
      await expect(p.locator(".file-checksum")).toBeVisible();
      expect((await p.locator(".file-name").boundingBox())!.width).toBeGreaterThanOrEqual(79.5);
      expect(await sobra(p, ".file-item")).toBeLessThanOrEqual(.5);
    });
  });
}

test.describe("a 1280", () => {
  test.use({viewport: {width: 1280, height: 800}});
  test("cada linha de arquivo continua numa linha só", async ({page}) => {
    const p = await painel(page, "fileinput", "Thumbnails and checksums");
    await p.locator("input[type=file]").first().setInputFiles(png);
    await expect(p.locator(".file-checksum")).toBeVisible();
    expect(await desnivel(p)).toBeLessThan(1);
  });
});
