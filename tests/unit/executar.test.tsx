// A REVALIDAÇÃO DA CODEX DA 0.115.0 (12/12/2026): o `site-do-pacote.mjs` chamava o pnpm com `shell: true` no Windows, e
// o caminho com espaço chegava partido — o pnpm tentava abrir `C:\Problemas`. O `scripts/executar.mjs` põe aspas no
// Windows; fora dele roda sem shell. Esta prova roda o pnpm DE VERDADE numa pasta com espaço e com acento.
// Provado contra o defeito: com o `execFileSync(cmd, args, {shell: true})` de antes, no Windows, o pnpm responde ENOENT
// na pasta partida e o teste "roda o pnpm numa pasta com espaço" reprova.
import {afterAll, beforeAll, describe, expect, it} from "vitest";
import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
// @ts-expect-error — módulo .mjs sem tipos
import {argumentoDoCmd, executar, linhaDoCmd} from "../../scripts/executar.mjs";

describe("executar: os argumentos com espaço chegam inteiros", () => {
  it("põe aspas só onde o cmd.exe partiria ou interpretaria", () => {
    expect(argumentoDoCmd("build:live")).toBe("build:live");
    expect(argumentoDoCmd("--dir")).toBe("--dir");
    expect(argumentoDoCmd("C:\\Problemas aurea\\snapshot\\apps\\catalog")).toBe('"C:\\Problemas aurea\\snapshot\\apps\\catalog"');
    expect(argumentoDoCmd("a&b")).toBe('"a&b"');
    expect(argumentoDoCmd("")).toBe('""');
    expect(linhaDoCmd("pnpm", ["--dir", "C:\\com espaço", "run", "x"])).toBe('pnpm --dir "C:\\com espaço" run x');
  });

  it("recusa o que o cmd.exe interpretaria mesmo entre aspas", () => {
    expect(() => argumentoDoCmd('a"b')).toThrow(/cmd\.exe/);
    expect(() => argumentoDoCmd("%PATH%")).toThrow(/cmd\.exe/);
    expect(() => argumentoDoCmd("a\nb")).toThrow(/cmd\.exe/);
  });

  describe("roda o pnpm numa pasta com espaço", () => {
    let base = "", pasta = "";
    beforeAll(() => {
      base = mkdtempSync(join(tmpdir(), "aurea-executar-"));
      pasta = join(base, "com espaço e acento", "app");
      mkdirSync(pasta, {recursive: true});
      writeFileSync(join(pasta, "package.json"), JSON.stringify({name: "prova-executar", private: true,
        scripts: {onde: "node -e \"process.stdout.write('pasta:' + process.cwd())\""}}));
    });
    afterAll(() => rmSync(base, {recursive: true, force: true}));

    it("`pnpm --dir <pasta com espaço> run` acha a pasta inteira", () => {
      const saida = String(executar("pnpm", ["--dir", pasta, "run", "--silent", "onde"], {encoding: "utf8", stdio: "pipe"}));
      expect(saida).toContain(`pasta:${pasta}`);
    }, 60_000);
  });
});
