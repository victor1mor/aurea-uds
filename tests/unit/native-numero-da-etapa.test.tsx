// A AUDITORIA DA LEVA 7 (30/12/2026): o número da etapa que falta saía na letra apagada sobre o fundo da bolinha (3,5:1,
// copiado da web de antes). Como na web (item 25), o número vai na cor do texto; só o NOME fica apagado. Medido na Gold e
// na Ember, claro e escuro.
import {render} from "@testing-library/react";
import {beforeEach, describe, expect, it} from "vitest";
import * as React from "react";
import {StyleSheet, __instancias, __limpar} from "./native-stubs/react-native";
import {AureaProvider, Stepper, resolverTokens, type AureaBrand} from "../../packages/native/src/index.js";
import {misturaOpaca} from "../../packages/native/src/estilos.js";

beforeEach(() => __limpar());

const plano = (estilo: unknown) => (StyleSheet.flatten(estilo as never) ?? {}) as Record<string, string>;
const passos = [{label: "Cart", state: "done" as const}, {label: "Payment", state: "active" as const}, {label: "Shipping"}];

const luz = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  .reduce((soma, c, i) => soma + c * [0.2126, 0.7152, 0.0722][i]!, 0);
const contraste = (a: string, b: string) => {
  const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m);
  return (x! + 0.05) / (y! + 0.05);
};

describe.each([["Gold", undefined], ["Ember", "ember"]] as const)("%s", (_nome, marca) => {
  it.each(["light", "dark"] as const)("no tema %s, o número da etapa que falta se lê, e só o nome fica apagado", (tema) => {
    render(<AureaProvider theme={tema} brand={marca as AureaBrand | undefined}><Stepper items={passos} label="Passos" /></AureaProvider>);
    const textos = __instancias("Text");
    const numero = plano(textos.filter((t) => String(t.children) === "3").at(-1)!.style);
    const nome = plano(textos.filter((t) => String(t.children) === "Shipping" && !t.onLayout).at(-1)!.style);
    const tokens = resolverTokens(tema, "comfortable", undefined, marca as AureaBrand | undefined);
    // a bolinha que falta: opaca, o texto a 20% sobre o fundo da página
    const fundo = misturaOpaca(tokens.color.foreground, tokens.color.background, 0.2);
    expect(__instancias("Animated.View").map((v) => plano(v.style).backgroundColor)).toContain(fundo);
    expect(contraste(numero.color!, fundo)).toBeGreaterThanOrEqual(4.5);
    expect(numero.color).toBe(tokens.color.foreground);
    expect(nome.color).toBe(tokens.color.subtleForeground);
  });
});
