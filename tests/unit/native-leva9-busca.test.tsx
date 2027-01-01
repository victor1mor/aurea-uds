// Leva 9 (01/01/2027) — o `Combobox` do nativo ganha `defaultValue` e `label`, e o `SearchField` ganha `width`, como na web.
import {render, act} from "@testing-library/react";
import {beforeEach, describe, expect, it, vi} from "vitest";
import * as React from "react";
import {__instancias, __limpar} from "./native-stubs/react-native";
import {AureaProvider, Combobox, Field, Form, SearchField} from "../../packages/native/src/index.js";

const Envolve = ({children}: {children: React.ReactNode}) => <AureaProvider theme="light">{children}</AureaProvider>;
const FRUTAS = [{value: "apple", label: "Apple"}, {value: "pear", label: "Pear"}];
const gatilho = () => __instancias("Pressable").filter((p) => p.testID === "c").at(-1)!;
const escolhida = () => (gatilho().accessibilityValue as {text?: string}).text;
const achar = (id: string) => __instancias("Pressable").filter((p) => p.testID === id).at(-1);
const abrir = () => act(() => { (gatilho().onPress as () => void)(); });
const opcao = (rotulo: string) => {
  const lista = __instancias("FlatList").at(-1)!;
  const render = lista.renderItem as (x: {item: unknown; index: number}) => React.ReactElement<{children: React.ReactElement<{onPress: () => void}>}>;
  const item = (lista.data as {label: string}[]).find((i) => i.label === rotulo)!;
  act(() => { render({item, index: 0}).props.children.props.onPress(); });
};
const estilo = (v: unknown) => Object.assign({}, ...[v].flat(5).filter(Boolean));

beforeEach(() => { __limpar(); });

describe("leva 9 · Combobox", () => {
  it("com `defaultValue` o campo começa com a escolha e guarda a nova, sem estado no app", () => {
    const mudar = vi.fn();
    render(<Envolve><Combobox testID="c" items={FRUTAS} defaultValue={FRUTAS[0]} onValueChange={mudar} /></Envolve>);
    expect(escolhida()).toBe("Apple");
    abrir(); opcao("Pear");
    expect(mudar).toHaveBeenLastCalledWith(FRUTAS[1]);
    expect(escolhida()).toBe("Pear");
    act(() => { (__instancias("Pressable").filter((p) => p.testID === "c-limpar").at(-1)!.onPress as () => void)(); });
    expect(mudar).toHaveBeenLastCalledWith(null);
    expect(escolhida()).toBeUndefined();
  });

  it("sem `defaultValue` e sem `value`, o campo não guarda nada, como antes", () => {
    render(<Envolve><Combobox testID="c" items={FRUTAS} /></Envolve>);
    abrir(); opcao("Pear");
    expect(escolhida()).toBeUndefined();
  });

  it("com `value`, quem manda é o app", () => {
    render(<Envolve><Combobox testID="c" items={FRUTAS} value={null} defaultValue={FRUTAS[0]} /></Envolve>);
    expect(escolhida()).toBeUndefined();
    abrir(); opcao("Pear");
    expect(escolhida()).toBeUndefined();
  });

  it("`label` é escrito em cima e nomeia o gatilho; o `style` vai para o conjunto", () => {
    render(<Envolve><Combobox testID="c" items={FRUTAS} label="Fruit" style={{width: 200}} /></Envolve>);
    expect(gatilho().accessibilityLabel).toBe("Fruit");
    expect(__instancias("Text").some((t) => t.children === "Fruit")).toBe(true);
    expect(__instancias("View").filter((v) => estilo(v.style).width === 200)).toHaveLength(1);
  });

  it("dentro de um `Field`, o nome é o do `Field`", () => {
    render(<Envolve><Field label="Order"><Combobox testID="c" items={FRUTAS} label="Fruit" /></Field></Envolve>);
    expect(gatilho().accessibilityLabel).toBe("Order");
  });

  it("escolher apaga a frase do `Form errors`", () => {
    const erros = {fruta: "Pick one"};
    const Tela = () => (
      <Form errors={erros}><Field label="Fruit" name="fruta"><Combobox testID="c" items={FRUTAS} defaultValue={null} /></Field></Form>
    );
    const {container} = render(<Envolve><Tela /></Envolve>);
    expect(container.textContent).toContain("Pick one");
    abrir(); opcao("Pear");
    expect(container.textContent).not.toContain("Pick one");
  });
});

describe("leva 9 · SearchField", () => {
  const caixa = () => estilo(__instancias("View").filter((v) => v.testID === "s").at(-1)!.style);
  const campo = () => estilo(__instancias("TextInput").at(-1)!.style);
  it("sem `width`, a linha inteira, como antes", () => {
    render(<Envolve><SearchField testID="s" /></Envolve>);
    expect(caixa().width).toBe("100%");
    expect(campo().flexBasis).toBeUndefined();
  });
  it("`width` em rem vira pontos, e o campo não encolhe", () => {
    render(<Envolve><SearchField testID="s" width="20rem" /></Envolve>);
    expect(caixa()).toMatchObject({width: 320, flexGrow: 0, flexShrink: 0});
  });
  it("`width=\"auto\"` dá ao campo a própria largura", () => {
    render(<Envolve><SearchField testID="s" width="auto" /></Envolve>);
    expect(caixa().width).toBe("auto");
    expect(campo()).toMatchObject({flexGrow: 0, flexBasis: 160});
  });
  it("digitar apaga a frase do `Form errors`", () => {
    const erros = {busca: "Type a name"};
    const {container} = render(<Envolve><Form errors={erros}><Field label="Search" name="busca"><SearchField /></Field></Form></Envolve>);
    expect(container.textContent).toContain("Type a name");
    act(() => { (__instancias("TextInput").at(-1)!.onChangeText as (v: string) => void)("a"); });
    expect(container.textContent).not.toContain("Type a name");
  });
});
