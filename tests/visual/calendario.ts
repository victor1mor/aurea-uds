// O CLIQUE NUM DIA DO CALENDÁRIO (item 05 da prontidão, 01/01/2027). Duas vezes, só na CI, o calendário de intervalo ficou
// aberto depois do segundo dia: o primeiro clique não tinha contado. Apanhado aqui com a escuta abaixo: o dia foi apertado
// 51 ms depois de o calendário abrir, com ele ainda transparente e entrando, e solto fora do dia 17 ms depois. Nenhuma
// pessoa clica num calendário que ainda não se vê. As provas esperam o calendário PARAR (`calendarioParado`) e, se uma
// reprovar, escrevem onde caiu cada clique (`contarOsCliquesSeReprovar`).
import {expect, test, type FrameLocator, type Page} from "@playwright/test";

/** Espera o calendário aberto terminar de entrar: à vista, sem animação em andamento e no mesmo lugar por 4 leituras. Na
 *  página do site, também a moldura que cresce e o muda de lugar (o dia 20 foi de 302 a 381, medido). */
export async function calendarioParado(onde: Page | FrameLocator) {
  const janela = onde.locator(".date-picker-popover");
  await expect(janela.locator("table")).toBeVisible();
  let antes = "", iguais = 0;
  await expect.poll(async () => {
    const s = await janela.evaluate((j) => {
      const r = j.getBoundingClientRect();
      const anda = j.getAnimations({subtree: true}).some((a) => a.playState === "running" && a.effect?.getComputedTiming().iterations !== Infinity);
      return anda || getComputedStyle(j).opacity !== "1" ? "" : `${r.x},${r.y},${r.width},${r.height},${innerHeight}`;
    });
    iguais = s && s === antes ? iguais + 1 : 0; antes = s;
    return iguais;
  }, {message: "o calendário termina de abrir e para no lugar", intervals: [50]}).toBeGreaterThanOrEqual(4);
}

/** Não muda a página: guarda cada aperto, soltura e clique, em que peça caiu, e as mudanças de tamanho e de aberto. */
const escutar = (page: Page) => page.addInitScript(() => {
  const l: string[] = (window as unknown as {__cliques: string[]}).__cliques = [];
  const agora = () => Math.round(performance.now());
  for (const t of ["pointerdown", "pointerup", "click"]) addEventListener(t, (e) => {
    const a = e.target as Element, m = e as MouseEvent;
    l.push(`${t} ${agora()} ${a.tagName} «${(a.textContent ?? "").trim().slice(0, 12)}» em ${Math.round(m.clientX)},${Math.round(m.clientY)}`);
  }, true);
  addEventListener("resize", () => l.push(`tamanho ${agora()} ${innerWidth}x${innerHeight}`));
  new MutationObserver((ms) => { for (const m of ms) l.push(`aberto ${agora()} ${(m.target as Element).getAttribute("aria-expanded")}`); })
    .observe(document, {subtree: true, attributes: true, attributeFilter: ["aria-expanded"]});
});

/** Liga a escuta em todas as provas do arquivo. */
export function contarOsCliquesSeReprovar() {
  test.beforeEach(async ({page}) => { await escutar(page); });
  test.afterEach(async ({page}, info) => {
    if (info.status === info.expectedStatus || page.isClosed()) return;
    for (const f of page.frames()) {
      const l = await f.evaluate(() => (window as unknown as {__cliques?: string[]}).__cliques ?? []).catch(() => [] as string[]);
      if (l.some((x) => x.startsWith("click"))) console.log(`Os cliques de "${info.title}" em ${f.url()}:\n  ${l.slice(-60).join("\n  ")}`);
    }
  });
}
