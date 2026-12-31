// O item 32 da verificação de 27/12/2026 (seis escolhas pequenas), no banco `apps/keyboard-probe/leva8-g.html`. Com o código
// de antes (a 0.120.0), reprovam.
import {expect, test, type Page} from "@playwright/test";
import {cantoContinuo} from "./canto";

const abrir = (page: Page, caso: string, q = "") => page.goto(`/apps/keyboard-probe/out/leva8-g.html?caso=${caso}${q}`);
const caixa = (page: Page, sel: string) => page.locator(sel).first().evaluate((e) => e.getBoundingClientRect().toJSON() as DOMRect);
const estilo = (page: Page, sel: string, prop: string) => page.locator(sel).first().evaluate((e, p) => getComputedStyle(e).getPropertyValue(p), prop);
// a cor que o navegador calcula para um token, no mesmo lugar onde a peça está
const cor = (page: Page, sel: string, valor: string) => page.locator(sel).first().evaluate((e, v) => {
  const t = document.createElement("i"); t.style.background = v; e.appendChild(t);
  const c = getComputedStyle(t).backgroundColor; t.remove(); return c;
}, valor);

test.describe("item 32 · as seis", () => {
  test("a casa do código é um círculo de 40", async ({page}) => {
    await abrir(page, "s32a");
    const c = await caixa(page, ".otp-slot");
    expect([c.width, c.height]).toEqual([40, 40]);
  });

  test("a fila do código não passa da tela estreita, mesmo com a letra a 200%", async ({page}) => {
    await page.setViewportSize({width: 320, height: 700});
    await abrir(page, "s32a");
    await page.locator(".otp-slot").first().waitFor();
    await page.addStyleTag({content: "html{font-size:32px}"});
    const sobra = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    await expect.poll(sobra).toBeLessThanOrEqual(0);
  });

  for (const q of ["", "&tema=dark", "&marca=ember"]) {
    test(`o número do sino é vermelho ${q}`, async ({page}) => {
      await abrir(page, "s32b", q);
      expect(await estilo(page, ".notification-count", "background-color")).toBe(await cor(page, "main", "var(--destructive)"));
    });
  }

  test("o item de dentro da lateral começa onde começa o nome do item de cima", async ({page}) => {
    await abrir(page, "s32c");
    const texto = (nome: string) => page.getByRole("link", {name: nome, exact: true}).evaluate((a) => {
      const no = [...a.querySelectorAll("*"), a].flatMap((e) => [...e.childNodes]).find((n) => n.nodeType === 3 && n.textContent!.trim())!;
      const r = document.createRange(); r.selectNodeContents(no); return r.getBoundingClientRect().left;
    });
    expect(Math.abs((await texto("NavList")) - (await texto("Navigation")))).toBeLessThan(1.5);
  });

  test("o registro tem o canto de 22 dos painéis", async ({page}) => {
    await abrir(page, "s32d");
    expect(await estilo(page, ".log-stream", "border-top-left-radius")).toBe(await cantoContinuo(page, 22));
  });

  for (const q of ["", "&tema=dark", "&marca=ember", "&marca=ember&tema=dark"]) {
    test(`o escolhido numa tabela acende a linha inteira, e não só o nome ${q}`, async ({page}) => {
      await abrir(page, "s32e", q);
      const link = page.getByRole("button", {name: "Q4 report.pdf"});
      const linha = 'tr:has(.btn-link[aria-pressed="true"]) td:last-child';
      const acesa = await cor(page, "main", "color-mix(in oklab,var(--primary) 10%,var(--card))");
      expect(await estilo(page, linha, "background-color")).toBe(acesa);
      // Um traço só embaixo do nome: o sublinhado do link. Com a linha inteira acesa, o fio do botão ligado (Ember) sobra.
      expect(await link.evaluate((e) => getComputedStyle(e, "::after").content)).toBe("none");
      expect(await link.evaluate((e) => getComputedStyle(e).textDecorationLine)).toBe("underline");
      await link.hover();
      await page.waitForTimeout(400);
      expect(await link.evaluate((e) => getComputedStyle(e).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
      // outro escolhido: a linha acesa muda
      await page.getByRole("button", {name: "Budget.xlsx"}).click();
      await expect(page.locator('tr:has(.btn-link[aria-pressed="true"])')).toContainText("640 KB");
    });
  }

  test("as barras do gráfico têm o topo arredondado, e numa pilha só a de cima", async ({page}) => {
    await abrir(page, "s32f");
    await page.waitForTimeout(1500);
    const barras = await page.locator("[data-caso='s32f'] .chart").evaluateAll((gs) =>
      gs.map((g) => [...g.querySelectorAll(".recharts-bar")].map((s) =>
        [...s.querySelectorAll("path.recharts-rectangle")].map((p) => / A/.test(p.getAttribute("d")!) || /A\s*4/.test(p.getAttribute("d")!)))));
    expect(barras[0]).toEqual([[true, true, true, true], [true, true, true, true]]);
    expect(barras[1]).toEqual([[false, false, false, false], [true, true, true, true]]);
  });
});
