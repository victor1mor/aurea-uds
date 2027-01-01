// Leva 9 (01/01/2027) — o `DatePicker` do nativo ganha o que só a web tinha: o INTERVALO (`range`), o `defaultValue` e a
// língua (`locale`). No aparelho o diálogo do sistema escolhe um dia só, então o intervalo abre o calendário da Aurea.
// Aqui se prova o contrato com os dublês do React Native; o desenho e o clique, no navegador (`nativo-leva9-valores.spec.ts`).
import {render, act} from "@testing-library/react";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import * as React from "react";
import {__definirPlataforma, __instancias, __limparInstancias} from "./native-stubs/react-native";
import {__aberturas, __limparSeletor} from "./native-stubs/datetimepicker";
import {AureaProvider, Field, criarRegistroDeIcones} from "../../packages/native/src/index.js";
import {DatePicker, type DateRange} from "../../packages/native/src/sistema.js";

const Glifo = () => null;
const ICONES = criarRegistroDeIcones({"calendar": Glifo, "caret-left": Glifo, "caret-right": Glifo});
const Envolve = ({children}: {children: React.ReactNode}) => <AureaProvider theme="dark" icons={ICONES}>{children}</AureaProvider>;
const ultimo = (testID: string) => __instancias("Pressable").filter((p) => p.testID === testID).at(-1)!;
const toque = {nativeEvent: {pageX: 10, pageY: 10}};
const abrir = (testID = "d") => act(() => { (ultimo(testID).onPress as (e: unknown) => void)(toque); });
const dia = (a: number, m: number, d: number) => ultimo(`d-grade-dia-${a}-${m}-${d}`);
const tocarDia = (a: number, m: number, d: number) => act(() => { (dia(a, m, d).onPress as () => void)(); });
const aberto = () => ultimo("d").accessibilityState as {expanded?: boolean};
const textos = () => __instancias("Text").map((t) => (typeof t.children === "string" ? t.children : "")).filter(Boolean);
const curta = (d: Date) => d.toLocaleDateString("en-GB", {day: "numeric", month: "short", year: "numeric"});
const dm = (d?: Date) => d && `${d.getMonth() + 1}-${d.getDate()}`;
const pontas = (r?: DateRange) => [dm(r?.from), dm(r?.to)];

beforeEach(() => { __limparSeletor(); __limparInstancias?.(); __definirPlataforma("android"); });
afterEach(() => { __definirPlataforma("android"); });

describe("leva 9 · DatePicker range no aparelho", () => {
  it("o toque abre o calendário da Aurea, e não o diálogo do sistema (que escolhe um dia só)", () => {
    render(<Envolve><DatePicker testID="d" range defaultValue={{from: new Date(2026, 9, 5), to: new Date(2026, 9, 9)}} /></Envolve>);
    expect(__instancias("View").some((v) => v.role === "grid"), "fechado, sem grade").toBe(false);
    abrir();
    expect(__aberturas).toHaveLength(0);
    expect(__instancias("View").some((v) => v.role === "grid")).toBe(true);
    expect(aberto().expanded).toBe(true);
    // as pontas e o meio vêm marcados como escolhidos, e o leitor de tela do aparelho ouve "selecionado"
    for (const d of [5, 7, 9]) expect((dia(2026, 10, d).accessibilityState as {selected?: boolean}).selected, `dia ${d}`).toBe(true);
    expect((dia(2026, 10, 10).accessibilityState as {selected?: boolean}).selected).toBe(false);
  });

  it("dois toques fazem o intervalo em qualquer ordem, e o segundo fecha", () => {
    const mudar = vi.fn();
    render(<Envolve><DatePicker testID="d" range defaultValue={{from: new Date(2026, 9, 1), to: new Date(2026, 9, 3)}}
      onValueChange={mudar} format={curta} /></Envolve>);
    abrir();
    tocarDia(2026, 10, 20);
    // o primeiro toque começa um intervalo NOVO (não estica o de antes)
    expect(pontas(mudar.mock.calls[0][0])).toEqual(["10-20", undefined]);
    expect(aberto().expanded).toBe(true);
    tocarDia(2026, 10, 15);
    expect(pontas(mudar.mock.calls[1][0])).toEqual(["10-15", "10-20"]);
    expect(aberto().expanded).toBe(false);
    expect(textos()).toContain(`${curta(new Date(2026, 9, 15))} – ${curta(new Date(2026, 9, 20))}`);
  });

  it("o app que controla e ainda não respondeu ao primeiro toque não desfaz a segunda ponta", () => {
    const mudar = vi.fn();
    // o app guarda o intervalo antigo: o segundo toque tem de juntar com o primeiro desta abertura, e não com o antigo
    render(<Envolve><DatePicker testID="d" range value={{from: new Date(2026, 9, 1), to: new Date(2026, 9, 3)}}
      onValueChange={mudar} /></Envolve>);
    abrir();
    tocarDia(2026, 10, 12);
    tocarDia(2026, 10, 14);
    expect(pontas(mudar.mock.calls.at(-1)![0])).toEqual(["10-12", "10-14"]);
  });

  it("fechar sem a segunda ponta: a abertura seguinte começa um intervalo novo", () => {
    const mudar = vi.fn();
    render(<Envolve><DatePicker testID="d" range defaultValue={null} onValueChange={mudar} /></Envolve>);
    abrir();
    tocarDia(new Date().getFullYear(), new Date().getMonth() + 1, 3);
    const fechar = __instancias("Modal").at(-1)!.onRequestClose as () => void;
    act(() => fechar());
    abrir();
    tocarDia(new Date().getFullYear(), new Date().getMonth() + 1, 8);
    expect((mudar.mock.calls.at(-1)![0] as DateRange).to, "é a primeira ponta de novo").toBeUndefined();
  });

  it("vazio, o gatilho pede o período; o onChange antigo continua valendo", () => {
    const antigo = vi.fn();
    render(<Envolve><DatePicker testID="d" range onChange={antigo} /></Envolve>);
    expect(textos()).toContain("Pick a date range");
    abrir();
    tocarDia(new Date().getFullYear(), new Date().getMonth() + 1, 3);
    expect(antigo).toHaveBeenCalledTimes(1);
  });

  it("dentro de um Field com erro, o gatilho tem o contorno de erro e o nome do campo", () => {
    render(<Envolve><Field label="Stay" error="Pick both days."><DatePicker testID="d" range /></Field></Envolve>);
    expect(ultimo("d").accessibilityLabel).toBe("Stay");
    expect(ultimo("d").accessibilityHint).toBe("Pick both days.");
  });

  it("os dias e as setas têm o tamanho do toque no aparelho (a largura do dublê é folgada)", () => {
    render(<Envolve><DatePicker testID="d" range /></Envolve>);
    abrir();
    const hoje = new Date();
    const estilo = [dia(hoje.getFullYear(), hoje.getMonth() + 1, hoje.getDate()).style] as unknown[];
    const achatado = Object.assign({}, ...estilo.flat(5).filter(Boolean));
    expect(achatado.width).toBeGreaterThan(36);
    expect(achatado.height).toBe(achatado.width);
  });
});

describe("leva 9 · DatePicker defaultValue e locale", () => {
  it("sem defaultValue e sem value, a peça não guarda a escolha (como antes)", () => {
    __definirPlataforma("web");
    const mudar = vi.fn();
    render(<Envolve><DatePicker testID="d" onValueChange={mudar} format={curta} /></Envolve>);
    abrir();
    const h = new Date();
    tocarDia(h.getFullYear(), h.getMonth() + 1, 3);
    expect(mudar).toHaveBeenCalledTimes(1);
    expect(textos()).toContain("Pick a date");
  });

  it("com defaultValue, a peça começa nele e guarda a escolha", () => {
    __definirPlataforma("web");
    render(<Envolve><DatePicker testID="d" defaultValue={new Date(2026, 9, 23)} format={curta} /></Envolve>);
    expect(textos()).toContain(curta(new Date(2026, 9, 23)));
    abrir();
    tocarDia(2026, 10, 5);
    expect(textos()).toContain(curta(new Date(2026, 9, 5)));
  });

  it("no iPhone e no Android, o diálogo do sistema também escolhe e a peça guarda (solta)", () => {
    const mudar = vi.fn();
    render(<Envolve><DatePicker testID="d" defaultValue={new Date(2026, 9, 23)} onValueChange={mudar} format={curta} /></Envolve>);
    abrir();
    act(() => __aberturas.at(-1)!.onChange({type: "set"}, new Date(2026, 9, 7)));
    expect(textos()).toContain(curta(new Date(2026, 9, 7)));
  });

  it("o app que controlou e manda undefined limpa", () => {
    const {rerender} = render(<Envolve><DatePicker testID="d" defaultValue={null} value={new Date(2026, 9, 23)} format={curta} /></Envolve>);
    rerender(<Envolve><DatePicker testID="d" defaultValue={null} value={undefined} format={curta} /></Envolve>);
    expect(textos().at(-1)).toBe("Pick a date");
  });

  it("locale: o gatilho escreve a data na língua, e aceita o objeto da web", () => {
    render(<Envolve><DatePicker testID="d" value={new Date(2026, 9, 23)} locale={{code: "pt-BR"}} /></Envolve>);
    expect(textos()).toContain(new Date(2026, 9, 23).toLocaleDateString("pt-BR", {day: "numeric", month: "short", year: "numeric"}));
  });

  it("locale com weekStartsOn: a semana do calendário começa nesse dia", () => {
    __definirPlataforma("web");
    render(<Envolve><DatePicker testID="d" value={new Date(2026, 9, 23)} locale={{code: "en-GB", options: {weekStartsOn: 1}}} /></Envolve>);
    abrir();
    const colunas = __instancias("View").filter((v) => v.role === "columnheader").map((v) => v["aria-label"]);
    expect(colunas[0]).toBe("Monday");
  });
});
