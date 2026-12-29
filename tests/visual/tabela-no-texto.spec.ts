// A PEÇA DE TABELA DENTRO DE UM TEXTO (`Prose`) É A MESMA PEÇA (o Victor, 29/12/2026: "erro espaço vazio", na página de saúde). A
// regra do texto é da tabela PURA, a do Markdown, que fica do tamanho do que diz e rola por dentro; ela pegava também a
// `DataGrid`, a `Table` e o calendário, que encolhiam e deixavam um vazio à direita. Aqui: a mesma marcação, dentro e fora do
// texto, com as mesmas medidas; e a tabela pura continua como era.
import {expect, test} from "@playwright/test";

for (const [peca, pagina, raiz] of [["DataGrid", "datagrid", ".datagrid"], ["Table", "table", ".table-wrap, table.table"], ["Calendar", "calendar", ".calendar"]] as const) {
  test(`${peca} dentro de um texto tem as mesmas medidas que fora dele`, async ({page}) => {
    await page.setViewportSize({width: 1440, height: 900});
    await page.goto(`/apps/catalog/${pagina}.html`);
    const [fora, dentro] = await page.evaluate((raiz) => {
      const peca = document.querySelector(`.demo-panel :is(${raiz})`)!;
      return ["", "prose"].map((classe) => {
        const caixa = document.createElement("div");
        caixa.className = classe;
        // a letra e a entrelinha se herdam de qualquer lugar: iguais nos dois lados, para medir só a regra da tabela
        caixa.style.cssText = "inline-size:840px;max-inline-size:none;font-size:1rem;line-height:1.5";
        caixa.append(peca.cloneNode(true));
        document.querySelector("main")!.prepend(caixa);
        const tabela = caixa.querySelector("table")!;
        const medidas = [tabela, ...tabela.querySelectorAll("th,td")].slice(0, 12).map((e) => {
          const r = e.getBoundingClientRect(), s = getComputedStyle(e);
          return [Math.round(r.width), Math.round(r.height), s.display, s.paddingTop, s.paddingLeft, s.color, s.borderBottomColor].join(" ");
        });
        caixa.remove();
        return medidas;
      });
    }, raiz);
    expect(fora.length).toBeGreaterThan(1);
    expect(dentro).toEqual(fora);
  });
}

test("a tabela pura do texto continua do tamanho do que diz, com a linha dela", async ({page}) => {
  await page.goto("/apps/catalog/saude.html");
  const m = await page.evaluate(() => {
    const caixa = document.createElement("div");
    caixa.className = "prose";
    caixa.style.cssText = "inline-size:840px;max-inline-size:none";
    caixa.innerHTML = "<table><thead><tr><th>Plan</th></tr></thead><tbody><tr><td>Free</td></tr></tbody></table>";
    document.querySelector("main")!.prepend(caixa);
    const t = caixa.querySelector("table")!, d = getComputedStyle(caixa.querySelector("td")!);
    return {display: getComputedStyle(t).display, largura: t.getBoundingClientRect().width, recheio: d.paddingTop, linha: d.borderBottomColor};
  });
  expect(m.display).toBe("block");
  expect(m.largura).toBeLessThan(200);
  expect(m.recheio).toBe("8px");
  expect(m.linha).not.toBe("rgba(0, 0, 0, 0)");
});

for (const largura of [1280, 1440, 1920]) {
  test(`na página de saúde, as tabelas enchem a caixa (${largura})`, async ({page}) => {
    await page.setViewportSize({width: largura, height: 900});
    await page.goto("/apps/catalog/saude.html", {waitUntil: "networkidle"});
    const sobras = await page.locator(".datagrid .table-wrap").evaluateAll((l) => l.map((e) => Math.round(e.clientWidth - e.querySelector("table")!.getBoundingClientRect().width)));
    expect(sobras.length).toBeGreaterThan(1);
    for (const s of sobras) expect(s).toBeLessThanOrEqual(12);
  });
}
