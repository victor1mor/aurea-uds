import {expect, test} from "@playwright/test";
import {readdirSync} from "node:fs";
import {join} from "node:path";
import {esperarTransicoes} from "./esperar-transicoes";

// AS CAIXAS DAS PÁGINAS DO CELULAR (item 68 da prontidão da 1.0, 30/12/2026). O pedido de 21/10/2026 ("alguns componentes não
// esta sendo apresentados de forma centralizada") tinha sido atendido e vigiado só na web. A mesma régua da prova da web
// (`moldura-da-previa.spec.ts`: a tinta no centro, com folga de 8), agora nas páginas `native-*.html`, com as peças vivas.
const DIR = join(process.cwd(), "apps/catalog");
const PAGINAS = readdirSync(DIR).filter((f) => /^native-.*\.html$/.test(f)).sort();

// A caixa fora do centro DE PROPÓSITO, cada uma com o motivo medido. A lista só diminui: a que voltar ao centro sai dela.
const FORA_DO_CENTRO: Record<string, string> = {
  "Checkbox:5": "o rótulo longo quebra dentro dos 26rem, e a linha mais comprida não chega à borda: a caixa do texto está no centro",
  "Paragraph:0": "o parágrafo quebra dentro dos 32rem, e a linha mais comprida não chega à borda: a caixa do texto está no centro",
  "Text:7": "o parágrafo quebra dentro dos 28rem, e a linha mais comprida não chega à borda: a caixa do texto está no centro",
  "PhotoInput:2": "a fila reserva à direita o lugar do X da última foto (a peça, R-22)",
  "PhotoInput:6": "a fila reserva à direita o lugar do X da última foto (a peça, R-22)",
  "ScrollShadow:3": "o lado \"plain\" não tem fundo: a tinta dele é o texto, à esquerda da coluna, e as duas colunas estão no centro",
  "Badge:8": "a fila começa na esquerda de uma largura fixa de propósito (reauditoria de 14/12/2026): o \"Refresh\" que "
    + "vira \"Refreshing\" fica mais largo e, centralizado, levava o botão da carta para o lado",
};

// A TINTA de uma caixa: o retângulo do que se vê (o desenho da prova da web, com uma diferença: a linha fina, de 1, conta —
// no celular o separador é a peça do exemplo, e sem ele a caixa parecia torta).
const TINTA = `window.tintaDe = (raiz) => {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const corte = (el, r) => {
    let a = r.left, b = r.top, c = r.right, d = r.bottom;
    for (let e = el; e && e !== raiz; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.overflowX === "visible" && cs.overflowY === "visible") continue;
      const q = e.getBoundingClientRect();
      a = Math.max(a, q.left); b = Math.max(b, q.top); c = Math.min(c, q.right); d = Math.min(d, q.bottom);
    }
    return {left: a, top: b, right: c, bottom: d, width: c - a, height: d - b};
  };
  const soma = (r) => { if (r.width < 1 || r.height < 1 || (r.width < 2 && r.height < 2)) return;
    x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom); };
  const some = (el) => { for (let e = el; e && e !== raiz; e = e.parentElement) {
    const cs = getComputedStyle(e); if (cs.visibility === "hidden" || cs.display === "none" || cs.opacity === "0") return true; } return false; };
  const tw = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  for (let t = tw.nextNode(); t; t = tw.nextNode()) {
    if (!t.textContent.trim() || some(t.parentElement)) continue;
    const r = document.createRange(); r.selectNodeContents(t);
    for (const q of r.getClientRects()) soma(corte(t.parentElement, q));
  }
  for (const el of raiz.querySelectorAll("*")) {
    if (some(el)) continue;
    const cs = getComputedStyle(el);
    if (el instanceof SVGSVGElement || /^(INPUT|IMG|CANVAS|VIDEO|TEXTAREA)$/.test(el.tagName)
      || !/rgba\\(.*,\\s*0(\\.00)?\\)$|transparent/.test(cs.backgroundColor) || cs.backgroundImage !== "none" || cs.boxShadow !== "none") soma(corte(el, el.getBoundingClientRect()));
  }
  return {x0, y0, x1, y1};
};`;

test("toda caixa das páginas do celular tem a peça no centro, já viva", async ({page}) => {
  test.setTimeout(15 * 60_000);
  await page.addInitScript(TINTA);
  await page.setViewportSize({width: 1280, height: 663});
  const erros: string[] = [];
  const usadas = new Set<string>();
  for (const arquivo of PAGINAS) {
    await page.goto(`/apps/catalog/${arquivo}`);
    const caixas = page.locator(".nativo-previa").locator("xpath=..");
    const n = await caixas.count();
    for (let i = 0; i < n; i++) {
      const caixa = caixas.nth(i);
      await caixa.evaluate((c) => { const d = c.closest("details"); if (d) d.open = true; });
      await caixa.scrollIntoViewIfNeeded();
      // Viva: o desenho parado dos dois temas (`data-nativo-tema`) dá lugar à peça.
      await page.waitForFunction((el) => !(el as HTMLElement).querySelector("[data-nativo-tema]"), await caixa.elementHandle(), {timeout: 4000});
      await page.waitForTimeout(150);
      await esperarTransicoes(page);
      const m = await caixa.evaluate((c) => {
        const t = (window as unknown as {tintaDe: (r: Element) => Record<string, number>}).tintaDe(c);
        const p = c.getBoundingClientRect();
        const nome = (c.querySelector(".nativo-previa") as HTMLElement).dataset.vivoNativo!;
        const cresceu = p.height > parseFloat(getComputedStyle(c).minHeight) + 1;
        return {nome, vazia: t.x0 === Infinity, cabe: t.y1 - t.y0 <= p.height - 2 * 16, cresceu,
          dx: Math.round((t.x0 + t.x1) / 2 - (p.left + p.width / 2)), dy: Math.round((t.y0 + t.y1) / 2 - (p.top + p.height / 2))};
      });
      if (m.vazia) { erros.push(`${arquivo} ${m.nome}: a caixa está vazia`); continue; }
      if (Math.abs(m.dx) <= 8 && (!m.cabe || m.cresceu || Math.abs(m.dy) <= 8)) continue;
      if (FORA_DO_CENTRO[m.nome]) { usadas.add(m.nome); continue; }
      erros.push(`${arquivo} ${m.nome}: fora do centro (${m.dx}, ${m.dy})`);
    }
  }
  for (const nome of Object.keys(FORA_DO_CENTRO)) if (!usadas.has(nome)) erros.push(`${nome}: está no centro — tire da lista`);
  expect(erros).toEqual([]);
});
