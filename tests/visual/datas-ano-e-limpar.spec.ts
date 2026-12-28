// O ANO CERTO E A DATA QUE SE LIMPA (o item 12 da verificação da 1.0, 27/12/2026) — medido no navegador, tecla por tecla, no
// banco `apps/keyboard-probe/datas.html`: a tela, o que o app recebe e o que o formulário envia.
// Provado contra o defeito: com o pacote de antes, "26" virava 1926 (no controlado, na tela também), a tela pulava por 1902 e
// 1920 enquanto se digitava 2026, a seta no ano vazio dava 0001 ou 9999 e o formulário do `DatePicker` escrevia o ano 26 sem
// os zeros. Os casos do `null` e do `undefined` passam antes e depois: o que faltava no `null` era o TIPO (a sonda
// `tests/unit/tipos-web/datepicker-vazio.tsx`), e o `undefined` fica como era.
import {expect, test, type Locator, type Page} from "@playwright/test";

const BANCO = "/apps/keyboard-probe/out/datas.html";
const bloco = (page: Page, nome: string) => page.locator(`[data-teste="${nome}"]`);
const app = (b: Locator) => b.locator('[data-teste="app"]');
const enviado = async (b: Locator) => {
  await b.getByRole("button", {name: "Send"}).click();
  return b.locator('[data-teste="enviado"]').textContent();
};
const ano = (b: Locator) => b.locator('[data-type="year"]');

/** Digita mês e dia (a ordem do inglês) e deixa o foco no ano. */
async function mesEDia(page: Page, b: Locator) {
  await b.locator('[data-type="month"]').focus();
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
        await ano(b).focus();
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
  for (const n of dias) await dia(page, n).click();
  await expect(page.getByRole("dialog")).toBeHidden();
}
async function vazio(b: Locator, frase: string) {
  await expect(gatilho(b)).toHaveText(frase);
  await expect(app(b)).toHaveText("null");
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

  test("undefined continua como era: a peça guarda a escolha feita nela", async ({page}) => {
    const b = bloco(page, "indefinido");
    await escolher(page, b, 14);
    await limpar(b);
    await expect(app(b)).toHaveText("undefined");
    await expect(gatilho(b)).toHaveText(/ 14, /);
  });
});

test("o formulário do DatePicker escreve o ano com quatro algarismos", async ({page}) => {
  expect(await enviado(bloco(page, "antigo"))).toBe("0026-12-15");
});
