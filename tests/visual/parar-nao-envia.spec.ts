// PARAR NUNCA ENVIA O RASCUNHO (o item 11 da verificação da prontidão, 27/12/2026). No `MessageComposer`, o botão de parar é o
// mesmo botão de enviar, e um aperto que mirava o Parar pode terminar no Enviar: o app desliga o `generating` no próprio clique,
// vem o clique duplo, a segunda batida na tecla, ou a resposta acaba sozinha. A regra: um aperto vale pelo que o botão MOSTRAVA
// quando ele começou; o Enviar que acabou de tomar o lugar do Parar não envia por meio segundo; Parar para sempre, menos a
// segunda batida; o Enter no campo passa; tecla segurada nunca envia; o botão que se apaga com o foco do teclado manda o foco
// para o campo. A regra do meio segundo tem também um teste curto no jsdom (`tests/unit/parar-nao-envia.test.tsx`).
// As horas são do relógio da página (`page.clock`), que comanda o `event.timeStamp`, o `performance.now`, os timers e o
// `requestAnimationFrame`: o intervalo é exato, sem depender da carga da máquina. Banco: `apps/keyboard-probe/agentes.html`,
// os casos `parar-*` e vizinhos; e o exemplo "Send becomes stop" do site.
import {expect, test, type Locator, type Page} from "@playwright/test";

const BANCO = "/apps/keyboard-probe/out/agentes.html";
const RASCUNHO = "the next question, half written";

// Aqui o toque existe: o `tap()` precisa dele, e o mouse e o teclado continuam funcionando.
test.use({hasTouch: true});

const centro = async (botao: Locator) => {
  const b = (await botao.boundingBox())!;
  return [b.x + b.width / 2, b.y + b.height / 2] as const;
};
/** O tempo da página anda `ms`, com os timers e os quadros desse intervalo. */
const passa = (page: Page, ms: number) => page.clock.runFor(ms);
const clicar = async (page: Page, botao: Locator, dx = 0) => { const [x, y] = await centro(botao); await page.mouse.click(x + dx, y); };
const tocar = async (page: Page, botao: Locator) => { await page.touchscreen.tap(...await centro(botao)); };
const porCima = async (page: Page, botao: Locator) => { await page.mouse.move(...await centro(botao)); };

type Abrir = {nome?: string; rascunho?: string; relogio?: boolean};
const abrir = async (page: Page, id: string, {nome = "Stop", rascunho = RASCUNHO, relogio = true}: Abrir = {}) => {
  if (relogio) await page.clock.install();
  await page.goto(BANCO, {waitUntil: "networkidle"});
  const caixa = page.locator(`[data-teste="${id}"]`);
  await caixa.scrollIntoViewIfNeeded();
  const campo = caixa.getByRole("textbox", {name: "Message"});
  const botao = caixa.locator(".message-composer > .btn");
  const log = page.locator(`[data-teste="${id}-log"]`);
  if (rascunho) await campo.fill(rascunho);
  await expect(botao).toHaveAccessibleName(nome);
  // daqui em diante o tempo só anda quando o teste manda
  if (relogio) await page.clock.pauseAt(await page.evaluate(() => Date.now()) + 1000);
  /** O app muda sem um aperto no botão: a resposta acaba, outra começa, uma edição começa. O botão já fica trocado. */
  const porFora = async (o: "fim" | "gerar" | "editar") => {
    await page.evaluate(([n, d]) => window.dispatchEvent(new CustomEvent(n, {detail: d})), [`parar:${id}`, o] as const);
    if (o !== "editar") await expect(botao).toHaveAccessibleName(o === "fim" ? "Send" : "Stop");
  };
  const esperado = (parou: number, enviados: string[]) => expect(log).toHaveText(JSON.stringify({parou, enviados}));
  return {caixa, campo, botao, log, porFora, esperado};
};

// ── UM APERTO: nas quatro formas, com os dois apps. ────────────────────────────────────────────────────────────────────────
const FORMAS: Record<string, (page: Page, botao: Locator) => Promise<void>> = {
  "o mouse": clicar,
  "o Enter no botão": async (page, botao) => { await botao.focus(); await page.keyboard.press("Enter"); },
  "o Espaço no botão": async (page, botao) => { await botao.focus(); await page.keyboard.press("Space"); },
  "o toque": tocar,
};

// ── O GESTO INTEIRO: o que ainda é o aperto que mirava o Parar. ────────────────────────────────────────────────────────────
const duas = (ms: number, apertar: (page: Page, botao: Locator) => Promise<void>) => async (page: Page, botao: Locator) => {
  await apertar(page, botao); await passa(page, ms); await apertar(page, botao);
};
const GESTOS: Record<string, (page: Page, botao: Locator) => Promise<void>> = {
  "clique duplo": duas(100, clicar),
  "clique duplo devagar (300 ms)": duas(300, clicar),
  // os dois apertos a menos de meio segundo um do outro, mas as duas solturas a mais (aperta 0–60, aperta 400–600)
  "clique duplo devagar, o segundo demorado": async (page, botao) => {
    await porCima(page, botao);
    await page.mouse.down(); await passa(page, 60); await page.mouse.up(); await passa(page, 340);
    await page.mouse.down(); await passa(page, 200); await page.mouse.up();
  },
  // a mão que treme: o segundo clique anda uns pixels
  "clique duplo com a mão que anda": async (page, botao) => { await clicar(page, botao, -3); await passa(page, 150); await clicar(page, botao, 3); },
  "toque duplo": duas(150, tocar),
  "toque duplo devagar (450 ms)": duas(450, tocar),
  "duas batidas no Enter": async (page, botao) => { await botao.focus(); await duas(150, async () => { await page.keyboard.press("Enter"); })(page, botao); },
  "duas batidas no Espaço": async (page, botao) => { await botao.focus(); await duas(150, async () => { await page.keyboard.press("Space"); })(page, botao); },
  // cada `down` de uma tecla já apertada é a repetição dela (`event.repeat`)
  "Enter segurado": async (page, botao) => {
    await botao.focus();
    await page.keyboard.down("Enter"); await page.keyboard.down("Enter"); await page.keyboard.down("Enter");
    await passa(page, 600);
    await page.keyboard.down("Enter"); await page.keyboard.down("Enter");
    await page.keyboard.up("Enter");
  },
  "Espaço segurado": async (page, botao) => {
    await botao.focus();
    await page.keyboard.down("Space"); await page.keyboard.down("Space");
    await passa(page, 600);
    await page.keyboard.down("Space");
    await page.keyboard.up("Space");
  },
};

for (const [id, app] of [["parar-no-clique", "o app desliga no próprio clique"], ["parar-depois", "o app desliga 150 ms depois"]] as const) {
  test.describe(`parar não envia · ${app}`, () => {
    for (const [forma, apertar] of Object.entries(FORMAS)) {
      test(`com ${forma}: o rascunho fica, e o aperto seguinte envia uma vez`, async ({page}) => {
        const {campo, botao, esperado} = await abrir(page, id);
        const antes = await botao.elementHandle();

        await apertar(page, botao);
        await passa(page, 200);
        await expect(botao).toHaveAccessibleName("Send");
        await esperado(1, []);
        await expect(campo).toHaveValue(RASCUNHO);
        expect(await botao.evaluate((b, a) => b === a, antes), "é o mesmo botão").toBe(true);
        if (forma.includes("no botão")) await expect(botao, "o foco fica nele").toBeFocused();

        // um aperto NOVO, de propósito: passado o meio segundo, tudo funciona como sempre
        await passa(page, 600);
        await apertar(page, botao);
        await esperado(1, [RASCUNHO]);
        await expect(campo).toHaveValue("");
      });
    }
    for (const [gesto, fazer] of Object.entries(GESTOS)) {
      test(`o gesto inteiro · ${gesto}: para uma vez e não envia`, async ({page, browserName}) => {
        const {campo, botao, esperado} = await abrir(page, id);
        await fazer(page, botao);
        await passa(page, 500); // o que o gesto ainda fosse fazer já fez
        await expect(botao).toHaveAccessibleName("Send");
        await esperado(1, []);
        await expect(campo).toHaveValue(RASCUNHO);
        // o Safari não dá o foco ao botão num clique ou toque
        if (browserName !== "webkit" || gesto.includes("segurado")) await expect(botao, "o foco fica nele").toBeFocused();
      });
    }
  });
}

// ── A GUARDA TEM FIM, e não se renova. ─────────────────────────────────────────────────────────────────────────────────────
test("depois de parar, cliques seguidos: os de dentro do meio segundo não contam, os de depois enviam", async ({page}) => {
  const {campo, botao, esperado} = await abrir(page, "parar-no-clique");
  await clicar(page, botao);
  await passa(page, 250); await clicar(page, botao);
  await passa(page, 150); await clicar(page, botao);
  await esperado(1, []);
  await passa(page, 200); await clicar(page, botao); // 200 ms depois do ignorado: o prazo não se renovou
  await esperado(1, [RASCUNHO]);
  await campo.fill("another one");
  await passa(page, 150); await clicar(page, botao);
  await esperado(1, [RASCUNHO, "another one"]);
});

// ── PARAR PARA SEMPRE, menos a segunda batida. ─────────────────────────────────────────────────────────────────────────────
test("outra resposta começa por fora do botão: o mesmo gesto em Parar para de novo", async ({page}) => {
  const {botao, porFora, esperado} = await abrir(page, "parar-no-clique");
  await clicar(page, botao);
  await passa(page, 600);
  await porFora("gerar");
  await passa(page, 50); await clicar(page, botao);
  await esperado(2, []);
});

test("a resposta seguinte começa em menos de meio segundo: Parar para", async ({page}) => {
  const {botao, porFora, esperado} = await abrir(page, "parar-no-clique");
  await porFora("fim"); await passa(page, 50);
  await porFora("gerar"); await passa(page, 100);
  await clicar(page, botao);
  await esperado(1, []);
});

// ── O BOTÃO MUDA debaixo do dedo, ou um instante antes dele. ───────────────────────────────────────────────────────────────
test("o aperto começa em Parar e termina depois que a resposta acabou: não envia", async ({page}) => {
  const {campo, botao, porFora, esperado} = await abrir(page, "parar-no-clique");
  await porCima(page, botao);
  await page.mouse.down();
  await porFora("fim"); await passa(page, 100);
  await page.mouse.up();
  await passa(page, 100);
  await esperado(0, []);
  await expect(campo).toHaveValue(RASCUNHO);
});

test("aperto longo com o mouse: solta um segundo depois do fim da resposta, e não envia", async ({page}) => {
  const {campo, botao, porFora, esperado} = await abrir(page, "parar-no-clique");
  await porCima(page, botao);
  await page.mouse.down(); await passa(page, 100);
  await porFora("fim"); await passa(page, 900);
  await page.mouse.up(); await passa(page, 100);
  await esperado(0, []);
  await expect(campo).toHaveValue(RASCUNHO);
});

test("aperto longo com o Espaço: solta um segundo depois do fim da resposta, e não envia", async ({page}) => {
  const {campo, botao, porFora, esperado} = await abrir(page, "parar-no-clique");
  await botao.focus();
  await page.keyboard.down("Space"); await passa(page, 100);
  await porFora("fim"); await passa(page, 900);
  await page.keyboard.up("Space"); await passa(page, 100);
  await esperado(0, []);
  await expect(campo).toHaveValue(RASCUNHO);
});

test("o botão virou Enviar um instante antes do aperto: não envia; passado o meio segundo, envia", async ({page}) => {
  const {campo, botao, porFora, esperado} = await abrir(page, "parar-no-clique");
  await porFora("fim"); await passa(page, 100);
  await clicar(page, botao);
  await esperado(0, []);
  await expect(campo).toHaveValue(RASCUNHO);
  await passa(page, 600);
  await clicar(page, botao);
  await esperado(0, [RASCUNHO]);
});

// Tempo de verdade: o desenho da resposta final prende a tela, e o clique chega enquanto ela ainda mostra "Parar".
test("a tela presa, ainda mostrando Parar: o clique não envia", async ({page}) => {
  const {campo, botao, esperado} = await abrir(page, "tela-presa", {relogio: false});
  const [x, y] = await centro(botao);
  await botao.evaluate((b) => b.addEventListener("click", () => { (window as unknown as {cliques: number}).cliques = 1; }));
  await page.evaluate(() => { window.setTimeout(() => window.dispatchEvent(new CustomEvent("parar:tela-presa", {detail: "fim"})), 100); });
  await new Promise((r) => setTimeout(r, 900));
  await page.mouse.click(x, y);
  await page.waitForFunction(() => (window as unknown as {cliques?: number}).cliques);
  await page.waitForTimeout(300);
  await esperado(0, []);
  await expect(campo).toHaveValue(RASCUNHO);
});

// ── O ENTER NO CAMPO nunca é barrado: quem escreve e aperta Enter logo depois está enviando de propósito. ──────────────────
for (const comoAcaba of ["a resposta acaba sozinha", "a pessoa aperta Parar"] as const) {
  test(`Enter no campo 100 ms depois: envia · ${comoAcaba}`, async ({page}) => {
    const {campo, botao, porFora, esperado} = await abrir(page, "parar-no-clique");
    if (comoAcaba === "a pessoa aperta Parar") { await clicar(page, botao); await expect(botao).toHaveAccessibleName("Send"); }
    else await porFora("fim");
    await passa(page, 100);
    await campo.focus();
    await page.keyboard.press("Enter");
    await esperado(comoAcaba === "a pessoa aperta Parar" ? 1 : 0, [RASCUNHO]);
  });
}

// Um aperto que não virou clique não deixa rastro que barre o Enter do campo.
test("aperto em Parar arrastado para fora, e depois Enter no campo: envia", async ({page}) => {
  const {campo, botao, porFora, esperado} = await abrir(page, "parar-no-clique");
  await porCima(page, botao);
  await page.mouse.down(); await page.mouse.move(2, 2); await page.mouse.up();
  await passa(page, 50);
  await porFora("fim"); await passa(page, 100);
  await campo.focus();
  await page.keyboard.press("Enter");
  await esperado(0, [RASCUNHO]);
});

test("Espaço apertado em Parar e solto fora dele (Tab no meio), e depois Enter no campo: envia", async ({page}) => {
  const {campo, botao, porFora, esperado} = await abrir(page, "parar-no-clique");
  await botao.focus();
  await page.keyboard.down("Space"); await page.keyboard.press("Tab"); await page.keyboard.up("Space");
  await porFora("fim"); await passa(page, 1000);
  await campo.focus();
  await page.keyboard.press("Enter");
  await esperado(0, [RASCUNHO]);
});

// ── A SEGUNDA BATIDA de quem parou pelo teclado não envia, mesmo que o foco tenha ido para o campo. ────────────────────────
test("parar abre a última pergunta para editar: a segunda batida no Enter não envia; a de depois, sim", async ({page}) => {
  const {campo, botao, esperado} = await abrir(page, "parar-edita");
  await botao.focus();
  await page.keyboard.press("Enter");
  await expect(campo).toBeFocused();
  await expect(campo).toHaveValue("an older message");
  await passa(page, 150);
  await page.keyboard.press("Enter");
  await passa(page, 100);
  await esperado(1, []);
  await expect(campo).toHaveValue("an older message");
  await passa(page, 600);
  await page.keyboard.press("Enter");
  await esperado(1, ["an older message"]);
});

test("parar, escrever e apertar Enter logo depois: envia", async ({page}) => {
  const {campo, botao, esperado} = await abrir(page, "parar-edita");
  await botao.focus();
  await page.keyboard.press("Enter");
  await expect(campo).toHaveValue("an older message");
  await campo.press("End");
  await page.keyboard.type("!");
  await page.keyboard.press("Enter");
  await esperado(1, ["an older message!"]);
});

test("dentro de um shadow root: a segunda batida no Enter não envia", async ({page}) => {
  const {campo, botao, esperado} = await abrir(page, "parar-na-sombra");
  await botao.focus();
  await page.keyboard.press("Enter");
  await expect(botao).toHaveAccessibleName("Send");
  await passa(page, 150);
  await page.keyboard.press("Enter");
  await passa(page, 100);
  await esperado(1, []);
  await expect(campo).toHaveValue(RASCUNHO);
});

// A moldura nasce depois da página: o relógio dela começa mais tarde. Tempo de verdade.
test("numa moldura (iframe) mais nova que a página: o botão responde ao mouse passado o meio segundo", async ({page}) => {
  await page.goto(BANCO, {waitUntil: "networkidle"});
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.dispatchEvent(new CustomEvent("parar:parar-no-quadro", {detail: "nascer"})));
  const moldura = page.frameLocator('[data-teste="parar-no-quadro"] iframe');
  const campo = moldura.getByRole("textbox", {name: "Message"});
  const botao = moldura.locator(".message-composer > .btn");
  const log = page.locator('[data-teste="parar-no-quadro-log"]');
  await campo.fill(RASCUNHO);
  await expect(botao).toHaveAccessibleName("Stop");
  await botao.click();
  await expect(botao).toHaveAccessibleName("Send");
  await expect(log).toHaveText(JSON.stringify({parou: 1, enviados: []}));
  await page.waitForTimeout(800);
  await botao.click();
  await expect(log).toHaveText(JSON.stringify({parou: 1, enviados: [RASCUNHO]}));
});

// ── A TECLA SEGURADA NUNCA ENVIA, esteja o foco onde estiver. ──────────────────────────────────────────────────────────────
const segurarEnter = async (page: Page, noMeio?: () => Promise<void>) => {
  await page.keyboard.down("Enter");
  await noMeio?.();
  await page.keyboard.down("Enter"); await page.keyboard.down("Enter");
  await page.keyboard.up("Enter");
  await passa(page, 300);
};

test("Enter segurado em Parar, e o foco vai para o campo (uma edição começa): não envia", async ({page}) => {
  const {campo, botao, porFora, esperado} = await abrir(page, "parar-no-clique");
  await botao.focus();
  await segurarEnter(page, async () => { await porFora("editar"); await expect(campo).toBeFocused(); });
  await esperado(1, []);
  await expect(campo).toHaveValue("an older message");
});

test("Enter segurado no X de um anexo: tira o anexo e não envia", async ({page}) => {
  const {caixa, campo, esperado} = await abrir(page, "com-anexo", {nome: "Send"});
  await caixa.locator('input[type="file"]').setInputFiles({name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("x")});
  await caixa.getByRole("button", {name: "Remove notes.txt"}).focus();
  await segurarEnter(page);
  await expect(caixa.locator(".file-item")).toHaveCount(0);
  await esperado(0, []);
  await expect(campo).toHaveValue(RASCUNHO);
});

test("Enter segurado em Enviar, sem parar antes: envia uma vez e não para a resposta", async ({page}) => {
  const {botao, esperado} = await abrir(page, "enviar-e-gerar", {nome: "Send"});
  await botao.focus();
  await segurarEnter(page, async () => { await expect(botao).toHaveAccessibleName("Stop"); });
  await esperado(0, [RASCUNHO]);
});

// ── O BOTÃO QUE SE APAGA com o foco do teclado manda o foco para o campo, em vez de perdê-lo. ──────────────────────────────
for (const [id, app] of [["parar-no-clique", "no próprio clique"], ["parar-depois", "150 ms depois"]] as const) {
  for (const tecla of ["Enter", "Space"] as const) {
    test(`campo vazio, parar com ${tecla}, o app desliga ${app}: o foco vai para o campo`, async ({page}) => {
      const {campo, botao, esperado} = await abrir(page, id, {rascunho: ""});
      await botao.focus();
      await page.keyboard.press(tecla);
      await passa(page, 200);
      await expect(botao).toHaveAccessibleName("Send");
      await expect(botao).toBeDisabled();
      await esperado(1, []);
      await expect(campo).toBeFocused();
    });
  }
}

test("o app desativa a peça enquanto gera: parar pelo teclado leva o foco ao campo quando ele volta", async ({page}) => {
  const {campo, botao, esperado} = await abrir(page, "parar-travado", {rascunho: ""});
  await expect(campo).toBeDisabled();
  await botao.focus();
  await page.keyboard.press("Enter");
  await expect(botao).toHaveAccessibleName("Send");
  await esperado(1, []);
  await expect(campo).toBeFocused();
});

test("a resposta acaba sozinha com o foco em Parar e o campo vazio: o foco vai para o campo", async ({page}) => {
  const {campo, botao, porFora, esperado} = await abrir(page, "parar-no-clique", {rascunho: ""});
  await botao.focus();
  await porFora("fim");
  await expect(campo).toBeFocused();
  await esperado(0, []);
});

for (const tecla of ["Enter", "Space"] as const) {
  test(`enviar pelo botão com ${tecla}: o botão se apaga e o foco vai para o campo`, async ({page}) => {
    const {campo, botao, esperado} = await abrir(page, "enviar-so", {nome: "Send"});
    await botao.focus();
    await page.keyboard.press(tecla);
    await esperado(0, [RASCUNHO]);
    await expect(botao).toBeDisabled();
    await expect(campo).toBeFocused();
  });
}

// Com o dedo ou o mouse, o foco NÃO vai ao campo: no celular, abriria o teclado.
for (const [forma, apertar] of [["o mouse", clicar], ["o toque", tocar]] as const) {
  test(`campo vazio, parar com ${forma}: o foco não vai para o campo`, async ({page}) => {
    const {campo, botao, esperado} = await abrir(page, "parar-no-clique", {rascunho: ""});
    await apertar(page, botao);
    await passa(page, 100);
    await expect(botao).toBeDisabled();
    await esperado(1, []);
    await expect(campo).not.toBeFocused();
  });
}

test("parar pergunta antes: cancelar devolve o foco ao botão de parar", async ({page}) => {
  const {botao, esperado} = await abrir(page, "parar-pergunta", {rascunho: "", relogio: false});
  await botao.focus();
  await page.keyboard.press("Enter");
  const janela = page.getByRole("alertdialog");
  await expect(janela).toBeVisible();
  await janela.getByRole("button", {name: "Cancel"}).click();
  await expect(janela).toBeHidden();
  await expect(botao).toHaveAccessibleName("Stop");
  await expect(botao).toBeFocused();
  await esperado(1, []);
});

// ── A PÁGINA OCUPADA, o relógio adiantado e o clique sem dedo nem tecla. ───────────────────────────────────────────────────
// O toque é tratado tarde: vale a hora em que o dedo desceu. Tempo de verdade.
test("dois cliques em Parar, 180 ms, e a página ocupada logo depois da troca: não envia", async ({page}) => {
  const {campo, botao, esperado} = await abrir(page, "parar-no-clique", {relogio: false});
  const [x, y] = await centro(botao);
  await botao.evaluate((el) => {
    const m = new MutationObserver(() => {
      if (el.getAttribute("aria-label") !== "Send") return;
      m.disconnect();
      // depois do quadro em que o Enviar aparece, 700 ms sem responder
      requestAnimationFrame(() => window.setTimeout(() => { const ate = performance.now() + 700; while (performance.now() < ate); }, 20));
    });
    m.observe(el, {attributes: true});
  });
  // O mouse já está no lugar, e o clique é só descer e subir: no Firefox, o `mouse.click` manda antes um movimento e espera a
  // página responder a ele — o segundo dedo só descia depois dos 700 ms, e a prova media outro caso.
  await page.mouse.move(x, y);
  const clicarJa = () => Promise.all([page.mouse.down(), page.mouse.up()]);
  const um = clicarJa();
  await new Promise((r) => setTimeout(r, 180));
  const dois = clicarJa();
  await um; await dois;
  await page.waitForTimeout(200);
  await esperado(1, []);
  await expect(campo).toHaveValue(RASCUNHO);
});

// O relógio da página uma hora à frente do dos eventos (a máquina que dormiu): a idade impossível não conta.
test("com o relógio da página 1 h adiantado, o Enviar envia", async ({page}) => {
  await page.addInitScript(() => { const real = performance.now.bind(performance); performance.now = () => real() + 3_600_000; });
  const {botao, porFora, esperado} = await abrir(page, "parar-no-clique", {relogio: false});
  await porFora("fim");
  await page.waitForTimeout(700);
  await botao.click();
  await esperado(0, [RASCUNHO]);
});

// Por código, por um leitor de tela ou por um teste: sem dedo nem tecla, Parar para mesmo antes do primeiro quadro.
test("button.click() em Parar no instante em que a resposta começa: para", async ({page}) => {
  const {botao, porFora, esperado} = await abrir(page, "parar-no-clique");
  await porFora("fim");
  await passa(page, 600); // o Enviar foi pintado
  await botao.evaluate((b) => new Promise<void>((pronto) => {
    const m = new MutationObserver(() => {
      if (b.getAttribute("aria-label") !== "Stop") return;
      m.disconnect();
      (b as HTMLElement).click(); // na mesma volta em que o botão virou Parar, antes de qualquer quadro
      pronto();
    });
    m.observe(b, {attributes: true});
    window.dispatchEvent(new CustomEvent("parar:parar-no-clique", {detail: "gerar"}));
  }));
  await esperado(1, []);
});

// A página não pula até o compositor quando o foco vai para o campo.
test("a resposta acaba com o foco em Parar e a página rolada para longe: a página não anda", async ({page}) => {
  const {botao, campo, porFora} = await abrir(page, "parar-no-clique", {rascunho: "", relogio: false});
  await botao.focus();
  await page.evaluate(() => window.scrollTo({top: document.documentElement.scrollHeight, behavior: "instant"}));
  await page.waitForTimeout(100);
  const antes = await page.evaluate(() => window.scrollY);
  await expect(campo).not.toBeInViewport();
  await porFora("fim");
  await expect(campo).toBeFocused();
  await page.waitForTimeout(150);
  expect(await page.evaluate(() => window.scrollY)).toBe(antes);
});

// ── O QUE PODERIA SER DESFEITO SEM NINGUÉM VER: cada caso guarda um pedaço da regra. ───────────────────────────────────────
test("dentro de um shadow root, campo vazio, Enter em Parar: o foco vai para o campo", async ({page}) => {
  const {botao, campo} = await abrir(page, "parar-na-sombra", {rascunho: ""});
  await botao.focus();
  await page.keyboard.press("Enter");
  await expect(botao).toBeDisabled();
  await expect(campo).toBeFocused();
});

test("campo vazio, Espaço duas vezes em Parar: o campo continua vazio", async ({page}) => {
  const {botao, campo} = await abrir(page, "parar-no-clique", {rascunho: ""});
  await botao.focus();
  await page.keyboard.press("Space");
  await expect(campo).toBeFocused();
  await passa(page, 100);
  await page.keyboard.press("Space");
  await expect(campo).toHaveValue("");
});

test("clicou no botão, saiu com Tab e voltou: a resposta acaba e o foco vai para o campo", async ({page}) => {
  const {botao, campo, porFora} = await abrir(page, "parar-pergunta", {rascunho: "", relogio: false});
  await botao.click();
  const janela = page.getByRole("alertdialog");
  await janela.getByRole("button", {name: "Cancel"}).click();
  await expect(janela).toBeHidden();
  await botao.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(botao).toBeFocused();
  await porFora("fim");
  await expect(campo).toBeFocused();
});

test("Enter no campo durante a geração, e depois um clique por código: não envia de novo", async ({page}) => {
  const {botao, campo, porFora, esperado} = await abrir(page, "parar-no-clique");
  await campo.press("Enter");
  await campo.fill("another one");
  await porFora("fim");
  await passa(page, 60);
  await botao.evaluate((b) => (b as HTMLElement).click());
  await passa(page, 100);
  await esperado(0, [RASCUNHO]);
  await expect(campo).toHaveValue("another one");
});

test("aperto em Parar arrastado para fora, e bem depois um clique por código em Enviar: envia", async ({page}) => {
  const {botao, porFora, esperado} = await abrir(page, "parar-no-clique");
  await porCima(page, botao);
  await page.mouse.down(); await page.mouse.move(2, 2); await page.mouse.up();
  await passa(page, 50);
  await porFora("fim");
  await passa(page, 700);
  await botao.evaluate((b) => (b as HTMLElement).click());
  await esperado(0, [RASCUNHO]);
});

// O `onStop` do app pode falhar: o corte do envio vem antes dele, e o rascunho fica mesmo assim.
test("o onStop do app lança um erro: o rascunho fica", async ({page}) => {
  const erros: string[] = [];
  page.on("pageerror", (e) => erros.push(e.message));
  const {campo, botao, esperado} = await abrir(page, "parar-com-erro", {relogio: false});
  await botao.click();
  await expect(botao).toHaveAccessibleName("Send");
  await page.waitForTimeout(300);
  expect(erros, "o erro do app aconteceu de verdade").toContain("onStop do app falhou");
  await esperado(1, []);
  await expect(campo).toHaveValue(RASCUNHO);
});

// ── SEM TER PARADO ANTES, o clique duplo no botão de ENVIAR envia uma vez. Se enviar começa a resposta, o segundo clique não a
// para: é a segunda batida (até o item 11, parava). Passado o meio segundo, o Parar para. ──────────────────────────────────
test("sem parar antes, o clique duplo em enviar envia uma vez e não para a resposta pedida", async ({page}) => {
  const {campo, botao, esperado} = await abrir(page, "enviar-e-gerar", {nome: "Send"});
  await clicar(page, botao); await passa(page, 100); await clicar(page, botao);
  await esperado(0, [RASCUNHO]);
  await expect(campo).toHaveValue("");
  await expect(botao).toHaveAccessibleName("Stop");
  await passa(page, 600); await clicar(page, botao);
  await esperado(1, [RASCUNHO]);
});

test("sem parar antes, o clique duplo em enviar, sem resposta, envia uma vez", async ({page}) => {
  const {campo, botao, esperado} = await abrir(page, "enviar-so", {nome: "Send"});
  await clicar(page, botao); await passa(page, 100); await clicar(page, botao);
  await esperado(0, [RASCUNHO]);
  await expect(campo).toHaveValue("");
});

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
  await page.waitForTimeout(600);
  await campo.fill(RASCUNHO);
  await botao.click();
  await expect(botao).toHaveAccessibleName("Send");
  await expect(campo).toHaveValue(RASCUNHO);
});
