// O item 69 (GAR-23) da verificação de 27/12/2026, feito em 30/12/2026: um campo sem rótulo à vista ficava sem nome para
// o leitor de tela no `Input`, no `PasswordField` e no `DatePicker` do celular. Ganham `label`, como o `NumberField`: o
// nome que não se desenha. No `DatePicker`, o nome vale no aparelho e no navegador.
// Provado contra o defeito: com o fonte de antes, as quatro primeiras provas reprovam (os controles passam).
import {render} from "@testing-library/react";
import {beforeEach, describe, expect, it} from "vitest";
import * as React from "react";
import {__definirPlataforma, __instancias, __limpar} from "./native-stubs/react-native";
import {AureaProvider, Field, Input, PasswordField} from "../../packages/native/src/index.js";
import {DatePicker} from "../../packages/native/src/sistema.js";

beforeEach(() => {
  __limpar();
  __definirPlataforma("ios");
});

const desenhar = (peca: React.ReactElement) => render(<AureaProvider>{peca}</AureaProvider>);
const nome = (primitivo: string, filtro: (p: Record<string, unknown>) => boolean = () => true) =>
  __instancias(primitivo).filter(filtro).at(-1)!.accessibilityLabel;
const gatilho = () => nome("Pressable", (p) => p.accessibilityRole === "button" && p.accessibilityValue !== undefined);

describe("o campo sem rótulo à vista tem nome", () => {
  it("`Input`", () => {
    desenhar(<Input label="Seu e-mail" />);
    expect(nome("TextInput")).toBe("Seu e-mail");
  });

  it("`PasswordField`", () => {
    desenhar(<PasswordField label="Sua senha" />);
    expect(nome("TextInput")).toBe("Sua senha");
  });

  it("`DatePicker` no aparelho", () => {
    desenhar(<DatePicker label="Quando abasteceu" />);
    expect(gatilho()).toBe("Quando abasteceu");
  });

  it("`DatePicker` no navegador", () => {
    __definirPlataforma("web");
    desenhar(<DatePicker label="Quando abasteceu" />);
    const nomes = __instancias("Pressable").map((p) => String(p.accessibilityLabel ?? ""));
    expect(nomes.some((n) => n.startsWith("Quando abasteceu, "))).toBe(true);
  });

  it("controle: sem a prop, o `Field` continua dando o nome", () => {
    desenhar(<Field label="E-mail"><Input /></Field>);
    expect(nome("TextInput")).toBe("E-mail");
    __limpar();
    desenhar(<Field label="Vencimento"><DatePicker /></Field>);
    expect(gatilho()).toBe("Vencimento");
  });

  it("controle: a prop vence o `Field`, como no `NumberField`, e não aparece na tela", () => {
    const tela = desenhar(<Field label="Contato"><Input label="E-mail de contato" /></Field>);
    expect(nome("TextInput")).toBe("E-mail de contato");
    expect(tela.container.textContent).not.toContain("E-mail de contato");
  });
});
