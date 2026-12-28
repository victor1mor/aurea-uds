// A MÍDIA QUANDO O ENDEREÇO MUDA (27/12/2026, o item 13 da prontidão da 1.0). Dois defeitos, provados no navegador, no banco
// `apps/keyboard-probe/midia.html`, com áudio de verdade (um WAV gerado aqui) e fotos boas e ruins servidas pela prova:
//   · o `MediaPlayer` sem `autoPlay`, trocado de faixa enquanto tocava, ficava com o botão em "Pause" e nenhum aperto voltava a
//     tocar (o navegador manda `emptied` na troca, e nenhum `pause`);
//   · a `Image` e a `Gallery`, depois de uma foto que falhou, continuavam no substituto com um endereço novo e bom.
import {expect, test, type Page} from "@playwright/test";

const BANCO = "/apps/keyboard-probe/out/midia.html";

/** Um WAV de 8 bits, mono, a 8 kHz, em silêncio, com `segundos` de duração. */
function wav(segundos: number): Buffer {
  const TAXA = 8000, n = segundos * TAXA, b = Buffer.alloc(44 + n, 128);
  b.write("RIFF", 0); b.writeUInt32LE(36 + n, 4); b.write("WAVEfmt ", 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(TAXA, 24); b.writeUInt32LE(TAXA, 28); b.writeUInt16LE(1, 32); b.writeUInt16LE(8, 34);
  b.write("data", 36); b.writeUInt32LE(n, 40);
  return b;
}
const svg = (largura: number) => `<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${largura}"><rect width="100%" height="100%" fill="#7a3bd8"/></svg>`;
// A largura natural diz QUAL foto chegou. O que começa por "ruim" responde 404.
const LARGURA: Record<string, number> = {"boa-1": 111, "boa-escuro": 222, "boa-galeria": 133};

async function abrir(page: Page, q = "") {
  await page.route("**/teste-midia/**", async (r) => {
    const nome = r.request().url().split("/").pop()!.split("?")[0];
    const [base, ext] = nome.split(".");
    if (base.startsWith("ruim")) return r.fulfill({status: 404, body: ""});
    if (base === "lenta") await new Promise((ok) => setTimeout(ok, 1500));
    if (ext === "wav") return r.fulfill({contentType: "audio/wav", body: wav(base === "faixa-a" ? 30 : 20)});
    return r.fulfill({contentType: "image/svg+xml", body: svg(LARGURA[base] ?? 50)});
  });
  await page.goto(`${BANCO}${q}`, {waitUntil: "networkidle"});
}

const player = (page: Page) => page.locator('[data-teste="player"]');
const botao = (page: Page) => player(page).locator(".media-control-group button").first();
const tempo = (page: Page) => player(page).locator(".media-time");
const tocador = (page: Page) => player(page).locator("audio").evaluate((a: HTMLAudioElement) =>
  ({pausado: a.paused, faixa: a.currentSrc.split("/").pop(), agora: a.currentTime}));
const tocarAteAndar = async (page: Page) => {
  await botao(page).click();
  await expect.poll(async () => (await tocador(page)).agora).toBeGreaterThan(0.3);
};

/** Com `autoPlay`, a primeira carga pode ser barrada pelo navegador (ninguém mexeu na página ainda): espera a faixa chegar e,
 *  parada, aperta Play — como a pessoa faz. Da troca em diante a página já teve o gesto, e a faixa nova toca sozinha. */
const tocarComAutoPlay = async (page: Page) => {
  await expect.poll(() => player(page).locator("audio").evaluate((a: HTMLAudioElement) => a.readyState)).toBe(4);
  await page.waitForTimeout(200);
  if ((await tocador(page)).pausado) await botao(page).click();
  await expect.poll(async () => (await tocador(page)).agora).toBeGreaterThan(0.3);
};

test.describe("MediaPlayer: a troca de faixa", () => {
  test("sem autoPlay, trocando enquanto toca: o botão volta a Play, o tempo zera, e um aperto toca a faixa nova", async ({page}) => {
    await abrir(page);
    await tocarAteAndar(page);
    await expect(botao(page)).toHaveAccessibleName("Pause");
    await player(page).getByRole("button", {name: "Track B"}).click();
    await expect(tempo(page)).toHaveText("0:00 / 0:20");
    await expect(botao(page)).toHaveAccessibleName("Play");
    await expect(player(page).locator(".media-seek input")).toHaveValue("0");
    expect((await tocador(page)).pausado).toBe(true);
    await botao(page).click();
    await expect.poll(async () => (await tocador(page)).agora).toBeGreaterThan(0.3);
    expect(await tocador(page)).toMatchObject({pausado: false, faixa: "faixa-b.wav"});
    await expect(botao(page)).toHaveAccessibleName("Pause");
  });

  test("com autoPlay, a faixa nova toca sozinha e o botão fica em Pause o tempo todo, como antes", async ({page}) => {
    await abrir(page, "?auto=1");
    await tocarComAutoPlay(page);
    await expect(botao(page)).toHaveAccessibleName("Pause");
    // Todo nome que o botão tiver durante a troca, um a um.
    await botao(page).evaluate((b) => {
      const w = window as unknown as {nomes: string[]}; w.nomes = [];
      new MutationObserver(() => w.nomes.push(b.getAttribute("aria-label")!)).observe(b, {attributes: true, attributeFilter: ["aria-label"]});
    });
    await player(page).getByRole("button", {name: "Track B"}).click();
    await expect.poll(async () => { const t = await tocador(page); return t.faixa === "faixa-b.wav" && !t.pausado && t.agora > 0.3; }).toBe(true);
    await expect(botao(page)).toHaveAccessibleName("Pause");
    expect(await page.evaluate(() => (window as unknown as {nomes: string[]}).nomes)).toEqual([]);
  });

  test("com autoPlay, a faixa que não carrega deixa o botão em Play", async ({page}) => {
    await abrir(page, "?auto=1");
    await tocarComAutoPlay(page);
    await player(page).getByRole("button", {name: "Broken track"}).click();
    await expect(botao(page)).toHaveAccessibleName("Play");
    await expect(tempo(page)).toHaveText("0:00 / 0:00");
  });
});

test.describe("MediaPlayer: apertar Pause com a faixa do autoPlay ainda carregando", () => {
  test("o botão volta a Play (o navegador não manda `pause`), e o aperto seguinte toca", async ({page}) => {
    await abrir(page, "?auto=1");
    await tocarComAutoPlay(page);
    await player(page).getByRole("button", {name: "Slow track"}).click();
    await expect.poll(async () => (await tocador(page)).faixa).toBe("lenta.wav");
    await botao(page).click();
    await expect(botao(page)).toHaveAccessibleName("Play");
    await botao(page).click();
    await expect.poll(async () => (await tocador(page)).agora).toBeGreaterThan(0.3);
    await expect(botao(page)).toHaveAccessibleName("Pause");
  });
});

const caixa = (page: Page) => page.locator('[data-teste="caixa"]');
/** O que se vê na caixa da foto: a largura natural da que aparece, ou "substituto". */
const visto = (page: Page, sel = '[data-teste="caixa"]') => page.locator(sel).evaluate((c) => {
  const vistos = [...c.querySelectorAll<HTMLElement>(".image")].filter((e) => getComputedStyle(e).display !== "none");
  return vistos.map((e) => e.classList.contains("image-broken") ? "substituto" : String((e as HTMLImageElement).naturalWidth)).join("+");
});
const aperta = (page: Page, teste: string) => page.locator(`[data-teste="${teste}"]`).click();
const tema = (page: Page, t: "light" | "dark") => page.evaluate((t) => { document.documentElement.dataset.theme = t; }, t);

test.describe("Image e Gallery: o endereço novo", () => {
  test("a foto que falhou aparece quando o src muda; um endereço novo que também falha volta ao substituto", async ({page}) => {
    await abrir(page);
    await expect.poll(() => visto(page)).toBe("substituto");
    await aperta(page, "boa");
    await expect.poll(() => visto(page)).toBe("111");
    await aperta(page, "ruim");
    await expect.poll(() => visto(page)).toBe("substituto");
    await expect(caixa(page).getByRole("img", {name: "Front"})).toHaveCount(1);
    await aperta(page, "boa");
    await expect.poll(() => visto(page)).toBe("111");
  });

  test("o srcDark que falhou não esconde a foto clara, e o endereço novo dele traz a escura", async ({page}) => {
    await abrir(page);
    await tema(page, "dark");
    await aperta(page, "boa");
    await aperta(page, "escuro-ruim");
    await expect.poll(() => visto(page)).toBe("substituto");
    await tema(page, "light");              // a troca de tema: a clara é boa
    await expect.poll(() => visto(page)).toBe("111");
    await tema(page, "dark");
    await expect.poll(() => visto(page)).toBe("substituto");
    await aperta(page, "escuro-bom");
    await expect.poll(() => visto(page)).toBe("222");
  });

  test("a foto clara que falhou não esconde a escura na troca de tema", async ({page}) => {
    await abrir(page);
    await expect.poll(() => visto(page)).toBe("substituto");
    await aperta(page, "escuro-bom");
    await expect.poll(() => visto(page)).toBe("substituto");
    await tema(page, "dark");
    await expect.poll(() => visto(page)).toBe("222");
  });

  // O DESENHO DO SUBSTITUTO NO MEIO (a auditoria do item 13): com a classe do tema, a regra `display:block` do tema escuro
  // ganhava do `display:grid` do substituto, e o desenho subia para o alto da caixa. Medido em toda combinação de tema da
  // página e de faixa, e com o tema vindo do sistema; na caixa solta e dentro da moldura.
  const TEMAS = [
    {nome: "claro", pagina: "light", faixa: null, vale: "light"},
    {nome: "escuro", pagina: "dark", faixa: null, vale: "dark"},
    {nome: "faixa clara na página escura", pagina: "dark", faixa: "light", vale: "light"},
    {nome: "faixa escura na página clara", pagina: "light", faixa: "dark", vale: "dark"},
    {nome: "escuro do sistema, sem data-theme", pagina: null, faixa: null, vale: "dark"},
  ] as const;
  const FALHAS = [
    {nome: "só a escura falha", passos: ["boa", "escuro-ruim"], quebradas: ["dark"]},
    {nome: "só a clara falha", passos: ["escuro-bom"], quebradas: ["light"]},
    {nome: "as duas falham", passos: ["escuro-ruim"], quebradas: ["light", "dark"]},
  ] as const;
  /** Para cada substituto À VISTA, quanto o desenho dele está fora do centro da caixa, em [x, y]. */
  const desvios = (page: Page, teste: string) => page.locator(`[data-teste="${teste}"]`).evaluate((c) =>
    [...c.querySelectorAll<HTMLElement>(".image-broken")].filter((e) => getComputedStyle(e).display !== "none").map((e) => {
      const a = e.getBoundingClientRect(), i = e.firstElementChild!.getBoundingClientRect();
      return [Math.round(i.left + i.width / 2 - a.left - a.width / 2), Math.round(i.top + i.height / 2 - a.top - a.height / 2)];
    }));
  for (const falha of FALHAS) {
    test(`srcDark, ${falha.nome}: o desenho do substituto fica no meio da caixa, em todo tema`, async ({page}) => {
      await abrir(page);
      await page.emulateMedia({colorScheme: "dark"});
      for (const passo of falha.passos) await aperta(page, passo);
      for (const t of TEMAS) {
        await page.evaluate((t) => {
          const por = (e: Element, v: string | null) => v ? e.setAttribute("data-theme", v) : e.removeAttribute("data-theme");
          por(document.documentElement, t.pagina);
          for (const c of document.querySelectorAll('[data-teste="caixa"], [data-teste="moldura"]')) por(c, t.faixa);
        }, t);
        const esperado = (falha.quebradas as readonly string[]).includes(t.vale) ? [[0, 0]] : [];
        for (const caixaDe of ["caixa", "moldura"]) await expect.poll(() => desvios(page, caixaDe), `${t.nome}, ${caixaDe}`).toEqual(esperado);
      }
    });
  }

  test("redesenhar sem mudar o endereço não troca nenhum elemento (nada pisca)", async ({page}) => {
    await abrir(page);
    for (const passo of ["substituto", "111"]) {
      if (passo === "111") await aperta(page, "boa");
      await expect.poll(() => visto(page)).toBe(passo);
      await caixa(page).evaluate((c) => {
        const w = window as unknown as {trocas: number}; w.trocas = 0;
        new MutationObserver((l) => { w.trocas += l.length; }).observe(c, {childList: true, subtree: true});
      });
      await aperta(page, "de-novo");
      await aperta(page, "de-novo");
      expect(await page.evaluate(() => (window as unknown as {trocas: number}).trocas), passo).toBe(0);
    }
  });

  test("Gallery: a foto do mesmo id aparece quando o endereço muda", async ({page}) => {
    await abrir(page);
    const g = '[data-teste="galeria"]';
    await expect.poll(() => visto(page, g)).toBe("substituto");
    await aperta(page, "galeria-boa");
    await expect.poll(() => visto(page, g)).toBe("133");
  });
});
