// O item 63 da verificação de 27/12/2026, feito em 30/12/2026: treze detalhes que a web já tinha e o celular não.
// Aqui, o que se lê nas props; o que é medida na tela (o destaque do rádio, os valores em coluna, a linha do tempo) está
// em `tests/visual/nativo-telefone.spec.ts`, no navegador.
import {render} from "@testing-library/react";
import {beforeEach, describe, expect, it} from "vitest";
import * as React from "react";
import {StyleSheet, __definirPlataforma, __instancias, __limpar} from "./native-stubs/react-native";
import {
  AureaProvider, Badge, Card, Dialog, EmptyState, Field, Input, InputGroup, InputGroupAddon, SearchField, Select,
  Stepper, TagGroup, Text, resolverTokens,
} from "../../packages/native/src/index.js";
import {DatePicker} from "../../packages/native/src/sistema.js";
import {comOpacidade} from "../../packages/native/src/estilos.js";

const t = resolverTokens("light", "comfortable");
const plano = (p: Record<string, unknown>) => (StyleSheet.flatten(p.style as never) ?? {}) as Record<string, unknown>;
const desenhar = (peca: React.ReactElement) => render(<AureaProvider theme="light">{peca}</AureaProvider>);
const texto = (conteudo: string) => __instancias("Text").filter((p) => String(p.children) === conteudo).at(-1)!;

beforeEach(() => {
  __limpar();
  __definirPlataforma("ios");
});

describe("`Stepper` com as cores da web", () => {
  it("a feita na marca, a atual na cor do cartão com o halo, o nome que falta apagado e o número na cor do texto", () => {
    desenhar(<Stepper items={[{label: "A", state: "done"}, {label: "B", state: "active"}, {label: "C"}]} />);
    const bolinhas = __instancias("Animated.View").map(plano).filter((e) => e.width === 32 && e.height === 32);
    const [feita, atual] = bolinhas.slice(-3);
    expect(feita.backgroundColor).toBe(t.color.primary);
    expect(atual.backgroundColor).toBe(t.color.surface1);
    expect((atual.boxShadow as {spreadDistance: number; color: string}[])[0]).toMatchObject(
      {spreadDistance: t.size.space1, color: comOpacidade(t.color.primary, 0.14)});
    expect(plano(texto("A")).color).toBe(t.color.foreground);
    expect(plano(texto("C")).color).toBe(t.color.subtleForeground);
    expect(plano(texto("2")).color).toBe(t.color.foreground);
    expect(plano(texto("3")).color).toBe(t.color.foreground);
  });
});

describe("o campo obrigatório", () => {
  it("o asterisco fica junto do nome, e não na outra ponta da linha", () => {
    desenhar(<Field label="E-mail" required><Input /></Field>);
    const fileiras = __instancias("View").filter((p) => {
      const filhos = React.Children.toArray(p.children as React.ReactNode) as React.ReactElement<{children?: unknown}>[];
      return filhos.some((f) => f?.props?.children === "E-mail") && filhos.some((f) => f?.props?.children === "*");
    });
    expect(fileiras.length).toBeGreaterThan(0);
    expect(plano(fileiras.at(-1)!).flexDirection).toBe("row");
    expect(plano(fileiras.at(-1)!).justifyContent).toBeUndefined();
  });
});

describe("os recuos e os vãos", () => {
  it("a opção do `Select` começa a 16 da borda (a borda transparente conta)", () => {
    desenhar(<Select value="a" items={[{value: "a", label: "Alfa"}]} onChange={() => {}} />);
    const gatilho = __instancias("Pressable").find((p) => p.accessibilityValue !== undefined)!;
    __limpar();
    render(<></>);
    React.act(() => (gatilho.onPress as () => void)());
    const opcao = __instancias("Pressable").find((p) => p.accessibilityRole === "menuitem")!;
    expect(plano(opcao).paddingHorizontal).toBe(t.size.space4 - t.size.borderWidth);
  });

  it("do ícone ao que se escreve: 12 no grupo, 8 na busca", () => {
    desenhar(<><InputGroup><InputGroupAddon><Text>https://</Text></InputGroupAddon><Input /></InputGroup><SearchField /></>);
    const caixas = __instancias("View").map(plano).filter((e) => e.gap != null && e.paddingHorizontal != null);
    expect(caixas.map((e) => e.gap)).toContain(t.size.space3);
    expect(caixas.map((e) => e.gap)).toContain(t.size.space2);
  });
});

describe("os títulos das janelas e do estado vazio", () => {
  it("saem na fonte dos títulos (Sora)", () => {
    desenhar(<><Dialog open onClose={() => {}} title="Janela"><Text>x</Text></Dialog><EmptyState title="Nada aqui" /></>);
    const fonteDe = (s: string) => plano(texto(s)).fontFamily;
    expect(fonteDe("Janela")).toBe(t.font.heading[500]);
    expect(fonteDe("Nada aqui")).toBe(t.font.heading[600]);
  });
});

describe("o corpo que rola da janela não recorta a sombra do campo", () => {
  it("o `ScrollView` avança o anel do foco para fora e o conteúdo recua o mesmo", () => {
    desenhar(<Dialog open onClose={() => {}} title="J" scroll><Text>x</Text></Dialog>);
    const rolagem = __instancias("ScrollView").at(-1)!;
    const anel = t.size.focusWidth + t.size.focusOffset;
    expect((StyleSheet.flatten(rolagem.style as never) as {margin?: number}).margin).toBe(-anel);
    expect((StyleSheet.flatten(rolagem.contentContainerStyle as never) as {padding?: number}).padding).toBe(anel);
  });
});

describe("as cores", () => {
  it("o cartão rebaixado é o `secondary`, como na web", () => {
    render(<AureaProvider theme="dark"><Card variant="inset"><Text>x</Text></Card></AureaProvider>);
    const escuro = resolverTokens("dark", "comfortable");
    expect(__instancias("View").map(plano).some((e) => e.backgroundColor === escuro.color.secondary)).toBe(true);
  });

  it("o ponto de aviso é redondo (8), na cor do contador, sem a altura mínima do selo", () => {
    render(<AureaProvider theme="dark"><Badge tone="danger" emphasis="solid" size="xs" dot /></AureaProvider>);
    const escuro = resolverTokens("dark", "comfortable");
    const ponto = [...__instancias("View"), ...__instancias("Animated.View")].map(plano)
      .filter((e) => e.width === t.size.space2).at(-1)!;
    expect(ponto).toMatchObject({width: 8, height: 8, minHeight: 0, backgroundColor: escuro.color.destructive});
  });

  it("o nome do grupo de etiquetas fica vermelho com erro", () => {
    desenhar(<TagGroup label="Assuntos" errorMessage="Escolha um" items={[{id: "a", label: "A"}]} />);
    expect(plano(texto("Assuntos")).color).toBe(t.color.danger400 ?? t.color.destructive);
  });
});

describe("o campo de hora", () => {
  const icones = () => __instancias("Text").map((p) => String(p.children));
  it("sem `icon`, não desenha o calendário", () => {
    const Calendario = () => <Text>desenho-do-calendario</Text>;
    render(<AureaProvider icons={{calendar: Calendario}}><DatePicker mode="time" onChange={() => {}} /></AureaProvider>);
    expect(icones()).not.toContain("desenho-do-calendario");
  });
  it("na data, o calendário continua", () => {
    const Calendario = () => <Text>desenho-do-calendario</Text>;
    render(<AureaProvider icons={{calendar: Calendario}}><DatePicker onChange={() => {}} /></AureaProvider>);
    expect(icones()).toContain("desenho-do-calendario");
  });
});
