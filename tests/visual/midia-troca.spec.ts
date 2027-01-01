// A MÍDIA QUANDO O ENDEREÇO MUDA (27/12/2026, o item 13 da prontidão da 1.0). Dois defeitos, provados no navegador, no banco
// `apps/keyboard-probe/midia.html`, com áudio de verdade (um WAV gerado aqui) e fotos boas e ruins servidas pela prova:
//   · o `MediaPlayer` sem `autoPlay`, trocado de faixa enquanto tocava, ficava com o botão em "Pause" e nenhum aperto voltava a
//     tocar (o navegador manda `emptied` na troca, e nenhum `pause`);
//   · a `Image` e a `Gallery`, depois de uma foto que falhou, continuavam no substituto com um endereço novo e bom.
import {expect, test, type Page} from "@playwright/test";
import {caminhoDoAxe} from "./axe.js";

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
const LARGURA: Record<string, number> = {"boa-2x": 444, "boa-1": 111, "boa-escuro": 222, "boa-galeria": 133};
// Um desenho sem `width` nem `height`: carrega, e há navegador que responda largura natural zero para ele.
const SEM_MEDIDA = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#7a3bd8"/></svg>';

async function abrir(page: Page, q = "") {
  await page.route("**/teste-midia/**", async (r) => {
    const nome = r.request().url().split("/").pop()!.split("?")[0];
    const [base, ext] = nome.split(".");
    if (base.startsWith("ruim")) return r.fulfill({status: 404, body: ""});
    if (base === "lenta") await new Promise((ok) => setTimeout(ok, 1500));
    if (ext === "vtt") return r.fulfill({contentType: "text/vtt", body: "WEBVTT\n\n00:00.000 --> 00:30.000\nHello\n"});
    if (ext === "wav") {
      // Com pedaços (`Range`): sem eles o navegador não deixa pular no áudio.
      const tudo = wav(base === "faixa-a" ? 30 : 20), pedido = r.request().headers()["range"]?.match(/bytes=(\d+)-(\d*)/);
      if (!pedido) return r.fulfill({contentType: "audio/wav", headers: {"Accept-Ranges": "bytes"}, body: tudo});
      const de = Number(pedido[1]), ate = pedido[2] ? Number(pedido[2]) : tudo.length - 1;
      return r.fulfill({status: 206, contentType: "audio/wav", headers: {"Accept-Ranges": "bytes", "Content-Range": `bytes ${de}-${ate}/${tudo.length}`}, body: tudo.subarray(de, ate + 1)});
    }
    return r.fulfill({contentType: "image/svg+xml", body: base === "semmedida" ? SEM_MEDIDA : svg(LARGURA[base] ?? 50)});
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
// A foto é preguiçosa (`loading="lazy"`): fora da tela, o Firefox e o WebKit só a buscam bem perto dela.
const visto = (page: Page, sel = '[data-teste="caixa"]') => page.locator(sel).evaluate((c) => {
  c.scrollIntoView({block: "center", behavior: "instant"});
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
      return [Math.abs(Math.round(i.left + i.width / 2 - a.left - a.width / 2)), Math.abs(Math.round(i.top + i.height / 2 - a.top - a.height / 2))];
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
          for (const c of document.querySelectorAll('[data-teste="caixa"], [data-teste="moldura"], [data-teste="cartao"]')) por(c, t.faixa);
        }, t);
        // As duas quebradas são um substituto só, que vale nos dois temas.
        const esperado = (falha.quebradas as readonly string[]).includes(t.vale) ? [[0, 0]] : [];
        for (const caixaDe of ["caixa", "moldura", "cartao"]) await expect.poll(() => desvios(page, caixaDe), `${t.nome}, ${caixaDe}`).toEqual(esperado);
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

// ── A AUDITORIA DO ITEM 13 (27/12/2026): o que a mesma peça ainda deixava quebrado, ao lado do conserto ──────────────────

const de = (page: Page, teste: string) => page.locator(`[data-teste="${teste}"]`);
const botaoDe = (page: Page, teste: string) => de(page, teste).locator(".media-control-group button").first();
const midiaDe = (page: Page, teste: string) => de(page, teste).locator("audio, video");
const andando = (page: Page, teste: string) => expect.poll(() => midiaDe(page, teste).evaluate((a: HTMLMediaElement) => !a.paused && a.currentTime > 0.3)).toBe(true);
/** A máquina da CI não tem saída de som, e nela o Firefox (e só ele) trata cada `<source>` como quebrada assim que se aperta
 *  Play: `OnMediaSinkAudioError`, nenhuma fonte serve, e o botão volta a Play, como deve (medido lá em 31/12/2026, 4 vezes em
 *  4; com `src` no lugar de `<source>`, toca). Sem som não há o que provar: a prova se pula ali e vale onde há som. */
const pularSemSom = async (page: Page, teste: string, navegador: string) => {
  if (navegador !== "firefox") return;
  await page.waitForTimeout(400);
  const semFonte = await midiaDe(page, teste).evaluate((a: HTMLMediaElement) => a.networkState === a.NETWORK_NO_SOURCE);
  if (semFonte) await expect(botaoDe(page, teste)).toHaveAccessibleName("Play");
  test.skip(semFonte, "a máquina não tem saída de som");
};
/** Guarda todo nome que o botão de tocar tiver daqui em diante. */
const anotarNomes = (page: Page, teste: string) => botaoDe(page, teste).evaluate((b) => {
  const w = window as unknown as {nomes: string[]}; w.nomes = [];
  new MutationObserver(() => w.nomes.push(b.getAttribute("aria-label")!)).observe(b, {attributes: true, attributeFilter: ["aria-label"]});
});
const nomes = (page: Page) => page.evaluate(() => (window as unknown as {nomes: string[]}).nomes);

test.describe("MediaPlayer: várias `<source>`, o `ref` do app e a troca de áudio para vídeo", () => {
  test("com autoPlay, a primeira `<source>` quebrada não faz o botão piscar Play", async ({page, browserName}) => {
    await abrir(page, "?auto=1");
    await expect.poll(() => midiaDe(page, "fontes").evaluate((a: HTMLMediaElement) => a.readyState)).toBe(4);
    await page.waitForTimeout(200);
    if (await midiaDe(page, "fontes").evaluate((a: HTMLMediaElement) => a.paused)) await botaoDe(page, "fontes").click();
    await pularSemSom(page, "fontes", browserName);
    await andando(page, "fontes");
    await anotarNomes(page, "fontes");
    await aperta(page, "primeira-ruim");
    await expect.poll(() => midiaDe(page, "fontes").evaluate((a: HTMLMediaElement) => a.currentSrc.split("/").pop())).toBe("faixa-b.wav");
    await andando(page, "fontes");
    expect(await nomes(page)).toEqual([]);
    await expect(botaoDe(page, "fontes")).toHaveAccessibleName("Pause");
  });

  test("com todas as `<source>` quebradas, o botão volta a Play", async ({page, browserName}) => {
    await abrir(page, "?auto=1");
    await expect.poll(() => midiaDe(page, "fontes").evaluate((a: HTMLMediaElement) => a.readyState)).toBe(4);
    await page.waitForTimeout(200);
    if (await midiaDe(page, "fontes").evaluate((a: HTMLMediaElement) => a.paused)) await botaoDe(page, "fontes").click();
    await pularSemSom(page, "fontes", browserName);
    await andando(page, "fontes");
    await aperta(page, "todas-ruins");
    await expect(botaoDe(page, "fontes")).toHaveAccessibleName("Play");
  });

  test("o `ref` do app recebe o elemento, e os botões continuam funcionando", async ({page}) => {
    await abrir(page);
    await botaoDe(page, "com-ref").click();
    await andando(page, "com-ref");
    await expect(botaoDe(page, "com-ref")).toHaveAccessibleName("Pause");
    await aperta(page, "ler-ref");
    await expect(de(page, "ref-visto")).toContainText("AUDIO");
    // Redesenhar (o tempo anda) não desliga e liga o `ref` do app outra vez.
    const antes = await de(page, "ref-visto").textContent();
    await page.waitForTimeout(600);
    await aperta(page, "ler-ref");
    expect(await de(page, "ref-visto").textContent()).toBe(antes);
  });

  test("trocar de áudio para vídeo tocando: Play, 0:00, um aperto toca, e o volume continua", async ({page}) => {
    await abrir(page);
    await de(page, "troca").locator(".media-volume").fill("40");
    await botaoDe(page, "troca").click();
    await expect(de(page, "troca").locator(".media-time")).toHaveText("0:01 / 0:30");
    await aperta(page, "trocar-kind");
    await expect(de(page, "troca").locator("video")).toHaveCount(1);
    await expect(botaoDe(page, "troca")).toHaveAccessibleName("Play");
    await expect(de(page, "troca").locator(".media-time")).toHaveText("0:00 / 0:30");
    await expect(de(page, "troca").locator(".media-volume")).toHaveValue("40");
    expect(await midiaDe(page, "troca").evaluate((v: HTMLMediaElement) => v.volume)).toBeCloseTo(0.4, 5);
    await botaoDe(page, "troca").click();
    await andando(page, "troca");
    await expect(botaoDe(page, "troca")).toHaveAccessibleName("Pause");
  });
});

/** A página pronta do servidor: põe o HTML, espera `pronto`, acende. */
async function doServidor(page: Page, q: string, pronto: () => Promise<void>) {
  const erros: string[] = [];
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) erros.push(m.text()); });
  await abrir(page, q);
  await page.getByRole("button", {name: "Server page"}).click();
  await pronto();
  await page.getByRole("button", {name: "Light up"}).click();
  return erros;
}

test.describe("a página pronta do servidor", () => {
  const audio = (page: Page) => page.locator("#root audio");
  const tocarBotao = (page: Page) => page.locator("#root .media-control-group button").first();

  test("MediaPlayer que já carregou: o tempo, o volume, o mudo e o carregado aparecem ao acender", async ({page}) => {
    const erros = await doServidor(page, "?ssr=player", async () => {
      await expect.poll(() => audio(page).evaluate((a: HTMLAudioElement) => a.readyState)).toBeGreaterThan(0);
      await audio(page).evaluate((a: HTMLAudioElement) => { a.volume = 0.3; a.muted = true; a.currentTime = 4; });
      await expect.poll(() => audio(page).evaluate((a: HTMLAudioElement) => a.currentTime)).toBe(4);
      await page.waitForTimeout(300);
    });
    await expect(page.locator("#root .media-time")).toHaveText("0:04 / 0:30");
    await expect(page.locator("#root").getByRole("button", {name: "Unmute"})).toHaveCount(1);
    await expect(page.locator("#root .media-seek-buffered")).toHaveAttribute("style", /width: 100%/);
    await expect(tocarBotao(page)).toHaveAccessibleName("Play");
    expect(erros).toEqual([]);
  });

  test("MediaPlayer com autoPlay já tocando: o botão é Pause, e pausa", async ({page}) => {
    await doServidor(page, "?ssr=player&auto=1", async () => {
      await expect.poll(() => audio(page).evaluate((a: HTMLAudioElement) => a.readyState)).toBe(4);
      if (await audio(page).evaluate((a: HTMLAudioElement) => a.paused)) await audio(page).evaluate((a: HTMLAudioElement) => a.play());
      await page.waitForTimeout(300);
    });
    await expect(tocarBotao(page)).toHaveAccessibleName("Pause");
    await tocarBotao(page).click();
    await expect.poll(() => audio(page).evaluate((a: HTMLAudioElement) => a.paused)).toBe(true);
    await expect(tocarBotao(page)).toHaveAccessibleName("Play");
  });

  test("Image que falhou antes de acender ganha o substituto; a boa, a sem medida e a preguiçosa ficam", async ({page}) => {
    const erros = await doServidor(page, "?ssr=foto", async () => {
      await expect.poll(() => page.locator("#root img").evaluateAll((l) => (l as HTMLImageElement[]).slice(0, 3).every((i) => i.complete))).toBe(true);
    });
    const caixaDe = page.locator('[data-teste="ssr-foto"]');
    await expect(caixaDe.locator(".image-broken")).toHaveCount(1);
    await expect(caixaDe.getByRole("img", {name: "Broken before"})).toHaveClass(/image-broken/);
    await page.waitForTimeout(400);
    await expect(caixaDe.locator("img")).toHaveCount(3);
    await caixaDe.locator('img[alt="Lazy, not started"]').scrollIntoViewIfNeeded();
    await expect.poll(() => caixaDe.locator('img[alt="Lazy, not started"]').evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(222);
    await expect(caixaDe.locator(".image-broken")).toHaveCount(1);
    expect(erros).toEqual([]);
  });
});

test.describe("Image: o endereço tirado, as duas capturas e o enfeite", () => {
  for (const [nome, passo] of [["sem endereço", "sem"], ["com endereço vazio", "vazio"]] as const) {
    test(`depois da falha, o app deixa a foto ${nome}: o substituto e o \`fallback\` dele continuam`, async ({page}) => {
      await abrir(page);
      await aperta(page, "proprio");
      await expect.poll(() => visto(page)).toBe("substituto");
      await aperta(page, passo);
      await aperta(page, "de-novo");
      await expect(caixa(page).locator("img")).toHaveCount(0);
      await expect(caixa(page).locator("#sem-foto")).toHaveCount(1);
      await aperta(page, "boa");               // e um endereço de verdade tenta de novo
      await expect.poll(() => visto(page)).toBe("111");
    });
  }

  test("as duas capturas quebradas: um substituto só, e o `fallback` do app uma vez", async ({page}) => {
    await abrir(page);
    await aperta(page, "proprio");
    await aperta(page, "escuro-ruim");
    for (const t of ["dark", "light"] as const) {
      await tema(page, t);
      await expect(caixa(page).locator(".image-broken")).toHaveCount(1);
      await expect(caixa(page).locator("#sem-foto")).toHaveCount(1);
      await expect(caixa(page).locator("#sem-foto")).toBeVisible();
    }
    await aperta(page, "boa");                  // a clara volta, a escura continua no substituto
    await tema(page, "light");
    await expect.poll(() => visto(page)).toBe("111");
    await tema(page, "dark");
    await expect.poll(() => visto(page)).toBe("substituto");
  });

  test("dentro do Card.Media: uma foto só em cada tema", async ({page}) => {
    await abrir(page);
    await aperta(page, "boa");
    await aperta(page, "escuro-bom");
    const c = '[data-teste="cartao"]';
    await tema(page, "light");
    await expect.poll(() => visto(page, c)).toBe("111");
    await tema(page, "dark");
    await expect.poll(() => visto(page, c)).toBe("222");
  });

  test("a foto quebrada sem texto (`alt=\"\"`) é enfeite: o axe não acusa imagem sem nome", async ({page}) => {
    await abrir(page);
    for (const t of ["enfeite", "legenda"]) await de(page, t).scrollIntoViewIfNeeded();
    for (const t of ["enfeite", "legenda"]) await expect(de(page, t).locator(".image-broken")).toHaveCount(1);
    await page.addScriptTag({path: caminhoDoAxe});
    const achados = await page.evaluate(async () => {
      const axe = (window as unknown as {axe: {run: (c: unknown, o: unknown) => Promise<{violations: {id: string}[]}>}}).axe;
      const r = await axe.run({include: ['[data-teste="enfeite"]', '[data-teste="legenda"]']}, {resultTypes: ["violations"], rules: {region: {enabled: false}}});
      return r.violations.map((v) => v.id);
    });
    expect(achados).toEqual([]);
    await expect(de(page, "enfeite").locator(".image-broken > .icon")).toHaveAttribute("aria-hidden", "true");
    await expect(de(page, "legenda").getByText("Lobby")).toBeVisible();
  });
});

// ── A SEGUNDA VOLTA DA AUDITORIA (28/12/2026): o que o conserto tinha quebrado, e o mesmo defeito ao lado ─────────────────

const muda = (page: Page, teste: string) => midiaDe(page, teste).evaluate((m: HTMLMediaElement) => m.muted);

test.describe("MediaPlayer: o `autoPlay` e o `muted` na troca de tipo", () => {
  for (const [nome, passo, fim] of [["arquivo lento", "kind-lenta", "Pause"], ["mesmo arquivo", "trocar-kind", "Pause"]] as const) {
    test(`com autoPlay, ${nome}: o botão fica em Pause o tempo todo`, async ({page}) => {
      await abrir(page, "?auto=1");
      await expect.poll(() => midiaDe(page, "troca").evaluate((a: HTMLMediaElement) => a.readyState)).toBe(4);
      await page.waitForTimeout(200);
      if (await midiaDe(page, "troca").evaluate((a: HTMLMediaElement) => a.paused)) await botaoDe(page, "troca").click();
      await andando(page, "troca");
      await anotarNomes(page, "troca");
      await aperta(page, passo);
      await expect(de(page, "troca").locator("video")).toHaveCount(1);
      await andando(page, "troca");
      expect(await nomes(page)).toEqual([]);
      await expect(botaoDe(page, "troca")).toHaveAccessibleName(fim);
    });
  }

  test("com autoPlay, o vídeo que não vem deixa o botão em Play", async ({page}) => {
    await abrir(page, "?auto=1");
    await expect.poll(() => midiaDe(page, "troca").evaluate((a: HTMLMediaElement) => a.readyState)).toBe(4);
    await page.waitForTimeout(200);
    if (await midiaDe(page, "troca").evaluate((a: HTMLMediaElement) => a.paused)) await botaoDe(page, "troca").click();
    await andando(page, "troca");
    await aperta(page, "kind-ruim");
    await expect(botaoDe(page, "troca")).toHaveAccessibleName("Play");
  });

  // Sem gesto: nada de clicar nem de perguntar à página antes da troca (o `evaluate` da prova conta como gesto).
  test("vídeo mudo → áudio com som, sem gesto: o navegador barra, e o botão não fica preso em Pause", async ({page}) => {
    await abrir(page, "?sem-gesto=1");
    await page.waitForTimeout(4500);
    await expect(de(page, "sem-gesto").locator('[data-teste="antes"]')).toHaveText("tocando mudo");
    await expect(botaoDe(page, "sem-gesto")).toHaveAccessibleName("Play");
    expect(await muda(page, "sem-gesto")).toBe(false);   // o app mandou `muted={false}`
  });

  test("áudio sem `muted` → vídeo com `muted autoPlay`, sem gesto: começa mudo", async ({page}) => {
    await abrir(page, "?sem-gesto=2");
    await page.waitForTimeout(4500);
    await expect(botaoDe(page, "sem-gesto")).toHaveAccessibleName("Pause");
    expect(await muda(page, "sem-gesto")).toBe(true);
    await andando(page, "sem-gesto");
  });

  test("vídeo mudo → outro endereço com som, sem gesto: o botão vai a Play, e um aperto toca", async ({page}) => {
    await abrir(page, "?sem-gesto=3");
    await page.waitForTimeout(4500);
    await expect(de(page, "sem-gesto").locator('[data-teste="antes"]')).toHaveText("tocando mudo");
    await expect(botaoDe(page, "sem-gesto")).toHaveAccessibleName("Play");
    expect(await midiaDe(page, "sem-gesto").evaluate((v: HTMLMediaElement) => [v.paused, v.muted, v.currentSrc.split("/").pop()])).toEqual([true, false, "faixa-b.wav"]);
    await botaoDe(page, "sem-gesto").click();
    await andando(page, "sem-gesto");
    await expect(botaoDe(page, "sem-gesto")).toHaveAccessibleName("Pause");
  });

  // O primeiro elemento é recusado por ter saído da página (não por barrado), e a recusa dele chega depois do "play" do
  // segundo: quem a ouvisse deixava o botão em Play com o som tocando.
  test("com autoPlay, duas trocas de tipo seguidas: o botão termina em Pause, com o som tocando", async ({page}) => {
    await abrir(page, "?auto=1");
    await aperta(page, "kind-lenta");
    await expect(de(page, "troca").locator("video")).toHaveCount(1);
    await aperta(page, "trocar-kind");
    await expect(de(page, "troca").locator("audio")).toHaveCount(1);
    await andando(page, "troca");
    expect(await muda(page, "troca")).toBe(false);
    await expect(botaoDe(page, "troca")).toHaveAccessibleName("Pause");
  });

  // O Safari de teste do Linux não liga a `default` sozinho (medido na rodada de 31/12/2026: o botão diz "Show captions", e a
  // prova seguinte mostra que ele segue a faixa). Nele, cobra-se que o botão diga o que a faixa diz, e liga-se pelo botão.
  test("`<track default>`: o botão diz \"Hide captions\", e desliga a legenda", async ({page, browserName}) => {
    await abrir(page);
    const modo = () => midiaDe(page, "legendas").evaluate((v: HTMLMediaElement) => v.textTracks[0].mode);
    if (browserName === "webkit") {
      await expect.poll(() => midiaDe(page, "legendas").evaluate((v: HTMLMediaElement) => v.readyState)).toBeGreaterThan(0);
      await page.waitForTimeout(500);
      if (await modo() !== "showing") await de(page, "legendas").getByRole("button", {name: "Show captions"}).click();
      await expect.poll(modo).toBe("showing");
    }
    const b = de(page, "legendas").getByRole("button", {name: "Hide captions"});
    await expect(b).toHaveAttribute("aria-pressed", "true");
    await b.click();
    await expect.poll(() => midiaDe(page, "legendas").evaluate((v: HTMLMediaElement) => v.textTracks[0].mode)).toBe("hidden");
    await expect(de(page, "legendas").getByRole("button", {name: "Show captions"})).toHaveCount(1);
  });

  test("a legenda ligada e desligada por fora (o menu do navegador): o botão acompanha", async ({page}) => {
    await abrir(page);
    const naTela = (modo: TextTrackMode) => midiaDe(page, "legendas").evaluate((v: HTMLMediaElement, m) => { v.textTracks[0].mode = m; }, modo);
    await expect.poll(() => midiaDe(page, "legendas").evaluate((v: HTMLMediaElement) => v.readyState)).toBeGreaterThan(0);
    await naTela("disabled");
    await expect(de(page, "legendas").getByRole("button", {name: "Show captions"})).toHaveAttribute("aria-pressed", "false");
    await naTela("showing");
    await expect(de(page, "legendas").getByRole("button", {name: "Hide captions"})).toHaveAttribute("aria-pressed", "true");
  });
});

test.describe("Image: o enfeite com conteúdo do app, e o aviso de uma foto só", () => {
  test("`alt` vazio ou ausente: o botão do `fallback` continua no leitor de tela", async ({page}) => {
    await abrir(page);
    for (const t of ["enfeite-botao", "sem-alt"]) await de(page, t).scrollIntoViewIfNeeded();
    await expect(de(page, "enfeite-botao").getByRole("button", {name: "Try the photo again"})).toHaveCount(1);
    await expect(de(page, "sem-alt").getByRole("button", {name: "Send the photo again"})).toHaveCount(1);
    await expect(de(page, "enfeite-botao").getByRole("img")).toHaveCount(0);
    await page.addScriptTag({path: caminhoDoAxe});
    const achados = await page.evaluate(async () => {
      const axe = (window as unknown as {axe: {run: (c: unknown, o: unknown) => Promise<{violations: {id: string}[]}>}}).axe;
      const r = await axe.run({include: ['[data-teste="enfeite-botao"]', '[data-teste="sem-alt"]']}, {resultTypes: ["violations"], rules: {region: {enabled: false}}});
      return r.violations.map((v) => v.id);
    });
    expect(achados).toEqual([]);
  });

  test("montagem comum: o `onError` é chamado uma vez, também no endereço que o navegador já viu quebrado", async ({page}) => {
    await abrir(page);
    await expect(de(page, "conta").locator('[data-teste="avisos"]')).toHaveText("1");
    await aperta(page, "montar");
    await expect(de(page, "conta").locator('[data-teste="avisos"]')).toHaveText("2");
    await page.waitForTimeout(400);
    await expect(de(page, "conta").locator('[data-teste="avisos"]')).toHaveText("2");
  });
});

test.describe("a escura não leva o `srcSet` da clara", () => {
  test.use({deviceScaleFactor: 2});
  test("em tela 2x, o tema escuro mostra a escura", async ({page}) => {
    await abrir(page);
    await de(page, "dupla").scrollIntoViewIfNeeded();
    const qual = () => de(page, "dupla").locator("img").evaluateAll((l) => (l as HTMLImageElement[]).filter((i) => getComputedStyle(i).display !== "none").map((i) => i.currentSrc.split("/").pop()));
    await expect.poll(qual).toEqual(["boa-2x.svg"]);
    await tema(page, "dark");
    await expect.poll(qual).toEqual(["boa-escuro.svg"]);
  });
});

test.describe("a página pronta do servidor: o aviso da foto que já tinha falhado", () => {
  test("o `onError` do app é chamado uma vez, a reserva entra, o retrato cai nas iniciais", async ({page}) => {
    const erros = await doServidor(page, "?ssr=aviso", async () => {
      await expect.poll(() => page.locator("#root img").evaluateAll((l) => (l as HTMLImageElement[]).every((i) => i.complete))).toBe(true);
    });
    const c = page.locator('[data-teste="ssr-aviso"]');
    await expect(c.locator('img[alt="With a backup"]')).toHaveAttribute("src", /boa-1\.svg$/);
    await expect.poll(() => c.locator('img[alt="With a backup"]').evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(111);
    await expect(c.locator('[data-teste="avisos-reserva"]')).toHaveText("1");
    await expect(c.locator('[data-teste="avisos-load"]')).toHaveText("1");
    await expect(c.locator(".avatar")).toHaveText("AN");
    await expect(c.locator(".avatar img")).toHaveCount(0);
    await page.waitForTimeout(500);
    await expect(c.locator('[data-teste="avisos-reserva"]')).toHaveText("1");
    await expect(c.locator('[data-teste="avisos-load"]')).toHaveText("1");
    await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
    await expect(c.locator(".image-broken.image-theme-dark")).toBeVisible();
    expect(erros).toEqual([]);
  });
});
