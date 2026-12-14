// O AUR-017 (o DP-CAL-NATIVO, 14/12/2026). No navegador, a DATA do `DatePicker` do nativo abria o calendário do
// NAVEGADOR, por um `<input type="date">` invisível por cima do gatilho (o E16): duas paradas de Tab no mesmo controle, e a
// do campo sem foco à vista (opacidade 0). A ordem do Victor (12/12/2026): *"eu quero nosso próprio"*; e (13/12/2026)
// *"Só no navegador"* — no celular continua o diálogo do Android e do iPhone.
// Agora o gatilho é a parada de Tab (um botão, que abre uma janela), e ela abre o calendário da Aurea (`calendario.tsx`) na
// janela presa ao gatilho (a do `Popover`). Aqui se prova o CONTRATO com os dublês do React Native (o que a peça passa aos
// primitivos); o teclado, o foco à vista e o clique de verdade se provam no navegador (`nativo-calendario.spec.ts`).
// Provado contra o defeito: com o `sistema.tsx` da 0.115.1, todos os testes do navegador reprovam (há o campo de data, o
// gatilho não é botão e nada abre).
import {render, act} from "@testing-library/react";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import * as React from "react";
import {__definirPlataforma, __instancias} from "./native-stubs/react-native";
import {__aberturas, __limparSeletor} from "./native-stubs/datetimepicker";
import {AureaProvider, Field, criarRegistroDeIcones} from "../../packages/native/src/index.js";
import {DatePicker} from "../../packages/native/src/sistema.js";

const Glifo = () => null;
const ICONES = criarRegistroDeIcones({"calendar": Glifo, "caret-left": Glifo, "caret-right": Glifo});
const Envolve = ({children}: {children: React.ReactNode}) => <AureaProvider theme="dark" icons={ICONES}>{children}</AureaProvider>;
const ultimo = (testID: string) => __instancias("Pressable").filter((p) => p.testID === testID).at(-1)!;
const toque = {nativeEvent: {pageX: 10, pageY: 10}};
const abrir = (testID = "d") => act(() => { (ultimo(testID).onPress as (e: unknown) => void)(toque); });
/** O dia da grade, pelo `testID` que a grade dá a cada dia: `<testID>-grade-dia-AAAA-M-D`. */
const dia = (a: number, m: number, d: number, testID = "d") => ultimo(`${testID}-grade-dia-${a}-${m}-${d}`);

beforeEach(() => { __limparSeletor(); __definirPlataforma("web"); });
afterEach(() => { __definirPlataforma("android"); });

describe("AUR-017 · no navegador, a data abre o calendário da Aurea", () => {
  it("não há campo do navegador: o gatilho é UM botão, na ordem do Tab, que abre uma janela", () => {
    const {container} = render(<Envolve><DatePicker testID="d" /></Envolve>);
    expect(container.querySelector("input"), "nenhum campo do navegador por cima").toBeNull();
    const g = ultimo("d");
    expect(g.role).toBe("button");
    expect(g.focusable, "uma parada de Tab: o próprio gatilho").not.toBe(false);
    expect(g["aria-haspopup"]).toBe("dialog");
    expect(g["aria-expanded"]).toBe(false);
    expect(typeof g.onPress).toBe("function");
  });

  it("o toque abre a janela com a grade do mês do valor; o dia escolhido vem marcado", () => {
    render(<Envolve><DatePicker testID="d" value={new Date(2026, 9, 23, 14, 30)} /></Envolve>);
    expect(__instancias("View").some((v) => v.role === "grid"), "fechado, sem grade").toBe(false);
    abrir();
    expect(ultimo("d")["aria-expanded"]).toBe(true);
    const grade = __instancias("View").filter((v) => v.role === "grid").at(-1)!;
    expect(String(grade["aria-label"])).toMatch(/2026/);
    expect(dia(2026, 10, 23).focusable, "o escolhido é a parada de Tab da grade").toBe(true);
    expect(dia(2026, 10, 22).focusable).toBe(false);
    // e o `tabIndex` explícito: no navegador, o `react-native-web` não tira do Tab só pelo `focusable={false}` (medido:
    // os 42 dias ficavam no Tab)
    expect(dia(2026, 10, 23).tabIndex).toBe(0);
    expect(dia(2026, 10, 22).tabIndex).toBe(-1);
    const celula = __instancias("View").filter((v) => v.role === "gridcell" && v["aria-selected"] === true);
    expect(celula.length, "um dia escolhido").toBeGreaterThan(0);
    expect(__aberturas, "o seletor da biblioteca não entra no navegador").toHaveLength(0);
  });

  it("escolher um dia chama onChange com ele, mantendo a hora do valor, e fecha a janela", () => {
    const mudar = vi.fn();
    render(<Envolve><DatePicker testID="d" value={new Date(2026, 9, 23, 14, 30)} onChange={mudar} /></Envolve>);
    abrir();
    act(() => { (dia(2026, 10, 5).onPress as () => void)(); });
    expect(mudar).toHaveBeenCalledTimes(1);
    const d: Date = mudar.mock.calls[0][0];
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()]).toEqual([2026, 9, 5, 14, 30]);
    expect(ultimo("d")["aria-expanded"], "a janela fechou").toBe(false);
  });

  it("o mínimo e o máximo desativam os dias de fora e as setas no limite", () => {
    render(<Envolve><DatePicker testID="d" value={new Date(2026, 9, 24)}
      minimumDate={new Date(2026, 9, 24)} maximumDate={new Date(2026, 10, 30)} /></Envolve>);
    abrir();
    expect(dia(2026, 10, 23).disabled, "antes do mínimo").toBe(true);
    expect(dia(2026, 10, 24).disabled, "o mínimo").toBe(false);
    expect(ultimo("d-grade-anterior").disabled, "sem mês antes do mínimo").toBe(true);
    expect(ultimo("d-grade-seguinte").disabled, "o mês do máximo ainda vem").toBe(false);
    act(() => { (ultimo("d-grade-seguinte").onPress as () => void)(); });
    expect(dia(2026, 11, 30).disabled, "o máximo").toBe(false);
    expect(dia(2026, 12, 1).disabled, "depois do máximo").toBe(true);
    expect(ultimo("d-grade-seguinte").disabled, "sem mês depois do máximo").toBe(true);
  });

  it("o nome e o erro vêm do Field; inativo não abre; inválido é anunciado", () => {
    render(<Envolve><Field label="Validade da CNH" error="Data vencida"><DatePicker testID="d" value={new Date(2026, 9, 23)} /></Field></Envolve>);
    const g = ultimo("d");
    expect(String(g.accessibilityLabel)).toMatch(/^Validade da CNH, /);
    expect(g["aria-invalid"]).toBe(true);
    expect(g.accessibilityHint, "o erro do Field chega ao leitor de tela").toBe("Data vencida");
    render(<Envolve><DatePicker testID="x" disabled /></Envolve>);
    expect(ultimo("x").disabled).toBe(true);
  });

  // A hora (o Victor, 14/12/2026: *"Seletor da Aurea"*): o mesmo gatilho abre o seletor de hora da Aurea (\`relogio.tsx\`).
  it("mode=time: o gatilho é um botão que abre o seletor; a hora escolhida guarda o dia; o minuto fecha", () => {
    const mudar = vi.fn();
    const {container} = render(<Envolve><DatePicker testID="d" mode="time" value={new Date(2026, 8, 8, 9, 30)} onChange={mudar} /></Envolve>);
    expect(container.querySelector("input"), "nenhum campo do navegador").toBeNull();
    expect(ultimo("d").role).toBe("button");
    expect(ultimo("d")["aria-haspopup"]).toBe("dialog");
    abrir();
    const listas = __instancias("View").filter((v) => v.role === "listbox");
    expect(listas.length, "a hora e o minuto (e AM/PM no relógio de 12 horas)").toBeGreaterThanOrEqual(2);
    // a hora escolhida (9) é a parada de Tab da coluna dela, marcada
    const hora9 = ultimo("d-horas-hora-9");
    expect(hora9["aria-selected"]).toBe(true);
    expect(hora9.focusable).toBe(true);
    expect(hora9.tabIndex).toBe(0);
    expect(ultimo("d-horas-hora-8").tabIndex, "uma parada de Tab por coluna").toBe(-1);
    // escolher a hora 10 (de manhã, como o valor): o valor muda e a janela fica aberta
    act(() => { (ultimo("d-horas-hora-10").onPress as () => void)(); });
    expect(mudar).toHaveBeenCalledTimes(1);
    let d: Date = mudar.mock.calls[0][0];
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()]).toEqual([2026, 8, 8, 10, 30]);
    expect(ultimo("d")["aria-expanded"], "a hora não fecha").toBe(true);
    // o minuto muda e fecha
    act(() => { (ultimo("d-horas-minuto-45").onPress as () => void)(); });
    d = mudar.mock.calls[1][0];
    expect([d.getDate(), d.getHours(), d.getMinutes()]).toEqual([8, 9, 45]);
    expect(ultimo("d")["aria-expanded"], "o minuto fecha").toBe(false);
  });

  it("mode=time: o minuto do valor fora dos 5 em 5 também aparece, escolhido", () => {
    render(<Envolve><DatePicker testID="d" mode="time" value={new Date(2026, 8, 8, 9, 32)} /></Envolve>);
    abrir();
    expect(ultimo("d-horas-minuto-32")["aria-selected"]).toBe(true);
    expect(ultimo("d-horas-minuto-30")["aria-selected"]).toBe(false);
  });
});
