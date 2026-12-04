import {test, expect} from "@playwright/test";

// A FOLHA COMPACTADA (o lote 146, 04/12/2026): o `@aurea-uds/core/css` entrega `dist/aurea.min.css`, a folha montada sem
// comentário e sem espaço entre as partes. A prova é o NAVEGADOR: cada folha carregada sozinha, o texto de todas as regras
// que ele leu (também as de dentro de `@layer`, `@media`, `@supports` e `@container`) tem de ser o mesmo, na mesma ordem.
// Se o compactador apagasse, juntasse ou reescrevesse uma regra (o defeito da ferramenta medida no lote 112), a lista muda
// e o teste reprova — provado tirando a sombra da `.toolbar` só da compactada. ⚠ O Chromium junta o `-webkit-backdrop-filter`
// ao `backdrop-filter` ao ler a folha: um prefixo apagado não aparece aqui. Esse caso quem pega é a prova de unidade
// (`tests/unit/css-compactado.test.tsx`), que compara as declarações como estão escritas.
async function regrasDoNavegador(p: import("@playwright/test").Page, baseURL: string, folha: string) {
  const url = `${baseURL}/__css-compactado-${folha.replace(/\W/g, "")}`;
  await p.route(url, (r) => r.fulfill({contentType: "text/html; charset=utf-8",
    body: `<!doctype html><html><head><link rel="stylesheet" href="/packages/core/dist/${folha}"></head><body></body></html>`}));
  await p.goto(url, {waitUntil: "load"});
  return p.evaluate(() => {
    const lista: string[] = [];
    const andar = (regras: CSSRuleList) => {
      for (const r of Array.from(regras)) {
        // A regra comum (`CSSStyleRule`) também tem `cssRules` (o aninhamento do CSS), quase sempre vazio: ela entra INTEIRA,
        // com as declarações. Só os blocos (`@layer`, `@media`, `@supports`, `@container`) se abrem.
        const dentro = r instanceof CSSStyleRule ? null : (r as CSSGroupingRule).cssRules;
        if (dentro) { lista.push(r.cssText.slice(0, r.cssText.indexOf("{"))); andar(dentro); }
        else lista.push(r.cssText);
      }
    };
    for (const s of Array.from(document.styleSheets)) andar(s.cssRules);
    return lista;
  });
}

test("a folha compactada é, regra por regra, a mesma que o navegador lê da legível", async ({page: p, baseURL}) => {
  const legivel = await regrasDoNavegador(p, baseURL!, "aurea.css");
  const compactada = await regrasDoNavegador(p, baseURL!, "aurea.min.css");
  expect(legivel.length).toBeGreaterThan(1000);
  expect(compactada).toEqual(legivel);
});
