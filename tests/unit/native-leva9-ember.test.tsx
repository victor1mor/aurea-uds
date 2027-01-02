// Leva 9, sessão K: os dois pontos da Ember no texto do celular, iguais à web (auditoria da mãe, 01/01/2027).
// A web: `.typography-tone-primary` lê `--primary-emphasis` (na Ember escura, o laranja claro), e a regra do marca-texto e
// do sublinhado do link EXCLUI a Ember (ADR-0083). O alto contraste do app sublinha só `a` e `.link`, e não o texto.
import {render} from "@testing-library/react";
import {beforeEach, describe, expect, it} from "vitest";
import * as React from "react";
import {StyleSheet, __instancias, __limpar} from "./native-stubs/react-native";
import {AureaProvider, Button, IconButton, LinkButton, Text, useAureaTokens} from "../../packages/native/src/index.js";

const OUTRAS = [undefined, "sun", "honey", "orange", "magenta", "violet", "indigo", "cobalt", "cyan", "turquoise", "emerald", "lime"] as const;
const TEMAS = ["light", "dark"] as const;

function desenhar(marca: string | undefined, tema: "light" | "dark", tom: "brand" | "link", contraste = false) {
  __limpar();
  let t!: ReturnType<typeof useAureaTokens>;
  const Sonda = () => { t = useAureaTokens(); return null; };
  render(<AureaProvider theme={tema} brand={marca as never} highContrast={contraste}><Sonda /><Text tone={tom}>a</Text></AureaProvider>);
  const textos = __instancias("Text").map((p) => StyleSheet.flatten(p.style as never) as Record<string, any>);
  return {t, textos, fora: textos[0]};
}

beforeEach(() => __limpar());

describe("Ember, como a web", () => {
  it.each(TEMAS)("o link é só a cor, sem marca-texto nem sublinhado (%s), com e sem alto contraste", (tema) => {
    for (const contraste of [false, true]) {
      const {t, textos, fora} = desenhar("ember", tema, "link", contraste);
      expect(fora.color).toBe(t.color.link);
      expect(fora.textDecorationLine).toBeUndefined();
      expect(textos.some((s) => s?.backgroundColor)).toBe(false);
    }
  });
  it.each(TEMAS)("o tom brand lê o destaque (%s)", (tema) => {
    const {t, fora} = desenhar("ember", tema, "brand");
    expect(fora.color).toBe(t.color.primaryEmphasis);
  });
  it("no escuro, o destaque é o laranja claro, e não o do botão", () => {
    expect(desenhar("ember", "dark", "brand").fora.color).toBe("#ffb769");
  });
});

describe("as outras 12 marcas: o link continua marcado, e o tom brand lê o destaque, como a web", () => {
  it.each(OUTRAS)("%s", (marca) => {
    const claro = desenhar(marca, "light", "link");
    expect(claro.textos.some((s) => s?.backgroundColor === claro.t.color.linkMark)).toBe(true);
    const escuro = desenhar(marca, "dark", "link");
    expect(escuro.fora.textDecorationLine).toBe("underline");
    for (const tema of TEMAS) {
      const {t, fora} = desenhar(marca, tema, "brand");
      expect(fora.color).toBe(t.color.primaryEmphasis);
    }
  });
});

// A letra dos botões de marca sem fundo cheio (o mesmo ponto 2, em `Button`, `IconButton` e `LinkButton`): a web escreve
// com `.btn-tone-brand { --btn-fg:var(--primary-emphasis) }`.
function botoes(marca: string | undefined, tema: "light" | "dark", appearance: "outline" | "ghost") {
  __limpar();
  let t!: ReturnType<typeof useAureaTokens>;
  const doIcone: string[] = [];
  const Glifo = ({color}: {color?: string}) => { doIcone.push(color!); return null; };
  const Sonda = () => { t = useAureaTokens(); return null; };
  render(<AureaProvider theme={tema} brand={marca as never}><Sonda />
    <Button appearance={appearance} tone="brand">texto</Button>
    <LinkButton appearance={appearance} tone="brand">endereco</LinkButton>
    <IconButton appearance={appearance} tone="brand" icon={Glifo as never} label="icone" />
  </AureaProvider>);
  const letra = (nome: string) => (StyleSheet.flatten(__instancias("Text").filter((p) => p.children === nome).at(-1)!.style as never) as Record<string, any>).color;
  return {t, letras: [letra("texto"), letra("endereco"), doIcone.at(-1)]};
}

describe("a letra dos botões de marca", () => {
  for (const tema of TEMAS) for (const appearance of ["outline", "ghost"] as const) {
    it(`Ember lê o destaque (${tema}, ${appearance})`, () => {
      const {t, letras} = botoes("ember", tema, appearance);
      expect(letras).toEqual([t.color.primaryEmphasis, t.color.primaryEmphasis, t.color.primaryEmphasis]);
    });
    it(`as outras 12 também, como o .btn-tone-brand da web (${tema}, ${appearance})`, () => {
      for (const marca of OUTRAS) {
        const {t, letras} = botoes(marca, tema, appearance);
        expect(letras, marca ?? "gold").toEqual([t.color.primaryEmphasis, t.color.primaryEmphasis, t.color.primaryEmphasis]);
      }
    });
  }
});
