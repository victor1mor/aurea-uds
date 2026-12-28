// PARAR NUNCA ENVIA O RASCUNHO, a regra do meio segundo (o item 11 da verificação da prontidão, 27/12/2026): depois de um
// aperto em Parar, e depois que o botão deixa de ser Parar, um aperto nele não envia por 500 ms; o Enter no campo passa.
// Só o `performance.now` é de mentira, para o tempo andar na hora; os quadros são os do jsdom. O primeiro aperto (o que para),
// o teclado, o toque e o foco só o navegador mostra: `tests/visual/parar-nao-envia.spec.ts`.
// Provado contra o defeito: com o pacote de antes, os dois casos de "não envia" reprovam.
import {act, fireEvent, render} from "@testing-library/react";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import * as React from "react";
import {AureaProvider, MessageComposer} from "../../packages/react/src/index.js";

const RASCUNHO = "the next question, half written";
let relogio = 0;
beforeEach(() => {
  relogio = 10_000;
  vi.spyOn(performance, "now").mockImplementation(() => relogio);
});
afterEach(() => vi.restoreAllMocks());

let acabar = () => {};
const enviados = vi.fn();
function App() {
  const [gerando, setGerando] = React.useState(true);
  acabar = () => setGerando(false);
  return <AureaProvider><MessageComposer generating={gerando} onStop={acabar} onSend={enviados} /></AureaProvider>;
}
const abrir = () => {
  enviados.mockClear();
  const tela = render(<App />);
  const campo = tela.getByRole("textbox", {name: "Message"});
  fireEvent.change(campo, {target: {value: RASCUNHO}});
  return {campo, botao: () => tela.container.querySelector<HTMLButtonElement>(".message-composer > .btn")!};
};
/** Um quadro desenhado: é nele que a peça anota o que o botão passou a mostrar. */
const quadro = () => act(() => new Promise<void>((pronto) => { document.defaultView!.requestAnimationFrame(() => pronto()); }));
/** Um aperto no botão, `ms` depois do que aconteceu antes. */
const apertar = (botao: HTMLElement, ms: number) => {
  relogio += ms;
  fireEvent.pointerDown(botao);
  fireEvent.click(botao, {detail: 1});
};

describe("o meio segundo de guarda", () => {
  it("depois de um aperto em Parar, o seguinte não envia; passado o meio segundo, envia", async () => {
    const {botao} = abrir();
    apertar(botao(), 0);
    await quadro();
    apertar(botao(), 150);
    apertar(botao(), 250); // 400 ms depois de Parar; o ignorado de antes não renovou o prazo
    expect(enviados).not.toHaveBeenCalled();
    apertar(botao(), 150);
    expect(enviados).toHaveBeenCalledExactlyOnceWith(RASCUNHO);
  });

  it("depois que a resposta acaba sozinha, o aperto não envia; passado o meio segundo, envia", async () => {
    const {botao} = abrir();
    act(() => acabar());
    await quadro();
    apertar(botao(), 100);
    expect(enviados).not.toHaveBeenCalled();
    apertar(botao(), 500);
    expect(enviados).toHaveBeenCalledExactlyOnceWith(RASCUNHO);
  });

  it("o Enter no campo passa: a tecla no campo, e o clique que o navegador entrega ao botão", async () => {
    const {campo, botao} = abrir();
    act(() => acabar());
    await quadro();
    relogio += 100;
    campo.focus();
    fireEvent.keyDown(campo, {key: "Enter"});
    fireEvent.click(botao(), {detail: 0});
    expect(enviados).toHaveBeenCalledExactlyOnceWith(RASCUNHO);
  });
});
