// O `name` DO `Field` COM TODO CONTROLE (item 8 da verificação de 27/12/2026) — medido no navegador, no banco
// `apps/keyboard-probe/formulario.html`: um `Form` com um `Field` com `name` para cada controle. Cada prova reprova com o
// pacote de antes: o `Select` quebrava e não fechava, a caixa e a chave chegavam "on" sem marcar, data, hora e grupos
// chegavam `undefined` (e a data quebrava ao digitar), e com `hint` a frase do servidor sumia do leitor de tela.
import {expect, test, type Locator, type Page} from "@playwright/test";

const BANCO = "/apps/keyboard-probe/out/formulario.html";

/** Abre o banco e junta os erros de página. */
async function abrir(page: Page, q = "") {
  const erros: string[] = [];
  page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(`${BANCO}${q}`, {waitUntil: "networkidle"});
  await expect(page.locator('[data-teste="input"]')).toBeVisible();
  return erros;
}
async function enviar(page: Page): Promise<Record<string, unknown>> {
  const antes = await page.evaluate(() => (window as unknown as {__envios?: string[]}).__envios?.length ?? 0);
  await page.getByRole("button", {name: "Send"}).click();
  await page.waitForFunction((n) => ((window as unknown as {__envios?: string[]}).__envios?.length ?? 0) > n, antes);
  return JSON.parse(await page.evaluate(() => (window as unknown as {__envios: string[]}).__envios.at(-1)!));
}
const no = (page: Page, nome: string) => page.locator(`[data-teste="${nome}"]`);
/** Abre o `Select` e escolhe "Rio" na lista DELE (a de outro pode ainda estar saindo da tela). */
async function escolherRio(page: Page, gatilho: Locator) {
  await gatilho.click();
  await expect(gatilho).toHaveAttribute("aria-expanded", "true");
  const lista = await gatilho.getAttribute("aria-controls");
  await page.locator(`[id="${lista}"]`).getByRole("option", {name: "Rio"}).click();
}
// o campo invisível da caixa e do rádio cobre o rótulo inteiro: clica-se no rótulo, como a pessoa
const opcao = (page: Page, campo: string, nome: string) => no(page, campo).locator("label").filter({hasText: new RegExp(`^${nome}$`)});

// Os que o motor lê (texto, número, combobox) continuam como estavam; os demais passam a chegar com o valor real.
const DE_PARTIDA = {
  input: "ana", textarea: "oi", senha: "s3", busca: "rua", numero: "3", otp: "1234", faixa: "40", deslizante: "30",
  cor: "#ff0000", combo: "apple", multi: ["banana"],
  select: "sp", selectControlado: "sp", selectVazio: "",
  caixa: false, caixaMarcada: true, caixaValor: false, chave: false, chaveLigada: true,
  data: "2026-12-27", dataVazia: "", hora: "14:30", horaVazia: "",
  escolheData: "2026-12-27", escolheDataVazia: "", intervalo: "2026-12-27/2026-12-30", escolheHora: "09:05",
  radio: "b", radioVazio: null, grupo: ["x"], grupoVazio: [],
  comDica: "x", selectDica: "sp", arquivo: "__undefined__", comboDica: "", multiDica: [],
};

test("sem mexer, o envio traz o valor de cada controle, e o desligado não vai", async ({page}) => {
  const erros = await abrir(page);
  const enviado = await enviar(page);
  // `null` do Combobox sem escolha é o que o motor entrega: confere-se só que a chave veio vazia
  expect(["", null]).toContain(enviado.comboDica);
  expect({...enviado, comboDica: ""}).toEqual(DE_PARTIDA);
  for (const n of ["desligadaCaixa", "desligadaData", "desligadoRadio", "desligadoGrupo"]) expect(Object.keys(enviado)).not.toContain(n);
  expect(erros).toEqual([]);
});

test("marcar, desmarcar, escolher e apagar: o envio acompanha, sem exceção", async ({page}) => {
  const erros = await abrir(page);
  await no(page, "input").locator("input").fill("bia");
  await no(page, "numero").locator(".number-field-increment").click();
  await no(page, "faixa").locator("input").fill("55");
  await no(page, "deslizante").locator("input").focus();
  await page.keyboard.press("ArrowRight");
  await no(page, "cor").locator("input").first().fill("#00ff00");
  await no(page, "cor").locator("input").first().press("Tab");
  await no(page, "combo").locator("input").first().click();
  await page.getByRole("option", {name: "Cherry"}).click();
  await no(page, "multi").locator("input").first().click();
  await page.getByRole("option", {name: "Cherry"}).click();
  await page.keyboard.press("Escape");

  // o `Select` escolhe e FECHA, com `defaultValue` e com `value`
  for (const n of ["select", "selectControlado", "selectVazio"]) {
    const gatilho = no(page, n).locator("button.select-trigger");
    await escolherRio(page, gatilho);
    await expect(gatilho).toHaveAttribute("aria-expanded", "false");
    await expect(gatilho).toContainText("Rio");
  }

  for (const n of ["caixa", "caixaMarcada", "caixaValor"]) await no(page, n).locator("label.checkbox").click();
  for (const n of ["chave", "chaveLigada"]) await no(page, n).locator("label.switch").click();

  await no(page, "dataVazia").locator("[data-type=month]").focus();
  await page.keyboard.type("03152027");
  await no(page, "data").locator("[data-type=year]").focus();
  await page.keyboard.press("Backspace"); // falta o ano: o campo volta a ficar vazio
  await no(page, "horaVazia").locator("[data-type=hour]").focus();
  await page.keyboard.type("0930a");
  await no(page, "escolheData").locator("button.select-trigger").click();
  await page.locator(".date-picker-popover").getByRole("button", {name: /December 15/}).click();
  await expect(page.locator(".date-picker-popover")).toHaveCount(0);

  await opcao(page, "radio", "A").click();
  await opcao(page, "radioVazio", "A2").click();
  await opcao(page, "grupo", "Y").click(); // x, y
  await opcao(page, "grupo", "X").click(); // y
  await opcao(page, "grupo", "X").click(); // y, x — a ordem da escolha, como no motor
  await opcao(page, "grupoVazio", "Y2").click();

  const enviado = await enviar(page);
  expect(enviado).toMatchObject({
    input: "bia", numero: 4, faixa: "55", deslizante: 31, cor: "#00ff00", combo: "cherry", multi: ["banana", "cherry"],
    select: "rj", selectControlado: "rj", selectVazio: "rj",
    caixa: true, caixaMarcada: false, caixaValor: true, chave: true, chaveLigada: false,
    data: "", dataVazia: "2027-03-15", horaVazia: "09:30", escolheData: "2026-12-15",
    radio: "a", radioVazio: "a", grupo: ["y", "x"], grupoVazio: ["y"],
  });
  expect(erros).toEqual([]);
});

/** O nó que recebe o foco: o inválido, o texto descrito nele e (para os campos por partes e os grupos) o do grupo. */
const lerFoco = (page: Page, nome: string) => no(page, nome).evaluate((c) => {
  const foco = c.querySelector('input:not([type=hidden]):not([aria-hidden=true]), textarea, button.select-trigger, [role=spinbutton]')!;
  const texto = (el: Element | null) => (el?.getAttribute("aria-describedby") ?? "").split(" ").filter(Boolean)
    .map((i) => document.getElementById(i)?.textContent ?? "").join("|");
  const grupo = c.querySelector('[role=radiogroup], .checkbox-group, .date-field');
  return {invalido: foco.getAttribute("aria-invalid"), texto: texto(foco),
    grupoInvalido: grupo?.getAttribute("aria-invalid") ?? null, grupoTexto: texto(grupo)};
});

test("o erro do servidor chega ao nó que recebe o foco, com `aria-invalid` e a frase", async ({page}) => {
  await abrir(page, "?erros=1");
  const simples = ["input", "textarea", "senha", "busca", "numero", "otp", "faixa", "deslizante", "cor", "combo", "multi",
    "select", "selectControlado", "selectVazio", "caixa", "caixaMarcada", "caixaValor", "chave", "chaveLigada",
    "escolheData", "escolheDataVazia", "intervalo", "comDica", "selectDica", "arquivo", "comboDica", "multiDica"];
  for (const n of simples) {
    const r = await lerFoco(page, n);
    expect.soft(r.invalido, `${n}: aria-invalid`).toBe("true");
    expect.soft(r.texto, `${n}: frase`).toContain(`server: ${n}`);
  }
  // com `hint`/`description`, a dica vem antes e a frase do servidor continua lida
  expect((await lerFoco(page, "comDica")).texto).toBe("Help here|More help|server: comDica");
  // data e hora por partes: cada parte é inválida e a frase é do GRUPO das partes
  for (const n of ["data", "dataVazia", "hora", "horaVazia", "escolheHora"]) {
    const r = await lerFoco(page, n);
    expect.soft(r.invalido, `${n}: aria-invalid da parte`).toBe("true");
    expect.soft(r.grupoTexto, `${n}: frase`).toContain(`server: ${n}`);
  }
  // rádios e grupo de caixas: o inválido é do grupo; a frase chega também à opção que recebe o foco
  for (const n of ["radio", "radioVazio", "grupo", "grupoVazio"]) {
    const r = await lerFoco(page, n);
    expect.soft(r.grupoInvalido, `${n}: aria-invalid do grupo`).toBe("true");
    expect.soft(r.texto, `${n}: frase na opção`).toContain(`server: ${n}`);
    expect.soft(r.grupoTexto, `${n}: frase no grupo`).toContain(`server: ${n}`);
  }
});

test("mudar o campo apaga o erro do servidor, e o formulário volta a enviar", async ({page}) => {
  const campos = ["select", "caixa", "chave", "data", "horaVazia", "escolheData", "radio", "grupo"];
  const erros = await abrir(page, `?erros=${campos.join(",")}`);
  for (const n of campos) await expect(no(page, n).locator(".field-error"), n).toHaveText(`server: ${n}`);

  await escolherRio(page, no(page, "select").locator("button.select-trigger"));
  await no(page, "caixa").locator("label.checkbox").click();
  await no(page, "chave").locator("label.switch").click();
  await no(page, "data").locator("[data-type=day]").focus();
  await page.keyboard.press("ArrowUp");
  await no(page, "horaVazia").locator("[data-type=hour]").focus();
  await page.keyboard.type("0930a");
  await no(page, "escolheData").locator("button.select-trigger").click();
  await page.locator(".date-picker-popover").getByRole("button", {name: /December 15/}).click();
  await opcao(page, "radio", "A").click();
  await opcao(page, "grupo", "Y").click();

  for (const n of campos) await expect(no(page, n).locator(".field-error"), n).toHaveCount(0);
  expect(await enviar(page)).toMatchObject({select: "rj", caixa: true, radio: "a", grupo: ["x", "y"]});
  expect(erros).toEqual([]);
});

test("escolher um arquivo num `Field` com `name` não quebra", async ({page}) => {
  const erros = await abrir(page);
  await no(page, "arquivo").locator("input[type=file]").setInputFiles({name: "a.txt", mimeType: "text/plain", buffer: Buffer.from("x")});
  await expect(no(page, "arquivo").getByText("a.txt", {exact: true})).toBeVisible();
  expect(erros).toEqual([]);
});
