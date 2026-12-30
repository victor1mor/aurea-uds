// O TEXTO QUE O PÚBLICO LÊ — a trava do rascunho (item 41 da prontidão da 1.0, 30/12/2026).
//
// O defeito: crase crua no meio da frase (597 trechos em 144 páginas), "the reference" (133 vezes, e ninguém de fora sabe o que é),
// número de decisão interna ("ADR-0084") e duas grafias da mesma palavra ("colour" e "color") na mesma página.
//
// Lê o SITE MONTADO (`apps/catalog/*.html`), só o texto da tela: fora o código (`code`, `pre`, `kbd`), o script e o que o exemplo desenha.
// Uso: node scripts/texto-publico.mjs [--listar]   (depois do `pnpm build:catalog`)
import {readdirSync, readFileSync} from "node:fs";
import {join, dirname, resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {JSDOM} from "jsdom";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
export const REGRAS = [
  ["crase", /`[^`]{1,80}`/g, "a crase saiu crua: o trecho é código, e vai na cápsula"],
  ["the reference", /\b[Tt]he (?:main )?references?(?:'s|’s)?\b(?! (?:docs|documentation|page|table|of|to|for|guide|on|and))/g, "ninguém de fora sabe que referência é: diga o que a peça faz"],
  ["ADR", /\bADR[- ]?\d{3,4}\b/g, "número de decisão interna"],
  ["pessoa", /\bVictor\b/g, "o texto público não cita pessoa"],
  ["colour", /\b[Cc]olour\w*|\bCOLOUR\w*/g, "uma grafia só: color, como no nome das peças"],
  ["inglês", /\b[Aa] (?:info|accent|error|icon|input|action|outline|item)\b|\bdown down\b/g, "artigo ou palavra trocada"],
];
const FORA = "code, pre, kbd, script, style, template, svg, textarea, [data-vivo], [data-panel=preview] > *, [data-aurea-copy-source], .cat-previa";

export function lerPagina(html) {
  const doc = new JSDOM(html).window.document;
  // O código sai e fica a marca dele: "on a `disabled` item" não pode virar "on a item".
  doc.querySelectorAll(FORA).forEach((e) => e.replaceWith(doc.createTextNode("▮")));
  const out = [];
  const bloco = (e) => { const t = (e.textContent || "").replace(/\s+/g, " ").trim(); if (t) out.push(t); };
  doc.querySelectorAll("h1,h2,h3,h4,p,li,td,th,summary,dt,dd,figcaption,label,a,button,span,strong").forEach((e) => {
    // só o texto que é DESTE elemento: o do filho conta no filho
    const proprio = [...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim());
    if (proprio && !e.parentElement?.closest("p,li,td,th,h1,h2,h3,h4,dd,dt,figcaption")) bloco(e);
  });
  doc.defaultView.close();
  return [...new Set(out)];
}
export function acharNoTexto(texto) {
  return REGRAS.flatMap(([nome, re]) => [...texto.matchAll(re)].map((m) => ({nome, trecho: texto.slice(Math.max(0, m.index - 50), m.index + m[0].length + 40)})));
}
export function medirTexto(dir = join(raiz, "apps/catalog")) {
  const achados = [];
  for (const f of readdirSync(dir).filter((f) => f.endsWith(".html")).sort())
    for (const t of lerPagina(readFileSync(join(dir, f), "utf8"))) for (const a of acharNoTexto(t)) achados.push({pagina: f, ...a});
  return achados;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const a = medirTexto(), n = {}, pg = {};
  for (const x of a) { n[x.nome] = (n[x.nome] || 0) + 1; (pg[x.nome] ??= new Set()).add(x.pagina); }
  console.log(`texto-publico: ${a.length} trecho(s) de rascunho` + Object.entries(n).map(([k, v]) => ` · ${k}: ${v} em ${pg[k].size} páginas`).join(""));
  // Sem página montada não há o que ler, e zero achado não é zero defeito.
  const cega = readdirSync(join(raiz, "apps/catalog")).filter((f) => f.endsWith(".html")).length < 300 || !acharNoTexto("Use `soft`, like the reference (ADR-0084), in a colour.").length || acharNoTexto("Use soft, in a color.").length;
  if (cega) console.log("  A TRAVA ESTÁ CEGA");
  if (process.argv.includes("--listar")) for (const x of a) console.log(`  ${x.pagina} [${x.nome}] …${x.trecho}…`);
  process.exitCode = a.length || cega ? 1 : 0;
}
