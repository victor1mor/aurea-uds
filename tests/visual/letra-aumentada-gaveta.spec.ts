import {test, expect, type Page} from "@playwright/test";

// A LETRA DO NAVEGADOR AUMENTADA E A GAVETA (ADR-0092). O CSS pergunta a largura em `em`; o JavaScript que perguntava em
// px discordava dele: com a fonte padrão em 24 numa tela de 1440, a folha já mostrava a gaveta e o `AppShell` achava a tela
// larga — a gaveta abria só com ícones, e o Ctrl+B recolhia a lateral por trás em vez de abri-la.
// A fonte PADRÃO se muda pela configuração do navegador (CDP `Page.setFontSizes`); `font-size` no `html` não muda o `em`
// de uma consulta de mídia. Só no Chromium.
// Provado contra o defeito: com as fontes de antes, as telas em que os dois discordavam reprovam.
test.skip(({browserName}) => browserName !== "chromium", "a fonte padrão do navegador só se muda pelo CDP do Chromium");

const APP = "/apps/keyboard-probe/out/shell.html";

async function fonte(p: Page, px: number) {
  const cdp = await p.context().newCDPSession(p);
  await cdp.send("Page.enable");
  await cdp.send("Page.setFontSizes", {fontSizes: {standard: px, fixed: px}});
}

const estado = (p: Page) => p.evaluate(() => {
  const lateral = document.querySelector<HTMLElement>(".sidebar")!;
  return {
    estreitaNoCss: matchMedia("(width < 64em)").matches,
    aberta: lateral.matches(":popover-open"),
    trilha: lateral.classList.contains("sidebar-collapsed"),
  };
});

for (const px of [16, 20, 24, 32]) {
  for (const largura of [800, 1200, 1440, 1600]) {
    test(`fonte ${px}, tela de ${largura}: o Ctrl+B e a gaveta concordam com o CSS, lateral recolhida ou não`, async ({page: p}) => {
      await fonte(p, px);
      await p.setViewportSize({width: largura, height: 800});
      for (const extra of ["?inicio=recolhida", ""]) {
        await p.goto(APP + extra, {waitUntil: "networkidle"});
        const antes = await estado(p);
        await p.keyboard.press("Control+b");
        if (largura / px < 64) {
          expect(antes.estreitaNoCss).toBe(true);
          await expect.poll(() => estado(p), `Ctrl+B ${extra}`).toMatchObject({aberta: true, trilha: false});
          await p.keyboard.press("Control+b");
          await expect.poll(() => estado(p)).toMatchObject({aberta: false});
          // Pelo botão da gaveta também: ela abre com os nomes.
          await p.click(".nav-toggle");
          await expect.poll(() => estado(p)).toMatchObject({aberta: true, trilha: false});
        } else {
          await expect.poll(() => estado(p), `Ctrl+B ${extra}`).toMatchObject({aberta: false, trilha: !antes.trilha});
        }
      }
    });
  }
}

// O HTML puro (o `aurea.js`), no arranjo `docs`: a gaveta fecha no corte em que ela vira coluna — o da folha, em `em`.
test("aurea.js, fonte 24: a gaveta do docs só fecha quando a folha a troca por coluna", async ({page: p}) => {
  await p.route("**/docs-puro.html", (r) => r.fulfill({contentType: "text/html", body: `<!doctype html><html lang="en"><head>
    <link rel="stylesheet" href="/packages/core/dist/aurea.css"></head><body>
    <div class="app-shell app-shell-docs"><aside class="sidebar" popover="auto" id="g"><a class="sidebar-item" href="#a">A</a></aside><main></main></div>
    <script src="/packages/core/dist/aurea.js"></script></body></html>`}));
  await fonte(p, 24);
  await p.setViewportSize({width: 700, height: 800});
  await p.goto("/docs-puro.html", {waitUntil: "networkidle"});
  const aberta = () => p.evaluate(() => document.getElementById("g")!.matches(":popover-open"));
  await p.evaluate(() => document.getElementById("g")!.showPopover());
  // 900px = 37,5em: a folha ainda mostra a gaveta (abaixo de 48em).
  await p.setViewportSize({width: 900, height: 800});
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  expect(await aberta()).toBe(true);
  // 1200px = 50em: agora é coluna.
  await p.setViewportSize({width: 1200, height: 800});
  await expect.poll(aberta).toBe(false);
});
