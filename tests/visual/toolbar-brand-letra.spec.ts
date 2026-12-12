import {test, expect, type Page} from "@playwright/test";

// A BARRA AMARELA DE SELEÇÃO (`Toolbar tone="brand"`): os botões brancos se leem em toda marca, tema e modo de contraste,
// parados e com o mouse em cima (a auditoria da Codex, lote C, 12/12/2026 — o Victor, olhando a bancada: "Pode levar").
// Provado contra o defeito: com o CSS de antes, reprova em 7 das 8 combinações (só a Gold clara, sem alto contraste,
// passa) — a Ember clara (a letra branca sobre o botão branco), o alto contraste nas duas marcas (a tinta sobre a tinta) e
// o mouse em cima na Gold escura e na Ember escura (a letra do `.btn-ghost:hover` quase some sobre o branco).

const CATALOGO = process.env.AUREA_CATALOGO ?? "/apps/catalog";

async function contrastes(p: Page): Promise<number[]> {
  return p.locator(".toolbar.toolbar-brand").first().evaluate((tb) => {
    const cv = document.createElement("canvas"); cv.width = cv.height = 1;
    const cx = cv.getContext("2d", {willReadFrequently: true})!;
    const rgb = (c: string) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); return [...cx.getImageData(0, 0, 1, 1).data].slice(0, 3); };
    const lum = (c: number[]) => { const f = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
    return [...tb.querySelectorAll("button")].filter((b) => b.getClientRects().length).map((b) => {
      const cs = getComputedStyle(b); const a = lum(rgb(cs.color)), c = lum(rgb(cs.backgroundColor));
      return (Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05);
    });
  });
}

for (const marca of ["", "ember"]) for (const tema of ["light", "dark"]) for (const alto of [false, true]) {
  const nome = `${marca || "gold"}, ${tema === "light" ? "claro" : "escuro"}${alto ? ", alto contraste" : ""}`;
  test(`a barra amarela: os botões brancos se leem, parados e com o mouse em cima (${nome})`, async ({page: p}) => {
    await p.addInitScript(([m, t]) => {
      localStorage.setItem("aurea-theme", t);
      if (m) localStorage.setItem("aurea-brand", m); else localStorage.removeItem("aurea-brand");
    }, [marca, tema]);
    await p.setViewportSize({width: 1280, height: 900});
    await p.goto(`${CATALOGO}/toolbar.html`, {waitUntil: "networkidle"});
    if (alto) await p.evaluate(() => document.documentElement.setAttribute("data-contrast", "high"));
    const det = p.locator("details").filter({has: p.locator("summary b", {hasText: /^Selection bar$/})}).first();
    await det.evaluate((d) => { (d as HTMLDetailsElement).open = true; });
    const vivo = det.locator("[data-vivo]").first();
    await vivo.scrollIntoViewIfNeeded();
    await expect(vivo).toHaveAttribute("data-ligada", "sim");
    // Sem transição: a cor medida é a do fim, não a do meio do caminho.
    await p.addStyleTag({content: "*,*::before,*::after{transition:none!important}"});
    const parados = await contrastes(p);
    expect(parados.length).toBeGreaterThanOrEqual(2);
    for (const c of parados) expect(c, "o botão parado").toBeGreaterThanOrEqual(4.5);
    await det.locator(".toolbar.toolbar-brand button").first().hover();
    const comMouse = await contrastes(p);
    expect(comMouse[0], "o botão com o mouse em cima").toBeGreaterThanOrEqual(4.5);
  });
}
