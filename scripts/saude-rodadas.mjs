// AS RODADAS DA SAÚDE — o pedaço da `saude.html` que só a publicação sabe (o 1-F, bloco 1 — 23/10/2026).
//
// O gerador (`build-catalog.mjs`) escreve a página com uma linha-modelo na tabela "The last 30 checks". Este script, no
// `site.yml`, lê as 30 últimas rodadas da CI no `main` pela API do GitHub e copia a linha-modelo para cada uma, trocando
// os textos de `MODELO_DA_RODADA`. Não instala nada e não roda o React: troca texto no HTML já montado, então a linha
// sai com as mesmas classes da ~~`Table`~~ `DataGrid` da Aurea (S-02, 05/11/2026).
//
// Os nomes da CI são em português e há um por parte; a página diz o ASSUNTO, em inglês, somando as partes (item 43,
// 29/12/2026). E lê também a rodada semanal (`semanal.yml`): a página promete não esconder falha.
//
// Decisão do Victor (19/10/2026): "OK"/"FAILED" em palavra, o horário de Brasília e publicada MESMO vermelha.
//
// Uso: GH_TOKEN=… GITHUB_REPOSITORY=dono/repo node scripts/saude-rodadas.mjs site-dist/saude.html
import {readFileSync, writeFileSync} from "node:fs";
import {MODELO_DA_RODADA} from "./catalogo-fiel.mjs";

const PALAVRA = {success: "OK", failure: "FAILED", cancelled: "CANCELLED", timed_out: "FAILED", skipped: "SKIPPED"};
export const palavra = (r) => r.status !== "completed" ? "RUNNING" : PALAVRA[r.conclusion] ?? String(r.conclusion).toUpperCase();

// Brasília é UTC−3 o ano inteiro (o horário de verão acabou em 2019).
export function emBrasilia(iso) {
  const d = new Date(Date.parse(iso) - 3 * 3600 * 1000);
  const dois = (n) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${dois(d.getUTCMonth() + 1)}-${dois(d.getUTCDate())} ${dois(d.getUTCHours())}:${dois(d.getUTCMinutes())}`;
}

const escapa = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Troca a linha-modelo por uma linha por rodada e tira o aviso de "lista vazia". Pura: recebe o HTML e as rodadas.
// Desde o S-02 (05/11/2026) a tabela é uma `DataGrid` (`gradeDoSite`): a fileira-modelo está em DOIS lugares — no desenho
// pronto (a fileira do `<tbody>` que tem os textos do modelo) e nos dados que a parte viva lê (`data-vivo-grade`, a
// primeira linha). As duas se copiam; se uma faltar, para, como antes.
const desescapa = (s) => s.replace(/&quot;/g, "\"").replace(/&#x27;/g, "'").replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const trocar = (texto, v) => texto
  .replace(MODELO_DA_RODADA.data, () => v.data)
  .replace(MODELO_DA_RODADA.commit, () => v.commit)
  .replace(MODELO_DA_RODADA.resultado, () => v.resultado)
  .replace(MODELO_DA_RODADA.trabalhos, () => v.trabalhos);
// A data não parte no hífen (`U+2060` junta, sem aparecer): no celular, a coluna é estreita.
const junta = (data) => data.replace(/-/g, "\u2060-\u2060");
// Os valores de uma rodada: em texto puro (o que a grade usa para ordenar) e em HTML, com o "FAILED" em negrito.
function valores(r) {
  const data = r.data + (r.semanal ? " (weekly)" : "");
  return {
    puro: {data, commit: r.commit, resultado: r.resultado, trabalhos: r.trabalhos},
    rico: {data: junta(escapa(data)), commit: escapa(r.commit), resultado: escapa(r.resultado),
      trabalhos: escapa(r.trabalhos).replace(/\bFAILED\b/g, "<strong>$&</strong>")},
  };
}
export function preencher(html, rodadas) {
  if (!html.includes(MODELO_DA_RODADA.semanal)) throw new Error("saude-rodadas: a página não tem a linha da rodada semanal — o gerador mudou?");
  const caixa = /<div class="grade-do-site saude-rodadas" data-vivo-grade="([^"]*)"/.exec(html);
  if (!caixa) throw new Error("saude-rodadas: a página não tem a tabela das rodadas (grade-do-site saude-rodadas) — o gerador mudou?");
  // Os dados: a primeira linha é o modelo.
  const dados = JSON.parse(desescapa(caixa[1]));
  const linhaModelo = dados.linhas[0];
  if (!linhaModelo || !JSON.stringify(linhaModelo).includes(MODELO_DA_RODADA.data)) throw new Error("saude-rodadas: os dados da tabela não têm a linha-modelo");
  const feitas = rodadas.map(valores);
  dados.linhas = feitas.map(({puro, rico}) => linhaModelo.map((c) => ({...c, t: trocar(c.t, puro), h: trocar(c.h, rico)})));
  const atributo = escapa(JSON.stringify(dados));
  // O desenho pronto: a fileira do corpo que tem o modelo (depois do atributo, que também o tem).
  const depois = caixa.index + caixa[0].length;
  const marca = html.indexOf(MODELO_DA_RODADA.data, depois);
  const ini = html.lastIndexOf("<tr", marca), fim = html.indexOf("</tr>", marca) + "</tr>".length;
  if (marca < 0 || ini < depois || fim < marca) throw new Error("saude-rodadas: a página não tem a linha-modelo no desenho — o gerador mudou?");
  const modelo = html.slice(ini, fim);
  const linhas = feitas.map(({rico}) => trocar(modelo, rico)).join("");
  const saida = (html.slice(0, caixa.index) + `<div class="grade-do-site saude-rodadas" data-vivo-grade="${atributo}"`
    + html.slice(depois, ini) + linhas + html.slice(fim)).replace(/<p data-saude-vazia="">[\s\S]*?<\/p>/, "")
    .replace(MODELO_DA_RODADA.semanal, () => junta(escapa(fraseDaSemanal(rodadas))));
  if (Object.values(MODELO_DA_RODADA).some((m) => saida.includes(m))) throw new Error("saude-rodadas: sobrou modelo na página");
  return saida;
}

// UM ERRO PASSAGEIRO DO GITHUB NÃO DERRUBA O SITE (30/10/2026). A API respondeu 502 a uma das 30 consultas, e o script
// parava no primeiro erro: o site da 0.50.0 ficou sem publicar duas vezes seguidas (a mesma consulta, medida daqui, falhava
// 3 em 5 vezes e, minutos depois, passava 5 em 5; a página de situação do GitHub dizia que estava tudo normal). Nos erros
// que passam sozinhos — 5xx, 429 e a rede que cai —, tenta de novo, esperando 2, 5 e 10 segundos; o resto (401, 404…)
// para na hora, porque não é passageiro. `buscar` e `esperar` existem para o teste.
const ESPERAS = [2000, 5000, 10000];
const esperarDeVerdade = (ms) => new Promise((r) => setTimeout(r, ms));
export async function api(caminho, {buscar = fetch, esperar = esperarDeVerdade} = {}) {
  for (let tentativa = 1; ; tentativa++) {
    const ultima = tentativa > ESPERAS.length;
    let r;
    try {
      r = await buscar(`https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}${caminho}`, {
        headers: {Authorization: `Bearer ${process.env.GH_TOKEN}`, Accept: "application/vnd.github+json"}});
    } catch (erro) {
      if (ultima) throw erro;
      await esperar(ESPERAS[tentativa - 1]);
      continue;
    }
    if (r.ok) return r.json();
    if (ultima || !(r.status >= 500 || r.status === 429))
      throw new Error(`saude-rodadas: ${caminho} respondeu ${r.status}${tentativa > 1 ? ` (na tentativa ${tentativa})` : ""}`);
    await esperar(ESPERAS[tentativa - 1]);
  }
}

// ── OS ASSUNTOS ─────────────────────────────────────────────────────────────
// De qual assunto é cada trabalho, pelo nome que o `ci.yml` e o `semanal.yml` dão a ele. Nome que não casa com nada
// entra em "Other checks" (e o teste de unidade cobra que todo nome dos dois arquivos case). A ordem é a da página.
const ASSUNTOS = ["Build", "Unit tests", "Browser tests", "Visual checks", "Accessibility sweep", "Other checks"];
const MOTORES = {chromium: "Chromium", firefox: "Firefox", webkit: "WebKit"};
const REGRAS = [
  [/^build$/, "Build"],
  [/^celular$/, "Build"],
  [/^test$/, "Unit tests"],
  [/^visual$/, "Visual checks"],
  [/^provas\b/, "Browser tests"],
  [/^semanal (chromium|firefox|webkit)\b/, "Browser tests"],
  [/^varredura \(?(chromium|firefox|webkit)\b/, "Accessibility sweep"],
];
export function classificar(nome) {
  for (const [regra, assunto] of REGRAS) {
    const m = regra.exec(nome);
    if (!m) continue;
    return {assunto, motor: MOTORES[m[1]] ?? "",
      parte: Number(/(?:parte |\()(\d+)\/\d+/.exec(nome)?.[1] ?? 0),
      // `varredura (chromium)` só junta o resultado das partes: com partes, não é uma conferência a mais.
      juncao: /^varredura \(/.test(nome)};
  }
  return {assunto: "Other checks", motor: "", parte: 0, juncao: false};
}

// O job `test` roda os testes de unidade e, no fim, cobra o resultado dos jobs `provas` e `celular`. Se SÓ esses passos
// falharam, os testes de unidade passaram: quem falhou já aparece no seu próprio assunto.
function estado(j) {
  const p = palavra(j);
  if (j.name !== "test" || p === "OK") return p;
  const caidos = (j.steps ?? []).filter((x) => x.conclusion && x.conclusion !== "success" && x.conclusion !== "skipped");
  return caidos.length && caidos.every((x) => /provas|celular/.test(x.name)) ? "OK" : p;
}

const PESO = {OK: 0, RUNNING: 1, CANCELLED: 3, FAILED: 4};
const peso = (resultado) => PESO[resultado] ?? 2;
const piorPrimeiro = (a, b) => peso(b.resultado) - peso(a.resultado);
const pior = (lista) => lista.reduce((a, b) => peso(b) > peso(a) ? b : a, "OK");
const listar = (n) => n.length < 2 ? String(n[0]) : `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`;

// "3 of 4" quando passou; "FAILED 3 of 4 (part 2 failed)" quando não.
function contar(trabalhos) {
  const partes = trabalhos.filter((t) => !t.juncao);
  const juncoes = trabalhos.filter((t) => t.juncao);
  // A junção conta sozinha nas rodadas antigas, sem partes; e quando ela falhou e nenhuma parte falhou.
  const conta = !partes.length ? juncoes
    : partes.every((t) => t.estado === "OK") ? [...partes, ...juncoes.filter((t) => t.estado !== "OK")] : partes;
  const quantos = `${conta.filter((t) => t.estado === "OK").length} of ${conta.length}`;
  const resultado = pior(conta.map((t) => t.estado));
  if (resultado === "OK") return {resultado, texto: quantos};
  const quais = conta.filter((t) => t.estado === resultado && t.parte).map((t) => t.parte).sort((a, b) => a - b);
  const qual = quais.length ? ` (part${quais.length > 1 ? "s" : ""} ${listar(quais)} ${resultado.toLowerCase()})` : "";
  return {resultado, texto: `${resultado} ${quantos}${qual}`};
}

export function resumir(jobs) {
  const feitos = jobs.filter((j) => j.conclusion !== "skipped")
    .map((j) => ({nome: j.name, estado: estado(j), ...classificar(j.name)}));
  const ditos = ASSUNTOS.flatMap((assunto) => {
    const doAssunto = feitos.filter((t) => t.assunto === assunto);
    if (!doAssunto.length) return [];
    const motores = ["", ...Object.values(MOTORES)].filter((m) => doAssunto.some((t) => t.motor === m));
    const contas = motores.map((motor) => ({motor, ...contar(doAssunto.filter((t) => t.motor === motor))}))
      .sort(piorPrimeiro);
    const texto = contas.map((c) => c.motor ? `${c.motor} ${c.texto}` : c.texto).join(", ");
    // o trabalho sem assunto é dito pelo nome: é o único jeito de saber qual falhou
    const caidos = assunto === "Other checks" ? doAssunto.filter((t) => t.estado !== "OK").map((t) => t.nome) : [];
    return [{resultado: pior(contas.map((c) => c.resultado)),
      texto: `${assunto}${motores.some(Boolean) ? ":" : ""} ${texto}${caidos.length ? ` (${listar(caidos)})` : ""}`}];
  });
  // o que não passou vem primeiro
  ditos.sort(piorPrimeiro);
  return ditos.map((d) => d.texto).join(" · ") || "No checks ran";
}

// A linha do alto: o último resultado da semanal (a que está rodando só aparece se não houver nenhum).
export function fraseDaSemanal(rodadas) {
  const semanais = rodadas.filter((r) => r.semanal);
  const r = semanais.find((x) => x.resultado !== "RUNNING") ?? semanais[0];
  return r ? `Latest weekly run: ${r.resultado}, ${r.data}` : "Latest weekly run: none yet";
}

// As 30 últimas rodadas da CI e, no meio delas, as semanais (que rodam no domingo): as que couberem no período das 30
// e, mesmo mais velhas, a última e a última que terminou.
export async function lerRodadas(opcoes = {}) {
  const lista = async (arquivo, filtro) =>
    (await api(`/actions/workflows/${arquivo}/runs?branch=main&${filtro}`, opcoes)).workflow_runs;
  const [ci, semanais] = await Promise.all([lista("ci.yml", "event=push&per_page=30"), lista("semanal.yml", "per_page=5")]);
  const desde = ci.length ? Date.parse(ci[ci.length - 1].created_at) : 0;
  const terminada = semanais.find((r) => r.status === "completed");
  const escolhidas = semanais.filter((r, i) => i === 0 || r === terminada || Date.parse(r.created_at) >= desde);
  const todas = [...ci.map((run) => ({run, semanal: false})), ...escolhidas.map((run) => ({run, semanal: true}))]
    .sort((a, b) => Date.parse(b.run.created_at) - Date.parse(a.run.created_at));
  return Promise.all(todas.map(async ({run, semanal}) => {
    const {jobs} = await api(`/actions/runs/${run.id}/jobs?per_page=100`, opcoes);
    return {
      semanal,
      data: emBrasilia(run.created_at),
      commit: run.head_sha.slice(0, 8),
      resultado: palavra(run),
      trabalhos: resumir(jobs),
    };
  }));
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/").split("/").pop())) {
  const arquivo = process.argv[2];
  if (!arquivo || !process.env.GH_TOKEN || !process.env.GITHUB_REPOSITORY) {
    console.error("uso: GH_TOKEN=… GITHUB_REPOSITORY=dono/repo node scripts/saude-rodadas.mjs <saude.html>");
    process.exit(2);
  }
  const rodadas = await lerRodadas();
  writeFileSync(arquivo, preencher(readFileSync(arquivo, "utf8"), rodadas));
  console.log(`saude-rodadas: ${rodadas.length} rodadas; a última: ${rodadas[0]?.data} ${rodadas[0]?.resultado}`);
}
