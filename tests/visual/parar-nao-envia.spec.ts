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

const centro = async (botao: Locator) => {
  const b = (await botao.boundingBox())!;
  return [b.x + b.width / 2, b.y + b.height / 2] as const;
};

// Toques com o HORÁRIO MARCADO (protocolo do Chromium, em segundos a partir do primeiro): o intervalo que a página vê é exato.
// Com `waitForTimeout` ele variava com a carga da máquina e passava dos 500 ms de vez em quando.
const toquesEm = async (page: Page, botao: Locator, ...quando: number[]) => {
  const [x, y] = await centro(botao);
  const cdp = await page.context().newCDPSession(page);
  const agora = Date.now() / 1000;
  for (const s of quando) {
    await cdp.send("Input.dispatchTouchEvent", {type: "touchStart", touchPoints: [{x, y}], timestamp: agora + s});
    await cdp.send("Input.dispatchTouchEvent", {type: "touchEnd", touchPoints: [], timestamp: agora + s + 0.03});
  }
};

// O GESTO INTEIRO: o segundo clique do clique duplo, o segundo toque do toque duplo e a repetição da tecla segurada são parte
// do mesmo gesto que parou. O `mouse.down`/`up` com `clickCount: 2` é o segundo clique de um clique duplo devagar (o navegador
// ainda o conta como o 2º). O toque a 450 ms já chega ao Chromium como um toque novo, sem a contagem (medido).
const GESTOS: Record<string, (page: Page, botao: Locator) => Promise<void>> = {
  "clique duplo": async (page, botao) => { await page.mouse.dblclick(...await centro(botao)); },
  "clique duplo devagar (300 ms)": async (page, botao) => {
    await page.mouse.click(...await centro(botao));
    await page.waitForTimeout(300);
    await page.mouse.down({clickCount: 2});
    await page.mouse.up({clickCount: 2});
  },
  // por coordenada, e não `botao.tap()`: o `tap` do elemento espera o ícone parar de se transformar, e o intervalo real entre
  // os dois toques passava de 600 ms
  "toque duplo": async (page, botao) => { const c = await centro(botao); await page.touchscreen.tap(...c); await page.touchscreen.tap(...c); },
  "toque duplo devagar (450 ms)": (page, botao) => toquesEm(page, botao, 0, 0.45),
  // o terceiro vem 900 ms depois do primeiro: o gesto se conta de um toque ao seguinte
  "três toques (450 ms entre eles)": (page, botao) => toquesEm(page, botao, 0, 0.45, 0.9),
  // cada `down` de uma tecla já apertada é a repetição dela (`event.repeat`)
  "Enter segurado": async (page, botao) => {
    await botao.focus();
    await page.keyboard.down("Enter"); await page.keyboard.down("Enter"); await page.keyboard.down("Enter");
    await page.waitForTimeout(300);
    await page.keyboard.down("Enter"); await page.keyboard.down("Enter");
    await page.keyboard.up("Enter");
  },
  "Espaço segurado": async (page, botao) => {
    await botao.focus();
    await page.keyboard.down("Space"); await page.keyboard.down("Space");
    await page.waitForTimeout(300);
    await page.keyboard.down("Space");
    await page.keyboard.up("Space");
  },
};

const abrir = async (page: Page, id: string, nome = "Stop") => {
  await page.goto(BANCO, {waitUntil: "networkidle"});
  const caixa = page.locator(`[data-teste="${id}"]`);
  await caixa.scrollIntoViewIfNeeded();
  const campo = caixa.getByRole("textbox", {name: "Message"});
  const botao = caixa.locator(".message-composer > .btn");
  const log = page.locator(`[data-teste="${id}-log"]`);
  await campo.fill(RASCUNHO);
  await expect(botao).toHaveAccessibleName(nome);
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

        // um aperto NOVO, de propósito: depois de um tempo, já não é o gesto que parou
        await page.waitForTimeout(forma.includes("no botão") ? 600 : 900);
        await apertar(page, botao);
        await expect(log).toHaveText(JSON.stringify({parou: 1, enviados: [RASCUNHO]}));
        await expect(campo).toHaveValue("");
      });
    }
    for (const [gesto, fazer] of Object.entries(GESTOS)) {
      test(`o gesto inteiro · ${gesto}: para uma vez e não envia`, async ({page, browserName}) => {
        test.skip(browserName !== "chromium" && gesto.includes("450 ms"), "o horário marcado do toque é do protocolo do Chromium");
        const {campo, botao, log} = await abrir(page, id);
        await fazer(page, botao);
        await expect(botao).toHaveAccessibleName("Send");
        await page.waitForTimeout(300); // o que o gesto ainda fosse fazer já fez
        await expect(log).toHaveText(JSON.stringify({parou: 1, enviados: []}));
        await expect(campo).toHaveValue(RASCUNHO);
        // o Safari não dá o foco ao botão num clique ou toque
        if (browserName !== "webkit" || gesto.includes("segurado")) await expect(botao, "o foco fica nele").toBeFocused();
      });
    }
  });
}

// Sem ter parado antes, o clique duplo no botão de ENVIAR é o de sempre (estes dois passam também com o código de antes): envia
// uma vez; e, se enviar começa a resposta, o segundo clique cai no botão de parar e a para.
for (const [id, depois, paradas] of [["enviar-so", "Send", 0], ["enviar-e-gerar", "Send", 1]] as const) {
  test(`sem parar antes, o clique duplo em enviar não mudou · ${id}`, async ({page}) => {
    const {campo, botao, log} = await abrir(page, id, "Send");
    await page.mouse.dblclick(...await centro(botao));
    await expect(log).toHaveText(JSON.stringify({parou: paradas, enviados: [RASCUNHO]}));
    await expect(campo).toHaveValue("");
    await expect(botao).toHaveAccessibleName(depois);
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
