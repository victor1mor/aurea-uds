// OS CASOS DA AUDITORIA DO ITEM 8 (27 e 28/12/2026), no banco `apps/keyboard-probe/formulario.html?caso=…`. Quase todas
// reprovam no conserto que as antecedeu; as demais guardam o que já funcionava, para o conserto seguinte não o tirar.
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

test("11: a frase que já estava lá quando o formulário abriu segura o envio, e a conferência a cada tecla também", async ({page}) => {
  await abrir(page, "desde-a-abertura");
  const send = page.getByRole("button", {name: "Send"});
  const recusa = async () => { await send.click(); await page.waitForTimeout(400); expect(await envios(page)).toBe(0); };
  await recusa(); // sem mexer em nada
  await no(page, "cor").locator("input").fill("abcd"); // ainda curto: a mesma frase desde a abertura
  await opcao(page, "plano", "c").click();
  await expect(no(page, "cor").locator(".field-error")).toHaveText("Too short");
  await recusa();
  await no(page, "cor").locator("input").fill("abcde");
  await opcao(page, "plano", "b").click();
  await expect(no(page, "plano").locator(".field-error")).toHaveText("Pick c");
  await recusa();
  await opcao(page, "plano", "c").click();
  expect(await enviar(page)).toEqual({cor: "abcde", plano: "c"});
});

// ── A terceira volta da auditoria (28/12/2026): o foco, as frases e o gesto, como na publicada ─────────────────────

for (const modo of ["estado", "linha"]) {
  test(`toda recusa que chega depois de um envio leva o foco ao campo com erro (${modo})`, async ({page}) => {
    await abrir(page, "recusa", `&modo=${modo}&erros=mail,mail,mail,fone`);
    const mail = no(page, "mail").locator("input"), fone = no(page, "fone").locator("input");
    const send = page.getByRole("button", {name: "Send"});
    const recusado = async (n: number, campo: typeof mail) => { await expect.poll(() => envios(page)).toBe(n); await expect(campo).toBeFocused(); };
    await send.click();
    await recusado(1, mail);
    await mail.fill("b");
    await send.click();
    await expect(no(page, "mail").locator(".field-error")).toHaveText("server: mail");
    await recusado(2, mail);
    await send.click(); // sem mexer: a mesma frase de novo
    await page.waitForTimeout(300);
    await recusado(3, mail);
    await send.click(); // sem mexer, e a recusa passa para outro campo
    await expect(no(page, "fone").locator(".field-error")).toHaveText("server: fone");
    await recusado(4, fone);
  });
}

// A recusa que troca de campo a cada envio: o foco vai ao campo da frase NOVA, e não ao da que ainda está saindo da tela (28/12/2026: com a
// espera de um passo só, ia ao campo velho perto de metade das vezes).
test("a recusa que passa de um campo a outro leva o foco ao campo novo, todas as vezes", async ({page}) => {
  const alvos = ["mail", "fone", "mail", "fone", "mail", "fone", "mail", "fone", "mail", "fone"];
  await abrir(page, "recusa", `&modo=estado&erros=${alvos.join(",")}`);
  const foi: string[] = [];
  for (const alvo of alvos) {
    await page.getByRole("button", {name: "Send"}).click();
    await expect(no(page, alvo).locator(".field-error")).toHaveText(`server: ${alvo}`);
    await page.waitForTimeout(400);
    foi.push(await page.evaluate(() => (document.activeElement as HTMLInputElement).name));
  }
  expect(foi).toEqual(alvos);
});

for (const modo of ["estado", "linha"]) {
  test(`o envio que o formulário segura não apaga as frases do servidor (${modo})`, async ({page}) => {
    await abrir(page, "recusa", `&modo=${modo}&erros=mail%2Bfone`);
    const send = page.getByRole("button", {name: "Send"});
    const frase = (n: string) => no(page, n).locator(".field-error");
    await send.click();
    await expect(frase("fone")).toHaveText("server: fone");
    await no(page, "nome").locator("input").fill("");
    await send.click();
    await page.waitForTimeout(300);
    expect(await envios(page)).toBe(1);
    await expect(no(page, "nome").locator("input")).toBeFocused();
    await expect(frase("mail")).toHaveText("server: mail");
    await expect(frase("fone")).toHaveText("server: fone");
    await expect(no(page, "mail").locator("input")).toHaveAttribute("aria-invalid", "true");
    await no(page, "nome").locator("input").fill("Bia");
    await send.click();
    await expect.poll(() => envios(page)).toBe(2);
  });
}

const centro = async (alvo: Locator, fx = 0.5) => { const b = (await alvo.boundingBox())!; return {x: b.x + b.width * fx, y: b.y + b.height / 2}; };
const arrastarDevagar = async (page: Page, de: {x: number; y: number}, dx: number) => {
  await page.mouse.move(de.x, de.y);
  await page.mouse.down();
  for (let i = 1; i <= 5; i++) { await page.waitForTimeout(60); await page.mouse.move(de.x + (dx * i) / 5, de.y); }
  await page.waitForTimeout(150);
  await page.mouse.up();
};
const trilha = (page: Page) => no(page, "x").locator(".slider-control, .slider-track").first();
const GESTOS: [string, string, (page: Page) => Promise<unknown>][] = [
  ["`Slider`, clique na trilha", "&peca=desliza", async (page) => { const p = await centro(trilha(page), 0.85); await page.mouse.click(p.x, p.y); }],
  ["`Slider`, arrastado devagar", "&peca=desliza", async (page) => arrastarDevagar(page, await centro(no(page, "x").locator(".slider-thumb")), 120)],
  ["`Slider` embrulhado pelo app", "&peca=embrulhado", async (page) => arrastarDevagar(page, await centro(no(page, "x").locator(".slider-thumb")), 120)],
  ["`Slider`, com a conferência num efeito", "&peca=desliza&modo=efeito", async (page) => arrastarDevagar(page, await centro(no(page, "x").locator(".slider-thumb")), 120)],
  ["`Slider`, arrastado com o dedo", "&peca=desliza", async (page) => {
    const {x, y} = await centro(no(page, "x").locator(".slider-thumb"));
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Input.dispatchTouchEvent", {type: "touchStart", touchPoints: [{x, y}]});
    for (let i = 1; i <= 5; i++) { await page.waitForTimeout(60); await cdp.send("Input.dispatchTouchEvent", {type: "touchMove", touchPoints: [{x: x + i * 24, y}]}); }
    await cdp.send("Input.dispatchTouchEvent", {type: "touchEnd", touchPoints: []});
  }],
  ["a área de cor do `ColorPicker`, arrastada", "&peca=cor", async (page) => {
    await no(page, "x").locator("button.color-picker-trigger").click();
    const area = page.locator(".color-picker-popover .color-area").first();
    await page.waitForTimeout(400);
    await arrastarDevagar(page, await centro(area, 0.6), -60);
    await page.keyboard.press("Escape");
  }],
  ["`NumberField`, o botão de somar segurado", "&peca=numero", async (page) => {
    const p = await centro(no(page, "x").locator("button").last());
    await page.mouse.move(p.x, p.y);
    await page.mouse.down();
    await page.waitForTimeout(900);
    await page.mouse.up();
  }],
  ["`FileInput`, um arquivo solto na área", "&peca=arquivo", async (page) => {
    const dados = await page.evaluateHandle(() => { const d = new DataTransfer(); d.items.add(new File(["x"], "a.txt", {type: "text/plain"})); return d; });
    await no(page, "x").locator(".dropzone").dispatchEvent("drop", {dataTransfer: dados});
  }],
];
for (const [titulo, consulta, gesto] of GESTOS) {
  test(`a frase que o app mostra depois de um envio bom segura o próximo: ${titulo}`, async ({page, browserName}) => {
    test.skip(browserName !== "chromium" && titulo.includes("com o dedo"), "o arrasto do dedo se faz pelo CDP, que só o Chromium tem");
    await abrir(page, "gesto", consulta);
    await enviar(page);
    await gesto(page);
    await expect(no(page, "x").locator(".field-error")).toHaveText("Not allowed");
    await page.waitForTimeout(400); // o que se prova é um envio que NÃO acontece
    await page.getByRole("button", {name: "Send"}).click();
    await page.waitForTimeout(400);
    expect(await envios(page)).toBe(1);
  });
}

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
      await expect(erro).toHaveCount(valor === "Natal" && consulta.includes("servidor=linha") ? 1 : 0);
      expect((await enviar(page)).cidade).toBe(valor);
      if (consulta.includes("atraso")) await no(page, "outro").locator("input").fill(`durante ${valor}`);
      await expect(erro).toHaveText("server: cidade");
      await page.waitForTimeout(900); // a resposta já chegou: a frase continua
      await expect(erro).toHaveText("server: cidade");
    }
    // apagada pela pessoa: em estado ela fica apagada; escrita na linha, o app continua a mandá-la
    await no(page, "cidade").locator("input").fill("Olinda");
    await no(page, "outro").locator("input").fill("depois");
    await page.getByRole("button", {name: "Redraw"}).click();
    await expect(erro).toHaveCount(consulta.includes("servidor=linha") ? 1 : 0);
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

// ── A segunda volta da auditoria (28/12/2026), comparada com a versão publicada ─────────────────────────────────────

const DOS_EMBRULHOS = {
  input: "txt", texto: "area", senha: "pw", busca: "find", numero: 1234, codigo: "123", faixa: 40, desliza: 30,
  desliza2: [20, 60], cor: "#ff0000", seletor: "#00ff00", combo: "apple", multi: ["banana"], entrada: "g", preco: "10",
  caixa: true, chave: false, radio: null, radios: "a", caixas: ["x"],
};

test("toda peça embrulhada pelo app, repassando as props, entrega o que está na tela, antes e depois de mexer", async ({page}) => {
  const erros = await abrir(page, "embrulhos");
  expect(await enviar(page)).toEqual(DOS_EMBRULHOS);
  const campo = (n: string) => no(page, n).locator("input:not([type=hidden]):not([aria-hidden=true]), textarea").first();
  for (const [n, v] of [["input", "novo"], ["texto", "linha"], ["senha", "outra"], ["busca", "q"], ["entrada", "h"]] as const) await campo(n).fill(v);
  await no(page, "preco").locator(".input-group > input:not([aria-hidden=true])").fill("20");
  await campo("numero").fill("7");
  await campo("numero").press("Tab");
  await campo("codigo").click();
  await page.keyboard.type("456");
  await no(page, "faixa").locator("input").fill("41");
  await no(page, "desliza").locator("input[type=range]").focus();
  await page.keyboard.press("ArrowRight");
  await campo("cor").fill("#112233");
  await campo("cor").press("Tab");
  await no(page, "seletor").locator("button.color-picker-trigger").click();
  await page.locator(".color-picker-popover input[type=range]").first().focus();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Escape");
  await campo("combo").click();
  await campo("combo").fill("Ban");
  await page.getByRole("option", {name: "Banana"}).click();
  await campo("multi").click();
  await page.getByRole("option", {name: "Apple"}).click();
  await page.keyboard.press("Escape");
  await no(page, "caixa").locator("label.checkbox").click();
  await no(page, "chave").locator("label.switch").click();
  await no(page, "radio").locator("label.radio").click();
  await opcao(page, "radios", "rb").click();
  await opcao(page, "caixas", "gx").click();
  const depois = await enviar(page);
  expect(depois.seletor).not.toBe("#00ff00");
  expect({...depois, seletor: ""}).toEqual({input: "novo", texto: "linha", senha: "outra", busca: "q", numero: 7, codigo: "456",
    faixa: 41, desliza: 31, desliza2: [20, 60], cor: "#112233", seletor: "", combo: "banana", multi: ["banana", "apple"],
    entrada: "h", preco: "20", caixa: false, chave: true, radio: "v", radios: "b", caixas: []});
  expect(erros).toEqual([]);
});

test("com vários campos dentro, na dica ou no rótulo, vale o campo do controle; opção desligada não conta", async ({page}) => {
  const erros = await abrir(page, "juntas");
  expect(await enviar(page)).toEqual({telefone: "999", endereco: "Main St", etiquetas: "a,b", outro: "o", rotulo: true,
    moeda: "10", dica: "main", dataDica: "2026-12-27", radioDesligado: null, caixaDesligada: ["x"]});
  expect(erros).toEqual([]);
});

test("`CheckboxGroup` embrulhado, com o `value` do app num texto: o formulário envia", async ({page}) => {
  const erros = await abrir(page, "grupo-texto");
  expect(await enviar(page)).toEqual({dias: ["mon"]});
  expect(erros).toEqual([]);
});

test("a `ref` que devolve a limpeza (React 19) não derruba a página", async ({page}) => {
  const erros = await abrir(page, "ref-limpeza");
  const marcados = page.locator("[data-ref]");
  await expect(marcados).toHaveCount(4);
  await page.getByRole("button", {name: "Toggle"}).click();
  await expect(page.getByRole("button", {name: "Toggle"})).toBeVisible(); // a página continua lá
  await expect(marcados).toHaveCount(0);
  await page.getByRole("button", {name: "Toggle"}).click();
  await expect(marcados).toHaveCount(4);
  expect(erros).toEqual([]);
});

test("mesmo nome, o segundo desligado: também no combobox, no de vários, no código e no `Select`", async ({page}) => {
  await abrir(page, "mesmo-nome-motor");
  expect(await enviar(page)).toEqual({combo: "apple", multi: ["apple"], codigo: "11", cidade: "sp"});
});

for (const consulta of ["", "&peca=grupo", "&jeito=sem-lista"]) {
  test(`o componente do app que avisa o valor num efeito não entra em laço (${consulta || "lista de dependências"})`, async ({page}) => {
    const erros = await abrir(page, "avisa-no-efeito", consulta);
    await expect(no(page, "meu").locator("input")).toHaveValue("abc");
    await no(page, "meu").locator("input").fill("abcd");
    expect(await enviar(page)).toEqual({meu: "abcd"});
    expect(erros).toEqual([]);
  });
}

test("o aviso que o componente do app faz ao montar não apaga a frase do servidor", async ({page}) => {
  await abrir(page, "avisa-no-efeito", "&erros=meu");
  await page.waitForTimeout(300);
  await expect(no(page, "meu").locator(".field-error")).toHaveText("server: meu");
  await no(page, "meu").locator("input").fill("abcd");
  await expect(no(page, "meu").locator(".field-error")).toHaveCount(0);
});

test("o erro do servidor sai quando a pessoa escolhe um arquivo, arrasta a cor ou marca um grupo", async ({page}) => {
  await abrir(page, "dicas", "&erros=arquivo,data");
  const arquivo = no(page, "arquivo").locator(".field-error");
  await expect(arquivo).toHaveText("server: arquivo");
  await no(page, "arquivo").locator("input[type=file]").setInputFiles({name: "a.txt", mimeType: "text/plain", buffer: Buffer.from("x")});
  await expect(arquivo).toHaveCount(0);
  await no(page, "data").locator("[data-type=month]").click();
  await expect(no(page, "data").locator(".field-error")).toHaveText("server: data"); // só entrar no campo não é mudar
  await page.keyboard.type("03152027");
  await expect(no(page, "data").locator(".field-error")).toHaveCount(0);
});

test("dentro de um `iframe`, a caixa obrigatória embrulhada segura o envio e o arquivo apaga a frase", async ({page}) => {
  const erros = await abrir(page, "quadro", "&erros=arquivo");
  const quadro = page.frameLocator("iframe");
  const frase = quadro.locator('[data-teste="arquivo"] .field-error');
  await expect(frase).toHaveText("server: arquivo");
  await quadro.locator('[data-teste="arquivo"] input[type=file]').setInputFiles({name: "a.txt", mimeType: "text/plain", buffer: Buffer.from("x")});
  await expect(frase).toHaveCount(0);
  await quadro.getByRole("button", {name: "Send"}).click();
  await expect(quadro.locator('[data-teste="obrigatoria"] input')).toHaveAttribute("aria-invalid", "true");
  expect(await envios(page)).toBe(0);
  await quadro.locator('[data-teste="obrigatoria"] label.checkbox').click();
  await quadro.getByRole("button", {name: "Send"}).click();
  await expect.poll(() => envios(page)).toBe(1);
  expect(erros).toEqual([]);
});

test("o erro que o app continua a mandar fica na tela quando o valor muda, no grupo e na caixa como no texto", async ({page}) => {
  await abrir(page, "linha-em-estado");
  await no(page, "nome").locator("input").fill("Bia");
  await no(page, "motivo").locator("input[type=radio]").first().focus(); // pelo teclado, onde a frase sumia
  await page.keyboard.press("ArrowDown");
  await page.waitForTimeout(300);
  await expect(no(page, "motivo").locator(".field-error")).toHaveText("server: motivo");
  await no(page, "aviso").locator("input[type=checkbox]").focus();
  await page.keyboard.press("Space");
  await page.waitForTimeout(300); // o que se prova é o que NÃO acontece depois
  for (const n of ["nome", "motivo", "aviso"]) await expect(no(page, n).locator(".field-error")).toHaveText(`server: ${n}`);
});

test("a conferência do app, no desenho, continua segurando o envio", async ({page}) => {
  await abrir(page, "conferencia");
  await no(page, "senha").locator("input").fill("abc");
  await no(page, "repete").locator("input").pressSequentially("abd");
  await no(page, "repete").locator("input").pressSequentially("e");
  await expect(no(page, "repete").locator(".field-error")).toHaveText("Passwords differ");
  await page.getByRole("button", {name: "Save"}).click();
  await page.waitForTimeout(400);
  expect(await envios(page)).toBe(0);
});

test("a conferência do app num efeito também segura o envio depois de um envio que passou", async ({page}) => {
  await abrir(page, "conferencia", "&modo=efeito");
  const salvar = page.getByRole("button", {name: "Save"});
  await no(page, "senha").locator("input").fill("a");
  await no(page, "repete").locator("input").fill("a");
  await salvar.click();
  await expect.poll(() => envios(page)).toBe(1);
  await no(page, "repete").locator("input").pressSequentially("x");
  await expect(no(page, "repete").locator(".field-error")).toHaveText("Passwords differ");
  await salvar.click();
  await page.waitForTimeout(400);
  expect(await envios(page)).toBe(1);
});

test("`ColorPicker`: abrir a janela não tira a cor do envio, a área muda o valor e o botão lê a frase", async ({page}) => {
  await abrir(page, "cores", "&erros=seletor");
  const botao = no(page, "seletor").locator("button.color-picker-trigger");
  expect(await descricao(botao)).toBe("server: seletor");
  // sem `name`, o `Field` segue como era: o botão não ganha descrição
  await expect(no(page, "sem-nome").locator("button.color-picker-trigger")).not.toHaveAttribute("aria-describedby", /./);
  await abrir(page, "cores"); // sem o erro: a frase de abertura seguraria o envio
  await botao.click();
  await page.keyboard.press("Escape");
  expect((await enviar(page)).seletor).toBe("#00ff00");
  await botao.click();
  await page.locator(".color-picker-popover input[type=range]").first().focus();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Escape");
  const cor = (await enviar(page)).seletor;
  expect(cor).toMatch(/^#[0-9a-f]{6}$/);
  expect(cor).not.toBe("#00ff00");
});
