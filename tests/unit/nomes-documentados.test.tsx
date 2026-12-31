// Item 76 (30/12/2026, o AUR-031 da auditoria): 17 nomes da porta pública, e o `Toast` do nativo, não tinham uma linha de
// explicação em inglês em lugar nenhum. Aqui se cobra o que o editor mostra: o comentário em inglês logo acima de cada
// declaração nos `.d.ts` publicados (`pnpm build:react`, `build:native`, `build:tokens` e `build:fonts`).
import {readFileSync, readdirSync} from "node:fs";
import {join} from "node:path";
import {describe, expect, it} from "vitest";

const NOMES: Record<string, string[]> = {
  "packages/react/dist": ["ESCALA", "ESCALA_CONTAINER", "buttonSkin", "spokenTime", "aureaEditorTheme",
    "aureaHighlightStyle", "highlightLanguages", "BREAKPOINTS", "CONTAINER_BREAKPOINTS"],
  "packages/native/dist": ["AUREA_UNIVERSAL_STATES", "ICONE_DA_VARIANTE", "useCampo", "useGrupoDeCampo",
    "formatarContagem", "gravidadeDoEstado", "aceitaTipo", "formatarTamanho", "Toast",
    // item 82: os nomes novos
    "ALERT_ICONS", "useField", "useInputGroup", "formatBadgeCount", "stateSeverity", "matchesAccept", "formatSize",
    "createStyles", "withOpacity", "resolveTokens", "createIconRegistry", "createGlyph", "formatNumber", "parseNumber",
    "localeSeparators"],
  "packages/tokens/dist": ["REM_EM_DP", "REM_IN_DP"],
  "packages/fonts/dist": ["AUREA_FONT_FILES"],
};

/** O `/** … *\/` colado acima da declaração de `nome`, ou "" quando não há. */
function textoDe(dir: string, nome: string): string {
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".d.ts"))) {
    const s = readFileSync(join(dir, f), "utf8");
    const achado = new RegExp(`(/\\*\\*(?:(?!\\*/)[\\s\\S])*\\*/)?\\s*export declare (?:function|const) ${nome}\\b`).exec(s);
    if (achado) return (achado[1] ?? "").replace(/^\/\*\*|\*\/$|^\s*\*/gm, "").trim();
  }
  throw new Error(`sem declaração de ${nome} em ${dir}`);
}

describe("todo nome público tem uma linha em inglês no editor", () => {
  for (const [dir, nomes] of Object.entries(NOMES)) {
    it.each(nomes)(`${dir}: %s`, (nome) => {
      const texto = textoDe(dir, nome);
      expect(texto.length, "sem texto").toBeGreaterThan(20);
      expect(texto, texto).toMatch(/\b(the|of|is|and|it|when)\b/i);
      expect(texto, texto).not.toMatch(/[ãõçáéíóúâêô]|\b(não|que|para|uma|com|dos|quando)\b/i);
    });
  }
});
