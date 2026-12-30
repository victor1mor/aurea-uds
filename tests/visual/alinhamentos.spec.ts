import {expect, test, type Page} from "@playwright/test";

// Item 21 da leva 7: desalinhos que se repetiam em muitas telas. Cada um se mede pelo TEXTO desenhado, não pela caixa.
const abrir = (page: Page, caso: string) => page.goto(`/apps/keyboard-probe/out/pecas-leva7.html?caso=${caso}`, {waitUntil: "networkidle"});
// Dentro da página: a caixa do primeiro texto de um elemento, e a linha de base dele.
const MEDIR = `
  window.texto = (el) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, (n) => n.textContent.trim() ? 1 : 3);
    const r = document.createRange(); r.selectNodeContents(w.nextNode()); return r.getClientRects()[0]; };
  window.base = (el) => { const m = document.createElement("span"); m.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
    el.appendChild(m); const y = m.getBoundingClientRect().bottom; m.remove(); return y; };
  window.meio = (r) => r.top + r.height / 2;
`;
test.beforeEach(async ({page}) => { await page.addInitScript(MEDIR); });

test("o nome do mês fica na altura das setas", async ({page}) => {
  await abrir(page, "calendario");
  const d = await page.locator('[data-caso="calendario"]').evaluate((c) => (window as any).meio((window as any).texto(c.querySelector(".calendar-caption")))
    - (window as any).meio(c.querySelector("nav button")!.getBoundingClientRect()));
  expect(Math.abs(d)).toBeLessThanOrEqual(1);
});

test("a dica do campo fica na linha do rótulo", async ({page}) => {
  await abrir(page, "dica");
  const difs = await page.locator('[data-caso="dica"] .label').evaluateAll((rotulos) => rotulos.map((r) =>
    (window as any).base(r.querySelector(".hint")!) - (window as any).base(r.firstElementChild!)));
  expect(difs).toHaveLength(2);
  for (const d of difs) expect(Math.abs(d)).toBeLessThanOrEqual(1);
});

test("no aviso, a primeira linha do texto fica no meio do ícone", async ({page}) => {
  await abrir(page, "aviso");
  const difs = await page.locator('[data-caso="aviso"] .alert').evaluateAll((avisos) => avisos.map((a) =>
    (window as any).meio((window as any).texto(a.children[1])) - (window as any).meio(a.querySelector("svg")!.getBoundingClientRect())));
  expect(difs).toHaveLength(3);
  for (const d of difs) expect(Math.abs(d)).toBeLessThanOrEqual(1);
});

test("os estados de uma fileira da HealthMatrix começam na mesma altura, com o nome na mesma letra", async ({page}) => {
  await abrir(page, "saude");
  const m = await page.locator('[data-caso="saude"] .health-cell').evaluateAll((celulas) => celulas.map((c) => ({
    estado: c.children[1]!.getBoundingClientRect().top - c.getBoundingClientRect().top,
    nome: `${getComputedStyle(c.querySelector(".health-name")!).fontSize} ${getComputedStyle(c.querySelector(".health-name")!).fontWeight}`,
  })));
  expect(new Set(m.map((x) => Math.round(x.estado))).size).toBe(1);
  // O nome que se escolhe (um botão) tem a letra do que não se escolhe.
  await page.goto("/apps/keyboard-probe/out/pecas-leva7.html?caso=saude-escolhe", {waitUntil: "networkidle"});
  const botao = await page.locator('[data-caso="saude-escolhe"] .health-name').first()
    .evaluate((n) => `${getComputedStyle(n).fontSize} ${getComputedStyle(n).fontWeight}`);
  expect(botao).toBe(m[0]!.nome);
});

test("a mensagem sem retrato começa na borda, sem o vão do retrato", async ({page}) => {
  await abrir(page, "conversa");
  const m = await page.locator('[data-caso="conversa"] .message').evaluateAll((msgs) => msgs.map((x) => ({
    lista: x.getBoundingClientRect().left,
    balao: x.querySelector(".message-bubble")!.getBoundingClientRect().left,
    retrato: !!x.querySelector(".avatar"),
  })));
  for (const x of m.filter((x) => !x.retrato)) expect(x.balao - x.lista).toBeLessThanOrEqual(1);
  for (const x of m.filter((x) => x.retrato)) expect(x.balao - x.lista).toBeGreaterThan(30);
});

test("na tabela em cápsula, a primeira coluna alinha com o cabeçalho", async ({page}) => {
  await abrir(page, "tabela,tabela-marca");
  const x = (caso: string, sel: string) => page.locator(`[data-caso="${caso}"] ${sel}`).first()
    .evaluate((el) => (el.matches("input") ? el.getBoundingClientRect().left : (window as any).texto(el).left));
  expect(Math.abs(await x("tabela", "tbody td") - await x("tabela", "thead th"))).toBeLessThanOrEqual(1);
  // Começando com a caixa de marcar, a cápsula continua justa (4), e o cabeçalho acompanha.
  expect(Math.abs(await x("tabela-marca", "tbody input") - await x("tabela-marca", "thead input"))).toBeLessThanOrEqual(1);
});

test("no código de uma linha, o botão de copiar fica no meio do texto", async ({page}) => {
  await abrir(page, "copiar");
  const d = await page.locator('[data-caso="copiar"]').evaluate((c) => (window as any).meio(c.querySelector(".copy-code")!.getBoundingClientRect())
    - (window as any).meio((window as any).texto(c.querySelector("code"))));
  expect(Math.abs(d)).toBeLessThanOrEqual(1.5);
});

test("na sanfona, a resposta começa onde a pergunta começa — grande, e de lado em caixa estreita", async ({page}) => {
  await abrir(page, "sanfona,sanfona-lado");
  for (const caso of ["sanfona", "sanfona-lado"]) {
    const d = await page.locator(`[data-caso="${caso}"] details[open]`).evaluate((item) =>
      (window as any).texto(item.querySelector(".accordion-content")!).left - (window as any).texto(item.querySelector("summary")!).left);
    expect(Math.abs(d), caso).toBeLessThanOrEqual(1);
  }
});
