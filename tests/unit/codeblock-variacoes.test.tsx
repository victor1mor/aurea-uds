// O lote 125 (30/11/2026) · as três variações do `CodeBlock` que a maioria das referências tem (a AUD-1, grupo 1; a
// bancada, o Victor: "Aprovo as três"): `wrap`, `highlightedLines` + `diff` e `maxLines`.
//   - sem nenhuma das quatro, a marcação é a de antes (nenhuma classe, atributo ou botão novo);
//   - `wrap` marca o bloco; `wrap={false}` só vale no bloco com `filename` (que desce por padrão);
//   - `highlightedLines` e `diff` marcam a linha certa (contando de 1), dão o nome dela ao leitor de tela pelo
//     `AureaStrings`, e o TEXTO do bloco continua igual ao código (o sinal é desenho do CSS);
//   - `maxLines` só recolhe quando passa do número; o botão abre e fecha, diz o estado (`aria-expanded`) e aponta o código.
// As medidas (a continuação embaixo do código, a faixa de ponta a ponta, a leitura, a altura recolhida) estão no navegador:
// `tests/visual/codigo-variacoes.spec.ts`.
// Provado contra o defeito (30/11/2026): no `main` de antes (a 0.88.0) as props não existem — as classes, os atributos e o
// botão não aparecem, e todos os testes daqui, menos o primeiro, reprovam.
import {fireEvent, render} from "@testing-library/react";
import {renderToStaticMarkup} from "react-dom/server";
import {describe, expect, test} from "vitest";
import {AureaProvider, CodeBlock, ptBR} from "../../packages/react/src/index";

const CODIGO = ["const a = 1;", "const b = 2;", "const c = 3;", "const d = 4;", "const e = 5;"].join("\n");

describe("CodeBlock — as três variações", () => {
  test("sem as props novas, nada novo na marcação", () => {
    const html = renderToStaticMarkup(<CodeBlock copyable lineNumbers>{CODIGO}</CodeBlock>);
    for (const novo of ["code-block-wrapped", "code-block-nowrap", "code-block-marked", "code-block-diff", "code-block-fold",
      "code-block-collapsed", "code-block-toggle", "data-line=", "data-label=", "--code-max-lines"]) expect(html).not.toContain(novo);
    expect(html).not.toMatch(/<pre[^>]* id=/);
  });

  test("wrap marca o bloco; wrap={false} faz rolar o bloco com o nome do arquivo", () => {
    const {container: a} = render(<CodeBlock wrap>{CODIGO}</CodeBlock>);
    expect(a.querySelector("pre")!.classList.contains("code-block-wrapped")).toBe(true);
    const {container: b} = render(<CodeBlock filename="a.ts" wrap={false}>{CODIGO}</CodeBlock>);
    expect(b.querySelector("pre")!.classList.contains("code-block-nowrap")).toBe(true);
    // Sem `filename`, `wrap={false}` é o padrão: nada muda.
    const {container: c} = render(<CodeBlock wrap={false}>{CODIGO}</CodeBlock>);
    expect(c.querySelector("pre")!.className).toBe("code-block");
  });

  test("highlightedLines e diff marcam a linha certa, com o nome para o leitor de tela, e o texto fica igual", () => {
    const {container} = render(<CodeBlock highlightedLines={[1]} diff={{removed: [3], added: [4]}}>{CODIGO}</CodeBlock>);
    const pre = container.querySelector("pre")!;
    expect(pre.classList.contains("code-block-marked")).toBe(true);
    expect(pre.classList.contains("code-block-diff")).toBe(true);
    const linhas = [...pre.querySelectorAll(".code-line")];
    expect(linhas.map((l) => l.getAttribute("data-line"))).toEqual(["highlighted", null, "removed", "added", null]);
    expect(linhas.map((l) => l.getAttribute("data-label"))).toEqual([null, null, "Removed line", "Added line", null]);
    expect(pre.textContent).toBe(CODIGO);
  });

  test("o nome da linha vem do AureaStrings (na língua do app)", () => {
    const {container} = render(<AureaProvider strings={ptBR}><CodeBlock diff={{added: [2], removed: [1]}}>{CODIGO}</CodeBlock></AureaProvider>);
    const linhas = [...container.querySelectorAll(".code-line")];
    expect(linhas[0]!.getAttribute("data-label")).toBe("Linha removida");
    expect(linhas[1]!.getAttribute("data-label")).toBe("Linha adicionada");
  });

  test("só o destaque, sem diferença: a faixa sem o lugar do sinal", () => {
    const {container} = render(<CodeBlock highlightedLines={[2]}>{CODIGO}</CodeBlock>);
    const pre = container.querySelector("pre")!;
    expect(pre.classList.contains("code-block-marked")).toBe(true);
    expect(pre.classList.contains("code-block-diff")).toBe(false);
  });

  test("maxLines recolhe só quando passa do número, e o botão abre e fecha", () => {
    const {container: igual} = render(<CodeBlock maxLines={5}>{CODIGO}</CodeBlock>);
    expect(igual.querySelector(".code-block-toggle")).toBeNull();
    expect(igual.querySelector("pre")!.className).toBe("code-block");

    for (const props of [{}, {copyable: true}, {filename: "a.ts"}]) {
      const {container} = render(<CodeBlock maxLines={3} className="meu" {...props}>{CODIGO}</CodeBlock>);
      const raiz = container.firstElementChild!;
      expect(raiz.classList.contains("code-block-fold")).toBe(true);
      expect(raiz.classList.contains("meu")).toBe(true);
      const pre = container.querySelector("pre")!;
      expect(pre.classList.contains("meu")).toBe(false);
      expect(pre.style.getPropertyValue("--code-max-lines")).toBe("3");
      const botao = container.querySelector<HTMLButtonElement>(".code-block-toggle")!;
      expect(botao.getAttribute("aria-controls")).toBe(pre.id);
      expect(botao.getAttribute("aria-expanded")).toBe("false");
      expect(botao.textContent).toBe("Expand code");
      expect(pre.classList.contains("code-block-collapsed")).toBe(true);
      fireEvent.click(botao);
      expect(botao.getAttribute("aria-expanded")).toBe("true");
      expect(botao.textContent).toBe("Collapse code");
      expect(pre.classList.contains("code-block-expanded")).toBe(true);
      fireEvent.click(botao);
      expect(pre.classList.contains("code-block-collapsed")).toBe(true);
    }
  });

  test("as variações passam pela caixa de exemplo e pelas abas", () => {
    const {container: caixa} = render(<CodeBlock preview={<span>oi</span>} wrap highlightedLines={[1]}>{CODIGO}</CodeBlock>);
    const pre = caixa.querySelector("pre")!;
    expect(pre.classList.contains("code-block-wrapped")).toBe(true);
    expect(pre.querySelector(".code-line")!.getAttribute("data-line")).toBe("highlighted");
    const {container: abas} = render(<CodeBlock wrap tabs={[{label: "npm", code: "npm i x"}, {label: "pnpm", code: "pnpm add x"}]}/>);
    expect([...abas.querySelectorAll("pre")].every((p) => p.classList.contains("code-block-wrapped"))).toBe(true);
  });
});
