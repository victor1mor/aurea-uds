// A FOTO E O TOCADOR QUANDO O ENDEREÇO MUDA, na web (27/12/2026, o item 13 da prontidão da 1.0). O que se mede com áudio e
// foto de verdade está em `tests/visual/midia-troca.spec.ts`; aqui, o que basta o evento: o custo de comparar o endereço,
// os jeitos de dar o endereço (`render`, `src` em objeto, `srcSet`) e os avisos que o app continua recebendo.
import {fireEvent, render} from "@testing-library/react";
import {afterEach, describe, expect, it, vi} from "vitest";
import * as React from "react";
import {AureaProvider, Image, MediaPlayer} from "../../packages/react/src/index.js";

const Envolve = ({children}: {children: React.ReactNode}) => <AureaProvider>{children}</AureaProvider>;
const falhar = (c: HTMLElement) => fireEvent.error(c.querySelector("img")!);
const quebrada = (c: HTMLElement) => c.querySelector(".image-broken") !== null;
afterEach(() => { vi.restoreAllMocks(); });

describe("Image: comparar o endereço não copia a foto", () => {
  it("foto em base64: redesenhar não junta os endereços num texto novo", () => {
    const foto = "data:image/png;base64," + "A".repeat(100_000);
    const tela = (n: number) => <Envolve><Image src={foto} srcSet={`${foto} 1x`} srcDark={foto} alt={`a${n}`} /></Envolve>;
    const r = render(tela(0));
    const juntar = Array.prototype.join;
    let maior = 0;
    vi.spyOn(Array.prototype, "join").mockImplementation(function (this: unknown[], s?: string) {
      const x = juntar.call(this, s);
      maior = Math.max(maior, x.length);
      return x;
    });
    r.rerender(tela(1));
    expect(maior).toBeLessThan(foto.length);
  });
});

describe("Image: a foto volta com o endereço novo, do jeito que o app o der", () => {
  it("por `render`", () => {
    const tela = (x: string) => <Envolve><Image alt="a" render={<img src={x} />} /></Envolve>;
    const r = render(tela("/a.jpg"));
    falhar(r.container);
    expect(quebrada(r.container)).toBe(true);
    r.rerender(tela("/b.jpg"));
    expect(r.container.querySelector("img")!.getAttribute("src")).toBe("/b.jpg");
  });

  it("por `src` em objeto (o arquivo importado de um framework)", () => {
    // o tipo da peça é o do `<img>`; o `render` de um framework aceita o objeto
    const Outra = ({src, ...p}: {src?: {src: string}}) => <img {...p} src={src?.src} />;
    const tela = (x: string) => <Envolve><Image alt="a" {...{src: {src: x}} as object} render={<Outra />} /></Envolve>;
    const r = render(tela("/a.jpg"));
    falhar(r.container);
    r.rerender(tela("/a.jpg"));
    expect(quebrada(r.container)).toBe(true);   // o mesmo endereço, num objeto novo
    r.rerender(tela("/b.jpg"));
    expect(r.container.querySelector("img")!.getAttribute("src")).toBe("/b.jpg");
  });

  it("por `srcSet`", () => {
    const tela = (x: string) => <Envolve><Image alt="a" srcSet={x} /></Envolve>;
    const r = render(tela("/a.jpg 1x"));
    falhar(r.container);
    r.rerender(tela("/b.jpg 1x"));
    expect(r.container.querySelector("img")!.getAttribute("srcset")).toBe("/b.jpg 1x");
  });
});

describe("MediaPlayer: os avisos do app continuam", () => {
  it("`onEmptied` e `onError` chegam ao app", () => {
    const esvaziou = vi.fn(), errou = vi.fn();
    const r = render(<Envolve><MediaPlayer kind="audio" src="/a.wav" onEmptied={esvaziou} onError={errou} /></Envolve>);
    const audio = r.container.querySelector("audio")!;
    fireEvent.emptied(audio);
    fireEvent.error(audio);
    expect(esvaziou).toHaveBeenCalledTimes(1);
    expect(errou).toHaveBeenCalledTimes(1);
  });
});
