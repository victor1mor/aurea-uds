// O LOTE 119 (27/11/2026), a parte do nativo — os itens da AUD-1 aprovados pelo Victor que valem para os dois alvos:
//   · `BottomNav`: o item com `disabled` apagado (`opacityDisabled`) — o `disabled` já tirava o toque, e a aparência era a
//     de todos;
//   · `Stack`: `justify` (os mesmos nomes da web e do `Cluster`);
//   · `PasswordField`: `visible` + `onVisibleChange`, o mesmo nome da web;
//   · `Stepper`: a etapa com `disabled` — apagada, o toque não age.
// Provado contra o defeito: com o código de antes, cada bloco reprova.
import {render} from "@testing-library/react";
import {describe, expect, it, vi} from "vitest";
import * as React from "react";
import {StyleSheet, __instancias} from "./native-stubs/react-native";
import {AureaProvider, BottomNav, PasswordField, Stack, Stepper, resolverTokens} from "../../packages/native/src/index.js";

const t = resolverTokens("dark", "comfortable");
const plano = (p: Record<string, unknown>) => (StyleSheet.flatten(p.style as never) ?? {}) as Record<string, unknown>;

describe("BottomNav · o item indisponível", () => {
  it("apagado, e o `disabled` continua no toque; os outros não mudam", () => {
    render(<AureaProvider><BottomNav label="Menu" current="a" items={[
      {id: "a", label: "Início", icon: "house"}, {id: "b", label: "Relatórios", icon: "car", disabled: true},
    ]} /></AureaProvider>);
    const abas = __instancias("Pressable");
    expect(abas).toHaveLength(2);
    expect(plano(abas[0]).opacity).toBeUndefined();
    expect(plano(abas[1]).opacity).toBe(t.size.opacityDisabled);
    expect(abas[1].disabled).toBe(true);
  });
});

describe("Stack · `justify`", () => {
  it("os quatro valores viram o `justifyContent`; sem a prop, nada", () => {
    const esperado = {start: "flex-start", center: "center", end: "flex-end", between: "space-between"} as const;
    for (const [j, css] of Object.entries(esperado)) {
      render(<AureaProvider><Stack justify={j as keyof typeof esperado} testID={`s-${j}`} /></AureaProvider>);
      const s = __instancias("View").find((p) => p.testID === `s-${j}`)!;
      expect(plano(s).justifyContent).toBe(css);
    }
    render(<AureaProvider><Stack testID="s-nada" /></AureaProvider>);
    expect(plano(__instancias("View").find((p) => p.testID === "s-nada")!).justifyContent).toBeUndefined();
  });
});

describe("PasswordField · controlado de fora", () => {
  const ultimoCampo = () => { const c = __instancias("TextInput"); return c[c.length - 1]; };
  const olho = () => __instancias("Pressable").filter((p) => typeof p.onPress === "function").pop()!;
  it("com `visible`, ele manda; o olho só avisa", () => {
    const muda = vi.fn();
    const {rerender} = render(<AureaProvider><PasswordField accessibilityLabel="Senha" visible={false} onVisibleChange={muda} /></AureaProvider>);
    expect(ultimoCampo().secureTextEntry).toBe(true);
    React.act(() => { (olho().onPress as () => void)(); });
    expect(muda).toHaveBeenCalledWith(true);
    expect(ultimoCampo().secureTextEntry).toBe(true);
    rerender(<AureaProvider><PasswordField accessibilityLabel="Senha" visible onVisibleChange={muda} /></AureaProvider>);
    expect(ultimoCampo().secureTextEntry).toBe(false);
  });
  it("sem `visible`, o `defaultVisible` semeia e o olho alterna, avisando", () => {
    const muda = vi.fn();
    render(<AureaProvider><PasswordField accessibilityLabel="Senha" defaultVisible onVisibleChange={muda} /></AureaProvider>);
    expect(ultimoCampo().secureTextEntry).toBe(false);
    React.act(() => { (olho().onPress as () => void)(); });
    expect(ultimoCampo().secureTextEntry).toBe(true);
    expect(muda).toHaveBeenCalledWith(false);
  });
});

describe("Stepper · a etapa indisponível", () => {
  it("com toque: apagada, `disabled`, sem o toque e ouvida como indisponível; sem toque, só apagada", () => {
    const toque = vi.fn();
    render(<AureaProvider><Stepper items={[
      {label: "Configurar", state: "done", onPress: () => {}},
      {label: "Revisar", onPress: toque, disabled: true},
      {label: "Publicar", disabled: true},
    ]} /></AureaProvider>);
    const botoes = __instancias("Pressable");
    expect(botoes).toHaveLength(2);
    expect(botoes[0].disabled).toBeFalsy();
    expect(botoes[1].disabled).toBe(true);
    expect(botoes[1].onPress).toBeUndefined();
    expect((botoes[1].accessibilityState as {disabled?: boolean}).disabled).toBe(true);
    const itens = __instancias("View").filter((p) => p.role === "listitem");
    expect(itens).toHaveLength(3);
    // Item 63: a bolinha fica opaca (a linha não passa por dentro); quem se apaga é o nome e o que está dentro dela.
    for (const item of itens) expect(plano(item).opacity).toBeUndefined();
    const nomes = __instancias("Text").filter((p) => ["Configurar", "Revisar", "Publicar"].includes(p.children as string));
    expect(nomes.slice(-3).map((p) => plano(p).opacity)).toEqual([undefined, t.size.opacityDisabled, t.size.opacityDisabled]);
  });
});

describe("Stepper · a linha deitada entre as etapas", () => {
  // A linha é um `Animated.View` desde o lote 136 (ela enche quando a etapa acende); parada, é a mesma caixa.
  it("de cada passo ao próximo (até o penúltimo), 2 de espessura no meio da bolinha; amarela quando o próximo foi feito ou é o atual", () => {
    // O Victor, 28/11/2026, na bancada: "sem as linhas". Só a etapa em pé tinha a linha; a deitada da web sempre teve.
    render(<AureaProvider><Stepper items={[
      {label: "A", state: "done"}, {label: "B", state: "done"}, {label: "C", state: "active"}, {label: "D"},
    ]} /></AureaProvider>);
    const linhas = [...__instancias("View"), ...__instancias("Animated.View")].map(plano).filter((e) => e.position === "absolute" && e.start === "50%" && e.width === "100%");
    expect(linhas).toHaveLength(3);
    for (const l of linhas) {
      expect(l.height).toBe(t.size.borderWidth * 2);
      expect(l.top).toBe(32 / 2 - t.size.borderWidth);
      expect(l.width).toBe("100%");
    }
    expect(linhas.map((l) => l.backgroundColor)).toEqual([t.color.primary, t.color.primary, t.color.border]);
  });
  it("a linha que chega a uma etapa desativada se apaga com ela, como na web", () => {
    render(<AureaProvider><Stepper items={[{label: "A", state: "done"}, {label: "B"}, {label: "C", disabled: true}]} /></AureaProvider>);
    const linhas = [...__instancias("View"), ...__instancias("Animated.View")].map(plano).filter((e) => e.position === "absolute" && e.start === "50%" && e.width === "100%");
    expect(linhas.map((l) => l.opacity)).toEqual([undefined, t.size.opacityDisabled]);
  });
  it("em pé, nada muda: a linha deitada não entra", () => {
    render(<AureaProvider><Stepper orientation="vertical" items={[{label: "A"}, {label: "B"}]} /></AureaProvider>);
    expect([...__instancias("View"), ...__instancias("Animated.View")].map(plano).filter((e) => e.start === "50%" && e.width === "100%")).toHaveLength(0);
  });
});
