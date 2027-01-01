// Leva 9, sessão K (01/01/2027): texto, título, parágrafo, código, grade e separador com o que a web tinha.
import {act, render} from "@testing-library/react";
import {beforeEach, describe, expect, it} from "vitest";
import * as React from "react";
import {StyleSheet, __instancias, __limpar} from "./native-stubs/react-native";
import {AureaProvider, Code, Grid, Heading, Paragraph, Separator, Text, resolverTokens} from "../../packages/native/src/index.js";

const t = resolverTokens("light", "comfortable");
const Envolve = ({children}: {children: React.ReactNode}) => <AureaProvider theme="light">{children}</AureaProvider>;
const desenhar = (no: React.ReactNode) => render(<Envolve>{no}</Envolve>);
const estilo = (s: unknown) => StyleSheet.flatten(s as never) as Record<string, any>;
const ultimo = () => __instancias("Text").at(-1)!;
const letra = () => estilo(ultimo().style);

beforeEach(() => __limpar());

describe("Text", () => {
  it("color muted apaga, e o tone vence o color", () => {
    desenhar(<Text color="muted">a</Text>);
    expect(letra().color).toBe(t.color.mutedForeground);
    desenhar(<Text color="muted" tone="danger">a</Text>);
    expect(letra().color).toBe(t.color.danger400);
  });
  it("truncate: uma linha com reticências", () => {
    desenhar(<Text truncate>um texto comprido</Text>);
    expect(ultimo().numberOfLines).toBe(1);
  });
  it.each([["start", "left"], ["end", "right"], ["justify", "justify"]] as const)("align %s", (align, esperado) => {
    desenhar(<Text align={align}>a</Text>);
    expect(letra().textAlign).toBe(esperado);
  });
});

describe("Heading", () => {
  it("level escolhe o papel, e o type vence", () => {
    desenhar(<Heading level={3}>a</Heading>);
    expect(ultimo()["aria-level"]).toBe(3);
    const porNivel = letra().fontSize;
    desenhar(<Heading type="h3">a</Heading>);
    expect(letra().fontSize).toBe(porNivel);
    desenhar(<Heading type="h5" level={1}>a</Heading>);
    expect(ultimo()["aria-level"]).toBe(5);
  });
  it("tone, numeric e extrabold", () => {
    desenhar(<Heading tone="success" numeric weight="extrabold">42</Heading>);
    expect(letra().color).toBe(t.color.success400);
    expect(letra().fontVariant).toEqual(["tabular-nums"]);
    expect(letra().fontFamily).toBe(resolverTokens("light", "comfortable").font.code[800]);
  });
});

describe("Paragraph e Code", () => {
  it.each([["sm", "textSm"], ["xs", "textXs"], ["base", "textBase"]] as const)("size %s", (size, token) => {
    desenhar(<Paragraph size={size}>a</Paragraph>);
    expect(letra().fontSize).toBe(t.size[token]);
  });
  it("o type vence o size", () => {
    desenhar(<Paragraph type="body-xs" size="base">a</Paragraph>);
    expect(letra().fontSize).toBe(t.size.textXs);
  });
  it("Paragraph tone e numeric; Code tone", () => {
    desenhar(<Paragraph tone="info" numeric>1</Paragraph>);
    expect(letra().color).toBe(t.color.info400);
    expect(letra().fontVariant).toEqual(["tabular-nums"]);
    desenhar(<Code tone="danger">rm</Code>);
    expect(letra().color).toBe(t.color.danger400);
  });
});

describe("Grid columns", () => {
  it("três colunas iguais, qualquer que seja a largura", () => {
    desenhar(<Grid columns={3} gap={undefined}><Text>a</Text><Text>b</Text><Text>c</Text></Grid>);
    const grade = __instancias("View").filter((v) => typeof v.onLayout === "function").at(-1)!;
    act(() => { (grade.onLayout as (e: unknown) => void)({nativeEvent: {layout: {width: 400, height: 10}}}); });
    const celulas = __instancias("View").map((v) => estilo(v.style)).filter((s) => s?.flexGrow === 1 && typeof s.maxWidth === "number");
    const vao = t.size.space4;
    expect(celulas.at(-1)!.maxWidth).toBeCloseTo((400 - vao * 2) / 3);
  });
});

describe("Separator spacing", () => {
  const linha = () => estilo(__instancias("View").at(-1)!.style);
  it("em cima e embaixo, e dos lados na vertical", () => {
    desenhar(<Separator spacing="loose" />);
    expect(linha().marginVertical).toBe(t.size.space6);
    desenhar(<Separator orientation="vertical" spacing="tight" />);
    expect(linha().marginHorizontal).toBe(t.size.space2);
  });
  it("sem spacing, nada muda", () => {
    desenhar(<Separator />);
    expect(linha().marginVertical).toBeUndefined();
  });
});
