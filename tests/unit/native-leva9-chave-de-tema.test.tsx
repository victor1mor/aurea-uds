// A chave de tema de três posições no celular (leva 9, 01/01/2027) — a da web, com os mesmos nomes: claro, escuro e sistema.
// E o `href`, num lugar só: o botão, o menu e o cabeçalho abrem os mesmos endereços.
import {act, render} from "@testing-library/react";
import {describe, expect, it, vi} from "vitest";
import * as React from "react";
import * as RN from "./native-stubs/react-native";
import {__instancias} from "./native-stubs/react-native";
import {AureaProvider, Button, IconButton, InputGroup, SearchField, Input, ThemeToggle, criarRegistroDeIcones, ptBR, resolverTokens} from "../../packages/native/src/index.js";

const vistos: Array<[string, string | undefined]> = [];
const glifo = (nome: string) => (({color}: {color?: string}) => { vistos.push([nome, color]); return null; }) as never;
const ICONES = criarRegistroDeIcones({sun: glifo("sun"), moon: glifo("moon"), monitor: glifo("monitor"),
  "sun-fill": glifo("sun-fill"), "moon-fill": glifo("moon-fill"), "monitor-fill": glifo("monitor-fill")});
const opcoes = () => __instancias("Pressable").filter((p) => p.accessibilityRole === "radio").slice(-3);
const tokens = resolverTokens("light", "comfortable");

describe("ThemeToggle mode=\"light-dark-system\" · nativo", () => {
  it("são três opções com nome, e só a escolhida marcada", () => {
    render(<AureaProvider theme="system" strings={ptBR} icons={ICONES}><ThemeToggle mode="light-dark-system" /></AureaProvider>);
    expect(opcoes().map((p) => p.accessibilityLabel)).toEqual(["Claro", "Escuro", "Sistema"]);
    expect(opcoes().map((p) => (p.accessibilityState as {checked?: boolean}).checked)).toEqual([false, false, true]);
    expect(__instancias("View").some((v) => v.accessibilityRole === "radiogroup" && v.accessibilityLabel === "Tema")).toBe(true);
  });
  it("tocar pede a preferência, com \"system\" inteiro; tocar na escolhida não pede nada", () => {
    const pedido = vi.fn();
    render(<AureaProvider theme="light" onThemePreferenceChange={pedido} icons={ICONES}><ThemeToggle mode="light-dark-system" /></AureaProvider>);
    act(() => { (opcoes()[0].onPress as () => void)(); });
    expect(pedido).not.toHaveBeenCalled();
    act(() => { (opcoes()[2].onPress as () => void)(); });
    act(() => { (opcoes()[1].onPress as () => void)(); });
    expect(pedido.mock.calls).toEqual([["system"], ["dark"]]);
  });
  it("a escolhida tem o glifo cheio; o sol dela é o amarelo da marca, e os outros, na letra de apoio", () => {
    vistos.length = 0;
    render(<AureaProvider theme="light" icons={ICONES}><ThemeToggle mode="light-dark-system" /></AureaProvider>);
    expect(vistos.slice(-3)).toEqual([["sun-fill", tokens.color.brandYellow], ["moon", tokens.color.mutedForeground], ["monitor", tokens.color.mutedForeground]]);
  });
  it("cada opção tem o toque de 44, e a chave desativada não troca", () => {
    render(<AureaProvider theme="light" icons={ICONES}><ThemeToggle mode="light-dark-system" disabled /></AureaProvider>);
    for (const p of opcoes()) {
      expect(RN.StyleSheet.flatten(p.style as never)).toMatchObject({width: tokens.size.targetMin, height: tokens.size.targetMin});
      expect(p.disabled).toBe(true);
    }
  });
  it("sem a opção, continua um botão só", () => {
    const antes = __instancias("Pressable").filter((p) => p.accessibilityRole === "radio").length;
    render(<AureaProvider theme="light" icons={ICONES}><ThemeToggle /></AureaProvider>);
    expect(__instancias("Pressable").filter((p) => p.accessibilityRole === "radio").length).toBe(antes);
  });
});

describe("href · nativo · os mesmos endereços do menu", () => {
  const tocar = (papel: string) => act(() => { (__instancias("Pressable").filter((p) => p.accessibilityRole === papel).at(-1)!.onPress as (e: unknown) => void)({}); });
  it.each(["https://aureauds.dev", "mailto:a@example.com", "tel:+5511999999999"])("abre %s", (href) => {
    const abrir = vi.spyOn(RN.Linking, "openURL").mockResolvedValue(true as never);
    render(<AureaProvider><Button href={href}>Abrir</Button></AureaProvider>); tocar("link");
    expect(abrir).toHaveBeenCalledWith(href); abrir.mockRestore();
  });
  it.each(["javascript:alert(1)", "sms:123", "outro-app://tela"])("não abre %s, e avisa quem desenvolve", (href) => {
    const abrir = vi.spyOn(RN.Linking, "openURL").mockResolvedValue(true as never), aviso = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(<AureaProvider icons={ICONES}><Button href={href}>Abrir</Button><IconButton name="sun" label="Abrir" href={href} /></AureaProvider>); tocar("link");
    expect(abrir).not.toHaveBeenCalled(); expect(aviso).toHaveBeenCalled(); abrir.mockRestore(); aviso.mockRestore();
  });
});

describe("a largura escrita como na web · nativo", () => {
  const larguras = () => __instancias("View").map((v) => (RN.StyleSheet.flatten(v.style as never) as {width?: unknown} | undefined)?.width);
  it.each([["20rem", 20 * tokens.remInDp], ["320px", 320], ["50%", "50%"], [200, 200]] as const)("%s, no InputGroup e no SearchField", (pedida, sai) => {
    render(<AureaProvider icons={ICONES}><InputGroup width={pedida}><Input label="a" value="" onChangeText={() => {}} /></InputGroup></AureaProvider>);
    expect(larguras()).toContain(sai);
    render(<AureaProvider icons={ICONES}><SearchField width={pedida} /></AureaProvider>);
    expect(larguras().filter((l) => l === sai).length).toBeGreaterThan(1);
  });
});
