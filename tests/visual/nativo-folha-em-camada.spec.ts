import {test, expect, type Page} from "@playwright/test";

// Lote 145 · A FOLHA PRONTA DAS PÁGINAS DO CELULAR NUMA CAMADA (o Victor, na bancada: "Bancada Aprovada", 04/12/2026).
// As páginas do nativo do site carregavam `assets/native.css` (o estilo pronto, da montagem) DEPOIS da folha viva que o
// motor do celular escreve na hora (`#react-native-stylesheet`). A regra de base do motor, repetida na folha pronta, vinha
// depois e apagava toda cor criada na hora — na Ember, o `Avatar` sem foto saía sem fundo (15 de 28 páginas mudavam).
// Agora a folha pronta mora na camada `nativo-pronto`, e a viva (sem camada) sempre ganha.
// Provado contra o defeito: com o site da 0.108.0, a prova da Ember reprova (o fundo é `rgba(0, 0, 0, 0)`).

async function abrir(p: Page, baseURL: string | undefined, marca: string | null) {
  await p.addInitScript((m) => {
    try { localStorage.setItem("aurea-theme", "dark"); if (m) localStorage.setItem("aurea-brand", m); else localStorage.removeItem("aurea-brand"); } catch {}
  }, marca);
  await p.goto(`${baseURL}/apps/catalog/native-avatar.html`, {waitUntil: "networkidle"});
  // A parte viva acende a primeira prévia (a folha viva aparece e o retrato vivo entra no lugar do desenhado).
  await p.waitForFunction(() => !!document.getElementById("react-native-stylesheet")
    && !!document.querySelector(".nativo-previa [data-vivo-nativo], .nativo-previa div"));
}

// O retrato sem foto ("AS"), de 48: a cor do fundo calculada.
const fundoDoRetrato = (p: Page) => p.evaluate(() => {
  const el = [...document.querySelectorAll<HTMLElement>(".nativo-previa div")]
    .find((d) => d.textContent?.trim() === "AS" && Math.round(d.getBoundingClientRect().width) === 48);
  return el ? getComputedStyle(el).backgroundColor : null;
});

test("na Ember, o retrato sem foto do celular tem fundo (a folha viva ganha da pronta)", async ({page: p, baseURL}) => {
  await abrir(p, baseURL, "ember");
  await expect.poll(() => fundoDoRetrato(p)).not.toBeNull();
  expect(await fundoDoRetrato(p)).not.toBe("rgba(0, 0, 0, 0)");
});

test("na Gold, o retrato continua com o fundo de antes", async ({page: p, baseURL}) => {
  await abrir(p, baseURL, null);
  await expect.poll(() => fundoDoRetrato(p)).not.toBeNull();
  expect(await fundoDoRetrato(p)).toBe("rgb(57, 57, 59)");
});

test("a folha pronta mora na camada `nativo-pronto`", async ({page: p, baseURL}) => {
  const css = await (await p.request.get(`${baseURL}/apps/catalog/assets/native.css`)).text();
  expect(css).toContain("@layer nativo-pronto{");
  // Na camada, só as regras de base; as das peças ficam fora (a prévia que ainda não acendeu depende delas).
  const camada = css.slice(css.indexOf("@layer nativo-pronto{")).split("\n").slice(0, 20);
  const dentro = camada.join("\n").slice(0, camada.join("\n").indexOf("}}") + 1);
  expect(dentro).toContain(".css-");
  expect(dentro).not.toContain(".r-");
});
