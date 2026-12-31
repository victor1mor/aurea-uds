import {test, expect, type Page} from "@playwright/test";

// Item 14b da prontidão da 1.0 (29/12/2026): a `DataGrid` no uso de um app, no banco
// `apps/keyboard-probe/grade-teclado.html?caso=…` (a parte `grade-uso.tsx`). Os sete defeitos, medidos antes do conserto:
//   1. marcar uma linha na página 2 voltava à página 1 (o app que escreve a lista na própria linha);
//   2. com o cabeçalho preso à página, a camada que cobre a janela (a lista de um `Select`) levava o cabeçalho para baixo;
//   3. mostrar, trocar ou acrescentar coluna com a página rolada deixava os títulos novos fora do lugar;
//   4. o texto digitado no painel de uma linha aparecia no da linha seguinte;
//   5. o anel de foco do cabeçalho saía cortado;
//   6. nas receitas do site, o `Enter` num botão da célula jogava o foco para o corpo da página;
//   7. o "selecionar todos" não reagia quando o app recusava uma linha, e o app não tinha como travar uma linha.
const APP = "/apps/keyboard-probe/out/grade-teclado.html";

async function abrir(p: Page, query: string, altura = 800) {
  await p.setViewportSize({width: 1280, height: altura});
  await p.goto(`${APP}?${query}`, {waitUntil: "networkidle"});
  await expect(p.getByRole("grid").first()).toBeVisible();
}
const pagina = (p: Page) => p.locator('.datagrid .pagination [aria-current="page"]').textContent();
const irAPagina = (p: Page, n: number) => p.locator(".datagrid .pagination").getByRole("button", {name: `Page ${n}`, exact: true}).click();
const caixa = (p: Page, linha: number) => p.locator(".datagrid tbody tr").nth(linha).locator("label.checkbox");
const lido = (p: Page, chave: string) => p.evaluate((c) => document.body.dataset[c] ?? null, chave);
const marcadas = (p: Page) => p.locator(".datagrid tbody input:checked").count();

// ── 1. A PÁGINA ──
for (const [nome, query] of [["sem getRowId", "caso=pagina"], ["com getRowId", "caso=pagina&id=1"]] as const) {
  test(`marcar, redesenhar e voltar não tiram a pessoa da página · ${nome}`, async ({page: p}) => {
    await abrir(p, query);
    await irAPagina(p, 3);
    await caixa(p, 1).click();
    await expect.poll(() => lido(p, "marcadas")).toBe("1");
    expect(await pagina(p)).toBe("3");
    await expect(caixa(p, 1).locator("input")).toBeChecked();
    await p.locator("[data-teste=redesenha]").click();
    expect(await pagina(p)).toBe("3");
    await expect(caixa(p, 1).locator("input")).toBeChecked();
  });
}

test("a pessoa muda a busca ou a ordem: volta à primeira página", async ({page: p}) => {
  await abrir(p, "caso=pagina&id=1");
  await irAPagina(p, 3);
  await p.getByRole("searchbox").fill("e");
  await expect.poll(() => pagina(p)).toBe("1");
  await irAPagina(p, 2);
  await p.locator(".datagrid thead .datagrid-sort", {hasText: "Name"}).click();
  await expect.poll(() => pagina(p)).toBe("1");
});

test("com a página controlada pelo app, a segunda busca também avisa e volta à primeira", async ({page: p}) => {
  await abrir(p, "caso=pagina&id=1&pag=app");
  for (const busca of ["e", "er"]) {
    await irAPagina(p, 3);
    await p.getByRole("searchbox").fill(busca);
    await expect.poll(() => pagina(p)).toBe("1");
  }
});

test("a lista encolhe e a página deixa de existir: vai à última que existe; e, vazia por um instante, guarda a página", async ({page: p}) => {
  await abrir(p, "caso=pagina&id=1");
  await irAPagina(p, 4);
  await p.locator("[data-teste=vazia]").click();
  await p.locator("[data-teste=cresce]").click();
  expect(await pagina(p)).toBe("4");
  await p.locator("[data-teste=encolhe]").click(); // 12 linhas: 2 páginas
  await expect.poll(() => pagina(p)).toBe("2");
  await expect(p.locator(".datagrid tbody tr")).toHaveCount(2);
});

test("a página controlada pelo app: ele manda, e só é avisado quando a página deixa de existir", async ({page: p}) => {
  await abrir(p, "caso=pagina&id=1&pag=app");
  await irAPagina(p, 4);
  await caixa(p, 1).click();
  await p.locator("[data-teste=redesenha]").click();
  expect(await pagina(p)).toBe("4");
  expect(await lido(p, "paginas")).toBe("[4]");
  await p.locator("[data-teste=encolhe]").click();
  await expect.poll(() => pagina(p)).toBe("2");
  expect(await lido(p, "paginas")).toBe("[4,2]");
});

test("o servidor paginando: a grade não mexe na página", async ({page: p}) => {
  await abrir(p, "caso=pagina&id=1&servidor=1");
  await irAPagina(p, 3);
  await caixa(p, 1).click();
  await p.locator("[data-teste=redesenha]").click();
  expect(await pagina(p)).toBe("3");
  expect(await lido(p, "paginas")).toBe("[3]");
});

test("a busca que o app controla também volta à primeira página", async ({page: p}) => {
  await abrir(p, "caso=pagina&id=1&busca=app");
  await irAPagina(p, 3);
  await p.getByRole("textbox", {name: "App search"}).fill("e");
  await expect.poll(() => pagina(p)).toBe("1");
});

// ── 2 e 3. O CABEÇALHO PRESO À PÁGINA ──
const titulos = (p: Page) => p.locator(".datagrid thead th").evaluateAll((ths) => ths.map((th) => Math.round(th.getBoundingClientRect().top)));
/** Rola a página até a grade passar do topo, com o cabeçalho preso. */
async function rolar(p: Page) {
  await p.evaluate(() => {
    const r = document.querySelector(".datagrid .table-wrap")!.getBoundingClientRect();
    scrollTo({top: scrollY + r.top + 300, behavior: "instant"});
  });
  await expect.poll(async () => (await titulos(p))[0]).toBe(0);
}
const noTopo = async (p: Page, onde: string) => {
  await expect.poll(async () => [...new Set(await titulos(p))], onde).toEqual([0]);
};

test("a lista de um Select aberto numa célula não leva o cabeçalho embora", async ({page: p}) => {
  await abrir(p, "caso=preso");
  await rolar(p);
  await p.getByRole("combobox").nth(12).click();
  const lista = p.getByRole("listbox");
  await expect(lista).toBeVisible();
  // O mouse vai à parte da lista que se vê. O `lista.hover()` leva o MEIO dela à tela (são 2.100 de altura por dentro) e, no
  // Firefox, quem rolava a página até lá era a ferramenta de teste.
  const caixa = (await p.locator(".combobox-popup").boundingBox())!;
  await p.mouse.move(caixa.x + caixa.width / 2, caixa.y + 20);
  for (let i = 0; i < 3; i++) await p.mouse.wheel(0, 200);
  await p.waitForTimeout(150); // a medida da grade vem no quadro seguinte à rolagem
  await noTopo(p, "com a lista aberta");
  await p.keyboard.press("Escape");
  await expect(lista).toBeHidden();
  await noTopo(p, "depois de fechar");
});

test("a janela muda de tamanho com a lista aberta: o cabeçalho continua no topo", async ({page: p}) => {
  await abrir(p, "caso=preso");
  await rolar(p);
  await p.getByRole("combobox").nth(12).click();
  await expect(p.getByRole("listbox")).toBeVisible();
  await p.setViewportSize({width: 1100, height: 780});
  await p.waitForTimeout(150);
  await noTopo(p, "com a janela mudada");
});

test("dentro de um Dialog, a camada de trás não conta como barra do topo", async ({page: p}) => {
  await abrir(p, "caso=preso&dentro=dialog");
  await p.waitForTimeout(150);
  await p.evaluate(() => dispatchEvent(new Event("resize")));
  await p.waitForTimeout(100);
  const deslocados = await p.locator(".datagrid thead th").evaluateAll((ths) => ths.map((th) => (th as HTMLElement).style.translate).filter(Boolean));
  expect(deslocados).toEqual([]);
});

test("mostrar, trocar e acrescentar coluna com a página rolada: todos os títulos no topo, sem rolar de novo", async ({page: p}) => {
  await abrir(p, "caso=preso");
  await rolar(p);
  for (const botao of ["mostrar", "colunas", "selecao", "colunas", "selecao"]) {
    await p.locator(`[data-teste=${botao}]`).evaluate((b) => (b as HTMLElement).click()); // o botão ficou acima da janela
    await noTopo(p, botao);
  }
});

// ── 4. O PAINEL ──
test("cada linha aberta tem o painel dela, limpo; a mesma linha guarda o texto quando o app redesenha", async ({page: p}) => {
  await abrir(p, "caso=painel");
  const detalhe = (n: number) => p.locator(".datagrid tbody tr").nth(n).getByRole("button", {name: "Details"});
  const nota = p.getByRole("textbox", {name: "Note"});
  await detalhe(3).click();
  await nota.fill("for row four");
  await detalhe(7).click();
  await expect(p.getByText("Note for Analyst 7").or(p.getByText("Note for Curator 8"))).toBeVisible();
  await expect(nota).toHaveValue("");
  await nota.fill("for row eight");
  await p.locator("[data-teste=redesenha]").click();
  await expect(nota).toHaveValue("for row eight");
});

test("o botão do painel que passa à linha seguinte: o painel vem limpo e o foco fica no painel", async ({page: p}) => {
  await abrir(p, "caso=painel");
  await p.locator(".datagrid tbody tr").nth(1).getByRole("button", {name: "Details"}).click();
  const nota = p.getByRole("textbox", {name: "Note"});
  await nota.fill("abc");
  await p.getByRole("button", {name: "Next row"}).focus();
  await p.keyboard.press("Enter");
  await expect(p.getByText("Note for Curator 3")).toBeVisible();
  await expect(nota).toHaveValue("");
  // o foco continua no mesmo botão, agora o do painel da linha nova: o `Enter` seguinte anda mais uma
  await expect(p.getByRole("button", {name: "Next row"})).toBeFocused();
  await p.keyboard.press("Enter");
  await expect(p.getByText("Note for Writer 4")).toBeVisible();
  await expect(p.getByRole("button", {name: "Next row"})).toBeFocused();
});

// ── 5. O ANEL DE FOCO DO CABEÇALHO ──
/** A cor do anel aparece nas quatro bordas, por dentro da célula com o foco (lida na foto). */
async function anel(p: Page) {
  const cel = p.locator(".datagrid thead th:focus");
  await expect(cel).toHaveCount(1);
  const foto = (await cel.screenshot()).toString("base64");
  return p.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = Object.assign(document.createElement("canvas"), {width: img.width, height: img.height});
    const g = c.getContext("2d")!;
    g.drawImage(img, 0, 0);
    const cor = getComputedStyle(document.querySelector(".datagrid thead th:focus")!).outlineColor;
    g.fillStyle = cor;
    g.fillRect(0, 0, 1, 1);
    const alvo = g.getImageData(0, 0, 1, 1).data;
    g.drawImage(img, 0, 0);
    const ehAnel = (x: number, y: number) => {
      const d = g.getImageData(x, y, 1, 1).data;
      return Math.abs(d[0] - alvo[0]) + Math.abs(d[1] - alvo[1]) + Math.abs(d[2] - alvo[2]) < 40;
    };
    const meioX = Math.floor(img.width / 2);
    // de lado, TODA fileira de pontos tem de ter o anel: é o que pega a quina comida pela curva da caixa
    const lado = (de: number, ate: number) => {
      for (let y = 1; y < img.height - 1; y++) {
        let achou = false;
        for (let x = de; x < ate && !achou; x++) achou = ehAnel(x, y);
        if (!achou) return false;
      }
      return true;
    };
    const beira = Math.min(40, Math.floor(img.width / 2));
    return {cima: ehAnel(meioX, 1) || ehAnel(meioX, 0), baixo: ehAnel(meioX, img.height - 2) || ehAnel(meioX, img.height - 1),
      esquerda: lado(0, beira), direita: lado(img.width - beira, img.width)};
  }, foto);
}
const INTEIRO = {cima: true, baixo: true, esquerda: true, direita: true};

for (const [nome, query] of [["simples", "forma=simples"], ["agrupado", "forma=grupos"], ["com alça", "forma=grupos&alca=1"], ["com filtros, preso", "forma=ambos&preso=1"]] as const) {
  test(`o anel de foco inteiro dentro da célula do cabeçalho · ${nome}`, async ({page: p}) => {
    await abrir(p, query);
    await p.locator("[data-teste=antes]").focus();
    await p.keyboard.press("Tab");
    // O Firefox para o Tab na própria caixa que rola (o cabeçalho preso), antes de entrar nela: é dele, em toda página.
    if (await p.evaluate(() => document.activeElement!.matches(".table-wrap"))) await p.keyboard.press("Tab");
    const percorre = async (onde: string) => {
      const n = await p.locator(".datagrid thead tr").first().locator("th").count();
      for (let i = 0; i < n; i++) {
        expect(await anel(p), `${onde} · coluna ${i + 1}`).toEqual(INTEIRO);
        if (i < n - 1) await p.keyboard.press("ArrowRight");
      }
    };
    await percorre("primeira linha");
    const linhas = await p.locator(".datagrid thead tr").count();
    for (let i = 1; i < linhas; i++) {
      await p.keyboard.press("ArrowDown");
      expect(await anel(p), `linha ${i + 1} do cabeçalho`).toEqual(INTEIRO);
    }
  });
}

// ── 6. AS RECEITAS ──
for (const [receita, grade, coluna] of [["support_service", "Cases", 0], ["file_cloud", "Files in Marks", 0]] as const) {
  test(`o botão da célula fica com o foco depois do Enter · ${receita}`, async ({page: p}) => {
    await abrir(p, `caso=receita&qual=${receita}`, 900);
    const linha = p.getByRole("grid", {name: grade}).locator("tbody tr").nth(1);
    const botao = linha.locator("td").nth(coluna).getByRole("button");
    await linha.locator("td").nth(coluna).focus();
    await p.keyboard.press("Enter");
    await expect(botao).toBeFocused();
    await p.keyboard.press("Enter");
    await expect(botao).toHaveAttribute("aria-pressed", "true");
    await expect(botao).toBeFocused();
  });
}

// ── 7. O "SELECIONAR TODOS" ──
const todos = (p: Page) => p.getByRole("checkbox", {name: "Select all rows"});
const alto = (p: Page) => p.locator(".datagrid thead label.checkbox");
const estado = (p: Page) => todos(p).evaluate((c: HTMLInputElement) => (c.indeterminate ? "traço" : c.checked ? "marcada" : "vazia"));

test("o caso comum fica como era: com algumas marcadas, o clique marca o que falta; com todas, desmarca", async ({page: p}) => {
  await abrir(p, "caso=marca");
  await caixa(p, 2).click();
  expect(await estado(p)).toBe("traço");
  await alto(p).click();
  expect([await estado(p), await marcadas(p)]).toEqual(["marcada", 26]);
  await alto(p).click();
  expect([await estado(p), await marcadas(p)]).toEqual(["vazia", 0]);
  // depois de marcar tudo e tirar uma, o clique volta a marcar o que falta
  await alto(p).click();
  await caixa(p, 25).click();
  await alto(p).click();
  expect([await estado(p), await marcadas(p)]).toEqual(["marcada", 26]);
});

test("o app recusa uma linha: o traço fica e o clique seguinte desmarca", async ({page: p}) => {
  await abrir(p, "caso=marca&recusa=1");
  await alto(p).click();
  expect([await estado(p), await marcadas(p)]).toEqual(["traço", 25]);
  await alto(p).click();
  expect([await estado(p), await marcadas(p)]).toEqual(["vazia", 0]);
  await alto(p).click();
  expect([await estado(p), await marcadas(p)]).toEqual(["traço", 25]);
  await alto(p).click();
  expect([await estado(p), await marcadas(p)]).toEqual(["vazia", 0]);
});

test("o app grava na hora e confirma depois sem uma linha: o clique seguinte desmarca", async ({page: p}) => {
  await abrir(p, "caso=marca&confirma=60");
  await alto(p).click();
  await expect.poll(() => marcadas(p)).toBe(25);
  expect(await estado(p)).toBe("traço");
  await alto(p).click();
  await expect.poll(() => marcadas(p)).toBe(0);
  await p.waitForTimeout(120);
  expect([await estado(p), await marcadas(p)]).toEqual(["vazia", 0]);
});

test("o app ignora o aviso: o traço continua lá, com o mouse e com o teclado, e o pedido seguinte é desmarcar", async ({page: p}) => {
  await abrir(p, "caso=marca&ignora=1");
  expect(await estado(p)).toBe("traço");
  await alto(p).click();
  expect([await estado(p), await marcadas(p)]).toEqual(["traço", 25]);
  await todos(p).focus();
  await p.keyboard.press(" ");
  expect([await estado(p), await marcadas(p)]).toEqual(["traço", 25]);
  expect(await lido(p, "pedidos")).toBe("[26,0]");
});

test("a linha travada aparece desligada, fica fora da conta do todas, e o clique no alto desmarca quando não há mais o que marcar", async ({page: p}) => {
  await abrir(p, "caso=marca&trava=1");
  for (const n of [0, 25]) {
    await expect(caixa(p, n).locator("input")).toBeDisabled();
    await expect(p.locator(".datagrid tbody tr").nth(n)).not.toHaveAttribute("aria-selected");
  }
  await alto(p).click();
  expect([await estado(p), await marcadas(p)]).toEqual(["marcada", 24]);
  await alto(p).click();
  expect([await estado(p), await marcadas(p)]).toEqual(["vazia", 0]);
});

test("uma linha travada que já vem marcada não é desmarcada pelo alto, e o traço diz que há marca", async ({page: p}) => {
  await abrir(p, "caso=marca&trava=1&presa=1");
  expect([await estado(p), await marcadas(p)]).toEqual(["traço", 1]);
  await alto(p).click();
  expect([await estado(p), await marcadas(p)]).toEqual(["marcada", 25]);
  await alto(p).click();
  expect([await estado(p), await marcadas(p)]).toEqual(["traço", 1]);
});

test("nenhuma linha se marca: o do alto fica desligado", async ({page: p}) => {
  await abrir(p, "caso=marca&tudotravado=1");
  await expect(todos(p)).toBeDisabled();
});

test("a busca deixa à vista só uma linha travada: o alto desmarca as escondidas e, desligado, o foco fica na célula", async ({page: p}) => {
  await abrir(p, "caso=marca&trava=1&filtro=1");
  await caixa(p, 4).click();
  await p.getByRole("searchbox").fill("26");
  await expect(p.locator(".datagrid tbody tr")).toHaveCount(1);
  await todos(p).focus();
  await p.keyboard.press(" ");
  await expect(todos(p)).toBeDisabled();
  await expect(p.locator(".datagrid thead th").first()).toBeFocused();
  await p.getByRole("searchbox").fill("");
  await expect.poll(() => marcadas(p)).toBe(0);
});
