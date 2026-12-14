// A CARGA DAS PÁGINAS DO SITE SEM MOTOR QUE ELAS NÃO USAM (14/12/2026, a reauditoria, AUR-008).
//
// Medido no site montado (Chromium, cache frio, os arquivos de apoio em brotli como a Cloudflare serve):
//   • o `live-motores.js` levava o `elkjs` inteiro (1,6 MB; 441 KB em brotli, 31% do arquivo) para TODA página com motor
//     — a grade, os gráficos, o editor, o QR —, e só a do mapa arruma com ele. Agora o ELK é um arquivo ao lado
//     (`assets/elk.bundled.js`, o do pacote, sem mudança) que o mapa carrega na primeira arrumação
//     (`apps/catalog/live/elk-sob-demanda.ts`). A página da DataGrid passou de 2,40 MB para 1,98 MB transferidos;
//   • o `live.js`, o das ~140 páginas de componente sem motor, levava o CodeMirror e as gramáticas (o `highlightCode`
//     dos exemplos do CodeBlock): 646 KB em brotli. Os exemplos do CodeBlock foram para o `_starters-motores.mjs`, e o
//     `live.js` caiu para 505 KB.
// As provas leem a montagem do site (`apps/catalog/assets/`): o arquivo de antes reprova as duas primeiras.
import {describe, expect, test} from "vitest";
import {createRequire} from "node:module";
import {readFileSync} from "node:fs";
import {join} from "node:path";

const ASSETS = join(process.cwd(), "apps/catalog/assets");
const ler = (f: string) => readFileSync(join(ASSETS, f), "utf8");

describe("a carga do site sem motor a mais", () => {
  test("o live-motores.js não leva o ELK (as opções `org.eclipse.elk.*` e o `ElkNode` só no arquivo dele)", () => {
    const motores = ler("live-motores.js");
    expect(motores.includes("org.eclipse.elk")).toBe(false);
    expect(motores.includes("ElkNode")).toBe(false);
  });

  test("o live.js (as páginas sem motor) não leva o CodeMirror", () => {
    expect(ler("live.js").includes("cm-scroller")).toBe(false);
    // e o editor continua onde ele é usado
    expect(ler("live-motores.js").includes("cm-scroller")).toBe(true);
  });

  test("o assets/elk.bundled.js é o arquivo do pacote elkjs, sem mudança", () => {
    const pacote = createRequire(join(process.cwd(), "packages/react/package.json")).resolve("elkjs/lib/elk.bundled.js");
    expect(readFileSync(join(ASSETS, "elk.bundled.js")).equals(readFileSync(pacote))).toBe(true);
  });

  test("a página do CodeBlock carrega o live-motores.js; a do Button, o live.js", () => {
    const pagina = (f: string) => readFileSync(join(process.cwd(), "apps/catalog", f), "utf8");
    expect(pagina("codeblock.html")).toMatch(/assets\/live-motores\.js/);
    expect(pagina("button.html")).toMatch(/assets\/live\.js/);
    expect(pagina("button.html")).not.toMatch(/live-motores\.js/);
  });
});
