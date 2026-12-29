import {expect, test, type Page} from "@playwright/test";
import {readdirSync, readFileSync} from "node:fs";
import {join} from "node:path";

// O EXEMPLO DO ALTO MOSTRA A PEÇA (item 37, 29/12/2026). A caixa "Playground" de cada página de peça abraçava o
// conteúdo: a peça larga encolhia a zero (caixa vazia), saía cortada, ou dava lugar a um ícone. Aqui, em toda página
// com a caixa: a peça tem tamanho, não é o ícone de emergência, nada passa da caixa nem rola para o lado, e a peça
// larga ganha a linha inteira, embaixo do texto.
const DIR = join(process.cwd(), "apps/catalog");
const PAGINAS = readdirSync(DIR).filter((f) => f.endsWith(".html") && !f.startsWith("native-")
  && readFileSync(join(DIR, f), "utf8").includes("data-comp-peca")).sort();
// As páginas em que a peça ocupa a largura toda (as que encolhiam a zero ou saíam espremidas).
const LARGAS = ["appshell", "aspectratio", "bottomnav", "chart", "chartlegend", "charttooltip", "codeblock", "codeeditor",
  "datagrid", "datastate", "dependencygraph", "grid", "header", "logstream", "mediaplayer", "mediaplayershell",
  "modelusage", "multicombobox", "numberfield", "progress", "section", "separator", "sidebar", "skeleton", "slider",
  "stepper", "table"].map((n) => `${n}.html`);
// Rolam para o lado por serem o que são: a linha de código longa no editor, e os slides do carrossel.
const ROLA = ["carousel.html", "codeeditor.html"];

async function medir(page: Page) {
  const boia = page.locator(".comp-teste-boia");
  if (await boia.getAttribute("data-vivo")) {
    await expect(boia).toHaveAttribute("data-ligada", "sim", {timeout: 15_000});
    await page.waitForTimeout(600); // o gráfico e o grafo se ajustam à largura depois de acender
  }
  const moldura = boia.locator("iframe");
  if (await moldura.count()) {
    await expect.poll(() => moldura.evaluate((f: HTMLIFrameElement) => f.contentDocument?.readyState === "complete"
      && (f.contentDocument.body?.getBoundingClientRect().height ?? 0) > 0), {timeout: 15_000}).toBe(true);
  }
  return page.evaluate(() => {
    const caixa = document.querySelector(".comp-teste-peca")!;
    const boia = caixa.querySelector<HTMLElement>(".comp-teste-boia")!;
    const c = caixa.getBoundingClientRect();
    const temFormas = !!document.querySelector("template[data-comp-forma]");
    const icone = !temFormas && boia.children.length === 1 && boia.firstElementChild!.matches("svg.icon-xl");
    // O pedaço que se vê de cada parte: o retângulo dela, aparado por quem corta ou rola entre ela e a caixa.
    let esquerda = Infinity, direita = -Infinity, alto = 0;
    const fora: string[] = [], rola: string[] = [];
    for (const e of boia.querySelectorAll<HTMLElement>("*")) {
      const s = getComputedStyle(e);
      // `checkVisibility` vê também o painel fechado da sanfona (`content-visibility`).
      if (!e.checkVisibility({visibilityProperty: true}) || s.position === "fixed" || e.closest(".sr-only")) continue;
      if (e.matches(".react-flow__viewport")) continue; // a camada que se arrasta: não pinta nada
      const nome = `${e.tagName.toLowerCase()}.${String(e.getAttribute("class") ?? "").split(" ")[0]}`;
      if (/auto|scroll/.test(s.overflowX) && e.scrollWidth - e.clientWidth > 1 && e.clientWidth > 1) rola.push(nome);
      let {left, right, top, bottom} = e.getBoundingClientRect();
      for (let p = e.parentElement; p && p !== boia; p = p.parentElement) {
        const o = getComputedStyle(p);
        const r = p.getBoundingClientRect();
        if (o.overflowX !== "visible") { left = Math.max(left, r.left); right = Math.min(right, r.right); }
        if (o.overflowY !== "visible") { top = Math.max(top, r.top); bottom = Math.min(bottom, r.bottom); }
      }
      if (right - left < 1 || bottom - top < 0.5) continue;
      esquerda = Math.min(esquerda, left);
      direita = Math.max(direita, right);
      alto = Math.max(alto, bottom - top);
      if (c.left - left > 1.5 || right - c.right > 1.5 || c.top - top > 1.5 || bottom - c.bottom > 1.5) fora.push(nome);
    }
    const texto = document.querySelector(".comp-palco > :first-child")!.getBoundingClientRect();
    const palco = document.querySelector(".comp-teste")!.getBoundingClientRect();
    return {icone, largura: Math.max(0, direita - esquerda), alto, fora: fora.slice(0, 3), rola: rola.slice(0, 3),
      embaixo: palco.top >= texto.bottom - 1, boia: boia.getBoundingClientRect().width};
  });
}

for (const [largura, altura, tema] of [[1280, 663, "light"], [1440, 900, "dark"], [390, 844, "dark"]] as const) {
  test(`o exemplo do alto mostra a peça, inteira (${largura}, ${tema})`, async ({page}) => {
    test.setTimeout(8 * 60_000);
    await page.setViewportSize({width: largura, height: altura});
    await page.emulateMedia({reducedMotion: "reduce", colorScheme: tema});
    const defeitos: string[] = [];
    for (const pagina of PAGINAS) {
      await page.goto(`/apps/catalog/${pagina}`);
      await page.evaluate((t) => { document.documentElement.dataset.theme = t; return document.fonts.ready; }, tema);
      let m;
      try { m = await medir(page); } catch (e) { defeitos.push(`${pagina}: ${String(e).split("\n")[0].slice(0, 120)}`); continue; }
      const d: string[] = [];
      if (m.icone) d.push("só o ícone");
      if (m.largura < 12 || m.alto < 1) d.push(`nada pintado (${Math.round(m.largura)}×${Math.round(m.alto)})`);
      if (m.fora.length) d.push(`passa da caixa: ${m.fora.join(" ")}`);
      if (m.rola.length && !ROLA.includes(pagina)) d.push(`rola para o lado: ${m.rola.join(" ")}`);
      if (LARGAS.includes(pagina)) {
        if (!m.embaixo) d.push("peça larga ao lado do texto");
        // Antes a caixa tinha no máximo 291 ao lado do texto.
        if (m.largura < (largura < 700 ? 150 : 320)) d.push(`peça larga espremida (${Math.round(m.largura)} de ${Math.round(m.boia)})`);
      }
      if (d.length) defeitos.push(`${pagina}: ${d.join("; ")}`);
    }
    expect(PAGINAS.length).toBeGreaterThan(100);
    expect(defeitos).toEqual([]);
  });
}
