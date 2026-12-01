// O lote 128 (01/12/2026) · a paridade web × nativo, parte 2, a regra do Victor de 24/11/2026: a web ganha o que o nativo tem.
//   · `Accordion` controlado — `value` e `onValueChange` (no nativo desde a 0.32.0, `exibicao.tsx`): com `value`, o clique
//     não abre nem fecha sozinho, só avisa a lista nova; sem `value`, o `<details>` continua dono, e o `onValueChange` ouve.
//   · `Separator label` — o texto no meio da linha (no nativo desde o Lote 7, `layout.tsx`): duas linhas caladas para o
//     leitor de tela e o texto entre elas.
// Provado contra o defeito: com o código de antes, o `value` não existia (o acordeão abria e fechava sozinho, e o
// `onValueChange` nunca era chamado) e o `label` caía no `<hr>` como atributo, sem texto nenhum na tela.
import {fireEvent, render, screen} from "@testing-library/react";
import {readFileSync} from "node:fs";
import {join} from "node:path";
import * as React from "react";
import {describe, expect, it, vi} from "vitest";
import {Accordion, Separator} from "../../packages/react/src/index";

const core = readFileSync(join(__dirname, "..", "..", "packages/core/src/aurea.css"), "utf8");
const regra = (seletor: string) => {
  const i = core.indexOf(seletor + " {");
  return i < 0 ? "" : core.slice(i, core.indexOf("}", i));
};
const ITENS = [
  {id: "a", title: "Primeira", content: "Um"},
  {id: "b", title: "Segunda", content: "Dois"},
  {id: "c", title: "Terceira", content: "Três"},
];
const aberto = (titulo: string) => (screen.getByText(titulo).closest("details") as HTMLDetailsElement).open;

describe("Accordion da web · controlado (value e onValueChange)", () => {
  it("com value, o open sai do value", () => {
    render(<Accordion items={ITENS} value={["b"]} />);
    expect(aberto("Primeira")).toBe(false);
    expect(aberto("Segunda")).toBe(true);
  });
  it("com value, o clique não abre sozinho; só avisa a lista nova", () => {
    const mudou = vi.fn();
    render(<Accordion items={ITENS} value={[]} onValueChange={mudou} />);
    fireEvent.click(screen.getByText("Primeira"));
    expect(mudou).toHaveBeenCalledWith(["a"]);
    expect(aberto("Primeira")).toBe(false);
  });
  it("quem usa abre: o estado de fora manda, um de cada vez", () => {
    function Dono() {
      const [v, setV] = React.useState<string[]>(["a"]);
      return <><Accordion items={ITENS} value={v} onValueChange={setV} /><output>{v.join(",")}</output></>;
    }
    render(<Dono />);
    fireEvent.click(screen.getByText("Segunda"));
    expect(screen.getByRole("status", {hidden: true}).textContent ?? "").toBe("b");
    expect(aberto("Segunda")).toBe(true);
    fireEvent.click(screen.getByText("Segunda"));
    expect(aberto("Segunda")).toBe(false);
  });
  it("multiple: põe e tira da lista, como no nativo", () => {
    const mudou = vi.fn();
    render(<Accordion items={ITENS} multiple value={["a"]} onValueChange={mudou} />);
    fireEvent.click(screen.getByText("Terceira"));
    expect(mudou).toHaveBeenLastCalledWith(["a", "c"]);
    fireEvent.click(screen.getByText("Primeira"));
    expect(mudou).toHaveBeenLastCalledWith([]);
  });
  it("sem value, o onValueChange ouve a lista nova e o <details> continua dono", () => {
    const mudou = vi.fn();
    render(<Accordion items={ITENS} defaultValue={["a"]} onValueChange={mudou} />);
    fireEvent.click(screen.getByText("Segunda"));
    expect(mudou).toHaveBeenCalledWith(["b"]);
  });
  it("o item desligado não avisa", () => {
    const mudou = vi.fn();
    render(<Accordion items={[...ITENS, {id: "d", title: "Desligada", content: "x", disabled: true}]} value={[]} onValueChange={mudou} />);
    fireEvent.click(screen.getByText("Desligada"));
    expect(mudou).not.toHaveBeenCalled();
  });
});

describe("Separator da web · label", () => {
  it("o texto no meio, entre duas linhas caladas", () => {
    const {container} = render(<Separator label="or continue with" />);
    const caixa = container.querySelector(".separator-labeled")!;
    expect(caixa).not.toBeNull();
    expect(caixa.textContent).toBe("or continue with");
    const linhas = caixa.querySelectorAll(".separator-labeled-line");
    expect(linhas).toHaveLength(2);
    linhas.forEach((l) => expect(l.getAttribute("aria-hidden")).toBe("true"));
  });
  it("sem label, o <hr> de sempre", () => {
    const {container} = render(<Separator />);
    expect(container.querySelector("hr.separator")).not.toBeNull();
    expect(container.querySelector(".separator-labeled")).toBeNull();
  });
  it("o CSS: a linha do .separator, o vão de --space-3 e o texto pequeno esmaecido", () => {
    expect(regra(".separator-labeled")).toMatch(/gap:var\(--space-3\)/);
    expect(regra(".separator-labeled")).toMatch(/color:var\(--muted-foreground\)/);
    expect(regra(".separator-labeled")).toMatch(/font-size:var\(--text-sm\)/);
    expect(regra(".separator-labeled-line")).toMatch(/background:var\(--border\)/);
  });
});
