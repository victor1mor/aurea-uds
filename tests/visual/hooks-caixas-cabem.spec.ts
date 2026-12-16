// A PÁGINA HOOKS: NADA SAI DO CARTÃO (14/12/2026, achado do Victor na bancada do AUR-016). Na caixa "Try it" do
// `useSidebar`, a lateral de exemplo ficava ao lado dos botões num cartão de 404, e o `sidebar.toggle()` e a leitura
// saíam 53 para fora dele (a pergunta `@container` subia até a seção, larga). Agora o cartão é o contêiner, e a demo
// empilha. Mede, em quatro larguras e nos dois temas, todo filho visível de todo cartão da página — o que não está dentro
// de algo que rola tem de caber. O site de antes reprova em 1280 e 1560.
import {expect, test} from "@playwright/test";

for (const largura of [1560, 1280, 768, 375]) for (const tema of ["light", "dark"] as const) {
  test(`Hooks: nenhum filho sai do cartão — ${largura} · ${tema}`, async ({page}) => {
    await page.setViewportSize({width: largura, height: 900});
    await page.goto("/apps/catalog/hooks.html", {waitUntil: "networkidle"});
    await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, tema);
    await page.evaluate(() => document.fonts.ready);
    const fora = await page.evaluate(() => {
      const out: string[] = [];
      for (const c of document.querySelectorAll("main .card")) {
        const cr = c.getBoundingClientRect();
        for (const e of c.querySelectorAll("*")) {
          if (!e.checkVisibility()) continue;
          const r = e.getBoundingClientRect();
          if (r.right <= cr.right + 1) continue;
          let a = e.parentElement, rola = false;
          while (a && a !== c) { if (["auto", "scroll", "hidden"].includes(getComputedStyle(a).overflowX)) { rola = true; break; } a = a.parentElement; }
          if (!rola) out.push(`${c.closest("section")?.id}: ${e.tagName}.${String(e.className).slice(0, 25)} +${Math.round(r.right - cr.right)}`);
        }
      }
      return [...new Set(out)];
    });
    expect(fora).toEqual([]);
  });
}

test("Hooks: o sidebar.toggle() da caixa do useSidebar troca a leitura", async ({page}) => {
  await page.goto("/apps/catalog/hooks.html", {waitUntil: "networkidle"});
  const demo = page.locator("#useSidebar-demo");
  await demo.scrollIntoViewIfNeeded();
  const ler = () => page.locator("[data-hk-lateral-estado]").textContent();
  expect(await ler()).toContain("// false");
  await demo.getByRole("button", {name: /toggle/}).click();
  await expect.poll(ler).toContain("// true");
});
