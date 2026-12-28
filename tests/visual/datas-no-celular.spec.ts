// DATA E HORA DIGITADAS NO CELULAR (o item 10 da verificação da 1.0, 27/12/2026) — no banco `apps/keyboard-probe/datas.html`.
// Cada parte do `DateField`, do `TimeField` e do `DatePicker mode="time"` só escutava tecla FÍSICA: no navegador do celular a
// pessoa tocava, a parte acendia e nada mais acontecia. Aqui o texto entra como o teclado da tela o manda — sem tecla física
// (`insertText`), com a tecla 229 do Android, por composição e colado.
// Provado contra o defeito: com o pacote de antes, nenhum texto sem tecla física entra, e a parte não é editável.
// ⚠ Celular EMULADO (Pixel 7 no Chromium, iPhone 15 no WebKit): nenhum aparelho de verdade abriu o teclado aqui.
import {devices, expect, test, type CDPSession, type Locator, type Page} from "@playwright/test";

const BANCO = "/apps/keyboard-probe/out/datas.html";
const bloco = (page: Page, nome: string) => page.locator(`[data-teste="${nome}"]`);
const parte = (b: Locator, tipo: string) => b.locator(`[data-type="${tipo}"]`);
const app = (b: Locator) => b.locator('[data-teste="app"]');
const enviado = async (b: Locator) => {
  await b.getByRole("button", {name: "Send"}).click();
  return b.locator('[data-teste="enviado"]').textContent();
};
const abrir = (page: Page, busca = "") => page.goto(`${BANCO}${busca}`, {waitUntil: "networkidle"});
/** O texto do teclado da tela: chega sem `keydown`, só com o `beforeinput`. Uma tecla por vez. */
async function teclar(page: Page, texto: string) {
  for (const c of texto) await page.keyboard.insertText(c);
}
/** Os erros da página (o React quebra se o teclado mexe no HTML que ele desenhou). */
function erros(page: Page) {
  const lista: string[] = [];
  page.on("pageerror", (e) => lista.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") lista.push(m.text()); });
  return lista;
}
/** Cada parte tem UM filho, o `<span>` que rola, e nenhum texto solto. */
const inteiro = (b: Locator) => b.locator(".date-field-segment").evaluateAll((partes) =>
  partes.map((p) => p.childNodes.length === 1 && (p.firstChild as Element).className === "date-field-value"
    && p.firstChild!.childNodes.length === 1));

// Os aparelhos, sem o `defaultBrowserType` (o navegador é o do projeto).
const semNavegador = ({defaultBrowserType: _, ...resto}: (typeof devices)[string]) => resto;
const APARELHOS = [
  {nome: "Pixel 7", motor: "chromium", opcoes: semNavegador(devices["Pixel 7"])},
  {nome: "iPhone 15", motor: "webkit", opcoes: semNavegador(devices["iPhone 15"])},
];

for (const aparelho of APARELHOS) {
  test.describe(`teclado da tela no ${aparelho.nome}`, () => {
    test.skip(({browserName}) => browserName !== aparelho.motor, `o ${aparelho.nome} é do ${aparelho.motor}`);
    test.use(aparelho.opcoes);
    // O WebKit emulado num computador não diz que é um iPhone: a plataforma vai junto, para o caminho do iOS ser medido.
    if (aparelho.motor === "webkit") test.beforeEach(async ({page}) => {
      await page.addInitScript(() => Object.defineProperty(Object.getPrototypeOf(navigator), "platform", {get: () => "iPhone"}));
    });

    for (const nome of ["controlado", "solto"]) {
      test(`DateField ${nome}: toca no mês e escreve a data inteira`, async ({page}) => {
        const vistos = erros(page);
        await abrir(page);
        const b = bloco(page, nome);
        await parte(b, "month").tap();
        await teclar(page, "1");
        await expect(parte(b, "month")).toHaveText("01");
        await teclar(page, "2");
        await expect(parte(b, "month")).toHaveText("12");
        await expect(parte(b, "day")).toBeFocused();
        await teclar(page, "31");
        await expect(parte(b, "year")).toBeFocused();
        await teclar(page, "2026");
        await expect(parte(b, "year")).toHaveText("2026");
        expect(await enviado(b)).toBe("2026-12-31");
        await expect(app(b)).toContainText("2026-12-31");
        expect(await inteiro(b)).toEqual([true, true, true]);
        expect(vistos).toEqual([]);
      });
    }

    test("o ditado ou a sugestão mandam os algarismos juntos, e o que sobra da parte cheia não vaza", async ({page}) => {
      await abrir(page);
      const b = bloco(page, "controlado");
      await parte(b, "month").tap();
      await page.keyboard.insertText("12");
      await expect(parte(b, "month")).toHaveText("12");
      await expect(parte(b, "day")).toBeFocused();
      await page.keyboard.insertText("5");
      await expect(parte(b, "day")).toHaveText("05");
      await expect(parte(b, "year")).toBeFocused();
      await page.keyboard.insertText("2026");
      await expect(parte(b, "year")).toHaveText("2026");
      expect(await enviado(b)).toBe("2026-12-05");
    });

    test("hora de 12: a hora, o minuto e a letra do AM/PM (DatePicker e TimeField)", async ({page}) => {
      await abrir(page);
      const b = bloco(page, "hora");
      await parte(b, "hour").tap();
      await teclar(page, "09");
      await expect(parte(b, "minute")).toBeFocused();
      await teclar(page, "45");
      await expect(parte(b, "dayPeriod")).toBeFocused();
      await teclar(page, "p");
      await expect(parte(b, "dayPeriod")).toHaveText("PM");
      await expect(app(b)).toHaveText("21:45");
      expect(await enviado(b)).toBe("21:45");
      // o "Send" levou o foco; a parte volta com um toque
      await parte(b, "dayPeriod").tap();
      await page.keyboard.insertText("AM");
      await expect(parte(b, "dayPeriod")).toHaveText("AM");
      await teclar(page, "x7");
      await expect(parte(b, "dayPeriod")).toHaveText("AM");

      // o campo que já está preenchido
      const t = bloco(page, "u-hora");
      await parte(t, "minute").tap();
      await teclar(page, "30");
      await expect(app(t)).toHaveText("09:30");
      await parte(t, "dayPeriod").tap();
      await teclar(page, "P");
      await expect(app(t)).toHaveText("21:30");
      expect(await inteiro(t)).toEqual([true, true, true]);
    });

    test("o dia 31 digitado por cima de abril espera o mês (item 12)", async ({page}) => {
      await abrir(page);
      const b = bloco(page, "controlado");
      await parte(b, "month").tap();
      await teclar(page, "04152026");
      await parte(b, "day").tap();
      await teclar(page, "31");
      await expect(parte(b, "day")).toHaveText("31");
      await expect(app(b)).toContainText("2026-4-30");
      await parte(b, "month").tap();
      await teclar(page, "05");
      await expect(parte(b, "day")).toHaveText("31");
      await expect(app(b)).toContainText("2026-5-31");
    });

    test("cada parte é editável, sem cursor, sem seleção e com o teclado de números", async ({page}) => {
      await abrir(page);
      const b = bloco(page, "hora");
      await expect(parte(b, "hour")).toHaveAttribute("contenteditable", "true");
      await expect(parte(b, "hour")).toHaveAttribute("inputmode", "numeric");
      await expect(parte(b, "hour")).toHaveAttribute("spellcheck", "false");
      await expect(parte(b, "hour")).toHaveAttribute("autocapitalize", "off");
      await expect(parte(b, "hour")).toHaveAttribute("autocorrect", "off");
      await expect(parte(b, "dayPeriod")).not.toHaveAttribute("inputmode", /./);
      await expect(parte(b, "hour")).toHaveCSS("caret-color", "rgba(0, 0, 0, 0)");
      const recolhida = () => page.evaluate(() => {
        const s = getSelection()!;
        return s.isCollapsed && !!s.anchorNode && !!document.activeElement!.contains(s.anchorNode);
      });
      await parte(b, "hour").tap();
      await expect.poll(recolhida).toBe(true);
      await parte(b, "hour").dblclick();
      await expect.poll(recolhida).toBe(true);
      await page.keyboard.press("ControlOrMeta+a");
      await expect.poll(recolhida).toBe(true);
    });

    test("desligado não é editável e não recebe texto", async ({page}) => {
      await abrir(page);
      const b = bloco(page, "desligado");
      const mes = b.getByRole("group", {name: "desligado 1"}).locator('[data-type="month"]');
      await expect(mes).not.toHaveAttribute("contenteditable", "true");
      await mes.tap({force: true});
      await teclar(page, "3");
      await expect(mes).toHaveText("12");
    });
  });
}

// ── O ANDROID: a tecla 229, o apagar e a composição (só o Chromium tem o protocolo que os imita) ──────────────────────
test.describe("o teclado do Android (Pixel 7)", () => {
  test.skip(({browserName}) => browserName !== "chromium", "o protocolo é o do Chromium");
  test.use(APARELHOS[0].opcoes);
  const tecla229 = async (cdp: CDPSession, commands?: string[]) => {
    await cdp.send("Input.dispatchKeyEvent", {type: "rawKeyDown", windowsVirtualKeyCode: 229, key: "Unidentified", commands});
    await cdp.send("Input.dispatchKeyEvent", {type: "keyUp", windowsVirtualKeyCode: 229, key: "Unidentified"});
  };
  const compor = (cdp: CDPSession, text: string) =>
    cdp.send("Input.imeSetComposition", {text, selectionStart: text.length, selectionEnd: text.length});

  test("a tecla 229 seguida do texto escreve, e o apagar do teclado apaga e volta", async ({page, context}) => {
    const vistos = erros(page);
    await abrir(page);
    const b = bloco(page, "controlado"), cdp = await context.newCDPSession(page);
    await parte(b, "month").tap();
    for (const c of "12") { await tecla229(cdp); await page.keyboard.insertText(c); }
    await expect(parte(b, "month")).toHaveText("12");
    for (const c of "05") { await tecla229(cdp); await page.keyboard.insertText(c); }
    await expect(parte(b, "year")).toBeFocused();
    await teclar(page, "2026");
    // o ano cheio se apaga inteiro (como no teclado físico); o ano em digitação, um algarismo por vez
    await tecla229(cdp, ["deleteBackward"]);
    await expect(parte(b, "year")).toHaveText("––––");
    await teclar(page, "202");
    await tecla229(cdp, ["deleteBackward"]);
    await expect(parte(b, "year")).toHaveText("0020");
    for (let i = 0; i < 2; i++) await tecla229(cdp, ["deleteBackward"]);
    await expect(parte(b, "year")).toHaveText("––––");
    await expect(app(b)).toContainText("null");
    await tecla229(cdp, ["deleteBackward"]);
    await expect(parte(b, "day")).toBeFocused();
    await tecla229(cdp, ["deleteBackward"]);
    await expect(parte(b, "day")).toHaveText("––");
    expect(await inteiro(b)).toEqual([true, true, true]);
    expect(vistos).toEqual([]);
  });

  test("a composição não estraga o HTML da parte, nem escreve duas vezes", async ({page, context}) => {
    const vistos = erros(page);
    await abrir(page);
    const b = bloco(page, "hora"), cdp = await context.newCDPSession(page);
    await parte(b, "hour").tap();
    await compor(cdp, "1");
    await expect(parte(b, "hour")).toHaveText("01");
    await compor(cdp, "0");
    await expect(parte(b, "hour")).toHaveText("10");
    await expect(parte(b, "minute")).toBeFocused();
    await compor(cdp, "3");
    await compor(cdp, "0");
    await expect(parte(b, "minute")).toHaveText("30");
    await expect(parte(b, "dayPeriod")).toBeFocused();
    await compor(cdp, "p");
    await expect(parte(b, "dayPeriod")).toHaveText("PM");
    await page.keyboard.insertText("p");
    await expect(parte(b, "dayPeriod")).toHaveText("PM");
    await compor(cdp, "a");
    await expect(parte(b, "dayPeriod")).toHaveText("AM");
    await expect(app(b)).toHaveText("10:30");
    expect(await inteiro(b)).toEqual([true, true, true]);
    // e depois dela as partes continuam se desenhando: a seta e o "Limpar" do app
    await page.keyboard.press("ArrowUp");
    await expect(parte(b, "dayPeriod")).toHaveText("PM");
    await b.getByRole("button", {name: "Clear"}).click();
    await expect(parte(b, "hour")).toHaveText("––");
    expect(vistos).toEqual([]);
  });

  // Há dois teclados: o que GUARDA o que já compôs e manda tudo de novo ("2", "20", "202"), e o que recomeça a cada vez
  // que a peça devolve o HTML ("2", "0"). Nenhum pode escrever duas vezes, nem perder o algarismo repetido.
  for (const [teclado, envios] of [["que guarda o que compôs", ["2", "20", "202", "2026"]], ["que recomeça", ["2", "0", "2", "6"]]] as const) {
    test(`a composição do teclado ${teclado} escreve 2026`, async ({page, context}) => {
      await abrir(page);
      const b = bloco(page, "controlado"), cdp = await context.newCDPSession(page);
      await parte(b, "month").tap();
      await teclar(page, "12" + "05");
      const vistos: string[] = [];
      for (const envio of envios) {
        await compor(cdp, envio);
        vistos.push((await parte(b, "year").textContent())!);
      }
      expect(vistos).toEqual(["0002", "0020", "0202", "2026"]);
      expect(await inteiro(b)).toEqual([true, true, true]);
    });
  }

  test("o algarismo repetido entra duas vezes, e o cursor volta ao lugar depois da composição", async ({page, context}) => {
    await abrir(page);
    const b = bloco(page, "u-hora"), cdp = await context.newCDPSession(page);
    await parte(b, "minute").tap();
    await compor(cdp, "1");
    await compor(cdp, "1");
    await expect(parte(b, "minute")).toHaveText("11");
    await expect(parte(b, "dayPeriod")).toBeFocused();
    await parte(b, "minute").dblclick();
    await expect.poll(() => page.evaluate(() => {
      const s = getSelection()!;
      return s.isCollapsed && !!document.activeElement!.contains(s.anchorNode);
    })).toBe(true);
  });

  test("colar um número escreve na parte; uma data inteira não entra (o campo nunca a aceitou)", async ({page, context}) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await abrir(page);
    const b = bloco(page, "controlado");
    const colar = async (texto: string) => {
      await page.evaluate((t) => navigator.clipboard.writeText(t), texto);
      await page.keyboard.press("Control+v");
    };
    await parte(b, "month").tap();
    await colar("12/10/2026");
    await expect(parte(b, "month")).toHaveText("––");
    await colar("7");
    await expect(parte(b, "month")).toHaveText("07");
    await expect(parte(b, "day")).toBeFocused();
    expect(await inteiro(b)).toEqual([true, true, true]);
  });
});

// ── O IPHONE: o VoiceOver não alcança o `spinbutton` ─────────────────────────────────────────────────────────────────
test.describe("no iPhone, a parte é um campo de texto para o VoiceOver", () => {
  test.skip(({browserName}) => browserName === "firefox", "o Firefox do iPhone é o motor do Safari");
  test("mesmo nome e mesmo texto, sem os números do spinbutton", async ({page}) => {
    await page.addInitScript(() => Object.defineProperty(Object.getPrototypeOf(navigator), "platform", {get: () => "iPhone"}));
    await abrir(page);
    const b = bloco(page, "hora");
    await expect(b.getByRole("textbox", {name: "hour"})).toHaveCount(1);
    for (const atributo of ["aria-valuemin", "aria-valuemax", "aria-valuenow", "aria-valuetext"])
      await expect(parte(b, "hour")).not.toHaveAttribute(atributo, /.*/);
    // vazia, a parte não tem valor (os traços são desenho); preenchida, o valor é o texto dela
    await expect(parte(b, "hour").locator(".date-field-value")).toHaveAttribute("aria-hidden", "true");
    await parte(b, "hour").focus();
    await teclar(page, "09");
    await expect(parte(b, "hour").locator(".date-field-value")).not.toHaveAttribute("aria-hidden", /.*/);
    await expect(parte(b, "hour")).toHaveText("09");
  });
});

// ── O COMPUTADOR, E O QUE VALE EM TODOS ──────────────────────────────────────────────────────────────────────────────
test("fora do iPhone o papel, o nome e o valor continuam os de antes", async ({page}) => {
  await abrir(page);
  const b = bloco(page, "hora");
  const hora = b.getByRole("spinbutton", {name: "hour"});
  await expect(hora).toHaveAccessibleName("hour");
  await hora.focus();
  await page.keyboard.type("09");
  await expect(hora).toHaveAttribute("aria-valuenow", "9");
  await expect(hora).toHaveAttribute("aria-valuetext", "9");
  await expect(hora).toHaveAttribute("aria-valuemin", "1");
  await expect(hora).toHaveAttribute("aria-valuemax", "12");
});

test("o teclado físico escreve uma vez só, e o espaço e as letras não entram na parte", async ({page}) => {
  await abrir(page);
  const b = bloco(page, "controlado");
  await parte(b, "month").focus();
  await page.keyboard.type("1x 2");
  await expect(parte(b, "month")).toHaveText("12");
  await page.keyboard.press("Enter");
  await page.keyboard.type("312026");
  expect(await enviado(b)).toBe("2026-12-31");
  expect(await inteiro(b)).toEqual([true, true, true]);
});

test("atalho com Ctrl, Cmd ou Alt não é digitação (Ctrl+P marcava PM)", async ({page}) => {
  await abrir(page);
  const b = bloco(page, "u-hora");
  await parte(b, "dayPeriod").focus();
  for (const atalho of ["Control+p", "Meta+p", "Alt+p"]) {
    await page.keyboard.press(atalho);
    await expect(parte(b, "dayPeriod")).toHaveText("AM");
  }
  await parte(b, "minute").focus();
  for (const atalho of ["Control+5", "Meta+5", "Alt+5"]) {
    await page.keyboard.press(atalho);
    await expect(parte(b, "minute")).toHaveText("45");
  }
});

for (const onde of ["sombra", "quadro"]) {
  test(`o campo em outro documento (${onde}) recebe o texto do teclado da tela`, async ({page}) => {
    const vistos = erros(page);
    await abrir(page, `?fora=${onde}`);
    const raiz = onde === "quadro" ? page.frameLocator('iframe[title="frame"]') : page.locator('[data-teste="fora"]');
    await raiz.locator('[data-type="month"]').click();
    await teclar(page, "12312026");
    await expect(raiz.locator('[data-type="year"]')).toHaveText("2026");
    await expect(page.locator('[data-teste="app"]')).toHaveText("2026-12-31");
    expect(vistos).toEqual([]);
  });
}

test.describe("no alto contraste do Windows", () => {
  test.skip(({browserName}) => browserName !== "chromium", "a emulação é a do Chromium");
  test.use({forcedColors: "active"});
  // O navegador força o `caret-color` ali: sem a parte sair da troca, um cursor piscava dentro dela.
  test("a parte em foco não mostra cursor piscando", async ({page}) => {
    await abrir(page);
    const mes = parte(bloco(page, "controlado"), "month");
    await mes.click();
    await expect(mes).toHaveCSS("caret-color", "rgba(0, 0, 0, 0)");
    await expect(mes).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(mes).toHaveCSS("color", "rgb(0, 0, 0)");
  });
});
