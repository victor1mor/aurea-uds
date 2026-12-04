// O LOTE 121 (28/11/2026) · as lacunas do nativo que são defeito pela regra do projeto.
//
//   1. As abas do `Tabs` (a cápsula) tinham 36 de toque — a fila tem 44, mas o recheio de 4 em cima e embaixo era do
//      trilho, fora da aba. O recheio passou para dentro do que se toca, e a cápsula pintada é um `View` de dentro: o
//      desenho é o mesmo (4 + 36 + 4), o toque e o leitor de tela ganham os 44. Não é `hitSlop` (o TalkBack não o vê).
//   2. A bolinha do `Switch` andava em `duration: 160` escrito à mão, com a curva padrão do `Animated`; agora é o tempo e a
//      curva dos tokens, os mesmos da web (`--duration-base`, `--ease-standard`).
//
// O que reprova o código de antes: (1) a aba não tinha recheio vertical, a fila tinha `padding: 4` nos quatro lados, e o
// indicador pintava a caixa inteira do item; (2) o `Animated.timing` recebia 160 e nenhuma curva.
import {act, render} from "@testing-library/react";
import {describe, expect, it} from "vitest";
import * as React from "react";
import {StyleSheet, __configsDeAnimacao, __definirReduceMotion, __instancias, __limpar} from "./native-stubs/react-native";
import {AureaProvider, Switch, Tabs} from "../../packages/native/src/index.js";
import {base} from "../../packages/tokens/dist/aurea.tokens.native.js";

const estilo = (p: Record<string, unknown>) => StyleSheet.flatten(p.style as never) as Record<string, unknown>;
const ABAS = [{id: "a", label: "One", content: null}, {id: "b", label: "Two", content: null}];
const layout = (l: {x: number; y: number; width: number; height: number}) => ({nativeEvent: {layout: l}});
const ESPACO1 = base.space1 as number;

describe("1 · a aba do Tabs tem 44 de toque, e o desenho não muda", () => {
  const abas = () => __instancias("Pressable").filter((p) => p.accessibilityRole === "tab");
  const fila = () => __instancias("View").filter((p) => p.accessibilityRole === "tablist");

  it("o recheio de cima e de baixo saiu da fila e foi para dentro da aba que se toca", () => {
    __limpar();
    render(<AureaProvider><Tabs tabs={ABAS} value="a" /></AureaProvider>);
    const f = estilo(fila()[fila().length - 1]);
    expect(f.padding, "a fila não tem mais recheio nos quatro lados").toBeUndefined();
    expect(f.paddingVertical ?? 0).toBe(0);
    expect(f.paddingHorizontal, "dos lados, o mesmo 4 de antes").toBe(ESPACO1);
    for (const a of abas().slice(-2)) {
      expect(estilo(a).paddingVertical, "a aba que se toca leva os 4 de cima e de baixo").toBe(ESPACO1);
      expect(estilo(a).backgroundColor, "quem se toca não se pinta").toBeUndefined();
    }
  });

  it("o indicador pinta só a cápsula: desconta os 4 de cima e de baixo da aba medida", async () => {
    __limpar();
    render(<AureaProvider><Tabs tabs={ABAS} value="a" /></AureaProvider>);
    await act(async () => { await Promise.resolve(); });
    const indicadores = () => __instancias("View").filter((p) =>
      p.importantForAccessibility === "no-hide-descendants" && estilo(p).position === "absolute");
    act(() => {
      abas().slice(-2).forEach((p, i) =>
        (p.onLayout as (e: unknown) => void)(layout({x: i * 90, y: 0, width: 86, height: 44})));
      const ind = indicadores()[indicadores().length - 1];
      (ind.onLayout as (e: unknown) => void)(layout({x: 0, y: 0, width: 0, height: 0}));
    });
    const ind = estilo(indicadores()[indicadores().length - 1]);
    expect(ind.height, "44 de toque − 4 − 4 = 36 de cápsula").toBe(44 - 2 * ESPACO1);
    const t = (ind.transform ?? []) as Array<Record<string, number>>;
    expect(t.find((x) => "translateY" in x)?.translateY, "a cápsula começa 4 abaixo do topo da aba").toBe(ESPACO1);
  });

  it("na secundária nada muda: a aba se pinta e se mede inteira", () => {
    __limpar();
    render(<AureaProvider><Tabs tabs={ABAS} value="a" variant="secondary" /></AureaProvider>);
    for (const a of abas().slice(-2)) {
      // Lote 145 (04/12/2026, "Bancada Aprovada"): a secundária também passa ao toque de 44 — mais alta, e se mede inteira.
      expect(estilo(a).minHeight, "a aba secundária tem o toque de 44").toBe(base.targetMin);
      expect(estilo(a).paddingVertical, "e com 10 em cima e embaixo (eram 6)").toBe((base.space2 as number) + (base.space05 as number));
    }
  });
});

// O lote 139 (03/12/2026, ADR-0096): a bolinha passou do tempo e da curva comuns à MOLA FIRME dos tokens. O que este teste
// protege continua: nada escrito à mão — a física vem de `t.spring.springFirm`.
describe("2 · a bolinha do Switch anda com a mola dos tokens", () => {
  it("o Animated.spring recebe a mola firme", async () => {
    __limpar();
    __definirReduceMotion(false);
    const {rerender} = render(<AureaProvider><Switch label="Avisos" checked={false} /></AureaProvider>);
    await act(async () => {});
    rerender(<AureaProvider><Switch label="Avisos" checked /></AureaProvider>);
    await act(async () => {});
    const cfg = __configsDeAnimacao().filter((c) => c.toValue === 1);
    expect(cfg.length, "a troca anima").toBeGreaterThan(0);
    const ultima = cfg[cfg.length - 1];
    expect(ultima.__mola, "é mola (era o tempo comum; antes, 160 escrito à mão)").toBe(true);
    expect(ultima.duration, "sem tempo escrito à mão").toBeUndefined();
    expect(typeof ultima.stiffness, "a física da mola firme dos tokens").toBe("number");
  });
});
