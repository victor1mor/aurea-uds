import {test, expect, type Page} from "@playwright/test";
import {createElement as h} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {readdirSync, readFileSync} from "node:fs";
import * as A from "../../packages/react/dist/index.js";
import {highlightCode} from "../../packages/react/dist/code-highlight.js";

// O CÓDIGO NÃO APARECE ATRAVÉS DO BOTÃO DE COPIAR (item 40, 29/12/2026). Duas perguntas: o botão é opaco (parado e com o
// mouse em cima), e, com a linha rolada até o fim (na direita para a esquerda, no começo), nenhuma letra fica atrás dele —
// o que nem rola não pode ficar atrás. Letra por letra (`Range`). No meio da rolagem a linha passa por trás do botão.
const longa = (n: number) => `import {Button, Card, Dialog, Field, Input, Select, Tooltip} from "@aurea-uds/react"; // ${"x".repeat(n)}`;
const CURTA = "npm install @aurea-uds/react";
const TRES = [longa(10), "", "const total = 12;", longa(40), "export {total};"].join("\n");
const bloco = (props: Record<string, unknown>, codigo: string) => renderToStaticMarkup(h(A.CodeBlock, {language: "tsx", copyable: true, ...props}, codigo));
const CASOS: Record<string, string> = {
  curta: bloco({}, CURTA),
  comprida: bloco({}, longa(60)),
  tres: bloco({highlight: highlightCode}, TRES),
  comWrap: bloco({wrap: true, lineNumbers: true}, TRES),
  numerada: bloco({lineNumbers: true, highlight: highlightCode}, TRES),
  recolhida: bloco({maxLines: 3}, TRES),
  marcada: bloco({highlightedLines: [1], highlight: highlightCode}, TRES),
  diferenca: bloco({diff: {added: [1], removed: [4]}}, TRES),
  empilhada: bloco({preview: "x", previewLayout: "stacked", highlight: highlightCode}, TRES),
  empilhadaSemCor: bloco({preview: "x", previewLayout: "stacked"}, TRES),
  empilhadaNumerada: bloco({preview: "x", previewLayout: "stacked", lineNumbers: true, highlight: highlightCode}, longa(30)),
  emAbas: renderToStaticMarkup(h(A.CodeBlock, {copyable: true, tabs: [{label: "npm", code: longa(30)}, {label: "pnpm", code: CURTA}]})),
};

/** Em cada caixa visível com o botão: as letras pintadas atrás dele com a rolagem na ponta, e a cor de fundo dele. */
function medir(page: Page) {
  return page.evaluate(() => {
    document.querySelectorAll("details").forEach((d) => { d.open = true; });
    document.querySelectorAll(".code-block-wrap").forEach((w) => {
      for (let n: Element | null = w; n && n !== document.body; n = n.parentElement) if ((n as HTMLElement).hidden) (n as HTMLElement).hidden = false;
    });
    const r = document.createRange();
    const res: {caixa: string; cobertas: string; fundo: string}[] = [];
    for (const w of document.querySelectorAll<HTMLElement>(".code-block-wrap")) {
      const bt = w.querySelector<HTMLElement>(":scope > .copy-code"), pre = w.querySelector<HTMLElement>(":scope > .code-block");
      if (!bt || !pre || !bt.getBoundingClientRect().width) continue;
      // a miniatura de "peças relacionadas" é um desenho parado (`inert`): não rola
      if (w.closest("[inert]")) continue;
      w.scrollIntoView({block: "center", behavior: "instant"});
      pre.scrollLeft = getComputedStyle(w).direction === "rtl" ? 0 : pre.scrollWidth - pre.clientWidth;
      const p = pre.getBoundingClientRect(), esq = p.left + pre.clientLeft, topo = p.top + pre.clientTop;
      const dir = esq + pre.clientWidth, base = topo + pre.clientHeight, bb = bt.getBoundingClientRect();
      let cobertas = "";
      const tw = document.createTreeWalker(pre, NodeFilter.SHOW_TEXT);
      while (tw.nextNode()) {
        const no = tw.currentNode as Text;
        for (let k = 0; k < no.length; k++) {
          if (/\s/.test(no.data[k])) continue;
          r.setStart(no, k); r.setEnd(no, k + 1);
          const c = r.getBoundingClientRect();
          const largura = Math.min(c.right, bb.right, dir) - Math.max(c.left, bb.left, esq);
          const altura = Math.min(c.bottom, bb.bottom, base) - Math.max(c.top, bb.top, topo);
          if (largura > 0.5 && altura > 0.5 && cobertas.length < 20) cobertas += no.data[k];
        }
      }
      pre.scrollLeft = 0;
      res.push({caixa: `${w.className} | ${(pre.textContent ?? "").slice(0, 40)}`, cobertas, fundo: getComputedStyle(bt).backgroundColor});
    }
    return res;
  });
}

/** O alfa de uma cor calculada: `rgb(…)` e `oklab(…)` sem barra são opacas. */
const alfa = (c: string) => {
  if (c === "transparent") return 0;
  const m = c.match(/\/\s*([\d.]+)\s*\)/) ?? c.match(/^rgba\([^)]*,\s*([\d.]+)\)/);
  return m ? Number(m[1]) : 1;
};

async function pagina(page: Page, baseURL: string, nome: string, corpo: string, atributos = "") {
  const url = `${baseURL}/__${nome}`;
  await page.route(url, (rota) => rota.fulfill({contentType: "text/html; charset=utf-8",
    body: `<!doctype html><html data-theme="light" ${atributos}><head><meta charset="utf-8"><link rel="stylesheet" href="/packages/core/dist/aurea.css"></head>
      <body style="margin:0;padding:16px;background:var(--background)">${corpo}</body></html>`}));
  await page.goto(url, {waitUntil: "networkidle"});
  await page.evaluate(() => document.fonts.ready);
}

const MODOS = [
  {nome: "no computador", largura: 900, atributos: "", toque: false},
  {nome: "no celular", largura: 390, atributos: "", toque: true},
  {nome: "com letra grande", largura: 390, atributos: 'data-text-size="lg"', toque: false},
  {nome: "da direita para a esquerda", largura: 390, atributos: 'dir="rtl"', toque: false},
];
for (const m of MODOS) {
  test.describe(m.nome, () => {
    test.use({viewport: {width: m.largura, height: 800}, hasTouch: m.toque, isMobile: m.toque, reducedMotion: "reduce"});
    for (const [caso, marcacao] of Object.entries(CASOS)) {
      test(`${caso}: na ponta da rolagem nenhuma letra atrás, e o botão é opaco · ${m.nome}`, async ({page, baseURL}) => {
        await pagina(page, baseURL!, `copiar-${caso}`, marcacao, m.atributos);
        const caixas = await medir(page);
        expect(caixas.length).toBeGreaterThan(0);
        for (const c of caixas) {
          expect(c.cobertas, `letras atrás do botão em ${c.caixa}`).toBe("");
          expect(alfa(c.fundo), `fundo do botão transparente (${c.fundo}) em ${c.caixa}`).toBe(1);
        }
      });
    }
  });
}

// Na caixa empilhada, a reserva vai só nas linhas da altura do botão: uma linha comprida lá embaixo que já cabia não passa a
// rolar (a caixa não ganha barra de rolagem, e não cresce).
test("empilhada: a linha comprida lá embaixo, que cabia, continua sem rolar", async ({page, baseURL}) => {
  await page.setViewportSize({width: 900, height: 800});
  const monta = (n: number) => pagina(page, baseURL!, "cabe", bloco({preview: "x", previewLayout: "stacked", highlight: highlightCode},
    [CURTA, "", "const a = 1;", "const b = 2;", "// " + "y".repeat(n)].join("\n")));
  // Quantas letras levam a linha até o meio do botão: medido, porque o Linux da CI arredonda a largura de cada letra (7 onde
  // aqui são 7,8), e com um número fixo a linha parava antes do botão e a prova não exercitava nada.
  await monta(100);
  const letras = await page.evaluate(() => {
    const linha = document.querySelectorAll("pre .code-line")[4]; const rg = document.createRange(); rg.selectNodeContents(linha);
    const l = rg.getBoundingClientRect(), bt = document.querySelector(".copy-code")!.getBoundingClientRect();
    return Math.floor((bt.left + bt.width / 2 - l.left) / (l.width / 103)) - 3;
  });
  await page.unroute(`${baseURL}/__cabe`);
  await monta(letras);
  const m = await page.evaluate(() => {
    const pre = document.querySelector("pre")!; const bt = document.querySelector(".copy-code")!.getBoundingClientRect();
    const linha = pre.querySelectorAll(".code-line")[4]; const rg = document.createRange(); rg.selectNodeContents(linha);
    return {rola: pre.scrollWidth - pre.clientWidth, fim: rg.getBoundingClientRect().right, botao: bt.left, borda: pre.getBoundingClientRect().right};
  });
  // a linha passa da coluna do botão (sem isso o teste não exercita nada) e mesmo assim nada rola
  expect(m.fim).toBeGreaterThan(m.botao);
  expect(m.fim).toBeLessThan(m.borda);
  expect(m.rola).toBeLessThanOrEqual(0);
});

// Nada aparece ATRAVÉS do botão: o fundo dele é opaco parado e com o mouse em cima, nos dois temas, na Gold e na Ember.
for (const tema of ["light", "dark"]) for (const marca of ["", "ember"]) {
  test(`o fundo do botão é opaco, parado e com o mouse · ${tema} ${marca || "gold"}`, async ({page, baseURL}) => {
    await page.emulateMedia({reducedMotion: "reduce"});
    await pagina(page, baseURL!, "opaco", bloco({}, CURTA));
    await page.evaluate(([t, m]) => { document.documentElement.setAttribute("data-theme", t); if (m) document.documentElement.setAttribute("data-brand", m); }, [tema, marca]);
    const botao = page.locator(".copy-code");
    const fundo = () => botao.evaluate((e) => getComputedStyle(e).backgroundColor);
    await page.waitForTimeout(400);
    expect(alfa(await fundo()), `parado: ${await fundo()}`).toBe(1);
    await botao.hover(); await page.waitForTimeout(400);
    expect(alfa(await fundo()), `com o mouse: ${await fundo()}`).toBe(1);
  });
}

// TODAS AS PÁGINAS DO SITE que têm o botão (peça, padrão, bloco, receita, versão), no computador e no celular.
const PASTA = "apps/catalog";
const PAGINAS = readdirSync(PASTA).filter((f) => f.endsWith(".html") && /copy-code/.test(readFileSync(`${PASTA}/${f}`, "utf8"))).sort();
const PARTES = 8;
for (const largura of [1280, 390]) {
  for (let parte = 0; parte < PARTES; parte++) {
    test(`site a ${largura}: nenhuma letra atrás do botão de copiar (parte ${parte + 1} de ${PARTES})`, async ({page}) => {
      test.setTimeout(240_000);
      await page.setViewportSize({width: largura, height: largura === 390 ? 844 : 663});
      await page.emulateMedia({reducedMotion: "reduce"});
      const ruins: string[] = [];
      for (const nome of PAGINAS.filter((_, i) => i % PARTES === parte)) {
        await page.goto(`/${PASTA}/${nome}`, {waitUntil: "load"});
        await page.evaluate(() => document.fonts.ready);
        for (const c of await medir(page)) {
          if (c.cobertas || alfa(c.fundo) !== 1) ruins.push(`${nome}: ${c.cobertas}|${c.fundo} ${c.caixa.slice(0, 60)}`);
        }
      }
      expect(ruins.slice(0, 15), `${ruins.length} caixa(s) com defeito`).toEqual([]);
    });
  }
}
