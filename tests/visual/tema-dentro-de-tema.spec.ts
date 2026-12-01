import {test, expect, type Page} from "@playwright/test";

// Lote 127 · O TEMA DENTRO DO TEMA (D19) e O RECORTE DO GRUPO DE AVATARES. Medido na folha publicada, no navegador.
//
// D19: a guarda das regras de tema via só dois níveis. Num escuro → claro → escuro, o campo de dentro do cartão pegava a
// regra do claro e saía com a cor do cartão (some no cartão); e o `Card variant="contrast"`, que É o escuro, pegava a
// regra do claro de fora — o mesmo campo sumido, numa página clara comum. Com a folha da 0.91.0, as provas do D19 reprovam.
//
// O recorte: desde o "sem linha", a borda entre os avatares é transparente, e fotos da mesma cor viravam um bloco só. O
// avatar que tem outro por cima ganha um recorte transparente de 2 em volta dele. Com a folha da 0.91.0, reprova.

async function abrir(p: Page, baseURL: string | undefined, nome: string, tema: string | null, corpo: string) {
  const url = `${baseURL}/__lote127-${nome}`;
  await p.route(url, r => r.fulfill({contentType: "text/html; charset=utf-8",
    body: `<!doctype html><html${tema ? ` data-theme="${tema}"` : ""}><head>
      <link rel="stylesheet" href="/packages/fonts/dist/fonts.css">
      <link rel="stylesheet" href="/packages/core/dist/aurea.css"></head>
      <body style="padding:40px;margin:0;background:var(--background)">${corpo}</body></html>`}));
  await p.goto(url, {waitUntil: "networkidle"});
}

const fundo = (p: Page, sel: string) => p.$eval(sel, (n) => getComputedStyle(n).backgroundColor);
const cartao = (id: string) => `<div class="card"><input class="input" id="${id}"></div>`;

test("D19: escuro → claro → escuro — o campo do cartão de dentro é o do escuro, não a cor do cartão", async ({page: p, baseURL}) => {
  await abrir(p, baseURL, "dld", "dark", `${cartao("ref")}
    <section data-theme="light"><section data-theme="dark">${cartao("dentro")}</section></section>`);
  const dentro = await fundo(p, "#dentro");
  expect(dentro).not.toBe(await p.$eval("#dentro", (n) => getComputedStyle(n.closest(".card")!).backgroundColor));
  expect(dentro).toBe(await fundo(p, "#ref"));
});

test("D19: claro → escuro → claro continua o campo branco com sombra", async ({page: p, baseURL}) => {
  await abrir(p, baseURL, "ldl", "light", `${cartao("ref")}
    <section data-theme="dark"><section data-theme="light">${cartao("dentro")}</section></section>`);
  expect(await fundo(p, "#dentro")).toBe("rgb(255, 255, 255)");
  expect(await fundo(p, "#dentro")).toBe(await fundo(p, "#ref"));
  expect(await p.$eval("#dentro", (n) => getComputedStyle(n).boxShadow)).not.toBe("none");
});

test("D19: o cartão de contraste, que é o escuro, tem o campo do escuro — na página clara, na de três níveis e sem tema", async ({page: p, baseURL}) => {
  const contraste = (id: string) => `<div class="card card-contrast" data-theme="dark"><input class="input" id="${id}"></div>`;
  await abrir(p, baseURL, "contraste", "light", `<section data-theme="dark">${cartao("ref")}</section>
    ${contraste("pagina-clara")}
    <section data-theme="dark"><section data-theme="light">${contraste("tres")}</section></section>`);
  const ref = await fundo(p, "#ref");
  expect(await fundo(p, "#pagina-clara")).toBe(ref);
  expect(await fundo(p, "#tres")).toBe(ref);
  // A página sem `data-theme` segue o sistema (D16): no claro, a cópia da regra também não alcança o cartão escuro.
  await p.emulateMedia({colorScheme: "light"});
  await abrir(p, baseURL, "contraste-sistema", null, `<section data-theme="dark">${cartao("ref2")}</section>${contraste("sistema")}`);
  expect(await fundo(p, "#sistema")).toBe(await fundo(p, "#ref2"));
});

// Os pixels de um pedaço da tela, lidos de uma foto: o recorte é máscara, e a máscara só existe na pintura.
async function pixel(p: Page, x: number, y: number) {
  const foto = await p.screenshot({clip: {x, y, width: 1, height: 1}});
  return p.evaluate(async (b64) => {
    const img = new Image(); img.src = `data:image/png;base64,${b64}`; await img.decode();
    const c = document.createElement("canvas"); c.width = c.height = 1;
    const ctx = c.getContext("2d")!; ctx.drawImage(img, 0, 0);
    return [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)].join(",");
  }, foto.toString("base64"));
}

for (const tema of ["light", "dark"]) {
  for (const dir of ["ltr", "rtl"]) {
    test(`o grupo de avatares: entre duas fotos da mesma cor aparece o fundo (${tema}, ${dir})`, async ({page: p, baseURL}) => {
      const av = (i: number) => `<span class="avatar size-lg" id="a${i}" style="background:#6b7280"></span>`;
      await abrir(p, baseURL, `avatares-${tema}-${dir}`, tema, `<div dir="${dir}" style="width:400px">
        <div class="avatar-group" role="group" aria-label="Equipe">${[1, 2, 3].map(av).join("")}</div></div>`);
      const [a1, a2] = await Promise.all(["#a1", "#a2"].map((s) => p.$eval(s, (n) => n.getBoundingClientRect().toJSON())));
      // A beirada do avatar de cima, do lado de quem fica embaixo: 1 para fora dela está o recorte.
      const y = Math.round(a1.top + a1.height / 2);
      const x = dir === "ltr" ? Math.floor(a2.left) - 1 : Math.ceil(a2.right);
      const pagina = await p.evaluate(() => getComputedStyle(document.body).backgroundColor.match(/\d+/g)!.slice(0, 3).join(","));
      expect(await pixel(p, x, y)).toBe(pagina);
      // O de baixo continua cheio longe do recorte, e o último (o de cima de todos) não tem recorte.
      const meio = dir === "ltr" ? Math.round(a1.left + a1.width / 3) : Math.round(a1.right - a1.width / 3);
      expect(await pixel(p, meio, y)).toBe("107,114,128");
      expect(await p.$eval("#a3", (n) => getComputedStyle(n).maskImage)).toBe("none");
    });
  }
}
