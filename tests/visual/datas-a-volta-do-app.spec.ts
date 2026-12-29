// A VOLTA DO APP (a 4ª volta da auditoria do item 12) — o app nem sempre devolve o valor na hora, igual e no mesmo objeto.
// Medido no navegador, no banco `apps/keyboard-probe/datas.html?volta=…&app=…`: o app que responde depois (transição,
// `await`, um invólucro que espelha o valor por efeito), o que recusa, o que acerta, o que ignora, e a mesma data num
// objeto novo. Quem manda na tela enquanto se digita é a pessoa; ao sair do campo, o app.
// ⚠ As partes são `contentEditable` (o item 10): o foco vai pelo `el.focus()` do navegador. O `locator.focus()` da ferramenta
// TIRA o foco antes de focar um campo editável, e para a peça isso é sair do campo (nenhum clique, Tab ou seta faz isso).
import {expect, test, type Locator, type Page} from "@playwright/test";

const BANCO = "/apps/keyboard-probe/out/datas.html";
const abrir = async (page: Page, volta: string, app = "na-hora", locale = "pt-BR", mais = "") => {
  await page.goto(`${BANCO}?volta=${volta}&app=${app}&locale=${locale}${mais}`, {waitUntil: "networkidle"});
  return page.locator('[data-teste="volta"]');
};
const parte = (b: Locator, tipo: "day" | "month" | "year" | "hour" | "minute" | "dayPeriod") => b.locator(`[data-type="${tipo}"]`);
const tela = (b: Locator) => b.locator(".date-field-value");
const app = (b: Locator) => b.locator('[data-teste="app"]');
const formulario = (b: Locator) => b.locator('input[type="hidden"][name="data"]');
const botao = (b: Locator, nome: string) => b.getByRole("button", {name: nome, exact: true}).click();
const sair = (page: Page) => page.evaluate(() => (document.activeElement as HTMLElement).blur());

// Cinco datas com zero à esquerda, por cima de 15/04/2026: o "0" manda `null`, e a volta dele não pode apagar o que se digita.
const DATAS = [["01", "05", "2026"], ["02", "03", "2027"], ["05", "09", "2028"], ["09", "01", "2026"], ["03", "10", "2027"], ["15", "04", "2028"]] as const;
// `delay`: a pessoa mais devagar que o app (a resposta chega entre as teclas); sem ele, mais rápida (chega depois).
const ATRASOS = [
  {jeito: "transicao", delay: 30, nome: "startTransition"},
  {jeito: "await", delay: 120, nome: "await, a pessoa mais devagar"},
  {jeito: "lento", delay: 0, nome: "a pessoa mais rápida que o app (200 ms)"},
  {jeito: "espelho", delay: 30, nome: "invólucro que espelha o valor por efeito"},
  {jeito: "salvando", delay: 120, nome: "redesenha com o valor velho num objeto novo e responde depois"},
  {jeito: "salvando", delay: 0, nome: "o mesmo, com a pessoa mais rápida"},
  {jeito: "salvando-lento", delay: 120, nome: "o mesmo, com a resposta mais lenta que as teclas"},
];
for (const locale of ["pt-BR", "en-US"]) {
  for (const {jeito, delay, nome} of ATRASOS) {
    test(`o app que responde depois · ${nome} · ${locale}`, async ({page}) => {
      for (const [d, m, a] of DATAS) {
        const b = await abrir(page, "data", jeito, locale);
        await parte(b, locale === "pt-BR" ? "day" : "month").evaluate((el: HTMLElement) => el.focus());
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
    await parte(b, "year").evaluate((el: HTMLElement) => el.focus());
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
      await parte(b, "hour").evaluate((el: HTMLElement) => el.focus());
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
    await parte(b, "day").evaluate((el: HTMLElement) => el.focus());
    await page.keyboard.type("20");
    await botao(b, "Next account");
    await expect(tela(b)).toHaveText(["15", "04", "2026"]);
    await b.getByRole("button", {name: "Send"}).click();
    await expect(b.locator('[data-teste="enviado"]')).toHaveText("2026-04-15");
  });

  test("o Desfazer do app", async ({page}) => {
    const b = await abrir(page, "data", "ignora");
    await parte(b, "day").evaluate((el: HTMLElement) => el.focus());
    await page.keyboard.type("20");
    await botao(b, "Undo");
    await expect(tela(b)).toHaveText(["15", "04", "2026"]);
    await expect(formulario(b)).toHaveValue("2026-04-15");
  });

  test("o app que devolve a data de hoje no lugar do vazio: aparece ao sair do campo", async ({page}) => {
    const b = await abrir(page, "data", "hoje");
    await parte(b, "day").evaluate((el: HTMLElement) => el.focus());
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
    await parte(b, "day").evaluate((el: HTMLElement) => el.focus());
    await page.keyboard.press("ArrowDown");
    await expect(tela(b)).toHaveText(["10", "01", "2027"]);
    await expect(formulario(b)).toHaveValue("2027-01-10");
  });

  test("15/04/2028 se digita inteiro, sem a tela pular", async ({page}) => {
    const b = await abrir(page, "data", "minimo");
    await parte(b, "day").evaluate((el: HTMLElement) => el.focus());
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
      await parte(b, "day").evaluate((el: HTMLElement) => el.focus());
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
      await parte(b, "day").evaluate((el: HTMLElement) => el.focus());
      await page.keyboard.press("Backspace");
      await botao(b, `Empty with ${vazio}`);
      await expect(tela(b)).toHaveText(["––", "––", "––––"]);
      await expect(formulario(b)).toHaveValue("");
    });

    test("TimeField", async ({page}) => {
      const b = await abrir(page, "hora", "ignora-nulo");
      await parte(b, "minute").evaluate((el: HTMLElement) => el.focus());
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
      await parte(b, "year").evaluate((el: HTMLElement) => el.focus());
      await page.keyboard.type("2030");
      await expect(tela(b)).toHaveText(["15", "04", "2030"]);
      await expect(app(b)).toHaveText("2030-4-15");
      await expect(formulario(b)).toHaveValue("2030-04-15");
    });

    test(`recusa com ${vazio}: ao sair do campo, a tela mostra o que o app tem`, async ({page}) => {
      const b = await abrir(page, "data", `filtro-${vazio}`);
      await parte(b, "year").evaluate((el: HTMLElement) => el.focus());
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
    await parte(b, "hour").evaluate((el: HTMLElement) => el.focus());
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
    await parte(b, "hour").evaluate((el: HTMLElement) => el.focus());
    await page.keyboard.type("2230");
    await expect(tela(b)).toHaveText(["22", "30"]);
    await expect(formulario(b)).toHaveValue("");
    await sair(page);
    await expect(tela(b)).toHaveText(["––", "––"]);
  });
});

test("TimeField com AM/PM: apagar só o AM/PM deixa a hora e o minuto", async ({page}) => {
  const b = await abrir(page, "hora", "na-hora", "en-US");
  await parte(b, "dayPeriod").evaluate((el: HTMLElement) => el.focus());
  await page.keyboard.press("Backspace");
  await expect(app(b)).toHaveText("null");
  await expect(tela(b)).toHaveText(["02", "00", "––"]);
  await expect(formulario(b)).toHaveValue("");
  await page.keyboard.press("a");
  await expect(app(b)).toHaveText("02:00");
});

// ── A RESPOSTA QUE VEM DUAS VEZES (grava na hora e confirma), o invólucro com estado próprio e o pai lento ───────────────
for (const [jeito, nome] of [["confirma", "grava na hora e confirma em 200 ms"], ["involucro", "invólucro com estado próprio e pai lento"]]) {
  test(`o app que ${nome}`, async ({page}) => {
    for (const [d, m, a] of [["20", "12", "2027"], ["25", "11", "2027"], ["15", "04", "2028"]]) {
      const b = await abrir(page, "data", jeito);
      await parte(b, "day").evaluate((el: HTMLElement) => el.focus());
      await page.keyboard.type(d + m + a, {delay: 120});
      await page.waitForTimeout(500);
      await expect(tela(b)).toHaveText([d, m, a]);
      await expect(app(b)).toHaveText(`${a}-${Number(m)}-${Number(d)}`);
      await expect(formulario(b)).toHaveValue(`${a}-${m}-${d}`);
      await sair(page);
      await expect(tela(b)).toHaveText([d, m, a]);
    }
  });
}

for (const [jeito, base] of [["confirma", ""], ["confirma-vazio", "&ciclo=12"]]) {
  test(`a hora com o app que ${jeito}`, async ({page}) => {
    const b = await abrir(page, "hora", jeito, "pt-BR", base);
    await parte(b, "hour").evaluate((el: HTMLElement) => el.focus());
    await page.keyboard.type("0545", {delay: 120});
    await page.waitForTimeout(500);
    await expect(tela(b).first()).toHaveText("05");
    await expect(tela(b).nth(1)).toHaveText("45");
    await expect(formulario(b)).toHaveValue(base ? "17:45" : "05:45");
  });
}

test("quatro setas seguidas com o app que confirma: a tela não volta atrás", async ({page}) => {
  const b = await abrir(page, "data", "confirma");
  await parte(b, "day").evaluate((el: HTMLElement) => el.focus());
  for (const dia of ["16", "17", "18", "19"]) {
    await page.keyboard.press("ArrowUp");
    await expect(parte(b, "day")).toHaveText(dia);
    await page.waitForTimeout(100);
  }
  await expect(app(b)).toHaveText("2026-4-19");
});

// ── O APP QUE ACERTA NUM EFEITO ──────────────────────────────────────────────────────────────────────────────────────────
for (const [locale, teclas, fim, naTela] of [
  ["pt-BR", "1230", "12:30", ["12", "30"]], ["pt-BR", "18", "18:00", ["18", "00"]], ["en-US", "1130a", "11:30", ["11", "30", "AM"]],
] as const) {
  test(`o fim nunca antes do começo: digitar ${teclas} no fim · ${locale}`, async ({page}) => {
    const b = await abrir(page, "par", "na-hora", locale);
    const campo = b.locator(".date-field").nth(1);
    await campo.locator('[data-type="hour"]').evaluate((el: HTMLElement) => el.focus());
    await page.keyboard.type(teclas, {delay: 80});
    await page.waitForTimeout(200);
    await expect(campo.locator(".date-field-value")).toHaveText([...naTela]);
    await expect(app(b)).toHaveText(`08:00 ${fim}`);
    await sair(page);
    await expect(campo.locator(".date-field-value")).toHaveText([...naTela]);
  });
}

// ── A MESMA DATA NUM OBJETO NOVO, COM O FOCO DENTRO ──────────────────────────────────────────────────────────────────────
test("um relógio redesenha o app a cada 30 ms: o ano se digita inteiro", async ({page}) => {
  const b = await abrir(page, "data", "relogio");
  await parte(b, "year").evaluate((el: HTMLElement) => el.focus());
  await page.keyboard.type("2027", {delay: 120});
  await expect(tela(b)).toHaveText(["15", "04", "2027"]);
  await expect(app(b)).toHaveText("2027-4-15");
});

// o app com data mínima responde OUTRA data e redesenha: a troca de objeto não pode tirar o que se está digitando
test("um app com data mínima que se redesenha a cada 30 ms: o ano se digita inteiro", async ({page}) => {
  const b = await abrir(page, "data", "limite-relogio");
  await parte(b, "year").evaluate((el: HTMLElement) => el.focus());
  await page.keyboard.type("2030", {delay: 120});
  await expect(tela(b)).toHaveText(["15", "04", "2030"]);
  await expect(app(b)).toHaveText("2030-4-15");
  await expect(formulario(b)).toHaveValue("2030-04-15");
});

// ── A DATA PELA METADE ───────────────────────────────────────────────────────────────────────────────────────────────────
test("a data pela metade continua na tela ao sair do campo", async ({page}) => {
  const b = await abrir(page, "data");
  await parte(b, "day").evaluate((el: HTMLElement) => el.focus());
  await page.keyboard.press("Backspace");
  await sair(page);
  await expect(tela(b)).toHaveText(["––", "04", "2026"]);
  const vazio = await abrir(page, "data", "na-hora", "pt-BR", "&vazio");
  await parte(vazio, "day").evaluate((el: HTMLElement) => el.focus());
  await page.keyboard.type("1504");
  await sair(page);
  await expect(tela(vazio)).toHaveText(["15", "04", "––––"]);
});

// ── O `DatePicker mode="time"` ───────────────────────────────────────────────────────────────────────────────────────────
test("DatePicker de hora: com uma parte apagada e o foco dentro, o null do app limpa tudo", async ({page}) => {
  const b = await abrir(page, "picker");
  await parte(b, "minute").evaluate((el: HTMLElement) => el.focus());
  await page.keyboard.press("Backspace");
  await page.waitForTimeout(100);
  await botao(b, "Empty, focus stays");
  await expect(parte(b, "hour")).toHaveText("––");
  await expect(formulario(b)).toHaveValue("");
});

test("DatePicker de hora: o undefined do app esquece também o dia guardado", async ({page}) => {
  const b = await abrir(page, "picker", "na-hora", "en-US");
  await botao(b, "Empty with undefined");
  await parte(b, "hour").evaluate((el: HTMLElement) => el.focus());
  await page.keyboard.type("0930a");
  const hoje = await page.evaluate(() => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; });
  await expect(app(b)).toHaveText(`${hoje} 9:30`);
});

// ── O RELÓGIO QUE TROCA ──────────────────────────────────────────────────────────────────────────────────────────────────
for (const solto of ["", "&solto"]) {
  test(`a hora acompanha a troca do relógio e da língua${solto ? " · solto" : ""}`, async ({page}) => {
    const b = await abrir(page, "hora", "na-hora", "en-US", solto);
    await expect(tela(b)).toHaveText(["02", "00", "PM"]);
    await botao(b, "Clock");
    await expect(tela(b)).toHaveText(["14", "00"]);
    await expect(formulario(b)).toHaveValue("14:00");
    await botao(b, "Clock");
    await expect(tela(b)).toHaveText(["02", "00", "PM"]);
    await expect(formulario(b)).toHaveValue("14:00");
    const pelaLingua = await abrir(page, "hora", "na-hora", "en-US", solto);
    await botao(pelaLingua, "Language");
    await expect(tela(pelaLingua)).toHaveText(["14", "00"]);
    await expect(formulario(pelaLingua)).toHaveValue("14:00");
  });
}

// ── A e P EM TODA LÍNGUA ─────────────────────────────────────────────────────────────────────────────────────────────────
for (const locale of ["ko-KR", "ja-JP", "zh-CN", "ms-MY", "el-GR", "en-US"]) {
  test(`A é a manhã e P é a tarde · ${locale}`, async ({page}) => {
    const b = await abrir(page, "hora", "na-hora", locale, "&ciclo=12");
    // onde o AM/PM vem primeiro, a letra leva o foco à hora: o foco volta antes de cada uma
    for (const [tecla, valor] of [["a", "02:00"], ["p", "14:00"], ["A", "02:00"]]) {
      await parte(b, "dayPeriod").evaluate((el: HTMLElement) => el.focus());
      await page.keyboard.press(tecla);
      await expect(app(b)).toHaveText(valor);
    }
  });
}

test("a letra do nome na língua continua valendo · el-GR (π.μ. e μ.μ.)", async ({page}) => {
  const b = await abrir(page, "hora", "na-hora", "el-GR", "&ciclo=12");
  // o Playwright não aperta letra que não está no teclado dele: a tecla vai direto à parte
  for (const [tecla, valor] of [["π", "02:00"], ["μ", "14:00"]]) {
    await parte(b, "dayPeriod").dispatchEvent("keydown", {key: tecla, bubbles: true});
    await expect(app(b)).toHaveText(valor);
  }
});

// ── A SETA COM O APP QUE REDESENHA E RESPONDE DEPOIS ─────────────────────────────────────────────────────────────────────
// o valor velho volta à tela na hora; quando a resposta chega ela aparece, com o foco ainda dentro
for (const [jeito, nome] of [["salvando", "em 60 ms"], ["salvando-lento", "em 200 ms"]]) {
  test(`setas com o app que redesenha e responde ${nome}: cada uma aparece, e três somam três`, async ({page}) => {
    const b = await abrir(page, "data", jeito);
    await parte(b, "day").evaluate((el: HTMLElement) => el.focus());
    for (const dia of ["16", "17", "18"]) {
      await page.keyboard.press("ArrowUp");
      await expect(app(b)).toHaveText(`2026-4-${dia}`);
      await expect(parte(b, "day")).toHaveText(dia);
      await expect(formulario(b)).toHaveValue(`2026-04-${dia}`);
    }
    await expect(parte(b, "day")).toBeFocused();
  });
}

// a data pela metade também fica quando o app tinha recusado antes
test("a data pela metade continua na tela quando o app tinha recusado", async ({page}) => {
  const b = await abrir(page, "data", "filtro-null");
  await parte(b, "year").evaluate((el: HTMLElement) => el.focus());
  await page.keyboard.type("20");
  await expect(app(b)).toHaveText("null");
  await parte(b, "day").evaluate((el: HTMLElement) => el.focus());
  await page.keyboard.press("Backspace");
  await sair(page);
  await expect(tela(b)).toHaveText(["––", "04", "0020"]);
});
