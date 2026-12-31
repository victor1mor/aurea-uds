import {expect, test, type Locator, type Page} from "@playwright/test";
import {readFileSync} from "node:fs";
import {abrir} from "./abrir-pagina";

// OS PADRÕES DO SITE FUNCIONAM COMO NUM APP (item 56 da prontidão da 1.0, 30/12/2026 — a regra do Victor de 09/12/2026: nada parado).
// Dez páginas tinham aba que não trocava, botão que não ligava e menu que não abria; e em cinco o desenho não era o do código que a
// página manda copiar. Aqui cada um é clicado de verdade.
async function previa(page: Page, padrao: string): Promise<Locator> {
  await abrir(page, `/apps/catalog/pattern-${padrao}.html`);
  const p = page.locator('#preview .demo-panel[data-panel="preview"], .demo > .demo-panel[data-panel="preview"]').first();
  await p.scrollIntoViewIfNeeded();
  await expect.poll(() => p.evaluate((e) => !e.querySelector("[data-vivo]:not([data-ligada=sim])") && (!e.hasAttribute("data-vivo") || (e as HTMLElement).dataset.ligada === "sim")), {timeout: 15_000}).toBe(true);
  return p;
}

for (const [padrao, aba, conteudo] of [["tabs-two-readings-of-the-same-thing", "Code", "The exact source"],
  ["tabs-a-column-of-sections-beside-the-content", "Billing and invoices", "Plan, seats"], ["tabs-when-switching-a-tab-costs-a-request", "Audit log", "The expensive one"]]) {
  test(`${padrao}: a aba troca o conteúdo`, async ({page}) => {
    const p = await previa(page, padrao);
    await p.getByRole("tab", {name: aba}).click();
    // Só o painel que chega: o que sai fica `inert` enquanto a troca se anima, e numa máquina lenta os dois estão na página.
    await expect(p.locator('[role="tabpanel"]:not([inert])')).toContainText(conteudo);
  });
}

for (const [padrao, opcao] of [["segmentedcontrol-switching-the-window-of-a-chart", "30 days"], ["buttongroup-view-switch", "List"], ["table-view-switch", "Cards"]]) {
  test(`${padrao}: o segmento escolhido muda`, async ({page}) => {
    const p = await previa(page, padrao);
    await p.getByText(opcao, {exact: true}).click();
    await expect(p.getByRole("radio", {name: opcao})).toBeChecked();
    if (padrao.startsWith("table")) await expect(p.getByRole("table")).toHaveCount(0);
  });
}

test("a barra de formato liga, desliga e troca o alinhamento", async ({page}) => {
  const p = await previa(page, "toolbar-formatting-bar");
  await p.getByRole("button", {name: "Bold"}).click();
  await expect(p.getByRole("button", {name: "Bold"})).toHaveAttribute("aria-pressed", "false");
  await p.getByRole("button", {name: "Center"}).click();
  await expect(p.getByRole("button", {name: "Center"})).toHaveAttribute("aria-pressed", "true");
  await expect(p.getByRole("button", {name: "Left"})).toHaveAttribute("aria-pressed", "false");
});

test("o botão que fica ligado liga e desliga", async ({page}) => {
  const p = await previa(page, "toolbarbutton-a-toggle-that-stays-pressed");
  await p.getByRole("button", {name: "Italic"}).click();
  await expect(p.getByRole("button", {name: "Italic"})).toHaveAttribute("aria-pressed", "true");
});

for (const padrao of ["toolbar-undo-and-redo", "toolbarbutton-an-unavailable-step-kept-in-place"]) {
  test(`${padrao}: refazer libera o desfazer, e no fim o refazer para`, async ({page}) => {
    const p = await previa(page, padrao);
    const undo = p.getByRole("button", {name: "Undo"}), redo = p.getByRole("button", {name: "Redo"});
    await expect(undo).toBeDisabled();
    for (let i = 0; i < 3; i++) await redo.click();
    await expect(undo).toBeEnabled();
    await expect(redo).toBeDisabled();
  });
}

test("a seta ao lado de Export abre os outros formatos", async ({page}) => {
  const p = await previa(page, "dropdownmenu-a-primary-action-with-variants-behind-it");
  await p.getByRole("button", {name: "Other formats"}).click();
  await expect(page.getByRole("menuitem", {name: "Export Parquet"})).toBeVisible();
});

test("o botão de tema da barra troca o tema do site", async ({page}) => {
  const p = await previa(page, "header-the-bar-that-carries-the-brand-and-the-global-actions");
  const tema = () => page.evaluate(() => document.documentElement.dataset.theme);
  const antes = await tema();
  await p.getByRole("button").first().click();
  await expect.poll(tema).not.toBe(antes);
});

test("a tecla do menu fica no fim da linha", async ({page}) => {
  const p = await previa(page, "kbd-the-shortcut-column-of-a-menu");
  const vaos = await p.locator(".menu-item").evaluateAll((L) => L.map((l) => Math.round(l.getBoundingClientRect().right - l.querySelector("kbd, .kbd")!.getBoundingClientRect().right)));
  expect(vaos.length).toBeGreaterThan(1);
  expect(new Set(vaos).size, `as teclas alinham: ${vaos}`).toBe(1);
  expect(vaos[0]).toBeLessThanOrEqual(24);
});

test("o editor mostra a consulta do código", async ({page}) => {
  const p = await previa(page, "codeeditor-a-snippet-the-reader-can-change");
  await expect(p.locator(".cm-content")).toContainText("where status = 'failed'");
});

test("o QR se baixa, com as cores dele", async ({page}) => {
  const p = await previa(page, "qrcode-downloadable");
  const [baixa] = await Promise.all([page.waitForEvent("download"), p.getByRole("button", {name: "Download"}).click()]);
  expect(baixa.suggestedFilename()).toBe("aurea-uds.svg");
  const svg = readFileSync((await baixa.path())!, "utf8");
  expect(svg).toContain("<svg");
  expect(svg).toContain(".qr-mod { fill: #0b0b0c }");
});
