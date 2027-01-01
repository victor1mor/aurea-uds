// A leva 9 (01/01/2027), sessão L: o `Form errors` e o `Field name` da web chegam ao celular. A frase que o app põe no
// `errors` aparece no campo daquele `name`, o pinta de inválido e o leitor de tela a lê; some quando a pessoa muda o
// valor e volta quando chega um objeto `errors` novo. Provado contra o defeito: com o `inputs.tsx` de antes (a 0.121.1),
// o `errors` não existia e cada bloco reprova.
import {act, fireEvent, render} from "@testing-library/react";
import {describe, expect, it} from "vitest";
import * as React from "react";
import {__instancias} from "./native-stubs/react-native";
import {AureaProvider, Checkbox, Field, Form, Input, RadioGroup, Select, Switch, criarRegistroDeIcones} from "../../packages/native/src/index.js";

const ICONES = criarRegistroDeIcones({});
const Envolve = ({children}: {children: React.ReactNode}) => <AureaProvider icons={ICONES}>{children}</AureaProvider>;
const ultimo = (prim: string) => { const i = __instancias(prim); return i[i.length - 1]; };
const dica = (prim: string) => ultimo(prim).accessibilityHint as string | undefined;
const digitar = async (texto: string) => { await act(async () => { (ultimo("TextInput").onChangeText as (v: string) => void)(texto); }); };
const tocar = async (papel: string, n = 0) => {
  const alvos = __instancias("Pressable").filter((p) => p.accessibilityRole === papel);
  await act(async () => { (alvos[alvos.length - 1 - n].onPress as () => void)(); });
};

describe("o Field com name mostra a frase do Form errors", () => {
  it("a frase na tela, na dica do leitor de tela, e o campo inválido", () => {
    const {container} = render(<Envolve><Form errors={{email: "Already taken."}}>
      <Field label="Email" name="email"><Input defaultValue="a@b.co" /></Field>
      <Field label="Name" name="nome"><Input /></Field>
    </Form></Envolve>);
    expect(container.textContent).toContain("Already taken.");
    const campos = __instancias("TextInput");
    expect(campos.find((c) => c.accessibilityLabel === "Email")!.accessibilityHint).toBe("Already taken.");
    expect(campos.find((c) => c.accessibilityLabel === "Email")!["aria-invalid"]).toBe(true);
    expect(campos.find((c) => c.accessibilityLabel === "Name")!["aria-invalid"]).toBeFalsy();
  });

  it("sem name, ou fora de um Form, nada muda", () => {
    const {container} = render(<Envolve>
      <Form errors={{email: "Already taken."}}><Field label="Email"><Input /></Field></Form>
      <Field label="Email" name="email"><Input /></Field>
    </Envolve>);
    expect(container.textContent).not.toContain("Already taken.");
    expect(__instancias("TextInput").every((c) => !c["aria-invalid"])).toBe(true);
  });

  it("várias frases, uma por linha, e o error do Field continua junto", () => {
    const {container} = render(<Envolve><Form errors={{s: ["Too short.", "Needs a number."]}}>
      <Field label="Password" name="s" error="Local rule."><Input secureTextEntry /></Field></Form></Envolve>);
    expect(container.textContent).toContain("• Too short.");
    expect(container.textContent).toContain("• Needs a number.");
    expect(container.textContent!.indexOf("Local rule.")).toBeLessThan(container.textContent!.indexOf("• Too short."));
    expect(dica("TextInput")).toBe("Local rule.. Too short.. Needs a number.");
  });
});

describe("a frase some quando a pessoa muda o valor, e volta com um errors novo", () => {
  function Tela({solto}: {solto?: boolean}) {
    const [v, setV] = React.useState("a@b.co");
    const [errors, setErrors] = React.useState<Record<string, string>>({email: "Taken."});
    return <Envolve><Form errors={errors}><Field label="Email" name="email">
      {solto ? <Input defaultValue="a@b.co" /> : <Input value={v} onChangeText={setV} />}</Field></Form>
      <Checkbox label="again" onChange={() => setErrors({email: "Taken."})} /></Envolve>;
  }
  for (const solto of [false, true]) {
    it(`campo ${solto ? "solto" : "controlado"}`, async () => {
      const {container} = render(<Tela solto={solto} />);
      expect(container.textContent).toContain("Taken.");
      await digitar("c@d.co");
      expect(dica("TextInput")).toBeUndefined();
      expect(__instancias("TextInput").at(-1)!["aria-invalid"]).toBe(false);
      await tocar("checkbox"); // o servidor responde de novo, com a mesma frase num objeto novo
      expect(dica("TextInput")).toBe("Taken.");
    });
  }
  it("o app que recusa a tecla (o value não muda) mantém a frase, como a web", async () => {
    render(<Envolve><Form errors={{e: "Bad."}}><Field label="E" name="e"><Input value="x" onChangeText={() => {}} /></Field></Form></Envolve>);
    await digitar("xy");
    expect(dica("TextInput")).toBe("Bad.");
  });
  it("o app que confere a cada tecla (errors novo junto com o valor) continua com a frase nova", async () => {
    function Confere() {
      const [v, setV] = React.useState("a");
      const errors = v.length < 3 ? {n: `Needs 3, has ${v.length}.`} : {};
      return <Envolve><Form errors={errors as Record<string, string>}><Field label="N" name="n">
        <Input value={v} onChangeText={setV} /></Field></Form></Envolve>;
    }
    render(<Confere />);
    await digitar("ab");
    expect(dica("TextInput")).toBe("Needs 3, has 2.");
    await digitar("abc");
    expect(dica("TextInput")).toBeUndefined();
  });
});

describe("a caixa, a chave, o grupo de rádio e o Select também limpam a frase", () => {
  it("Checkbox e Switch", async () => {
    render(<Envolve><Form errors={{a: "A.", b: "B."}}>
      <Field name="a" label="a"><Checkbox label="Accept" /></Field>
      <Field name="b" label="b"><Switch label="On" /></Field>
    </Form></Envolve>);
    await tocar("checkbox");
    await tocar("switch");
    const ultimas = (papel: string) => __instancias("Pressable").filter((p) => p.accessibilityRole === papel).at(-1)!.accessibilityHint;
    expect(ultimas("checkbox")).toBeUndefined();
    expect(ultimas("switch")).toBeUndefined();
  });
  it("RadioGroup: as marcas ficam de erro com a frase do Form, e não com o error do Field (como na web)", async () => {
    const vermelho = (p: Record<string, unknown>) => JSON.stringify(p.style ?? "").includes("data-aurea-invalid")
      || (p as {dataSet?: Record<string, unknown>}).dataSet?.aureaInvalid !== undefined;
    render(<Envolve><Form errors={{p: "Choose one."}}>
      <Field name="p"><RadioGroup label="Plan"><RadioGroup.Item value="a" label="A" /></RadioGroup></Field>
      <Field error="Local."><RadioGroup label="Other"><RadioGroup.Item value="b" label="B" /></RadioGroup></Field>
    </Form></Envolve>);
    const item = (nome: string) => __instancias("Pressable").filter((p) => p.accessibilityLabel === nome).at(-1)!;
    expect(vermelho(item("A"))).toBe(true);
    expect(vermelho(item("B"))).toBe(false);
    await act(async () => { (item("A").onPress as () => void)(); });
    expect(vermelho(item("A"))).toBe(false);
  });
  it("Select solto: escolher limpa", async () => {
    const {container} = render(<Envolve><Form errors={{c: "Pick."}}><Field name="c" label="C">
      <Select items={[{value: "1", label: "One"}]} /></Field></Form></Envolve>);
    expect(container.textContent).toContain("Pick.");
    await act(async () => { (__instancias("Pressable").find((p) => p.accessibilityRole === "button")!.onPress as () => void)(); });
    await tocar("menuitem");
    expect(__instancias("Pressable").filter((p) => p.accessibilityRole === "button").at(-1)!.accessibilityHint).toBeUndefined();
  });
});
