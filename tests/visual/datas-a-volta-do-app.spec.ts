// A VOLTA DO APP (a 4ª volta da auditoria do item 12) — o app nem sempre devolve o valor na hora, igual e no mesmo objeto.
// Medido no navegador, no banco `apps/keyboard-probe/datas.html?volta=…&app=…`: o app que responde depois (transição,
// `await`, um invólucro que espelha o valor por efeito), o que recusa, o que acerta, o que ignora, e a mesma data num
// objeto novo. Quem manda na tela enquanto se digita é a pessoa; ao sair do campo, o app.
import {expect, test, type Locator, type Page} from "@playwright/test";

const BANCO = "/apps/keyboard-probe/out/datas.html";
const abrir = async (page: Page, volta: string, app = "na-hora", locale = "pt-BR") => {
  await page.goto(`${BANCO}?volta=${volta}&app=${app}&locale=${locale}`, {waitUntil: "networkidle"});
  return page.locator('[data-teste="volta"]');
};
const parte = (b: Locator, tipo: "day" | "month" | "year" | "hour" | "minute" | "dayPeriod") => b.locator(`[data-type="${tipo}"]`);
const tela = (b: Locator) => b.locator(".date-field-value");
const app = (b: Locator) => b.locator('[data-teste="app"]');
const formulario = (b: Locator) => b.locator('input[type="hidden"][name="data"]');
const botao = (b: Locator, nome: string) => b.getByRole("button", {name: nome, exact: true}).click();
const sair = (page: Page) => page.evaluate(() => (document.activeElement as HTMLElement).blur());

// Cinco datas com zero à esquerda, por cima de 15/04/2026: o "0" manda `null`, e a volta dele não pode apagar o que se digita.
const DATAS = [["01", "05", "2026"], ["02", "03", "2027"], ["05", "09", "2028"], ["09", "01", "2026"], ["03", "10", "2027"]] as const;
// `delay`: a pessoa mais devagar que o app (a resposta chega entre as teclas); sem ele, mais rápida (chega depois).
const ATRASOS = [
  {jeito: "transicao", delay: 30, nome: "startTransition"},
  {jeito: "await", delay: 120, nome: "await, a pessoa mais devagar"},
  {jeito: "lento", delay: 0, nome: "a pessoa mais rápida que o app (200 ms)"},
  {jeito: "espelho", delay: 30, nome: "invólucro que espelha o valor por efeito"},
  {jeito: "salvando", delay: 120, nome: "redesenha com o valor velho num objeto novo e responde depois"},
  {jeito: "salvando", delay: 0, nome: "o mesmo, com a pessoa mais rápida"},
];
for (const locale of ["pt-BR", "en-US"]) {
  for (const {jeito, delay, nome} of ATRASOS) {
    test(`o app que responde depois · ${nome} · ${locale}`, async ({page}) => {
      for (const [d, m, a] of DATAS) {
        const b = await abrir(page, "data", jeito, locale);
        await parte(b, locale === "pt-BR" ? "day" : "month").focus();
        await page.keyboard.type((locale === "pt-BR" ? d + m : m + d) + a, {delay});
        await expect(app(b)).toHaveText(`${a}-${Number(m)}-${Number(d)}`);
        await expect(tela(b)).toHaveText(locale === "pt-BR" ? [d, m, a] : [m, d, a]);
        await expect(formulario(b)).toHaveValue(`${a}-${m}-${d}`);
        await sair(page);
        await expect(tela(b)).toHaveText(locale === "pt-BR" ? [d, m, a] : [m, d, a]);
      }
    });
  }
}

// Com o ano primeiro, o foco segue para o mês enquanto as respostas ainda chegam: o quarto algarismo do ano é digitação, e
// não uma seta.
for (const delay of [30, 120]) {
  test(`redesenha com o valor velho e responde depois · ano primeiro (ja-JP) · ${delay} ms entre as teclas`, async ({page}) => {
    const b = await abrir(page, "data", "salvando", "ja-JP");
    await parte(b, "year").focus();
    await page.keyboard.type("20280509", {delay});
    await expect(app(b)).toHaveText("2028-5-9");
    await expect(tela(b)).toHaveText(["2028", "05", "09"]);
    await expect(formulario(b)).toHaveValue("2028-05-09");
  });
}

for (const [jeito, delay] of [["transicao", 30], ["lento", 0], ["segundos", 30], ["segundos-transicao", 30]] as const) {
  test(`a hora, com o app que responde depois ou acrescenta os segundos · ${jeito}`, async ({page}) => {
    for (const [h, m] of [["01", "30"], ["10", "45"], ["09", "05"]]) {
      const b = await abrir(page, "hora", jeito);
      await parte(b, "hour").focus();
      await page.keyboard.type(h + m, {delay});
      await expect(app(b)).toHaveText(new RegExp(`^${h}:${m}(:00)?$`));
      await expect(tela(b)).toHaveText([h, m]);
      await expect(formulario(b)).toHaveValue(`${h}:${m}`);
    }
  });
}

test.describe("a mesma data num objeto novo volta à tela", () => {
  test("duas contas que vencem no mesmo dia: a outra mostra e envia o dela", async ({page}) => {
    const b = await abrir(page, "contas");
    await parte(b, "day").focus();
    await page.keyboard.type("20");
    await botao(b, "Next account");
    await expect(tela(b)).toHaveText(["15", "04", "2026"]);
    await b.getByRole("button", {name: "Send"}).click();
    await expect(b.locator('[data-teste="enviado"]')).toHaveText("2026-04-15");
  });

  test("o Desfazer do app", async ({page}) => {
    const b = await abrir(page, "data", "ignora");
    await parte(b, "day").focus();
    await page.keyboard.type("20");
    await botao(b, "Undo");
    await expect(tela(b)).toHaveText(["15", "04", "2026"]);
    await expect(formulario(b)).toHaveValue("2026-04-15");
  });

  test("o app que devolve a data de hoje no lugar do vazio: aparece ao sair do campo", async ({page}) => {
    const b = await abrir(page, "data", "hoje");
    await parte(b, "day").focus();
    await page.keyboard.press("Backspace");
    await expect(tela(b)).toHaveText(["––", "04", "2026"]);
    await expect(formulario(b)).toHaveValue("2026-04-15");
    await sair(page);
    await expect(tela(b)).toHaveText(["15", "04", "2026"]);
  });
});

test.describe("o limite mínimo no app (10/01/2027)", () => {
  test("a seta para baixo do mínimo volta na hora", async ({page}) => {
    const b = await abrir(page, "data", "minimo");
    await parte(b, "day").focus();
    await page.keyboard.press("ArrowDown");
    await expect(tela(b)).toHaveText(["10", "01", "2027"]);
    await expect(formulario(b)).toHaveValue("2027-01-10");
  });

  test("15/04/2028 se digita inteiro, sem a tela pular", async ({page}) => {
    const b = await abrir(page, "data", "minimo");
    await parte(b, "day").focus();
    await page.keyboard.type("1504202");
    await expect(tela(b)).toHaveText(["15", "04", "0202"]);
    await page.keyboard.type("8");
    await expect(tela(b)).toHaveText(["15", "04", "2028"]);
    await expect(app(b)).toHaveText("2028-4-15");
    await expect(formulario(b)).toHaveValue("2028-04-15");
  });

  // no mesmo objeto, o React não redesenha: a segunda recusa não chega ao campo
  for (const jeito of ["minimo", "minimo-mesmo-objeto"]) {
    test(`uma data antes do mínimo termina no mínimo · ${jeito}`, async ({page}) => {
      const b = await abrir(page, "data", jeito);
      await parte(b, "day").focus();
      await page.keyboard.type("15042025");
      await sair(page);
      await expect(tela(b)).toHaveText(["10", "01", "2027"]);
      await expect(formulario(b)).toHaveValue("2027-01-10");
    });
  }
});

for (const vazio of ["null", "undefined"]) {
  test.describe(`com uma parte apagada e o app que ignora o null, o ${vazio} do app limpa`, () => {
    test("DateField", async ({page}) => {
      const b = await abrir(page, "data", "ignora-nulo");
      await parte(b, "day").focus();
      await page.keyboard.press("Backspace");
      await botao(b, `Empty with ${vazio}`);
      await expect(tela(b)).toHaveText(["––", "––", "––––"]);
      await expect(formulario(b)).toHaveValue("");
    });

    test("TimeField", async ({page}) => {
      const b = await abrir(page, "hora", "ignora-nulo");
      await parte(b, "minute").focus();
      await page.keyboard.press("Backspace");
      await botao(b, `Empty with ${vazio}`);
      await expect(tela(b)).toHaveText(["––", "––"]);
      await expect(formulario(b)).toHaveValue("");
    });
  });
}

test.describe("o app que recusa o que ainda se digita", () => {
  for (const vazio of ["null", "undefined"]) {
    test(`recusa com ${vazio}: o ano se digita inteiro sem perder o dia e o mês`, async ({page}) => {
      const b = await abrir(page, "data", `filtro-${vazio}`);
      await parte(b, "year").focus();
      await page.keyboard.type("2030");
      await expect(tela(b)).toHaveText(["15", "04", "2030"]);
      await expect(app(b)).toHaveText("2030-4-15");
      await expect(formulario(b)).toHaveValue("2030-04-15");
    });

    test(`recusa com ${vazio}: ao sair do campo, a tela mostra o que o app tem`, async ({page}) => {
      const b = await abrir(page, "data", `filtro-${vazio}`);
      await parte(b, "year").focus();
      await page.keyboard.type("26");
      await expect(tela(b)).toHaveText(["15", "04", "0026"]);
      // o formulário leva desde já o que o app tem
      await expect(formulario(b)).toHaveValue("");
      await sair(page);
      await expect(tela(b)).toHaveText(["––", "––", "––––"]);
    });
  }

  test("a hora só das 08:00 às 18:00: digitar 09 por cima de 14:00 não apaga o minuto", async ({page}) => {
    const b = await abrir(page, "hora", "comercial");
    await parte(b, "hour").focus();
    await page.keyboard.type("09");
    await expect(tela(b)).toHaveText(["09", "00"]);
    await expect(formulario(b)).toHaveValue("09:00");
    await page.keyboard.type("45");
    await expect(tela(b)).toHaveText(["09", "45"]);
    await expect(app(b)).toHaveText("09:45");
    await expect(formulario(b)).toHaveValue("09:45");
  });

  test("a hora só das 08:00 às 18:00: 22:30 some ao sair do campo", async ({page}) => {
    const b = await abrir(page, "hora", "comercial");
    await parte(b, "hour").focus();
    await page.keyboard.type("2230");
    await expect(tela(b)).toHaveText(["22", "30"]);
    await expect(formulario(b)).toHaveValue("");
    await sair(page);
    await expect(tela(b)).toHaveText(["––", "––"]);
  });
});

test("TimeField com AM/PM: apagar só o AM/PM deixa a hora e o minuto", async ({page}) => {
  const b = await abrir(page, "hora", "na-hora", "en-US");
  await parte(b, "dayPeriod").focus();
  await page.keyboard.press("Backspace");
  await expect(app(b)).toHaveText("null");
  await expect(tela(b)).toHaveText(["02", "00", "––"]);
  await expect(formulario(b)).toHaveValue("");
  await page.keyboard.press("a");
  await expect(app(b)).toHaveText("02:00");
});
