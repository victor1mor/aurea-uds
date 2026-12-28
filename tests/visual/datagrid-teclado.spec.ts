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
