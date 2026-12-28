// PARAR NUNCA ENVIA O RASCUNHO (o item 11 da verificação da prontidão, 27/12/2026). No `MessageComposer`, o botão de parar é o
// mesmo botão de enviar: quando o app desligava o `generating` no próprio clique, ele virava `type="submit"` antes de o
// navegador terminar o clique, e o formulário ia com o que a pessoa estava escrevendo. Só o navegador mostra isso (o jsdom não
// prova clique, teclado nem envio de formulário). Banco: `apps/keyboard-probe/agentes.html`, os casos `parar-*`; e o exemplo
// "Send becomes stop" do site, onde o defeito foi visto.
import {expect, test, type Locator, type Page} from "@playwright/test";

const BANCO = "/apps/keyboard-probe/out/agentes.html";
const RASCUNHO = "the next question, half written";

// Aqui o toque existe: o `tap()` precisa dele, e o mouse e o teclado continuam funcionando.
test.use({hasTouch: true});

const FORMAS: Record<string, (page: Page, botao: Locator) => Promise<void>> = {
  "o mouse": async (page, botao) => {
    const b = (await botao.boundingBox())!;
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  },
  "o Enter no botão": async (page, botao) => { await botao.focus(); await page.keyboard.press("Enter"); },
  "o Espaço no botão": async (page, botao) => { await botao.focus(); await page.keyboard.press("Space"); },
  "o toque": async (_page, botao) => { await botao.tap(); },
};

const abrir = async (page: Page, id: string) => {
  await page.goto(BANCO, {waitUntil: "networkidle"});
  const caixa = page.locator(`[data-teste="${id}"]`);
  await caixa.scrollIntoViewIfNeeded();
  const campo = caixa.getByRole("textbox", {name: "Message"});
  const botao = caixa.locator(".message-composer > .btn");
  const log = page.locator(`[data-teste="${id}-log"]`);
  await campo.fill(RASCUNHO);
  await expect(botao).toHaveAccessibleName("Stop");
  return {campo, botao, log};
};

for (const [id, app] of [["parar-no-clique", "o app desliga no próprio clique"], ["parar-depois", "o app desliga 150 ms depois"]] as const) {
  test.describe(`parar não envia · ${app}`, () => {
    for (const [forma, apertar] of Object.entries(FORMAS)) {
      test(`com ${forma}: o rascunho fica, e o aperto seguinte envia uma vez`, async ({page}) => {
        const {campo, botao, log} = await abrir(page, id);
        const antes = await botao.elementHandle();

        await apertar(page, botao);
        await expect(botao).toHaveAccessibleName("Send");
        await expect(log).toHaveText(JSON.stringify({parou: 1, enviados: []}));
        await expect(campo).toHaveValue(RASCUNHO);
        expect(await botao.evaluate((b, a) => b === a, antes), "é o mesmo botão").toBe(true);
        if (forma.includes("no botão")) await expect(botao, "o foco fica nele").toBeFocused();

        await apertar(page, botao);
        await expect(log).toHaveText(JSON.stringify({parou: 1, enviados: [RASCUNHO]}));
        await expect(campo).toHaveValue("");
      });
    }
  });
}

// O que o Enter NO CAMPO faz durante a geração não mudou com o conserto: este teste passa também com o código de antes. Sem um
// botão de enviar no formulário, o navegador envia pelo único campo de texto (a "implicit submission" do HTML).
test("o Enter no campo, durante a geração, continua enviando sem parar", async ({page}) => {
  const {campo, botao, log} = await abrir(page, "parar-no-clique");
  await campo.press("Enter");
  await expect(log).toHaveText(JSON.stringify({parou: 0, enviados: [RASCUNHO]}));
  await expect(campo).toHaveValue("");
  await expect(botao).toHaveAccessibleName("Stop");
});

// O exemplo do site: enviar começa a "geração", parar desliga no próprio clique. Com o defeito, o campo esvaziava e o botão
// continuava em "Stop" (o rascunho ia embora e a geração recomeçava).
test("no exemplo do site, parar deixa o rascunho no campo", async ({page}) => {
  await page.goto("/apps/catalog/messagecomposer.html", {waitUntil: "networkidle"});
  const campo = page.getByRole("textbox", {name: "Message"}).and(page.getByPlaceholder("Ask something…"));
  const form = page.locator("form.message-composer").filter({has: page.getByPlaceholder("Ask something…")});
  const botao = form.locator(":scope > .btn");
  await form.scrollIntoViewIfNeeded();
  await expect(async () => {
    await campo.fill("first question");
    await expect(botao).toBeEnabled({timeout: 500});
  }).toPass();
  await campo.press("Enter");
  await expect(botao).toHaveAccessibleName("Stop");
  await campo.fill(RASCUNHO);
  await botao.click();
  await expect(botao).toHaveAccessibleName("Send");
  await expect(campo).toHaveValue(RASCUNHO);
});
