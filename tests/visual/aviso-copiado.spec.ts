import {expect, test} from "@playwright/test";
import {abrir} from "./abrir-pagina";

// O EXEMPLO DO AVISO (item 36 da prontidão da 1.0, 30/12/2026): o código da página do `useToast` chamava o aviso enquanto a peça se
// desenhava, e colado num app travava a aba. Agora cada aviso sai de um botão, e os três botões do desenho são os do código.
test("a página do useToast: os três botões avisam, e nada avisa sozinho", async ({page}) => {
  await abrir(page, "/apps/catalog/usetoast.html");
  const p = page.locator("[data-vivo]").first();
  await p.scrollIntoViewIfNeeded();
  await expect(p).toHaveAttribute("data-ligada", "sim", {timeout: 15_000});
  await expect(page.locator(".toast")).toHaveCount(0);
  await p.getByRole("button", {name: "Save"}).click();
  await expect(page.locator(".toast").filter({hasText: "Saved"})).toBeVisible();
  await p.getByRole("button", {name: "Delete"}).click();
  await page.getByRole("button", {name: "Undo"}).click();
  await expect(page.locator(".toast").filter({hasText: "Restored"})).toBeVisible();
  await p.getByRole("button", {name: "Send"}).click();
  await expect(page.locator(".toast").filter({hasText: "Sending…"})).toBeVisible();
  await expect(page.locator(".toast").filter({hasText: "Sent"})).toBeVisible();
});

test("a central de avisos marca tudo como lido", async ({page}) => {
  await abrir(page, "/apps/catalog/notificationcenter.html");
  const p = page.locator("[data-vivo]").first();
  await p.scrollIntoViewIfNeeded();
  await expect(p).toHaveAttribute("data-ligada", "sim", {timeout: 15_000});
  await p.getByRole("button").first().click();
  const marcar = page.getByRole("button", {name: /mark all/i});
  await marcar.click();
  await expect(marcar).toHaveCount(0);
});
