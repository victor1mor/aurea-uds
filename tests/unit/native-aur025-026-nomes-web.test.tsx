// A reauditoria da Codex de 21/12/2026 — os NOMES no navegador (react-native-web), o AUR-025 e o AUR-026.
//
// AUR-025: no navegador, quem tem o papel `dialog` é o `Modal` do react-native-web; o rótulo ficava só no painel de dentro,
// e a janela do calendário e a do relógio do `DatePicker` saíam sem nome (o axe: `aria-dialog-name`). Agora o `Modal` recebe
// o rótulo do campo — só no navegador, e só fora do menu.
// AUR-026: o nome do botão de segurar saía em dobro ("Hold to delete Hold to delete") — a cópia do cheio, escondida só pelas
// props do aparelho, entrava na conta do navegador — e, na troca do texto, soletrado ("D e l e t e d Deleted"). Agora as
// cópias levam `aria-hidden`, e na troca as letras ficam escondidas e o texto inteiro fica uma vez, num ponto recortado.
// O que se prova aqui é o CONTRATO com os dublês; o nome calculado pelo navegador se mede nas páginas do nativo do site
// (os roteiros da reauditoria, fora do repositório: Chromium e Firefox).
// Provado contra o defeito: com o `menu.tsx`, o `actions.tsx` e o `vida.tsx` da 39607a7, os testes do navegador reprovam.
import {render, act} from "@testing-library/react";
import {afterEach, beforeEach, describe, expect, it} from "vitest";
import * as React from "react";
import {__definirPlataforma, __definirReduceMotion, __instancias, __limpar} from "./native-stubs/react-native";
import {AureaProvider, Button, Field, Text, criarRegistroDeIcones} from "../../packages/native/src/index.js";
import {DatePicker} from "../../packages/native/src/sistema.js";
import {TextoQueTroca} from "../../packages/native/src/vida.js";

const Glifo = () => null;
const ICONES = criarRegistroDeIcones({"calendar": Glifo, "caret-left": Glifo, "caret-right": Glifo, "trash": Glifo, "check": Glifo});
const Envolve = ({children}: {children: React.ReactNode}) => <AureaProvider theme="dark" icons={ICONES}>{children}</AureaProvider>;
const toque = {nativeEvent: {pageX: 10, pageY: 10}};
const abrir = (testID: string) => act(() => {
  (__instancias("Pressable").filter((p) => p.testID === testID).at(-1)!.onPress as (e: unknown) => void)(toque);
});

beforeEach(() => { __limpar(); __definirReduceMotion(false); });
afterEach(() => { __definirPlataforma("android"); __definirReduceMotion(false); });

describe("AUR-025 · a janela do DatePicker tem o nome do campo no navegador", () => {
  for (const [mode, rotulo] of [["date", "Due date"], ["time", "Start time"]] as const) {
    it(`${mode}: o Modal (o elemento do papel dialog no react-native-web) recebe "${rotulo}"`, () => {
      __definirPlataforma("web");
      render(<Envolve><Field label={rotulo}><DatePicker testID="d" mode={mode} /></Field></Envolve>);
      abrir("d");
      const janela = __instancias("Modal").filter((m) => m.visible).at(-1)!;
      expect(janela, "a janela abriu").toBeTruthy();
      expect(janela["aria-label"]).toBe(rotulo);
    });
  }
});

describe("AUR-026 · o nome do botão de segurar é lido uma vez no navegador", () => {
  it("a cópia do cheio (e a da largura) levam aria-hidden, além das props do aparelho", () => {
    __definirPlataforma("web");
    render(<Envolve><Button onHoldConfirm={() => {}}>Hold to delete</Button></Envolve>);
    const copias = [...__instancias("Animated.View"), ...__instancias("View")]
      .filter((v) => v.accessibilityElementsHidden === true && v.importantForAccessibility === "no-hide-descendants" && v.pointerEvents === "none");
    expect(copias.length, "há a cópia do cheio").toBeGreaterThan(0);
    for (const c of copias) expect(c["aria-hidden"], "cada cópia escondida também no navegador").toBe(true);
  });

  for (const plataforma of ["web", "android"] as const) {
    it(`${plataforma}: na troca do texto, ${plataforma === "web" ? "as letras ficam escondidas e o texto inteiro fica num ponto" : "nada muda (as letras, como antes)"}`, async () => {
      __definirPlataforma(plataforma);
      const desenho = (x: React.ReactNode) => <Text>{x}</Text>;
      const {rerender} = render(<Envolve><TextoQueTroca render={desenho}>Hold to delete</TextoQueTroca></Envolve>);
      await act(async () => { await Promise.resolve(); });
      __limpar(); // o `__limpar` do dublê volta a plataforma ao padrão: ela se pede de novo
      __definirPlataforma(plataforma);
      rerender(<Envolve><TextoQueTroca render={desenho}>Deleted</TextoQueTroca></Envolve>);
      await act(async () => { await Promise.resolve(); });
      // O dublê guarda todo desenho: o da troca (as letras) e o de depois dela (o texto inteiro de novo, quando a animação
      // do dublê termina). O que se pergunta é o desenho da troca: a caixa das letras escondida e o ponto do texto inteiro.
      const letras = __instancias("Text").filter((t) => typeof t.children === "string" && (t.children as string).length === 1);
      const escondidas = __instancias("View").filter((v) => v["aria-hidden"] === true);
      const pontoDeLeitura = __instancias("View").filter((v) => {
        const e = v.style as Record<string, unknown> | undefined;
        return e?.position === "absolute" && e.width === 1 && e.height === 1 && e.overflow === "hidden";
      });
      expect(letras.length, "a troca desenha as letras").toBeGreaterThan(0);
      if (plataforma === "web") {
        expect(escondidas.length, "as letras ficam numa caixa aria-hidden").toBeGreaterThan(0);
        expect(pontoDeLeitura.length, "o texto inteiro, num ponto recortado").toBeGreaterThan(0);
      } else {
        expect(escondidas.length).toBe(0);
        expect(pontoDeLeitura.length).toBe(0);
      }
    });
  }
});
