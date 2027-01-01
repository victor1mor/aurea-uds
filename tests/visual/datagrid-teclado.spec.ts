import {test, expect, type Page} from "@playwright/test";

// Item 14 da prontidão da 1.0 (27/12/2026), com o teclado e o mouse de verdade, no banco
// `apps/keyboard-probe/grade-teclado.html`. Os três defeitos, medidos antes do conserto:
//   • com `filters`, a seta para baixo não saía do cabeçalho, a seta para cima não voltava a ele e a parada de Tab ficava
//     uma linha adiante do foco; com colunas agrupadas, sobravam duas paradas de Tab;
//   • a lista de colunas e o nome da alça mostravam o código da função do `header`;
//   • da direita para a esquerda, as setas e a alça andavam para o lado contrário.
const APP = "/apps/keyboard-probe/out/grade-teclado.html";
const LINHAS = 25;
// nome da forma, quantas linhas de cabeçalho, se tem a linha dos filtros
const FORMAS = [["simples", 1, false], ["filtros", 1, true], ["grupos", 2, false], ["ambos", 2, true]] as const;

async function abrir(p: Page, query: string) {
  await p.setViewportSize({width: 1280, height: 800});
  await p.goto(`${APP}?${query}`, {waitUntil: "networkidle"});
  await expect(p.getByRole("grid")).toBeVisible();
}

/** A célula com o foco (ou que contém o foco): linha, célula, coluna que se vê (soma dos `colSpan`), e o lugar na tela. */
const foco = (p: Page) => p.evaluate(() => {
  const ativo = document.activeElement!;
  const cel = ativo.closest("[role=grid] th, [role=grid] td") as HTMLTableCellElement | null;
  const paradas = document.querySelectorAll('[role=grid] th[tabindex="0"], [role=grid] td[tabindex="0"]');
  if (!cel) return {fora: ativo.textContent ?? "", paradas: paradas.length} as never;
  const linha = cel.parentElement as HTMLTableRowElement;
  let coluna = 0;
  for (const c of Array.from(linha.cells).slice(0, cel.cellIndex)) coluna += c.colSpan;
  const r = cel.getBoundingClientRect();
  return {
    r: linha.rowIndex, c: cel.cellIndex, coluna, span: cel.colSpan, texto: cel.textContent!.trim(), x: Math.round(r.x + r.width / 2),
    celula: ativo === cel, paradas: paradas.length, ehParada: paradas[0] === cel,
  };
}) as Promise<{r: number; c: number; coluna: number; span: number; texto: string; x: number; celula: boolean; paradas: number; ehParada: boolean; fora?: string}>;

/** Uma parada de Tab só, e é a célula onde o foco está. */
async function conferir(p: Page, onde: string) {
  const f = await foco(p);
  expect({paradas: f.paradas, ehParada: f.ehParada}, `${onde} · ${JSON.stringify(f)}`).toEqual({paradas: 1, ehParada: true});
  return f;
}

/** Anda na vertical até o fim, uma linha por vez, sem sair da coluna pedida. */
async function andar(p: Page, tecla: "ArrowDown" | "ArrowUp", vezes: number, coluna: number) {
  let antes = (await foco(p)).r;
  for (let i = 0; i < vezes; i++) {
    await p.keyboard.press(tecla);
    const f = await conferir(p, `${tecla} ${i + 1}`);
    expect(f.r, `${tecla} ${i + 1}: a linha`).toBe(antes + (tecla === "ArrowDown" ? 1 : -1));
    expect(f.coluna <= coluna && coluna < f.coluna + f.span, `${tecla} ${i + 1}: a coluna ${coluna} · ${JSON.stringify(f)}`).toBe(true);
    antes = f.r;
  }
}

for (const dir of ["ltr", "rtl"] as const) {
  const adiante = dir === "rtl" ? "ArrowLeft" : "ArrowRight";

  for (const [forma, cabecalhos, filtros] of FORMAS) {
    const topo = cabecalhos + (filtros ? 1 : 0); // a primeira linha do corpo
    const descidas = topo + LINHAS - 1;

    test(`as setas vão do cabeçalho ao corpo e voltam, com uma parada de Tab · ${forma} · ${dir}`, async ({page: p}) => {
      await abrir(p, `forma=${forma}&dir=${dir}`);
      await expect(p.locator('[role=grid] [tabindex="0"]:is(th,td)')).toHaveCount(1);
      await p.locator("[data-teste=antes]").focus();
      await p.keyboard.press("Tab");
      expect((await conferir(p, "chegada")).r).toBe(0);

      await andar(p, "ArrowDown", descidas, 0);
      await andar(p, "ArrowUp", descidas, 0);

      // a segunda coluna: desce até a folha dela, anda uma adiante, sobe até o topo e desce de volta
      await andar(p, "ArrowDown", topo, 0);
      const antes = await foco(p);
      await p.keyboard.press(adiante);
      const segunda = await conferir(p, adiante);
      expect(segunda.coluna).toBe(1);
      expect(Math.sign(segunda.x - antes.x), "o lado para onde o foco andou").toBe(dir === "rtl" ? -1 : 1);
      await andar(p, "ArrowUp", topo, 1);
      await andar(p, "ArrowDown", topo, 1);
      expect((await foco(p)).texto).toBe("writer");

      // o Tab sai da grade num toque, e o Shift+Tab volta à mesma célula
      const volta = await foco(p);
      await p.keyboard.press("Tab");
      await expect(p.locator("[data-teste=depois]")).toBeFocused();
      await p.keyboard.press("Shift+Tab");
      expect(await conferir(p, "Shift+Tab")).toMatchObject({r: volta.r, c: volta.c});
    });

    test(`ArrowRight anda para a direita e ArrowLeft para a esquerda · ${forma} · ${dir}`, async ({page: p}) => {
      await abrir(p, `forma=${forma}&dir=${dir}`);
      await p.getByRole("gridcell", {name: "reader"}).first().click();
      const meio = await conferir(p, "clique");
      await p.keyboard.press("ArrowRight");
      const direita = await conferir(p, "ArrowRight");
      expect(direita.x).toBeGreaterThan(meio.x);
      await p.keyboard.press("ArrowLeft");
      await p.keyboard.press("ArrowLeft");
      const esquerda = await conferir(p, "ArrowLeft");
      expect(esquerda.x).toBeLessThan(meio.x);
    });

    test(`Page Up, Page Down, Home, End, Ctrl+Home e Ctrl+End · ${forma} · ${dir}`, async ({page: p}) => {
      await abrir(p, `forma=${forma}&dir=${dir}`);
      await p.getByRole("gridcell", {name: "Messenger 1", exact: true}).click();
      const tecla = async (k: string) => { await p.keyboard.press(k); const f = await conferir(p, k); return [f.r, f.c]; };
      const ultima = topo + LINHAS - 1;
      expect(await tecla("PageDown")).toEqual([topo + 10, 0]);
      expect(await tecla("End")).toEqual([topo + 10, 2]);
      expect(await tecla("Home")).toEqual([topo + 10, 0]);
      expect(await tecla("PageUp")).toEqual([topo, 0]);
      expect(await tecla("Control+End")).toEqual([ultima, 2]);
      expect(await tecla("Control+Home")).toEqual([0, 0]);
    });

    if (filtros) test(`os campos de filtro continuam no Tab, e a parada acompanha · ${forma} · ${dir}`, async ({page: p}) => {
      await abrir(p, `forma=${forma}&dir=${dir}`);
      const nome = p.getByRole("textbox", {name: "Filter Name"});
      const tipo = p.getByRole("combobox", {name: "Filter Kind"});
      await p.locator("[data-teste=antes]").focus();
      await p.keyboard.press("Tab");
      await p.keyboard.press("Tab");
      await expect(nome).toBeFocused();
      expect(await conferir(p, "no campo Name")).toMatchObject({r: cabecalhos, c: 0, celula: false});
      // dentro do campo, as setas são dele
      await p.keyboard.press("ArrowDown");
      await expect(nome).toBeFocused();
      await p.keyboard.press("Tab");
      await expect(tipo).toBeFocused();
      expect(await conferir(p, "no campo Kind")).toMatchObject({r: cabecalhos, c: 1});
      // o Esc com a lista aberta fecha a lista e deixa o foco no campo
      await p.keyboard.press("ArrowDown");
      await expect(p.getByRole("listbox")).toBeVisible();
      await p.keyboard.press("Escape");
      await expect(p.getByRole("listbox")).toHaveCount(0);
      await expect(tipo).toBeFocused();
      // com a lista fechada, o Esc volta para a célula, e o Enter entra no campo de novo
      await p.keyboard.press("Escape");
      expect(await conferir(p, "Escape")).toMatchObject({r: cabecalhos, c: 1, celula: true});
      await p.keyboard.press("Enter");
      await expect(tipo).toBeFocused();
      // e do campo se sai da grade pelo Tab
      for (let i = 0; i < 4 && !(await p.locator("[data-teste=depois]").evaluate((b) => b === document.activeElement)); i++) await p.keyboard.press("Tab");
      await expect(p.locator("[data-teste=depois]")).toBeFocused();
    });
  }

  test(`com colunas agrupadas, descer mantém a coluna que se vê · ${dir}`, async ({page: p}) => {
    await abrir(p, `forma=grupos&dir=${dir}`);
    await p.getByRole("columnheader", {name: "Identity"}).click({position: {x: 5, y: 5}});
    await p.keyboard.press(adiante);
    expect((await conferir(p, "sobre Runs")).coluna).toBe(2);
    await p.keyboard.press("ArrowDown");
    expect(await conferir(p, "descida")).toMatchObject({r: 1, coluna: 2});
    expect((await foco(p)).texto).toContain("Runs");
  });

  test(`a alça de largura vai para o lado certo, no teclado e no arrasto · ${dir}`, async ({page: p}) => {
    await abrir(p, `forma=simples&alca=1&dir=${dir}`);
    const alca = p.getByRole("button", {name: "Resize column: Name"});
    const th = alca.locator("xpath=..");
    const largura = () => th.evaluate((e) => ({pedida: parseFloat((e as HTMLElement).style.width), desenhada: e.getBoundingClientRect().width}));
    const fora = dir === "rtl" ? -1 : 1; // para fora da coluna, pela borda onde a alça está
    const [aumenta, diminui] = dir === "rtl" ? ["ArrowLeft", "ArrowRight"] : ["ArrowRight", "ArrowLeft"];
    const inicio = await largura();
    await alca.focus();
    await p.keyboard.press(aumenta);
    expect((await largura()).pedida).toBe(inicio.pedida + 16);
    await p.keyboard.press(diminui);
    expect((await largura()).pedida).toBe(inicio.pedida);
    const c = (await alca.boundingBox())!;
    await p.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
    await p.mouse.down();
    await p.mouse.move(c.x + c.width / 2 + fora * 60, c.y + c.height / 2, {steps: 6});
    await p.mouse.up();
    const fim = await largura();
    expect(fim.pedida).toBe(inicio.pedida + 60);
    expect(fim.desenhada).toBeGreaterThan(inicio.desenhada);
  });
}

test("sem resultado, a seta chega à linha do vazio e volta à mesma coluna", async ({page: p}) => {
  await abrir(p, "forma=filtros");
  await p.getByRole("textbox", {name: "Filter Name"}).fill("zzz");
  await p.getByRole("columnheader", {name: "Kind", exact: true}).click({position: {x: 5, y: 5}});
  await andar(p, "ArrowDown", 1, 1);
  await p.keyboard.press("ArrowDown");
  expect(await conferir(p, "vazio")).toMatchObject({r: 2, c: 0, texto: "No results"});
  await andar(p, "ArrowUp", 2, 1);
});

// Carregando sem linha nenhuma, o corpo são esqueletos, que não recebem o foco: a parada fica no cabeçalho.
test("carregando, a parada de Tab não sai do cabeçalho", async ({page: p}) => {
  await abrir(p, "forma=grupos&carregando=1");
  await p.getByRole("columnheader", {name: "Name", exact: true}).click({position: {x: 5, y: 5}});
  for (const tecla of ["ArrowDown", "PageDown", "Control+End"]) {
    await p.keyboard.press(tecla);
    expect(await conferir(p, tecla)).toMatchObject({r: 1, c: 0});
  }
});

test("o nome da coluna nunca é código: header em texto, senão meta.label, senão o id", async ({page: p}) => {
  await abrir(p, "forma=nomes");
  expect(await p.locator(".datagrid-resizer").evaluateAll((bs) => bs.map((b) => b.getAttribute("aria-label")))).toEqual(
    ["Select row", "Name", "Kind of agent", "runs", "parity", "Details"].map((n) => `Resize column: ${n}`));
  await p.getByRole("combobox", {name: "Columns"}).click();
  expect((await p.getByRole("option").allInnerTexts()).map((t) => t.trim())).toEqual(["Name", "Kind of agent", "runs", "parity"]);
  await expect(p.locator("body")).not.toContainText("=>");
});

// ── A auditoria do item (27/12/2026): o que o primeiro conserto criou e os vizinhos do mesmo teclado ──

const filtro = (p: Page, nome: "Name" | "Kind") => nome === "Name" ? p.getByRole("textbox", {name: "Filter Name"}) : p.getByRole("combobox", {name: "Filter Kind"});
const etiquetas = (p: Page) => p.locator(".datagrid-filters .combobox-chip");
const linhaDosFiltros = (p: Page) => p.evaluate(() => (document.querySelector(".datagrid-filters") as HTMLTableRowElement).rowIndex);
/** Escolhe "reader" no filtro de lista e fecha a lista. */
async function escolher(p: Page) {
  await filtro(p, "Kind").click();
  await p.getByRole("option", {name: /reader/}).click();
  await p.keyboard.press("Escape");
  await expect(p.getByRole("listbox")).toHaveCount(0);
  await expect(etiquetas(p)).toHaveCount(1);
}

for (const toque of [false, true]) test.describe(toque ? "no toque" : "no mouse", () => {
  test.use({hasTouch: toque});
  test(`clicar na etiqueta do filtro abre a lista, e de novo não a fecha · ${toque ? "toque" : "mouse"}`, async ({page: p}) => {
    await abrir(p, "forma=filtros");
    await escolher(p);
    await p.locator("[data-teste=antes]").click();
    const tocar = () => toque ? etiquetas(p).tap({position: {x: 10, y: 10}}) : etiquetas(p).click({position: {x: 10, y: 10}});
    await tocar();
    await expect(p.getByRole("listbox")).toBeVisible();
    await expect(filtro(p, "Kind")).toBeFocused();
    await tocar();
    await p.waitForTimeout(300);
    await expect(p.getByRole("listbox")).toBeVisible();
    await expect(filtro(p, "Kind")).toBeFocused();
    // e a célula continua sendo a parada
    await p.keyboard.press("Escape");
    expect(await conferir(p, "depois do toque")).toMatchObject({c: 1, celula: false});
  });
});

test("o Enter na célula do filtro com valor escolhido vai para o campo, e não para o tirar", async ({page: p}) => {
  await abrir(p, "forma=filtros");
  await escolher(p);
  await p.locator("[data-teste=antes]").click();
  await p.getByRole("columnheader", {name: "Kind", exact: true}).click({position: {x: 5, y: 5}});
  await p.keyboard.press("ArrowDown");
  expect(await conferir(p, "célula do filtro")).toMatchObject({c: 1, celula: true});
  await p.keyboard.press("Enter");
  await expect(filtro(p, "Kind")).toBeFocused();
  await p.keyboard.press("Enter");
  await expect(etiquetas(p)).toHaveCount(1);
});

test("o Esc no filtro de lista não apaga o filtro: fecha a lista, e fechada volta à célula", async ({page: p}) => {
  await abrir(p, "forma=filtros");
  await escolher(p);
  await expect(filtro(p, "Kind")).toBeFocused();
  await p.keyboard.press("ArrowDown");
  await expect(p.getByRole("listbox")).toBeVisible();
  await p.keyboard.press("Escape");
  await expect(p.getByRole("listbox")).toHaveCount(0);
  await expect(filtro(p, "Kind")).toBeFocused();
  await expect(etiquetas(p)).toHaveCount(1);
  await p.keyboard.press("Escape");
  expect(await conferir(p, "Escape")).toMatchObject({c: 1, celula: true});
  await expect(etiquetas(p)).toHaveCount(1);
});

for (const dentro of ["dialog", "drawer"]) test(`o Esc que a grade usa não fecha a janela em volta · ${dentro}`, async ({page: p}) => {
  await abrir(p, `forma=filtros&dentro=${dentro}`);
  const janela = p.getByRole("dialog", {name: "Agents"});
  await filtro(p, "Name").click();
  await p.keyboard.press("Escape");
  expect(await conferir(p, "do campo de texto")).toMatchObject({c: 0, celula: true});
  await p.waitForTimeout(600); // o tempo de uma janela que fecha
  await expect(janela).toBeVisible();
  await escolher(p);
  await expect(janela).toBeVisible();
  await p.keyboard.press("Escape"); // no campo de lista, fechada
  expect(await conferir(p, "do campo de lista")).toMatchObject({c: 1, celula: true});
  await p.waitForTimeout(400);
  await expect(janela).toBeVisible();
  // na célula a grade não usa o Esc, e a janela fecha
  await p.keyboard.press("Escape");
  await expect(janela).toHaveCount(0);
});

test("o filtro de lista de uma coluna dentro de um grupo filtra", async ({page: p}) => {
  await abrir(p, "forma=ambos&estado=1");
  const linhas = p.locator("[role=grid] tbody tr");
  const marcar = async (nome: RegExp) => {
    await filtro(p, "Kind").click();
    await p.getByRole("option", {name: nome}).click();
    await p.keyboard.press("Escape");
    await expect(p.getByRole("listbox")).toHaveCount(0);
  };
  await marcar(/^active/);
  await expect(linhas).toHaveCount(13);
  expect(new Set(await p.locator("[role=grid] tbody td:nth-child(2)").allInnerTexts())).toEqual(new Set(["active"]));
  await marcar(/^inactive/);
  await expect(linhas).toHaveCount(25);
});

test("com grupos, cada alça aparece uma vez, e a do grupo reparte pelas colunas dele", async ({page: p}) => {
  await abrir(p, "forma=grupos&alca=1");
  expect(await p.locator(".datagrid-resizer").evaluateAll((bs) => bs.map((b) => b.getAttribute("aria-label")))).toEqual(
    ["Identity", "Name", "Kind", "Runs"].map((n) => `Resize column: ${n}`));
  await p.getByRole("button", {name: "Resize column: Identity"}).focus();
  await p.keyboard.press("ArrowRight");
  const larguras = () => p.evaluate(() => JSON.parse(document.body.dataset.larguras ?? "{}"));
  expect(await larguras()).toEqual({name: 158, kind: 158});
});

test("a seta que diminui para no mínimo da coluna, o mesmo do arrasto, e nunca aumenta", async ({page: p}) => {
  await abrir(p, "forma=simples&alca=1");
  const alca = p.getByRole("button", {name: "Resize column: Name"});
  // a largura que a coluna TEM (a do cabeçalho), e a que o app recebeu do teclado
  const nome = () => p.locator("thead th").first().evaluate((th) => (th as HTMLElement).style.width);
  const doApp = () => p.evaluate(() => JSON.parse(document.body.dataset.larguras ?? "{}").name);
  await alca.focus();
  for (let i = 0; i < 12; i++) await p.keyboard.press("ArrowLeft");
  expect(await nome()).toBe("20px");
  expect(await doApp()).toBe(20);
  const c = (await alca.boundingBox())!;
  await p.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
  await p.mouse.down();
  // até a beira da janela, e não fora dela: o Firefox de teste não entrega à página o "soltar" de fora da janela, o arrasto
  // continuava e escrevia por cima da seta. A coluna tem 20, e a beira já passa do mínimo dela.
  await p.mouse.move(1, c.y + c.height / 2, {steps: 4});
  await p.evaluate(() => { document.addEventListener("mouseup", () => { document.body.dataset.soltou = "1"; }, {once: true}); });
  await p.mouse.up();
  await expect(p.locator("body")).toHaveAttribute("data-soltou", "1");
  expect(await doApp(), "o arrasto passou do mínimo").toBeLessThanOrEqual(20);
  expect(await nome()).toBe("20px");
  await alca.focus();
  await p.keyboard.press("ArrowLeft");
  expect(await nome()).toBe("20px");
  expect(await doApp()).toBe(20);
});

test("abrir e fechar o detalhe pelo teclado não perde o foco nem a rolagem", async ({page: p}) => {
  await abrir(p, "forma=nomes");
  await p.getByRole("gridcell", {name: "Writer 14", exact: true}).click();
  await p.keyboard.press("End");
  await p.keyboard.press("Enter");
  const botao = p.getByRole("button", {name: "Details", exact: true}).nth(13);
  await expect(botao).toBeFocused();
  const rolagem = await p.evaluate(() => scrollY);
  expect(rolagem).toBeGreaterThan(0);
  const painel = p.getByRole("complementary", {name: "Row detail"});
  for (const aberto of [true, false, true]) {
    await p.keyboard.press("Enter");
    await expect(painel).toHaveCount(aberto ? 1 : 0);
    await expect(botao).toBeFocused();
    await expect(botao).toHaveAttribute("aria-expanded", String(aberto));
    expect(await p.evaluate(() => scrollY)).toBe(rolagem);
  }
  // fechado pelo X do painel, o foco volta à célula de onde o detalhe abriu
  await painel.getByRole("button", {name: "Close"}).focus();
  await p.keyboard.press("Enter");
  await expect(painel).toHaveCount(0);
  expect(await conferir(p, "depois do X")).toMatchObject({r: 14, c: 5, celula: true});
});

test("com as colunas escritas na própria linha, marcar e abrir não derrubam o foco", async ({page: p}) => {
  await abrir(p, "app=1");
  await p.getByRole("gridcell", {name: "Writer 4", exact: true}).click();
  await p.keyboard.press("Home");
  await p.keyboard.press("Enter");
  const caixa = p.getByRole("checkbox", {name: "Select row"}).nth(3);
  await expect(caixa).toBeFocused();
  for (const marcada of [true, false]) {
    await p.keyboard.press("Space");
    await expect(caixa).toBeChecked({checked: marcada});
    await expect(caixa).toBeFocused();
  }
  await p.keyboard.press("Escape");
  await p.keyboard.press("End");
  await p.keyboard.press("Enter");
  const botao = p.getByRole("button", {name: "Details", exact: true}).nth(3);
  await p.keyboard.press("Enter");
  await expect(p.getByText("Detail of Writer 4")).toBeVisible();
  await expect(botao).toBeFocused();
});

test("se as colunas mudam com o foco na grade, a seta segue na coluna que se vê", async ({page: p}) => {
  await abrir(p, "app=1");
  await p.getByRole("gridcell", {name: "reader"}).first().click();
  expect((await foco(p)).coluna).toBe(2);
  await p.locator("[data-teste=selecao]").click();
  await p.keyboard.press("ArrowDown");
  expect(await conferir(p, "descida")).toMatchObject({coluna: 1, texto: "writer"});
});

test("uma tecla que não andou não muda a coluna da seguinte", async ({page: p}) => {
  await abrir(p, "forma=grupos&carregando=1");
  await p.getByRole("columnheader", {name: "Name", exact: true}).click({position: {x: 5, y: 5}});
  await p.keyboard.press("Control+End");
  await p.keyboard.press("ArrowUp");
  expect(await conferir(p, "subida")).toMatchObject({r: 0, coluna: 0});
});

test("ligar filtros, grupos, ordem e corte com o foco no corpo: a parada segue o foco", async ({page: p}) => {
  await abrir(p, "app=1");
  await p.getByRole("gridcell", {name: "Writer 4", exact: true}).click();
  for (const qual of ["filtros", "grupos", "invertido", "semTopo", "selecao", "invertido", "filtros", "grupos"]) {
    await p.locator(`[data-teste=${qual}]`).click();
    expect(await conferir(p, qual)).toMatchObject({texto: "Writer 4", celula: true});
  }
});

test("o botão de detalhes não é parada de Tab: o Enter na célula o alcança", async ({page: p}) => {
  await abrir(p, "forma=nomes");
  await expect(p.getByRole("button", {name: "Details", exact: true}).first()).toHaveAttribute("tabindex", "-1");
  expect(await p.getByRole("button", {name: "Details", exact: true}).evaluateAll((bs) => bs.filter((b) => (b as HTMLButtonElement).tabIndex >= 0).length)).toBe(0);
});

test("aria-rowcount conta todas as linhas do cabeçalho", async ({page: p}) => {
  for (const [forma, linhas] of [["simples", 26], ["filtros", 27], ["ambos", 28]] as const) {
    await abrir(p, `forma=${forma}&paginas=1`);
    await expect(p.getByRole("grid")).toHaveAttribute("aria-rowcount", String(linhas));
  }
});

test("sem coluna à vista, a seta não dá erro", async ({page: p}) => {
  const erros: string[] = [];
  p.on("pageerror", (e) => erros.push(e.message));
  await abrir(p, "forma=simples&vazio=1&semcolunas=1");
  await p.locator(".datagrid-empty").click();
  for (const tecla of ["ArrowUp", "ArrowDown", "Control+Home", "PageUp"]) await p.keyboard.press(tecla);
  expect(erros).toEqual([]);
});

test("o Page Up chega ao cabeçalho agrupado, e descer volta à mesma coluna", async ({page: p}) => {
  await abrir(p, "forma=grupos");
  await p.getByRole("gridcell", {name: "reader"}).first().click();
  await p.keyboard.press("PageUp");
  expect(await conferir(p, "PageUp")).toMatchObject({r: 0, coluna: 0, span: 2, texto: "Identity"});
  await p.keyboard.press("ArrowDown");
  expect(await conferir(p, "descida")).toMatchObject({r: 1, coluna: 1});
});

// ── A última volta da auditoria (28/12/2026): o que os consertos tiraram da versão publicada, e os vizinhos ──

const painel = (p: Page) => p.getByRole("complementary", {name: "Row detail"});
const detalhes = (p: Page) => p.getByRole("button", {name: "Details", exact: true});
const fechar = (p: Page) => painel(p).getByRole("button", {name: "Close"});
const celulaDe = (p: Page, texto: string) => p.getByRole("gridcell", {name: texto, exact: true});

test("ligar ou desligar o detalhe depois não monta a tabela de novo", async ({page: p}) => {
  await abrir(p, "app=1");
  const tabela = p.getByRole("grid");
  await tabela.evaluate((t) => { t.dataset.marca = "a mesma"; });
  await p.locator("[data-teste=filtros]").click();
  await p.getByRole("textbox", {name: "Filter Name"}).pressSequentially("Writer");
  for (const vez of ["desliga", "liga"]) {
    await p.locator("[data-teste=detalhe]").click();
    await expect(tabela, vez).toHaveAttribute("data-marca", "a mesma");
    await expect(p.getByRole("textbox", {name: "Filter Name"}), vez).toBeFocused();
    await expect(p.getByRole("textbox", {name: "Filter Name"}), vez).toHaveValue("Writer");
  }
  // o embrulho não usa `style` na linha, que uma página com `style-src 'self'` recusa
  expect(await p.locator(".datagrid > div").first().getAttribute("style")).toBeNull();
});

// com um botão por linha, ligar o detalhe não muda a altura das linhas: nada mais pede a medida nova
for (const botao of [0, 1]) test(`com o cabeçalho preso à página, ligar o detalhe não o solta · botão por linha: ${botao}`, async ({page: p}) => {
  await abrir(p, `app=1&preso=pagina${botao ? "&botao=1" : ""}`);
  await p.locator("[data-teste=detalhe]").click();
  await p.evaluate(() => scrollTo({top: 600, behavior: "instant"}));
  const presos = () => p.locator("thead th").evaluateAll((ths) => ths.map((th) => (th as HTMLElement).style.translate !== ""));
  const colunas = 4 + botao; // seleção, três colunas e a do botão
  await expect.poll(presos).toEqual(Array(colunas).fill(true));
  await p.locator("[data-teste=detalhe]").dispatchEvent("click");
  await expect.poll(presos).toEqual(Array(colunas + 1).fill(true));
});

test("o Esc num Combobox, Select ou MultiCombobox de uma célula do corpo chega ao app", async ({page: p}) => {
  await abrir(p, "celula=editor");
  const cancelou = () => p.evaluate(() => document.body.dataset.cancelou ?? "0");
  for (const [nome, vezes, c] of [["Priority of Messenger 1", "1", 1], ["Level of Messenger 1", "2", 2], ["Tags of Messenger 1", "3", 3]] as const) {
    await celulaDe(p, "Messenger 1").click();
    for (let i = 0; i < c; i++) await p.keyboard.press("ArrowRight");
    await p.keyboard.press("Enter");
    await expect(p.getByRole("combobox", {name: nome, exact: true})).toBeFocused();
    await p.keyboard.press("Escape");
    await expect.poll(cancelou).toBe(vezes);
    expect(await conferir(p, nome)).toMatchObject({c, celula: true});
  }
});

test("com grupos, alças e cabeçalho preso, o cabeçalho inteiro fica no topo", async ({page: p}) => {
  await abrir(p, "forma=grupos&alca=1&preso=1");
  await p.locator(".table-wrap").evaluate((w) => w.scrollTo(0, 300));
  const topos = await p.locator(".table-wrap").evaluate((w) => Array.from(w.querySelectorAll("thead th"),
    (th) => Math.round(th.getBoundingClientRect().top - w.getBoundingClientRect().top)));
  expect(topos, "a distância de cada célula do cabeçalho ao topo da caixa").toEqual(topos.map(() => 0));
});

test("o filtro do app numa coluna dentro de um grupo vale; sem ele, o da grade", async ({page: p}) => {
  await abrir(p, "forma=ambos&estado=1&excluir=1");
  await filtro(p, "Kind").click();
  await p.getByRole("option", {name: /^active/}).click();
  await p.keyboard.press("Escape");
  await expect(p.locator("[role=grid] tbody tr")).toHaveCount(12);
  expect(new Set(await p.locator("[role=grid] tbody td:nth-child(2)").allInnerTexts())).toEqual(new Set(["inactive"]));
});

test("fechar o painel não tira o foco de onde o app o pôs", async ({page: p}) => {
  await abrir(p, "detalhe=1&fecha=busca");
  await detalhes(p).nth(3).click();
  await fechar(p).focus();
  await p.keyboard.press("Enter");
  await expect(painel(p)).toHaveCount(0);
  await p.waitForTimeout(100);
  await expect(p.getByRole("textbox", {name: "App search"})).toBeFocused();
});

test("o app que pergunta antes de fechar fica com o foco, e depois ele volta à célula", async ({page: p}) => {
  await abrir(p, "detalhe=1&fecha=confirma");
  await detalhes(p).nth(3).click();
  await fechar(p).focus();
  await p.keyboard.press("Enter");
  const pergunta = p.getByRole("alertdialog");
  await expect(pergunta).toBeVisible();
  await p.waitForTimeout(100);
  await expect(pergunta.locator(":focus")).toHaveCount(1);
  await pergunta.getByRole("button", {name: "Close it"}).focus();
  await p.keyboard.press("Enter");
  await expect(painel(p)).toHaveCount(0);
  await expect(pergunta).toHaveCount(0);
  await expect.poll(async () => (await foco(p)).r).toBe(4);
  expect(await conferir(p, "depois da pergunta")).toMatchObject({c: 3, celula: true});
});

for (const toque of [false, true]) test.describe(toque ? "X no toque" : "X no mouse", () => {
  test.use({hasTouch: toque});
  for (const app of ["", "&fecha=tarde"]) test(`o X devolve o foco à célula sem rolar · ${toque ? "toque" : "mouse"}${app}`, async ({page: p}) => {
    await abrir(p, `detalhe=1${app}`);
    await detalhes(p).nth(13).click();
    await expect(painel(p)).toBeVisible();
    await p.evaluate(() => scrollTo({top: 0, behavior: "instant"}));
    await (toque ? fechar(p).tap() : fechar(p).click());
    await expect(painel(p)).toHaveCount(0);
    await expect.poll(async () => (await foco(p)).r).toBe(14);
    expect(await conferir(p, "depois do X")).toMatchObject({c: 3, celula: true});
    expect(await p.evaluate(() => scrollY)).toBe(0);
  });
});

test("uma grade dentro de outra: o clique e as setas ficam na de dentro", async ({page: p}) => {
  const fora = () => p.getByRole("grid", {name: "Agents"}).evaluate((t) => t.querySelectorAll(':scope > * > tr > [tabindex="0"]').length);
  await p.setViewportSize({width: 1280, height: 800});
  await p.goto(`${APP}?celula=aninhada`, {waitUntil: "networkidle"});
  const dentro = p.getByRole("grid", {name: "History"}).first();
  const paradas = () => dentro.evaluate((t) => t.querySelectorAll('th[tabindex="0"],td[tabindex="0"]').length);
  await dentro.getByRole("gridcell").first().click();
  await p.waitForTimeout(50);
  expect(await paradas(), "a de dentro continua no Tab").toBe(1);
  await p.keyboard.press("ArrowDown");
  await p.keyboard.press("ArrowRight");
  expect(await dentro.evaluate((t) => [t.contains(document.activeElement), (document.activeElement as HTMLTableCellElement).cellIndex])).toEqual([true, 1]);
  expect(await paradas()).toBe(1);
  // o segundo clique, já com a célula de fora como a parada dela
  await dentro.getByRole("gridcell").nth(1).click();
  await p.waitForTimeout(50);
  expect([await paradas(), await fora()], "uma parada na de dentro e uma na de fora").toEqual([1, 1]);
});

for (const [nome, passos, alvo, feito] of [["botão com menu de contexto", 1, "button:Open", "open"], ["link com menu de contexto", 2, "link:Docs", ""],
  ["dica de um botão desativado", 3, "button:Edit", "edit"]] as const) {
  test(`o Enter na célula vai ao controle, e não à caixa focável em volta · ${nome}`, async ({page: p}) => {
    await abrir(p, "celula=menu");
    await celulaDe(p, "Messenger 1").click();
    for (let i = 0; i < passos; i++) await p.keyboard.press("ArrowRight");
    await p.keyboard.press("Enter");
    const [papel, rotulo] = alvo.split(":") as ["button" | "link", string];
    await expect(p.getByRole(papel, {name: rotulo}).first()).toBeFocused();
    await p.keyboard.press("Enter");
    if (feito) expect(await p.evaluate(() => document.body.dataset.apertou)).toBe(feito);
    else await expect.poll(() => p.evaluate(() => location.hash)).toBe("#docs");
    await expect(p.getByRole("menu")).toHaveCount(0);
  });
}

test("a alça no teclado guarda a largura que a pessoa já deu às outras colunas", async ({page: p}) => {
  await abrir(p, "forma=simples&alca=1");
  for (const coluna of ["Name", "Kind"]) {
    await p.getByRole("button", {name: `Resize column: ${coluna}`}).focus();
    await p.keyboard.press("ArrowRight");
  }
  expect(await p.evaluate(() => Object.keys(JSON.parse(document.body.dataset.larguras ?? "{}")))).toEqual(["name", "kind"]);
});

test("numa janela, com o app que fecha o detalhe depois, o foco volta à célula", async ({page: p}) => {
  await abrir(p, "detalhe=1&fecha=tarde&dentro=dialog");
  await detalhes(p).nth(3).click();
  await fechar(p).focus();
  await p.keyboard.press("Enter");
  await expect(painel(p)).toHaveCount(0);
  await expect(detalhes(p).nth(3).locator("xpath=ancestor::td[1]")).toBeFocused();
});

test("abrir o painel não faz as linhas deslizarem", async ({page: p}) => {
  await abrir(p, "detalhe=1&longo=1");
  await p.setViewportSize({width: 1100, height: 800});
  const alturas = () => p.locator("tbody tr").first().evaluate((tr) => (tr as HTMLElement).offsetHeight);
  await celulaDe(p, "reader").first().click(); // a pessoa já mexeu: sem isto nada desliza
  const antes = await alturas();
  await detalhes(p).first().click();
  const animadas = await p.locator("tbody tr").evaluateAll((trs) => trs.filter((tr) => tr.getAnimations().length).length);
  expect(await alturas(), "o caso só vale se a largura nova dobra o texto").toBeGreaterThan(antes);
  expect(animadas).toBe(0);
});

test("segurar o Enter no X ou na célula não abre e fecha o painel sem parar", async ({page: p}) => {
  await abrir(p, "detalhe=1");
  const segurar = async () => { for (let i = 0; i < 4; i++) await p.keyboard.down("Enter"); await p.keyboard.up("Enter"); };
  await detalhes(p).nth(1).click();
  await fechar(p).focus();
  await segurar();
  await p.waitForTimeout(100);
  await expect(painel(p)).toHaveCount(0);
  await p.keyboard.press("Escape");
  await celulaDe(p, "Curator 3").click();
  await p.keyboard.press("End");
  await segurar();
  await expect(detalhes(p).nth(2)).toBeFocused();
  await expect(painel(p)).toHaveCount(0);
});

test("uma tecla que não andou não muda a coluna: Home no próprio grupo e Ctrl+End carregando", async ({page: p}) => {
  await abrir(p, "forma=grupos");
  await celulaDe(p, "reader").first().click();
  await p.keyboard.press("PageUp");
  await p.keyboard.press("Home");
  await p.keyboard.press("ArrowDown");
  expect(await conferir(p, "descida")).toMatchObject({r: 1, coluna: 1});
  await abrir(p, "forma=grupos&carregando=1");
  await p.getByRole("columnheader", {name: "Name", exact: true}).click({position: {x: 5, y: 5}});
  await p.keyboard.press("Control+End");
  await p.keyboard.press("ArrowUp");
  await p.keyboard.press("ArrowDown");
  expect(await conferir(p, "subida e descida")).toMatchObject({r: 1, coluna: 0});
});

test("o Enter na célula entra numa caixinha do motor usada pelo app", async ({page: p}) => {
  await abrir(p, "celula=motor");
  await celulaDe(p, "Messenger 1").click();
  await p.keyboard.press("ArrowRight");
  await p.keyboard.press("Enter");
  const caixa = p.getByRole("checkbox", {name: "Done"}).first();
  await expect(caixa).toBeFocused();
  await p.keyboard.press("Space");
  await expect(caixa).toBeChecked();
});

test("a célula vazia do cabeçalho não ganha divisória quando há alças", async ({page: p}) => {
  // o grupo por último: a célula vazia fica antes dele, onde a divisória apareceria
  await abrir(p, "forma=grupos&alca=1&invertida=1");
  const vazia = p.locator("thead tr").first().locator("th").first();
  await expect(vazia).toBeEmpty();
  expect(await vazia.evaluate((th) => getComputedStyle(th, "::after").content)).toBe("none");
});

test("o filtro de lista vale na coluna com ponto no nome e na coluna sem id", async ({page: p}) => {
  await abrir(p, "pontos=1&estado=1");
  const linhas = p.locator("[role=grid] tbody tr");
  const marcar = async (campo: string, nome: RegExp) => {
    await p.getByRole("combobox", {name: `Filter ${campo}`}).click();
    await p.getByRole("option", {name: nome}).click();
    await p.keyboard.press("Escape");
    await expect(p.getByRole("listbox")).toHaveCount(0);
  };
  await marcar("Kind", /^active/);
  await expect(linhas).toHaveCount(13);
  await abrir(p, "pontos=1&estado=1");
  await marcar("Seen", /^seen/);
  await expect(linhas).toHaveCount(13);
});

for (const dentro of ["dialog", "drawer", "shadow"]) {
  test(`numa janela ou num shadow root, o X devolve o foco à célula · ${dentro}`, async ({page: p}) => {
    await p.setViewportSize({width: 1280, height: 800});
    await p.goto(`${APP}?detalhe=1&dentro=${dentro}`, {waitUntil: "networkidle"});
    await detalhes(p).nth(3).click();
    await fechar(p).focus();
    await p.keyboard.press("Enter");
    await expect(painel(p)).toHaveCount(0);
    await p.waitForTimeout(100);
    await expect(detalhes(p).nth(3).locator("xpath=ancestor::td[1]")).toBeFocused();
  });
}

test("no documento de um iframe, o X devolve o foco à célula e a parada acompanha", async ({page: p}) => {
  await p.setViewportSize({width: 1280, height: 800});
  await p.goto(`${APP}?detalhe=1&dentro=iframe`, {waitUntil: "networkidle"});
  const quadro = p.frameLocator("iframe");
  const botao = quadro.getByRole("button", {name: "Details", exact: true}).nth(3);
  await botao.click();
  await quadro.getByRole("complementary", {name: "Row detail"}).getByRole("button", {name: "Close"}).focus();
  await p.keyboard.press("Enter");
  await expect(quadro.getByRole("complementary", {name: "Row detail"})).toHaveCount(0);
  await expect(botao.locator("xpath=ancestor::td[1]")).toBeFocused();
  await expect(quadro.locator('[role=grid] th[tabindex="0"], [role=grid] td[tabindex="0"]')).toHaveCount(1);
});

test("com o servidor paginando, aria-rowcount conta o total dele", async ({page: p}) => {
  await abrir(p, "servidor=1");
  await expect(p.getByRole("grid")).toHaveAttribute("aria-rowcount", "501");
});

test("em janela estreita, abrir o detalhe traz o botão com o foco à vista", async ({page: p}) => {
  await abrir(p, "detalhe=1");
  await p.setViewportSize({width: 900, height: 800});
  await celulaDe(p, "Curator 3").click();
  await p.keyboard.press("End");
  await p.keyboard.press("Enter");
  await p.keyboard.press("Enter");
  await expect(painel(p)).toBeVisible();
  const aVista = () => detalhes(p).nth(2).evaluate((b) => {
    const r = b.getBoundingClientRect(), w = b.closest(".table-wrap")!.getBoundingClientRect();
    return r.left >= w.left - 1 && r.right <= w.right + 1;
  });
  await expect.poll(aVista).toBe(true);
});

test("num shadow root, a parada também segue o foco", async ({page: p}) => {
  await abrir(p, "app=1&dentro=shadow");
  await celulaDe(p, "Writer 4").click();
  await p.locator("[data-teste=filtros]").click();
  expect(await p.evaluate(() => {
    const sombra = document.getElementById("root")!.shadowRoot!;
    const paradas = sombra.querySelectorAll('[role=grid] th[tabindex="0"], [role=grid] td[tabindex="0"]');
    return [paradas.length, paradas[0] === sombra.activeElement, sombra.activeElement?.textContent];
  })).toEqual([1, true, "Writer 4"]);
});

// ── as quatro provas que deixavam o defeito passar ──

test("Home e End num grupo levam a coluna junto", async ({page: p}) => {
  await abrir(p, "forma=grupos");
  await p.getByRole("columnheader", {name: "Kind", exact: true}).click({position: {x: 5, y: 5}});
  await p.keyboard.press("Control+Home");
  await p.keyboard.press("ArrowDown");
  expect(await conferir(p, "Home")).toMatchObject({r: 1, coluna: 0});
  await abrir(p, "forma=grupos&invertida=1");
  await p.getByRole("columnheader").first().click({position: {x: 5, y: 5}});
  await p.keyboard.press("End");
  await p.keyboard.press("ArrowDown");
  expect(await conferir(p, "End")).toMatchObject({r: 1, coluna: 2});
});

test("com filtros, o X volta à linha certa", async ({page: p}) => {
  await abrir(p, "forma=filtros&detalhe=1");
  await detalhes(p).nth(3).click();
  await fechar(p).focus();
  await p.keyboard.press("Enter");
  await expect.poll(async () => (await foco(p)).r).toBe(5);
  expect(await conferir(p, "depois do X")).toMatchObject({c: 3, celula: true});
});

test("a alça do grupo reparte na proporção das larguras", async ({page: p}) => {
  await abrir(p, "forma=grupos&alca=1&desiguais=1");
  await p.getByRole("button", {name: "Resize column: Identity"}).focus();
  await p.keyboard.press("ArrowRight");
  expect(await p.evaluate(() => JSON.parse(document.body.dataset.larguras ?? "{}"))).toEqual({name: 210.67, kind: 105.33});
});

test("a alça no teclado para no mínimo e no máximo que a coluna tem", async ({page: p}) => {
  await abrir(p, "forma=simples&alca=1&limites=1");
  await p.getByRole("button", {name: "Resize column: Name"}).focus();
  const nome = () => p.evaluate(() => JSON.parse(document.body.dataset.larguras ?? "{}").name);
  for (let i = 0; i < 12; i++) await p.keyboard.press("ArrowLeft");
  expect(await nome()).toBe(100);
  for (let i = 0; i < 12; i++) await p.keyboard.press("ArrowRight");
  expect(await nome()).toBe(180);
});
