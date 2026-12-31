import {test, expect} from "@playwright/test";

// O SITE ABRE NO TEMA DO COMPUTADOR (V27-61, 30/12/2026). Antes, a primeira visita abria sempre no escuro, mesmo num computador
// claro. Quem já escolheu continua com a escolha.
// Provado contra o defeito: com o código de antes (`ed898938e`), os testes do computador claro reprovam.
const base = process.env.BASE_SITE ?? "";
const PAGINAS = ["index.html", "button.html", "docs-quick-start.html"];

for (const computador of ["light", "dark"] as const) {
  test(`primeira visita num computador ${computador}: o site abre nele, e a chave marca System`, async ({page}) => {
    await page.emulateMedia({colorScheme: computador});
    for (const pagina of PAGINAS) {
      await page.goto(`${base}/apps/catalog/${pagina}`);
      await expect(page.locator("html"), pagina).toHaveAttribute("data-theme", computador);
    }
    await expect(page.locator("header [data-site-theme-switch] input[value=system]").first()).toBeChecked();
    // nada gravado sem a pessoa escolher
    expect(await page.evaluate(() => localStorage.getItem("aurea-theme"))).toBeNull();
  });
}

test("quem já escolheu continua com a escolha, contra o computador", async ({page}) => {
  await page.emulateMedia({colorScheme: "light"});
  await page.goto(`${base}/apps/catalog/button.html`);
  await page.evaluate(() => localStorage.setItem("aurea-theme", "dark"));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.emulateMedia({colorScheme: "dark"});
  await page.evaluate(() => localStorage.setItem("aurea-theme", "light"));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("antes de o JavaScript do site carregar, a cor já é a do computador", async ({page}) => {
  await page.emulateMedia({colorScheme: "light"});
  // só o HTML, a folha e o script do <head>
  await page.route("**/*.js", r => r.abort());
  await page.goto(`${base}/apps/catalog/button.html`);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute("content", "light dark");
});
