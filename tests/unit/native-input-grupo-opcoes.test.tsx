// A leva 9 (01/01/2027), sessão L: `width` no `InputGroup` e `side`/`layout` no `InputGroupAddon` do celular. Provado
// contra o defeito: com o `inputs.tsx` de antes, a largura é a linha inteira e o encaixe fica onde o JSX o pôs.
import {render} from "@testing-library/react";
import {describe, expect, it} from "vitest";
import * as React from "react";
import {__instancias, StyleSheet} from "./native-stubs/react-native";
import {AureaProvider, Input, InputGroup, InputGroupAddon, Text, criarRegistroDeIcones, resolverTokens} from "../../packages/native/src/index.js";

const t = resolverTokens("dark", "comfortable");
const ICONES = criarRegistroDeIcones({});
const Envolve = ({children}: {children: React.ReactNode}) => <AureaProvider theme="dark" icons={ICONES}>{children}</AureaProvider>;
const estilo = (p: Record<string, unknown>) => (StyleSheet.flatten(p.style as never) ?? {}) as Record<string, unknown>;
const grupo = () => __instancias("View").map(estilo).filter((e) => e.borderColor === "transparent" && e.minWidth === 0).at(-1)!;
const campo = () => __instancias("TextInput").at(-1)!;

describe("InputGroup width", () => {
  it("em pontos e porcentagem; sem ela, a linha inteira", () => {
    render(<Envolve><InputGroup width={200}><Input /></InputGroup></Envolve>);
    expect(grupo().width).toBe(200);
    expect(grupo().flexGrow).toBe(0);
    render(<Envolve><InputGroup width="50%"><Input /></InputGroup></Envolve>);
    expect(grupo().width).toBe("50%");
    render(<Envolve><InputGroup><Input /></InputGroup></Envolve>);
    expect(grupo().width).toBe("100%");
    expect(grupo().flexGrow).toBeUndefined();
  });
});

describe("InputGroupAddon side", () => {
  const texto = (el: React.ReactElement) => render(<Envolve>{el}</Envolve>).container;
  it("leva o encaixe para a ponta pedida, mesmo escrito do outro lado", () => {
    const c = texto(<InputGroup><InputGroupAddon side="end"><Text>fim</Text></InputGroupAddon><Input />
      <InputGroupAddon side="start"><Text>começo</Text></InputGroupAddon></InputGroup>);
    expect(c.textContent).toBe("começofim");
  });
  it("sem ele, a ordem do JSX", () => {
    const c = texto(<InputGroup><InputGroupAddon><Text>um</Text></InputGroupAddon><Input />
      <InputGroupAddon><Text>dois</Text></InputGroupAddon></InputGroup>);
    expect(c.textContent).toBe("umdois");
  });
});

describe("InputGroupAddon layout block", () => {
  it("o grupo vira coluna no canto do cartão, sem altura fixa, e o start vai em cima e o end embaixo", () => {
    const {container} = render(<Envolve><InputGroup>
      <InputGroupAddon side="end" layout="block"><Text>embaixo</Text></InputGroupAddon>
      <InputGroupAddon><Text>antes</Text></InputGroupAddon>
      <Input />
      <InputGroupAddon layout="block" side="start"><Text>em cima</Text></InputGroupAddon>
    </InputGroup></Envolve>);
    expect(container.textContent).toBe("em cimaantesembaixo");
    const g = grupo();
    expect(g.flexDirection).toBe("column");
    // nenhuma camada do estilo pode trazer `height`: um `undefined` por cima não a apaga no `react-native-web`
    const camadas = (__instancias("View").filter((p) => estilo(p).flexDirection === "column" && estilo(p).borderColor === "transparent").at(-1)!.style as unknown[])
      .flat(3).filter(Boolean) as Array<Record<string, unknown>>;
    expect(camadas.some((c) => "height" in c)).toBe(false);
    expect(g.borderRadius).toBe(t.size.radiusCard);
    expect(g.paddingTop).toBe(t.size.space2 - t.size.borderWidth);
    expect(campo().editable).not.toBe(false);
  });
  it("sem bloco, o grupo é o de antes: linha com a altura do tamanho", () => {
    render(<Envolve><InputGroup><InputGroupAddon><Text>a</Text></InputGroupAddon><Input /></InputGroup></Envolve>);
    expect(grupo().flexDirection).toBe("row");
    expect(grupo().height).toBeGreaterThan(0);
  });
});
