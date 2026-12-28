// A FOTO E O TOCADOR QUANDO O ENDEREÇO MUDA, na web (27/12/2026, o item 13 da prontidão da 1.0). O que se mede com áudio e
// foto de verdade está em `tests/visual/midia-troca.spec.ts`; aqui, o que basta o evento: o custo de comparar o endereço,
// os jeitos de dar o endereço (`render`, `src` em objeto, `srcSet`) e os avisos que o app continua recebendo.
import {act, fireEvent, render, screen} from "@testing-library/react";
import {afterEach, describe, expect, it, vi} from "vitest";
import * as React from "react";
import {hydrateRoot} from "react-dom/client";
import {renderToString} from "react-dom/server";
import {AureaProvider, Image, MediaPlayer} from "../../packages/react/src/index.js";

const Envolve = ({children}: {children: React.ReactNode}) => <AureaProvider>{children}</AureaProvider>;
const falhar = (c: HTMLElement) => fireEvent.error(c.querySelector("img")!);
const quebrada = (c: HTMLElement) => c.querySelector(".image-broken") !== null;
afterEach(() => { vi.restoreAllMocks(); });

// Uma foto em base64 tem megabytes, e juntar, somar ou serializar o endereço a cada desenho copia tudo. A sonda faz as vezes
// do texto e conta toda conversão: `join`, `+`, texto montado e `JSON.stringify` passam por uma destas três portas.
describe("Image: comparar o endereço não copia a foto", () => {
  it("redesenhar não converte nenhum dos três endereços em texto", () => {
    let conversoes = 0;
    const contar = () => { conversoes++; return "data:image/png;base64,AAAA"; };
    const sonda = {toString: contar, valueOf: contar, toJSON: contar};
    const enderecos = {src: {src: sonda}, srcSet: {src: sonda}, srcDark: {src: sonda}} as object;
    const tela = (n: number) => <Envolve><Image {...enderecos} alt={`a${n}`} /></Envolve>;
    const r = render(tela(0));
    conversoes = 0;
    r.rerender(tela(1));
    r.rerender(tela(2));
    expect(conversoes).toBe(0);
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

describe("MediaPlayer: o `ref` do app", () => {
  it("em objeto, é preenchida com o elemento, segue a troca de tipo e se esvazia na saída", () => {
    const ref = React.createRef<HTMLVideoElement>();
    const tela = (kind: "audio" | "video") => <Envolve><MediaPlayer kind={kind} src="/a.wav" ref={ref} /></Envolve>;
    const r = render(tela("audio"));
    expect(ref.current).toBe(r.container.querySelector("audio"));
    r.rerender(tela("video"));
    expect(ref.current).toBe(r.container.querySelector("video"));
    r.unmount();
    expect(ref.current).toBeNull();
  });

  it("em função que devolve a limpeza, é a limpeza que roda, e o `null` nunca chega", () => {
    const limpou = vi.fn(), recebidos: unknown[] = [];
    const ref = (el: HTMLVideoElement | null) => { recebidos.push(el); return () => limpou(el); };
    const r = render(<Envolve><MediaPlayer kind="audio" src="/a.wav" ref={ref} /></Envolve>);
    const audio = r.container.querySelector("audio");
    r.unmount();
    expect(limpou).toHaveBeenCalledWith(audio);
    expect(limpou).toHaveBeenCalledTimes(recebidos.length);
    expect(recebidos).not.toContain(null);
  });
});

describe("MediaPlayer: o mudo na troca de tipo, no StrictMode", () => {
  type Caso = [nome: string, antes: boolean | undefined, depois: boolean | undefined, pessoa: boolean | null, fica: boolean];
  const CASOS: Caso[] = [
    ["o app nunca manda `muted` e a pessoa emudeceu: continua mudo", undefined, undefined, true, true],
    ["o app manda `muted` nas duas e a pessoa ligou o som: continua com som", true, true, false, false],
    ["o app manda `muted={false}` nas duas e a pessoa emudeceu: continua mudo", false, false, true, true],
    ["o app passa a mandar `muted`: vale o do app", undefined, true, null, true],
    ["o app deixa de mandar `muted`: vale o do app", true, undefined, null, false],
    ["o app muda `muted` para `false`: vale o do app", true, false, null, false],
  ];
  for (const [nome, antes, depois, pessoa, fica] of CASOS) {
    it(nome, () => {
      const tela = (kind: "audio" | "video", muted: boolean | undefined) =>
        <React.StrictMode><Envolve><MediaPlayer kind={kind} src="/a.wav" muted={muted} /></Envolve></React.StrictMode>;
      const r = render(tela("audio", antes));
      const audio = r.container.querySelector("audio")!;
      if (pessoa !== null) audio.muted = pessoa;
      audio.volume = 0.4;
      r.rerender(tela("video", depois));
      const video = r.container.querySelector("video")!;
      expect(video.muted).toBe(fica);
      expect(video.volume).toBe(0.4);
    });
  }
});

/** A página pronta do servidor: o HTML entra, `antes` mexe nos elementos como o navegador faria, e só então ela acende. */
async function doServidor(arvore: React.ReactElement, antes: (c: HTMLElement) => void) {
  const c = document.createElement("div");
  c.innerHTML = renderToString(arvore);
  document.body.append(c);
  antes(c);
  let raiz!: ReturnType<typeof hydrateRoot>;
  await act(async () => { raiz = hydrateRoot(c, arvore); });
  return {c, sair: () => { act(() => raiz.unmount()); c.remove(); }};
}
// Sem aviso nenhum: o `muted` e o `volume` de verdade do jsdom mandam `volumechange` depois, e a peça ouviria por ele.
const fingir = (el: Element, o: Record<string, unknown>) => {
  for (const [nome, value] of Object.entries(o)) Object.defineProperty(el, nome, {value, configurable: true});
};

describe("MediaPlayer na página pronta do servidor: o que o elemento já tinha", () => {
  const arvore = <Envolve><MediaPlayer kind="audio" src="/a.wav" /></Envolve>;

  it("o mudo, sem os metadados ainda", async () => {
    const p = await doServidor(arvore, (c) => fingir(c.querySelector("audio")!, {muted: true}));
    expect(screen.queryByRole("button", {name: "Unmute"})).not.toBeNull();
    p.sair();
  });

  it("o volume, sem os metadados ainda", async () => {
    const p = await doServidor(arvore, (c) => fingir(c.querySelector("audio")!, {volume: 0.3}));
    expect(p.c.querySelector<HTMLInputElement>(".media-volume")!.value).toBe("30");
    p.sair();
  });

  it("o carregado e a duração", async () => {
    const p = await doServidor(arvore, (c) =>
      fingir(c.querySelector("audio")!, {readyState: 1, duration: 30, buffered: {length: 1, start: () => 0, end: () => 15}}));
    expect(p.c.querySelector<HTMLElement>(".media-seek-buffered")!.style.width).toBe("50%");
    expect(p.c.querySelector(".media-time")!.textContent).toContain("0:30");
    p.sair();
  });
});

describe("Image na página pronta do servidor: a que já falhou", () => {
  const quebrado = (img: Element) => fingir(img, {complete: true, naturalWidth: 0, decode: () => Promise.reject(new Error("x"))});
  const arvore = (onError: () => void) =>
    <React.StrictMode><Envolve><Image src="/a.jpg" srcDark="/b.jpg" alt="a" loading="eager" onError={onError} /></Envolve></React.StrictMode>;

  it("as duas capturas quebradas: o app ouve uma vez cada, e sobra um substituto", async () => {
    const erro = vi.fn();
    const p = await doServidor(arvore(erro), (c) => c.querySelectorAll("img").forEach(quebrado));
    expect(erro).toHaveBeenCalledTimes(2);
    expect(p.c.querySelectorAll(".image-broken")).toHaveLength(1);
    p.sair();
  });

  it("só a escura quebrada: ela cai no substituto, e a clara fica", async () => {
    const erro = vi.fn();
    const p = await doServidor(arvore(erro), (c) => quebrado(c.querySelectorAll("img")[1]));
    expect(erro).toHaveBeenCalledTimes(1);
    expect(p.c.querySelector(".image-broken")!.className).toContain("image-theme-dark");
    expect(p.c.querySelector("img")!.getAttribute("src")).toBe("/a.jpg");
    p.sair();
  });
});
