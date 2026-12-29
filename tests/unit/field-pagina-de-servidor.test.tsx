// O `Field` COM O QUE UMA PÁGINA DE SERVIDOR ENTREGA (item 8b): a peça de cliente com o tipo PREGUIÇOSO e a de marcação
// pura já desenhada. E o controle numa caixa de leiaute ou embrulhado pelo app. A prova num Next de verdade é
// `tests/visual/proof-server-field.spec.ts`.
import {render, screen, waitFor} from "@testing-library/react";
import * as React from "react";
import {renderToString} from "react-dom/server";
import {describe, expect, it} from "vitest";
import {
  Checkbox, Combobox, Field, Input, InputGroup, InputGroupAddon, Select, Switch,
} from "../../packages/react/src/index";

/** Um `React.lazy` já carregado, como o que chega de um componente de servidor. */
const preguicoso = <P,>(C: React.ComponentType<P>) =>
  React.lazy(() => ({then: (ok: (m: {default: React.ComponentType<P>}) => void) => ok({default: C})}) as
    Promise<{default: React.ComponentType<P>}>) as unknown as React.ComponentType<P>;

const itens = [{value: "sp", label: "São Paulo"}];
const semIds = (h: string) => h.replace(/_R_[0-9a-z]+_/g, "#");
const campo = (filho: React.ReactNode) => renderToString(<Field label="Nome" hint="Dica" error="Erro" required>{filho}</Field>);

describe("o filho com o tipo preguiçoso", () => {
  for (const [nome, C, props] of [
    ["Input", Input, {}], ["Select", Select, {items: itens}], ["Combobox", Combobox, {items: itens, label: undefined}],
  ] as const) {
    it(`${nome}: o HTML do servidor é o mesmo da peça direta`, () => {
      const Direto = C as React.ComponentType<object>, Lento = preguicoso(Direto);
      expect(semIds(campo(<Lento {...props}/>))).toBe(semIds(campo(<Direto {...props}/>)));
      expect(campo(<Lento {...props}/>)).toContain("<label for=");
    });
  }
});

describe("a marcação pura que chega desenhada", () => {
  for (const [nome, pronto, direto] of [
    ["Checkbox", Checkbox({label: "Aceito"}), <Checkbox key="c" label="Aceito"/>],
    ["Switch", Switch({label: "Ligado"}), <Switch key="s" label="Ligado"/>],
  ] as const) {
    it(`${nome}: id, dica, erro e obrigatório chegam ao campo`, () => {
      expect(semIds(campo(pronto))).toBe(semIds(campo(direto)));
      render(<Field label="Aviso" hint="Dica" error="Erro" required>{pronto}</Field>);
      const c = screen.getByRole(nome === "Switch" ? "switch" : "checkbox");
      expect(c).toHaveAccessibleDescription("Dica Erro");
      expect(c).toHaveAttribute("aria-invalid", "true");
      expect(c).toBeRequired();
    });
  }
  it("InputGroup: o adorno fica onde estava e o campo ganha o nome", () => {
    const pronto = InputGroup({children: [InputGroupAddon({children: "R$", key: "a"}), <Input key="i"/>]});
    render(<Field label="Preço" error="Erro">{pronto}</Field>);
    expect(screen.getByRole("textbox")).toHaveAccessibleName("Preço");
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription("Erro");
    expect(screen.getByText("R$").nextElementSibling).toBe(screen.getByRole("textbox"));
  });
});

describe("a caixa de leiaute e o embrulho do app", () => {
  it("um controle dentro de um <div> ganha o nome já no servidor", () => {
    const html = campo(<div className="arranjo"><Input/></div>);
    expect(html).toContain("<label for=");
    expect(html).toContain('class="arranjo"');
  });
  it("dois controles continuam um grupo, sem `id` repetido", () => {
    const {container} = render(<Field label="Par"><div><Input/><Input/></div></Field>);
    expect(screen.getByRole("group")).toHaveAccessibleName("Par");
    expect(container.querySelectorAll("input[id]")).toHaveLength(0);
  });
  it("o componente do app que repassa as props se liga depois do primeiro desenho", async () => {
    const Meu = (p: React.ComponentProps<typeof Input>) => <Input {...p}/>;
    render(<Field label="Cidade" hint="Dica" required><Meu/></Field>);
    await waitFor(() => expect(screen.getByRole("textbox")).toHaveAccessibleName(/^Cidade/));
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription("Dica");
    expect(screen.getByRole("textbox")).toBeRequired();
    expect(screen.queryByRole("group")).toBeNull();
  });
});
