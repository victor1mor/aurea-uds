// AUR-005 (auditoria da Codex, 10/12/2026): o `STATE.md` publicava "152 de 140" fichas com `props`, "160 de 140" com
// `a11y.apg` e "162 de 140" fichas citadas nos testes. O numerador somava três espécies (os 140 componentes da web, as 12
// peças só do nativo e os 12 hooks) e o denominador contava só a primeira: a fração passava de 100%.
//
// A contagem agora mora em `scripts/cobertura_por_especie.py`, que o `validate.py` usa para o `STATE.md`, o bloco do
// README e o `manifest.json`. A prova chama o módulo pela linha de comando (o job `test` da CI tem o `python3` da máquina
// do GitHub, como o `trava-do-site.test.tsx`):
//   1. um conjunto com uma peça de cada espécie — componente, hook, ficha só do nativo e membro composto — conta cada
//      numerador dentro da sua população;
//   2. a trava acha a fração com o numerador acima da população (o STATE.md da 0.113.0 tem quatro);
//   3. o `STATE.md` do repositório não tem nenhuma.
import {spawnSync} from "node:child_process";
import {mkdtempSync, readFileSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";

const RAIZ = join(__dirname, "../..");
const MODULO = join(RAIZ, "scripts/cobertura_por_especie.py");
const pasta = mkdtempSync(join(tmpdir(), "aur005-"));
const python = (args: string[]) => spawnSync(process.platform === "win32" ? "python" : "python3", [MODULO, ...args],
  {encoding: "utf-8", env: {...process.env, PYTHONIOENCODING: "utf-8"}});
const arquivo = (nome: string, conteudo: string) => { const p = join(pasta, nome); writeFileSync(p, conteudo, "utf8"); return p; };

describe("AUR-005 — cada fração do estado conta dentro da sua espécie", () => {
  test("uma peça de cada espécie: componente, hook, ficha só do nativo e membro composto", () => {
    const fichas = [
      {name: "Button", platforms: {web: "stable", native: "stable"}, props: [{}], a11y: {apg: "button"}, states: ["hover"]},
      {name: "Card", platforms: {web: "stable", native: "stable"}, a11y: {}},
      {name: "useToast", kind: "hook", platforms: {web: "stable", native: "stable"}, a11y: {apg: "x"}},
      {name: "Screen", platforms: {web: "n-a", native: "stable"}, props: [{}], a11y: {apg: "x"}},
    ];
    const r = python(["--cobertura", arquivo("fixture.json", JSON.stringify({fichas, citados: ["Button", "useToast", "Screen"],
      conteudo_proprio: ["Button"], starters: ["Card", "useToast"], membros: {web: ["Card.Header"], native: ["RadioGroup.Item", "SkeletonGroup.Item"]}}))]);
    expect(r.status, r.stderr).toBe(0);
    const c = JSON.parse(r.stdout);
    expect(c.populacao).toEqual({web: 2, so_nativo: 1, hook: 1});
    expect(c.campos.props).toEqual({web: 1, so_nativo: 1, hook: 0});
    expect(c.campos.apg).toEqual({web: 1, so_nativo: 1, hook: 1});
    expect(c.citados).toEqual({web: 1, so_nativo: 1, hook: 1});
    expect(c.conteudo_proprio).toEqual({web: 1, so_nativo: 0, hook: 0});
    expect(c.starters).toEqual({web: 1, so_nativo: 0, hook: 1});
    expect(c.membros).toEqual({native: 2, web: 1});
    // nenhum numerador passa da população da espécie
    for (const campo of Object.values(c.campos) as Record<string, number>[])
      for (const [e, n] of Object.entries(campo)) expect(n).toBeLessThanOrEqual(c.populacao[e]);
  });

  test("a trava acha a fração acima da população (as linhas do STATE.md da 0.113.0) e aceita a boa", () => {
    const antigo = "| `props` (contrato de API publicado) | 152 de 140 |\n| `variants` | 35 de 140 |\n| `a11y.apg` | 160 de 140 |\n";
    const r = python(["--acima", arquivo("antigo.md", antigo)]);
    expect(r.status).toBe(1);
    expect(JSON.parse(r.stdout)).toHaveLength(2);
    const bom = python(["--acima", arquivo("bom.md", "| `props` | 140 de 140 | 12 de 12 | 0 de 12 |\n")]);
    expect([bom.status, JSON.parse(bom.stdout)]).toEqual([0, []]);
  });

  test("o STATE.md do repositório: nenhuma fração acima da população, e as três espécies e os membros aparecem", () => {
    const r = python(["--acima", join(RAIZ, "STATE.md")]);
    expect(JSON.parse(r.stdout)).toEqual([]);
    expect(r.status).toBe(0);
    const estado = readFileSync(join(RAIZ, "STATE.md"), "utf8");
    expect(estado).toMatch(/\| Campo \| Componentes da web \| Peças só do nativo \| Hooks \|/);
    expect(estado).toMatch(/Membros compostos .*\| web \d+ · nativo \d+ \|/);
  });
});
