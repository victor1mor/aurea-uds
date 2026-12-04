// O TOQUE DE 44 NO SEGMENTO E NA ABA SECUNDÁRIA (lote 145, 04/12/2026 — o Victor, na bancada: "Bancada Aprovada").
// Medido no site (o celular pelo navegador): a opção do `SegmentedControl` pegava 29 de altura, e a aba `secondary` do
// `Tabs`, 36 — abaixo do toque de 44 da Aurea. A forma aprovada é a das abas em cápsula (o lote 121): a opção que se toca
// tem 44, com o recheio transparente em cima e embaixo, e a cápsula que se pinta fica dentro, na altura do controle. A aba
// secundária passa a 44, com 4 a mais em cima e embaixo.
// Provado contra o defeito: com o nativo da 0.108.0, os quatro `it` reprovam.
import {render} from "@testing-library/react";
import {describe, expect, it} from "vitest";
import * as React from "react";
import {StyleSheet, __instancias, __limpar} from "./native-stubs/react-native";
import {AureaProvider, SegmentedControl, Tabs, resolverTokens} from "../../packages/native/src/index.js";

const t = resolverTokens("light", "comfortable");
const plano = (s: unknown) => (StyleSheet.flatten(s as never) ?? {}) as Record<string, number | string>;
const montar = (no: React.ReactNode) => { __limpar(); return render(<AureaProvider theme="light">{no}</AureaProvider>); };
const ITENS = [{value: "d", label: "Dia"}, {value: "s", label: "Semana"}, {value: "m", label: "Mês"}];
// A altura que o dedo pega numa opção: o recheio de cima e de baixo dela mais a altura mínima do que vai dentro.
const alturaDoToque = (p: {style?: unknown; children?: unknown}) => {
  const e = plano(p.style);
  const dentro = __instancias("View").map((v) => plano(v.style)).find((v) => v.minHeight === t.size.controlHMd && v.paddingHorizontal === 14);
  return 2 * ((e.paddingVertical as number) ?? 0) + Math.max((e.minHeight as number) ?? 0, (dentro?.minHeight as number) ?? 0);
};

describe("SegmentedControl do nativo: a opção pega 44", () => {
  it("cada opção deitada mede 44 de toque (o recheio transparente + a cápsula de 36)", () => {
    montar(<SegmentedControl label="Período" items={ITENS} value="s" />);
    const opcoes = __instancias("Pressable").filter((p) => p.accessibilityRole === "radio");
    expect(opcoes).toHaveLength(3);
    for (const o of opcoes) expect(alturaDoToque(o)).toBeGreaterThanOrEqual(t.size.targetMin as number);
  });
  it("a cápsula que se pinta fica dentro, na altura do controle, e o fundo cinza não tem recheio em cima e embaixo", () => {
    montar(<SegmentedControl label="Período" items={ITENS} value="s" />);
    const capsulas = __instancias("View").map((v) => plano(v.style)).filter((v) => v.paddingHorizontal === 14);
    expect(capsulas.map((c) => c.minHeight)).toEqual([t.size.controlHMd, t.size.controlHMd, t.size.controlHMd]);
    const trilho = plano(__instancias("View").find((v) => v.accessibilityRole === "radiogroup")!.style);
    expect([trilho.paddingVertical, trilho.borderWidth]).toEqual([0, 0]);
  });
  it("o tamanho pequeno também chega a 44 (a folga cresce: 32 + 6 + 6)", () => {
    montar(<SegmentedControl label="Período" items={ITENS} value="s" size="sm" />);
    const o = __instancias("Pressable").find((p) => p.accessibilityRole === "radio")!;
    expect(2 * (plano(o.style).paddingVertical as number) + (t.size.controlHSm as number)).toBe(t.size.targetMin);
  });
});

describe("Tabs secondary do nativo: a aba pega 44", () => {
  it("a aba secundária tem 44 de altura mínima", () => {
    montar(<Tabs tabs={[{id: "a", label: "Resumo"}, {id: "b", label: "Detalhes"}]} value="a" variant="secondary" />);
    const abas = __instancias("Pressable").filter((p) => p.accessibilityRole === "tab");
    for (const a of abas) expect(plano(a.style).minHeight).toBe(t.size.targetMin);
  });
});
