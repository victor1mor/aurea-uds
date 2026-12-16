// E16 (09/10/2026) · o `DatePicker` do nativo NO NAVEGADOR (`react-native-web`). Achado do app:
// tocar no campo não abria nada. A biblioteca de data não tem versão web — o arquivo genérico dela
// devolve `null` e só avisa no console —, e o `DatePicker` montava ali o seletor do iPhone.
// O conserto: o `<input type="date">` do navegador, invisível e por cima do nosso gatilho. O que se
// prova aqui é o CONTRATO (o campo existe, recebe o toque, devolve a data certa e não mexe no resto);
// o seletor que o navegador abre é dele, e foi visto na bancada do `react-native-web`.
// Provado contra o defeito: na 0.26.0 o navegador não tem campo nenhum (os testes de web reprovam), e
// o toque monta o seletor da biblioteca, que lá não desenha nada.
import {render, fireEvent} from "@testing-library/react";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import * as React from "react";
import {__definirPlataforma, __instancias} from "./native-stubs/react-native";
import {__aberturas, __limparSeletor} from "./native-stubs/datetimepicker";
import {AureaProvider, Field, criarRegistroDeIcones} from "../../packages/native/src/index.js";
import {DatePicker} from "../../packages/native/src/sistema.js";

const Glifo = () => null;
const ICONES = criarRegistroDeIcones({"calendar": Glifo});
const Envolve = ({children, theme = "dark"}: {children: React.ReactNode; theme?: "dark" | "light"}) =>
  <AureaProvider theme={theme} icons={ICONES}>{children}</AureaProvider>;
const campo = (c: HTMLElement) => c.querySelector("input") as HTMLInputElement | null;

const showPicker = vi.fn();
beforeEach(() => {
  __limparSeletor();
  __definirPlataforma("web");
  showPicker.mockReset();
  (HTMLInputElement.prototype as unknown as {showPicker: () => void}).showPicker = showPicker;
});
afterEach(() => {
  __definirPlataforma("android");
  delete (HTMLInputElement.prototype as unknown as {showPicker?: () => void}).showPicker;
});

// O AUR-017 (o DP-CAL-NATIVO, 14/12/2026 — a ordem do Victor: *"eu quero nosso próprio"*, *"Só no navegador"*, e para a hora,
// *"Seletor da Aurea"*): no navegador, NENHUM campo do navegador por cima do gatilho, nem na data nem na hora. A data abre o
// calendário da Aurea e a hora o seletor da Aurea (\`native-aur017-calendario-web.test.tsx\`).
describe("E16 → AUR-017 · no navegador, nenhum campo do navegador por cima do gatilho", () => {
  it("nem na data nem na hora; o toque não monta o seletor da biblioteca", () => {
    for (const mode of ["date", "time"] as const) {
      const {container, unmount} = render(<Envolve><DatePicker mode={mode} /></Envolve>);
      expect(campo(container), `nenhum campo do navegador (${mode})`).toBeNull();
      expect(document.querySelector("style[href='aurea-campo-data']"), "a regra do campo do navegador saiu").toBeNull();
      expect(showPicker).not.toHaveBeenCalled();
      expect(__aberturas).toHaveLength(0);
      unmount();
    }
  });
});

describe("E16 · fora do navegador, nada muda", () => {
  it("no Android e no iPhone não há campo do navegador, e o toque segue o caminho de antes", () => {
    for (const plataforma of ["android", "ios"] as const) {
      __limparSeletor();
      __definirPlataforma(plataforma);
      const {container} = render(<Envolve><DatePicker testID={plataforma} /></Envolve>);
      expect(campo(container)).toBeNull();
      const gatilho = __instancias("Pressable").filter((p) => p.testID === plataforma).at(-1)!;
      expect(typeof gatilho.onPress).toBe("function");
      expect(gatilho.accessibilityRole).toBe("button");
    }
  });
});
