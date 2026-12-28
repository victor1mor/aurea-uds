// PARAR NUNCA ENVIA O RASCUNHO (o item 11 da verificação da prontidão, 27/12/2026). No `MessageComposer`, o botão de parar é o
// mesmo botão de enviar: quando o app desligava o `generating` no próprio clique, ele virava `type="submit"` antes de o
// navegador terminar o clique, e o formulário ia com o que a pessoa estava escrevendo. E um aperto que mirava o Parar pode cair
// no botão que já é o de enviar (clique duplo, toque duplo, duas batidas na tecla, a resposta que acaba sozinha). A regra: meio
// segundo de guarda no botão depois de um aperto em Parar, e depois que ele deixa de ser Parar; o Enter no campo passa; tecla
// segurada nunca envia. Aqui está o que o navegador mostra: o primeiro aperto, o teclado, o toque e os tempos; a regra do meio
// segundo tem também um teste curto no jsdom (`tests/unit/parar-nao-envia.test.tsx`). Banco:
// `apps/keyboard-probe/agentes.html`, os casos `parar-*` e vizinhos; e o exemplo "Send becomes stop" do site.
import {expect, test, type CDPSession, type Locator, type Page} from "@playwright/test";

const BANCO = "/apps/keyboard-probe/out/agentes.html";
const RASCUNHO = "the next question, half written";

// Aqui o toque existe: o `tap()` precisa dele, e o mouse e o teclado continuam funcionando.
test.use({hasTouch: true});

const centro = async (botao: Locator) => {
  const b = (await botao.boundingBox())!;
  return [b.x + b.width / 2, b.y + b.height / 2] as const;
};

// A HORA MARCADA NO EVENTO (protocolo do Chromium, em segundos): o intervalo que a página vê é exato, sem depender de espera
// nem da carga da máquina. O `click` leva a hora do evento que o causou (mouse, toque e tecla no botão). Só no Chromium.
const soChromium = (browserName: string) => test.skip(browserName !== "chromium", "a hora marcada no evento é do protocolo do Chromium");
const sessao = (page: Page) => page.context().newCDPSession(page);
const agora = async (page: Page) => (await page.evaluate(() => performance.timeOrigin + performance.now())) / 1000;
const apertarMouse = (cdp: CDPSession, x: number, y: number, t: number, clickCount = 1) =>
  cdp.send("Input.dispatchMouseEvent", {type: "mousePressed", button: "left", x, y, clickCount, timestamp: t});
const soltarMouse = (cdp: CDPSession, x: number, y: number, t: number, clickCount = 1) =>
  cdp.send("Input.dispatchMouseEvent", {type: "mouseReleased", button: "left", x, y, clickCount, timestamp: t});
const clicarEm = async (cdp: CDPSession, x: number, y: number, t: number, clickCount = 1) => {
  await apertarMouse(cdp, x, y, t, clickCount);
  await soltarMouse(cdp, x, y, t + 0.02, clickCount);
};
const tocarEm = async (cdp: CDPSession, x: number, y: number, t: number) => {
  await cdp.send("Input.dispatchTouchEvent", {type: "touchStart", touchPoints: [{x, y}], timestamp: t});
  await cdp.send("Input.dispatchTouchEvent", {type: "touchEnd", touchPoints: [], timestamp: t + 0.02});
};
const teclarEm = async (cdp: CDPSession, tecla: "Enter" | "Space", t: number) => {
  const k = tecla === "Enter" ? {key: "Enter", code: "Enter", windowsVirtualKeyCode: 13} : {key: " ", code: "Space", windowsVirtualKeyCode: 32};
  await cdp.send("Input.dispatchKeyEvent", {type: "keyDown", ...k, text: tecla === "Enter" ? "\r" : " ", timestamp: t});
  await cdp.send("Input.dispatchKeyEvent", {type: "keyUp", ...k, timestamp: t + 0.02});
};

const abrir = async (page: Page, id: string, nome = "Stop", rascunho = RASCUNHO) => {
  await page.goto(BANCO, {waitUntil: "networkidle"});
  const caixa = page.locator(`[data-teste="${id}"]`);
  await caixa.scrollIntoViewIfNeeded();
  const campo = caixa.getByRole("textbox", {name: "Message"});
  const botao = caixa.locator(".message-composer > .btn");
  const log = page.locator(`[data-teste="${id}-log"]`);
  await campo.fill(rascunho);
  await expect(botao).toHaveAccessibleName(nome);
  // a hora em que o botão deixa de ser "Stop", anotada pela própria página
  await botao.evaluate((b) => new MutationObserver(() => {
    if (b.getAttribute("aria-label") === "Send") (window as unknown as {virou: number}).virou = performance.timeOrigin + performance.now();
  }).observe(b, {attributes: true, attributeFilter: ["aria-label"]}));
  const virou = async () => {
    await page.waitForFunction(() => (window as unknown as {virou?: number}).virou);
    return (await page.evaluate(() => (window as unknown as {virou: number}).virou)) / 1000;
  };
  /** O app muda sem um aperto no botão: a resposta acaba, outra começa, uma edição começa. */
  const porFora = (o: "fim" | "gerar" | "editar") => page.evaluate(([n, d]) => window.dispatchEvent(new CustomEvent(n, {detail: d})), [`parar:${id}`, o] as const);
  const esperado = (parou: number, enviados: string[]) => expect(log).toHaveText(JSON.stringify({parou, enviados}));
  return {caixa, campo, botao, log, virou, porFora, esperado};
};

// ── UM APERTO: nas quatro formas, com os dois apps. ────────────────────────────────────────────────────────────────────────
const FORMAS: Record<string, (page: Page, botao: Locator) => Promise<void>> = {
  "o mouse": async (page, botao) => { await page.mouse.click(...await centro(botao)); },
  "o Enter no botão": async (page, botao) => { await botao.focus(); await page.keyboard.press("Enter"); },
  "o Espaço no botão": async (page, botao) => { await botao.focus(); await page.keyboard.press("Space"); },
  "o toque": async (_page, botao) => { await botao.tap(); },
};

// O `onStop` do app pode falhar: o corte do envio vem antes dele, e o rascunho fica mesmo assim.
test("o onStop do app lança um erro: o rascunho fica", async ({page}) => {
  const erros: string[] = [];
  page.on("pageerror", (e) => erros.push(e.message));
  const {campo, botao, esperado} = await abrir(page, "parar-com-erro");
  await botao.click();
  await expect(botao).toHaveAccessibleName("Send");
  await page.waitForTimeout(300);
  expect(erros, "o erro do app aconteceu de verdade").toContain("onStop do app falhou");
  await esperado(1, []);
  await expect(campo).toHaveValue(RASCUNHO);
});

// ── O GESTO INTEIRO: o que ainda é o aperto que mirava o Parar. ────────────────────────────────────────────────────────────
type Gesto = {cdp?: true; fazer: (page: Page, botao: Locator) => Promise<void>};
const comHora = (fazer: (cdp: CDPSession, x: number, y: number, t: number, botao: Locator) => Promise<void>): Gesto => ({
  cdp: true,
  fazer: async (page, botao) => { const [x, y] = await centro(botao); await fazer(await sessao(page), x, y, await agora(page), botao); },
});
const GESTOS: Record<string, Gesto> = {
  "clique duplo": {fazer: async (page, botao) => { await page.mouse.dblclick(...await centro(botao)); }},
  "clique duplo devagar (300 ms)": comHora(async (cdp, x, y, t) => { await clicarEm(cdp, x, y, t); await clicarEm(cdp, x, y, t + 0.3, 2); }),
  // a mão que treme: o segundo clique anda uns pixels, e o navegador conta dois cliques soltos (1 e 1)
  "clique duplo com a mão que anda": comHora(async (cdp, x, y, t) => { await clicarEm(cdp, x - 3, y, t); await clicarEm(cdp, x + 3, y, t + 0.15); }),
  "toque duplo": comHora(async (cdp, x, y, t) => { await tocarEm(cdp, x, y, t); await tocarEm(cdp, x, y, t + 0.15); }),
  "toque duplo devagar (450 ms)": comHora(async (cdp, x, y, t) => { await tocarEm(cdp, x, y, t); await tocarEm(cdp, x, y, t + 0.45); }),
  "duas batidas no Enter": comHora(async (cdp, _x, _y, t, botao) => { await botao.focus(); await teclarEm(cdp, "Enter", t); await teclarEm(cdp, "Enter", t + 0.15); }),
  "duas batidas no Espaço": comHora(async (cdp, _x, _y, t, botao) => { await botao.focus(); await teclarEm(cdp, "Space", t); await teclarEm(cdp, "Space", t + 0.15); }),
  // cada `down` de uma tecla já apertada é a repetição dela (`event.repeat`)
  "Enter segurado": {fazer: async (page, botao) => {
    await botao.focus();
    await page.keyboard.down("Enter"); await page.keyboard.down("Enter"); await page.keyboard.down("Enter");
    await page.waitForTimeout(600);
    await page.keyboard.down("Enter"); await page.keyboard.down("Enter");
    await page.keyboard.up("Enter");
  }},
  "Espaço segurado": {fazer: async (page, botao) => {
    await botao.focus();
    await page.keyboard.down("Space"); await page.keyboard.down("Space");
    await page.waitForTimeout(600);
    await page.keyboard.down("Space");
    await page.keyboard.up("Space");
  }},
};

for (const [id, app] of [["parar-no-clique", "o app desliga no próprio clique"], ["parar-depois", "o app desliga 150 ms depois"]] as const) {
  test.describe(`parar não envia · ${app}`, () => {
    for (const [forma, apertar] of Object.entries(FORMAS)) {
      test(`com ${forma}: o rascunho fica, e o aperto seguinte envia uma vez`, async ({page}) => {
        const {campo, botao, esperado} = await abrir(page, id);
        const antes = await botao.elementHandle();

        await apertar(page, botao);
        await expect(botao).toHaveAccessibleName("Send");
        await esperado(1, []);
        await expect(campo).toHaveValue(RASCUNHO);
        expect(await botao.evaluate((b, a) => b === a, antes), "é o mesmo botão").toBe(true);
        if (forma.includes("no botão")) await expect(botao, "o foco fica nele").toBeFocused();

        // um aperto NOVO, de propósito: passado o meio segundo, tudo funciona como sempre
        await page.waitForTimeout(600);
        await apertar(page, botao);
        await esperado(1, [RASCUNHO]);
        await expect(campo).toHaveValue("");
      });
    }
    for (const [gesto, {cdp, fazer}] of Object.entries(GESTOS)) {
      test(`o gesto inteiro · ${gesto}: para uma vez e não envia`, async ({page, browserName}) => {
        if (cdp) soChromium(browserName);
        const {campo, botao, esperado} = await abrir(page, id);
        await fazer(page, botao);
        await expect(botao).toHaveAccessibleName("Send");
        await page.waitForTimeout(300); // o que o gesto ainda fosse fazer já fez
        await esperado(1, []);
        await expect(campo).toHaveValue(RASCUNHO);
        // o Safari não dá o foco ao botão num clique ou toque
        if (browserName !== "webkit" || gesto.includes("segurado")) await expect(botao, "o foco fica nele").toBeFocused();
      });
    }
  });
}

// ── A GUARDA TEM FIM, e não se renova. ─────────────────────────────────────────────────────────────────────────────────────
test("depois de parar, cliques seguidos: os de dentro do meio segundo não contam, os de depois enviam", async ({page, browserName}) => {
  soChromium(browserName);
  const {campo, botao, virou, esperado} = await abrir(page, "parar-no-clique");
  const [x, y] = await centro(botao);
  const cdp = await sessao(page);
  await clicarEm(cdp, x, y, await agora(page));
  const t = await virou();
  // o navegador vai somando a contagem de cliques (2, 3, 4…): são cliques seguidos, no mesmo lugar
  await clicarEm(cdp, x, y, t + 0.25, 2);
  await clicarEm(cdp, x, y, t + 0.4, 3);
  await esperado(1, []);
  await clicarEm(cdp, x, y, t + 0.6, 4); // 200 ms depois do ignorado: o prazo não se renovou
  await esperado(1, [RASCUNHO]);
  await campo.fill("another one");
  await clicarEm(cdp, x, y, t + 0.75, 5);
  await esperado(1, [RASCUNHO, "another one"]);
});

test("outra resposta começa por fora do botão: o mesmo gesto em Parar para de novo", async ({page, browserName}) => {
  soChromium(browserName);
  const {botao, virou, porFora, esperado} = await abrir(page, "parar-no-clique");
  const [x, y] = await centro(botao);
  const cdp = await sessao(page);
  await clicarEm(cdp, x, y, await agora(page));
  const t = await virou();
  await porFora("gerar");
  await expect(botao).toHaveAccessibleName("Stop");
  await clicarEm(cdp, x, y, t + 0.6, 2);
  await esperado(2, []);
});

// ── A RESPOSTA QUE ACABA SOZINHA, no meio do aperto ou um instante antes dele. ─────────────────────────────────────────────
test("o aperto começa em Parar e termina depois que a resposta acabou: não envia", async ({page, browserName}) => {
  soChromium(browserName);
  const {campo, botao, virou, porFora, esperado} = await abrir(page, "parar-no-clique");
  const [x, y] = await centro(botao);
  const cdp = await sessao(page);
  await apertarMouse(cdp, x, y, await agora(page));
  await porFora("fim");
  await soltarMouse(cdp, x, y, await virou() + 0.1);
  await expect(botao).toHaveAccessibleName("Send");
  await page.waitForTimeout(300);
  await esperado(0, []);
  await expect(campo).toHaveValue(RASCUNHO);
});

test("o botão virou Enviar um instante antes do aperto: não envia", async ({page, browserName}) => {
  soChromium(browserName);
  const {campo, botao, virou, porFora, esperado} = await abrir(page, "parar-no-clique");
  const [x, y] = await centro(botao);
  const cdp = await sessao(page);
  await porFora("fim");
  await clicarEm(cdp, x, y, await virou() + 0.1);
  await page.waitForTimeout(300);
  await esperado(0, []);
  await expect(campo).toHaveValue(RASCUNHO);
});

// O Enter NO CAMPO nunca é barrado: quem escreve e aperta Enter logo depois está enviando de propósito.
for (const comoAcaba of ["a resposta acaba sozinha", "a pessoa aperta Parar"] as const) {
  test(`Enter no campo 100 ms depois: envia · ${comoAcaba}`, async ({page, browserName}) => {
    soChromium(browserName);
    const {campo, botao, virou, porFora, esperado} = await abrir(page, "parar-no-clique");
    const cdp = await sessao(page);
    if (comoAcaba === "a pessoa aperta Parar") await clicarEm(cdp, ...await centro(botao), await agora(page));
    else await porFora("fim");
    const t = await virou();
    await campo.focus();
    await teclarEm(cdp, "Enter", t + 0.1);
    await esperado(comoAcaba === "a pessoa aperta Parar" ? 1 : 0, [RASCUNHO]);
  });
}

// ── A TECLA SEGURADA NUNCA ENVIA, esteja o foco onde estiver. ──────────────────────────────────────────────────────────────
const segurarEnter = async (page: Page, noMeio?: () => Promise<void>) => {
  await page.keyboard.down("Enter");
  await noMeio?.();
  await page.keyboard.down("Enter"); await page.keyboard.down("Enter");
  await page.keyboard.up("Enter");
  await page.waitForTimeout(300);
};

test("Enter segurado em Parar, e o foco vai para o campo (uma edição começa): não envia", async ({page}) => {
  const {campo, botao, porFora, esperado} = await abrir(page, "parar-no-clique");
  await botao.focus();
  await segurarEnter(page, async () => { await porFora("editar"); await expect(campo).toBeFocused(); });
  await esperado(1, []);
  await expect(campo).toHaveValue("an older message");
});

test("Enter segurado no X de um anexo: tira o anexo e não envia", async ({page}) => {
  const {caixa, campo, esperado} = await abrir(page, "com-anexo", "Send");
  await caixa.locator('input[type="file"]').setInputFiles({name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("x")});
  await caixa.getByRole("button", {name: "Remove notes.txt"}).focus();
  await segurarEnter(page);
  await expect(caixa.locator(".file-item")).toHaveCount(0);
  await esperado(0, []);
  await expect(campo).toHaveValue(RASCUNHO);
});

test("Enter segurado em Enviar, sem parar antes: envia uma vez e não para a resposta", async ({page}) => {
  const {botao, esperado} = await abrir(page, "enviar-e-gerar", "Send");
  await botao.focus();
  await segurarEnter(page, async () => { await expect(botao).toHaveAccessibleName("Stop"); });
  await esperado(0, [RASCUNHO]);
});

// ── COM O CAMPO VAZIO, parar pelo teclado leva o foco ao campo: o botão fica desativado e perderia o foco. ─────────────────
for (const [id, app] of [["parar-no-clique", "no próprio clique"], ["parar-depois", "150 ms depois"]] as const) {
  for (const tecla of ["Enter", "Space"] as const) {
    test(`campo vazio, parar com ${tecla}, o app desliga ${app}: o foco vai para o campo`, async ({page}) => {
      const {campo, botao, esperado} = await abrir(page, id, "Stop", "");
      await botao.focus();
      await page.keyboard.press(tecla);
      await expect(botao).toHaveAccessibleName("Send");
      await expect(botao).toBeDisabled();
      await esperado(1, []);
      await expect(campo).toBeFocused();
    });
  }
}

// ── SEM TER PARADO ANTES, o clique duplo no botão de ENVIAR é o de sempre (passam também com o código original): envia uma
// vez; e, se enviar começa a resposta, o segundo clique cai no botão de parar e a para. ─────────────────────────────────────
for (const [id, paradas] of [["enviar-so", 0], ["enviar-e-gerar", 1]] as const) {
  test(`sem parar antes, o clique duplo em enviar não mudou · ${id}`, async ({page}) => {
    const {campo, botao, esperado} = await abrir(page, id, "Send");
    await page.mouse.dblclick(...await centro(botao));
    await esperado(paradas, [RASCUNHO]);
    await expect(campo).toHaveValue("");
    await expect(botao).toHaveAccessibleName("Send");
  });
}

// O que o Enter NO CAMPO faz durante a geração não mudou com o conserto: este teste passa também com o código original. Sem um
// botão de enviar no formulário, o navegador envia pelo único campo de texto (a "implicit submission" do HTML).
test("o Enter no campo, durante a geração, continua enviando sem parar", async ({page}) => {
  const {campo, botao, esperado} = await abrir(page, "parar-no-clique");
  await campo.press("Enter");
  await esperado(0, [RASCUNHO]);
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
