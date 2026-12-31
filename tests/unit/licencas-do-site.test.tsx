// ITEM 94: o que o site e o pacote do CSS levam de outros vai com o aviso da licença. A lista do site sai do que cada
// montagem juntou (`scripts/licencas-do-site.mjs`); aqui se confere o que ela escreve e que nenhuma montagem fica de fora.
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import {join} from "node:path";
import {pathToFileURL} from "node:url";
import {describe, expect, test} from "vitest";

const ler = (c: string) => readFileSync(join(process.cwd(), c), "utf8").replace(/\r\n/g, "\n");
const modulo = () => import(/* @vite-ignore */ pathToFileURL(join(process.cwd(), "scripts/licencas-do-site.mjs")).href);

describe("o aviso de licenças", () => {
  test("toda montagem do `build:live` anota o que junta", () => {
    const montagens = [...JSON.parse(ler("apps/catalog/package.json")).scripts["build:live"].matchAll(/vite build(?: -c (\S+))?/g)]
      .map((m: RegExpMatchArray) => m[1] ?? "vite.config.ts");
    expect(montagens.length).toBeGreaterThan(1);
    for (const c of montagens) expect(ler(`apps/catalog/${c}`), c).toMatch(/plugins: \[.*licencasDoSite\(/);
  });

  test("o nome do pacote sai do caminho do módulo, e o da Aurea não entra", async () => {
    const {pastaDoPacote} = await modulo();
    expect(pastaDoPacote("C:\\x\\node_modules\\.pnpm\\a@1\\node_modules\\@base-ui\\react\\esm\\i.js?v=1"))
      .toBe("C:/x/node_modules/.pnpm/a@1/node_modules/@base-ui/react");
    expect(pastaDoPacote("\0/x/node_modules/react/index.js")).toBe("/x/node_modules/react");
    expect(pastaDoPacote("/x/node_modules/@aurea-uds/react/dist/index.js")).toBeNull();
    expect(pastaDoPacote("/x/packages/react/dist/index.js")).toBeNull();
  });

  test("o arquivo leva a licença de cada um, o código-fonte, as fontes e os ícones", async () => {
    const {montar, doPacote, pastaDoPacote} = await modulo();
    const elk = createRequire(join(process.cwd(), "packages/react/package.json")).resolve("elkjs/lib/elk.bundled.js");
    const texto = montar([doPacote(pastaDoPacote(elk))]);
    expect(texto).toMatch(/elkjs \S+ \(EPL-2\.0 OR GPL-3\.0-or-later\)/);
    expect(texto).toContain("Source: https://github.com/kieler/elkjs");
    expect(texto).toContain("Eclipse Public License");
    expect(texto).toContain("SIL OPEN FONT LICENSE");
    expect(texto).toContain("Copyright (c) 2023 Phosphor Icons");
  });

  test("só a licença que pede leva o endereço do código-fonte; a do Base UI leva a página oficial", async () => {
    const {montar, doPacote, pastaDoPacote} = await modulo();
    const base = createRequire(join(process.cwd(), "packages/react/package.json")).resolve("@base-ui/react/button");
    const texto = montar([doPacote(pastaDoPacote(base))]);
    expect(texto).toContain("Website: https://base-ui.com");
    expect(texto).not.toMatch(/^Source: /m);
  });

  test("o rodapé do site liga o arquivo, e o repositório e o pacote do CSS dizem o que levam", () => {
    expect(ler("scripts/build-catalog.mjs")).toContain('href: "./third-party-licenses.txt"');
    expect(ler("packages/core/NOTICE")).toContain("Copyright (c) 2023 Phosphor Icons");
    const aviso = ler("THIRD_PARTY_NOTICES.md");
    for (const nome of ["elkjs", "GitHub mark", "packages/core", "third-party-licenses.txt"]) expect(aviso, nome).toContain(nome);
  });
});
