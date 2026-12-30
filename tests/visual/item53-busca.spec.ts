// O ITEM 53 (29/12/2026) · a busca do site acha o que a pessoa escreve. De 30 palavras, 21 não achavam nada ("modal",
// "login", "breadcrumbs"…). Cada uma tem de mostrar a página esperada à vista, sem rolar a lista.
import {expect, test} from "@playwright/test";

const SITE = "/apps/catalog";
// palavra → a página esperada (o título do item na busca)
const ESPERADO: [string, string][] = [
  ["modal", "Dialog"],
  ["breadcrumbs", "Breadcrumb"],
  ["login", "Sign-in panel"],
  ["multiselect", "MultiCombobox"],
  ["file upload", "FileInput"],
  ["snackbar", "useToast"],
  ["loader", "Spinner"],
  ["wizard", "Stepper"],
  ["drag and drop", "SortableList"],
  ["changelog", "All Releases"],
  ["license", "Introduction"],
  ["github", "Introduction"],
  ["figma", "Tokens"],
  ["a11y", "Accessibility"],
  ["nextjs", "Frameworks"],
  ["typeahead", "Combobox"],
  ["rating", "RadioGroup"],
  ["css variables", "Tokens"],
  ["calender", "Calendar"],
  ["buton", "Button"],
  ["install", "Quick Start"],
  ["calendar", "Calendar"],
  ["dropdown", "DropdownMenu"],
  ["dark mode", "Dark Mode"],
  ["toast", "useToast"],
  ["date picker", "DatePicker"],
  ["table", "Table"],
  ["button", "Button"],
  ["sign in", "Sign-in panel"],
];

test("a busca do site: cada uma das 29 palavras mostra a página esperada", async ({page}) => {
  expect(ESPERADO).toHaveLength(29);
  await page.goto(`${SITE}/getting-started.html`);
  await page.waitForLoadState("load");
  await page.locator("[data-site-search]:visible").first().click();
  const busca = page.getByRole("dialog", {name: "Search the site"});
  const campo = busca.getByRole("combobox");
  for (const [palavra, pagina] of ESPERADO) {
    await campo.fill(palavra);
    await expect(campo).toHaveValue(palavra);
    // o nome exato ("Table" não serve para "SortableList"); o Playwright espera a lista refeita
    const linha = busca.getByRole("option").filter({has: page.locator(".command-item-label").getByText(pagina, {exact: true})});
    await expect(linha, palavra).toBeInViewport({ratio: 1});
  }
});

// O aspecto e o comportamento sem digitar não mudam: as sugestões, e a página escolhida pelo apelido abre.
test("o apelido leva à página, e não aparece escrito na tela", async ({page}) => {
  await page.goto(`${SITE}/getting-started.html`);
  await page.waitForLoadState("load");
  await page.locator("[data-site-search]:visible").first().click();
  const busca = page.getByRole("dialog", {name: "Search the site"});
  await busca.getByRole("combobox").fill("snackbar");
  await expect(busca.getByRole("option").first()).toContainText("useToast");
  await expect(busca.locator(".command-list")).not.toContainText("snackbar");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/usetoast\.html$/);
});

// O exemplo da opção na página da peça funciona como num app: a palavra escondida acha o comando.
test("o exemplo da CommandPalette: a palavra que não está no nome acha o comando", async ({page}) => {
  await page.goto(`${SITE}/commandpalette.html`, {waitUntil: "networkidle"});
  const exemplo = page.locator("details", {has: page.locator("summary", {hasText: "Hidden search words"})});
  await exemplo.evaluate((d) => { (d as HTMLDetailsElement).open = true; });
  const vivo = exemplo.locator("[data-vivo]").first();
  await vivo.scrollIntoViewIfNeeded();
  await expect(vivo).toHaveAttribute("data-ligada", "sim", {timeout: 15000});
  await vivo.getByRole("button", {name: "Search by another word"}).click();
  const dialogo = page.getByRole("dialog");
  const opcoes = dialogo.getByRole("option");
  await expect(opcoes).toHaveText(["Invite a teammate", "Appearance", "Sign out"]);
  const campo = dialogo.getByRole("combobox");
  await campo.fill("logout");
  await expect(opcoes).toHaveText(["Sign out"]);
  await campo.fill("DARK");
  await expect(opcoes).toHaveText(["Appearance"]);
});
