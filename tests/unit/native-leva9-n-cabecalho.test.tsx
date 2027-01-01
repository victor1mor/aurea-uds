// Leva 9, sessão N · o cabeçalho de site no celular (o Victor, 01/01/2027: o que só a web tem vai ao celular antes da 1.0):
// `items`, `current`, `actions`, `menuActions`, o menu que desce abaixo de 768, `tabs`, `currentTab`, `tabsEnd`,
// `divider`, `size` e `maxWidth`. O desenho é o da web em tela de celular. Sem as opções, a barra é a de sempre.
// Provado contra o defeito: com o código de antes, nada disso aparecia.
import {act, render} from "@testing-library/react";
import * as React from "react";
import {beforeEach, describe, expect, it} from "vitest";
import {StyleSheet, __definirLargura, __instancias} from "./native-stubs/react-native";
import {AureaProvider, Header, Text, Topbar, resolverTokens} from "../../packages/native/src/index.js";

type Props = Record<string, unknown>;
const t = resolverTokens("dark", "comfortable");
const plano = (s: unknown) => (StyleSheet.flatten(s as never) ?? {}) as Record<string, unknown>;
const P = ({children}: {children: React.ReactNode}) => <AureaProvider theme="dark">{children}</AureaProvider>;

const textos = () => __instancias("Text").map((p) => p.children);
const barra = () => plano(__instancias("View").filter((p) => p.testID === "b").at(-1)!.style);
const botaoDoMenu = () => __instancias("Pressable").filter((p) => p.accessibilityLabel === "Menu").at(-1);
const link = (rotulo: string) => __instancias("Pressable").filter((p) => (p.children as {props?: {children?: unknown}})?.props?.children === rotulo).at(-1);
const tocar = async (p: Props | undefined) => { await act(async () => { (p!.onPress as () => void)(); }); };

const ITENS = [{id: "inicio", label: "Start"}, {id: "docs", label: "Docs"}];

beforeEach(() => { __definirLargura(360); });

describe("Leva 9 N · `Header` de site no celular", () => {
  it("sem as opções, é a barra de sempre: sem botão, sem linha", () => {
    render(<P><Header testID="b" brand={<Text>Aurea</Text>}><Text>busca</Text></Header></P>);
    expect([barra().flexDirection, barra().paddingHorizontal != null, barra().minHeight]).toEqual(["row", true, t.size.topbarHeight]);
    expect(botaoDoMenu()).toBeUndefined();
    expect(__instancias("View").some((p) => plano(p.style).backgroundColor === t.color.border)).toBe(false);
  });

  it("no telefone, os links ficam no menu que desce; um toque chama o `onPress` e fecha", async () => {
    let foi = "";
    render(<P><Header items={[ITENS[0], {...ITENS[1], onPress: () => { foi = "docs"; }}]} current="docs"
      menuActions={<Text>GitHub</Text>} /></P>);
    expect(textos()).not.toContain("Docs");
    expect(botaoDoMenu()!.accessibilityState).toMatchObject({expanded: false});
    await tocar(botaoDoMenu());
    expect(textos()).toContain("Docs");
    expect(textos()).toContain("GitHub");
    expect(botaoDoMenu()!.accessibilityState).toMatchObject({expanded: true});
    expect(link("Docs")!.accessibilityState).toMatchObject({selected: true});
    await tocar(link("Docs"));
    expect(foi).toBe("docs");
    expect(botaoDoMenu()!.accessibilityState).toMatchObject({expanded: false});
  });

  it("a partir de 768, os links ficam na barra, sem botão", () => {
    __definirLargura(900);
    render(<P><Header items={ITENS} /></P>);
    expect(textos()).toContain("Docs");
    expect(botaoDoMenu()).toBeUndefined();
  });

  it("`actions` fica na barra, também no telefone", () => {
    render(<P><Header brand={<Text>Aurea</Text>} actions={<Text>Entrar</Text>} /></P>);
    expect(textos()).toContain("Entrar");
  });

  it("`tabs`: a segunda linha, com a área atual marcada; `tabsEnd` só na tela larga", async () => {
    let foi = "";
    const AREAS = [{id: "web", label: "Web"}, {id: "nativo", label: "Native", onPress: () => { foi = "nativo"; }}];
    render(<P><Header tabs={AREAS} currentTab="web" tabsEnd={<Text>ponta</Text>} /></P>);
    expect(textos()).toEqual(expect.arrayContaining(["Web", "Native"]));
    expect(textos()).not.toContain("ponta");
    const areaWeb = __instancias("Pressable").filter((p) => p.accessibilityState && (p.accessibilityState as {selected?: boolean}).selected === true);
    expect(areaWeb.length).toBeGreaterThan(0);
    const nativo = __instancias("Pressable").filter((p) => JSON.stringify(p.accessibilityState) === JSON.stringify({selected: false})).at(-1)!;
    await tocar(nativo);
    expect(foi).toBe("nativo");
    __definirLargura(900);
    render(<P><Header tabs={AREAS} currentTab="web" tabsEnd={<Text>ponta</Text>} /></P>);
    expect(textos()).toContain("ponta");
  });

  // Visto na foto da auditoria (01/01/2027): a linha do `divider` cobria metade do traço de 2 da área aberta.
  it("com `tabs` e `divider`, o traço da área aberta é desenhado por cima da linha", () => {
    const AREAS = [{id: "web", label: "Web"}, {id: "nativo", label: "Native"}];
    render(<P><Header variant="flush" divider tabs={AREAS} currentTab="web" /></P>);
    const faixas = __instancias("View").map((v) => plano(v.style)).filter((x) => x.position === "absolute" && x.bottom === 0);
    const linha = faixas.findLastIndex((x) => x.height === t.size.borderWidth && x.backgroundColor === t.color.border);
    const traco = faixas.findLastIndex((x) => x.height === t.size.focusWidth && x.backgroundColor === t.color.primary);
    expect(linha).toBeGreaterThanOrEqual(0);
    expect(traco).toBeGreaterThan(linha);
  });
  it("`divider` só na `flush`: uma linha de 1 embaixo", () => {
    render(<P><Header variant="flush" divider /></P>);
    const linha = __instancias("View").map((p) => plano(p.style)).filter((e) => e.backgroundColor === t.color.border);
    expect(linha.at(-1)).toMatchObject({height: t.size.borderWidth, bottom: 0});
  });

  it("`size=\"sm\"` tem 56; `maxWidth` põe o teto no meio", () => {
    render(<P><Header testID="b" size="sm" /></P>);
    expect(barra().minHeight).toBe(56);
    __definirLargura(1400);
    render(<P><Header testID="b" variant="flush" maxWidth="lg" /></P>);
    expect(__instancias("View").map((p) => plano(p.style)).some((e) => e.maxWidth === 1024 && e.alignSelf === "center")).toBe(true);
  });

  it("o `Topbar`, o nome antigo, passa as opções", () => {
    __definirLargura(900);
    render(<P><Topbar items={ITENS} /></P>);
    expect(textos()).toContain("Docs");
  });
});
