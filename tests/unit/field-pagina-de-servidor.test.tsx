// O `Field` COM O QUE UMA PÁGINA DE SERVIDOR ENTREGA (item 8b): a peça de cliente com o tipo PREGUIÇOSO e a de marcação
// pura já desenhada. E o controle numa caixa de leiaute ou embrulhado pelo app. A prova num Next de verdade é
// `tests/visual/proof-server-field.spec.ts`.
import {act, render, screen, waitFor} from "@testing-library/react";
import * as React from "react";
import {renderToString} from "react-dom/server";
import {describe, expect, it, vi} from "vitest";
import {
  Checkbox, Combobox, Field, Form, Input, InputGroup, InputGroupAddon, Select, Switch,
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

// O QUE CARREGA CONTINUA CARREGANDO ONDE O APP DISSE (a auditoria do item 8b): o `Field` chegou a abrir o `lazy` no lugar
// da peça, suspendia ele, e o `fallback` de FORA tomava a página inteira.
describe("a peça do app que ainda carrega", () => {
  class Limite extends React.Component<{nome: string; children: React.ReactNode}, {falhou: boolean}> {
    state = {falhou: false};
    static getDerivedStateFromError() { return {falhou: true}; }
    render() { return this.state.falhou ? <i>{this.props.nome}</i> : this.props.children; }
  }
  const demorado = () => {
    let chegar!: () => void, falhar!: () => void;
    const C = React.lazy(() => new Promise<{default: typeof Input}>((ok, ruim) => {
      chegar = () => ok({default: Input});
      falhar = () => ruim(new Error("rede"));
    }));
    const depois = (f: () => void) => act(async () => { f(); await new Promise((r) => setTimeout(r, 30)); });
    return {C, chegar: () => depois(chegar), falhar: () => depois(falhar)};
  };
  const pagina = (dentro: React.ReactNode) => <Limite nome="erro fora"><React.Suspense fallback={<b>pagina carregando</b>}>
    <p>Titulo</p><Field label="City" hint="Dica">{dentro}</Field>
  </React.Suspense></Limite>;
  const limites = [
    ["Suspense", (p: React.ReactNode) => <React.Suspense fallback={<i>so o campo</i>}>{p}</React.Suspense>],
    ["Suspense numa caixa", (p: React.ReactNode) => <div><React.Suspense fallback={<i>so o campo</i>}>{p}</React.Suspense></div>],
    ["caixa num Suspense", (p: React.ReactNode) => <React.Suspense fallback={<i>so o campo</i>}><div>{p}</div></React.Suspense>],
  ] as const;

  for (const [nome, em] of limites) it(`${nome}: só o lugar do controle espera, e o campo se liga quando a peça chega`, async () => {
    const {C, chegar} = demorado();
    await act(async () => { render(pagina(em(<C/>))); });
    expect(screen.getByText("so o campo")).toBeVisible();
    expect(screen.getByText("Titulo")).toBeVisible();
    expect(screen.queryByText("pagina carregando")).toBeNull();
    await chegar();
    await waitFor(() => expect(screen.getByRole("textbox")).toHaveAccessibleName("City"));
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription("Dica");
    expect(screen.queryByRole("group")).toBeNull();
  });
  it("com o `name`, a peça que chega não é montada duas vezes", async () => {
    let montagens = 0;
    const Contada = (p: React.ComponentProps<typeof Input>) => { React.useEffect(() => { montagens++; }, []); return <Input {...p}/>; };
    const C = preguicoso(Contada);
    const envios: unknown[] = [];
    await act(async () => { render(<Form onSubmit={(v) => envios.push(v)}><Field label="City" name="cidade"><React.Suspense fallback="…"><C defaultValue="Recife"/></React.Suspense></Field></Form>); });
    await waitFor(() => expect(screen.getByRole("textbox")).toHaveAccessibleName("City"));
    expect(montagens).toBe(1);
    await act(async () => { screen.getByRole("textbox").closest("form")!.requestSubmit(); await new Promise((r) => setTimeout(r, 30)); });
    expect(envios).toEqual([{cidade: "Recife"}]);
  });
  it("a que falha cai no limite de erro que o app pôs ali dentro", async () => {
    const {C, falhar} = demorado();
    await act(async () => { render(pagina(<Limite nome="erro dentro"><React.Suspense fallback="…"><C/></React.Suspense></Limite>)); });
    await falhar();
    expect(screen.getByText("erro dentro")).toBeVisible();
    expect(screen.getByText("Titulo")).toBeVisible();
  });
  it("sem `Suspense` por dentro, vale o de fora, como hoje, e depois o campo sai ligado", async () => {
    const {C, chegar} = demorado();
    await act(async () => { render(pagina(<C/>)); });
    expect(screen.getByText("pagina carregando")).toBeVisible();
    await chegar();
    await waitFor(() => expect(screen.getByRole("textbox")).toHaveAccessibleName("City"));
  });
  it("sem limite de erro por dentro, a falha sobe ao de fora, como hoje", async () => {
    const {C, falhar} = demorado();
    const calado = vi.spyOn(console, "error").mockImplementation(() => {});
    await act(async () => { render(pagina(<C/>)); });
    await falhar();
    expect(screen.getByText("erro fora")).toBeVisible();
    calado.mockRestore();
  });
});
