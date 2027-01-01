// A leva 9 (01/01/2027), sessão L: `defaultValue`, `description`, `error` e `required` no `RadioGroup` do celular. Provado
// contra o defeito: com o `inputs.tsx` de antes, o toque não escolhe sozinho e nem a frase nem o asterisco aparecem.
import {act, render} from "@testing-library/react";
import {describe, expect, it, vi} from "vitest";
import * as React from "react";
import {__instancias, StyleSheet} from "./native-stubs/react-native";
import {AureaProvider, RadioGroup, criarRegistroDeIcones, resolverTokens} from "../../packages/native/src/index.js";

const t = resolverTokens("dark", "comfortable");
const ICONES = criarRegistroDeIcones({});
const Envolve = ({children}: {children: React.ReactNode}) => <AureaProvider theme="dark" icons={ICONES}>{children}</AureaProvider>;
const estilo = (p: Record<string, unknown>) => (StyleSheet.flatten(p.style as never) ?? {}) as Record<string, unknown>;
const radio = (nome: string) => __instancias("Pressable").filter((p) => p.accessibilityLabel === nome).at(-1)!;
const marcado = (nome: string) => (radio(nome) as {"aria-checked"?: unknown})["aria-checked"];
const Grupo = (props: Record<string, unknown>) => (
  <RadioGroup label="Entrega" {...props}>
    <RadioGroup.Item value="a" label="Normal" description="5 dias" />
    <RadioGroup.Item value="b" label="Expressa" />
  </RadioGroup>
);

describe("RadioGroup defaultValue", () => {
  it("começa escolhido, o toque troca sozinho e avisa", () => {
    const f = vi.fn();
    render(<Envolve><Grupo defaultValue="a" onValueChange={f} /></Envolve>);
    expect(marcado("Normal")).toBe(true);
    act(() => { (radio("Expressa").onPress as () => void)(); });
    expect(marcado("Expressa")).toBe(true);
    expect(marcado("Normal")).toBe(false);
    expect(f).toHaveBeenCalledWith("b");
  });
  it("sem value nem defaultValue, como antes: só avisa", () => {
    render(<Envolve><Grupo /></Envolve>);
    act(() => { (radio("Expressa").onPress as () => void)(); });
    expect(marcado("Expressa")).toBe(false);
  });
  it("o value do app manda sobre o defaultValue", () => {
    render(<Envolve><Grupo value="a" defaultValue="b" /></Envolve>);
    expect(marcado("Normal")).toBe(true);
    act(() => { (radio("Expressa").onPress as () => void)(); });
    expect(marcado("Normal")).toBe(true);
  });
});

describe("RadioGroup description, error e required", () => {
  it("a descrição em cima das opções e o erro embaixo, com o inválido e a dica", () => {
    const {container} = render(<Envolve><Grupo description="Escolha uma." error="Falta escolher." /></Envolve>);
    const txt = container.textContent!;
    expect(txt.indexOf("Entrega")).toBeLessThan(txt.indexOf("Escolha uma."));
    expect(txt.indexOf("Escolha uma.")).toBeLessThan(txt.indexOf("Normal"));
    expect(txt.indexOf("Expressa")).toBeLessThan(txt.indexOf("Falta escolher."));
    expect(radio("Normal").accessibilityHint).toBe("Falta escolher.. 5 dias");
    expect(radio("Expressa").accessibilityHint).toBe("Falta escolher.");
    expect(__instancias("View").map(estilo).some((e) => e.borderColor === t.color.danger400)).toBe(true);
    const nome = __instancias("Text").filter((p) => p.children === "Entrega").at(-1)!;
    expect(estilo(nome).color).toBe(t.color.danger400);
  });
  it("a descrição aparece com o nome escondido", () => {
    const {container} = render(<Envolve><Grupo labelHidden description="Escolha uma." /></Envolve>);
    expect(container.textContent).toContain("Escolha uma.");
    expect(container.textContent).not.toContain("Entrega");
  });
  it("required: o asterisco junto do nome", () => {
    const {container} = render(<Envolve><Grupo required /></Envolve>);
    expect(container.textContent).toContain("Entrega*");
  });
  it("sem nada disso, sem asterisco e sem erro", () => {
    const {container} = render(<Envolve><Grupo /></Envolve>);
    expect(container.textContent).not.toContain("*");
    expect(radio("Normal").accessibilityHint).toBe("5 dias");
  });
});
