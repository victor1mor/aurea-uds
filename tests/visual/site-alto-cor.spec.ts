import {expect, test} from "@playwright/test";
import {readdirSync, readFileSync} from "node:fs";
import {join} from "node:path";

// A PEÇA DO ALTO NA COR CERTA (item 38, 29/12/2026). A abertura trocava `--secondary` por `--segment` para os botões do
// site, e a peça do Playground herdava a troca: no claro, o botão e o selo saíam brancos sobre branco. Aqui, nas 13
// marcas e nos dois temas: (1) a caixa do Playground lê o mesmo `--secondary` do Usage e da raiz; (2) a mesma peça,
// copiada para a seção Usage, sai elemento por elemento nas mesmas cores — o que pega qualquer outra troca de tom; e
// (3) os botões e selos do site na abertura continuam no tom de antes (o `--segment`).
const DIR = join(process.cwd(), "apps/catalog");
const PAGINAS = readdirSync(DIR).filter((f) => f.endsWith(".html") && !f.startsWith("native-")
  && readFileSync(join(DIR, f), "utf8").includes("data-comp-peca")).sort();
const MARCAS = ["", "ember", "sun", "honey", "orange", "magenta", "violet", "indigo", "cobalt", "cyan", "turquoise",
  "emerald", "lime"];
const PARTES = 4;
const SEM_MOVIMENTO = "*,*::before,*::after{transition:none!important;animation:none!important}";

function medir(marcas: string[]) {
  const raiz = document.documentElement;
  const boia = document.querySelector<HTMLElement>(".comp-teste-boia")!;
  const teste = document.querySelector<HTMLElement>(".comp-teste")!;
  const usage = document.querySelector<HTMLElement>("#usage")!;
  const previa = usage.querySelector<HTMLElement>('[data-panel="preview"]');
  // A cópia da peça, dentro da caixa de exemplo do Usage: o mesmo desenho, fora da abertura. Sem `name`, o rádio da cópia
  // não desmarca o outro.
  const copia = document.createElement("div");
  copia.innerHTML = boia.innerHTML;
  // O Playground é um cartão, e o aviso muda de fundo em cima dele (30/12/2026): a cópia do aviso vai num igual.
  if (boia.querySelector(".alert")) copia.className = "card";
  for (const e of copia.querySelectorAll("[name]")) e.removeAttribute("name");
  (previa ?? usage).append(copia);
  const a = [...boia.querySelectorAll("*")], b = [...copia.querySelectorAll("*")];
  // A marcada é a mesma nas duas: aqui se mede cor, não estado.
  a.forEach((e, i) => { if (e instanceof HTMLInputElement) (b[i] as HTMLInputElement).checked = e.checked; });
  const sonda = document.createElement("div");
  sonda.style.background = "var(--segment)";
  teste.closest(".g1-palco")!.querySelector(".g1-palco-texto")!.append(sonda);
  const cores = (e: Element) => {
    const s = getComputedStyle(e), antes = getComputedStyle(e, "::before"), depois = getComputedStyle(e, "::after");
    return {color: s.color, fundo: s.backgroundColor, imagem: s.backgroundImage, borda: s.borderTopColor, fill: s.fill,
      stroke: s.stroke, sombra: s.boxShadow, antes: antes.backgroundColor, depois: depois.backgroundColor};
  };
  const defeitos: string[] = [];
  let pares = 0;
  for (const tema of ["light", "dark"]) for (const marca of marcas) {
    raiz.dataset.theme = tema;
    if (marca) raiz.dataset.brand = marca; else delete raiz.dataset.brand;
    const onde = `${tema} ${marca || "gold"}`;
    const tom = (e: Element) => getComputedStyle(e).getPropertyValue("--secondary").trim();
    const daRaiz = tom(raiz);
    for (const [nome, e] of [["Playground", teste], ["peça", boia], ["Usage", previa ?? usage]] as const) {
      if (tom(e) !== daRaiz) defeitos.push(`${onde}: --secondary no ${nome} ${tom(e)} × tema ${daRaiz}`);
    }
    a.forEach((e, i) => {
      // O que está escondido (o "More" da barra que cabe inteira) não tem cor na tela, e o WebKit guarda a de antes da troca.
      if (!e.checkVisibility()) return;
      pares++;
      const x = cores(e), y = cores(b[i]);
      for (const k of Object.keys(x) as (keyof typeof x)[]) {
        if (x[k] !== y[k]) defeitos.push(`${onde}: ${e.tagName}.${e.getAttribute("class")} ${k} no alto ${x[k]} × fora ${y[k]}`);
      }
    });
    // Os botões ("Source", "Styles source", "Copy Markdown") e os selos sem cor própria do site (o primeiro selo é o da
    // maturidade, colorido): o fundo da peça que flutua, como antes.
    const doSite = [...document.querySelectorAll(".g1-acoes .btn-tertiary, .g1-selos > .badge:not(:first-child)")];
    const segmento = getComputedStyle(sonda).backgroundColor;
    for (const e of doSite) {
      const fundo = getComputedStyle(e).backgroundColor;
      if (fundo !== segmento) defeitos.push(`${onde}: do site, ${e.getAttribute("class")} ${fundo} × ${segmento}`);
    }
    if (doSite.length < 4) defeitos.push(`${onde}: só ${doSite.length} botões e selos do site`);
  }
  copia.remove();
  sonda.remove();
  return {pares, defeitos};
}

for (let parte = 0; parte < PARTES; parte++) {
  test(`a peça do alto tem a cor da do Usage, 13 marcas e dois temas (parte ${parte + 1}/${PARTES})`, async ({page}) => {
    test.setTimeout(8 * 60_000);
    await page.setViewportSize({width: 1280, height: 663});
    await page.emulateMedia({reducedMotion: "reduce"});
    const defeitos: string[] = [];
    let pares = 0;
    for (const pagina of PAGINAS.filter((_, i) => i % PARTES === parte)) {
      await page.goto(`/apps/catalog/${pagina}`);
      await page.addStyleTag({content: SEM_MOVIMENTO});
      const m = await page.evaluate(medir, MARCAS);
      pares += m.pares;
      // Três por página bastam para ler o defeito.
      defeitos.push(...m.defeitos.slice(0, 3).map((d) => `${pagina}: ${d}`));
    }
    expect(PAGINAS.length).toBeGreaterThan(100);
    expect(pares).toBeGreaterThan(1000);
    expect(defeitos).toEqual([]);
  });
}
