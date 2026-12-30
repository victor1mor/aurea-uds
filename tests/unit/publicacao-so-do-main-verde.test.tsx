// Item 96 da prontidão da 1.0 (30/12/2026): a publicação só sai do `main`, com a CI daquele commit verde — no
// `release.yml` e no `scripts/publicar.mjs`, o caminho de reserva.
//
// O `publicar.mjs` se prova rodando DE VERDADE, num repositório de mentira numa pasta temporária, com um `npm` de mentira
// na frente do PATH (ele só anota o que foi pedido: nada sai) e a resposta do GitHub trocada por um `--import`.
import {afterAll, beforeAll, describe, expect, it} from "vitest";
import {execFileSync, spawnSync} from "node:child_process";
import {chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {delimiter, join} from "node:path";
import {pathToFileURL} from "node:url";
// @ts-expect-error — módulo .mjs sem tipos
import {decidir, rodadasDoCommit} from "../../scripts/conferir-publicacao.mjs";

const RAIZ = process.cwd();
const A = "a".repeat(40), B = "b".repeat(40);
const verde = {head_sha: A, event: "push", head_branch: "main", status: "completed", conclusion: "success"};
const caso = (mais: Record<string, unknown> = {}) => decidir({ramo: "main", sha: A, sujo: [], rodadas: [verde], ...mais});

describe("a decisão: só o main, limpo, com a CI do commit verde", () => {
  it("main, sem mudança e verde: passa", () => expect(caso()).toEqual([]));
  it("outra branch ou uma tag: recusa", () => {
    expect(caso({ramo: "claude/leva-x"}).join()).toMatch(/só sai do main.*claude\/leva-x/);
    expect(caso({ramo: "refs/tags/v1.0.0"}).join()).toMatch(/só sai do main/);
  });
  it("mudança fora do commit: recusa", () => expect(caso({sujo: [" M packages/react/dist/x.js"]}).join()).toMatch(/fora do commit/));
  it("sem rodada do commit, ou só de outro commit, de outra branch ou disparada à mão: recusa", () => {
    for (const rodadas of [[], [{...verde, head_sha: B}], [{...verde, head_branch: "x"}], [{...verde, event: "workflow_dispatch"}]]) {
      expect(caso({rodadas}).join()).toMatch(/CI não rodou/);
    }
  });
  it("rodando, vermelha ou cancelada: recusa", () => {
    expect(caso({rodadas: [{...verde, status: "in_progress", conclusion: null}]}).join()).toMatch(/ainda está rodando/);
    for (const conclusion of ["failure", "cancelled", "timed_out"]) {
      expect(caso({rodadas: [{...verde, conclusion}]}).join()).toMatch(new RegExp(`não está verde.*${conclusion}`));
    }
  });
  it("GitHub sem resposta: recusa", () => expect(caso({rodadas: undefined, erroDaApi: "HTTP 502"}).join()).toMatch(/HTTP 502.*não se publica/));
});

describe("a pergunta ao GitHub", () => {
  const resposta = (status: number, rodadas: unknown[] = []) => ({ok: status === 200, status, json: async () => ({workflow_runs: rodadas})});
  const esperar = async () => {};
  it("502 passa sozinho: tenta de novo; 404 para na hora", async () => {
    let vezes = 0;
    await expect(rodadasDoCommit("d/r", A, {esperar, buscar: async () => resposta(++vezes < 3 ? 502 : 200, [verde])})).resolves.toEqual([verde]);
    expect(vezes).toBe(3);
    vezes = 0;
    await expect(rodadasDoCommit("d/r", A, {esperar, buscar: async () => { vezes++; return resposta(404); }})).rejects.toThrow("HTTP 404");
    expect(vezes).toBe(1);
  });
  it("sem o filtro de status, e só do push no main daquele commit", async () => {
    let pedido = "";
    await rodadasDoCommit("d/r", A, {buscar: async (u: string) => { pedido = u; return resposta(200); }});
    expect(pedido).toContain(`head_sha=${A}&branch=main&event=push`);
    expect(pedido).not.toContain("status=");
  });
});

describe("o release.yml", () => {
  const yml = readFileSync(join(RAIZ, ".github/workflows/release.yml"), "utf8").replace(/\r\n/g, "\n");
  it("pergunta antes de instalar e de mandar para a espera, com leitura das rodadas", () => {
    const passo = yml.indexOf("run: node scripts/conferir-publicacao.mjs");
    expect(passo).toBeGreaterThan(-1);
    expect(passo).toBeLessThan(yml.indexOf("run: pnpm install"));
    expect(passo).toBeLessThan(yml.indexOf("npm stage publish \"$tgz\""));
    expect(yml).toMatch(/^      actions: read\b/m);
    // o passo não pode ser dispensável: sem `if:` nem `continue-on-error`
    const bloco = yml.slice(yml.lastIndexOf("- name:", passo), yml.indexOf("- name:", passo));
    expect(bloco).not.toMatch(/^\s+(if|continue-on-error):/m);
  });
});

describe("o publicar.mjs, rodando num repositório de mentira", () => {
  let pasta = "", repo = "", binario = "", anotado = "", falso = "";
  const git = (...args: string[]) => execFileSync("git", ["-C", repo, ...args], {encoding: "utf8"}).trim();
  const PACOTES = ["tokens", "icons", "fonts", "core", "contracts", "react", "native"];

  beforeAll(() => {
    pasta = mkdtempSync(join(tmpdir(), "aurea-publicar-"));
    repo = join(pasta, "repo");
    binario = join(pasta, "bin");
    anotado = join(pasta, "npm.txt");
    falso = join(pasta, "github-falso.mjs");
    mkdirSync(join(repo, "scripts"), {recursive: true});
    mkdirSync(binario);
    for (const f of ["publicar.mjs", "conferir-publicacao.mjs"]) copyFileSync(join(RAIZ, "scripts", f), join(repo, "scripts", f));
    writeFileSync(join(repo, "package.json"), JSON.stringify({repository: {url: "git+https://github.com/victor1mor/aurea-uds.git"}}));
    writeFileSync(join(repo, ".gitignore"), ".tarballs/\n");
    for (const p of PACOTES) {
      mkdirSync(join(repo, "packages", p), {recursive: true});
      writeFileSync(join(repo, "packages", p, "package.json"), JSON.stringify({name: `@aurea-uds/${p}`, version: "0.0.0-ensaio"}));
    }
    // o `npm` de mentira anota o que pediram. `view` sai sem erro ("já está publicado"): nada é empacotado nem enviado.
    writeFileSync(join(binario, "npm.cmd"), `@echo off\r\necho %*>>"${anotado}"\r\necho ensaio\r\n`);
    writeFileSync(join(binario, "npm"), `#!/bin/sh\necho "$*" >> '${anotado}'\necho ensaio\n`);
    chmodSync(join(binario, "npm"), 0o755);
    writeFileSync(falso, "globalThis.fetch = async (url) => {\n"
      + "  const sha = new URL(url).searchParams.get('head_sha');\n"
      + "  const rodadas = process.env.CI_FALSA === 'sem' ? [] : [{head_sha: sha, event: 'push', head_branch: 'main',\n"
      + "    status: 'completed', conclusion: process.env.CI_FALSA}];\n"
      + "  return {ok: true, status: 200, json: async () => ({workflow_runs: rodadas})};\n"
      + "};\n");
    execFileSync("git", ["init", "-q", "-b", "main", repo]);
    git("config", "user.email", "ensaio@example.invalid");
    git("config", "user.name", "ensaio");
    git("config", "core.autocrlf", "false");
    git("add", ".");
    git("commit", "-q", "-m", "ensaio");
  });
  afterAll(() => { if (pasta) rmSync(pasta, {recursive: true, force: true}); });

  const rodar = (ci: string, ...args: string[]) => {
    if (existsSync(anotado)) rmSync(anotado);
    const env: Record<string, string | undefined> = {...process.env, CI_FALSA: ci, GITHUB_ACTIONS: "", GH_TOKEN: ""};
    for (const k of Object.keys(env)) if (/^path$/i.test(k)) delete env[k];
    env.PATH = binario + delimiter + (process.env.PATH ?? process.env.Path);
    const r = spawnSync(process.execPath, ["--import", pathToFileURL(falso).href, join(repo, "scripts/publicar.mjs"), ...args],
      {cwd: repo, env: env as NodeJS.ProcessEnv, encoding: "utf8"});
    return {codigo: r.status, saida: `${r.stdout}${r.stderr}`, npm: existsSync(anotado) ? readFileSync(anotado, "utf8") : ""};
  };

  it("main limpo com a CI verde: segue", () => {
    const r = rodar("success");
    expect(r.saida).toMatch(/main, commit [0-9a-f]{9}, CI verde/);
    expect(r.saida).toMatch(/os 7 em 0\.0\.0-ensaio/);
    expect(r.codigo).toBe(0);
  });
  it("CI vermelha, ou sem rodada: para antes de falar com o npm", () => {
    for (const ci of ["failure", "sem"]) {
      const r = rodar(ci);
      expect(r.saida).toMatch(/PAROU ANTES DE TUDO/);
      expect(r.codigo).toBe(1);
      expect(r.npm).toBe("");
    }
  });
  it("outra branch, mesmo com a CI verde: para antes de falar com o npm", () => {
    git("checkout", "-q", "-b", "claude/outra");
    try {
      const r = rodar("success");
      expect(r.saida).toMatch(/só sai do main.*claude\/outra/);
      expect(r.codigo).toBe(1);
      expect(r.npm).toBe("");
    } finally { git("checkout", "-q", "main"); }
  });
  it("o ensaio (--dry-run) não para: avisa que a publicação de verdade pararia", () => {
    const r = rodar("failure", "--dry-run");
    expect(r.saida).toMatch(/DRY RUN — a publicação de verdade PARARIA/);
    expect(r.codigo).toBe(0);
  });
});
