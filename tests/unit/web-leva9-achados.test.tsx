// LEVA 9, sessão M: dois defeitos da WEB achados ao levar as opções ao celular.
//   4. `FileInput` com `max`: o "Manter os dois" (e o "Substituir" de um arquivo que já saiu) passava do limite.
//   5. `DatePicker` com `range`: o segundo dia lia o começo no valor do app; num app que responde atrasado, o
//      intervalo saía errado (ou a segunda escolha virava um começo novo).
import {act, fireEvent, render, screen} from "@testing-library/react";
import * as React from "react";
import {describe, expect, it, vi} from "vitest";
import {FileInput} from "../../packages/react/src/index";
import {DatePicker} from "../../packages/react/src/calendar";

const arquivo = (nome: string) => new File(["abc"], nome, {type: "text/plain"});
const escolher = (tela: HTMLElement, ...arquivos: File[]) =>
  act(async () => { fireEvent.change(tela.querySelector("input[type=file]")!, {target: {files: arquivos}}); });
const botao = (tela: HTMLElement, nome: string) =>
  [...tela.querySelectorAll("button")].find((b) => (b.getAttribute("aria-label") ?? b.textContent) === nome);
const clicar = (tela: HTMLElement, nome: string) => act(async () => { fireEvent.click(botao(tela, nome)!); });
const nomes = (tela: HTMLElement) => [...tela.querySelectorAll(".file-name")].map((n) => n.textContent);

describe("FileInput (web): o limite vale também no conflito de nome", () => {
  it("com a lista cheia, o Manter os dois some; Substituir e Pular ficam", async () => {
    const {container} = render(<FileInput multiple max={2} />);
    await escolher(container, arquivo("a.txt"));
    await escolher(container, arquivo("a.txt"), arquivo("b.txt")); // o b enche a lista; o a repetido vira pergunta
    expect(nomes(container)).toEqual(["a.txt", "b.txt"]);
    expect(botao(container, "Keep both")).toBeUndefined();
    expect(botao(container, "Replace")).toBeDefined();
    await clicar(container, "Replace");
    expect(nomes(container)).toEqual(["b.txt", "a.txt"]);
  });

  it("com vaga, o Manter os dois continua", async () => {
    const {container} = render(<FileInput multiple max={3} />);
    await escolher(container, arquivo("a.txt"));
    await escolher(container, arquivo("a.txt"));
    await clicar(container, "Keep both");
    expect(nomes(container)).toEqual(["a.txt", "a.txt"]);
  });

  it("Substituir um arquivo que já saiu, com a lista cheia, não passa do limite", async () => {
    const {container} = render(<FileInput multiple max={2} />);
    await escolher(container, arquivo("a.txt"));
    await escolher(container, arquivo("a.txt")); // a pergunta fica em espera
    await clicar(container, "Remove a.txt");
    await escolher(container, arquivo("b.txt"), arquivo("c.txt"));
    await clicar(container, "Replace");
    expect(nomes(container)).toEqual(["b.txt", "c.txt"]);
  });
});

type Faixa = {from?: Date; to?: Date};
const dia = (n: number) =>
  screen.getByRole("dialog").querySelector<HTMLButtonElement>(`td[data-day="2026-10-${String(n).padStart(2, "0")}"] button`)!;
const curto = (r: Faixa | undefined) => `${r?.from?.getDate() ?? "-"}/${r?.to?.getDate() ?? "-"}`;

/** O app que só responde 60 ms depois (foi ao servidor antes de guardar). */
function Atrasado({inicial, avisos}: {inicial: Faixa | null; avisos: string[]}) {
  const [valor, setValor] = React.useState<Faixa | null>(inicial);
  return <DatePicker range aria-label="Stay" value={valor as never}
    onValueChange={(r: Faixa) => { avisos.push(curto(r)); setTimeout(() => setValor(r), 60); }} />;
}

describe("DatePicker (web): o intervalo num app que responde atrasado", () => {
  const dois = async (inicial: Faixa | null, primeiro: number, segundo: number) => {
    vi.useFakeTimers();
    try {
      const avisos: string[] = [];
      render(<Atrasado inicial={inicial} avisos={avisos} />);
      await act(async () => { fireEvent.click(screen.getByRole("button", {name: "Stay"})); });
      await act(async () => { fireEvent.click(dia(primeiro)); });
      await act(async () => { fireEvent.click(dia(segundo)); }); // antes de o app responder
      await act(async () => { vi.advanceTimersByTime(500); });
      return avisos;
    } finally {
      vi.useRealTimers();
    }
  };
  const antigo = {from: new Date(2026, 9, 2), to: new Date(2026, 9, 5)};

  it("partindo vazio, o segundo dia fecha o intervalo", async () => {
    vi.setSystemTime(new Date(2026, 9, 15));
    expect(await dois(null, 12, 15)).toEqual(["12/-", "12/15"]);
  });

  it("com um intervalo antigo no campo, o começo é o dia clicado agora", async () => {
    expect(await dois(antigo, 12, 15)).toEqual(["12/-", "12/15"]);
  });

  it("o segundo dia antes do primeiro: as pontas trocam", async () => {
    expect(await dois(antigo, 15, 12)).toEqual(["15/-", "12/15"]);
  });
});
