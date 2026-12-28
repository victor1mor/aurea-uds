// A FOTO QUANDO O ENDEREÇO MUDA, no nativo (27/12/2026, o item 13 da prontidão da 1.0; o par de
// `tests/visual/midia-troca.spec.ts`, da web). O nativo já tentava de novo com um endereço novo, e parte destes testes
// guarda isso (passam também com o código de antes). O defeito dele era o avesso: a marca de quebrada recomeçava pela
// IDENTIDADE da `source`, e não pelo endereço. Com `source={{uri}}` escrito na tela, cada redesenho tentava a foto quebrada
// outra vez, e o substituto piscava.
import {render, act} from "@testing-library/react";
import {afterEach, describe, expect, it, vi} from "vitest";
import * as React from "react";
import {StyleSheet, __configsDeAnimacao, __instancias} from "./native-stubs/react-native";
import {AureaProvider, Avatar, Gallery, Image, criarRegistroDeIcones, resolverTokens} from "../../packages/native/src/index.js";

const Glifo = () => null;
const ICONES = criarRegistroDeIcones({image: Glifo});
const Envolve = ({children, theme}: {children: React.ReactNode; theme?: "light" | "dark"}) =>
  <AureaProvider icons={ICONES} theme={theme}>{children}</AureaProvider>;

/** Os endereços que o primitivo de imagem recebeu, na ordem — uma entrada por desenho do bitmap. */
const pedidos = () => __instancias("Image").map((p) => (p.source as {uri: string}).uri);
const falhar = () => act(() => { (__instancias("Image").at(-1)!.onError as () => void)(); });

describe("Image nativa: a marca de quebrada segue o endereço", () => {
  it("redesenhar com o mesmo endereço (um `{uri}` novo a cada vez) não tenta a foto outra vez", () => {
    const tela = () => <Envolve><Image source={{uri: "http://x/a.jpg"}} alt="a" /></Envolve>;
    const r = render(tela());
    falhar();
    const antes = pedidos().length;
    r.rerender(tela());
    r.rerender(tela());
    expect(pedidos()).toHaveLength(antes);
  });

  it("um endereço novo tenta de novo; o novo que também falha volta ao substituto", () => {
    const tela = (uri: string) => <Envolve><Image source={{uri}} alt="a" /></Envolve>;
    const r = render(tela("http://x/a.jpg"));
    falhar();
    r.rerender(tela("http://x/b.jpg"));
    expect(pedidos().at(-1)).toBe("http://x/b.jpg");
    falhar();
    const antes = pedidos().length;
    r.rerender(tela("http://x/b.jpg"));
    expect(pedidos()).toHaveLength(antes);
  });

  it("o mesmo endereço com outro cabeçalho (a chave renovada) tenta de novo", () => {
    const tela = (chave: string) => <Envolve><Image source={{uri: "http://x/a.jpg", headers: {Authorization: chave}}} alt="a" /></Envolve>;
    const r = render(tela("velha"));
    falhar();
    const antes = pedidos().length;
    r.rerender(tela("nova"));
    expect(pedidos().length).toBeGreaterThan(antes);
  });

  it("a escura que falhou não esconde a clara na troca de tema", () => {
    const tela = (theme: "light" | "dark") =>
      <Envolve theme={theme}><Image source="http://x/clara.jpg" sourceDark="http://x/escura.jpg" alt="a" /></Envolve>;
    const r = render(tela("dark"));
    falhar();
    r.rerender(tela("light"));
    expect(pedidos().at(-1)).toBe("http://x/clara.jpg");
  });

  it("Gallery: a foto do mesmo id aparece quando o endereço muda", () => {
    const tela = (source: string) => <Envolve><Gallery items={[{id: "f1", source, alt: "a"}]} /></Envolve>;
    const r = render(tela("http://x/a.jpg"));
    falhar();
    r.rerender(tela("http://x/b.jpg"));
    expect(pedidos().at(-1)).toBe("http://x/b.jpg");
  });
});

// O `Avatar` (a auditoria do item 13): os dois efeitos dele seguiam a identidade da `source`. Com `source={{uri}}` escrito na
// tela, cada redesenho punha a opacidade da foto em 0, e só o `onLoad` a devolvia — no aparelho o endereço não mudou, a foto
// não carrega de novo, e ela sumia. O dublê responde "pode mover" (o padrão dele).
describe("Avatar nativo: a foto e a marca de quebrada seguem o endereço", () => {
  const t = resolverTokens("light", "comfortable");
  const tela = (uri: string, chave = "c") =>
    <Envolve><Avatar source={{uri, headers: {Authorization: chave}}} alt="Ana" fallback="AN" /></Envolve>;
  const foto = () => __instancias("Image").at(-1)!;
  const opacidade = () => ((StyleSheet.flatten(foto().style as never) as {opacity: {valor: number}}).opacity).valor;
  const assentar = async () => { await act(async () => { await Promise.resolve(); }); };
  const montar = async () => {
    const agora = vi.spyOn(Date, "now").mockReturnValue(1000);
    const r = render(tela("http://x/a.jpg"));
    await assentar();
    return {r, agora};
  };
  const chegar = () => act(() => { (foto().onLoad as () => void)(); });
  afterEach(() => { vi.restoreAllMocks(); });

  it("redesenhar com o mesmo endereço não esconde a foto que já chegou", async () => {
    const {r} = await montar();
    expect(opacidade()).toBe(0);      // enquanto não chega, escondida: o movimento está ligado
    chegar();
    expect(opacidade()).toBe(1);
    r.rerender(tela("http://x/a.jpg"));
    await assentar();
    expect(opacidade()).toBe(1);
  });

  it("um endereço novo esconde de novo, e a foto que demora surge no tempo lento", async () => {
    const {r, agora} = await montar();
    chegar();
    r.rerender(tela("http://x/b.jpg"));
    await assentar();
    expect((foto().source as {uri: string}).uri).toBe("http://x/b.jpg");
    expect(opacidade()).toBe(0);
    agora.mockReturnValue(1000 + t.size.durationFast + 200);
    chegar();
    expect(__configsDeAnimacao()).toContainEqual(expect.objectContaining({toValue: 1, duration: t.size.durationSlow}));
  });

  it("a foto que falhou não é tentada a cada redesenho, e o endereço novo tenta", async () => {
    const {r} = await montar();
    falhar();
    const antes = __instancias("Image").length;
    r.rerender(tela("http://x/a.jpg"));
    r.rerender(tela("http://x/a.jpg"));
    await assentar();
    expect(__instancias("Image")).toHaveLength(antes);
    r.rerender(tela("http://x/b.jpg"));
    expect(__instancias("Image").length).toBeGreaterThan(antes);
  });

  it("a chave renovada (outro cabeçalho) tenta a foto que falhou", async () => {
    const {r} = await montar();
    falhar();
    const antes = __instancias("Image").length;
    r.rerender(tela("http://x/a.jpg", "nova"));
    expect(__instancias("Image").length).toBeGreaterThan(antes);
  });
});

// A AUDITORIA DO ITEM 13 (27/12/2026): o endereço vazio, o custo de comparar e o nó por endereço.
describe("endereço vazio e foto em base64", () => {
  for (const [nome, vazia] of [['""', ""], ['{uri: ""}', {uri: ""}], ["{uri: undefined}", {uri: undefined}]] as const) {
    it(`Avatar com \`source\` ${nome} mostra as iniciais`, () => {
      const r = render(<Envolve><Avatar source={vazia as never} alt="Ana" fallback="AN" /></Envolve>);
      expect(__instancias("Image")).toHaveLength(0);
      expect(r.container.textContent).toContain("AN");
    });
  }

  it("Image: depois da falha, o endereço tirado não troca o substituto por uma foto vazia", () => {
    const tela = (uri: string) => <Envolve><Image source={{uri}} alt="a" fallback={<></>} /></Envolve>;
    const r = render(tela("http://x/a.jpg"));
    falhar();
    const antes = pedidos().length;
    r.rerender(tela(""));
    expect(pedidos()).toHaveLength(antes);
    r.rerender(tela("http://x/b.jpg"));
    expect(pedidos().at(-1)).toBe("http://x/b.jpg");
  });

  for (const [nome, peca] of [
    ["Image", (source: {uri: string}, n: number) => <Image source={source} alt={`a${n}`} />],
    ["Avatar", (source: {uri: string}, n: number) => <Avatar source={source} alt={`a${n}`} fallback="AN" />],
  ] as const) {
    it(`${nome}: redesenhar com uma foto em base64 não a copia`, () => {
      const foto = "data:image/png;base64," + "A".repeat(100_000);
      const r = render(<Envolve>{peca({uri: foto}, 0)}</Envolve>);
      let maior = 0;
      const juntar = Array.prototype.join, escrever = JSON.stringify;
      vi.spyOn(Array.prototype, "join").mockImplementation(function (this: unknown[], s?: string) {
        const x = juntar.call(this, s); maior = Math.max(maior, x.length); return x;
      });
      vi.spyOn(JSON, "stringify").mockImplementation((...a: Parameters<typeof JSON.stringify>) => {
        const x = escrever(...a); maior = Math.max(maior, x?.length ?? 0); return x;
      });
      r.rerender(<Envolve>{peca({uri: foto}, 1)}</Envolve>);
      vi.restoreAllMocks();
      expect(maior).toBeLessThan(foto.length);
    });
  }

  it("Avatar: outro cabeçalho no mesmo endereço monta um nó de imagem novo; redesenhar não", () => {
    const tela = (chave: string) => <Envolve><Avatar source={{uri: "http://x/a.jpg", headers: {Authorization: chave}}} alt="Ana" /></Envolve>;
    const r = render(tela("velha"));
    const no = () => r.container.querySelector('[data-rn="Image"]');
    const primeiro = no();
    r.rerender(tela("velha"));
    expect(no()).toBe(primeiro);
    r.rerender(tela("nova"));
    expect(no()).not.toBe(primeiro);
  });
});

describe("Image nativa quebrada sem texto", () => {
  it('com `alt=""`, a caixa não é imagem, e o `fallback` do app continua', () => {
    const r = render(<Envolve><Image source="http://x/a.jpg" alt="" testID="im" fallback={<>retry</>} /></Envolve>);
    falhar();
    const caixa = __instancias("View").filter((p) => p.testID === "im").at(-1)!;
    expect(caixa.accessible).toBe(false);
    expect(caixa.accessibilityRole).toBeUndefined();
    expect(r.container.textContent).toContain("retry");
  });
});
