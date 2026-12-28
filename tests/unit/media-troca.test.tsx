// A FOTO E O TOCADOR QUANDO O ENDEREÇO MUDA, na web (27/12/2026, o item 13 da prontidão da 1.0). O que se mede com áudio e
// foto de verdade está em `tests/visual/midia-troca.spec.ts`; aqui, o que basta o evento: o custo de comparar o endereço,
// os jeitos de dar o endereço (`render`, `src` em objeto, `srcSet`) e os avisos que o app continua recebendo.
import {act, fireEvent, render, screen} from "@testing-library/react";
import {afterEach, describe, expect, it, vi} from "vitest";
import * as React from "react";
import {hydrateRoot} from "react-dom/client";
import {renderToString} from "react-dom/server";
import {AureaProvider, Image, MediaPlayer} from "../../packages/react/src/index.js";
import {avisarSeJaQuebrou} from "../../packages/react/src/internal.js";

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
    // e com a foto quebrada, que é quando os endereços se comparam
    r.container.querySelectorAll("img").forEach((i) => fireEvent.error(i));
    conversoes = 0;
    r.rerender(tela(3));
    expect(quebrada(r.container)).toBe(true);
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
  await act(async () => { await new Promise((ok) => setTimeout(ok, 30)); });   // o aviso mandado de novo espera a vez dele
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

// A foto que ACABOU de falhar, num app comum: `complete` sem largura, e o aviso do navegador ainda na fila quando o efeito da
// peça roda. Se a peça mandar o dela, o app ouve duas vezes, e quem passa para a próxima foto da lista no `onError` pula a
// reserva boa. O navegador de mentira não tem essa fila: aqui o aviso é disparado depois das promessas, como lá.
describe("Image: a falha que o navegador ainda vai avisar", () => {
  const P = HTMLImageElement.prototype;
  const nomes = ["complete", "naturalWidth", "decode"] as const;
  const antes = nomes.map((n) => [n, Object.getOwnPropertyDescriptor(P, n)] as const);
  afterEach(() => { for (const [n, d] of antes) if (d) Object.defineProperty(P, n, d); else delete (P as unknown as Record<string, unknown>)[n]; });

  it("chega ao app uma vez só", async () => {
    Object.defineProperty(P, "complete", {configurable: true, get: () => true});
    Object.defineProperty(P, "naturalWidth", {configurable: true, get: () => 0});
    Object.defineProperty(P, "decode", {configurable: true, value: () => Promise.reject(new Error("x"))});
    const erro = vi.fn();
    const r = render(<Envolve><Image src="/a.jpg" alt="a" onError={erro} /></Envolve>);
    const img = r.container.querySelector("img")!;
    for (let i = 0; i < 5; i++) await Promise.resolve();      // só as promessas; nenhuma volta nova do navegador
    fireEvent.error(img);                                     // o aviso do navegador, que já estava na fila
    await act(async () => { await new Promise((ok) => setTimeout(ok, 30)); });
    expect(erro).toHaveBeenCalledTimes(1);
    expect(quebrada(r.container)).toBe(true);
  });

  // Na tela, o substituto costuma tirar o `<img>` antes; quando ele demora a sair, só o aviso ouvido segura o segundo.
  it("com o `<img>` ainda na página, o aviso que o navegador já mandou basta", async () => {
    const img = document.createElement("img");
    img.setAttribute("src", "/a.jpg");
    Object.defineProperties(img, {complete: {value: true}, naturalWidth: {value: 0}, decode: {value: () => Promise.reject(new Error("x"))}});
    document.body.append(img);
    let avisos = 0;
    img.addEventListener("error", () => { avisos++; });
    avisarSeJaQuebrou(img);
    for (let i = 0; i < 5; i++) await Promise.resolve();
    img.dispatchEvent(new Event("error"));
    await new Promise((ok) => setTimeout(ok, 30));
    expect(avisos).toBe(1);
    img.remove();
  });
});

describe("Image: a captura escura e o `sizes`", () => {
  // como a `Image` de um framework: monta o `srcSet` a partir do `sizes`, e sem ele baixa o arquivo grande
  const Quadro = ({src, sizes, srcSet, ...p}: React.ImgHTMLAttributes<HTMLImageElement>) =>
    <img {...p} src={src} sizes={sizes} srcSet={srcSet ?? `${src}?w=${sizes ? 100 : 1600} ${sizes ? 100 : 1600}w`} />;

  it("leva o `sizes`, e não o `srcSet` da clara", () => {
    const r = render(<Envolve><Image alt="a" src="/a.jpg" srcDark="/b.jpg" sizes="100px" render={<Quadro />} /></Envolve>);
    const escura = r.container.querySelector("img.image-theme-dark")!;
    expect(escura.getAttribute("sizes")).toBe("100px");
    expect(escura.getAttribute("srcset")).toBe("/b.jpg?w=100 100w");
    const outra = render(<Envolve><Image alt="b" src="/a.jpg" srcSet="/a.jpg 100w" srcDark="/b.jpg" sizes="100px" /></Envolve>);
    expect(outra.container.querySelector("img.image-theme-dark")!.hasAttribute("srcset")).toBe(false);
  });
});

describe("MediaPlayer: a troca de faixa com `autoPlay` só pergunta ao navegador quando há som", () => {
  it("muda, o começo é dele (que espera a mídia aparecer na tela); com som, o `play()` é quem conta", () => {
    const tocar = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    const tela = (src: string, muted: boolean) => <Envolve><MediaPlayer src={src} autoPlay muted={muted} /></Envolve>;
    const r = render(tela("/a.wav", true));
    r.rerender(tela("/b.wav", true));
    expect(tocar).not.toHaveBeenCalled();
    r.rerender(tela("/c.wav", false));
    expect(tocar).toHaveBeenCalledTimes(1);
  });
});

describe("MediaPlayer: o `muted` que vale na troca de tipo é o do desenho anterior, não o da montagem", () => {
  type Passo = ["audio" | "video", boolean];
  const tela = ([kind, muted]: Passo) => <React.StrictMode><Envolve><MediaPlayer kind={kind} src="/a.wav" muted={muted} /></Envolve></React.StrictMode>;
  for (const [nome, segundo] of [["na segunda troca de tipo", "video"], ["depois de o app mudar no mesmo elemento", "audio"]] as const) {
    it(`${nome}: o app manda igual, a pessoa ligou o som, e a escolha dela continua`, () => {
      const r = render(tela(["audio", false]));
      r.rerender(tela([segundo, true]));
      const meio = () => r.container.querySelector<HTMLMediaElement>("audio, video")!;
      meio().muted = false;
      r.rerender(tela([segundo === "video" ? "audio" : "video", true]));
      expect(meio().muted).toBe(false);
    });
  }
});
