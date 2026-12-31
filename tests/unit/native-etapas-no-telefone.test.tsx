// O item 64 da verificação de 27/12/2026, a parte das etapas, feita em 30/12/2026: deitada, num telefone, os nomes de
// quatro etapas passavam uns por cima dos outros. Quando um nome não cabe na coluna, só o da etapa atual aparece, numa
// linha própria embaixo, preso dentro da peça; os outros continuam no nome do passo, para o leitor de tela.
// Provado contra o defeito: com o `navigation.tsx` de antes, as três primeiras provas reprovam (os controles passam).
import {act, render} from "@testing-library/react";
import {beforeEach, describe, expect, it} from "vitest";
import * as React from "react";
import {StyleSheet, __instancias, __limpar} from "./native-stubs/react-native";
import {AureaProvider, Stepper} from "../../packages/native/src/index.js";

beforeEach(() => __limpar());

const plano = (estilo: unknown) => (StyleSheet.flatten(estilo as never) ?? {}) as Record<string, unknown>;
const passos = [
  {label: "Configure", state: "done" as const}, {label: "Permissions", state: "active" as const},
  {label: "Review"}, {label: "Publish"},
];

/** Mede como o motor mediria: a fila com `fila` de largura e cada nome com 7 por letra (14 em semibold). */
function medir(fila: number) {
  const lista = __instancias("View").filter((v) => v.accessibilityRole === "list").at(-1)!;
  act(() => (lista.onLayout as (e: unknown) => void)?.({nativeEvent: {layout: {width: fila, height: 60, x: 0, y: 0}}}));
  act(() => {
    for (const t of __instancias("Text")) {
      const aoMedir = t.onLayout as ((e: unknown) => void) | undefined;
      const texto = String(t.children);
      if (aoMedir) aoMedir({nativeEvent: {layout: {width: texto.length * 7.6, height: 20, x: 0, y: 0}}});
    }
  });
}

const peca = (items: typeof passos) => <AureaProvider><Stepper items={items} label="Passos" /></AureaProvider>;
const desenhar = (items = passos) => render(peca(items));

describe("as etapas num telefone", () => {
  it("quando um nome não cabe na coluna, só o da etapa atual aparece", () => {
    const tela = desenhar();
    medir(328);  // quatro colunas de 82: "Permissions" tem 84
    __limpar();
    tela.rerender(peca(passos));
    const nomes = __instancias("Text").filter((t) => !t.onLayout).map((t) => String(t.children));
    expect(nomes.filter((n) => passos.some((p) => p.label === n))).toEqual(["Permissions"]);
  });

  it("o nome da etapa atual fica embaixo da bolinha, sem sair da peça", () => {
    desenhar();
    medir(328);
    const caixas = __instancias("View").map((v) => plano(v.style)).filter((e) => e.marginStart !== undefined);
    const ultima = caixas.at(-1)!;
    // a segunda coluna tem o centro em 123; a caixa (84 + 1, arredondada) começa em 123 − 85/2
    expect(ultima.marginStart).toBeCloseTo(123 - (ultima.width as number) / 2, 5);
    expect((ultima.marginStart as number) + (ultima.width as number)).toBeLessThanOrEqual(328);
  });

  it("com uma etapa em erro, o nome que aparece é o dela, com a frase do erro", () => {
    const comErro = [{label: "Cart", state: "done" as const}, {label: "Payment", state: "error" as const, optional: "Card declined"},
      {label: "Shipping", state: "active" as const}, {label: "Confirm"}];
    const tela = desenhar(comErro as typeof passos);
    medir(200);
    __limpar();
    tela.rerender(peca(comErro as typeof passos));
    const nomes = __instancias("Text").filter((t) => !t.onLayout).map((t) => String(t.children));
    expect(nomes.filter((n) => /[a-z]{3}/.test(n))).toEqual(["Payment", "Card declined"]);
  });

  it("quem ouve o passo continua sabendo o nome de cada um", () => {
    desenhar();
    medir(328);
    const itens = __instancias("View").filter((v) => v.role === "listitem").slice(-4);
    expect(itens.map((i) => i.accessibilityLabel)).toEqual(["Configure", "2 Permissions", "3 Review", "4 Publish"]);
    // e cada passo continua com um quarto da fila, para a linha do nome ir para baixo e não espremer as bolinhas
    for (const i of itens) expect(plano(i.style).flexBasis).toBe("25%");
  });

  it("controle: numa largura em que os nomes cabem, todos aparecem embaixo das bolinhas", () => {
    desenhar();
    medir(720);
    const nomes = __instancias("Text").filter((t) => !t.onLayout).map((t) => String(t.children));
    for (const p of passos) expect(nomes).toContain(p.label);
    expect(__instancias("View").map((v) => plano(v.style)).some((e) => e.flexWrap === "wrap")).toBe(false);
  });

  it("controle: nome de duas palavras que quebra no espaço não esconde os outros", () => {
    desenhar([{label: "Sign up", state: "active" as const}, {label: "Pay"}, {label: "Done"}, {label: "Go"}] as never);
    medir(240);  // colunas de 60: "Sign up" tem 53; a palavra mais comprida, 30
    expect(__instancias("View").map((v) => plano(v.style)).some((e) => e.flexWrap === "wrap")).toBe(false);
  });

  it("nomes que cabem cada um na sua coluna, mas encostam no do lado, também dão lugar ao da etapa atual", () => {
    const quatro = [{label: "Cart", state: "done" as const}, {label: "Payment", state: "active" as const},
      {label: "Shipping"}, {label: "Confirm"}];
    const tela = desenhar(quatro as never);
    medir(256);  // colunas de 64: "Shipping" (61) cabe na dele, mas fica a 6,5 de "Payment" (54) — menos que o vão de 8
    __limpar();
    tela.rerender(peca(quatro as never));
    const nomes = __instancias("Text").filter((t) => !t.onLayout).map((t) => String(t.children));
    expect(nomes.filter((n) => quatro.some((p) => p.label === n))).toEqual(["Payment"]);
  });

  it("controle: em pé nada muda", () => {
    render(<AureaProvider><Stepper items={passos} label="Passos" orientation="vertical" /></AureaProvider>);
    medir(200);
    const nomes = __instancias("Text").map((t) => String(t.children));
    for (const p of passos) expect(nomes).toContain(p.label);
  });
});
