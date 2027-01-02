import {expect, test, type Page} from "@playwright/test";

// Leva 9, sessão K: o que só o navegador mostra das opções novas do celular — largura, toque e endereço.

/** Abre o exemplo do celular que tem o botão (ou o texto) pedido e devolve a caixa viva dele. */
async function exemplo(page: Page, peca: string, titulo: string) {
  await page.goto(`/apps/catalog/native-${peca.toLowerCase()}.html`);
  const indice = await page.evaluate(([p, t]) => {
    const caixas = [...document.querySelectorAll(`[data-vivo-nativo^="${p}:"]`)];
    return caixas.findIndex((c) => (c.parentElement as HTMLElement).textContent?.includes(t as string) || !!c.parentElement!.querySelector(`[aria-label="${t}"]`));
  }, [peca, titulo] as const);
  expect(indice, `o exemplo com "${titulo}" existe`).toBeGreaterThanOrEqual(0);
  const caixa = page.locator(`[data-vivo-nativo^="${peca}:"]`).nth(indice).locator("xpath=..");
  await caixa.evaluate((c) => { const d = c.closest("details"); if (d) d.open = true; });
  // A Aurea rola suave; a rolagem da prova é instantânea, para a medida não sair no meio do caminho.
  await page.addStyleTag({content: "*{scroll-behavior:auto!important}"});
  await caixa.scrollIntoViewIfNeeded();
  await page.waitForFunction((el) => !(el as HTMLElement).querySelector("[data-nativo-tema]"), await caixa.elementHandle());
  return caixa;
}
const largura = async (l: ReturnType<Page["locator"]>) => (await l.boundingBox())!.width;

test("Button: grow reparte a linha, keepWidth não encolhe e href abre o endereço", async ({page}) => {
  const caixa = await exemplo(page, "Button", "Follow this project");
  const voltar = caixa.getByRole("button", {name: "Back"}), seguir = caixa.getByRole("button", {name: "Continue"});
  expect(await largura(voltar)).toBeCloseTo(await largura(seguir), 0);
  const manter = caixa.getByRole("button", {name: "Follow this project"});
  const antes = await largura(manter);
  await manter.click();
  const depois = caixa.getByRole("button", {name: "Following"});
  await expect(depois).toBeVisible();
  await expect.poll(() => largura(depois)).toBeCloseTo(antes, 0);

  const comEndereco = await exemplo(page, "Button", "Open aureauds.dev");
  await page.evaluate(() => { (window as any).abertos = []; window.open = ((u: string) => { (window as any).abertos.push(u); return null; }) as typeof window.open; });
  await comEndereco.getByRole("link", {name: "Open aureauds.dev"}).click();
  await expect.poll(() => page.evaluate(() => (window as any).abertos)).toEqual(["https://aureauds.dev/"]);
});

test("IconButton: loading trava e diz ocupado, e fullWidth enche a fila", async ({page}) => {
  const caixa = await exemplo(page, "IconButton", "Documentation");
  const enviar = caixa.getByRole("button", {name: "Send"});
  await enviar.click();
  await expect(enviar).toHaveAttribute("aria-busy", "true");
  await expect(enviar).toHaveAttribute("aria-disabled", "true");
  await expect(enviar).not.toHaveAttribute("aria-busy", "true", {timeout: 4000});
  const cheio = await largura(caixa.getByRole("button", {name: "Add"}));
  const menos = await largura(caixa.getByRole("button", {name: "Less"}));
  const mais = await largura(caixa.getByRole("button", {name: "More"}));
  expect(menos).toBeCloseTo(mais, 0);
  expect(cheio).toBeGreaterThan(menos + mais);
});

test("Grid columns: duas por linha mesmo estreito; Separator spacing abre o respiro", async ({page}) => {
  await page.setViewportSize({width: 360, height: 800});
  await page.goto("/apps/catalog/native-grid.html");
  const fixas = page.locator('[data-vivo-nativo="Grid:4"]').locator("xpath=..");
  await fixas.evaluate((c) => { const d = c.closest("details"); if (d) d.open = true; });
  await fixas.scrollIntoViewIfNeeded();
  await page.waitForFunction((el) => !(el as HTMLElement).querySelector("[data-nativo-tema]"), await fixas.elementHandle());
  const alto = async (nome: string) => (await fixas.getByText(nome, {exact: true}).boundingBox())!.y;
  expect(await alto("Visits")).toBeCloseTo(await alto("Orders"), 0);
  expect(await alto("Revenue")).toBeGreaterThan(await alto("Visits"));

  const linhas = await exemplo(page, "Separator", "spacing loose");
  const vao = async (nome: string) => {
    const bloco = linhas.getByText(nome, {exact: true}).locator("xpath=..");
    return (await bloco.boundingBox())!.height;
  };
  expect(await vao("spacing loose") - await vao("spacing none")).toBeCloseTo(48, 0);
});
