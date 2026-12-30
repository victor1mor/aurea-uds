import {expect, test, type Page} from "@playwright/test";
import {readFileSync} from "node:fs";
import {createElement as h} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import * as A from "../../packages/react/dist/index.js";
import {abrir} from "./abrir-pagina";

// A PEÇA EM FOCO NUNCA FICA ESCONDIDA ATRÁS DO QUE ESTÁ PRESO À JANELA (item 54 da prontidão da 1.0, 30/12/2026; WCAG 2.2,
// 2.4.11). Andando para trás com Shift Tab, o botão "Copy" parava inteiro atrás do topo do site, e nenhum foco aparecia.
// Mede-se cada parada: a peça em foco não pode estar INTEIRA atrás do topo, do índice preso ou da barra de baixo.
const PRESOS = ".topbar, .docs-toc-bar, .bottom-nav";

async function escondidas(page: Page, tecla: string, paradas: number) {
  const achadas: string[] = [];
  for (let i = 0; i < paradas; i++) {
    await page.keyboard.press(tecla);
    // A rolagem do foco acontece no quadro seguinte.
    const s = await page.evaluate((presos) => new Promise<string | null>((ok) => requestAnimationFrame(() => requestAnimationFrame(() => {
      const e = document.activeElement as HTMLElement | null;
      if (!e || e === document.body || e.closest(presos) || e.matches("iframe")) return ok(null);
      const r = e.getBoundingClientRect();
      if (!r.width || !r.height) return ok(null);
      // O link de pular é desenhado NA FRENTE do topo: quem se vê no próprio lugar não está atrás de nada.
      if (e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))) return ok(null);
      for (const p of document.querySelectorAll<HTMLElement>(presos)) {
        if (getComputedStyle(p).position !== "sticky" || p.closest("[inert], iframe")) continue;
        const b = p.getBoundingClientRect();
        if (r.top >= b.top - 1 && r.bottom <= b.bottom + 1 && r.left >= b.left - 1 && r.right <= b.right + 1) {
          return ok(`${e.tagName.toLowerCase()} «${(e.getAttribute("aria-label") ?? e.textContent ?? "").trim().slice(0, 30)}» ${Math.round(r.top)}–${Math.round(r.bottom)}`);
        }
      }
      ok(null);
    }))), PRESOS);
    if (s) achadas.push(s);
  }
  return achadas;
}

for (const [nome, largura, altura] of [["computador", 1280, 663], ["celular", 375, 812], ["zoom de 400%", 320, 256]] as const) {
  test(`andando para trás, nenhum foco some atrás do topo (${nome})`, async ({page}) => {
    test.setTimeout(4 * 60_000);
    await page.setViewportSize({width: largura, height: altura});
    await page.emulateMedia({reducedMotion: "reduce"});
    const falhas: string[] = [];
    for (const pagina of ["docs-quick-start", "button", "docs-accessibility", "pattern-codeblock-the-install-line"]) {
      await abrir(page, `/apps/catalog/${pagina}.html`);
      await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; return document.fonts.ready; });
      for (const s of await escondidas(page, "Shift+Tab", 60)) falhas.push(`${pagina}: ${s}`);
    }
    expect(falhas).toEqual([]);
  });
}

// O app que usa a peça, sem o site: o topo preso em cima e a barra de baixo, com uma lista comprida de botões no meio.
const tela = (topo: boolean) => `<!doctype html><html lang="en" data-theme="light"><meta charset="utf-8"><title>App</title><style>${
  ["../../packages/tokens/dist/aurea.tokens.css", "../../packages/core/dist/aurea.css"].map((f) => readFileSync(new URL(f, import.meta.url), "utf8")).join("\n")
}</style><body style="margin:0">${topo ? renderToStaticMarkup(h(A.Header, {brand: "Acme"})) : ""}<main>${
  Array.from({length: 40}, (_, i) => `<p style="margin:0"><button class="btn" id="b${i}">Row ${i}</button></p>`).join("")
}</main>${topo ? renderToStaticMarkup(h(A.BottomNav, {label: "Main", items: [{id: "a", label: "Home", icon: "house"}, {id: "b", label: "Reports", icon: "chart-line"}], current: "a"})) : ""}</body></html>`;

test("num app com topo e barra de baixo, o foco aparece nos dois sentidos", async ({page}) => {
  await page.setViewportSize({width: 390, height: 500});
  await page.setContent(tela(true));
  expect(await escondidas(page, "Tab", 41), "para a frente").toEqual([]);
  expect(await escondidas(page, "Shift+Tab", 41), "para trás").toEqual([]);
});

test("sem o topo nem a barra, a página não ganha folga nenhuma", async ({page}) => {
  await page.setContent(tela(false));
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => [getComputedStyle(document.documentElement).scrollPaddingTop, getComputedStyle(document.documentElement).scrollPaddingBottom])).toEqual(["auto", "auto"]);
});
