// AUR-007 (auditoria da Codex, 10/12/2026): a superfície de API publicada (`@aurea-uds/contracts/api-surface`) listava, ao
// lado do `Button`, peças que nenhuma porta do pacote exporta — `AncoraDoSelo`, os hooks do `internal` —, e uma ferramenta
// podia sugerir um import que não existe. Agora o `build-api-surface.mjs` projeta a superfície pelas portas do
// `exports` do `package.json`: `entryPoints` (o que cada porta exporta), `internal` (o que nenhuma exporta) e, em cada
// componente, `entryPoints` e `members` (`Card.Header`).
//
// A prova confere a projeção por um caminho INDEPENDENTE do leitor que a gerou:
//   - na web, o Node importa de verdade cada porta montada (`packages/react/dist`) e lista o que ela exporta;
//   - no nativo (o React Native não roda no Node), o compilador TypeScript compila um import de cada nome público, que
//     tem de passar, e um de cada nome interno, que tem de ser recusado.
import {spawnSync} from "node:child_process";
import {mkdtempSync, readFileSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";

const RAIZ = join(__dirname, "../..");
type Comp = {name: string, entryPoints?: string[], internal?: boolean, members?: string[]};
type Superficie = {entryPoints?: Record<string, {components: string[], hooks: string[]}>, internal?: {components: string[], hooks: string[]},
  modules: Record<string, {components: Comp[], hooks: string[], entryPoint?: string | null}>};
const ler = (arquivo: string): Superficie => JSON.parse(readFileSync(join(RAIZ, "packages/contracts", arquivo), "utf8"));
const web = ler("api-surface.json");
const nativo = ler("api-surface-native.json");
const nomeInterno = (k: string) => k.split("#")[1];

/** O que cada porta da web exporta, importada de verdade pelo Node. */
function exportsDaWeb(): Record<string, string[]> {
  const roteiro = `
    import {readFileSync} from "node:fs";
    import {pathToFileURL} from "node:url";
    import {join} from "node:path";
    const dir = process.argv[1];
    const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
    const out = {};
    for (const [spec, alvo] of Object.entries(pkg.exports)) {
      if (typeof alvo !== "object" || !alvo.import) continue;
      const m = await import(pathToFileURL(join(dir, alvo.import)).href);
      const porta = spec === "." ? pkg.name : pkg.name + "/" + spec.slice(2);
      out[porta] = Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v && typeof v === "function" || typeof v === "object"
        ? Object.keys(v ?? {}).filter(x => /^[A-Z]/.test(x)) : []]));
    }
    console.log(JSON.stringify(out));`;
  const r = spawnSync(process.execPath, ["--input-type=module", "-e", roteiro, join(RAIZ, "packages/react")], {encoding: "utf8", maxBuffer: 1 << 26});
  if (r.status !== 0) throw new Error(r.stderr);
  const bruto = JSON.parse(r.stdout) as Record<string, Record<string, string[]>>;
  membrosDaWeb = Object.fromEntries(Object.values(bruto).flatMap(m => Object.entries(m)));
  return Object.fromEntries(Object.entries(bruto).map(([p, m]) => [p, Object.keys(m)]));
}
let membrosDaWeb: Record<string, string[]> = {};

describe("AUR-007 — a superfície de API diz de que porta cada peça se importa", () => {
  // Importar as 23 portas montadas leva uns 10 s (o mapa de rede, o editor de código, os gráficos): uma vez só.
  let reais: Record<string, string[]> = {};
  beforeAll(() => { reais = exportsDaWeb(); }, 60_000);

  test("as duas superfícies têm a projeção pública", () => {
    for (const s of [web, nativo]) {
      expect(s.entryPoints && Object.keys(s.entryPoints).length).toBeGreaterThan(0);
      expect(s.internal?.components.length).toBeGreaterThan(0);
    }
    // os casos que a auditoria citou
    expect(web.internal!.components).toContain("vida-conteudo-client#AncoraDoSelo");
    expect(web.internal!.hooks).toContain("internal#useDeslize");
  });

  test("web: cada porta, importada de verdade, exporta exatamente o que a superfície diz", () => {
    expect(Object.keys(reais).sort()).toEqual(Object.keys(web.entryPoints!).sort());
    const pecas = new Set(Object.values(web.modules).flatMap(m => [...m.components.map(c => c.name), ...m.hooks]));
    const erros: string[] = [];
    for (const [porta, e] of Object.entries(web.entryPoints!)) {
      const real = new Set(reais[porta]);
      for (const n of [...e.components, ...e.hooks]) if (!real.has(n)) erros.push(`${porta} diz exportar ${n}, e não exporta`);
      for (const n of real) if (pecas.has(n) && !e.components.includes(n) && !e.hooks.includes(n)) erros.push(`${porta} exporta ${n}, e a superfície não diz`);
    }
    expect(erros).toEqual([]);
    // o interno não sai por porta nenhuma (a menos que outro módulo tenha uma peça pública com o mesmo nome)
    const publicos = new Set(Object.values(web.entryPoints!).flatMap(e => [...e.components, ...e.hooks]));
    const todasAsPortas = new Set(Object.values(reais).flat());
    const internos = [...web.internal!.components, ...web.internal!.hooks].map(nomeInterno).filter(n => !publicos.has(n));
    expect(internos.filter(n => todasAsPortas.has(n))).toEqual([]);
    expect(todasAsPortas.has("NomeQueNaoExiste")).toBe(false);     // o controle
  });

  test("web: todo membro composto que a superfície diz existe no componente importado", () => {
    const comMembros = Object.values(web.modules).flatMap(m => m.components).filter(c => c.members?.length);
    expect(comMembros.map(c => c.name).sort()).toEqual(["AppShell", "Card", "Grid", "RadioGroup", "Sidebar"]);
    for (const c of comMembros) expect([c.name, [...membrosDaWeb[c.name]].sort()]).toEqual([c.name, [...c.members!].sort()]);
  });

  test("nativo: o compilador aceita cada nome público na sua porta, e recusa cada nome interno", () => {
    const pasta = mkdtempSync(join(tmpdir(), "aur007-"));
    const destino = (porta: string) => {
      const spec = porta === "@aurea-uds/native" ? "." : "./" + porta.slice("@aurea-uds/native/".length);
      const pkg = JSON.parse(readFileSync(join(RAIZ, "packages/native/package.json"), "utf8"));
      return join(RAIZ, "packages/native", pkg.exports[spec].import).replace(/\\/g, "/");
    };
    const publicos = Object.entries(nativo.entryPoints!).filter(([, e]) => e.components.length + e.hooks.length > 0);
    const linhas = publicos.map(([porta, e], i) => `import {${[...e.components, ...e.hooks].join(", ")}} from "${destino(porta)}";\nexport const p${i} = [${[...e.components, ...e.hooks].join(", ")}];`);
    linhas.push("export const membros = [RadioGroup.Item, SkeletonGroup.Item, PressableFeedback.Scale, PressableFeedback.Highlight, PressableFeedback.Ripple];");
    const bom = join(pasta, "publicos.ts");
    writeFileSync(bom, linhas.join("\n"));
    const publicosNomes = new Set(publicos.flatMap(([, e]) => [...e.components, ...e.hooks]));
    const internos = [...new Set([...nativo.internal!.components, ...nativo.internal!.hooks].map(nomeInterno))].filter(n => !publicosNomes.has(n));
    const ruim = join(pasta, "internos.ts");
    writeFileSync(ruim, `import {${internos.join(", ")}} from "${destino("@aurea-uds/native")}";\nexport const x = [${internos.join(", ")}];`);
    const tsc = (arq: string) => spawnSync(process.execPath, [join(RAIZ, "node_modules/typescript/bin/tsc"), "--noEmit", "--skipLibCheck",
      "--module", "esnext", "--moduleResolution", "bundler", "--target", "es2022", "--jsx", "react-jsx", arq], {encoding: "utf8", cwd: RAIZ});
    const a = tsc(bom);
    expect(a.stdout + a.stderr).toBe("");
    const b = tsc(ruim);
    const recusados = [...(b.stdout + b.stderr).matchAll(/has no exported member(?: named)? '([\w$]+)'/g)].map(m => m[1]);
    expect(internos.length).toBeGreaterThan(10);
    expect(recusados.sort()).toEqual([...internos].sort());
  });

  test("o README do pacote de contratos explica a projeção", () => {
    const readme = readFileSync(join(RAIZ, "packages/contracts/README.md"), "utf8");
    expect(readme).toMatch(/`entryPoints`/);
    expect(readme).toMatch(/`internal`/);
    expect(readme).toMatch(/`members`/);
  });
});
