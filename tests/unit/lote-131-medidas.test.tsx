// O lote 131 (01/12/2026) — a primeira leva das 47 diferenças de MEDIDA (o Victor, 24/11/2026: *"Sim, antes da 1.0"*,
// pela maioria das referências, peça a peça). Cada medida nova saiu da conta das referências e de um token.
// Provado contra o defeito: com o código de antes do lote (o `main` em db736d5e9), cada `it` abaixo reprova.
import {act, render} from "@testing-library/react";
import {readFileSync} from "node:fs";
import * as React from "react";
import {describe, expect, it} from "vitest";
import {StyleSheet, __instancias, __limpar} from "./native-stubs/react-native";
import {AureaProvider, Field, Input, NumberField, criarRegistroDeIcones, resolverTokens} from "../../packages/native/src/index.js";

const css = readFileSync("packages/core/src/aurea.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
/** O corpo da regra cujo seletor é EXATAMENTE este. */
const regra = (seletor: string) => {
  const esc = seletor.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const m = css.match(new RegExp(`(?:^|[}\\n])\\s*${esc}\\s*\\{([^}]*)\\}`));
  return m ? m[1] : "";
};

describe("campos (web)", () => {
  it("do rótulo ao campo, 8 (era 7)", () => {
    expect(regra(".field")).toMatch(/gap:var\(--space-2\)/);
  });
  it("de um campo ao outro no formulário, 16 (era 20)", () => {
    expect(regra(".form")).toMatch(/gap:var\(--space-4\)/);
  });
  it("a área de texto tem 64 de altura mínima (era 104)", () => {
    expect(regra(".textarea")).toMatch(/min-block-size:var\(--space-16\)/);
  });
  it("o número ocupa a largura, com 64 de mínimo e no centro (era 64 fixos)", () => {
    expect(regra(".number-field")).toMatch(/display:flex/);
    expect(regra(".number-field-group")).toMatch(/inline-size:100%/);
    const n = regra(".number-field-input");
    expect(n).toMatch(/flex:1 1 auto/);
    expect(n).toMatch(/min-inline-size:var\(--space-16\)/);
    expect(n).toMatch(/text-align:center/);
    expect(n).not.toMatch(/(?:^|;)\s*width:var\(--space-16\)/);
  });
});

describe("menus e listas (web)", () => {
  it("o ícone do item a 8 do texto (era 10)", () => {
    expect(regra(".menu-item")).toMatch(/gap:var\(--space-2\)/);
  });
  it("o menu: mínimo de 128, sem o máximo de 320 (a tela é o limite)", () => {
    const m = regra(".menu");
    expect(m).toMatch(/min-width:calc\(var\(--space-24\) \+ var\(--space-8\)\)/);
    expect(m).toMatch(/max-width:calc\(100vw - 2 \* var\(--space-4\)\)/);
    expect(m).not.toMatch(/320px/);
  });
  it("o título de seção do menu: 14 em peso médio (era 12 em seminegrito)", () => {
    const l = regra(".menu-label");
    expect(l).toMatch(/font-size:var\(--text-sm\)/);
    expect(l).toMatch(/font-weight:var\(--weight-medium\)/);
  });
  it("o \"nada encontrado\": 6 e 8 (era 12 e 10)", () => {
    expect(regra(".combobox-empty")).toMatch(/padding:calc\(var\(--space-1\) \+ var\(--space-05\)\) var\(--space-2\)/);
  });
  it("o combobox guarda o espaço de UM botão; o de dois, só quando o \"x\" existe", () => {
    expect(regra(".combobox-group .input")).toMatch(/padding-inline-end:calc\(var\(--control-h-sm\) \+ var\(--space-2\)\)/);
    expect(regra(".combobox-group:has(.combobox-actions > :nth-child(2)) .input"))
      .toMatch(/padding-inline-end:calc\(var\(--control-h-sm\) \* 2 \+ var\(--space-2\) \+ var\(--space-05\)\)/);
    expect(regra(".combobox-group .input-lg")).toMatch(/padding-inline-end:calc\(var\(--control-h-md\) \+ var\(--space-2\)\)/);
  });
});

describe("janelinhas (web)", () => {
  it("a janelinha não fixa largura (era 220 a 360) e tem 8 do título ao conteúdo (era 10)", () => {
    const p = regra(".popover");
    expect(p).not.toMatch(/min-width:220px/);
    expect(p).not.toMatch(/360px/);
    expect(p).toMatch(/max-width:calc\(100vw - 2 \* var\(--space-4\)\)/);
    expect(p).toMatch(/gap:var\(--space-2\)/);
  });
  it("a dica com seta fica a 10 da peça (era 8); sem seta, 4", () => {
    const fonte = readFileSync("packages/react/src/overlays.tsx", "utf8");
    expect(fonte).toContain("sideOffset={arrow?10:4}");
  });
});

describe("o celular", () => {
  const t = resolverTokens("light", "comfortable");
  const Glifo = () => null;
  const ICONES = criarRegistroDeIcones({"minus": Glifo as never, "plus": Glifo as never});
  const Envolve = ({children}: {children: React.ReactNode}) => <AureaProvider icons={ICONES}>{children}</AureaProvider>;
  const flat = (s: unknown) => (StyleSheet.flatten(s as never) ?? {}) as Record<string, unknown>;

  it("o Field: 8 do rótulo ao campo, e a dica continua com o erro (o leitor ouve as duas)", () => {
    __limpar();
    act(() => { render(<Envolve><Field label="E-mail" hint="O do trabalho" error="Obrigatório"><Input /></Field></Envolve>); });
    const gaps = __instancias("View").map((v) => flat(v.style).gap).filter((g) => g !== undefined);
    expect(gaps).toContain(t.size.space2);
    expect(gaps).not.toContain(7);
    const textos = __instancias("Text").map((x) => x.children);
    expect(textos).toContain("O do trabalho");
    expect(textos).toContain("Obrigatório");
    const campo = __instancias("TextInput").at(-1)!;
    expect(campo.accessibilityHint).toBe("Obrigatório. O do trabalho");
  });

  it("o campo de número estica por padrão, com 64 de mínimo para o número", () => {
    __limpar();
    act(() => { render(<Envolve><NumberField testID="n" label="Quantidade" defaultValue={2} /></Envolve>); });
    const grupo = __instancias("View").find((v) => v.testID === "n")!;
    expect(flat(grupo.style).alignSelf).toBe("stretch");
    const campo = flat(__instancias("TextInput").find((v) => v.testID === "n-campo")!.style);
    expect(campo.flex).toBe(1);
    // Desde o item 70 da leva 8 os dois botões moram dentro do campo: o mínimo do NÚMERO continua 64, entre as duas pontas.
    expect(Number(campo.minWidth) - 2 * Number(campo.paddingHorizontal)).toBe(t.size.space16);
    expect(campo.width).toBeUndefined();
  });
});
