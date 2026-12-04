import {test, expect, type Page} from "@playwright/test";

// Lote 120 (0.86.0) · quatro defeitos de CSS da separação de 24/11/2026, medidos na folha publicada, no navegador.
// Cada prova reprova a folha de antes:
// - D1: no celular (abaixo de 40em) a regra do core punha `--card-pad:16px` no `:root`, com a mesma força da densidade
//   escrita na raiz, e vinha depois — a compacta e a espaçosa saíam iguais (16).
// - D14: cinco letras escritas em 11 e 12 px não seguiam o texto grande (`data-text="lg"`), que só troca os tokens.
// - a gaveta aberta de dentro de uma janela ficava ATRÁS dela (`--z-drawer` 60 contra `--z-modal` 80).
// O D27 (o `100vh` que vira `100dvh`) se prova em `tests/unit/lote120-estilo.test.tsx`: no navegador de mesa as duas
// medidas são iguais.

async function abrir(p: Page, baseURL: string | undefined, nome: string, raiz: string, corpo: string) {
  const url = `${baseURL}/__lote120-${nome}`;
  await p.route(url, r => r.fulfill({contentType: "text/html; charset=utf-8",
    body: `<!doctype html><html ${raiz}><head>
      <link rel="stylesheet" href="/packages/fonts/dist/fonts.css">
      <link rel="stylesheet" href="/packages/core/dist/aurea.css"></head>
      <body>${corpo}</body></html>`}));
  await p.goto(url, {waitUntil: "networkidle"});
}

const CARTAO = `<div class="card" id="c">Card</div>`;
// Lote 145: o recheio conta da beirada — a borda transparente mais o recheio (a borda não empurra o conteúdo).
const recheio = (p: Page) => p.$eval("#c", (n) => { const cs = getComputedStyle(n); return `${parseFloat(cs.borderTopWidth) + parseFloat(cs.paddingTop)}px`; });

test.describe("D1 · no celular, a densidade muda o recheio do cartão", () => {
  test.use({viewport: {width: 375, height: 700}});
  for (const [dens, px] of [["compact", "12px"], ["comfortable", "16px"], ["spacious", "20px"]] as const) {
    test(`densidade ${dens} na raiz: ${px}`, async ({page: p, baseURL}) => {
      await abrir(p, baseURL, `d1-${dens}`, `data-theme="light" data-density="${dens}"`, CARTAO);
      expect(await recheio(p)).toBe(px);
    });
  }
  test("sem densidade, o celular continua com 16", async ({page: p, baseURL}) => {
    await abrir(p, baseURL, "d1-sem", `data-theme="light"`, CARTAO);
    expect(await recheio(p)).toBe("16px");
  });
});

test.describe("D14 · as letras pequenas seguem a escala e crescem com o texto grande", () => {
  const PECAS = `<div class="brand"><small id="brand">App</small></div>
    <nav class="doc-nav"><h4 id="docnav">Group</h4></nav>
    <span class="eyebrow" id="eyebrow">New</span>
    <pre class="code-block" id="code">x</pre>
    <div class="log-stream" id="log">line</div>
    <div class="icon-tile"><span id="tile">name</span></div>`;
  const tamanhos = (p: Page) => p.evaluate(() =>
    ["brand", "docnav", "eyebrow", "code", "log", "tile"].map((id) => getComputedStyle(document.getElementById(id)!).fontSize));

  test("no texto de sempre, todas no --text-xs (12)", async ({page: p, baseURL}) => {
    await abrir(p, baseURL, "d14-normal", `data-theme="light"`, PECAS);
    expect(await tamanhos(p)).toEqual(Array(6).fill("12px"));
  });
  test("no texto grande, todas crescem com o token (14)", async ({page: p, baseURL}) => {
    await abrir(p, baseURL, "d14-grande", `data-theme="light" data-text="lg"`, PECAS);
    expect(await tamanhos(p)).toEqual(Array(6).fill("14px"));
  });
  test.describe("no celular", () => {
    test.use({viewport: {width: 375, height: 700}});
    test("o tempo do vídeo também no --text-xs", async ({page: p, baseURL}) => {
      await abrir(p, baseURL, "d14-video", `data-theme="light"`, `<span class="media-time" id="t">0:12</span>`);
      expect(await p.$eval("#t", (n) => getComputedStyle(n).fontSize)).toBe("12px");
    });
  });
});

test("a gaveta aberta de dentro de uma janela fica na frente dela", async ({page: p, baseURL}) => {
  // A ordem em que abrem é a ordem no documento (os portais do motor): a janela primeiro, a gaveta depois.
  await abrir(p, baseURL, "gaveta", `data-theme="light"`,
    `<div class="dialog-backdrop"></div>
     <div class="dialog" role="dialog" id="janela">Dialog</div>
     <div class="drawer-backdrop"></div>
     <div class="drawer" role="dialog" id="gaveta" style="inset:0 auto 0 0;width:320px">Drawer</div>`);
  const topo = await p.evaluate(() => {
    const r = document.getElementById("janela")!.getBoundingClientRect();
    const n = document.elementFromPoint(r.left + 10, r.top + 10);
    return n?.closest("#gaveta, #janela, .drawer-backdrop, .dialog-backdrop")?.className ?? "";
  });
  // No ponto da janela, quem está por cima é o véu da gaveta (que cobre a janela), não a janela.
  expect(topo).toBe("drawer-backdrop");
});
