// O BRILHO DE "TRABALHANDO" NO NATIVO (o lote 142, 03/12/2026 — o Victor: *"Volta com o texto de apoio"*). O aparelho não
// recorta cor pela letra, então o `Text shimmer` desenha o mesmo texto duas vezes: embaixo, a cópia que o leitor de tela
// lê, e em cima a faixa cheia. Na 0.89.0 a de baixo era o texto a 42% de opacidade (abaixo de 4,5:1 — o axe da CI achou) e
// o brilho saiu. Agora a de baixo é o TEXTO DE APOIO, inteira (sem opacidade), e o conjunto diz "ocupado".
// Com o código da 0.89.0 (`opacity: 0.42` na caixa da cópia de baixo e a cor do texto nela), este arquivo reprova.
import {act, render} from "@testing-library/react";
import {afterEach, describe, expect, it} from "vitest";
import * as React from "react";
import {StyleSheet, __definirReduceMotion, __instancias, __limpar} from "./native-stubs/react-native";
import {AureaProvider, Text, resolverTokens} from "../../packages/native/src/index.js";

const assentar = async () => { await act(async () => { await Promise.resolve(); }); };
const plano = (s: unknown) => (StyleSheet.flatten(s as never) ?? {}) as Record<string, unknown>;

afterEach(() => { __definirReduceMotion(false); __limpar(); });

describe("o brilho de trabalhando, no nativo", () => {
  for (const tema of ["light", "dark"] as const) {
    for (const marca of [undefined, "ember"] as const) {
      it(`a cópia de baixo é o texto de apoio, inteira, e o conjunto diz ocupado — ${tema}${marca ? ", ember" : ""}`, async () => {
        __definirReduceMotion(false);
        render(<AureaProvider theme={tema} brand={marca}><Text shimmer>Generating summary</Text></AureaProvider>);
        await assentar();
        const t = resolverTokens(tema, "comfortable", undefined, marca);
        const ocupado = __instancias("View").find((p) => (p.accessibilityState as {busy?: boolean} | undefined)?.busy);
        expect(ocupado, "o conjunto diz ocupado").toBeTruthy();
        const textos = __instancias("Text").filter((p) => p.children === "Generating summary").map((p) => plano(p.style));
        // o dublê guarda cada desenho; o último é o de depois de o sistema responder "sem menos movimento" (a cópia de baixo)
        expect(textos.at(-1)!.color, "a cópia de baixo no texto de apoio").toBe(t.color.mutedForeground);
        expect(textos.at(-1)!.opacity, "sem opacidade na letra").toBeUndefined();
        for (const v of __instancias("View")) expect(plano(v.style).opacity ?? 1, "nenhuma caixa apaga a cópia de baixo").not.toBe(0.42);
      });
    }
  }
  it("com menos movimento, o texto inteiro, parado, na cor dele", async () => {
    __definirReduceMotion(true);
    render(<AureaProvider theme="light"><Text shimmer>Generating summary</Text></AureaProvider>);
    await assentar();
    const t = resolverTokens("light", "comfortable");
    const textos = __instancias("Text").filter((p) => p.children === "Generating summary").map((p) => plano(p.style));
    // um desenho antes da resposta do sistema e outro depois: os dois o texto inteiro, na cor do texto
    for (const x of textos) expect(x.color).toBe(t.color.foreground);
    expect(__instancias("View").some((p) => (p.accessibilityState as {busy?: boolean} | undefined)?.busy)).toBe(false);
  });
});
