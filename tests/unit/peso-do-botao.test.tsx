// Item 81 (30/12/2026): um app que importa só o `Button` levava junto o menu, a barra de ferramentas e o que mais o motor
// trouxesse, porque nove peças eram criadas com `forwardRef` sem a marca que deixa o empacotador jogar fora o que não se
// usa. Aqui se empacota como um app faria, com o React de fora, e se mede o que sobra. Lê o `dist` (`pnpm build:react`).
import {spawnSync} from "node:child_process";
import {describe, expect, it} from "vitest";

// Roda num `node` à parte: o empacotador é o do próprio `vitest`, e ele não combina com o ambiente de navegador do teste.
const MEDIR = `
import {createRequire} from "node:module";
import {pathToFileURL} from "node:url";
import {resolve, join} from "node:path";
import {gzipSync} from "node:zlib";
const daRaiz = createRequire(join(process.cwd(), "package.json"));
const {build} = await import(pathToFileURL(createRequire(daRaiz.resolve("vitest/package.json")).resolve("vite")).href);
const pacote = resolve("packages/react/dist/index.js").replace(/\\\\/g, "/");
const nome = process.argv[1];
const saida = await build({
  configFile: false, logLevel: "silent",
  plugins: [{
    name: "entrada",
    resolveId: (id) => (id === "entrada" ? "\\0entrada" : null),
    load: (id) => (id === "\\0entrada" ? "import {" + nome + "} from " + JSON.stringify(pacote) + "; globalThis.usado = " + nome + ";" : null),
  }],
  build: {write: false, minify: true, rollupOptions: {input: "entrada", external: [/^react($|\\/)/, /^react-dom($|\\/)/]}},
});
const pedacos = [saida].flat().flatMap((s) => s.output);
process.stdout.write(String(gzipSync(pedacos.map((p) => (p.type === "chunk" ? p.code : "")).join("")).length / 1024));
`;

/** O tamanho comprimido, em KB, de um app que importa só `nome`. */
function peso(nome: string): number {
  const r = spawnSync(process.execPath, ["--input-type=module", "-e", MEDIR, nome], {encoding: "utf8"});
  if (r.status !== 0) throw new Error(r.stderr);
  return Number(r.stdout);
}

describe("o pacote só leva o que o app usa", () => {
  // Medido em 30/12/2026: 67,4 KB sem as marcas, 17,1 KB com elas (comprimido, sem o React).
  it("o Button sozinho fica abaixo de 30 KB comprimidos", () => {
    const kb = peso("Button");
    expect(kb).toBeGreaterThan(1);
    expect(kb).toBeLessThan(30);
  }, 120_000);
});
