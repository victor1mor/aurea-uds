// AUR-016 (a auditoria da Codex, 10/12/2026): o site pode ser montado da Aurea INSTALADA (os tarballs candidatos ou o
// npm), e não de `packages/*/dist`. Estas provas cobram o desvio (`scripts/aurea-instalada.mjs`) e o desempacotador
// (`scripts/site-do-pacote.mjs`) sem montar o site: a montagem inteira, com o checkout escondido, é a prova do lote
// (registrada fora do repositório) e fica com quem muda a ordem do `site.yml`.
import {afterEach, beforeEach, describe, expect, it} from "vitest";
import {existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {gzipSync} from "node:zlib";
import {pathToFileURL, fileURLToPath} from "node:url";
// @ts-expect-error — módulo .mjs sem tipos
import {RAIZ, daAurea, doPacote, ganchoDoNode, paraAInstalacao, paraOCheckout} from "../../scripts/aurea-instalada.mjs";
// @ts-expect-error — módulo .mjs sem tipos
import {desempacotar} from "../../scripts/site-do-pacote.mjs";

/** Um tar (ustar) mínimo, escrito à mão: cada entrada é [nome, conteúdo]. */
function tgz(entradas: Array<[string, string]>) {
  const blocos: Buffer[] = [];
  for (const [nome, texto] of entradas) {
    const corpo = Buffer.from(texto);
    const h = Buffer.alloc(512);
    h.write(nome, 0, 100);
    h.write("0000644\0", 100);
    h.write("0000000\0", 108);
    h.write("0000000\0", 116);
    h.write(corpo.length.toString(8).padStart(11, "0") + "\0", 124);
    h.write("00000000000\0", 136);
    h.write("        ", 148);
    h.write("0", 156);
    h.write("ustar\0", 257);
    h.write("00", 263);
    let soma = 0;
    for (const b of h) soma += b;
    h.write(soma.toString(8).padStart(6, "0") + "\0 ", 148);
    blocos.push(h, corpo, Buffer.alloc((512 - (corpo.length % 512)) % 512));
  }
  blocos.push(Buffer.alloc(1024));
  return gzipSync(Buffer.concat(blocos));
}

let pasta: string;
let inst: string;
const antes = process.env.AUREA_SITE_PACOTES;
beforeEach(() => {
  pasta = mkdtempSync(join(tmpdir(), "aurea-site-do-pacote-"));
  inst = join(pasta, "inst");
  // um pacote instalado de mentira: só o `react`, com UM arquivo que o checkout não tem
  mkdirSync(join(inst, "node_modules", "@aurea-uds", "react", "dist"), {recursive: true});
  writeFileSync(join(inst, "node_modules", "@aurea-uds", "react", "dist", "so-no-pacote.js"), "export const x = 1;\n");
  writeFileSync(join(inst, "node_modules", "@aurea-uds", "react", "package.json"), JSON.stringify({name: "@aurea-uds/react", version: "9.9.9"}));
});
afterEach(() => {
  if (antes === undefined) delete process.env.AUREA_SITE_PACOTES; else process.env.AUREA_SITE_PACOTES = antes;
  rmSync(pasta, {recursive: true, force: true});
});

describe("o desvio da Aurea (scripts/aurea-instalada.mjs)", () => {
  it("sem AUREA_SITE_PACOTES, tudo é o checkout, como sempre", () => {
    delete process.env.AUREA_SITE_PACOTES;
    expect(daAurea("react", "package.json")).toBe(join(RAIZ, "packages", "react", "package.json"));
    expect(paraAInstalacao(join(RAIZ, "packages", "react", "dist", "index.js"))).toBeNull();
  });

  it("com a instalação, o caminho do checkout vira o do pacote — e o pacote que não tem o arquivo PARA a montagem", () => {
    process.env.AUREA_SITE_PACOTES = inst;
    expect(daAurea("react", "package.json")).toBe(join(inst, "node_modules", "@aurea-uds", "react", "package.json"));
    expect(doPacote(RAIZ, "react", "package.json")).toBe(join(inst, "node_modules", "@aurea-uds", "react", "package.json"));
    // outra raiz (a cópia de uma trava) não desvia
    expect(doPacote(join(pasta, "outra"), "react", "package.json")).toBe(join(pasta, "outra", "packages", "react", "package.json"));
    expect(paraAInstalacao(join(RAIZ, "packages", "react", "dist", "so-no-pacote.js")))
      .toBe(join(inst, "node_modules", "@aurea-uds", "react", "dist", "so-no-pacote.js"));
    expect(() => daAurea("core", "dist", "aurea.css")).toThrow(/@aurea-uds\/core instalado não tem/);
    // o node_modules do pacote no checkout (as dependências de fora) não é Aurea
    expect(paraAInstalacao(join(RAIZ, "packages", "react", "node_modules", "x", "i.js"))).toBeNull();
    // e o caminho de volta: de onde o pacote instalado resolve um nome de fora
    expect(paraOCheckout(join(inst, "node_modules", "@aurea-uds", "react", "dist", "so-no-pacote.js")))
      .toBe(join(RAIZ, "packages", "react", "dist", "so-no-pacote.js"));
  });

  it("o gancho do Node troca o caminho ANTES de procurar o arquivo (o checkout sem dist/ não pode quebrar)", () => {
    process.env.AUREA_SITE_PACOTES = inst;
    const {resolve} = ganchoDoNode();
    // o resolvedor de sempre do Node, de mentira: reprova arquivo que não existe, como o de verdade
    const proximo = (espec: string, ctx: {parentURL?: string}) => {
      const url = espec.startsWith("file:") ? espec : new URL(espec, ctx.parentURL).href;
      if (!existsSync(fileURLToPath(url))) throw Object.assign(new Error(`não achei ${url}`), {code: "ERR_MODULE_NOT_FOUND"});
      return {url};
    };
    const pai = pathToFileURL(join(RAIZ, "apps", "catalog", "live", "site.tsx")).href;
    // `so-no-pacote.js` NÃO existe no checkout: se o gancho procurasse primeiro, quebraria aqui
    const r = resolve("../../../packages/react/dist/so-no-pacote.js", {parentURL: pai, conditions: []}, proximo);
    expect(fileURLToPath(r.url)).toBe(join(inst, "node_modules", "@aurea-uds", "react", "dist", "so-no-pacote.js"));
    // nome de fora pedido de dentro do pacote: resolve como se o arquivo estivesse no checkout
    let pedido: string | undefined;
    resolve("@base-ui/react", {parentURL: r.url, conditions: []}, (_e: string, ctx: {parentURL?: string}) => { pedido = ctx.parentURL; return {url: "file:///x.js"}; });
    expect(fileURLToPath(pedido!)).toBe(join(RAIZ, "packages", "react", "dist", "so-no-pacote.js"));
  });
});

describe("o desempacotador (scripts/site-do-pacote.mjs)", () => {
  it("põe o pacote/ do tarball na pasta, e recusa caminho que sai dela", () => {
    const bom = join(pasta, "bom.tgz");
    writeFileSync(bom, tgz([["package/package.json", '{"name":"@aurea-uds/core"}'], ["package/dist/aurea.css", ".x{}"]]));
    expect(desempacotar(bom, join(pasta, "core"))).toBe(2);
    expect(readFileSync(join(pasta, "core", "dist", "aurea.css"), "utf8")).toBe(".x{}");
    const mau = join(pasta, "mau.tgz");
    writeFileSync(mau, tgz([["package/../../fora.txt", "x"]]));
    expect(() => desempacotar(mau, join(pasta, "mau"))).toThrow(/sai da pasta do pacote/);
    expect(existsSync(join(pasta, "fora.txt"))).toBe(false);
  });
});
