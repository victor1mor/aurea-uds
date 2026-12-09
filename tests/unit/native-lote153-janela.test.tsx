// O LOTE 153 (09/12/2026), a parte do nativo — a "olhada rápida" (o Victor, na bancada: *"b sim"*): a `Dialog` com
// `origin` nasce do elemento e volta para ele.
//   · com `origin`, o `Modal` não usa o `fade` dele (o véu e a janela andam juntos, com a mola) e, ao fechar, a janela
//     fica na tela enquanto volta para o elemento, com a mola firme — sai mais rápido do que entra;
//   · sem `origin`, e com menos movimento, a janela de sempre: o `fade` do `Modal` e o `Modal` some ao fechar.
// O movimento (a medida das duas caixas) se vê no navegador, na página do nativo do site; o dublê não mede.
// Provado contra o defeito: com o pacote de antes (a 0.111.0), o bloco "com origin" reprova.
import {act, render} from "@testing-library/react";
import * as React from "react";
import {describe, expect, it} from "vitest";
import {View, __configsDeAnimacao, __definirReduceMotion, __instancias} from "./native-stubs/react-native";
import {AureaProvider, Dialog, Text, resolverTokens} from "../../packages/native/src/index.js";

const t = resolverTokens("light", "comfortable");
// O sistema responde o "menos movimento" depois do primeiro desenho (`null` até lá): espera a resposta.
const assentar = async () => { await act(async () => { await Promise.resolve(); }); };
const molas = () => __configsDeAnimacao().filter((c) => c.__mola);
const modal = () => __instancias("Modal").at(-1)!;
function Caso({aberto, comOrigem}: {aberto: boolean; comOrigem: boolean}) {
  const cartao = React.useRef(null);
  return <AureaProvider><View ref={cartao}><Text>Cartão</Text></View>
    <Dialog open={aberto} title="Cadeira" onClose={() => {}} origin={comOrigem ? cartao : undefined}><Text>corpo</Text></Dialog>
  </AureaProvider>;
}

describe("com origin, a janela nasce do elemento e volta para ele", () => {
  // A janela começa fechada, como no app: o cartão está na tela, e ela abre com o toque.
  it("aberta, o Modal fica sem o fade dele", async () => {
    const {rerender} = render(<Caso aberto={false} comOrigem />);
    await assentar();
    rerender(<Caso aberto comOrigem />);
    await assentar();
    expect(modal().visible).toBe(true);
    expect(modal().animationType).toBe("none");
  });
  it("ao fechar, ela continua na tela enquanto volta, com a mola firme", async () => {
    const {rerender} = render(<Caso aberto={false} comOrigem />);
    await assentar();
    rerender(<Caso aberto comOrigem />);
    await assentar();
    rerender(<Caso aberto={false} comOrigem />);
    await assentar();
    expect(modal().visible).toBe(true);
    expect(molas().at(-1)).toMatchObject({toValue: 0, ...t.spring.springFirm});
  });
});

describe("sem origin, ou com menos movimento, a janela de sempre", () => {
  it("sem origin: o fade do Modal, e ele some ao fechar", async () => {
    const {rerender} = render(<Caso aberto comOrigem={false} />);
    await assentar();
    expect(modal().animationType).toBe("fade");
    rerender(<Caso aberto={false} comOrigem={false} />);
    await assentar();
    expect(modal().visible).toBe(false);
  });
  it("com menos movimento: o fade, nenhuma mola de volta, e some ao fechar", async () => {
    __definirReduceMotion(true);
    const {rerender} = render(<Caso aberto comOrigem />);
    await assentar();
    expect(modal().animationType).toBe("fade");
    rerender(<Caso aberto={false} comOrigem />);
    await assentar();
    expect(modal().visible).toBe(false);
    expect(molas().filter((m) => m.toValue === 0)).toHaveLength(0);
  });
  it("aberta antes de o sistema responder: fica a de sempre até fechar (sem trocar de jeito no meio)", async () => {
    const {rerender} = render(<Caso aberto comOrigem />);
    await assentar();
    expect(modal().animationType).toBe("fade");
    rerender(<Caso aberto={false} comOrigem />);
    await assentar();
    expect(modal().visible).toBe(false);
  });
});
