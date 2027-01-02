// Leva 9, sessão N · a `Table` do celular ganha `highlightColumn` e `differencesOnly` (o Victor, 01/01/2027). No celular
// cada linha é um cartão: a coluna em destaque é a célula dela em cada cartão, e "só diferenças" esconde o cartão que o
// app marcou com `same: true` (o par do `<tr data-same>` da web). Sem as opções, nada muda.
// Provado contra o defeito: com o código de antes, nada se escondia nem se destacava.
import {render} from "@testing-library/react";
import * as React from "react";
import {describe, expect, it} from "vitest";
import {StyleSheet, __instancias} from "./native-stubs/react-native";
import {AureaProvider, Table, resolverTokens} from "../../packages/native/src/index.js";

const t = resolverTokens("dark", "comfortable");
const plano = (s: unknown) => (StyleSheet.flatten(s as never) ?? {}) as Record<string, unknown>;
const COLUNAS = [
  {key: "item", header: "Item", primary: true},
  {key: "a", header: "Modelo A"},
  {key: "b", header: "Modelo B"},
];
const LINHAS = [
  {item: "Bateria", a: "10 h", b: "14 h"},
  {item: "Tomada", a: "USB-C", b: "USB-C", same: true},
];
const textos = () => __instancias("Text").map((p) => p.children);
const montar = (props: Partial<React.ComponentProps<typeof Table>> = {}) =>
  render(<AureaProvider theme="dark"><Table columns={COLUNAS} rows={LINHAS} {...props} /></AureaProvider>);
const celulas = () => __instancias("View").filter((p) => p.accessibilityLabel === "Modelo B: 14 h"
  || p.accessibilityLabel === "Modelo B: USB-C");
const cor = (p: Record<string, unknown>) => plano(p.style).backgroundColor;

describe("Leva 9 N · `Table` no celular", () => {
  it("sem as opções, todas as linhas e nenhum fundo de destaque", () => {
    montar();
    expect(textos()).toEqual(expect.arrayContaining(["Bateria", "Tomada"]));
    expect(celulas().every((p) => cor(p) === undefined)).toBe(true);
  });

  it("`differencesOnly` esconde a linha marcada `same`", () => {
    montar({differencesOnly: true});
    expect(textos()).toContain("Bateria");
    expect(textos()).not.toContain("Tomada");
  });

  it("`highlightColumn` pinta a célula da coluna em cada cartão, sem mexer no texto", () => {
    montar({highlightColumn: 2});
    const pintadas = celulas();
    expect(pintadas).toHaveLength(2);
    expect(pintadas.every((p) => typeof cor(p) === "string" && cor(p) !== t.color.primary && cor(p) !== t.color.card)).toBe(true);
    expect(plano(pintadas[0].style).marginHorizontal).toBe(-(plano(pintadas[0].style).paddingHorizontal as number));
  });

  it("`highlightColumn` na coluna principal pinta o título", () => {
    montar({highlightColumn: 0});
    const titulos = __instancias("View").filter((p) => p.accessible === true && p.accessibilityLabel === undefined
      && typeof cor(p) === "string");
    expect(titulos.length).toBeGreaterThanOrEqual(2);
  });

  it("virtualizada, `differencesOnly` também vale", () => {
    montar({differencesOnly: true, virtualized: true});
    expect((__instancias("FlatList").at(-1)!.data as unknown[]).length).toBe(1);
  });
});
