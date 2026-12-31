// O item 33 da verificação de 27/12/2026: no toque, o campo, a aba e a opção da lista têm 44. Com o código de antes, reprova.
import {expect, test, type Page} from "@playwright/test";

const abrir = (page: Page, caso: string, q = "") => page.goto(`/apps/keyboard-probe/out/leva8-g.html?caso=${caso}${q}`);
const caixa = (page: Page, sel: string) => page.locator(sel).first().evaluate((e) => e.getBoundingClientRect().toJSON() as DOMRect);

const toque = {viewport: {width: 390, height: 900}, hasTouch: true, isMobile: true};

test.describe("item 33 · no toque, 44", () => {
  test.use(toque);
  test("o campo, a escolha, a aba e a opção da lista têm 44 para o dedo", async ({page}) => {
    await abrir(page, "s33");
    for (const sel of [".input", ".select-trigger", ".list-box-item"]) expect((await caixa(page, sel)).height, sel).toBeGreaterThanOrEqual(44);
    // a aba: o desenho fica o mesmo, e o dedo pega 44
    const aba = page.getByRole("tab", {name: "Activity"});
    const r = (await aba.boundingBox())!;
    expect(r.height).toBeLessThan(44);
    for (const y of [r.y + r.height / 2 - 21, r.y + r.height / 2 + 21]) {
      expect(await page.evaluate(([x, yy]) => (document.elementFromPoint(x, yy) as HTMLElement)?.textContent, [r.x + r.width / 2, y])).toBe("Activity");
    }
    await page.locator(".select-trigger").tap();
    await expect(page.locator(".combobox-item").first()).toBeVisible();
    await page.waitForTimeout(500);
    expect(Math.round((await caixa(page, ".combobox-item")).height)).toBeGreaterThanOrEqual(44); // a janela nasce com um fio de escala
  });
});

test.describe("item 33 · no mouse, como antes", () => {
  test("o campo e a opção da lista continuam com 36", async ({page}) => {
    await abrir(page, "s33");
    expect((await caixa(page, ".input")).height).toBe(36);
    expect((await caixa(page, ".list-box-item")).height).toBe(36);
  });
});
