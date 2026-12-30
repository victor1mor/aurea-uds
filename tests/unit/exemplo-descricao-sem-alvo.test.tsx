// AUR-020 (a reauditoria da Codex da 0.115.1, 14/12/2026): na faixa de filtro do `DatePicker`, o campo "To" apontava
// `aria-describedby="dates-error"` SEMPRE, e a frase só existe enquanto o fim vem antes do começo. Com "Any date" ligado
// ou a data corrigida, a referência ficava solta (o leitor de tela não tem o que ler, e o validador de acessibilidade
// reprova a referência). A mesma causa estava nos exemplos de erro do `Combobox` e do `MultiCombobox` (antes do envio).
// Agora o `aria-describedby` só existe junto com a frase. Esta prova:
//   1. percorre os três exemplos VIVOS, com clique de verdade, e confere em cada passo que todo id citado existe;
//   2. lê o CÓDIGO de todo exemplo do catálogo (o que o Copy entrega): uma frase de erro que só aparece num ramo
//      (`{x && <… id="y">}`) não pode ser citada por um `aria-describedby="y"` fixo.
// Provado contra o defeito: com os exemplos da 0.115.1, reprovam os três exemplos vivos e a leitura do código.
import {readdirSync, readFileSync} from "node:fs";
import {join} from "node:path";
import {act, fireEvent, render, screen, within} from "@testing-library/react";
// @ts-expect-error — o mesmo pacote MONTADO que os exemplos importam (um provedor só)
import {AureaProvider} from "../../packages/react/dist/index.js";
// @ts-expect-error — módulo .mjs sem tipos
import datePicker from "../../apps/catalog/content/DatePicker.mjs";
// @ts-expect-error — módulo .mjs sem tipos
import {PaisObrigatorio, AssuntosObrigatorios} from "../../apps/catalog/content/_campos-vivos.mjs";

type Exemplo = {title: string; code: string; render?: () => React.ReactNode};

/** Todo id citado em `aria-describedby`/`aria-labelledby`/`aria-errormessage` existe agora na página. */
function referenciasSoltas(raiz: HTMLElement) {
  const soltas: string[] = [];
  for (const el of Array.from(raiz.querySelectorAll("[aria-describedby],[aria-labelledby],[aria-errormessage]"))) {
    for (const atr of ["aria-describedby", "aria-labelledby", "aria-errormessage"]) {
      for (const id of (el.getAttribute(atr) ?? "").split(/\s+/).filter(Boolean)) {
        if (!document.getElementById(id)) soltas.push(`${atr}=${id}`);
      }
    }
  }
  return soltas;
}

const montar = (ui: React.ReactNode) => render(<AureaProvider><main>{ui}</main></AureaProvider>);

describe("AUR-020 — nenhuma descrição sem alvo nos exemplos", () => {
  test("a faixa de datas: erro inicial, Any date liga e desliga, data corrigida e erro de volta", () => {
    const ex = (datePicker.examples as Exemplo[]).find((e) => e.title === "A filter bar of dates")!;
    const {container} = montar(ex.render!());
    const para = () => screen.getByRole("button", {name: "To"});
    // 1. o erro inicial: o fim (9) antes do começo (12) — a frase existe e é citada
    expect(para()).toHaveAttribute("aria-invalid", "true");
    expect(para()).toHaveAttribute("aria-describedby", "dates-error");
    expect(document.getElementById("dates-error")).toHaveTextContent("The end comes before the start.");
    expect(referenciasSoltas(container)).toEqual([]);
    // 2. Any date ligado: a frase sai, e a referência junto
    const chave = screen.getByRole("switch", {name: "Any date"});
    fireEvent.click(chave);
    expect(document.getElementById("dates-error")).toBeNull();
    expect(para()).not.toHaveAttribute("aria-describedby");
    expect(para()).not.toHaveAttribute("aria-invalid");
    expect(referenciasSoltas(container)).toEqual([]);
    // 3. Any date desligado: o erro volta, com a referência
    fireEvent.click(chave);
    expect(para()).toHaveAttribute("aria-describedby", "dates-error");
    expect(document.getElementById("dates-error")).not.toBeNull();
    expect(referenciasSoltas(container)).toEqual([]);
    // 4. a data corrigida: o fim passa a 18 de agosto (o calendário de verdade, clique no dia)
    fireEvent.click(para());
    const grade = screen.getByRole("grid");
    fireEvent.click(within(grade).getByRole("button", {name: /August 18/}));
    expect(para()).not.toHaveAttribute("aria-invalid");
    expect(para()).not.toHaveAttribute("aria-describedby");
    expect(document.getElementById("dates-error")).toBeNull();
    expect(referenciasSoltas(container)).toEqual([]);
  });

  test.each([
    ["Combobox", PaisObrigatorio, "Continue", "ship-error"],
    ["MultiCombobox", AssuntosObrigatorios, "Save", "topics-error"],
  ])("%s: antes de enviar não há referência; depois do envio vazio, a frase existe", (_nome, Exemplo, botao, id) => {
    const {container} = montar(<Exemplo />);
    const campo = container.querySelector("input[role='combobox']") as HTMLInputElement;
    expect(campo).not.toHaveAttribute("aria-describedby");
    expect(referenciasSoltas(container)).toEqual([]);
    act(() => { fireEvent.click(screen.getByRole("button", {name: botao})); });
    expect(campo).toHaveAttribute("aria-invalid", "true");
    expect(campo).toHaveAttribute("aria-describedby", id);
    expect(document.getElementById(id)).not.toBeNull();
    expect(referenciasSoltas(container)).toEqual([]);
  });

  test("o código de todo exemplo (o que o Copy entrega): frase que só aparece num ramo não é citada por um id fixo", () => {
    // O Copy de cada página sai do `.md` que a montagem escreve (o "Copy Markdown"): os blocos de código dele são os
    // trechos de todos os exemplos, já com o código que as funções dos exemplos geram.
    const pasta = join(process.cwd(), "apps/catalog");
    const codigos: Array<[string, string]> = [];
    for (const arq of readdirSync(pasta).filter((f) => f.endsWith(".md"))) {
      const texto = readFileSync(join(pasta, arq), "utf8");
      for (const m of texto.matchAll(/```[\w-]*\n([\s\S]*?)```/g)) codigos.push([arq, m[1]]);
    }
    expect(codigos.length).toBeGreaterThan(1000);
    const soltas: string[] = [];
    for (const [arq, codigo] of codigos) {
      for (const m of codigo.matchAll(/aria-(?:describedby|errormessage)="([\w-]+)"/g)) {
        const id = m[1];
        const ramo = new RegExp(`\\{[^{}\\n]*(?:&&|\\?)\\s*<[^>]*\\bid="${id}"`);
        if (ramo.test(codigo)) soltas.push(`${arq}: ${id}`);
      }
    }
    expect(soltas).toEqual([]);
  }, 30_000);
});
