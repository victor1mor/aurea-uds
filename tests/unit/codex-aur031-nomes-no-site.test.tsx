// AUR-031 (auditoria da Codex): 17 nomes da porta pública não apareciam em página nenhuma do site. O comentário no editor
// já existe (`nomes-documentados.test.tsx`); aqui se cobra o SITE: a tabela "Helpers and values" da página Composition
// tem os 17, cada um com o caminho de importar certo, e o resultado que a tabela promete é o que a função devolve.
import {readFileSync} from "node:fs";
import * as React from "react";
import {render} from "@testing-library/react";
import {describe, expect, it} from "vitest";

import * as web from "../../packages/react/src/index.js";
import * as acoes from "../../packages/react/src/actions.js";
import * as midia from "../../packages/react/src/media.js";
import * as editor from "../../packages/react/src/code-editor.js";
import * as destaque from "../../packages/react/src/code-highlight.js";
import * as nativo from "../../packages/native/src/index.js";
import * as arquivo from "../../packages/native/src/arquivo.js";
import {REM_IN_DP} from "../../packages/tokens/dist/aurea.tokens.native.js";

const pagina = readFileSync("apps/catalog/content/docs/composition.md", "utf8");
/** As linhas das tabelas: nome, caminho, o que faz, exemplo. */
const linhas = new Map(
  [...pagina.matchAll(/^\| `(\w+)` \| `(@aurea-uds\/[\w/-]+)` \| (.+?) \| (.+?) \|$/gm)].map((m) => [m[1], {porta: m[2], exemplo: m[4]}]),
);

const PORTAS: Record<string, Record<string, unknown> | string> = {
  "@aurea-uds/react": web as any,
  "@aurea-uds/react/actions": acoes as any,
  "@aurea-uds/react/media": midia as any,
  "@aurea-uds/react/code-editor": editor as any,
  "@aurea-uds/react/code-highlight": destaque as any,
  "@aurea-uds/native": nativo as any,
  "@aurea-uds/native/system/file": arquivo as any,
  "@aurea-uds/tokens/native": {REM_IN_DP},
  // O pacote de fontes carrega os `.ttf` ao ser importado: aqui se lê a declaração publicada.
  "@aurea-uds/fonts/native": "packages/fonts/dist/fonts.native.d.ts",
};

// Os nomes de hoje (leva 8, 31/12/2026); os antigos continuam, e quem os cobra é o `native-nomes-antigos`.
const NOMES = ["BREAKPOINTS", "CONTAINER_BREAKPOINTS", "buttonSkin", "spokenTime", "aureaEditorTheme", "aureaHighlightStyle",
  "highlightLanguages", "AUREA_UNIVERSAL_STATES", "stateSeverity", "ALERT_ICONS", "formatBadgeCount", "useField",
  "useInputGroup", "formatSize", "matchesAccept", "REM_IN_DP", "AUREA_FONT_FILES"];

describe("a página Composition diz o que é cada um dos 17 nomes", () => {
  it.each(NOMES)("%s: tem linha, e o caminho exporta o nome", (nome) => {
    const linha = linhas.get(nome);
    expect(linha, `sem linha de ${nome}`).toBeTruthy();
    const porta = PORTAS[linha!.porta];
    expect(porta, `porta desconhecida: ${linha!.porta}`).toBeTruthy();
    if (typeof porta === "string") expect(readFileSync(porta, "utf8")).toContain(`export declare const ${nome}`);
    else expect(porta[nome], `${linha!.porta} não exporta ${nome}`).toBeDefined();
  });
});

describe("o que a tabela promete é o que sai", () => {
  const promete = (nome: string, texto: string) => expect(linhas.get(nome)?.exemplo ?? "", nome).toContain(texto);

  it("web", () => {
    promete("BREAKPOINTS", "is `768`"); expect(web.BREAKPOINTS.md).toBe(768);
    promete("CONTAINER_BREAKPOINTS", "is `1024`"); expect(web.CONTAINER_BREAKPOINTS.lg).toBe(1024);
    for (const [ponto, px] of Object.entries(web.BREAKPOINTS)) expect(pagina).toContain(`\`${ponto}\` ${px}`);
    promete("buttonSkin", "`\"btn-danger\"`"); expect(acoes.buttonSkin("danger")).toBe("btn-danger");
    promete("spokenTime", "4 minutes and 3 seconds"); expect(midia.spokenTime(243)).toBe("4 minutes and 3 seconds");
    promete("highlightLanguages", "is `true`"); expect(destaque.highlightLanguages.includes("tsx")).toBe(true);
    expect(destaque.highlightCode("x", "go")).toBeNull();
  });

  it("nativo", () => {
    promete("AUREA_UNIVERSAL_STATES", "is `7`"); expect(nativo.AUREA_UNIVERSAL_STATES).toHaveLength(7);
    promete("stateSeverity", "`\"warning\"`"); expect(nativo.stateSeverity("offline")).toBe("warning");
    for (const e of nativo.AUREA_UNIVERSAL_STATES) expect(nativo.stateSeverity(e)).toBe(e.startsWith("waiting_") ? "info" : "warning");
    promete("ALERT_ICONS", "`\"check-circle\"`"); expect(nativo.ALERT_ICONS.success).toBe("check-circle");
    promete("formatBadgeCount", "`\"99+\"`"); expect(nativo.formatBadgeCount(120)).toBe("99+");
    promete("formatSize", "`\"1.5 KB\"`"); expect(arquivo.formatSize(1536)).toBe("1.5 KB");
    promete("matchesAccept", "is `true`"); expect(arquivo.matchesAccept("image/png", "image/*")).toBe(true);
    expect(arquivo.matchesAccept(undefined, "image/*")).toBe(true);
    promete("REM_IN_DP", "is `16`"); expect(REM_IN_DP).toBe(16);
  });

  it("os dois ganchos: null fora, e o que a tabela diz dentro", () => {
    const visto: Record<string, any> = {};
    function Espiao({em}: {em: string}) {
      visto[em] = {campo: nativo.useField(), grupo: nativo.useInputGroup()};
      return null;
    }
    render(<nativo.AureaProvider>
      <Espiao em="fora" />
      <nativo.Field label="Seats" hint="Numbers only" error="Too many"><Espiao em="campo" /></nativo.Field>
      <nativo.InputGroup><Espiao em="grupo" /></nativo.InputGroup>
    </nativo.AureaProvider>);
    expect(visto.fora).toEqual({campo: null, grupo: null});
    expect(Object.keys(visto.campo.campo).sort()).toEqual(expect.arrayContaining(["invalid", "label", "size"]));
    expect(visto.campo.campo.invalid).toBe(true);
    expect(visto.grupo.grupo.size).toBe("md");
    expect(typeof visto.grupo.grupo.onFocusChange).toBe("function");
  });
});
