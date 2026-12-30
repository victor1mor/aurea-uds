// Item 02 da prontidão da 1.0 (30/12/2026): a candidata `1.0.0-rc.1` passa pela publicação (canal `next`, nunca `latest`),
// pelo validador e não troca o site.
import {describe, expect, it} from "vitest";
import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
import {join} from "node:path";
// @ts-expect-error — módulo .mjs sem tipos
import {canalDoNpm} from "../../scripts/conferir-publicacao.mjs";
// @ts-expect-error — módulo .mjs sem tipos
import {decidir, PACOTES} from "../../scripts/site-qual.mjs";

const RAIZ = process.cwd();
const ler = (f: string) => readFileSync(join(RAIZ, f), "utf8").replace(/\r\n/g, "\n");
const A = "a".repeat(40), B = "b".repeat(40);

describe("o canal do npm", () => {
  it("a candidata vai para next; a final, para o canal de sempre", () => {
    expect(canalDoNpm("1.0.0-rc.1")).toBe("next");
    expect(canalDoNpm("1.0.0-rc.12")).toBe("next");
    expect(canalDoNpm("1.0.0")).toBeNull();
    expect(canalDoNpm("0.119.0")).toBeNull();
  });
  it("outro formato não se publica", () => {
    for (const v of ["1.0.0-beta.1", "1.0.0-rc1", "1.0", "1.0.0-rc.1+abc", ""]) expect(() => canalDoNpm(v), v).toThrow(/X\.Y\.Z/);
  });
  it("o release.yml pergunta o canal e o usa no envio; o publicar.mjs também", () => {
    const yml = ler(".github/workflows/release.yml");
    expect(yml).toContain('CANAL=$(node scripts/conferir-publicacao.mjs --canal "$V")');
    expect(yml).toContain('npm stage publish "$tgz" ${CANAL:+--tag "$CANAL"}');
    // nenhum envio sem o canal
    expect(yml.split("\n").filter((l) => /^\s*npm (stage )?publish /.test(l))).toHaveLength(1);
    expect(ler("scripts/publicar.mjs")).toContain('const cmd = `npm publish "${tgz}"${canal ? ` --tag ${canal}` : ""}');
    expect(execFileSync(process.execPath, ["scripts/conferir-publicacao.mjs", "--canal", "1.0.0-rc.1"], {cwd: RAIZ, encoding: "utf8"}).trim()).toBe("next");
    expect(execFileSync(process.execPath, ["scripts/conferir-publicacao.mjs", "--canal", "1.0.0"], {cwd: RAIZ, encoding: "utf8"}).trim()).toBe("");
  });
});

describe("o site não troca para a candidata", () => {
  const todas = Object.fromEntries((PACOTES as string[]).map((p) => [p, true]));
  it("à mão, com o main na candidata: para", () => {
    const d = decidir({evento: "workflow_dispatch", ultimoVerde: A, versaoDoMain: "1.0.0-rc.1", publicadas: todas});
    expect(d.erro).toMatch(/candidata 1\.0\.0-rc\.1.*Nada foi publicado/);
    expect(d.sha).toBeUndefined();
  });
  it("automático: segue a latest; se a latest fosse uma candidata, para", () => {
    const noAr = {origem: "npm", versao: "0.119.0", commitDoSite: B};
    expect(decidir({evento: "schedule", latest: "0.119.0", commitDaAtestacao: A, noAr})).toMatchObject({sha: B, pular: true});
    expect(decidir({evento: "schedule", latest: "1.0.0-rc.1", commitDaAtestacao: A, noAr}).erro).toMatch(/canal next/);
  });
});

describe("o validador lê a candidata", () => {
  // O `scripts/versao_aurea.py`, que o validate.py usa nos checks 31, 31b, 32 e 33.
  const py = (codigo: string) => JSON.parse(execFileSync("python", ["-c",
    `import sys,json; sys.path.insert(0,"scripts"); import versao_aurea as v; print(json.dumps(${codigo}))`], {cwd: RAIZ, encoding: "utf8"}));

  it("a candidata vem antes da final, e depois da 0.x", () => {
    expect(py(`sorted(["1.0.0","0.119.0","1.0.0-rc.2","1.0.0-rc.10","1.0.0-rc.1"], key=v.chave)`))
      .toEqual(["0.119.0", "1.0.0-rc.1", "1.0.0-rc.2", "1.0.0-rc.10", "1.0.0"]);
    expect(py(`[v.valida(x) for x in ["1.0.0-rc.1","1.0.0","1.0.0-beta.1"]]`)).toEqual([true, true, false]);
  });
  it("lê a seção datada e a em construção da candidata no CHANGELOG", () => {
    const ch = "## [Unreleased]\\n\\n## [1.0.0-rc.2] — em construção\\n\\n## [1.0.0-rc.1] — 2027-01-04\\n\\n## [0.119.0] — 2026-12-30\\n";
    expect(py(`[m.group(1) for m in v.datadas("${ch}")] + [v.em_construcao("${ch}").group(1)]`))
      .toEqual(["1.0.0-rc.1", "0.119.0", "1.0.0-rc.2"]);
  });
  it("versão escrita à mão num documento vivo: pega 0.x, 1.x e a candidata; não pega o critério da WCAG", () => {
    const ch = `{"1.0.0","1.0.0-rc.1"}`;
    expect(py(`v.escritas_a_mao("a 0.14.0 e a 1.0.0-rc.1, a 1.0.0.", ${ch})`)).toEqual(["0.14.0", "1.0.0-rc.1", "1.0.0"]);
    expect(py(`v.escritas_a_mao("SC 1.4.3 e SC 1.4.11; TypeScript 7.0.2 v1.0.0", ${ch})`)).toEqual([]);
  });
  it("o validate.py usa essas funções, e não mais o regex de três números", () => {
    const val = ler("scripts/validate.py");
    expect(val).toContain("import versao_aurea");
    expect(val).not.toMatch(/\[\(\[0-9\]\+\\\.\[0-9\]\+\\\.\[0-9\]\+\)\\\] —/);
    for (const f of ["versao_aurea.datadas(", "versao_aurea.em_construcao(", "versao_aurea.valida(", "versao_aurea.escritas_a_mao("]) {
      expect(val).toContain(f);
    }
  });
});
