// Leva 9 (01/01/2027) — o `NumberField` do nativo ganha a alça de arrasto da web (`scrubbable`, `scrubDirection`).
// O dublê do React Native guarda a configuração do gesto, e o teste move o dedo à mão; o desenho, no navegador.
import {render, act} from "@testing-library/react";
import {beforeEach, describe, expect, it, vi} from "vitest";
import * as React from "react";
import {__instancias, __limpar, __ultimoGesto} from "./native-stubs/react-native";
import {AureaProvider, NumberField, criarRegistroDeIcones} from "../../packages/native/src/index.js";

const Glifo = () => null;
const ICONES = criarRegistroDeIcones({"plus": Glifo, "minus": Glifo, "dots-six-vertical": Glifo});
const Envolve = ({children}: {children: React.ReactNode}) => <AureaProvider icons={ICONES}>{children}</AureaProvider>;
const alca = () => __instancias("View").filter((v) => v.testID === "n-alca").at(-1);
const campo = () => __instancias("TextInput").at(-1)!;
const g = (dx: number, dy: number) => ({dx, dy, vx: 0, vy: 0});
const mover = (passos: [number, number][]) => act(() => {
  const c = __ultimoGesto()!;
  c.onPanResponderGrant({}, g(0, 0));
  for (const [x, y] of passos) c.onPanResponderMove({}, g(x, y));
  c.onPanResponderRelease({}, g(0, 0));
});

beforeEach(() => { __limpar(); });

describe("leva 9 · NumberField com a alça", () => {
  it("sem `scrubbable` não há alça", () => {
    render(<Envolve><NumberField testID="n" label="Q" defaultValue={5} /></Envolve>);
    expect(alca()).toBeUndefined();
  });

  it("arrastar para a direita soma e para a esquerda tira, como na web (a cada 2, o tanto que o dedo andou)", () => {
    const mudar = vi.fn();
    render(<Envolve><NumberField testID="n" label="Q" defaultValue={50} step={2} scrubbable onValueChange={mudar} /></Envolve>);
    expect(alca()!.accessibilityElementsHidden).toBe(true);
    mover([[1, 0]]);
    expect(mudar, "1 ainda não passa do limiar").not.toHaveBeenCalled();
    // dois movimentos no mesmo quadro somam os dois, sem perder o primeiro
    mover([[3, 0], [6, 0]]);
    expect(mudar.mock.calls.map((c) => c[0])).toEqual([56, 62]);
    expect(campo().value).toBe("62");
    mover([[-10, 0]]);
    expect(mudar.mock.calls.at(-1)![0]).toBe(42);
  });

  it("`vertical`: para cima soma; `min` e `max` prendem", () => {
    const mudar = vi.fn();
    render(<Envolve><NumberField testID="n" label="Q" defaultValue={8} min={0} max={10} scrubbable
      scrubDirection="vertical" onValueChange={mudar} /></Envolve>);
    mover([[100, -5]]);
    expect(mudar.mock.calls.at(-1)![0]).toBe(10);
    mover([[0, 50]]);
    expect(mudar.mock.calls.at(-1)![0]).toBe(0);
  });

  it("desativado não começa o gesto; só de leitura não mostra a alça", () => {
    render(<Envolve><NumberField testID="n" label="Q" value={1} disabled scrubbable /></Envolve>);
    expect(__ultimoGesto()!.onStartShouldSetPanResponder({}, g(0, 0))).toBe(false);
    __limpar();
    render(<Envolve><NumberField testID="n" label="Q" value={1} readOnly scrubbable /></Envolve>);
    expect(alca()).toBeUndefined();
  });
});
