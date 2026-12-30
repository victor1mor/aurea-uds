import {test, expect} from "@playwright/test";

// AS TABELAS DOS EXEMPLOS APARECEM INTEIRAS (a verificação da 1.0, item 47). Sem `fit`, a tabela pede 720 de largura, e no
// computador a caixa do exemplo tem menos: a última coluna saía cortada ("Viewer", "Remov", "Transfer"). No computador, o
// exemplo mostra as colunas inteiras; no celular a tabela rola, e está certo.
// Provado contra o defeito: com o site da 0.118.0 reprovam os exemplos principais da DataGrid e da Table e as telas prontas.

const CATALOGO = process.env.AUREA_CATALOGO ?? "/apps/catalog";

// página, e a posição da caixa de exemplo nela (0 é o exemplo principal).
const CAIXAS: [string, number][] = [
  ["datagrid", 0], ["datagrid", 1], ["datagrid", 2], ["datagrid", 4], ["datagrid", 5], ["datagrid", 6],
  ["table", 0], ["table", 1], ["table", 2], ["table", 3], ["table", 4],
  ["block-members-table", 0], ["block-resource-workbench", 0], ["block-analytics-workbench", 0],
  ["recipe-file-cloud", 0], ["recipe-maps-logistics", 0],
];

for (const largura of [1280, 1440]) {
  test(`as tabelas dos exemplos cabem inteiras a ${largura}`, async ({page: p}) => {
    test.setTimeout(120_000);
    await p.emulateMedia({reducedMotion: "reduce"});
    await p.setViewportSize({width: largura, height: 900});
    const cortadas: string[] = [];
    let aberta = "";
    for (const [pagina, indice] of CAIXAS) {
      if (pagina !== aberta) await p.goto(`${CATALOGO}/${pagina}.html`, {waitUntil: "networkidle"});
      aberta = pagina;
      const caixa = p.locator("[data-panel='preview']").nth(indice);
      // O exemplo mora numa sanfona fechada: abre antes de medir.
      await caixa.evaluate((e) => { const d = e.closest("details"); if (d) d.open = true; e.scrollIntoView(); });
      if (await caixa.getAttribute("data-vivo")) await expect(caixa).toHaveAttribute("data-ligada", "sim");
      const sobra = await caixa.evaluate(async (e) => {
        await document.fonts.ready;
        const tabelas = [...e.querySelectorAll("table")];
        if (!tabelas.length) return -1;
        let maior = 0;
        for (const tabela of tabelas) {
          // Quanto cada caixa que segura a tabela esconde dela, à direita.
          for (let dono = tabela.parentElement; dono && dono !== e.parentElement; dono = dono.parentElement) {
            if (getComputedStyle(dono).overflowX === "visible") continue;
            maior = Math.max(maior, dono.scrollWidth - dono.clientWidth);
          }
          maior = Math.max(maior, Math.round(tabela.getBoundingClientRect().right - e.getBoundingClientRect().right));
        }
        return maior;
      });
      if (sobra !== 0 && sobra !== 1) cortadas.push(`${pagina}#${indice}: ${sobra === -1 ? "sem tabela" : `${sobra} escondidos`}`);
    }
    expect(cortadas).toEqual([]);
  });
}
