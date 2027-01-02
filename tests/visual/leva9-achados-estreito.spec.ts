// LEVA 9: defeitos da WEB na tela estreita, nos exemplos do site.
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

// Achado na mostra da leva 9 (01/01/2027): numa grade, o campo crescia com o texto do gatilho e saía cortado, sem o ícone.
test.describe("o período do DatePicker numa moldura de 260", () => {
  test.use({viewport: {width: 260, height: 400}});
  test("o campo cabe, com o ícone à vista", async ({page}) => {
    await page.goto("/apps/catalog/embeds/datepicker-a-range.html");
    const gatilho = page.locator(".date-picker-trigger");
    await expect(gatilho).toBeVisible();
    await expect.poll(() => gatilho.evaluate((el) => el.getBoundingClientRect().right - innerWidth)).toBeLessThanOrEqual(0);
    expect(await gatilho.locator(":scope > .icon").evaluate((el) => el.getBoundingClientRect().right - innerWidth)).toBeLessThan(0);
  });
});

// Os exemplos do site que saíam cortados dos dois lados no celular, com a primeira opção fora da caixa.
test.describe("os exemplos cabem na caixa a 390", () => {
  test.use({viewport: {width: 390, height: 800}});
  for (const [pagina, peca] of [["containerscope", "button"], ["useresponsivevalue", "button"], ["native-button", "[role=button],button"],
    ["native-otpfield", "input,[data-testid]"], ["buttongroup", ".btn-group"]] as const) {
    test(pagina, async ({page}) => {
      await page.goto(`/apps/catalog/${pagina}.html`);
      await page.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }));
      const fora = await page.evaluate((sel) => [...document.querySelectorAll('[data-panel="preview"]')].flatMap((q) => {
        const c = q.getBoundingClientRect();
        return [...q.querySelectorAll(sel)].map((x) => x.getBoundingClientRect())
          .filter((b) => b.width > 1 && (b.left < c.left - .5 || b.right > c.right + .5)).map((b) => `${Math.round(b.left - c.left)} ${Math.round(b.right - c.right)}`);
      }), peca);
      expect(fora).toEqual([]);
    });
  }
});

test.describe("a 1280", () => {
  test.use({viewport: {width: 1280, height: 800}});
  test("cada linha de arquivo continua numa linha só", async ({page}) => {
    const p = await painel(page, "fileinput", "Thumbnails and checksums");
    await p.locator("input[type=file]").first().setInputFiles(png);
    await expect(p.locator(".file-checksum")).toBeVisible();
    expect(await desnivel(p)).toBeLessThan(1);
  });
});
