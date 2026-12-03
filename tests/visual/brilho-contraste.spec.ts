import {test, expect} from "@playwright/test";
import {createElement as h} from "react";
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {renderToStaticMarkup} from "react-dom/server";
import * as A from "../../packages/react/dist/index.js";

// O BRILHO DE "TRABALHANDO" SE LÊ (o lote 142, 03/12/2026 — o Victor: *"Volta com o texto de apoio"*). Na 0.89.0 a letra
// fora da faixa era o texto a 42% (2,57 a 3,91:1) e o brilho saiu da versão. Agora ela é o `--muted-foreground`. Esta
// prova lê, no navegador, a cor que o degradê pinta fora da faixa (a primeira parada do `background-image`), confere que
// ela É o texto de apoio, e mede o contraste dela sobre a página e sobre o cartão, nas 13 marcas e nos dois temas — pela
// cor de pixel (o degradê pode vir em `oklch`, e o pixel é o que a tela mostra). O axe não mede texto recortado, por
// isso a conta é feita aqui. Com o CSS de antes (o texto a 42%), reprova.
const CSS = readFileSync(join(process.cwd(), "packages/core/dist/aurea.css"), "utf8");
const MARCAS = ["", "ember", "sun", "honey", "orange", "magenta", "violet", "indigo", "cobalt", "cyan", "turquoise", "emerald", "lime"];
const pecas = renderToStaticMarkup(h("div", null,
  h("p", {id: "pagina"}, h(A.Text, {shimmer: true}, "Generating summary")),
  h("div", {className: "card", id: "cartao"}, h(A.Text, {shimmer: true}, "Generating summary"))));

for (const tema of ["light", "dark"] as const) {
  test(`a letra fora da faixa é o texto de apoio, com 4,5:1 ou mais — ${tema}, 13 marcas`, async ({page}) => {
    const medidas: string[] = [];
    for (const marca of MARCAS) {
      await page.setContent(`<!doctype html><html data-theme="${tema}"${marca ? ` data-brand="${marca}"` : ""}><head><meta charset="utf-8">`
        + `<style>${CSS}</style></head><body style="margin:0;padding:24px">${pecas}</body></html>`);
      const m = await page.evaluate(() => {
        // a cor de qualquer texto CSS em RGB, pelo pixel que ela pinta
        const tela = document.createElement("canvas"); tela.width = tela.height = 1;
        const ctx = tela.getContext("2d", {willReadFrequently: true})!;
        const rgb = (cor: string) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = cor; ctx.fillRect(0, 0, 1, 1); return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3); };
        const lum = ([r, g, b]: number[]) => { const c = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b); };
        const razao = (a: number[], b: number[]) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
        const fundoDe = (el: Element | null): string => { for (let e = el; e; e = e.parentElement) { const f = getComputedStyle(e).backgroundColor; if (f !== "rgba(0, 0, 0, 0)") return f; } return "rgb(255, 255, 255)"; };
        const sonda = document.createElement("span"); sonda.style.color = "var(--muted-foreground)"; document.body.append(sonda);
        const apoio = getComputedStyle(sonda).color;
        return ["pagina", "cartao"].map((id) => {
          const t = document.querySelector(`#${id} .text-shimmer`)!;
          const degrade = getComputedStyle(t).backgroundImage;
          const fora = degrade.replace(/^linear-gradient\(\s*[\d.]+deg,\s*/, "").match(/^((?:oklch|oklab|rgb|rgba|color|lab|lch)\([^)]*\)|#[0-9a-f]+)/i)![1];
          return {id, foraEApoio: rgb(fora).join() === rgb(apoio).join(), razao: Math.round(razao(rgb(fora), rgb(fundoDe(t))) * 100) / 100};
        });
      });
      for (const x of m) {
        const nome = `${marca || "gold"} · ${x.id}`;
        expect(x.foraEApoio, `${nome}: a letra fora da faixa é o texto de apoio`).toBe(true);
        expect(x.razao, `${nome}: contraste`).toBeGreaterThanOrEqual(4.5);
        medidas.push(`${nome} ${x.razao}`);
      }
    }
    test.info().annotations.push({type: "contraste", description: medidas.join("; ")});
  });
}
