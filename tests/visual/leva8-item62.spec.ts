// O item 62 da verificação de 27/12/2026: o toque (ou clique) na alça, sem arrastar, abre "subir" e "descer"; o teclado e o
// arrasto continuam como eram. Com o código de antes, os casos do toque e do clique reprovam.
import {expect, test, type Page} from "@playwright/test";

const abrir = (page: Page, caso: string, q = "") => page.goto(`/apps/keyboard-probe/out/leva8-g.html?caso=${caso}${q}`);

const toque = {viewport: {width: 390, height: 900}, hasTouch: true, isMobile: true};
const ordem = (page: Page) => page.locator("[data-caso='s62'] .sortable-label").allTextContents();

test.describe("item 62 · o toque na alça abre subir e descer", () => {
  test.use(toque);
  test("toque, mover, o foco segue o item e o movimento é anunciado", async ({page}) => {
    await abrir(page, "s62");
    const alca = page.getByRole("button", {name: "Reorder Intro"});
    await alca.tap();
    const menu = page.getByRole("menu", {name: "Reorder"});
    await expect(menu).toBeVisible();
    await expect(menu.getByRole("menuitem", {name: "Move up"})).toHaveAttribute("aria-disabled", "true");
    await menu.getByRole("menuitem", {name: "Move down"}).tap();
    await expect(menu).toBeHidden();
    expect(await ordem(page)).toEqual(["Pricing", "Intro", "Questions", "Contact"]);
    await expect(alca).toBeFocused();
    await expect(page.locator("[data-caso='s62'] [role='status']").first()).toHaveText("Moved: 2 of 4");
  });

  test("o editor de blocos faz o mesmo", async ({page}) => {
    await abrir(page, "s62");
    await page.locator(".block-handle").nth(2).tap();
    await page.getByRole("menuitem", {name: "Move up"}).tap();
    await expect(page.locator(".block-item").nth(1)).toContainText("Image block");
  });
});

test.describe("item 62 · o teclado, o arrasto e o mouse", () => {
  test("Espaço e Enter pegam e soltam como antes, sem abrir menu", async ({page}) => {
    await abrir(page, "s62");
    const alca = page.getByRole("button", {name: "Reorder Intro"});
    await alca.focus();
    for (const tecla of ["Space", "Enter"]) {
      await page.keyboard.press(tecla);
      await expect(alca).toHaveAttribute("aria-pressed", "true");
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press(tecla);
      await expect(alca).toHaveAttribute("aria-pressed", "false");
    }
    await expect(page.getByRole("menu")).toHaveCount(0);
    expect(await ordem(page)).toEqual(["Pricing", "Questions", "Intro", "Contact"]);
  });

  test("arrastar move e não abre menu; o clique sem arrastar abre, e o Esc devolve o foco à alça", async ({page}) => {
    await abrir(page, "s62");
    const alca = page.getByRole("button", {name: "Reorder Intro"});
    const de = (await alca.boundingBox())!, ate = (await page.getByRole("button", {name: "Reorder Questions"}).boundingBox())!;
    await page.mouse.move(de.x + de.width / 2, de.y + de.height / 2);
    await page.mouse.down();
    await page.mouse.move(de.x + de.width / 2, ate.y + ate.height / 2 + 4, {steps: 8});
    await page.mouse.up();
    await page.waitForTimeout(400);
    await expect(page.getByRole("menu")).toHaveCount(0);
    expect(await ordem(page)).toEqual(["Pricing", "Questions", "Intro", "Contact"]);
    await alca.click();
    await expect(page.getByRole("menu")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menu")).toHaveCount(0);
    await expect(alca).toBeFocused();
  });

  test("o leitor de tela do celular, que aciona o botão sem ponteiro, também abre", async ({page}) => {
    await abrir(page, "s62");
    await page.getByRole("button", {name: "Reorder Contact"}).evaluate((b: HTMLButtonElement) => b.click());
    await expect(page.getByRole("menuitem", {name: "Move down"})).toHaveAttribute("aria-disabled", "true");
  });
});
