// A leva 9 (01/01/2027), sessão L: o `Field` do celular ganha o `description`, o `orientation` e o `labelWidth` da web.
// Provado contra o defeito: com o `inputs.tsx` de antes (a 0.121.1), a descrição não aparece e o campo não deita.
import {render} from "@testing-library/react";
import {describe, expect, it} from "vitest";
import * as React from "react";
import {__instancias, StyleSheet} from "./native-stubs/react-native";
import {AureaProvider, Field, Input, Switch, criarRegistroDeIcones, resolverTokens} from "../../packages/native/src/index.js";

const t = resolverTokens("dark", "comfortable");
const ICONES = criarRegistroDeIcones({});
const Envolve = ({children}: {children: React.ReactNode}) => <AureaProvider theme="dark" icons={ICONES}>{children}</AureaProvider>;
const estilo = (p: Record<string, unknown>) => (StyleSheet.flatten(p.style as never) ?? {}) as Record<string, unknown>;
const vistas = () => __instancias("View").map(estilo);

describe("Field description", () => {
  it("aparece embaixo do controle, depois do hint e antes do erro, e o leitor de tela a lê", () => {
    const {container} = render(<Envolve><Field label="Usuário" hint="nota" description="Uma frase." error="Erro.">
      <Input /></Field></Envolve>);
    const txt = container.textContent!;
    expect(txt.indexOf("nota")).toBeLessThan(txt.indexOf("Uma frase."));
    expect(txt.indexOf("Uma frase.")).toBeLessThan(txt.indexOf("Erro."));
    expect(__instancias("TextInput").at(-1)!.accessibilityHint).toBe("Erro.. nota. Uma frase.");
  });
});

describe("Field orientation e labelWidth", () => {
  it("deitado: a coluna do rótulo tem 192 (os 12rem da web), ao lado do controle, com o hint embaixo do rótulo", () => {
    const {container} = render(<Envolve><Field label="Nome" hint="curta" orientation="horizontal"><Input /></Field></Envolve>);
    expect(vistas().some((e) => e.width === t.size.space24 * 2)).toBe(true);
    expect(vistas().some((e) => e.flexDirection === "row" && e.alignItems === "center" && e.gap === t.size.space4)).toBe(true);
    expect(container.textContent).toContain("curta");
    expect(__instancias("TextInput").at(-1)!.accessibilityLabel).toBe("Nome");
  });
  it("labelWidth em pontos, em porcentagem e auto", () => {
    for (const [pedido, esperado] of [[120, 120], ["40%", "40%"], ["auto", undefined]] as const) {
      __instancias("View").length = 0;
      render(<Envolve><Field label="Nome" orientation="horizontal" labelWidth={pedido}><Input /></Field></Envolve>);
      const coluna = vistas().filter((e) => e.flexShrink === 1 && e.minWidth === 0).at(-1)!;
      expect(coluna.width).toBe(esperado);
    }
  });
  it("a descrição e o erro começam na coluna do controle (o recuo é a largura do rótulo mais 16)", () => {
    render(<Envolve><Field label="Nome" orientation="horizontal" labelWidth={120} description="frase" error="erro"><Input /></Field></Envolve>);
    expect(vistas().filter((e) => e.paddingStart === 120 + t.size.space4).length).toBeGreaterThanOrEqual(2);
  });
  it("sem descrição nem erro, nada sobra embaixo da fileira", () => {
    render(<Envolve><Field label="Nome" orientation="horizontal" labelWidth={120}><Input /></Field></Envolve>);
    expect(vistas().filter((e) => e.paddingStart === 120 + t.size.space4)).toHaveLength(0);
  });
  it("com a chave dentro, o rótulo não fica vermelho no erro, deitado ou em pé", () => {
    for (const o of ["vertical", "horizontal"] as const) {
      const antes = __instancias("Text").length;
      render(<Envolve><Field label="Avisos" orientation={o} error="x"><Switch label="On" /></Field></Envolve>);
      const rotulo = __instancias("Text").slice(antes).find((p) => p.children === "Avisos")!;
      expect(estilo(rotulo).color).not.toBe(t.color.danger400);
    }
  });
});
