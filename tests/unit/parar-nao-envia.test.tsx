// PARAR NUNCA ENVIA O RASCUNHO, a regra do meio segundo (o item 11 da verificação da prontidão, 27/12/2026): depois de um
// aperto em Parar, e depois que o botão deixa de ser Parar, um aperto nele não envia por 500 ms; o Enter no campo passa.
// Aqui o relógio é um só e é de mentira: no navegador o `event.timeStamp` e o `performance.now()` contam do mesmo ponto, no
// jsdom não. O primeiro aperto (o que para), o teclado, o toque e o foco só o navegador mostra:
// `tests/visual/parar-nao-envia.spec.ts`.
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
  vi.spyOn(Event.prototype, "timeStamp", "get").mockImplementation(() => relogio);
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
/** Um aperto no botão, `ms` depois do que aconteceu antes. `detail` é a contagem de cliques do navegador. */
const apertar = (botao: HTMLElement, ms: number, detail = 1) => {
  relogio += ms;
  fireEvent.click(botao, {detail});
};

describe("o meio segundo de guarda", () => {
  it("depois de um aperto em Parar, o seguinte não envia; passado o meio segundo, envia", () => {
    const {botao} = abrir();
    apertar(botao(), 0);
    apertar(botao(), 150);
    apertar(botao(), 250); // 400 ms depois de Parar; o ignorado de antes não renovou o prazo
    expect(enviados).not.toHaveBeenCalled();
    apertar(botao(), 150);
    expect(enviados).toHaveBeenCalledExactlyOnceWith(RASCUNHO);
  });

  it("depois que a resposta acaba sozinha, o aperto não envia; passado o meio segundo, envia", () => {
    const {botao} = abrir();
    act(() => acabar());
    apertar(botao(), 100);
    expect(enviados).not.toHaveBeenCalled();
    apertar(botao(), 500);
    expect(enviados).toHaveBeenCalledExactlyOnceWith(RASCUNHO);
  });

  it("o Enter no campo passa: chega ao botão sem contagem, com o foco no campo", () => {
    const {campo, botao} = abrir();
    act(() => acabar());
    campo.focus();
    apertar(botao(), 100, 0);
    expect(enviados).toHaveBeenCalledExactlyOnceWith(RASCUNHO);
  });
});
