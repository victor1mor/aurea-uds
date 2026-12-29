// As rodadas da saúde (`scripts/saude-rodadas.mjs`) não deixam um erro passageiro do GitHub derrubar o site (30/10/2026):
// a API respondeu 502 a uma das 30 consultas, o script parou, e o site da 0.50.0 ficou sem publicar duas vezes seguidas.
// Nos erros que passam sozinhos (5xx, 429, a rede que cai) ele tenta de novo; nos outros (404…), para na hora.
// Provado contra o defeito: com o script da 0.50.0, o `lerRodadas` para no primeiro 502 — os três primeiros reprovam.
//
// Item 43 (29/12/2026): os trabalhos saem em inglês, por assunto, com as partes somadas, e a rodada semanal aparece.
// Com o script da 0.117.0, os blocos "os assuntos", "a rodada semanal" e "a linha da semanal" reprovam.
import {readFileSync} from "node:fs";
import {afterEach, describe, expect, test, vi} from "vitest";
import {lerRodadas} from "../../scripts/saude-rodadas.mjs";

const resposta = (status: number, corpo: unknown = {}) => ({ok: status >= 200 && status < 300, status, json: async () => corpo});
const RODADAS = {workflow_runs: [
  {id: 1, created_at: "2026-10-30T12:01:55Z", head_sha: "66a90c72aaaa", status: "completed", conclusion: "success"},
  {id: 2, created_at: "2026-10-29T23:20:05Z", head_sha: "b28d7059bbbb", status: "completed", conclusion: "success"},
]};
const TRABALHOS = {jobs: [{name: "test", status: "completed", conclusion: "success"}]};
/** O GitHub de mentira: a lista das rodadas e os trabalhos de cada uma; `falhas` diz quantas vezes cada endereço erra antes. */
function github(falhas: Record<string, number[]>) {
  const chamadas: string[] = [];
  const buscar = vi.fn(async (url: string) => {
    chamadas.push(url);
    const chave = Object.keys(falhas).find((k) => url.includes(k));
    const fila = chave ? falhas[chave] : [];
    if (fila.length) { const s = fila.shift()!; if (s === 0) throw new TypeError("fetch failed"); return resposta(s); }
    return resposta(200, url.includes("/semanal.yml/") ? {workflow_runs: []} : url.includes("/runs?") ? RODADAS : TRABALHOS);
  });
  vi.stubGlobal("fetch", buscar);
  return {buscar, chamadas};
}
const semEsperar = {esperar: async () => {}};

afterEach(() => { vi.unstubAllGlobals(); });

describe("saude-rodadas · um erro passageiro do GitHub não derruba o site", () => {
  test("um 502 numa das consultas: tenta de novo e lê as duas rodadas", async () => {
    const {chamadas} = github({"/runs/1/jobs": [502]});
    const rodadas = await lerRodadas(semEsperar);
    expect(rodadas.map((r) => r.commit)).toEqual(["66a90c72", "b28d7059"]);
    expect(chamadas.filter((u) => u.includes("/runs/1/jobs"))).toHaveLength(2);
  });

  test("o 429 (limite de pedidos) e a rede que cai também são passageiros", async () => {
    github({"/runs/1/jobs": [429, 0], "/runs?": [503]});
    await expect(lerRodadas(semEsperar)).resolves.toHaveLength(2);
  });

  test("espera entre as tentativas: 2, 5 e 10 segundos", async () => {
    github({"/runs/2/jobs": [502, 502, 502]});
    const esperas: number[] = [];
    await lerRodadas({esperar: async (ms: number) => { esperas.push(ms); }});
    expect(esperas).toEqual([2000, 5000, 10000]);
  });

  test("se o erro continua, desiste depois da quarta tentativa e diz qual foi", async () => {
    const {chamadas} = github({"/runs/1/jobs": [502, 502, 502, 502, 502]});
    await expect(lerRodadas(semEsperar)).rejects.toThrow(/runs\/1\/jobs.*respondeu 502 \(na tentativa 4\)/);
    expect(chamadas.filter((u) => u.includes("/runs/1/jobs"))).toHaveLength(4);
  });

  test("o que não é passageiro (404) para na hora, sem tentar de novo", async () => {
    const {chamadas} = github({"/runs/2/jobs": [404]});
    await expect(lerRodadas(semEsperar)).rejects.toThrow(/respondeu 404$/);
    expect(chamadas.filter((u) => u.includes("/runs/2/jobs"))).toHaveLength(1);
  });
});

// S-02 (05/11/2026): a tabela das rodadas virou `DataGrid` (`gradeDoSite`). A fileira-modelo mora no desenho pronto E nos
// dados que a parte viva lê; as duas se copiam. Provado contra o defeito: com o `preencher` da 0.55.0, a página nova
// para em "não tem a linha-modelo (<tr data-modelo>)" — a `DataGrid` não marca fileira.
describe("saude-rodadas · a tabela das rodadas como DataGrid", () => {
  // 15 s, e não os 5 de sempre (06/11/2026): ele importa e monta a `DataGrid` inteira, e com a suíte toda rodando junto
  // esgotou o tempo duas vezes seguidas (sozinho, leva menos de 3 s). O defeito que ele cobra continua o mesmo.
  test("cada rodada vira uma fileira no desenho e nos dados, e não sobra modelo", async () => {
    const {createElement: h} = await import("react");
    const {renderToStaticMarkup} = await import("react-dom/server");
    const {gradeDoSite} = await import("../../apps/catalog/site-b/comum/grade-montagem.mjs");
    const {preencher} = await import("../../scripts/saude-rodadas.mjs");
    const {MODELO_DA_RODADA: M} = await import("../../scripts/catalogo-fiel.mjs");
    const pagina = renderToStaticMarkup(h("main", null,
      gradeDoSite({label: "The last 30 checks", className: "saude-rodadas", cabecalho: ["When", "Commit", "Result", "Checks"],
        linhas: [[M.data, h("code", null, M.commit), h("strong", null, M.resultado), M.trabalhos]]}),
      h("p", null, h("strong", null, M.semanal)),
      h("p", {"data-saude-vazia": ""}, "The list is filled in when the site is published.")));
    const saida = preencher(pagina, [
      {data: "2026-11-05 10:00", commit: "abc1234", resultado: "OK", trabalhos: "6 of 6"},
      {data: "2026-11-04 09:00", commit: "def5678", resultado: "FAILED", trabalhos: "5 of 6 <x>"},
    ]);
    for (const m of Object.values(M)) expect(saida).not.toContain(m);
    expect(saida).not.toContain("data-saude-vazia");
    const doc = new DOMParser().parseFromString(saida, "text/html");
    // o `U+2060` é o que não deixa a data partir no hífen: não aparece na tela
    const fileiras = [...doc.querySelectorAll(".saude-rodadas tbody tr")].map((tr) => tr.textContent!.replace(/\u2060/g, ""));
    expect(fileiras).toEqual(["2026-11-05 10:00abc1234OK6 of 6", "2026-11-04 09:00def5678FAILED5 of 6 <x>"]);
    const dados = JSON.parse(doc.querySelector<HTMLElement>(".saude-rodadas")!.dataset.vivoGrade!);
    expect(dados.linhas.map((l: {t: string}[]) => l.map((c) => c.t).join("|"))).toEqual(
      ["2026-11-05 10:00|abc1234|OK|6 of 6", "2026-11-04 09:00|def5678|FAILED|5 of 6 <x>"]);
    expect(dados.linhas[1][3].h).toBe("5 of 6 &lt;x&gt;");
    expect(dados.linhas[1][2].h).toContain("FAILED");
  }, 15_000);
});

// ── ITEM 43 ───────────────────────────────────────────────────────────────────
type Passo = {name: string; conclusion: string};
type Trabalho = {name: string; status: string; conclusion: string | null; steps?: Passo[]};
const trabalho = (name: string, conclusion: string | null = "success", steps?: Passo[]): Trabalho =>
  ({name, status: conclusion === null ? "in_progress" : "completed", conclusion, steps});
/** Os trabalhos de uma rodada da CI, com os nomes do `ci.yml`; `trocas` muda o resultado de alguns. */
function daCI(trocas: Record<string, string | null> = {}, passos?: Passo[]) {
  const partes = (navegador: string, n: number) =>
    Array.from({length: n}, (_, i) => `varredura ${navegador} · parte ${i + 1}/${n}`);
  const nomes = ["build", "test", "visual", ...partes("chromium", 3), ...partes("firefox", 4), ...partes("webkit", 6),
    "varredura (chromium)", "varredura (firefox)", "varredura (webkit)",
    ...[1, 2, 3, 4].map((p) => `provas (${p}/4)`), "visual-update"];
  return nomes.map((n) => trabalho(n, n in trocas ? trocas[n] : n === "visual-update" ? "skipped" : "success",
    n === "test" ? passos : undefined));
}
const daSemanal = (trocas: Record<string, string> = {}) => ["chromium", "firefox", "webkit"].flatMap((n) =>
  [1, 2, 3, 4, 5, 6, 7, 8].map((p) => trabalho(`semanal ${n} · parte ${p}/8`, trocas[`${n} ${p}`] ?? "success")));
const rodada = (id: number, created_at: string, conclusion: string | null = "success") =>
  ({id, created_at, head_sha: `${id}`.padStart(8, "a") + "0000", status: conclusion === null ? "in_progress" : "completed", conclusion});

/** Lê as rodadas com um GitHub de mentira: a CI, a semanal e os trabalhos de cada rodada. */
async function ler(ci: ReturnType<typeof rodada>[], semanais: ReturnType<typeof rodada>[], trabalhos: Record<number, Trabalho[]>) {
  const chamadas: string[] = [];
  vi.stubGlobal("fetch", vi.fn(async (url: string) => {
    chamadas.push(url);
    if (url.includes("/semanal.yml/")) return resposta(200, {workflow_runs: semanais});
    if (url.includes("/runs?")) return resposta(200, {workflow_runs: ci});
    return resposta(200, {jobs: trabalhos[Number(/runs\/(\d+)\/jobs/.exec(url)![1])] ?? []});
  }));
  return {rodadas: await lerRodadas(semEsperar), chamadas};
}
const umaRodada = async (jobs: Trabalho[]) =>
  (await ler([rodada(1, "2026-12-29T17:00:00Z")], [], {1: jobs})).rodadas[0].trabalhos;

describe("saude-rodadas · os assuntos, em inglês", () => {
  test("uma rodada verde: cada assunto uma vez, com as partes somadas e sem nome em português", async () => {
    const texto = await umaRodada(daCI());
    expect(texto).toBe("Build 1 of 1 · Unit tests 1 of 1 · Browser tests 4 of 4 · Visual checks 1 of 1 · "
      + "Accessibility sweep: Chromium 3 of 3, Firefox 4 of 4, WebKit 6 of 6");
    expect(texto).not.toMatch(/varredura|provas|parte|semanal/);
  });

  test("uma parte vermelha: o assunto diz que falhou e qual parte, e vem primeiro", async () => {
    const texto = await umaRodada(daCI({"varredura webkit · parte 3/6": "failure", "varredura (webkit)": "failure"}));
    expect(texto).toMatch(/^Accessibility sweep: WebKit FAILED 5 of 6 \(part 3 failed\), Chromium 3 of 3, Firefox 4 of 4 · /);
  });

  test("duas partes, cancelada e rodando", async () => {
    expect(await umaRodada(daCI({"provas (2/4)": "failure", "provas (4/4)": "failure"})))
      .toMatch(/^Browser tests FAILED 2 of 4 \(parts 2 and 4 failed\)/);
    expect(await umaRodada(daCI({"provas (1/4)": "cancelled"}))).toMatch(/^Browser tests CANCELLED 3 of 4 \(part 1 cancelled\)/);
    expect(await umaRodada(daCI({visual: null}))).toMatch(/^Visual checks RUNNING 0 of 1 · /);
  });

  test("o job test que só cobrou o job provas: os testes de unidade passaram", async () => {
    const passos = (unidade: string, cobranca: string) => [{name: "Testes de interação (teclado, foco, ARIA)", conclusion: unidade},
      {name: "As provas de navegador (job provas) passaram", conclusion: cobranca}];
    const soNavegador = await umaRodada(daCI({"provas (2/4)": "failure", test: "failure"}, passos("success", "failure")));
    expect(soNavegador).toContain("Unit tests 1 of 1");
    expect(soNavegador).toContain("Browser tests FAILED 3 of 4 (part 2 failed)");
    const unidade = await umaRodada(daCI({test: "failure"}, passos("failure", "skipped")));
    expect(unidade).toContain("Unit tests FAILED 0 of 1");
    // sem a lista de passos, vale o resultado do job
    expect(await umaRodada(daCI({test: "failure"}))).toContain("Unit tests FAILED 0 of 1");
  });

  test("a junção das partes não conta duas vezes, mas não some se só ela falhar; a rodada antiga só tem ela", async () => {
    expect(await umaRodada(daCI({"varredura (firefox)": "failure"}))).toContain("Firefox FAILED 4 of 5");
    expect(await umaRodada([trabalho("varredura (chromium)")])).toBe("Accessibility sweep: Chromium 1 of 1");
  });

  test("um trabalho que a página não conhece não some: vai em Other checks, pelo nome", async () => {
    expect(await umaRodada([trabalho("build"), trabalho("novo", "failure")])).toBe("Other checks FAILED 0 of 1 (novo) · Build 1 of 1");
  });

  // Quem der nome novo a um trabalho da CI vê este teste reprovar, e não uma linha em português no site.
  test("todo trabalho do ci.yml e do semanal.yml tem assunto", async () => {
    const {classificar} = await import("../../scripts/saude-rodadas.mjs");
    for (const arquivo of ["ci.yml", "semanal.yml"]) {
      const yml = readFileSync(`.github/workflows/${arquivo}`, "utf8").replace(/\r/g, "");
      const jobs = yml.slice(yml.indexOf("\njobs:\n")).split(/\n(?=  [\w-]+:\n)/).slice(1);
      expect(jobs.length).toBeGreaterThan(0);
      for (const job of jobs) {
        const id = /^  ([\w-]+):/.exec(job)![1];
        if (id === "visual-update") continue; // só roda à mão: nas rodadas do `main` ele vem pulado, e não entra
        const nome = (/^    name: (.+)$/m.exec(job)?.[1] ?? id)
          .replace("${{ matrix.navegador }}", "webkit").replace(/\$\{\{ matrix\.partes? \}\}/g, "2");
        expect(classificar(nome).assunto, `${arquivo}: ${nome}`).not.toBe("Other checks");
      }
    }
    // o passo do `test` que cobra o `provas` é reconhecido pelo nome
    const ci = readFileSync(".github/workflows/ci.yml", "utf8");
    expect(ci).toMatch(/- name: .*job provas/);
  });
});

describe("saude-rodadas · a rodada semanal", () => {
  const CI = [rodada(1, "2026-12-29T17:00:00Z"), rodada(2, "2026-12-28T17:00:00Z")];

  test("aparece vermelha e marcada, mesmo mais velha que as 30 da CI", async () => {
    const {rodadas, chamadas} = await ler(CI, [rodada(9, "2026-12-27T06:00:00Z", "failure")],
      {1: daCI(), 2: daCI(), 9: daSemanal({"webkit 4": "failure", "firefox 2": "failure"})});
    expect(rodadas.map((r) => r.semanal)).toEqual([false, false, true]);
    expect(rodadas[2]).toMatchObject({data: "2026-12-27 03:00", resultado: "FAILED"});
    expect(rodadas[2].trabalhos).toBe("Browser tests: Firefox FAILED 7 of 8 (part 2 failed), "
      + "WebKit FAILED 7 of 8 (part 4 failed), Chromium 8 of 8");
    expect(chamadas.find((u) => u.includes("/semanal.yml/"))).toContain("branch=main");
    // 24 trabalhos hoje; o GitHub dá 30 por página e, sem pedir mais, o que passasse disso sumiria calado
    expect(chamadas.filter((u) => u.includes("/jobs")).every((u) => u.includes("per_page=100"))).toBe(true);
  });

  test("entra na ordem da data; a rodando não apaga o último resultado", async () => {
    const semanais = [rodada(8, "2026-12-29T06:00:00Z", null), rodada(9, "2026-12-22T06:00:00Z", "failure"),
      rodada(7, "2026-12-15T06:00:00Z")];
    const {rodadas} = await ler(CI, semanais, {});
    expect(rodadas.map((r) => `${r.data} ${r.resultado}`)).toEqual(["2026-12-29 14:00 OK", "2026-12-29 03:00 RUNNING",
      "2026-12-28 14:00 OK", "2026-12-22 03:00 FAILED"]);
    const {fraseDaSemanal} = await import("../../scripts/saude-rodadas.mjs");
    expect(fraseDaSemanal(rodadas)).toBe("Latest weekly run: FAILED, 2026-12-22 03:00");
  });
});

describe("saude-rodadas · a linha da semanal na página", () => {
  test("o alto diz o resultado da semanal, a fileira vem marcada e o FAILED em negrito", async () => {
    const {createElement: h} = await import("react");
    const {renderToStaticMarkup} = await import("react-dom/server");
    const {gradeDoSite} = await import("../../apps/catalog/site-b/comum/grade-montagem.mjs");
    const {preencher} = await import("../../scripts/saude-rodadas.mjs");
    const {MODELO_DA_RODADA: M} = await import("../../scripts/catalogo-fiel.mjs");
    const {rodadas} = await ler([rodada(1, "2026-12-29T17:00:00Z")], [rodada(9, "2026-12-27T06:00:00Z", "failure")],
      {1: daCI(), 9: daSemanal({"webkit 4": "failure"})});
    const pagina = renderToStaticMarkup(h("main", null, h("p", null, h("strong", null, M.semanal)),
      gradeDoSite({label: "The last 30 checks", className: "saude-rodadas", cabecalho: ["Run", "Checks passed"],
        linhas: [[[M.data, " ", h("br"), h("strong", null, M.resultado), " ", h("br"), h("code", null, M.commit)], M.trabalhos]]})));
    const doc = new DOMParser().parseFromString(preencher(pagina, rodadas), "text/html");
    const limpo = (el: Element) => el.textContent!.replace(/\u2060/g, "");
    expect(limpo(doc.querySelector("main > p")!)).toBe("Latest weekly run: FAILED, 2026-12-27 03:00");
    const semanal = doc.querySelectorAll(".saude-rodadas tbody tr")[1];
    expect(limpo(semanal)).toContain("2026-12-27 03:00 (weekly) FAILED");
    expect([...semanal.querySelectorAll("strong")].map((e) => e.textContent)).toEqual(["FAILED", "FAILED"]);
    // uma página sem a linha da semanal é um modelo que mudou: para
    expect(() => preencher(pagina.replace(M.semanal, ""), rodadas)).toThrow(/semanal/);
  }, 15_000);
});
