// OS CASOS DA AUDITORIA DO ITEM 8 (27/12/2026), no banco `apps/keyboard-probe/formulario.html?caso=…` — cada prova
// reprova no commit `f4e58acc3`, o primeiro conserto.
import {expect, test, type Locator, type Page} from "@playwright/test";

const BANCO = "/apps/keyboard-probe/out/formulario.html";
type Mundo = {__envios?: string[]; __avisos?: unknown[][]};

async function abrir(page: Page, caso: string, q = "") {
  const erros: string[] = [];
  page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(`${BANCO}?caso=${caso}${q}`, {waitUntil: "networkidle"});
  return erros;
}
const envios = (page: Page) => page.evaluate(() => (window as unknown as Mundo).__envios?.length ?? 0);
const avisos = (page: Page) => page.evaluate(() => (window as unknown as Mundo).__avisos ?? []);
async function enviar(page: Page): Promise<Record<string, unknown>> {
  const antes = await envios(page);
  await page.getByRole("button", {name: "Send"}).click();
  await expect.poll(() => envios(page), {timeout: 4000}).toBeGreaterThan(antes);
  return JSON.parse(await page.evaluate(() => (window as unknown as Mundo).__envios!.at(-1)!));
}
const no = (page: Page, nome: string) => page.locator(`[data-teste="${nome}"]`);
const opcao = (page: Page, campo: string, nome: string) => no(page, campo).locator("label").filter({hasText: new RegExp(`^${nome}$`)});
/** Os textos que descrevem o nó, na ordem do `aria-describedby`. */
const descricao = (alvo: Locator) => alvo.evaluate((el) => (el.getAttribute("aria-describedby") ?? "").split(" ").filter(Boolean)
  .map((i) => document.getElementById(i)?.textContent ?? "").join("|"));
async function escolher(page: Page, gatilho: Locator, nome: string) {
  await gatilho.click();
  await expect(gatilho).toHaveAttribute("aria-expanded", "true");
  await page.locator(`[id="${await gatilho.getAttribute("aria-controls")}"]`).getByRole("option", {name: nome}).click();
}

test("1: o `Select` recebe o `name` do `Field`, também no evento do `onChange`", async ({page}) => {
  await abrir(page, "nome-do-select");
  await escolher(page, no(page, "cidade").locator("button.select-trigger"), "Rio");
  expect(await avisos(page)).toEqual([["select", "cidade", "rj"]]);
  expect(await enviar(page)).toEqual({cidade: "rj"});
});

for (const [nome, passos, esperado] of [
  ["trocado o grupo (`key` nova)", async (p: Page) => { await opcao(p, "grupo", "Y").click(); await p.getByRole("button", {name: "Swap"}).click(); }, ["z"]],
  ["o grupo sai e volta", async (p: Page) => {
    await opcao(p, "grupo", "X").click(); // desmarca
    await p.getByRole("button", {name: "Remove"}).click();
    await p.getByRole("button", {name: "Bring back"}).click();
  }, ["x"]],
  ["`type=\"reset\"`", async (p: Page) => { await opcao(p, "grupo", "X").click(); await p.getByRole("button", {name: "Reset"}).click(); }, null],
] as const) {
  test(`2: a caixa marcada na tela nunca some do envio — ${nome}`, async ({page}) => {
    await abrir(page, "grupo");
    await passos(page);
    const naTela = await no(page, "grupo").locator("input:checked").evaluateAll((is) => is.map((i) => (i as HTMLInputElement).value));
    if (esperado) expect(naTela).toEqual(esperado);
    expect((await enviar(page)).extras).toEqual(naTela);
  });
}

test("3: o `RadioGroup` com `error` próprio continua inválido com `name`", async ({page}) => {
  await abrir(page, "radio-com-erro");
  await expect(no(page, "radio").locator("[role=radiogroup]")).toHaveAttribute("aria-invalid", "true");
});

test("4: a opção com descrição própria soma a frase do servidor", async ({page}) => {
  await abrir(page, "opcao-descrita", "&erros=plano,extras");
  expect(await descricao(no(page, "radio").locator("input"))).toBe("radio own text|server: plano");
  expect(await descricao(no(page, "grupo").locator("input"))).toBe("box own text|server: extras");
});

test("5: dois `Field` com o mesmo nome, um desligado: o ligado vai", async ({page}) => {
  await abrir(page, "mesmo-nome");
  expect(await enviar(page)).toEqual({doc: "vivo", ok: true});
});

test("6: nenhum controle desligado vai, por prop ou dentro de um `fieldset`", async ({page}) => {
  const erros = await abrir(page, "desligados");
  expect(await enviar(page)).toEqual({vivo: "ok"});
  expect(erros).toEqual([]);
});

test("7: `NumberField`, `Slider` e `Range` entregam sempre número (ou `null`), mexidos ou não", async ({page}) => {
  await abrir(page, "numeros");
  expect(await enviar(page)).toEqual({n: 3, vazio: null, moeda: 9.5, s: 30, s2: [20, 60], f: 40});
  await no(page, "n").locator("input").first().fill("");
  await no(page, "vazio").locator("input").first().fill("7");
  await no(page, "vazio").locator("input").first().press("Tab");
  await no(page, "n").locator("input").first().press("Tab");
  await no(page, "s2").locator("input[type=range]").first().focus();
  await page.keyboard.press("ArrowRight");
  await no(page, "f").locator("input").fill("41");
  expect(await enviar(page)).toEqual({n: null, vazio: 7, moeda: 9.5, s: 30, s2: [21, 60], f: 41});
});

test("8: caixa embrulhada, caixa pura e rádio sozinho nunca chegam marcados sem estar", async ({page}) => {
  await abrir(page, "embrulhados");
  await no(page, "obrigatoria").locator("label.checkbox").click(); // a obrigatória marcada
  expect(await enviar(page)).toEqual({minha: false, chave: false, crua: false, solto: null, obrigatoria: true});
  await no(page, "minha").locator("label.checkbox").click();
  await no(page, "chave").locator("label.switch").click();
  await no(page, "crua").locator("input").check();
  await no(page, "solto").locator("label.radio").click();
  expect(await enviar(page)).toEqual({minha: true, chave: true, crua: true, solto: "v", obrigatoria: true});
});

test("8: a caixa obrigatória embrulhada continua segurando o envio", async ({page}) => {
  await abrir(page, "embrulhados");
  await page.getByRole("button", {name: "Send"}).click();
  await expect(no(page, "obrigatoria").locator("input")).toHaveAttribute("aria-invalid", "true");
  expect(await envios(page)).toBe(0);
});

test("8: o controle de texto, número ou lista embrulhado pelo app entrega o mesmo valor", async ({page}) => {
  const erros = await abrir(page, "meus-controles");
  expect(await enviar(page)).toEqual({campo: "txt", numero: 2, combo: "apple", multi: ["banana"], codigo: "123", comboVazio: "", multiVazio: []});
  expect(erros).toEqual([]);
});

test("8: o grupo, a cor e a entrada embrulhados entregam o que está na tela, e mudar apaga o erro", async ({page}) => {
  const erros = await abrir(page, "meus-grupos", "&erros=radio,grupo,cor,entrada");
  for (const n of ["radio", "grupo", "cor", "entrada"]) await expect(no(page, n).locator(".field-error").last()).toHaveText(`server: ${n}`);
  await opcao(page, "radio", "rb").click();
  await opcao(page, "grupo", "gx").click();
  await no(page, "cor").locator("input:not([type=hidden])").fill("#112233");
  await no(page, "cor").locator("input:not([type=hidden])").press("Tab");
  await no(page, "entrada").locator("input").fill("novo");
  await expect(page.locator(".field-error")).toHaveCount(0);
  // grupo embrulhado: a ordem é a da tela (a de escolha só com o `CheckboxGroup` filho direto)
  expect(await enviar(page)).toEqual({radio: "b", grupo: ["x", "y"], cor: "#112233", seletor: "#00ff00", entrada: "novo"});
  expect(erros).toEqual([]);
});

test("9: o texto do `InputGroup` chega, e digitar com o erro aceso não quebra", async ({page}) => {
  const erros = await abrir(page, "grupo-entrada", "&erros=apelido");
  await expect(no(page, "g").locator(".field-error")).toHaveText("server: apelido");
  await no(page, "g").locator("input").pressSequentially("ana");
  await expect(no(page, "g").locator(".field-error")).toHaveCount(0);
  expect(await enviar(page)).toEqual({apelido: "ana", preco: "10"});
  expect(erros).toEqual([]);
});

test("10: trocar a cor apaga o erro do servidor, e o `ColorPicker` entrega o texto da cor", async ({page}) => {
  const erros = await abrir(page, "cores", "&erros=cor");
  await no(page, "cor").locator("input[type=text], input:not([type])").first().fill("#112233");
  await no(page, "cor").locator("input[type=text], input:not([type])").first().press("Tab");
  await expect(no(page, "cor").locator(".field-error")).toHaveCount(0);
  const enviado = await enviar(page);
  expect(enviado.cor).toBe("#112233");
  expect(enviado.seletor).toBe("#00ff00");
  expect(erros).toEqual([]);
});

test("10: as peças que não são campo não quebram com `name`", async ({page}) => {
  const erros = await abrir(page, "cores");
  await no(page, "segmento").getByRole("radio", {name: "Two"}).click();
  await no(page, "lista").getByRole("option", {name: "Item 2"}).click();
  await no(page, "tags").getByText("Tag 1").click();
  await no(page, "liga").getByRole("button").click();
  await no(page, "area").locator("input[type=range]").first().focus();
  await page.keyboard.press("ArrowRight");
  const enviado = await enviar(page);
  for (const chave of ["area", "lista", "tags", "liga"]) expect(Object.keys(enviado)).not.toContain(chave);
  expect(enviado.segmento).toBe("dois"); // o `SegmentedControl` é um grupo do motor: o valor chega por ele
  await no(page, "seletor").locator("button.color-picker-trigger").click();
  await page.locator(".color-picker-popover label").filter({has: page.locator("input[type=radio]")}).first().click();
  await page.keyboard.press("Escape");
  expect((await enviar(page)).seletor).toBe("#0000ff");
  expect(erros).toEqual([]);
});

test("11: `errors` escrito na linha: depois de mudar o campo, o formulário volta a enviar", async ({page}) => {
  await abrir(page, "na-linha");
  await expect(no(page, "cidade").locator(".field-error")).toHaveText("server: cidade");
  for (const valor of ["Recife", "Natal"]) {
    await no(page, "cidade").locator("input").fill(valor);
    await expect(no(page, "cidade").locator(".field-error")).toHaveCount(0);
    if (valor === "Recife") await page.getByRole("button", {name: "Redraw"}).click(); // sem envio no meio, não reacende
    await expect(no(page, "cidade").locator(".field-error")).toHaveCount(0);
    expect(await enviar(page)).toEqual({cidade: valor, outro: ""});
  }
});

for (const [titulo, consulta] of [
  ["na linha", "&servidor=linha"],
  ["em estado", "&servidor=estado"],
  ["na linha, mexendo noutro campo enquanto ele não responde", "&servidor=linha&atraso=700"],
  ["em estado, mexendo noutro campo enquanto ele não responde", "&servidor=estado&atraso=700"],
  ["na linha, com a tela redesenhada no envio", "&servidor=linha&atraso=700&enviando=1"],
] as const) {
  test(`11: o servidor que recusa duas vezes com a mesma frase a acende nas duas — ${titulo}`, async ({page}) => {
    await abrir(page, "na-linha", consulta);
    const erro = no(page, "cidade").locator(".field-error");
    for (const valor of ["Recife", "Natal"]) {
      await no(page, "cidade").locator("input").fill(valor);
      await expect(erro).toHaveCount(0);
      expect((await enviar(page)).cidade).toBe(valor);
      if (consulta.includes("atraso")) await no(page, "outro").locator("input").fill(`durante ${valor}`);
      await expect(erro).toHaveText("server: cidade");
      await page.waitForTimeout(900); // a resposta já chegou: a frase continua
      await expect(erro).toHaveText("server: cidade");
    }
    // apagada pela pessoa, e sem envio novo, não volta com um redesenho
    await no(page, "cidade").locator("input").fill("Olinda");
    await no(page, "outro").locator("input").fill("depois");
    await page.getByRole("button", {name: "Redraw"}).click();
    await expect(erro).toHaveCount(0);
  });
}

test("6: no envio nativo, o campo escondido do controle desligado não vai", async ({page}) => {
  await abrir(page, "nativo");
  const chaves = (await page.locator("form").evaluate((f) => [...new FormData(f as HTMLFormElement).keys()])).sort();
  expect(chaves).toEqual(["areaOn", "canalOn", "corOn", "seletorOn"]);
});

test("6: no envio nativo, nenhum dos outros controles desligados vai", async ({page}) => {
  await abrir(page, "desligados");
  const chaves = await page.locator("form").evaluate((f) => [...new FormData(f as HTMLFormElement).keys()]);
  // a data e a hora escrevem o campo escondido noutro arquivo (item 10 da mesma verificação)
  expect(chaves.filter((k) => !/^(data|escolha)F?$/.test(k))).toEqual(["vivo"]);
});

test("12 e 15: com `hint`, a dica e a frase do servidor chegam ao nó que recebe o foco", async ({page}) => {
  await abrir(page, "dicas", "&erros=otp,numero,g,data,hora,escolha,arquivo");
  expect(await descricao(no(page, "otp").locator("input").first())).toBe("hint otp|desc otp|server: otp");
  expect(await descricao(no(page, "numero").locator("input").first())).toBe("hint numero|server: numero");
  expect(await descricao(no(page, "g").locator("input"))).toBe("hint g|server: g");
  for (const n of ["data", "hora"]) expect(await descricao(no(page, n).locator(".date-field"))).toBe(`hint ${n}|server: ${n}`);
  expect(await descricao(no(page, "escolha").locator("button.select-trigger"))).toBe("hint escolha|server: escolha");
  expect(await descricao(no(page, "arquivo").locator("input[type=file]"))).toContain("hint arquivo|server: arquivo");
});

test("13: dois filhos, um filho falso ao lado, ou nenhum filho ainda: a página não cai", async ({page}) => {
  const erros = await abrir(page, "filhos");
  await expect(no(page, "dois").locator("input")).toHaveCount(2);
  await expect(no(page, "falso").locator("input")).toHaveCount(1);
  await expect(no(page, "carregando").locator("input")).toHaveCount(0);
  expect(await enviar(page)).toEqual({falso: "um so"});
  await page.getByRole("button", {name: "Load"}).click();
  expect(await enviar(page)).toEqual({falso: "um so", carregando: "chegou"});
  expect(erros).toEqual([]);
});

test("15: o `onChange` e o `onValueChange` do app continuam sendo chamados, e os grupos mantêm o nome", async ({page}) => {
  const erros = await abrir(page, "do-app");
  await expect(page.getByRole("radiogroup", {name: "Radio kind"})).toHaveCount(1);
  await expect(page.getByRole("group", {name: "Group kind"})).toHaveCount(1);
  await no(page, "caixa").locator("label.checkbox").click();
  await opcao(page, "radio", "A").click();
  await opcao(page, "grupo", "X").click();
  await no(page, "data").locator("[data-type=month]").focus();
  await page.keyboard.type("03152027");
  await no(page, "hora").locator("[data-type=hour]").focus();
  await page.keyboard.type("0930a");
  await no(page, "cor").locator("input:not([type=hidden])").fill("#112233");
  await no(page, "cor").locator("input:not([type=hidden])").press("Tab");
  await no(page, "arquivo").locator("input[type=file]").setInputFiles({name: "a.txt", mimeType: "text/plain", buffer: Buffer.from("x")});
  const vistos = new Set((await avisos(page)).map((a) => JSON.stringify(a)));
  for (const a of [["caixa", true], ["radio", "a"], ["opcao"], ["grupo", ["x"]], ["data", 2027], ["hora", "09:30"], ["cor", "#112233"], ["arquivo", 1]]) {
    expect.soft(vistos, JSON.stringify(a)).toContain(JSON.stringify(a));
  }
  expect(erros).toEqual([]);
});
