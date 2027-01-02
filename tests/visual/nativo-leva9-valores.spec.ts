import {expect, test, type Page} from "@playwright/test";

// Leva 9 (01/01/2027) — as opções que só a web tinha e chegaram ao celular, clicadas nas páginas do nativo do site (o
// `react-native-web` com o pacote montado). O contrato está nos testes de unidade `native-leva9-*`; aqui, o desenho e o toque.
const exemplo = async (page: Page, pagina: string, nome: string) => {
  await page.goto(`/apps/catalog/native-${pagina}.html`);
  const caixa = page.locator(`[data-vivo-nativo="${nome}"]`).locator("xpath=..");
  await caixa.evaluate((c) => { const d = c.closest("details"); if (d) d.open = true; });
  // A Aurea rola suave; a rolagem da prova é instantânea, para a medida não sair no meio do caminho.
  await page.addStyleTag({content: "*{scroll-behavior:auto!important}"});
  await caixa.scrollIntoViewIfNeeded();
  await page.waitForFunction((el) => !(el as HTMLElement).querySelector("[data-nativo-tema]"), await caixa.elementHandle());
  return caixa;
};

test("DatePicker: o intervalo abre o calendário da Aurea e o segundo dia fecha", async ({page}) => {
  const caixa = await exemplo(page, "datepicker", "DatePicker:7");
  const gatilho = caixa.getByRole("button").first();
  await gatilho.click();
  await expect(gatilho).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("button", {name: /, October 12, 2026$/}).click();
  await expect(gatilho).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("button", {name: /, October 15, 2026$/}).click();
  await expect(gatilho).toHaveAttribute("aria-expanded", "false");
  await expect(caixa).toContainText("12 Oct 2026 – 15 Oct 2026");
});

test("FileInput: a fila manda o arquivo, pausa, retoma e termina", async ({page}) => {
  const caixa = await exemplo(page, "fileinput", "FileInput:4");
  const escolha = page.waitForEvent("filechooser");
  await caixa.getByRole("button", {name: /Choose file/}).first().click();
  await (await escolha).setFiles([{name: "report.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(5 * 1024 * 1024, 1)}]);
  await expect(caixa).toContainText("report.pdf");
  await caixa.getByRole("button", {name: /^Pause upload report\.pdf/}).click();
  await expect(caixa).toContainText("Paused");
  await caixa.getByRole("button", {name: /^Resume upload report\.pdf/}).click();
  await expect(caixa).toContainText("Upload complete", {timeout: 10_000});
});

test("NumberField: arrastar a alça muda o número", async ({page}) => {
  const caixa = await exemplo(page, "numberfield", "NumberField:6");
  const campo = caixa.locator("input").first();
  const antes = await campo.inputValue();
  const alca = caixa.locator('[data-testid="opacity-alca"]');
  const r = (await alca.boundingBox())!;
  await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
  await page.mouse.down();
  await page.mouse.move(r.x + r.width / 2 + 60, r.y + r.height / 2, {steps: 12});
  await page.mouse.up();
  await expect(campo).not.toHaveValue(antes);
});

test("OTPField: o tracinho fica entre os grupos, e o secondary no cartão", async ({page}) => {
  const grupos = await exemplo(page, "otpfield", "OTPField:5");
  await expect(grupos.locator('[data-testid="otp-groups-traco-2"]')).toHaveCount(1);
  const secundario = await exemplo(page, "otpfield", "OTPField:6");
  await expect(secundario.locator("input").first()).toBeVisible();
});

test("Slider: a trilha de cor muda a cor, e as três acompanham", async ({page}) => {
  const caixa = await exemplo(page, "slider", "Slider:6");
  const alcas = caixa.getByRole("slider");
  await expect(alcas).toHaveCount(3);
  await expect(alcas.first()).toHaveAttribute("aria-valuetext", /^Hue \d+°, /);
  // A peça mede o trilho logo depois de montar (até 0,3 s no WebKit), e o toque de antes não vale: a alça sai do 0 quando mediu.
  await expect.poll(() => alcas.first().evaluate((e) => parseFloat(getComputedStyle(e).left))).toBeGreaterThan(0);
  const trilho = caixa.locator('[data-testid$="-trilho"]').first();
  const alvo = (await trilho.count()) ? trilho : alcas.first().locator("xpath=..");
  const r = (await alvo.boundingBox())!;
  await page.mouse.click(r.x + r.width * 0.6, r.y + r.height / 2);
  await expect(alcas.first()).toHaveAttribute("aria-valuetext", /^Hue 2\d\d°, /);
  await expect(caixa).toContainText(/#[0-9a-f]{6}/);
  await expect(caixa).not.toContainText("#f76500");
});

test("Combobox: o rótulo nomeia o campo e a escolha fica sem estado no app", async ({page}) => {
  const caixa = await exemplo(page, "combobox", "Combobox:7");
  const gatilho = caixa.getByRole("button", {name: /Favorite fruit/});
  await expect(caixa).toContainText("Mango");
  await gatilho.click();
  await page.getByRole("menuitem", {name: /Pear/}).click();
  await expect(caixa).toContainText("Pear");
});

test("SearchField: 12rem e auto", async ({page}) => {
  const caixa = await exemplo(page, "searchfield", "SearchField:5");
  const campos = caixa.locator("input");
  await expect(campos).toHaveCount(2);
  const larguras = await campos.evaluateAll((els) => els.map((e) => Math.round(e.parentElement!.getBoundingClientRect().width)));
  expect(larguras[0]).toBe(192);
  expect(larguras[1]).toBeLessThan(260);
});
