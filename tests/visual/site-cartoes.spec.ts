import {test, expect} from "@playwright/test";

// OS CARTÕES DAS LISTAS DE COMPONENTES (V27-59, 30/12/2026): a peça de verdade no cartão, inteira e no meio. Antes, os 79
// cartões do celular e dez da web mostravam só um ícone, e boa parte das outras miniaturas saía cortada ou de lado.
// Ficam com o ícone só as duas que não desenham sem medir a tela: o editor de código na web e o gráfico no celular.
// Provado contra o defeito: com o código de antes (`ed898938e`), os dois reprovam.
const base = process.env.BASE_SITE ?? "";

for (const [pagina, total, soIcone] of [["components.html", 140, "codeeditor"], ["native.html", 79, "chart"]] as const) {
  test(`${pagina}: cada cartão mostra a peça inteira e no meio`, async ({page}) => {
    test.setTimeout(120_000);
    await page.setViewportSize({width: 1280, height: 900});
    await page.goto(`${base}/apps/catalog/${pagina}`);
    for (const botao of await page.locator("[data-cat-mais]").all()) await botao.click();
    const altura = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y < altura; y += 500) {
      await page.evaluate(y => scrollTo({top: y, behavior: "instant"}), y);
      await page.waitForTimeout(50);
    }
    await page.waitForTimeout(800);
    const r = await page.evaluate(() => {
      type Caixa = {l: number; t: number; r: number; b: number};
      const pinta = (el: Element, e: CSSStyleDeclaration) => /^(svg|img|input|textarea|select|canvas|video|meter|progress)$/i.test(el.tagName)
        || e.backgroundImage !== "none" || !/^(transparent|rgba\(.*, 0\))$|\/ 0\)$/.test(e.backgroundColor) || e.boxShadow !== "none";
      const somar = (u: Caixa | null, q: DOMRect) => !q.width || !q.height || (q.width <= 1 && q.height <= 1) ? u : !u ? {l: q.left, t: q.top, r: q.right, b: q.bottom}
        : {l: Math.min(u.l, q.left), t: Math.min(u.t, q.top), r: Math.max(u.r, q.right), b: Math.max(u.b, q.bottom)};
      const desenho = (no: Element, u: Caixa | null): Caixa | null => {
        const e = getComputedStyle(no);
        if (e.display === "none" || e.opacity === "0") return u;
        const visivel = e.visibility !== "hidden";
        if (visivel && e.display !== "contents" && pinta(no, e)) u = somar(u, no.getBoundingClientRect());
        if (no.tagName.toLowerCase() === "svg") return u;
        if (e.overflowX !== "visible" && e.display !== "contents") return visivel ? somar(u, no.getBoundingClientRect()) : u;
        for (const f of no.childNodes) {
          if (f.nodeType === 1) u = desenho(f as Element, u);
          else if (f.nodeType === 3 && visivel && f.textContent!.trim()) {
            const faixa = document.createRange(); faixa.selectNodeContents(f);
            u = somar(u, faixa.getBoundingClientRect());
          }
        }
        return u;
      };
      return [...document.querySelectorAll<HTMLElement>("[data-cat-item]")].map(cartao => {
        const caixa = cartao.querySelector(".cat-previa")!.getBoundingClientRect();
        const torta = cartao.querySelector(".cat-previa-torta")!;
        const icone = torta.classList.contains("cat-previa-icone");
        const u = icone ? null : [...torta.children].reduce<Caixa | null>((u, f) => desenho(f, u), null);
        return {
          nome: cartao.dataset.nome!, icone,
          vazio: !icone && !u,
          sobra: u ? Math.max(caixa.left - u.l, u.r - caixa.right, caixa.top - u.t, u.b - caixa.bottom) : 0,
          fora: u ? Math.max(Math.abs((u.l + u.r) / 2 - (caixa.left + caixa.right) / 2), Math.abs((u.t + u.b) / 2 - (caixa.top + caixa.bottom) / 2)) : 0,
        };
      });
    });
    expect(r.length).toBe(total);
    expect.soft(r.filter(x => x.icone).map(x => x.nome), "só com o ícone").toEqual([soIcone]);
    expect.soft(r.filter(x => x.vazio).map(x => x.nome), "cartão em branco").toEqual([]);
    expect.soft(r.filter(x => x.sobra > 2).map(x => `${x.nome} ${Math.round(x.sobra)}`), "cortada").toEqual([]);
    expect.soft(r.filter(x => x.fora > 8).map(x => `${x.nome} ${Math.round(x.fora)}`), "fora do meio").toEqual([]);
  });
}
