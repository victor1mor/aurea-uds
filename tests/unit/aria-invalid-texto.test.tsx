// A reauditoria da Codex da 0.115.1 (14/12/2026), seção 5: o tipo do `aria-invalid` do `DatePicker`, do `Combobox` e do
// `MultiCombobox` aceita o TEXTO (`"true"`/`"false"`, o que as bibliotecas de formulário costumam mandar) além do booleano,
// e nenhuma prova recebia o texto. Esta prova:
//   1. confere que o valor chega à peça como TEXTO (o tipo do que se passou) — antes de qualquer conversão;
//   2. confere que o texto vira, no DOM, EXATAMENTE o mesmo que o booleano: `"true"` = `true` (o campo inválido, que a
//      regra vermelha `[aria-invalid="true"]` do core pinta) e `"false"` = `false` (o campo válido);
//   3. confere que a regra do core que pinta o erro existe para o mesmo atributo que o DOM recebe.
// Provado contra o defeito (14/12/2026): com as três peças trocadas à mão para lerem só o booleano (`=== true`), o texto
// "true" sai válido e os três testes de `"true"` reprovam.
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {render} from "@testing-library/react";
import {AureaProvider, Combobox, MultiCombobox} from "../../packages/react/src/index";
import {DatePicker} from "../../packages/react/src/calendar";

type Valor = true | false | "true" | "false" | undefined;
const itens = [{value: "br", label: "Brazil"}, {value: "pt", label: "Portugal"}];

const PECAS: Array<[string, (v: Valor) => React.ReactElement<Record<string, unknown>>, string]> = [
  ["DatePicker", (v) => <DatePicker aria-label="Date" aria-invalid={v} />, "button"],
  ["Combobox", (v) => <Combobox aria-label="Country" items={itens} aria-invalid={v} />, "input"],
  ["MultiCombobox", (v) => <MultiCombobox aria-label="Countries" items={itens} aria-invalid={v} />, "input"],
];

/** O atributo `aria-invalid` do controle que recebe o foco (o gatilho ou o campo de busca). */
function atributo(el: React.ReactElement, seletor: string) {
  const {container, unmount} = render(<AureaProvider><main>{el}</main></AureaProvider>);
  const alvo = container.querySelector(seletor === "button" ? "button" : "input[role='combobox']");
  expect(alvo, "o controle existe").not.toBeNull();
  const v = alvo!.getAttribute("aria-invalid");
  unmount();
  return v;
}

describe("aria-invalid em texto chega igual ao booleano", () => {
  test.each(PECAS)("%s recebe o TEXTO, e não um booleano já convertido", (_n, peca) => {
    expect(typeof peca("true").props["aria-invalid"]).toBe("string");
    expect(typeof peca(true).props["aria-invalid"]).toBe("boolean");
  });

  test.each(PECAS)('%s: "true" é inválido, como true', (_n, peca, sel) => {
    const texto = atributo(peca("true"), sel);
    expect(texto).toBe("true");
    expect(texto).toBe(atributo(peca(true), sel));
  });

  test.each(PECAS)('%s: "false" é válido, como false e como sem nada', (_n, peca, sel) => {
    const texto = atributo(peca("false"), sel);
    expect(texto === null || texto === "false").toBe(true);
    expect(atributo(peca(false), sel) === null || atributo(peca(false), sel) === "false").toBe(true);
    expect(atributo(peca(undefined), sel)).toBeNull();
  });

  test("a regra vermelha do core lê o mesmo atributo que o DOM recebe", () => {
    const css = readFileSync(join(process.cwd(), "packages/core/src/aurea.css"), "utf8");
    // o gatilho do DatePicker é um `.select`; o Combobox, um `.input`; o MultiCombobox, a caixa `.combobox-multi`
    expect(css).toMatch(/\.select\[aria-invalid="true"\]/);
    expect(css).toMatch(/\.input\[aria-invalid="true"\]/);
    expect(css).toMatch(/\.combobox-multi:has\(\[aria-invalid="true"\]/);
  });
});
