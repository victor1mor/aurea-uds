// Leva 9, sessão K (01/01/2027): o selo, o status, o retrato, o aviso, o progresso e a rodinha com o que a web tinha.
import {act, render} from "@testing-library/react";
import {beforeEach, describe, expect, it} from "vitest";
import * as React from "react";
import {StyleSheet, __instancias, __limpar} from "./native-stubs/react-native";
import {Alert, AureaProvider, Avatar, Badge, Chip, Progress, Spinner, Status, comOpacidade, resolverTokens} from "../../packages/native/src/index.js";

const t = resolverTokens("light", "comfortable");
const Envolve = ({children}: {children: React.ReactNode}) => <AureaProvider theme="light">{children}</AureaProvider>;
const desenhar = (no: React.ReactNode) => render(<Envolve>{no}</Envolve>);
const estilo = (s: unknown) => StyleSheet.flatten(s as never) as Record<string, any>;
const views = () => __instancias("View").map((v) => estilo(v.style) ?? {});
const textos = () => __instancias("Text").map((v) => [v.children, estilo(v.style)] as const);
const letra = (texto: string) => textos().find(([c]) => c === texto)?.[1];

beforeEach(() => __limpar());

describe("Badge e Chip", () => {
  const caixa = () => views().find((s) => s.borderRadius === t.size.radiusControl)!;
  it.each([["running", t.color.infoBg], ["paused", t.color.warningBg]] as const)("tone %s usa o fundo do estado", (tone, fundo) => {
    desenhar(<Badge tone={tone}>Fila</Badge>);
    expect(caixa().backgroundColor).toBe(fundo);
  });
  it("review é o violeta e offline o cinza apagado", () => {
    desenhar(<Badge tone="review">Revisão</Badge>);
    const violeta = caixa().backgroundColor;
    __limpar(); desenhar(<Badge tone="violet">Revisão</Badge>);
    expect(violeta).toBe(caixa().backgroundColor);
    __limpar(); desenhar(<Chip tone="offline">Fora</Chip>);
    expect(letra("Fora")!.color).toBe(t.color.subtleForeground);
  });
  it("emphasis flat é o soft", () => {
    desenhar(<Badge tone="success" emphasis="flat">Ok</Badge>);
    expect(caixa().backgroundColor).toBe(t.color.successBg);
  });
  it("image: a miniatura antes do texto, com o nome para o leitor", () => {
    desenhar(<Badge image="https://example.com/a.png" imageAlt="Ana">Ana</Badge>);
    const img = __instancias("Image").at(-1)!;
    expect(img.source).toEqual({uri: "https://example.com/a.png"});
    expect(img.accessibilityLabel).toBe("Ana");
    expect(estilo(img.style)).toMatchObject({width: t.size.space4, height: t.size.space4});
  });
});

describe("Status running", () => {
  it("o ponto no azul de informação", () => {
    desenhar(<Status tone="running">Rodando</Status>);
    expect(views().some((s) => s.backgroundColor === t.color.info400)).toBe(true);
  });
});

describe("Avatar src", () => {
  it("o endereço da web vale; com source, o source vence", () => {
    desenhar(<Avatar src="https://example.com/a.png" alt="Ana" />);
    expect(__instancias("Image").at(-1)!.source).toEqual({uri: "https://example.com/a.png"});
    __limpar();
    desenhar(<Avatar source="https://example.com/b.png" src="https://example.com/a.png" alt="Ana" />);
    expect(__instancias("Image").at(-1)!.source).toEqual({uri: "https://example.com/b.png"});
  });
});

describe("Alert brand", () => {
  it("o título e o ícone na cor de link", () => {
    desenhar(<Alert tone="brand" title="Novidade">Texto</Alert>);
    expect(letra("Novidade")!.color).toBe(t.color.link);
    __limpar();
    desenhar(<Alert tone="brand" appearance="soft" title="Novidade">Texto</Alert>);
    expect(views().some((s) => s.backgroundColor === comOpacidade(t.color.link, 0.14))).toBe(true);
  });
});

describe("Progress showLabel, showValue e size", () => {
  it("mostra o nome e a porcentagem, e o leitor continua com o nome uma vez", () => {
    desenhar(<Progress value={40} label="Envio" showLabel showValue />);
    expect(textos().map(([c]) => c)).toEqual(expect.arrayContaining(["Envio", "40%"]));
    const barra = __instancias("View").find((v) => v.accessibilityRole === "progressbar")!;
    expect(barra.accessibilityLabel).toBe("Envio");
    expect(barra.accessibilityValue).toEqual({min: 0, max: 100, now: 40});
  });
  it.each([["sm", t.size.space1], ["md", t.size.space2], ["lg", t.size.space3]] as const)("size %s", (size, h) => {
    desenhar(<Progress value={10} size={size} />);
    expect(views().some((s) => s.height === h && s.overflow === "hidden")).toBe(true);
  });
  it("com detail, a porcentagem não aparece", () => {
    desenhar(<Progress value={40} detail="2 MB" showValue />);
    expect(textos().map(([c]) => c)).toEqual(["2 MB"]);
  });
});

describe("Spinner xl", () => {
  it("40 de lado", () => {
    desenhar(<Spinner size="xl" />);
    expect(views().concat(__instancias("Svg").map((s) => s as Record<string, any>))
      .some((s) => s.width === t.size.space10 && s.height === t.size.space10)).toBe(true);
  });
});
