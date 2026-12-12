import {test, expect, type Page, type Locator} from "@playwright/test";

// O LOTE C2 DA AUDITORIA DA CODEX (11/12/2026) — os dois defeitos de peça que os exemplos novos acharam, consertados por
// decisão do Victor ("Consertar os dois"):
//   1. As ABAS com `loopFocus={false}` davam a volta. A causa não era a peça nem o motor: o script de comportamentos do core
//      (`aurea.js`, o `@aurea-uds/core/js`, que o site carrega) tomava conta de TODA lista de abas da página — a seta dava a
//      volta por ele, o clique marcava a aba desligada como escolhida e, na caixa Preview/Code do `CodeBlock`, a seta andava
//      duas vezes (a escolhida e o foco ficavam em abas diferentes). Agora a lista que uma peça cuida sai marcada
//      (`data-aurea-managed`), e o script a deixa em paz; a marcação pura (sem React) continua com as setas dele.
//   2. O `EventStream` com `follow` rolava a PÁGINA: o `scrollIntoView` rola todas as caixas acima do fim da lista. Agora ele
//      rola só a caixa que rola mais perto da lista.
// Provado contra o defeito: com `SITE` apontando para o site montado com as peças de antes (os mesmos exemplos), os quatro
// reprovam.
const SITE = process.env.SITE ?? "/apps/catalog";

async function exemplo(page: Page, arquivo: string, titulo: string): Promise<Locator> {
  await page.setViewportSize({width: 1440, height: 1000});
  await page.goto(`${SITE}/${arquivo}`);
  const d = page.locator("details.accordion-item").filter({has: page.locator(".comp-ex-texto > b", {hasText: titulo})}).first();
  await d.evaluate((el) => { (el as HTMLDetailsElement).open = true; el.scrollIntoView({block: "start", behavior: "instant"}); });
  return d;
}
// O site rola suave: a página só se mede depois de parar (duas leituras iguais seguidas).
async function parada(page: Page) {
  let antes = -1;
  for (let i = 0; i < 40; i++) {
    const y = await page.evaluate(() => scrollY);
    if (y === antes) return y;
    antes = y; await page.waitForTimeout(150);
  }
  return antes;
}
const foco = (page: Page) => page.evaluate(() => document.activeElement?.textContent?.trim());
// A parte viva acendeu quando o React já cuida do elemento. Ela acende quando a pessoa chega na caixa (o mouse em cima).
const acesa = async (l: Locator) => {
  await l.hover();
  await expect.poll(() => l.evaluate((el) => Object.keys(el).some((k) => k.startsWith("__react"))), {timeout: 10000}).toBe(true);
};

test("Tabs loopFocus={false}: a seta para na última aba e na primeira; ligada, dá a volta", async ({page}) => {
  const d = await exemplo(page, "tabs.html", "Arrows that stop at the ends");
  const review = d.getByRole("tab", {name: "Review"});
  await acesa(review);
  await review.click();
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(150);
  expect(await foco(page)).toBe("Review");
  await expect(review).toHaveAttribute("aria-selected", "true");
  await d.getByRole("tab", {name: "Account"}).click();
  await page.keyboard.press("ArrowLeft");
  await page.waitForTimeout(150);
  expect(await foco(page)).toBe("Account");
  // A guarda: com a chave ligada, a volta existe — o conserto não tirou a seta.
  await d.getByRole("switch", {name: "Wrap around at the ends"}).click();
  await review.click();
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(150);
  expect(await foco(page)).toBe("Account");
});

test("Tabs: o clique na aba desligada não a marca como escolhida", async ({page}) => {
  const d = await exemplo(page, "tabs.html", "A tab you cannot choose");
  const arquivo = d.getByRole("tab", {name: "Archive"});
  await acesa(arquivo);
  await arquivo.click({force: true});
  await page.waitForTimeout(150);
  await expect(arquivo).not.toHaveAttribute("aria-selected", "true");
  await expect(arquivo).not.toHaveClass(/\bactive\b/);
  await expect(d.getByRole("tab", {name: "Overview"})).toHaveAttribute("aria-selected", "true");
});

test("CodeBlock com preview: a seta leva o foco e a escolha juntos para Code", async ({page}) => {
  await page.setViewportSize({width: 1440, height: 1000});
  await page.goto(`${SITE}/codeblock.html`);
  const caixa = page.locator(".demo.code-preview").first();
  await caixa.evaluate((el) => { const det = el.closest("details"); if (det) det.open = true; el.scrollIntoView(); });
  const previa = caixa.getByRole("tab", {name: "Preview"});
  await acesa(previa);
  await previa.focus();
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(200);
  expect(await foco(page)).toBe("Code");
  await expect(caixa.getByRole("tab", {name: "Code"})).toHaveAttribute("aria-selected", "true");
  await expect(caixa.locator('[data-panel="code"]')).toBeVisible();
});

test("EventStream follow: rola só a caixa da lista, nunca a página", async ({page}) => {
  const d = await exemplo(page, "eventstream.html", "Following what arrives");
  const chega = d.getByRole("button", {name: "An event arrives"});
  await acesa(chega);
  await d.getByRole("switch", {name: "Follow new events"}).click();
  // O botão no meio da tela: colado no pé, o próprio clique do Playwright rolaria a página para alcançá-lo.
  await chega.evaluate((el) => el.scrollIntoView({block: "center", behavior: "instant"}));
  const antes = await parada(page);
  await chega.click();
  await page.waitForTimeout(400);
  expect(await parada(page)).toBe(antes);
  const caixa = d.getByRole("region", {name: "Event history"});
  const [topo, fim] = await caixa.evaluate((el) => [el.scrollTop, el.scrollHeight - el.clientHeight]);
  expect(fim).toBeGreaterThan(0);
  expect(Math.abs(topo - fim)).toBeLessThanOrEqual(1);
});
