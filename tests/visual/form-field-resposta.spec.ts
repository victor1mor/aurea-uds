// O QUE O ITEM 8 DEIXOU PARA O 8b (27/12/2026): o foco na primeira recusa quando o campo é grupo, data, hora, arquivo ou
// campo com prefixo; o valor mudado PELO APP com o erro do servidor aceso; e o filtro que envia ao escolher.
// Banco: `apps/keyboard-probe/src/formulario-casos.tsx`.
import {expect, test, type Page} from "@playwright/test";

const BANCO = "/apps/keyboard-probe/out/formulario.html";
const envios = (page: Page) => page.evaluate(() =>
  ((window as unknown as {__envios?: string[]}).__envios ?? []).map((x) => JSON.parse(x) as Record<string, unknown>));
const comFoco = (page: Page) => page.evaluate(() => {
  const a = document.activeElement!;
  return `${a.closest("[data-teste]")?.getAttribute("data-teste") ?? "fora"}:${a.tagName}`;
});
const enviar = (page: Page) => page.getByRole("button", {name: "Send"}).click();

for (const peca of ["radio", "grupo", "data", "hora", "escolheData", "arquivo", "entrada"]) {
  test(`o foco vai ao primeiro campo recusado: ${peca}`, async ({page}) => {
    await page.goto(`${BANCO}?caso=recusa-em&peca=${peca}`);
    await enviar(page);
    await expect(page.locator(".field-error", {hasText: "server: x"})).toBeVisible();
    await expect.poll(() => comFoco(page)).toMatch(/^x:/);
    // o segundo envio, sem mudar nada: o foco volta ao mesmo campo
    await enviar(page);
    await expect.poll(async () => (await envios(page)).length).toBe(2);
    await expect.poll(() => comFoco(page)).toMatch(/^x:/);
  });
}

test("a resposta demora e a pessoa já está em outro campo: o foco vai à recusa, como no motor", async ({page}) => {
  await page.goto(`${BANCO}?caso=recusa-em&peca=radio&atraso=600`);
  await enviar(page);
  await page.locator('[data-teste="depois"] input').focus();
  await expect(page.locator(".field-error", {hasText: "server: x"})).toBeVisible();
  await expect.poll(() => comFoco(page)).toMatch(/^x:/);
});

for (const peca of ["caixa", "chave", "radio", "grupo", "data", "hora", "escolheData"]) {
  test(`o app muda o valor com o erro aceso, e o envio passa: ${peca}`, async ({page}) => {
    await page.goto(`${BANCO}?caso=pelo-app&peca=${peca}`);
    await enviar(page);
    await expect(page.locator(".field-error", {hasText: "server: x"})).toBeVisible();
    await page.getByRole("button", {name: "All"}).click();
    await enviar(page);
    await expect.poll(async () => (await envios(page)).length).toBe(2);
  });
}

for (const [peca, escolher, valor] of [
  ["select", async (p: Page) => { await p.locator('[data-teste="x"] button').click(); await p.getByRole("option", {name: "Rio"}).click(); }, "rj"],
  ["combo", async (p: Page) => { await p.locator('[data-teste="x"] input[role="combobox"]').click(); await p.getByRole("option", {name: "Banana"}).click(); }, "banana"],
  ["data", async (p: Page) => { await p.locator('[data-teste="x"] [data-type="day"]').focus(); await p.keyboard.press("ArrowUp"); }, "2026-12-28"],
  ["escolheData", async (p: Page) => { await p.locator('[data-teste="x"] button').click(); await p.getByRole("button", {name: /December 15/}).click(); }, "2026-12-15"],
  ["hora", async (p: Page) => { await p.locator('[data-teste="x"] [data-type="minute"]').focus(); await p.keyboard.press("ArrowUp"); }, "10:31"],
  ["numero", async (p: Page) => { await p.locator('[data-teste="x"] input[inputmode]').focus(); await p.keyboard.press("ArrowUp"); }, 3],
  ["desliza", async (p: Page) => { await p.locator('[data-teste="x"] input[type="range"]').focus(); await p.keyboard.press("ArrowRight"); }, 41],
  ["cor", async (p: Page) => { await p.locator('[data-teste="x"] input:not([type="hidden"])').fill("#00ff00"); await p.keyboard.press("Enter"); }, "#00ff00"],
] as const) {
  test(`o filtro que envia ao escolher manda a escolha nova: ${peca}`, async ({page}) => {
    await page.goto(`${BANCO}?caso=ao-escolher&peca=${peca}`);
    await escolher(page);
    await expect.poll(async () => (await envios(page)).at(-1)?.x).toEqual(valor);
    await page.waitForTimeout(100);
    expect((await envios(page)).map((e) => e.x).filter((x) => x !== valor && !(peca === "cor" && x === "#ff0000"))).toEqual([]);
  });
}
