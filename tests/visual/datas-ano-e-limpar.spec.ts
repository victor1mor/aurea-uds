// O ANO CERTO E A DATA QUE SE LIMPA (o item 12 da verificação da 1.0, 27/12/2026) — medido no navegador, tecla por tecla, no
// banco `apps/keyboard-probe/datas.html`: a tela, o que o app recebe e o que o formulário envia.
// Provado contra o defeito: com o pacote de antes, "26" virava 1926 (no controlado, na tela também), a tela pulava por 1902 e
// 1920 enquanto se digitava 2026, a seta no ano vazio dava 0001 ou 9999 e o formulário do `DatePicker` escrevia o ano 26 sem
// os zeros. Os casos do `null` passam antes e depois: o que faltava nele era o TIPO (a sonda
// `tests/unit/tipos-web/datepicker-vazio.tsx`). O `undefined` DEPOIS de um valor limpa, como o `null`.
// ⚠ As partes são `contentEditable` (o item 10): o foco vai pelo `el.focus()` do navegador. O `locator.focus()` da ferramenta
// TIRA o foco antes de focar um campo editável, e para a peça isso é sair do campo (nenhum clique, Tab ou seta faz isso).
import {expect, test, type Locator, type Page} from "@playwright/test";
import {calendarioParado, contarOsCliquesSeReprovar} from "./calendario";

const BANCO = "/apps/keyboard-probe/out/datas.html";
contarOsCliquesSeReprovar();
const bloco = (page: Page, nome: string) => page.locator(`[data-teste="${nome}"]`);
const app = (b: Locator) => b.locator('[data-teste="app"]');
const enviado = async (b: Locator) => {
  await b.getByRole("button", {name: "Send"}).click();
  return b.locator('[data-teste="enviado"]').textContent();
};
const ano = (b: Locator) => b.locator('[data-type="year"]');

/** Digita mês e dia (a ordem do inglês) e deixa o foco no ano. */
async function mesEDia(page: Page, b: Locator) {
  await b.locator('[data-type="month"]').evaluate((el: HTMLElement) => el.focus());
  await page.keyboard.type("1215");
  await expect(ano(b)).toBeFocused();
}
/** Digita o ano tecla por tecla e devolve o que a tela mostrou depois de cada uma. */
async function digitarAno(page: Page, b: Locator, digitos: string) {
  const visto: string[] = [];
  for (const d of digitos) {
    await page.keyboard.press(d);
    visto.push((await ano(b).textContent()) ?? "");
  }
  return visto;
}

// A página rola na hora: com a rolagem suave, no Firefox e com a máquina cheia, a ferramenta de teste ainda rolava entre o apertar e
// o soltar do botão, e o clique caía no dia vizinho (medido em 28/12/2026; com o mouse puro, sem rolagem, nenhum clique se perde).
test.beforeEach(async ({page}) => {
  await page.addInitScript(() => addEventListener("DOMContentLoaded", () => {
    document.documentElement.style.setProperty("scroll-behavior", "auto", "important");
  }));
});
test.beforeEach(async ({page}) => { await page.goto(BANCO, {waitUntil: "networkidle"}); });

for (const nome of ["controlado", "solto"]) {
  test.describe(`DateField ${nome}`, () => {
    test("digitar 2026 não faz a tela pular, e o app recebe o ano que a tela mostra", async ({page}) => {
      const b = bloco(page, nome);
      await mesEDia(page, b);
      expect(await digitarAno(page, b, "2026")).toEqual(["0002", "0020", "0202", "2026"]);
      // avisar a cada tecla não é defeito: o campo de data do navegador faz igual
      await expect(app(b)).toHaveText("2-12-15 20-12-15 202-12-15 2026-12-15");
      expect(await enviado(b)).toBe("2026-12-15");
    });

    test("\"26\" fica 0026 na tela, no app e no formulário", async ({page}) => {
      const b = bloco(page, nome);
      await mesEDia(page, b);
      await digitarAno(page, b, "26");
      await ano(b).blur();
      await expect(ano(b)).toHaveText("0026");
      await expect(app(b)).toHaveText("2-12-15 26-12-15");
      expect(await enviado(b)).toBe("0026-12-15");
    });

    for (const tecla of ["ArrowUp", "ArrowDown"]) {
      test(`${tecla} no ano vazio parte do ano de hoje`, async ({page}) => {
        const b = bloco(page, nome);
        await mesEDia(page, b);
        await page.keyboard.press(tecla);
        const hoje = await page.evaluate(() => new Date().getFullYear());
        await expect(ano(b)).toHaveText(String(hoje));
        await expect(app(b)).toHaveText(`${hoje}-12-15`);
        expect(await enviado(b)).toBe(`${hoje}-12-15`);
        // e daí em diante a seta anda de um em um
        await ano(b).evaluate((el: HTMLElement) => el.focus());
        await page.keyboard.press(tecla);
        await expect(ano(b)).toHaveText(String(hoje + (tecla === "ArrowUp" ? 1 : -1)));
      });
    }
  });
}

const gatilho = (b: Locator) => b.locator(".date-picker-trigger");
const dia = (page: Page, n: number) => page.getByRole("dialog").locator("td:not([data-outside]) > button")
  .filter({hasText: new RegExp(`^${n}$`)});
const limpar = (b: Locator) => b.getByRole("button", {name: "Clear"}).click();

async function escolher(page: Page, b: Locator, ...dias: number[]) {
  await gatilho(b).click();
  await calendarioParado(page);
  for (const [i, n] of dias.entries()) {
    await dia(page, n).click();
    // o primeiro dia do intervalo conta antes do segundo clique: sem isto, a falha só aparecia no fim, sem a causa
    if (i < dias.length - 1) await expect(page.getByRole("dialog").locator("td[data-selected]:not([data-outside]) > button"), "o primeiro dia conta").toHaveText(String(n));
  }
  await expect(page.getByRole("dialog")).toBeHidden();
}
async function vazio(b: Locator, frase: string, doApp = "null") {
  await expect(gatilho(b)).toHaveText(frase);
  await expect(app(b)).toHaveText(doApp);
  expect(await enviado(b)).toBe("");
}

test.describe("DatePicker: o app limpa com null", () => {
  test("data, começando vazio: escolhe, limpa, escolhe de novo e limpa", async ({page}) => {
    const b = bloco(page, "data-vazia");
    await vazio(b, "Pick a date");
    for (const n of [14, 21]) {
      await escolher(page, b, n);
      await expect(gatilho(b)).toHaveText(new RegExp(` ${n}, `));
      await limpar(b);
      await vazio(b, "Pick a date");
    }
  });

  test("data, começando com data: limpa, escolhe e limpa", async ({page}) => {
    const b = bloco(page, "data-cheia");
    await expect(gatilho(b)).toHaveText("Dec 10, 2026");
    await limpar(b);
    await vazio(b, "Pick a date");
    await escolher(page, b, 17);
    await expect(gatilho(b)).toHaveText(/ 17, /);
    await limpar(b);
    await vazio(b, "Pick a date");
  });

  test("intervalo, começando vazio: escolhe, limpa, escolhe de novo e limpa", async ({page}) => {
    const b = bloco(page, "intervalo-vazio");
    await vazio(b, "Pick a date range");
    for (const [de, ate] of [[8, 11], [15, 18]]) {
      await escolher(page, b, de, ate);
      await expect(gatilho(b)).toHaveText(new RegExp(` ${de}, .* – .* ${ate}, `));
      await limpar(b);
      await vazio(b, "Pick a date range");
    }
  });

  test("intervalo, começando com datas: limpa, escolhe e limpa", async ({page}) => {
    const b = bloco(page, "intervalo-cheio");
    await expect(gatilho(b)).toHaveText("Dec 8, 2026 – Dec 11, 2026");
    await limpar(b);
    await vazio(b, "Pick a date range");
    await escolher(page, b, 15, 18);
    await expect(gatilho(b)).toHaveText(/ 15, .* – .* 18, /);
    await limpar(b);
    await vazio(b, "Pick a date range");
  });

  test("sem valor no começo: escolhe 14, depois 21, e o undefined limpa", async ({page}) => {
    const b = bloco(page, "indefinido");
    await escolher(page, b, 14);
    await escolher(page, b, 21);
    await limpar(b);
    await expect(app(b)).toHaveText("undefined");
    await vazio(b, "Pick a date", "undefined");
    await escolher(page, b, 9);
    await expect(gatilho(b)).toHaveText(/ 9, /);
    await limpar(b);
    await vazio(b, "Pick a date", "undefined");
  });
});

test("o formulário do DatePicker escreve o ano com quatro algarismos", async ({page}) => {
  expect(await enviado(bloco(page, "antigo"))).toBe("0026-12-15");
});

// ── O 29 DE FEVEREIRO (a auditoria do item 12) ──────────────────────────────────────────────────────────────────────────
// Ao digitar o "2" de 2024 o ano vale 2 por um instante, e o dia descia para 28 e não voltava: 29/02/2024 gravava 28/02.
const parte = (b: Locator, tipo: "day" | "month" | "year") => b.locator(`[data-type="${tipo}"]`);
const escondido = (b: Locator) => b.locator('input[type="hidden"][name="data"]');
async function digitar(page: Page, b: Locator, tipo: "day" | "month" | "year", digitos: string) {
  await parte(b, tipo).evaluate((el: HTMLElement) => el.focus());
  await page.keyboard.type(digitos);
}
/** Dia e mês na ordem da língua, cada um na sua parte. */
async function diaEMes(page: Page, b: Locator, locale: string, d: string, m: string) {
  for (const [tipo, valor] of locale === "pt-BR" ? [["day", d], ["month", m]] as const : [["month", m], ["day", d]] as const) {
    await digitar(page, b, tipo, valor);
  }
}
/** Tecla por tecla no ano: o dia na tela, o que o formulário tem e o que o app recebeu por último. */
async function anoPorTecla(page: Page, b: Locator, digitos: string) {
  const dias: string[] = [], formulario: string[] = [], recebidos: string[] = [];
  await parte(b, "year").evaluate((el: HTMLElement) => el.focus());
  for (const d of digitos) {
    await page.keyboard.press(d);
    dias.push((await parte(b, "day").textContent()) ?? "");
    formulario.push(await escondido(b).inputValue());
    recebidos.push(((await app(b).textContent()) ?? "").split(" ").at(-1) ?? "");
  }
  return {dias, formulario, recebidos};
}

for (const locale of ["pt-BR", "en-US"]) {
  for (const nome of ["controlado", "solto"]) {
    test.describe(`29 de fevereiro · ${locale} · ${nome}`, () => {
      test.beforeEach(async ({page}) => { await page.goto(`${BANCO}?locale=${locale}`, {waitUntil: "networkidle"}); });

      test("29/02/2024 fica 29, e o dia não troca de número enquanto se digita o ano", async ({page}) => {
        const b = bloco(page, nome);
        await diaEMes(page, b, locale, "29", "02");
        const r = await anoPorTecla(page, b, "2024");
        expect(r.dias).toEqual(["29", "29", "29", "29"]);
        // o app e o formulário: sempre uma data que existe, com o ano da tela (o 20 e o 2024 são bissextos)
        expect(r.formulario).toEqual(["0002-02-28", "0020-02-29", "0202-02-28", "2024-02-29"]);
        expect(r.recebidos).toEqual(["2-2-28", "20-2-29", "202-2-28", "2024-2-29"]);
        await parte(b, "year").blur();
        await expect(parte(b, "day")).toHaveText("29");
        expect(await enviado(b)).toBe("2024-02-29");
      });

      test("29/02/2023 termina em 28, só quando o ano fica completo", async ({page}) => {
        const b = bloco(page, nome);
        await diaEMes(page, b, locale, "29", "02");
        const r = await anoPorTecla(page, b, "2023");
        expect(r.dias).toEqual(["29", "29", "29", "28"]);
        expect(r.recebidos.at(-1)).toBe("2023-2-28");
        expect(await enviado(b)).toBe("2023-02-28");
      });

      for (const [ano2, dia, iso] of [["24", "29", "0024-02-29"], ["23", "28", "0023-02-28"]] as const) {
        test(`"${ano2}" e sair do campo: o dia é ${dia}`, async ({page}) => {
          const b = bloco(page, nome);
          await diaEMes(page, b, locale, "29", "02");
          const r = await anoPorTecla(page, b, ano2);
          expect(r.dias).toEqual(["29", "29"]);
          await parte(b, "year").blur();
          await expect(parte(b, "day")).toHaveText(dia);
          await expect(app(b)).toHaveText(new RegExp(`${Number(ano2)}-2-${dia}$`));
          expect(await enviado(b)).toBe(iso);
        });
      }

      test("31/02/2024 termina em 29", async ({page}) => {
        const b = bloco(page, nome);
        // o dia antes do mês (a ordem contrária está em "POR CIMA de uma data")
        await digitar(page, b, "day", "31");
        await digitar(page, b, "month", "02");
        const r = await anoPorTecla(page, b, "2024");
        expect(r.dias).toEqual(["31", "31", "31", "29"]);
        expect(r.recebidos.at(-1)).toBe("2024-2-29");
        expect(await enviado(b)).toBe("2024-02-29");
      });

      test("apagar um algarismo do ano também não troca o dia", async ({page}) => {
        const b = bloco(page, nome);
        await diaEMes(page, b, locale, "29", "02");
        await digitar(page, b, "year", "202");
        await page.keyboard.press("Backspace");
        await expect(parte(b, "year")).toHaveText("0020");
        await page.keyboard.type("24");
        await expect(parte(b, "year")).toHaveText("2024");
        await expect(parte(b, "day")).toHaveText("29");
        expect(await enviado(b)).toBe("2024-02-29");
      });

      test("as setas no ano e no mês continuam como eram", async ({page}) => {
        const b = bloco(page, nome);
        await diaEMes(page, b, locale, "29", "02");
        await digitar(page, b, "year", "2024");
        await page.keyboard.press("ArrowUp");
        await expect(parte(b, "day")).toHaveText("28");
        await page.keyboard.press("ArrowDown");
        await expect(parte(b, "day")).toHaveText("28");
        await expect(app(b)).toHaveText(/2024-2-28$/);
        await digitar(page, b, "day", "29");
        await parte(b, "month").evaluate((el: HTMLElement) => el.focus());
        await page.keyboard.press("ArrowDown");
        await expect(app(b)).toHaveText(/2024-1-29$/);
      });
    });
  }
}

test.describe("29 de fevereiro · o valor que vem do app", () => {
  test("um valor novo manda, mesmo com o ano ainda em digitação", async ({page}) => {
    await page.goto(`${BANCO}?locale=pt-BR`, {waitUntil: "networkidle"});
    const b = bloco(page, "controlado");
    await diaEMes(page, b, "pt-BR", "29", "02");
    await digitar(page, b, "year", "20");
    await page.waitForTimeout(100); // troca colada na tecla parece resposta dela (50 ms)
    await b.getByRole("button", {name: "Other record"}).click();
    await expect(b.locator(".date-field-value")).toHaveText(["15", "03", "2010"]);
    await expect(parte(b, "year")).toBeFocused();
    expect(await enviado(b)).toBe("2010-03-15");
  });
});

// Com o ano primeiro (ja-JP), completar o ano leva o foco ao mês no mesmo toque de tecla: a saída do ano não pode desfazer
// o que o último algarismo acabou de fazer.
for (const nome of ["controlado", "solto"]) {
  test(`29 de fevereiro · ano primeiro (ja-JP) · ${nome}: trocar o ano de uma data pronta`, async ({page}) => {
    await page.goto(`${BANCO}?locale=ja-JP`, {waitUntil: "networkidle"});
    const b = bloco(page, nome);
    await digitar(page, b, "year", "2024");
    await digitar(page, b, "month", "02");
    await digitar(page, b, "day", "29");
    await digitar(page, b, "year", "2028");
    await expect(parte(b, "month")).toBeFocused();
    await expect(parte(b, "day")).toHaveText("29");
    expect(await enviado(b)).toBe("2028-02-29");
    await digitar(page, b, "year", "2023");
    await expect(parte(b, "day")).toHaveText("28");
    await expect(parte(b, "year")).toHaveText("2023");
    expect(await enviado(b)).toBe("2023-02-28");
  });
}

// ── A HORA QUE SE LIMPA ────────────────────────────────────────────────────────────────────────────────────────────────
test("DatePicker de hora: o app limpa com null", async ({page}) => {
  const b = bloco(page, "hora");
  for (const [h, m] of [["09", "45"], ["11", "05"]]) {
    await b.locator('[data-type="hour"]').evaluate((el: HTMLElement) => el.focus());
    await page.keyboard.type(`${h}${m}a`);
    await expect(app(b)).toHaveText(`${Number(h)}:${Number(m)}`);
    await limpar(b);
    await expect(app(b)).toHaveText("null");
    await expect(b.locator(".date-field-segment[data-placeholder]")).toHaveCount(3);
    expect(await enviado(b)).toBe("");
  }
});

// ── POR CIMA DE UMA DATA (a revisão do item 12) ─────────────────────────────────────────────────────────────────────────
// O máximo do dia vinha do mês que ainda estava na tela: por cima de 15/04, digitar 31/05 gravava 10/05. A varredura digita
// TODAS as datas de 2028 (bissexto) por cima de três datas, com as teclas simuladas dentro da página.
type Data3 = [number, number, number];
const BASES: Data3[] = [[2026, 4, 15], [2026, 2, 10], [2026, 12, 31]];
for (const locale of ["pt-BR", "en-US"]) {
  test(`varredura: todas as datas de 2028 por cima de 15/04, 10/02 e 31/12 · ${locale}`, async ({page}) => {
    test.setTimeout(600_000);
    await page.goto(`${BANCO}?varredura&locale=${locale}`, {waitUntil: "networkidle"});
    const erradas = await page.evaluate(async ({bases, diaPrimeiro}) => {
      const volta = () => new Promise<void>((ok) => { const c = new MessageChannel(); c.port1.onmessage = () => ok(); c.port2.postMessage(0); });
      const dois = (n: number) => String(n).padStart(2, "0");
      const erradas: string[] = [];
      for (const controlado of [true, false]) {
        for (const [ba, bm, bd] of bases) {
          for (let d = new Date(2028, 0, 1); d.getFullYear() === 2028; d.setDate(d.getDate() + 1)) {
            const [a, m, dia] = [d.getFullYear(), d.getMonth() + 1, d.getDate()];
            window.sobre(ba, bm, bd, controlado);
            await volta();
            const alvo = document.querySelector('[data-teste="alvo"]')!;
            alvo.querySelector<HTMLElement>(`[data-type="${diaPrimeiro ? "day" : "month"}"]`)!.focus();
            await volta();
            const teclas = (diaPrimeiro ? dois(dia) + dois(m) : dois(m) + dois(dia)) + a;
            for (const key of teclas) {
              document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", {key, bubbles: true, cancelable: true}));
              await volta();
            }
            const parte = (t: string) => alvo.querySelector(`[data-type="${t}"]`)!.textContent;
            const tem = `${parte("day")}/${parte("month")}/${parte("year")} app ${alvo.querySelector("output")!.textContent} form ${alvo.querySelector<HTMLInputElement>('input[type="hidden"]')!.value}`;
            const certo = `${dois(dia)}/${dois(m)}/${a} app ${a}-${m}-${dia} form ${a}-${dois(m)}-${dois(dia)}`;
            if (tem !== certo) erradas.push(`${controlado ? "controlado" : "solto"} sobre ${bd}/${bm}: ${dois(dia)}/${dois(m)} deu ${tem}`);
          }
        }
      }
      return erradas;
    }, {bases: BASES, diaPrimeiro: locale === "pt-BR"});
    expect(erradas.slice(0, 6), `${erradas.length} datas erradas`).toEqual([]);
    expect(erradas.length).toBe(0);
  });
}

test.describe("enquanto se digita, a tela guarda o que foi escrito", () => {
  test.beforeEach(async ({page}) => { await page.goto(`${BANCO}?locale=en-US`, {waitUntil: "networkidle"}); });

  test("en-US, 02 31 2024 em sequência termina em 29/02/2024", async ({page}) => {
    const b = bloco(page, "solto");
    await parte(b, "month").evaluate((el: HTMLElement) => el.focus());
    await page.keyboard.type("02312024");
    await expect(b.locator(".date-field-value")).toHaveText(["02", "29", "2024"]);
    expect(await enviado(b)).toBe("2024-02-29");
  });

  test("o dia só se acerta ao sair do CAMPO; o app recebe o que existe e o leitor de tela o máximo do mês", async ({page}) => {
    const b = bloco(page, "solto");
    await parte(b, "month").evaluate((el: HTMLElement) => el.focus());
    await page.keyboard.type("04152026");
    await digitar(page, b, "day", "31");
    await expect(parte(b, "day")).toHaveText("31");
    await expect(parte(b, "day")).toHaveAttribute("aria-valuemax", "30");
    await expect(app(b)).toHaveText(/2026-4-30$/);
    await expect(escondido(b)).toHaveValue("2026-04-30");
    // andar entre as partes não é sair
    await parte(b, "day").evaluate((el: HTMLElement) => el.focus());
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowLeft");
    await expect(parte(b, "day")).toHaveText("31");
    await parte(b, "day").blur();
    await expect(parte(b, "day")).toHaveText("30");
  });

  test("a primeira seta acerta o dia, contando do máximo do mês", async ({page}) => {
    const b = bloco(page, "solto");
    await parte(b, "month").evaluate((el: HTMLElement) => el.focus());
    await page.keyboard.type("04152026");
    await digitar(page, b, "day", "31");
    // o foco segue no campo (no ano): o dia continua o que se escreveu até a seta
    await parte(b, "day").evaluate((el: HTMLElement) => el.focus());
    await expect(parte(b, "day")).toHaveText("31");
    await page.keyboard.press("ArrowDown");
    await expect(parte(b, "day")).toHaveText("30");
    await expect(app(b)).toHaveText(/2026-4-30$/);
  });
});

test.describe("o app começa sem valor: uma memória só", () => {
  test.beforeEach(async ({page}) => { await page.goto(`${BANCO}?locale=pt-BR`, {waitUntil: "networkidle"}); });

  test("DateField: 29/02/2024 fica 29, e o limpar com undefined limpa", async ({page}) => {
    const b = bloco(page, "sem-valor");
    await parte(b, "day").evaluate((el: HTMLElement) => el.focus());
    await page.keyboard.type("29022024");
    await expect(b.locator(".date-field-value")).toHaveText(["29", "02", "2024"]);
    await limpar(b);
    await expect(app(b)).toHaveText("undefined");
    await expect(b.locator(".date-field-value")).toHaveText(["––", "––", "––––"]);
    expect(await enviado(b)).toBe("");
  });

  test("TimeField: o limpar com undefined limpa", async ({page}) => {
    const b = bloco(page, "hora-sem-valor");
    await b.locator('[data-type="hour"]').evaluate((el: HTMLElement) => el.focus());
    await page.keyboard.type("0945a");
    await b.locator('[data-type="minute"]').evaluate((el: HTMLElement) => el.focus());
    await page.keyboard.press("ArrowUp");
    await limpar(b);
    await expect(app(b)).toHaveText("undefined");
    await expect(b.locator(".date-field-value")).toHaveText(["––", "––", "––"]);
    expect(await enviado(b)).toBe("");
  });
});

test("outro registro carregando ao lado (Suspense): o campo mostra o registro novo", async ({page}) => {
  await page.goto(BANCO, {waitUntil: "networkidle"});
  const b = bloco(page, "registro");
  await expect(b.locator('[data-teste="detalhe"]')).toHaveText("record 1");
  await b.getByRole("button", {name: "Next record"}).click();
  await expect(b.locator('[data-teste="detalhe"]')).toHaveText("record 2");
  await expect(bloco(page, "registro-data").locator(".date-field-value")).toHaveText(["08", "20", "2027"]);
  await expect(bloco(page, "registro-data").locator('input[type="hidden"]')).toHaveValue("2027-08-20");
  await expect(bloco(page, "registro-hora").locator(".date-field-value")).toHaveText(["06", "30", "PM"]);
  await expect(bloco(page, "registro-hora").locator('input[type="hidden"]')).toHaveValue("18:30");
});

test("o app troca o valor com o foco no ano: o que se digitava recomeça", async ({page}) => {
  await page.goto(BANCO, {waitUntil: "networkidle"});
  const b = bloco(page, "controlado");
  await mesEDia(page, b);
  await page.keyboard.type("20");
  await page.waitForTimeout(100); // troca colada na tecla parece resposta dela (50 ms)
  await b.getByRole("button", {name: "Other record"}).click();
  await expect(ano(b)).toHaveText("2010");
  expect(await digitarAno(page, b, "2025")).toEqual(["0002", "0020", "0202", "2025"]);
  expect(await enviado(b)).toBe("2025-03-15");
});

test("o app que soma 1900 por conta própria: o ano digitado não recomeça a cada resposta dele", async ({page}) => {
  await page.goto(BANCO, {waitUntil: "networkidle"});
  const b = bloco(page, "soma1900");
  await mesEDia(page, b);
  await page.keyboard.type("2026");
  await expect(ano(b)).toHaveText("2026");
  expect(await enviado(b)).toBe("2026-12-15");
});

test("zero à esquerda e Backspace: o zero é vazio, nunca o ano 0", async ({page}) => {
  await page.goto(BANCO, {waitUntil: "networkidle"});
  const b = bloco(page, "solto");
  await mesEDia(page, b);
  await page.keyboard.type("02");
  await page.keyboard.press("Backspace");
  await expect(ano(b)).toHaveText("––––");
  await expect(app(b)).toHaveText("2-12-15 null");
  expect(await enviado(b)).toBe("");
});

test("DatePicker de hora: com uma parte apagada, o null do app limpa tudo", async ({page}) => {
  await page.goto(BANCO, {waitUntil: "networkidle"});
  const b = bloco(page, "hora");
  await b.locator('[data-type="hour"]').evaluate((el: HTMLElement) => el.focus());
  await page.keyboard.type("0945a");
  await b.locator('[data-type="hour"]').evaluate((el: HTMLElement) => el.focus());
  await page.keyboard.press("Backspace");
  await limpar(b);
  await expect(app(b)).toHaveText("null");
  await expect(b.locator(".date-field-segment[data-placeholder]")).toHaveCount(3);
});

// ── `undefined` DEPOIS DE UM VALOR é o app limpando, como o `null` ──────────────────────────────────────────────────────
const semHora = async (b: Locator) => {
  await expect(b.locator(".date-field-value")).toHaveText(["––", "––", "––"]);
  expect(await enviado(b)).toBe("");
};

test.describe("undefined depois de um valor limpa", () => {
  test("DateField que começa com data", async ({page}) => {
    const b = bloco(page, "u-data");
    await limpar(b);
    await expect(app(b)).toHaveText("undefined");
    await expect(b.locator(".date-field-value")).toHaveText(["––", "––", "––––"]);
    expect(await enviado(b)).toBe("");
  });

  test("TimeField que começa com hora", async ({page}) => {
    const b = bloco(page, "u-hora");
    await limpar(b);
    await expect(app(b)).toHaveText("undefined");
    await semHora(b);
  });

  test("DatePicker de data que começa com data", async ({page}) => {
    const b = bloco(page, "u-dia");
    await limpar(b);
    await vazio(b, "Pick a date", "undefined");
    await escolher(page, b, 14);
    await expect(gatilho(b)).toHaveText(/ 14, /);
    await limpar(b);
    await vazio(b, "Pick a date", "undefined");
  });

  test("DatePicker de intervalo que começa com datas", async ({page}) => {
    const b = bloco(page, "u-trecho");
    await limpar(b);
    await vazio(b, "Pick a date range", "undefined");
    await escolher(page, b, 15, 18);
    await limpar(b);
    await vazio(b, "Pick a date range", "undefined");
  });

  test("DatePicker de hora que começa com hora", async ({page}) => {
    const b = bloco(page, "u-relogio");
    await limpar(b);
    await expect(app(b)).toHaveText("undefined");
    await semHora(b);
  });

  test("DatePicker de intervalo que começa sem valor", async ({page}) => {
    const b = bloco(page, "u-trecho-vazio");
    await escolher(page, b, 14, 18);
    await escolher(page, b, 21, 23);
    await limpar(b);
    await vazio(b, "Pick a date range", "undefined");
  });

  test("DatePicker de hora que começa sem valor", async ({page}) => {
    const b = bloco(page, "u-relogio-vazio");
    await b.locator('[data-type="hour"]').evaluate((el: HTMLElement) => el.focus());
    await page.keyboard.type("0945a");
    await expect(app(b)).toHaveText("9:45");
    await limpar(b);
    await semHora(b);
  });

  // o `onChange={(d) => setData(d ?? undefined)}`: apagar uma parte manda `undefined`, e o resto fica na tela
  test("apagar uma parte não limpa as outras, mesmo com o app devolvendo undefined", async ({page}) => {
    const data = bloco(page, "u-data");
    await data.locator('[data-type="day"]').evaluate((el: HTMLElement) => el.focus());
    await page.keyboard.press("Backspace");
    await expect(app(data)).toHaveText("undefined");
    await expect(data.locator(".date-field-value")).toHaveText(["12", "––", "2026"]);
    await page.keyboard.type("21");
    await expect(app(data)).toHaveText("2026-12-21");
    const hora = bloco(page, "u-hora");
    await hora.locator('[data-type="minute"]').evaluate((el: HTMLElement) => el.focus());
    await page.keyboard.press("Backspace");
    await expect(app(hora)).toHaveText("undefined");
    await expect(hora.locator(".date-field-value")).toHaveText(["09", "––", "AM"]);
  });
});

test("desligada, a data não vai no envio nativo do formulário", async ({page}) => {
  const nomes = await page.locator('form[data-teste="desligado"]').evaluate((f) => [...new FormData(f as HTMLFormElement).keys()]);
  expect(nomes).toEqual(["ligado-campo-data", "ligado-campo-hora", "ligado-data", "ligado-intervalo", "ligado-hora"]);
});
