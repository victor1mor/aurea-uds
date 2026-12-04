// O LOTE 146 (04/12/2026) · as últimas medidas de 24/11/2026, pela maioria das referências (a tabela em
// `planos-lotes\lote-146.md`, fora do repositório), aprovadas pelo Victor na bancada (*"Aprovado"*, com as três
// recomendadas):
//   · a `Toolbar` branca com a sombra média (2 de 3 das referências que têm barra com caixa); a amarela não muda;
//   · o título do grupo da lista do `Select`/`Combobox` como o do menu (14, peso médio, o recheio do menu);
//   · o texto corrido (`Text` body, body-sm, body-xs) com a entrelinha de 1,5 (7 de 9); o artigo (`Prose`) fica 1,7;
//   · a D22: no claro, as sombras média e grande leves (as da referência de janela); no escuro, as de sempre;
//   · o celular: o texto corrido em 1,5, as sombras média e grande com TODAS as camadas, e o mínimo do React Native 0.82;
//   · o aviso (`Alert`) FICA com a sombra (o Victor: *"fica com a sombra"*).
// Provado contra o defeito: com o código de antes (o `main` em `74afe13ec`), reprovam todos menos o do aviso, que guarda o
// de sempre.
import {readFileSync} from "node:fs";
import {render} from "@testing-library/react";
import {describe, expect, it} from "vitest";
import * as React from "react";
import {StyleSheet, __instancias} from "./native-stubs/react-native";
import {AureaProvider, Text as NText} from "../../packages/native/src/index.js";

const ler = (f: string) => readFileSync(f, "utf8");
const semEspaco = (s: string) => s.replace(/\s+/g, "");
const regra = (css: string, seletor: string) => {
  const m = semEspaco(css).match(new RegExp(`(?:^|})${seletor.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\{([^}]*)\\}`));
  if (!m) throw new Error(`sem a regra ${seletor}`);
  return m[1];
};
const FOLHAS = [["a fonte", "packages/core/src/aurea.css"], ["a folha publicada", "packages/core/dist/aurea.css"]] as const;

describe.each(FOLHAS)("a web (%s)", (_nome, arquivo) => {
  const css = ler(arquivo).replace(/\/\*[\s\S]*?\*\//g, "");
  it("a barra de ferramentas é branca, com a sombra média; a amarela fica sem sombra", () => {
    const barra = regra(css, ".toolbar");
    expect(barra).toContain("background:var(--card)");
    expect(barra).toContain("box-shadow:var(--shadow-md)");
    expect(regra(css, ".toolbar.toolbar-brand")).toContain("box-shadow:none");
    // o cinza do "sem linha" saiu dela (ele pintava por cima do branco)
    expect(semEspaco(css)).toContain(".code-block,.log-stream,.dropzone,.file-item,.agent-cap{background-color:var(--fill-2);}");
    // e ela entra na lista das superfícies brancas: o campo dentro dela segue a regra do campo no cartão
    expect(semEspaco(css)).toContain(".sortable-item,.toolbar:not(.toolbar-brand),");
  });
  it("o título do grupo da lista do Select e do Combobox é o do menu", () => {
    const grupo = regra(css, ".combobox-group-label");
    expect(grupo).toContain("font-size:var(--text-sm)");
    expect(grupo).toContain("font-weight:var(--weight-medium)");
    expect(grupo).toContain("padding:var(--space-2)var(--menu-px,var(--space-4))var(--space-1)");
    const menu = regra(css, ".menu-label");
    expect(menu).toContain("font-size:var(--text-sm)");
    expect(menu).toContain("font-weight:var(--weight-medium)");
  });
  it("o texto corrido usa a entrelinha de 1,5; o artigo continua 1,7", () => {
    for (const s of [".typography-body", ".typography-body-sm", ".typography-body-xs"])
      expect(regra(css, s)).toContain("line-height:var(--leading-normal)");
    expect(regra(css, ".prose")).toContain("line-height:var(--leading-relaxed)");
  });
  it("o aviso fica com a sombra pequena (a decisão do Victor)", () => {
    expect(regra(css, ".alert")).toContain("box-shadow:var(--shadow-sm)");
  });
});

describe("a D22: as sombras média e grande por tema", () => {
  const tokens = JSON.parse(ler("packages/tokens/src/aurea.tokens.json"));
  const camadas = (v: unknown) => (Array.isArray(v) ? v : [v]) as Array<{color: {alpha: number}; offsetY: {value: number}; blur: {value: number}}>;
  it("no claro, leves: três camadas, nenhuma acima de 8%", () => {
    for (const nome of ["shadow-md", "shadow-lg"]) {
      const c = camadas(tokens.theme.light[nome]?.$value);
      expect(c.length, nome).toBe(3);
      expect(Math.max(...c.map((x) => x.color.alpha)), nome).toBe(0.08);
    }
  });
  it("no escuro, as de sempre, escritas também no tema (uma faixa escura dentro do claro não herda a leve)", () => {
    expect(camadas(tokens.theme.dark["shadow-md"]?.$value)[0].color.alpha).toBe(0.28);
    expect(camadas(tokens.theme.dark["shadow-lg"]?.$value)[0].color.alpha).toBe(0.42);
  });
  it("a folha dos tokens leva as duas", () => {
    const css = ler("packages/tokens/dist/aurea.tokens.css");
    expect(css).toContain("--shadow-md:0 2px 8px rgba(0,0,0,0.06), 0 -6px 12px rgba(0,0,0,0.03), 0 14px 28px rgba(0,0,0,0.08);");
  });
});

describe("o celular", () => {
  it("o texto corrido em 1,5 (24 no de 16)", () => {
    render(<AureaProvider fontFamilies={{ui: {"400": "Ui400"}, code: {}}}><NText type="body">Corrido</NText></AureaProvider>);
    const l = __instancias("Text").filter((p) => p.children === "Corrido");
    const s = (StyleSheet.flatten(l[l.length - 1].style as never) ?? {}) as {lineHeight?: number; fontSize?: number};
    expect(s.fontSize).toBe(16);
    expect(s.lineHeight).toBe(24);
  });
  it("nenhuma peça lê só a primeira camada da sombra média ou grande", () => {
    for (const f of ["layout", "midia", "navigation", "overlays", "toast", "menu"]) {
      const src = ler(`packages/native/src/${f}.tsx`);
      expect(src, f).not.toMatch(/t\.shadow\.shadow(Md|Lg)/);
    }
  });
  it("pede o React Native 0.82 ou mais novo (sem a arquitetura antiga, onde a sombra some)", () => {
    expect(JSON.parse(ler("packages/native/package.json")).peerDependencies["react-native"]).toBe(">=0.82");
  });
});
