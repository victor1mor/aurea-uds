// O `value` ESCRITO DE NOVO A CADA DESENHO (item 9). O motor avisa "a escolha mudou" sempre que recebe OUTRO objeto ou
// OUTRA lista, mesmo com os mesmos valores — e a escolha "nova" apagava a frase de erro do servidor no `Form` sem ninguém
// ter escolhido nada. A comparação pelo `value` e a busca estão medidas no navegador, em
// `tests/visual/combobox-pelo-valor.spec.ts`.
import {render} from "@testing-library/react";
import {describe, expect, it} from "vitest";
import * as React from "react";
import {AureaProvider, Combobox, Field, Form, MultiCombobox} from "../../packages/react/src/index";

const OPCOES = [{value: "a", label: "Alfa"}, {value: "b", label: "Beta"}];
/** A resposta do servidor, guardada uma vez (um objeto novo a cada desenho traria a frase de volta sozinho). */
const ERROS = {um: "Server says no", varios: "Server says no"};
/** O app que escreve a escolha na linha: a cada desenho, um objeto e uma lista novos, com os mesmos valores. */
const UmaTela = ({volta}: {volta: number}) => <AureaProvider><Form errors={ERROS} data-volta={volta}>
  <Field label="One" name="um"><Combobox items={OPCOES} value={{value: "a", label: "Alfa"}} /></Field></Form></AureaProvider>;
const VariasTela = ({volta}: {volta: number}) => <AureaProvider><Form errors={ERROS} data-volta={volta}>
  <Field label="Many" name="varios"><MultiCombobox items={OPCOES} value={[{value: "a", label: "Alfa"}]} /></Field></Form></AureaProvider>;

describe("o mesmo valor escrito de novo não é uma escolha nova", () => {
  for (const [nome, Tela] of [["Combobox", UmaTela], ["MultiCombobox", VariasTela]] as const) {
    it(`${nome}: a frase de erro do servidor continua quando o app redesenha`, () => {
      const {rerender, container} = render(<Tela volta={0} />);
      expect(container.textContent).toContain("Server says no");
      rerender(<Tela volta={1} />);
      rerender(<Tela volta={2} />);
      expect(container.textContent).toContain("Server says no");
    });
  }
});
