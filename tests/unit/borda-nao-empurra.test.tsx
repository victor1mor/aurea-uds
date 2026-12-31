// A BORDA NÃO EMPURRA (lote 126, 30/11/2026). Desde o "sem linha" (ADR-0072) a borda das peças é transparente, mas a
// espessura dela continuava somando ao recheio: o texto do campo a 13 da beirada (o token manda 12, e a referência, que
// não tem borda no campo, mede 12), o item do menu a 21 (o comentário prometia 20). A borda fica — o foco (ADR-0059) e o
// erro (ADR-0094) pintam nela, e o alto contraste do Windows a desenha —, e o recheio passa a descontá-la.
//
// Este arquivo lê o CÓDIGO (web e nativo). A medida no navegador é a de `tests/visual/borda-nao-empurra.spec.ts`.
// Provado contra o defeito: com o `aurea.css` e o nativo da 0.88.0, cada `it` reprova.
import {render} from "@testing-library/react";
import {describe, expect, it} from "vitest";
import * as React from "react";
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {StyleSheet, __instancias, __limpar} from "./native-stubs/react-native";
import {AureaProvider, Input, InputGroup, Select, Textarea, criarRegistroDeIcones, resolverTokens} from "../../packages/native/src/index.js";
import {dentroDaBorda, bordaDeFoco} from "../../packages/native/src/estilos.js";

const css = readFileSync(join(__dirname, "../../packages/core/src/aurea.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
// A declaração de uma regra, pelo seletor exato no começo da linha.
const regra = (seletor: string) => {
  const linha = css.split("\n").find((l) => l.startsWith(seletor + " {"));
  if (!linha) throw new Error(`regra "${seletor}" não achada`);
  return linha;
};
const decl = (seletor: string, prop: string) => {
  const m = regra(seletor).match(new RegExp(`[{;]\\s*${prop}:([^;]+);`));
  if (!m) throw new Error(`"${prop}" não achado em "${seletor}"`);
  return m[1].trim();
};

describe("web: o recheio desconta a borda transparente", () => {
  const CASOS: Array<[string, string]> = [
    [".input,.textarea,.select", "padding-inline"],
    [".textarea", "padding-block"],
    [".textarea", "padding-inline"],
    [".menu", "padding"],
    [".popover", "padding"],
    [".command-palette", "padding"],
    [".combobox-multi", "padding"],
    [".date-picker-popover", "padding"],
    [".input-group-addon-inline.input-group-addon-end", "padding-inline-end"],
  ];
  for (const [sel, prop] of CASOS) {
    it(`${sel} · ${prop}`, () => {
      // A janela do calendário e o `.textarea` herdam a borda da regra de cima; o adorno, a do grupo.
      expect(regra(sel)).toMatch(/border:(1px|var\(--border-width\)) solid transparent|^\.(textarea|input-group-addon|date-picker-popover)/);
      expect(decl(sel, prop)).toContain("- var(--border-width)");
    });
  }
  it("o adorno do começo: só o lado de fora desconta; o lado do texto continua 12", () => {
    expect(decl(".input-group-addon-inline.input-group-addon-start", "padding-inline"))
      .toBe("calc(var(--space-3) - var(--border-width)) var(--space-3)");
  });
});

const t = resolverTokens("dark", "comfortable");
const Glifo = () => null;
const ICONES = criarRegistroDeIcones({"caret-down": Glifo as never, "check": Glifo as never, "magnifying-glass": Glifo as never});
const plano = (s: unknown) => (StyleSheet.flatten(s as never) ?? {}) as Record<string, number>;
const montar = (no: React.ReactNode) => { __limpar(); return render(<AureaProvider icons={ICONES}>{no}</AureaProvider>); };
const campo = () => plano(__instancias("TextInput").at(-1)!.style);

describe("nativo: o que está dentro começa a distância do token, contando a borda", () => {
  it("dentroDaBorda tira a espessura da borda", () => {
    expect(dentroDaBorda(t, t.size.space3)).toBe(t.size.space3 - t.size.borderWidth);
  });
  it("Input: recheio + borda = 12, sem e com foco", () => {
    montar(<Input />);
    const e = campo();
    expect(e.paddingHorizontal + e.borderWidth).toBe(t.size.space3);
    const f = plano(bordaDeFoco(t, false, t.size.space3));
    expect(f.paddingHorizontal + f.borderWidth).toBe(t.size.space3);
  });
  it("Textarea: em cima e embaixo, recheio + borda = 8", () => {
    montar(<Textarea />);
    const e = campo();
    expect(e.paddingVertical + e.borderWidth).toBe(t.size.space2);
  });
  it("Select: o gatilho, recheio + borda = 12 no texto e 16 no ícone (item 71)", () => {
    montar(<Select testID="s" items={[{value: "a", label: "Alfa"}]} value="a" />);
    const e = plano(__instancias("Pressable").filter((p) => p.testID === "s").at(-1)!.style);
    expect(e.paddingStart + e.borderWidth).toBe(t.size.space3);
    expect(e.paddingEnd + e.borderWidth).toBe(t.size.space4);
  });
  it("InputGroup: recheio + borda = 12", () => {
    montar(<InputGroup testID="g"><Input /></InputGroup>);
    const e = plano(__instancias("View").filter((p) => p.testID === "g").at(-1)!.style);
    expect(e.paddingHorizontal + e.borderWidth).toBe(t.size.space3);
  });
});
