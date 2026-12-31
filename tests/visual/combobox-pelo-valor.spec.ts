// O `Combobox` E O `MultiCombobox` PELO VALOR (item 9 da verificação de 27/12/2026) — medido no navegador, no banco
// `apps/keyboard-probe/combobox.html`. Com o pacote de antes reprovam: a lista recriada (a mesma opção vira duas
// etiquetas), a escolha salva (nada marcado), o nome do campo com a lista aberta, a etiqueta dentro de `Tabs`, `Table` e
// `DataGrid` (o clique não abria) e o Esc com a lista fechada (apagava as escolhas).
import {expect, test, type Locator, type Page} from "@playwright/test";

const BANCO = "/apps/keyboard-probe/out/combobox.html";

async function abrir(page: Page, caso: string) {
  const erros: string[] = [];
  // "ResizeObserver loop…" não é erro do código: é o navegador dizendo que deixou uma medida para o quadro seguinte (o WebKit o
  // entrega como erro da página).
  page.on("pageerror", (e) => { if (!e.message.startsWith("ResizeObserver loop")) erros.push(e.message); });
  await page.goto(`${BANCO}?caso=${caso}`, {waitUntil: "networkidle"});
  return erros;
}
const no = (page: Page, nome: string) => page.locator(`[data-teste="${nome}"]`);
const campo = (onde: Locator) => onde.getByRole("combobox");
const etiquetas = (onde: Locator) => onde.locator(".combobox-chip");
const nomesDasEtiquetas = async (onde: Locator) => (await etiquetas(onde).allTextContents()).map((t) => t.trim());
const opcao = (page: Page, nome: string) => page.getByRole("option", {name: nome, exact: true});
/** Abre a lista pelo botão da seta (o jeito que não depende do que se está provando). */
async function abrirLista(onde: Locator) {
  await onde.getByRole("button", {name: "Open list"}).click();
  await expect(campo(onde)).toHaveAttribute("aria-expanded", "true");
}
/** Fecha com o Esc e espera a lista sair da tela, para a próxima não achar a opção antiga. */
async function fechar(page: Page, onde: Locator) {
  await campo(onde).press("Escape");
  await expect(page.locator(".combobox-popup")).toHaveCount(0);
}
const valores = (page: Page) => page.evaluate(() => (window as unknown as {__valores: {valor: unknown; daLista: boolean}[]}).__valores);
const redesenhar = (page: Page) => page.evaluate(() => (window as unknown as {__redesenha(): void}).__redesenha());

for (const caso of ["fixa", "recriada", "servidor"]) {
  test(`${caso}: a escolhida aparece marcada, clicar de novo desmarca e não há etiqueta repetida`, async ({page}) => {
    const erros = await abrir(page, caso);
    const um = no(page, "um"), varios = no(page, "varios");

    await abrirLista(varios);
    await opcao(page, "Alfa").click();
    await expect(etiquetas(varios)).toHaveText(["Alfa"]);
    await expect(opcao(page, "Alfa")).toHaveAttribute("aria-selected", "true");
    await opcao(page, "Alfa").click();
    await expect(etiquetas(varios)).toHaveCount(0);
    await opcao(page, "Alfa").click();
    await opcao(page, "Beta").click();
    await expect(etiquetas(varios)).toHaveText(["Alfa", "Beta"]);
    await fechar(page, varios);
    await abrirLista(varios);
    for (const n of ["Alfa", "Beta"]) await expect(opcao(page, n)).toHaveAttribute("aria-selected", "true");
    await expect(opcao(page, "Gama")).toHaveAttribute("aria-selected", "false");
    await fechar(page, varios);

    await abrirLista(um);
    await opcao(page, "Beta").click();
    await expect(campo(um)).toHaveValue("Beta");
    await abrirLista(um);
    await expect(opcao(page, "Beta")).toHaveAttribute("aria-selected", "true");
    await expect(opcao(page, "Beta").locator(".combobox-check > *")).toHaveCount(1);
    await fechar(page, um);

    // o app recebe o objeto DA LISTA, como sempre
    expect((await valores(page)).every((v) => v.daLista)).toBe(true);
    expect((await valores(page)).at(-1)).toEqual({valor: "beta", daLista: true});
    expect(erros).toEqual([]);
  });
}

test("servidor: marca, busca outra coisa e desmarca pela busca", async ({page}) => {
  await abrir(page, "servidor");
  const varios = no(page, "varios");
  await abrirLista(varios);
  await opcao(page, "Alfa").click();
  await campo(varios).pressSequentially("gam");
  await expect(opcao(page, "Gama")).toBeVisible();
  await expect(opcao(page, "Alfa")).toHaveCount(0);
  await opcao(page, "Gama").click();
  await expect(etiquetas(varios)).toHaveText(["Alfa", "Gama"]);
  await campo(varios).pressSequentially("alf");
  await expect(opcao(page, "Alfa")).toHaveAttribute("aria-selected", "true");
  await opcao(page, "Alfa").click();
  await expect(etiquetas(varios)).toHaveText(["Gama"]);
});

test("escolha salva com rótulo antigo, lista que chega depois: aparece marcada e o campo mostra o texto do app", async ({page}) => {
  const erros = await abrir(page, "salva");
  const um = no(page, "um"), varios = no(page, "varios");
  await redesenhar(page); // a lista chega
  await expect(campo(um)).toHaveValue("Beta (old)");
  await expect(etiquetas(varios)).toHaveText(["Beta (old)"]);
  await abrirLista(um);
  await expect(opcao(page, "Beta")).toHaveAttribute("aria-selected", "true");
  await fechar(page, um);
  await abrirLista(varios);
  await expect(opcao(page, "Beta")).toHaveAttribute("aria-selected", "true");
  await opcao(page, "Beta").click();
  await expect(etiquetas(varios)).toHaveCount(0);
  await fechar(page, varios);
  await no(page, "um").page().getByRole("button", {name: "Clear from app"}).click();
  await expect(campo(um)).toHaveValue("");

  // sem estado no app (`defaultValue` com outro objeto): marcada, e o formulário leva o `value`
  const solto = no(page, "solto");
  await solto.getByRole("button", {name: "Send"}).click();
  expect(await page.evaluate(() => (window as unknown as {__form: unknown}).__form)).toEqual([["um", "gama"], ["varios", "alfa"]]);
  await abrirLista(solto.locator(".field").nth(1));
  await expect(opcao(page, "Alfa")).toHaveAttribute("aria-selected", "true");
  await opcao(page, "Alfa").click();
  await expect(etiquetas(solto)).toHaveCount(0);
  expect(erros).toEqual([]);
});

test("a escolha escrita na linha não apaga o que a pessoa digita quando a busca responde", async ({page}) => {
  await abrir(page, "linha");
  const um = no(page, "um");
  await expect(campo(um)).toHaveValue("Alfa");
  await campo(um).click();
  await campo(um).press("ControlOrMeta+a");
  await campo(um).pressSequentially("bet", {delay: 120}); // cada resposta chega (60 ms) antes da letra seguinte
  await page.waitForTimeout(300);
  await expect(campo(um)).toHaveValue("bet");
  await redesenhar(page);
  await expect(campo(um)).toHaveValue("bet");
  await opcao(page, "Beta").click();
  await expect(campo(um)).toHaveValue("Beta");
  await expect(no(page, "escolhido")).toHaveText("beta");
});

test("o app que recusa a escolha escrita na linha: o campo volta a mostrar a dele", async ({page}) => {
  await abrir(page, "linha&recusa=1");
  const um = no(page, "um");
  await abrirLista(um);
  await opcao(page, "Beta").click();
  await expect(campo(um)).toHaveValue("Alfa");
  await expect(no(page, "escolhido")).toHaveText("alfa");
});

test("o app que recusa o campo vazio: a pessoa apaga tudo e digita de novo sem o texto antigo voltar", async ({page}) => {
  await abrir(page, "linha&recusa=1&local=1"); // sem busca no servidor: quem filtra é a peça
  const um = no(page, "um");
  await campo(um).click();
  await campo(um).press("ControlOrMeta+a");
  await campo(um).press("Delete"); // o motor manda `null`; o app recusa e redesenha a mesma escolha
  await page.waitForTimeout(200);
  await expect(campo(um)).toHaveValue("");
  await campo(um).pressSequentially("be", {delay: 80});
  await expect(campo(um)).toHaveValue("be");
  await page.mouse.click(5, 5); // saiu sem escolher: o campo volta à escolha do app
  await expect(campo(um)).toHaveValue("Alfa");
});

test("o mesmo `value` em dois grupos é uma opção só, e o `value` vazio também se escolhe", async ({page}) => {
  const erros = await abrir(page, "grupos");
  const varios = no(page, "varios");
  await abrirLista(varios);
  const alfas = opcao(page, "Alfa");
  await alfas.first().click();
  await expect(etiquetas(varios)).toHaveText(["Alfa"]);
  await expect(alfas.first()).toHaveAttribute("aria-selected", "true");
  await expect(alfas.last()).toHaveAttribute("aria-selected", "true");
  await alfas.last().click();
  await expect(etiquetas(varios)).toHaveCount(0);
  await opcao(page, "Nothing").click();
  await expect(etiquetas(varios)).toHaveText(["Nothing"]);
  await opcao(page, "Nothing").click();
  await expect(etiquetas(varios)).toHaveCount(0);
  expect(erros).toEqual([]);
});

/** O nome que o navegador calcula (a árvore de acessibilidade do Chromium, e não a conta do Playwright). */
async function nomeNaArvore(page: Page, seletor: string): Promise<string> {
  const sessao = await page.context().newCDPSession(page);
  const {root} = await sessao.send("DOM.getDocument", {depth: -1});
  const {nodeId} = await sessao.send("DOM.querySelector", {nodeId: root.nodeId, selector: seletor});
  const {nodes} = await sessao.send("Accessibility.getPartialAXTree", {nodeId, fetchRelatives: false});
  await sessao.detach();
  return String(nodes[0]?.name?.value ?? "");
}

const NOMES_ESPERADOS: [string, string][] = [
  ["um-label", "Own label"], ["um-field", "Field name"], ["um-field-name", "Field with name"], ["um-arialabel", "Aria wins"],
  ["um-labelledby", "Outside name"], ["um-proprio-em-field", "Own in named field"], ["um-ambos", "Aria over label"], ["um-labelledby-label", "Outside name"],
  ["varios-label", "Own label"], ["varios-field", "Field name"], ["varios-field-name", "Field with name"],
  ["varios-arialabel", "Aria wins"], ["varios-labelledby", "Outside name"], ["varios-etiqueta", "With chips"],
];
test("o campo tem o nome com a lista fechada e com ela aberta", async ({page, browserName}) => {
  test.skip(browserName !== "chromium", "a árvore de acessibilidade se lê pelo CDP");
  await abrir(page, "nomes");
  const lidos: Record<string, string[]> = {};
  for (const [caso] of NOMES_ESPERADOS) {
    const onde = no(page, caso);
    const seletor = `[data-teste="${caso}"] [role="combobox"]`;
    const fechada = await nomeNaArvore(page, seletor);
    await abrirLista(onde);
    const aberta = await nomeNaArvore(page, seletor);
    await fechar(page, onde);
    lidos[caso] = [fechada, aberta];
  }
  expect(lidos).toEqual(Object.fromEntries(NOMES_ESPERADOS.map(([c, n]) => [c, [n, n]])));
});

test("clicar no rótulo continua levando o foco ao campo", async ({page}) => {
  await abrir(page, "nomes");
  await no(page, "varios-field").locator("label").click();
  await expect(campo(no(page, "varios-field"))).toBeFocused();
});

for (const onde of ["solta", "aba", "tabela", "grade"]) {
  test(`etiqueta (${onde}): o clique no texto abre a lista, outro clique não fecha e o "x" só tira`, async ({page}) => {
    const erros = await abrir(page, "etiquetas");
    const caixa = no(page, onde);
    await etiquetas(caixa).getByText("Alfa").click();
    await expect(campo(caixa)).toHaveAttribute("aria-expanded", "true");
    await expect(campo(caixa)).toBeFocused();
    await etiquetas(caixa).getByText("Alfa").click();
    await page.waitForTimeout(300);
    await expect(campo(caixa)).toHaveAttribute("aria-expanded", "true");
    await expect(campo(caixa)).toBeFocused();
    await fechar(page, caixa);
    await caixa.getByRole("button", {name: "Remove Alfa"}).click();
    await expect(etiquetas(caixa)).toHaveCount(0);
    await expect(campo(caixa)).toHaveAttribute("aria-expanded", "false");
    expect(erros).toEqual([]);
  });
}

test("o `MultiCombobox` continua abrindo e fechando por todos os caminhos, e o desligado não abre pela etiqueta", async ({page}) => {
  const erros = await abrir(page, "etiquetas");
  const caixa = no(page, "solta");
  const aberta = () => expect(campo(caixa)).toHaveAttribute("aria-expanded", "true");
  const fechada = () => expect(campo(caixa)).toHaveAttribute("aria-expanded", "false");
  await campo(caixa).click(); await aberta();
  await campo(caixa).press("Tab"); await fechada();
  await campo(caixa).focus(); await campo(caixa).press("ArrowDown"); await aberta();
  await campo(caixa).press("ArrowDown"); await campo(caixa).press("Enter");
  await expect(etiquetas(caixa)).toHaveCount(2);
  await fechar(page, caixa); await fechada();
  await campo(caixa).pressSequentially("be"); await aberta();
  await page.mouse.click(5, 5); await fechada();
  // com a lista aberta o motor esconde a seta do leitor de tela: ela se acha pelo atributo, e não pelo nome
  await caixa.locator('button[aria-label="Open list"]').click(); await aberta();
  await caixa.locator('button[aria-label="Open list"]').click(); await fechada();
  // o teclado nas etiquetas: seta para a esquerda entra nelas, seta para baixo abre
  await campo(caixa).focus();
  await campo(caixa).press("ArrowLeft");
  await page.keyboard.press("ArrowDown"); await aberta();
  await fechar(page, caixa);
  // o botão "Clear" tira todas
  await caixa.getByRole("button", {name: "Clear selection"}).click();
  await expect(etiquetas(caixa)).toHaveCount(0);

  const off = no(page, "desligada");
  await etiquetas(off).getByText("Alfa").click({force: true});
  await page.waitForTimeout(300);
  await expect(campo(off)).toHaveAttribute("aria-expanded", "false");
  await expect(etiquetas(off)).toHaveCount(1);
  expect(erros).toEqual([]);
});

test.describe("no toque", () => {
  test.use({hasTouch: true});
  for (const onde of ["solta", "aba", "tabela", "grade"]) {
    test(`etiqueta (${onde}): o toque no texto abre a lista`, async ({page}) => {
      await abrir(page, "etiquetas");
      const caixa = no(page, onde);
      // na ponta do texto: no meio de uma etiqueta curta o Chromium puxa o dedo para o "x" vizinho (já era assim)
      const tocar = () => etiquetas(caixa).tap({position: {x: 6, y: 14}});
      await tocar();
      await expect(campo(caixa)).toHaveAttribute("aria-expanded", "true");
      await expect(etiquetas(caixa)).toHaveCount(1);
      await tocar();
      await page.waitForTimeout(300);
      await expect(campo(caixa)).toHaveAttribute("aria-expanded", "true");
      await expect(etiquetas(caixa)).toHaveCount(1);
    });
  }
});

test("Esc no `Dialog`: a lista aberta só fecha; fechada, não apaga e o Esc fecha a janela", async ({page}) => {
  const erros = await abrir(page, "esc");
  const janela = page.getByRole("dialog");
  const caixa = no(page, "dialogo");
  await abrirLista(caixa);
  await campo(caixa).press("Escape");
  await expect(campo(caixa)).toHaveAttribute("aria-expanded", "false");
  await expect(janela).toBeVisible();
  await expect(etiquetas(caixa)).toHaveText(["Alfa", "Beta"]);
  await expect(page.locator(".combobox-popup")).toHaveCount(0);
  await campo(caixa).press("Escape");
  await expect(janela).toHaveCount(0);
  expect(await valores(page)).toEqual([]);
  expect(erros).toEqual([]);
});

test("Esc na `DataGrid`: o seletor de colunas e o filtro ficam como estavam", async ({page}) => {
  const erros = await abrir(page, "esc");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const grade = no(page, "grade");
  const seletor = grade.locator(".field").filter({has: page.getByRole("combobox", {name: "Columns"})});
  await abrirLista(seletor);
  await campo(seletor).press("Escape");
  await expect(page.locator(".combobox-popup")).toHaveCount(0);
  await campo(seletor).press("Escape");
  await expect(etiquetas(seletor)).toHaveText(["Name", "Code"]);
  await expect(grade.getByRole("columnheader", {name: "Code"}).first()).toBeVisible();

  const filtro = grade.locator(".field").filter({has: page.getByRole("combobox", {name: "Name filter"})});
  await abrirLista(filtro);
  await page.getByRole("option", {name: /^Analyst/}).click();
  await fechar(page, filtro);
  await expect(grade.getByRole("gridcell", {name: "Messenger"})).toHaveCount(0);
  await campo(filtro).press("Escape");
  await expect(etiquetas(filtro)).toHaveCount(1);
  await expect(grade.getByRole("gridcell", {name: "Messenger"})).toHaveCount(0);
  // e o foco volta à célula do filtro (a regra da grade: o Esc num campo de dentro volta à célula)
  await expect(grade.locator(":focus").filter({has: page.getByRole("combobox", {name: "Name filter"})})).toHaveCount(1);
  expect(erros).toEqual([]);
});
