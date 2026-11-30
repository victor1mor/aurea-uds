import {test, expect, type Page} from "@playwright/test";
import {createElement as h} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import * as A from "../../packages/react/dist/index.js";
import {highlightCode} from "../../packages/react/dist/code-highlight.js";

// O lote 125 (30/11/2026) · as três variações do `CodeBlock`, medidas no navegador, só com o CSS da Aurea:
//   - `wrap`: o bloco não rola para o lado, e a continuação da linha longa começa no x do código (não embaixo do número);
//   - `highlightedLines` e `diff`: a linha marcada é uma faixa de ponta a ponta do bloco (o sozinho, o com copiar, o com o
//     nome do arquivo, e numa página da direita para a esquerda); tudo o que se lê nela passa de 4,5:1 nos dois temas, na
//     Gold e na Ember; o sinal + ou − não entra no texto selecionado;
//   - `maxLines`: recolhido, o bloco tem o recheio de cima e as linhas pedidas, e o botão fica dentro dele, embaixo.
// A marcação e o abrir e fechar estão no teste de unidade (`tests/unit/codeblock-variacoes.test.tsx`).
// Provado contra o defeito (30/11/2026): com o `aurea.css` da 0.88.0 as classes novas não têm regra — o bloco com `wrap`
// rola, a linha marcada não tem fundo nem ocupa a largura, o recolhido mostra tudo — e os quatro testes reprovam. E com o
// tingido de 14% (o do aviso suave) e o número apagado, o da leitura reprova (3,7:1 no número, 4,09:1 na cor do código).
const LONGO = [
  'import {Button} from "@aurea-uds/react";',
  "",
  "export function Salvar({onSave, disabled}: {onSave: () => void; disabled?: boolean}) {",
  '  return <Button tone="primary" size="md" onPress={onSave} disabled={disabled} aria-describedby="ajuda-salvar">Salvar alterações</Button>;',
  "}",
].join("\n");
const DIF = [
  'import {KPI} from "@aurea-uds/react";',
  "",
  "export function Total({itens}: {itens: Item[]}) {",
  "  const soma = itens.reduce((t, i) => t + i.preco, 0);",
  '  return <KPI label="Total" value={soma} />;',
  '  return <KPI label="Total" value={soma} format="currency" />;',
  "}",
].join("\n");
const base = {language: "tsx", lineNumbers: true, highlight: highlightCode};
const marcas = {highlightedLines: [4], diff: {removed: [5], added: [6]}};
const bloco = (t: string, props: object, code: string) =>
  `<div data-t="${t}" style="margin-bottom:24px">${renderToStaticMarkup(h(A.CodeBlock, {...base, ...props}, code))}</div>`;
const CORPO = [
  bloco("rola", {}, LONGO),
  bloco("desce", {wrap: true, copyable: true}, LONGO),
  bloco("marcado", marcas, DIF),
  bloco("marcado-copia", {...marcas, copyable: true}, DIF),
  bloco("marcado-arquivo", {...marcas, copyable: true, filename: "total.tsx"}, DIF),
  bloco("recolhido", {maxLines: 3, copyable: true}, DIF),
].join("");

async function abrir(p: Page, baseURL: string | undefined, theme: string, brand?: string, dir = "ltr") {
  const url = `${baseURL}/__codigo-variacoes-${theme}-${brand ?? "gold"}-${dir}`;
  await p.route(url, (r) => r.fulfill({contentType: "text/html; charset=utf-8",
    body: `<!doctype html><html data-theme="${theme}"${brand ? ` data-brand="${brand}"` : ""} dir="${dir}"><head><meta charset="utf-8">
      <link rel="stylesheet" href="/packages/tokens/dist/aurea.tokens.css"><link rel="stylesheet" href="/packages/core/dist/aurea.css"></head>
      <body style="margin:0;padding:24px;background:var(--background);max-width:640px">${CORPO}</body></html>`}));
  await p.setViewportSize({width: 900, height: 900});
  await p.goto(url, {waitUntil: "networkidle"});
}

test("wrap: a linha longa desce, e a continuação começa onde o código começa", async ({page: p, baseURL}) => {
  await abrir(p, baseURL, "light");
  const m = await p.evaluate(() => {
    const pre = (t: string) => document.querySelector(`[data-t="${t}"] pre`)!;
    const inicios = (l: Element) => { const r = document.createRange(); r.selectNodeContents(l);
      const rs = [...r.getClientRects()].filter((x) => x.width > 0);
      return [...new Set(rs.map((x) => Math.round(x.top)))].map((t) => Math.round(Math.min(...rs.filter((x) => Math.round(x.top) === t).map((x) => x.left)))); };
    const d = pre("desce"), r = pre("rola");
    return {rolaRola: r.scrollWidth > r.clientWidth, desceRola: d.scrollWidth > d.clientWidth,
      linha4: inicios(d.querySelectorAll(".code-line")[3]!), codigo: inicios(d.querySelectorAll(".code-line")[0]!)[0]};
  });
  expect(m.rolaRola).toBe(true);
  expect(m.desceRola).toBe(false);
  expect(m.linha4.length).toBeGreaterThan(1);
  for (const x of m.linha4) expect(Math.abs(x - m.codigo!)).toBeLessThanOrEqual(1);
});

for (const [theme, brand] of [["light", undefined], ["light", "ember"], ["dark", undefined], ["dark", "ember"]] as const) {
  test(`a linha marcada: de ponta a ponta, legível, e o sinal fora da cópia · ${theme} ${brand ?? "gold"}`, async ({page: p, baseURL}) => {
    await abrir(p, baseURL, theme, brand);
    await p.waitForTimeout(400); // as transições de cor do tema
    const m = await p.evaluate(() => {
      const rgb = (c: string) => { const x = document.createElement("canvas").getContext("2d", {willReadFrequently: true})!; x.fillStyle = "#000"; x.fillStyle = c; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data]; };
      const lum = ([r, g, b]: number[]) => { const f = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const ct = (a: number[], b: number[]) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
      const sobre = (cor: number[], fundo: number[]) => { const a = cor[3] / 255; return [0, 1, 2].map((i) => Math.round(cor[i] * a + fundo[i] * (1 - a))).concat(255); };
      // (A borda transparente do bloco, a do sem linha, fica de fora: a faixa vai até ela, de dentro.)
      // O fundo de um elemento, composto sobre todos os de fora (vários são translúcidos).
      const fundoDe = (el: Element) => { const cs: number[][] = []; for (let e: Element | null = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (c !== "rgba(0, 0, 0, 0)") cs.push(rgb(c)); }
        let f = [255, 255, 255, 255]; while (cs.length) f = sobre(cs.pop()!, f); return f; };
      const res: Record<string, unknown> = {};
      let pior = 99, onde = "";
      for (const t of ["marcado", "marcado-copia", "marcado-arquivo"]) {
        const pre = document.querySelector(`[data-t="${t}"] pre`)!;
        const pr = pre.getBoundingClientRect();
        const marcadas = [...pre.querySelectorAll(".code-line[data-line]")];
        res[t] = marcadas.map((l) => { const r = l.getBoundingClientRect(); return {dado: l.getAttribute("data-line"), esq: Math.round(r.left - pr.left - pre.clientLeft), dir: Math.round(pr.right - pre.clientLeft - r.right),
          fundo: getComputedStyle(l).backgroundColor !== "rgba(0, 0, 0, 0)"}; });
        for (const l of marcadas) {
          const f = fundoDe(l);
          const cores: [string, string][] = [[getComputedStyle(l).color, "texto"], [getComputedStyle(l, "::before").color, "número"],
            ...[...l.querySelectorAll("span")].map((s) => [getComputedStyle(s).color, s.className] as [string, string])];
          if (l.getAttribute("data-line") !== "highlighted") cores.push([getComputedStyle(l, "::after").color, "sinal"]);
          for (const [c, nome] of cores) { const v = ct(sobre(rgb(c), f), f); if (v < pior) { pior = v; onde = `${t} ${l.getAttribute("data-line")} ${nome}`; } }
        }
      }
      const pre = document.querySelector(`[data-t="marcado"] pre`)!;
      const sel = getSelection()!; const r = document.createRange(); r.selectNodeContents(pre); sel.removeAllRanges(); sel.addRange(r);
      const texto = sel.toString(); sel.removeAllRanges();
      const sinais = [...pre.querySelectorAll(".code-line[data-line]")].map((l) => getComputedStyle(l, "::after").content);
      return {res, pior, onde, texto, sinais};
    });
    for (const t of ["marcado", "marcado-copia", "marcado-arquivo"]) {
      const linhas = m.res[t] as {dado: string; esq: number; dir: number; fundo: boolean}[];
      expect(linhas.map((l) => l.dado), t).toEqual(["highlighted", "removed", "added"]);
      for (const l of linhas) { expect(l.fundo, t).toBe(true); expect(l.esq, t).toBe(0); expect(l.dir, t).toBe(0); }
    }
    expect(m.pior, m.onde).toBeGreaterThanOrEqual(4.5);
    expect(m.texto).toBe(DIF);
    expect(m.sinais[0]).toBe("none");
    expect(m.sinais[1]).toContain("−");
    expect(m.sinais[2]).toContain("+");
  });
}

test("a linha marcada vai de ponta a ponta também numa página da direita para a esquerda", async ({page: p, baseURL}) => {
  await abrir(p, baseURL, "light", undefined, "rtl");
  const m = await p.evaluate(() => {
    const pre = document.querySelector(`[data-t="marcado-copia"] pre`)!; const pr = pre.getBoundingClientRect();
    return [...pre.querySelectorAll(".code-line[data-line]")].map((l) => { const r = l.getBoundingClientRect(); return [Math.round(r.left - pr.left - pre.clientLeft), Math.round(pr.right - pre.clientLeft - r.right)]; });
  });
  for (const [e, d] of m) { expect(e).toBe(0); expect(d).toBe(0); }
});

test("maxLines: recolhido nas linhas pedidas, com o botão dentro, embaixo", async ({page: p, baseURL}) => {
  await abrir(p, baseURL, "light");
  const m = await p.evaluate(() => {
    const raiz = document.querySelector(`[data-t="recolhido"] .code-block-fold`)!;
    const pre = raiz.querySelector("pre")!; const cs = getComputedStyle(pre);
    const botao = raiz.querySelector(".code-block-toggle")!.getBoundingClientRect(); const rr = raiz.getBoundingClientRect();
    return {altura: pre.clientHeight, esperado: parseFloat(cs.paddingTop) + 3 * parseFloat(cs.lineHeight),
      mascara: cs.maskImage || (cs as unknown as Record<string, string>).webkitMaskImage, botaoDentro: botao.bottom <= rr.bottom && botao.top >= rr.top,
      botaoEmbaixo: rr.bottom - botao.bottom};
  });
  expect(Math.abs(m.altura - m.esperado)).toBeLessThanOrEqual(1);
  expect(m.mascara).toContain("gradient");
  expect(m.botaoDentro).toBe(true);
  expect(m.botaoEmbaixo).toBeLessThan(16);
});
