// Leva 9, sessão N · o `AureaProvider` do celular ganha o tema `"system"` (com `preference` e
// `onThemePreferenceChange`) e o `toastPlacement`, com os nomes e os valores da web (o Victor, 01/01/2027).
// Sem as opções, o tema e a pilha de avisos ficam como sempre.
// Provado contra o defeito: com o código de antes, `"system"` não existia e os avisos ficavam sempre embaixo.
import {act, render} from "@testing-library/react";
import * as React from "react";
import {afterEach, describe, expect, it} from "vitest";
import {StyleSheet, __esquemaDoAparelho, __instancias} from "./native-stubs/react-native";
import {
  AureaProvider, ToastHost, useAureaTheme, useToast,
  type AureaThemeControl, type AureaToastManager, type ToastPlacement,
} from "../../packages/native/src/index.js";

const plano = (s: unknown) => (StyleSheet.flatten(s as never) ?? {}) as Record<string, unknown>;
let controle: AureaThemeControl;
let avisos: AureaToastManager;
const Espia = () => { controle = useAureaTheme(); return null; };
const Avisa = () => { avisos = useToast(); return null; };

afterEach(() => { __esquemaDoAparelho("dark"); });

describe("Leva 9 N · o tema `\"system\"`", () => {
  it("segue o aparelho, e a `preference` continua `system`", () => {
    __esquemaDoAparelho("dark");
    const {rerender} = render(<AureaProvider defaultTheme="system"><Espia /></AureaProvider>);
    expect([controle.theme, controle.preference]).toEqual(["dark", "system"]);
    __esquemaDoAparelho("light");
    rerender(<AureaProvider defaultTheme="system"><Espia /></AureaProvider>);
    expect([controle.theme, controle.preference]).toEqual(["light", "system"]);
  });

  it("`setTheme(\"system\")` avisa a preferência inteira e o tema já resolvido", () => {
    __esquemaDoAparelho("dark");
    const temas: string[] = [], escolhas: string[] = [];
    render(<AureaProvider defaultTheme="light" onThemeChange={(t) => temas.push(t)}
      onThemePreferenceChange={(p) => escolhas.push(p)}><Espia /></AureaProvider>);
    act(() => controle.setTheme("system"));
    expect([controle.theme, controle.preference]).toEqual(["dark", "system"]);
    act(() => controle.toggleTheme());
    expect([controle.theme, controle.preference]).toEqual(["light", "light"]);
    expect(temas).toEqual(["dark", "light"]);
    expect(escolhas).toEqual(["system", "light"]);
  });

  it("um provedor de dentro com `system` segue o aparelho, e não o de fora", () => {
    __esquemaDoAparelho("dark");
    render(<AureaProvider theme="light"><AureaProvider theme="system"><Espia /></AureaProvider></AureaProvider>);
    expect(controle.theme).toBe("dark");
  });

  it("sem as opções, a `preference` é o próprio tema", () => {
    __esquemaDoAparelho("dark");
    render(<AureaProvider><Espia /></AureaProvider>);
    expect([controle.theme, controle.preference]).toEqual(["dark", "dark"]);
  });
});

describe("Leva 9 N · `toastPlacement`", () => {
  const montar = (lugar?: ToastPlacement, dentro?: ToastPlacement) => {
    render(
      <AureaProvider toastPlacement={lugar}>
        <AureaProvider toastPlacement={dentro}>
          <ToastHost testID="h"><Avisa /></ToastHost>
        </AureaProvider>
      </AureaProvider>);
    act(() => { avisos.add({title: "Salvo", duration: 0}); });
    const pilha = [...__instancias("View"), ...__instancias("Animated.View")].filter((p) => p.testID === "h-pilha").at(-1)!;
    const aviso = __instancias("Animated.View").filter((p) => String(p.testID ?? "").startsWith("toast-")).at(-1)!;
    return {pilha: plano(pilha.style), aviso: plano(aviso.style)};
  };

  it("sem a opção, a pilha embaixo e o aviso no fim, como antes", () => {
    const {pilha, aviso} = montar();
    expect([pilha.bottom, pilha.top]).toEqual([0, undefined]);
    expect([aviso.bottom, aviso.right, aviso.alignSelf]).toEqual([0, 0, "flex-end"]);
  });

  it("`top`: a pilha em cima, o aviso no meio", () => {
    const {pilha, aviso} = montar("top");
    expect([pilha.top, pilha.bottom]).toEqual([0, undefined]);
    expect(pilha.paddingTop).toBeGreaterThanOrEqual(22);
    expect([aviso.top, aviso.right, aviso.alignSelf]).toEqual([0, undefined, "center"]);
  });

  it("`bottom`, `bottom-start` e `top-end`", () => {
    expect(montar("bottom").aviso.alignSelf).toBe("center");
    const inicio = montar("bottom-start").aviso;
    expect([inicio.alignSelf, inicio.right, inicio.bottom]).toEqual(["flex-start", undefined, 0]);
    const fim = montar("top-end").aviso;
    expect([fim.alignSelf, fim.right, fim.top]).toEqual(["flex-end", 0, 0]);
  });

  it("o provedor de dentro que não diz nada repete o de fora; o que diz, vale o dele", () => {
    expect(montar("top").pilha.top).toBe(0);
    expect(montar("top", "bottom").pilha.bottom).toBe(0);
  });
});
