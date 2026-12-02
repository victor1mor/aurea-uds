// O LOTE 132 (o 1.0-G, a onda 3, leva 1) no nativo: o `Alert` dispensado fecha a altura antes de avisar o app, e o aviso
// (`Toast`) sobe com a mola suave — e ESPERA a resposta do aparelho sobre "menos movimento" antes de decidir (antes, o
// `null` do começo valia como "sem movimento", e a entrada do aviso nunca tocava). O `Accordion` está no
// `native-lote-q-9b-exibicao.test.tsx`. Provado contra o defeito: com o código de antes, os casos daqui reprovam.
import {act, render} from "@testing-library/react";
import * as React from "react";
import {beforeEach, describe, expect, it, vi} from "vitest";
import {__configsDeAnimacao, __definirReduceMotion, __instancias} from "./native-stubs/react-native";
import {Alert, AureaProvider, ToastHost, criarRegistroDeIcones, resolverTokens, useToast} from "../../packages/native/src/index.js";

const t = resolverTokens("light", "comfortable");
const Nada = () => null;
const ICONES = criarRegistroDeIcones({"info": Nada, "check-circle": Nada, "x": Nada, "warning": Nada, "x-circle": Nada} as never);
const FONTES = {ui: {"400": "Ui400", "500": "Ui500", "600": "Ui600", "700": "Ui700"}, code: {}};
const Envolve = ({children}: {children: React.ReactNode}) => <AureaProvider icons={ICONES} fontFamilies={FONTES}>{children}</AureaProvider>;
const assentar = async () => { await act(async () => { await Promise.resolve(); await Promise.resolve(); }); };
const esperar = (ms: number) => act(async () => { await new Promise((ok) => setTimeout(ok, ms)); });

beforeEach(() => { __definirReduceMotion(false); __configsDeAnimacao().length = 0; });

describe("Alert dispensado (o lote 132)", () => {
  const tocarNoX = () => {
    const x = __instancias("Pressable").filter((p) => typeof p.onPress === "function").at(-1)!;
    act(() => { (x.onPress as () => void)(); });
  };
  const medir = () => {
    const raiz = __instancias("View").filter((p) => typeof p.onLayout === "function" && p.accessibilityLiveRegion).at(-1)!;
    act(() => { (raiz.onLayout as (e: unknown) => void)({nativeEvent: {layout: {height: 72, width: 300}}}); });
  };

  it("com movimento: o `onDismiss` só chega no fim da mola firme", async () => {
    const fim = vi.fn();
    render(<Envolve><Alert title="Salvo" onDismiss={fim}>Pronto.</Alert></Envolve>);
    await assentar();
    medir();
    tocarNoX();
    expect(fim).not.toHaveBeenCalled();
    await esperar(t.size.springFirm + 300);
    expect(fim).toHaveBeenCalledTimes(1);
  });

  it("com menos movimento: o `onDismiss` na hora, como antes", async () => {
    __definirReduceMotion(true);
    const fim = vi.fn();
    render(<Envolve><Alert title="Salvo" onDismiss={fim}>Pronto.</Alert></Envolve>);
    await assentar();
    medir();
    tocarNoX();
    expect(fim).toHaveBeenCalledTimes(1);
  });
});

describe("Toast sobe com a mola (o lote 132)", () => {
  function Botao() { const a = useToast(); React.useEffect(() => { a.add({title: "Arquivo salvo", type: "success"}); }, []); return null; }

  it("a entrada é a mola suave dos tokens (era a curva de quem abre) — e ela TOCA", async () => {
    render(<Envolve><ToastHost><Botao /></ToastHost></Envolve>);
    await assentar();
    const molas = __configsDeAnimacao().filter((c) => c.__mola);
    expect(molas.length).toBeGreaterThan(0);
    expect(molas[0]).toMatchObject({toValue: 1, ...t.spring.springSmooth});
    // o visto do sucesso se desenha depois de o aviso começar a subir: o tempo de quem abre, com a espera do rápido
    expect(__configsDeAnimacao().find((c) => !c.__mola)).toMatchObject({toValue: 1, duration: t.size.durationSlow, delay: t.size.durationFast});
  });

  it("com menos movimento, nenhuma mola nem tempo", async () => {
    __definirReduceMotion(true);
    render(<Envolve><ToastHost><Botao /></ToastHost></Envolve>);
    await assentar();
    expect(__configsDeAnimacao()).toHaveLength(0);
  });
});
