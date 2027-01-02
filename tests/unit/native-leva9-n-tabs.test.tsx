// Leva 9, sessão N · `Tabs orientation` no celular — o que só a web tinha (o Victor, 01/01/2027: tudo vai ao celular antes
// da 1.0). O arranjo é o da web em pé: a fila vira coluna à esquerda, o painel fica ao lado. Sem a opção, nada muda.
// Provado contra o defeito: com o código de antes, a prop caía no `View` da raiz e a fila continuava deitada.
import {render} from "@testing-library/react";
import {describe, expect, it} from "vitest";
import * as React from "react";
import {StyleSheet, __instancias} from "./native-stubs/react-native";
import {AureaProvider, Tabs, Text, resolverTokens} from "../../packages/native/src/index.js";

const t = resolverTokens("dark", "comfortable");
const Envolve = ({children}: {children: React.ReactNode}) => <AureaProvider>{children}</AureaProvider>;
const estilo = (p: Record<string, unknown> | undefined) => (StyleSheet.flatten(p?.style) ?? {}) as Record<string, unknown>;
const ABAS = [
  {id: "r", label: "Resumo", content: <Text>corpo do resumo</Text>},
  {id: "h", label: "Histórico", content: <Text>corpo do histórico</Text>},
];
const fila = () => estilo(__instancias("View").filter((p) => p.accessibilityRole === "tablist").at(-1));
const raiz = () => estilo(__instancias("View").filter((p) => p.testID === "raiz").at(-1));
const painel = () => estilo(__instancias("View").filter((p) => p.accessibilityLabel === "Resumo").at(-1));

describe("Leva 9 N · `Tabs orientation` no celular", () => {
  it.each(["primary", "secondary"] as const)("em pé (%s): a fila é uma coluna, o painel fica ao lado", (variant) => {
    render(<Envolve><Tabs testID="raiz" tabs={ABAS} value="r" variant={variant} orientation="vertical" /></Envolve>);
    expect(raiz().flexDirection).toBe("row");
    expect(raiz().gap).toBe(t.size.space2);
    expect(fila().flexDirection).toBe("column");
    expect(painel().marginTop).toBe(0);
  });

  it("em pé, a `secondary` não tem a linha de ponta a ponta (como na web)", () => {
    render(<Envolve><Tabs tabs={ABAS} value="r" variant="secondary" orientation="vertical" /></Envolve>);
    // A linha mora no rolador, e em pé não há rolador.
    expect([...__instancias("View"), ...__instancias("ScrollView")]
      .some((p) => (p.dataSet as {aureaLine?: string} | undefined)?.aureaLine === "tabs")).toBe(false);
    expect(fila().borderBottomWidth).toBe(0);
  });

  it("sem a opção, e com `horizontal`, a fila continua deitada", () => {
    for (const orientation of [undefined, "horizontal"] as const) {
      render(<Envolve><Tabs testID="raiz" tabs={ABAS} value="r" orientation={orientation} /></Envolve>);
      expect(fila().flexDirection).toBe("row");
      expect(raiz().flexDirection).toBeUndefined();
      expect(painel().marginTop).toBe(t.size.space2);
    }
  });
});
