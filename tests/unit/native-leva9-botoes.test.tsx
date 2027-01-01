// Leva 9, sessão K (01/01/2027): o que só a web tinha no botão chega ao celular, com os nomes e os valores da web.
// O dublê não calcula layout; prova-se o pedido ao motor (cor, forma, o que o toque faz).
import {act, render} from "@testing-library/react";
import {beforeEach, describe, expect, it} from "vitest";
import * as React from "react";
import {View} from "react-native";
import {StyleSheet, __chamadasDeSistema, __instancias, __limpar} from "./native-stubs/react-native";
import {AureaProvider, Button, IconButton, LinkButton, comOpacidade, resolverTokens} from "../../packages/native/src/index.js";

const t = resolverTokens("light", "comfortable");
const Envolve = ({children}: {children: React.ReactNode}) => <AureaProvider theme="light">{children}</AureaProvider>;
const desenhar = (no: React.ReactNode) => render(<Envolve>{no}</Envolve>);
const estilo = (s: unknown) => StyleSheet.flatten(s as never) as Record<string, any>;
const caixas = () => __instancias("View").filter((v) => estilo(v.style)?.borderWidth !== undefined);
const caixa = () => estilo(caixas().at(-1)!.style);
const alvo = () => __instancias("Pressable").at(-1)!;
const letra = () => estilo(__instancias("Text").at(-1)!.style);
const Glifo = () => <View testID="glifo" />;
const temGlifo = () => __instancias("View").some((v) => v.testID === "glifo");

beforeEach(() => { __limpar(); __chamadasDeSistema.length = 0; });

describe("Button · variant (o atalho da web)", () => {
  it("secondary: o fundo neutro com a letra de destaque", () => {
    desenhar(<Button variant="secondary">Salvar</Button>);
    expect(caixa().backgroundColor).toBe(t.color.secondary);
    expect(letra().color).toBe(t.color.primaryEmphasis);
  });
  it("ghost e danger-soft saem como os dois eixos", () => {
    desenhar(<Button variant="ghost">Cancelar</Button>);
    expect(caixa().backgroundColor).toBe("transparent");
    desenhar(<Button variant="danger-soft">Apagar</Button>);
    expect(caixa().backgroundColor).toBe(t.color.dangerBg);
    expect(letra().color).toBe(t.color.danger400);
  });
  it("com appearance ou tone, o eixo pedido vence o atalho", () => {
    desenhar(<Button variant="secondary" tone="brand">Salvar</Button>);
    expect(caixa().backgroundColor).toBe(t.color.primary);
  });
});

describe("Button · appearance link, nav e soft", () => {
  it("link: sem altura nem recuo, sublinhado, na cor do tom", () => {
    desenhar(<Button appearance="link" tone="brand">Ver tudo</Button>);
    expect(caixa().height).toBeUndefined();
    expect(caixa().paddingHorizontal).toBe(0);
    expect(caixa().backgroundColor).toBe("transparent");
    expect(letra().color).toBe(t.color.primaryEmphasis);
    expect(letra().textDecorationLine).toBe("underline");
    expect(estilo(alvo().style).minHeight).toBe(t.size.targetMin);
  });
  it("soft: o fundo claro do tom", () => {
    desenhar(<Button appearance="soft">Filtrar</Button>);
    expect(caixa().backgroundColor).toBe(t.color.muted);
    desenhar(<Button appearance="soft" tone="success">Pago</Button>);
    expect(caixa().backgroundColor).toBe(t.color.successBg);
    expect(letra().color).toBe(t.color.success400);
    desenhar(<Button appearance="soft" tone="brand">Novo</Button>);
    expect(caixa().backgroundColor).toBe(comOpacidade(t.color.primary, 0.14));
  });
  it("nav: a letra apagada, sem fundo", () => {
    desenhar(<Button appearance="nav">Preços</Button>);
    expect(caixa().backgroundColor).toBe("transparent");
    expect(letra().color).toBe(t.color.mutedForeground);
  });
});

describe("Button · href", () => {
  it("o toque roda o onPress e depois abre o endereço; o leitor ouve link", () => {
    const ordem: string[] = [];
    desenhar(<Button href="https://example.com/docs" onPress={() => ordem.push("onPress:" + __chamadasDeSistema.length)}>Docs</Button>);
    expect(alvo().accessibilityRole).toBe("link");
    act(() => { (alvo().onPress as (e?: unknown) => void)({}); });
    expect(ordem).toEqual(["onPress:0"]);
    expect(__chamadasDeSistema).toEqual(["openURL:https://example.com/docs"]);
  });
  it("o LinkButton usa o mesmo caminho", () => {
    desenhar(<LinkButton href="https://example.com/help">Ajuda</LinkButton>);
    act(() => { (alvo().onPress as (e?: unknown) => void)({}); });
    expect(__chamadasDeSistema).toEqual(["openURL:https://example.com/help"]);
  });
  it("desligado, o link não abre", () => {
    desenhar(<Button href="https://example.com/x" disabled>Docs</Button>);
    expect(alvo().disabled).toBe(true);
    expect(alvo().accessibilityRole).toBe("link");
    expect(alvo().accessibilityState).toMatchObject({disabled: true});
  });
});

describe("Button · quiet, grow e keepWidth", () => {
  it("quiet: a letra apagada e um degrau menor", () => {
    desenhar(<Button variant="ghost" quiet>Tema</Button>);
    expect(letra().color).toBe(t.color.mutedForeground);
    expect(letra().fontSize).toBe(t.size.textSm);
    desenhar(<Button size="sm" quiet>Tema</Button>);
    expect(letra().fontSize).toBe(t.size.textXs);
  });
  it("grow: divide a fila em partes iguais", () => {
    desenhar(<Button grow>Um</Button>);
    expect(estilo(alvo().style)).toMatchObject({flexGrow: 1, flexBasis: 0, minWidth: 0});
  });
  it("keepWidth: a largura que já teve vira o mínimo", () => {
    const {rerender} = desenhar(<Button keepWidth>Assinar agora</Button>);
    const medir = (w: number) => act(() => {
      (caixas().at(-1)!.onLayout as (e: unknown) => void)({nativeEvent: {layout: {width: w, height: 48}}});
    });
    medir(180);
    rerender(<Envolve><Button keepWidth>Ok</Button></Envolve>);
    medir(70);
    expect(caixa().minWidth).toBe(180);
  });
});

describe("IconButton · o que a web tinha", () => {
  it("variant pinta o círculo", () => {
    desenhar(<IconButton label="Salvar" icon={Glifo} variant="primary" />);
    expect(caixa().backgroundColor).toBe(t.color.primary);
  });
  it("loading: o anel no lugar do ícone, ocupado e sem toque", () => {
    desenhar(<IconButton label="Salvar" icon={Glifo} loading />);
    expect(alvo().accessibilityState).toMatchObject({disabled: true, busy: true});
    expect(alvo().disabled).toBe(true);
    expect(temGlifo()).toBe(false);
  });
  it("href: abre o endereço e o leitor ouve link", () => {
    desenhar(<IconButton label="Site" icon={Glifo} href="https://example.com" />);
    expect(alvo().accessibilityRole).toBe("link");
    act(() => { (alvo().onPress as (e?: unknown) => void)({}); });
    expect(__chamadasDeSistema).toEqual(["openURL:https://example.com"]);
  });
  it("fullWidth, grow e quiet", () => {
    desenhar(<IconButton label="Mais" icon={Glifo} fullWidth />);
    expect(estilo(alvo().style).alignSelf).toBe("stretch");
    expect(caixa().width).toBe("100%");
    desenhar(<IconButton label="Mais" icon={Glifo} grow />);
    expect(estilo(alvo().style)).toMatchObject({flexGrow: 1, flexBasis: 0});
  });
  it("soft: o fundo claro do tom", () => {
    desenhar(<IconButton label="Apagar" icon={Glifo} appearance="soft" tone="danger" />);
    expect(caixa().backgroundColor).toBe(t.color.dangerBg);
  });
});
