// A TRAVA DO SITE (lote 154, 09/12/2026) — `scripts/trava_do_site.py`, a prova de que ela REPROVA.
// Cada caso monta um site de mentira numa pasta temporária (o bloco `chrome` do gerador, a folha do core e a pasta `live`) e
// roda a trava nele. Provado contra o defeito: com a trava da 0.111.0, o caso do `:is()` passava (o `:is(.btn)` do fim era
// apagado inteiro, e o sujeito virava o ancestral, que é do site).
import {spawnSync} from "node:child_process";
import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join, resolve} from "node:path";
import {afterAll, describe, expect, it} from "vitest";

const TRAVA = resolve(__dirname, "../../scripts/trava_do_site.py");
const PASTAS: string[] = [];

function rodar(css: string, vivo = "") {
  const raiz = mkdtempSync(join(tmpdir(), "trava-do-site-"));
  PASTAS.push(raiz);
  mkdirSync(join(raiz, "scripts"), {recursive: true});
  mkdirSync(join(raiz, "packages/core/src"), {recursive: true});
  mkdirSync(join(raiz, "apps/catalog/live"), {recursive: true});
  writeFileSync(join(raiz, "scripts/build-catalog.mjs"), `const x = 1;\nconst chrome = \`\n${css}\n\`;\n`);
  writeFileSync(join(raiz, "packages/core/src/aurea.css"), ".btn { color:var(--primary); }\n.icon { width:var(--icon-md); }\n");
  writeFileSync(join(raiz, "apps/catalog/live/site.tsx"), vivo);
  const r = spawnSync("python", [TRAVA, raiz], {encoding: "utf-8", env: {...process.env, PYTHONIOENCODING: "utf-8"}});
  return {codigo: r.status, saida: `${r.stdout}${r.stderr}`};
}

afterAll(() => { for (const p of PASTAS) rmSync(p, {recursive: true, force: true}); });

describe("a trava do site", () => {
  it("passa quando o site só usa tokens nas próprias classes", () => {
    const r = rodar(".minha { color:var(--foreground); padding:var(--space-2); }");
    expect(r.saida).toContain("trava do site: 0 reprovação(ões)");
    expect(r.codigo).toBe(0);
  });

  it("reprova a cor escrita (#hex, rgb, oklch)", () => {
    for (const cor of ["#ff0000", "rgb(255, 0, 0)", "oklch(0.7 0.1 80)"]) {
      const r = rodar(`.minha { color:${cor}; }`);
      expect(r.codigo, cor).toBe(1);
      expect(r.saida, cor).toMatch(/^✗ 2 · build-catalog\.mjs:\d+ — cor escrita/m);
    }
  });

  it("reprova a medida escrita (px, rem, em)", () => {
    for (const medida of ["12px", "1.5rem", "-.05em"]) {
      const r = rodar(`.minha { margin:${medida}; }`);
      expect(r.codigo, medida).toBe(1);
      expect(r.saida, medida).toMatch(/^✗ 3 · .* medida escrita/m);
    }
  });

  it("reprova o site mudando uma peça por dentro, também dentro de :is() e :where()", () => {
    for (const sel of [".minha .btn", ".minha :is(.btn)", ".minha :where(.outra, .icon)"]) {
      const r = rodar(`${sel} { padding:var(--space-1); }`);
      expect(r.codigo, sel).toBe(1);
      expect(r.saida, sel).toMatch(/^✗ 1 · .* por dentro da peça/m);
    }
  });

  it("parte o seletor só na vírgula de fora dos parênteses", () => {
    const r = rodar(".minha :is(.a .btn, a[aria-label=\"G\"]) .icon { padding:var(--space-1); }");
    expect(r.saida).toContain("`.minha .a .btn .icon`");
    expect(r.saida).toContain("`.minha a[aria-label=\"G\"] .icon`");
    expect(r.saida).not.toContain(":is(");
  });

  it("reprova o controle feito à mão no código do site", () => {
    const r = rodar(".minha { padding:var(--space-1); }", "export const x = <button type=\"button\">Oi</button>;\n");
    expect(r.codigo).toBe(1);
    expect(r.saida).toMatch(/^✗ 4 · apps\/catalog\/live\/site\.tsx:1 — controle feito à mão \(`button`\)/m);
  });
});
