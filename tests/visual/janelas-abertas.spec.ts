import {expect, test} from "@playwright/test";
import {abrir} from "./abrir-pagina";
import {caminhoDoAxe} from "./axe";

// AS JANELAS ABERTAS PASSAM PELO AXE, NO NAVEGADOR (item 54 da prontidão da 1.0, 30/12/2026). A varredura do catálogo olha cada
// página FECHADA, e as provas de unidade abrem as janelas num navegador simulado, que não vê cor nem tamanho. Foi assim que o
// `Combobox` perdeu o nome do campo com a lista aberta e ninguém viu. Aqui o gatilho de cada exemplo é aberto de verdade, nos dois
// temas, e as regras da WCAG 2.0, 2.1 e 2.2, A e AA, correm sobre quem abriu e o que se abriu.
const PAGINAS = ["dialog", "confirmdialog", "drawer", "dropdownmenu", "menubar", "select", "combobox", "multicombobox",
  "commandpalette", "popover", "tooltip", "hovercard", "contextmenu", "notificationcenter", "usetoast",
  // O seletor de data e o de cor moram em molduras: abre-se a página da moldura.
  "embeds/datepicker", "embeds/datepicker-a-range", "embeds/datepicker-another-language", "embeds/colorpicker", "embeds/colorpicker-with-swatches"];
const ABERTO = ["[role=dialog]", "[role=alertdialog]", "[role=menu]", "[role=listbox]", "[role=tooltip]", ".tooltip", ".popover", ".toast"]
  .map((s) => `${s}:not([hidden], [data-panel] *, template *)`).join(", ");
const GATILHO: Record<string, string> = {hovercard: "a", contextmenu: ".context-menu-trigger, [data-base-ui-context-menu-trigger], .card",
  combobox: "input[role=combobox]:enabled", multicombobox: "input[role=combobox]:enabled"};

for (const tema of ["light", "dark"]) for (const pagina of PAGINAS) {
  test(`o que ${pagina} abre passa pelas regras da WCAG (${tema})`, async ({page}) => {
    test.setTimeout(3 * 60_000);
    await page.setViewportSize({width: 1280, height: 900});
    await page.emulateMedia({reducedMotion: "reduce", colorScheme: tema as "light" | "dark"});
    const moldura = pagina.startsWith("embeds/");
    const falhas: string[] = [];
    let abertas = 0;
    await abrir(page, `/apps/catalog/${pagina}.html`);
    await page.evaluate((t) => {
      document.documentElement.dataset.theme = t;
      document.querySelectorAll("details").forEach((d) => { d.removeAttribute("name"); d.open = true; });
      return document.fonts.ready;
    }, tema);
    await page.addScriptTag({path: caminhoDoAxe});
    const previas = page.locator(moldura ? "body" : '.demo-panel[data-panel="preview"]');
    const quantas = await previas.count();
    const quantasAbertas = () => page.locator(ABERTO).filter({visible: true}).count();
    for (let i = 0; i < quantas; i++) {
      const previa = previas.nth(i);
      if (!moldura) {
        await previa.scrollIntoViewIfNeeded();
        await expect.poll(() => previa.evaluate((e) => !e.hasAttribute("data-vivo") || (e as HTMLElement).dataset.ligada === "sim"), {timeout: 15_000}).toBe(true);
      } else await page.waitForTimeout(1500);
      // Um gatilho por exemplo, o primeiro. O exemplo sem gatilho (a lista já aberta, o disparo pelo teclado) fica de fora.
      const gatilho = previa.locator(GATILHO[pagina] ?? "[aria-haspopup]:enabled, button:enabled").first();
      if (!await gatilho.count() || !await gatilho.isVisible()) continue;
      const antes = await quantasAbertas();
      if (pagina === "contextmenu") await gatilho.click({button: "right"});
      else if (pagina === "tooltip" || pagina === "hovercard") await gatilho.hover();
      else await gatilho.click();
      const abriu = await expect.poll(quantasAbertas, {timeout: 1500, intervals: [50, 100, 200]}).toBeGreaterThan(antes).then(() => true, () => false);
      if (abriu) {
        abertas++;
        await page.waitForTimeout(100);
        await gatilho.evaluate((e) => e.setAttribute("data-quem-abriu", ""));
        const v = await page.evaluate(async (aberto) => {
          const alvos = [...document.querySelectorAll(`[data-quem-abriu], ${aberto}`)].filter((e) => e.getClientRects().length);
          const r = await (window as any).axe.run({include: alvos,
            // Os dois guardas de foco que o motor põe em volta da janela são focáveis e escondidos de propósito: quem chega
            // neles é mandado de volta para dentro.
            // E o X do aviso ainda fechado: apagado na tela, o motor o devolve ao leitor de tela quando o foco chega nele.
            exclude: [["[data-base-ui-focus-guard]"], [".toast-close[aria-hidden=true]"]]},
          {resultTypes: ["violations"], runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"]});
          return r.violations.flatMap((x: any) => x.nodes.map((k: any) => `${x.id} · ${k.html.slice(0, 90)}`));
        }, ABERTO);
        await page.evaluate(() => document.querySelector("[data-quem-abriu]")?.removeAttribute("data-quem-abriu"));
        for (const um of v) falhas.push(`${pagina} #${i}: ${um}`);
      }
      await page.keyboard.press("Escape");
      await page.mouse.move(2, 2);
      // A `ConfirmDialog` ignora o Esc de propósito: fecha-se pelo primeiro botão dela.
      const teimosa = page.locator("[role=alertdialog] button").filter({visible: true});
      if (await teimosa.count()) await teimosa.first().click();
      await expect.poll(quantasAbertas, {timeout: 2500, intervals: [50, 100, 200]}).toBeLessThanOrEqual(antes).catch(() => {});
    }
    // Página que não abriu nada deixa de provar o que promete.
    expect(abertas, `nada abriu em ${pagina}`).toBeGreaterThan(0);
    expect(falhas, falhas.join("\n")).toEqual([]);
  });
}
