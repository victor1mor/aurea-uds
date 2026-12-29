// GUARDAR A FILA DO `FileInput` NO ESTADO DO APP (item 15c, 28/12/2026). O `onQueueChange` saía de DENTRO da atualização
// de estado da peça: `setState` no app dava "Cannot update a component while rendering a different component", e no modo
// estrito a chamada dobrava. Fica aqui:
//   1. nenhum erro no console, e um aviso por mudança da fila, no modo normal e no estrito;
//   2. a peça que saiu da tela no meio de um envio não avisa mais (o aborto dela não é coisa para o app guardar);
//   3. o envio usa o `onQueueChange` de agora, e não o de quando começou;
//   4. o arquivo tirado não volta com o progresso atrasado, nem gera aviso;
//   5. a peça escondida e mostrada de novo (`Activity`) conta o que mudou enquanto esteve fora.
import {act, fireEvent, render} from "@testing-library/react";
import * as React from "react";
import {afterEach, beforeAll, beforeEach, describe, expect, it, vi} from "vitest";
import {FileInput, type FileQueueItem, type UploadContext} from "../../packages/react/src/index";

beforeAll(() => {
  URL.createObjectURL = () => "blob:previa";
  URL.revokeObjectURL = () => {};
});
let erros: ReturnType<typeof vi.spyOn>;
beforeEach(() => { erros = vi.spyOn(console, "error"); });
afterEach(() => { erros.mockRestore(); });

type Envio = {ctx: UploadContext; fim: () => void};
/** Um transporte na mão do teste: cada envio espera o `fim`, e o aborto o rejeita. */
function transporte() {
  const envios: Envio[] = [];
  const upload = (_file: File, ctx: UploadContext) => new Promise<void>((ok, falha) => {
    ctx.signal.addEventListener("abort", () => { ctx.onProgress(0.9); falha(new Error("abort")); });
    envios.push({ctx, fim: ok});
  });
  return {envios, upload};
}

const foto = (nome: string) => new File(["abc"], nome, {type: "image/png"});
const resumo = (f: FileQueueItem[]) => f.map(i => `${i.name}:${i.status}:${i.progress}${i.checksum ? ":soma" : ""}`).join(" ");
const assentar = () => act(async () => { await new Promise(r => setTimeout(r, 20)); });
const escolher = (tela: HTMLElement, ...arquivos: File[]) =>
  act(async () => { fireEvent.change(tela.querySelector("input[type=file]")!, {target: {files: arquivos}}); });
const clicar = (tela: HTMLElement, nome: string) =>
  act(async () => { fireEvent.click([...tela.querySelectorAll("button")].find(b => (b.getAttribute("aria-label") ?? b.textContent) === nome)!); });

/** O app que faz o que a ficha diz: guarda a fila no próprio estado, com o `onQueueChange` escrito na linha. */
function App({avisos, upload, ...resto}: {avisos: string[]; upload: ReturnType<typeof transporte>["upload"]} & Record<string, unknown>) {
  const [fila, setFila] = React.useState<FileQueueItem[]>([]);
  return <>
    <FileInput multiple upload={upload} onQueueChange={f => { avisos.push(resumo(f)); setFila(f); }} {...resto}/>
    <output>{resumo(fila)}</output>
  </>;
}

for (const estrito of [false, true]) {
  const Modo = estrito ? React.StrictMode : React.Fragment;

  describe(`a fila no estado do app (${estrito ? "modo estrito" : "modo normal"})`, () => {
    it("envio, prévia e soma: nenhum erro, um aviso por mudança, e o app com a fila certa", async () => {
      const avisos: string[] = [], t = transporte();
      const tela = render(<Modo><App avisos={avisos} upload={t.upload} preview checksum/></Modo>).container;
      await escolher(tela, foto("a.png"));
      await assentar();
      await act(async () => { t.envios[0]!.ctx.onProgress(0.5); });
      await act(async () => { t.envios[0]!.ctx.onProgress(0.5); });
      await act(async () => { t.envios[0]!.fim(); });
      await assentar();
      expect(erros).not.toHaveBeenCalled();
      expect(avisos).toEqual([
        "a.png:pending:0",
        "a.png:uploading:0",
        "a.png:uploading:0:soma",
        "a.png:uploading:0.5:soma",
        "a.png:done:1:soma",
      ]);
      expect(tela.querySelector("output")!.textContent).toBe("a.png:done:1:soma");
    });

    it("pausar tudo, retomar tudo e o conflito de nome: um aviso por mudança", async () => {
      const avisos: string[] = [], t = transporte();
      const tela = render(<Modo><App avisos={avisos} upload={t.upload}/></Modo>).container;
      await escolher(tela, foto("a.png"), foto("b.png"));
      await clicar(tela, "Pause upload");
      await clicar(tela, "Resume upload");
      await escolher(tela, foto("a.png"));
      await clicar(tela, "Replace");
      await assentar();
      expect(erros).not.toHaveBeenCalled();
      expect(avisos).toEqual([
        "a.png:pending:0 b.png:pending:0",
        "a.png:uploading:0 b.png:pending:0",
        "a.png:uploading:0 b.png:uploading:0",
        // o aborto de cada um manda 0.9 pelo `onProgress` do transporte deste teste, e depois vira "pausado"
        "a.png:uploading:0.9 b.png:uploading:0",
        "a.png:uploading:0.9 b.png:uploading:0.9",
        "a.png:paused:0.9 b.png:uploading:0.9",
        "a.png:paused:0.9 b.png:paused:0.9",
        "a.png:uploading:0.9 b.png:paused:0.9",
        "a.png:uploading:0.9 b.png:uploading:0.9",
        // substituir: o aborto do antigo (ele ainda está na lista), a lista nova, e o envio do novo
        "b.png:uploading:0.9 a.png:pending:0",
        "b.png:uploading:0.9 a.png:uploading:0",
      ]);
      expect(tela.querySelector("output")!.textContent).toBe(avisos.at(-1));
    });

    it("a peça sai da tela no meio do envio: nem o progresso nem o cancelamento chegam ao app", async () => {
      const avisos: string[] = [], t = transporte();
      const {container, unmount} = render(<Modo><App avisos={avisos} upload={t.upload}/></Modo>);
      await escolher(container, foto("a.png"));
      const antes = avisos.length;
      await act(async () => { unmount(); });
      await assentar();
      expect(t.envios[0]!.ctx.signal.aborted).toBe(true);
      expect(avisos.slice(antes)).toEqual([]);
    });

    it("o envio avisa o `onQueueChange` de agora, e não o de quando começou", async () => {
      const t = transporte(), velho = vi.fn(), novo = vi.fn();
      const desenho = (fn: (f: FileQueueItem[]) => void) => <Modo><FileInput upload={t.upload} onQueueChange={fn}/></Modo>;
      const {container, rerender} = render(desenho(velho));
      await escolher(container, foto("a.png"));
      rerender(desenho(novo));
      velho.mockClear();
      await act(async () => { t.envios[0]!.ctx.onProgress(0.5); });
      await act(async () => { t.envios[0]!.fim(); });
      await assentar();
      expect(velho).not.toHaveBeenCalled();
      expect(novo.mock.calls.map(c => resumo(c[0]))).toEqual(["a.png:uploading:0.5", "a.png:done:1"]);
    });

    it("tirar com a linha fechando: quem ouve é o `onQueueChange` de quando ela termina de fechar", async () => {
      // o jsdom não tem `animate` nem a folha; com os dois, a linha fecha com a mola e o aviso só sai no fim
      const antes = Element.prototype.animate;
      Element.prototype.animate = () => ({}) as Animation;
      document.documentElement.style.setProperty("--spring-smooth", "300ms linear");
      try {
        const velho = vi.fn(), novo = vi.fn();
        const desenho = (fn: (f: FileQueueItem[]) => void) => <Modo><FileInput onQueueChange={fn}/></Modo>;
        const {container, rerender} = render(desenho(velho));
        await escolher(container, foto("a.png"));
        velho.mockClear();
        await clicar(container, "Remove a.png");
        expect(container.querySelector("[data-closing]")).not.toBeNull();
        rerender(desenho(novo));
        await act(async () => { await new Promise(r => setTimeout(r, 1500)); });
        expect(velho).not.toHaveBeenCalled();
        expect(novo.mock.calls).toEqual([[[]]]);
      } finally { Element.prototype.animate = antes; document.documentElement.removeAttribute("style"); }
    });

    it("o arquivo tirado no meio do envio não volta, e o que chega depois não avisa", async () => {
      const avisos: string[] = [], t = transporte();
      const tela = render(<Modo><App avisos={avisos} upload={t.upload}/></Modo>).container;
      await escolher(tela, foto("a.png"));
      await clicar(tela, "Pause upload a.png");
      await clicar(tela, "Remove a.png");
      await assentar();
      const antes = avisos.length;
      await act(async () => { t.envios[0]!.ctx.onProgress(0.7); t.envios[0]!.fim(); });
      await assentar();
      expect(avisos.at(-1)).toBe("");
      expect(avisos.slice(antes)).toEqual([]);
      expect(tela.querySelectorAll(".file-item")).toHaveLength(0);
    });

    it("escondida e mostrada de novo (Activity): a linha mostra cancelado, e o app só ouve quando ela volta", async () => {
      const avisos: string[] = [], t = transporte();
      const desenho = (mode: "visible" | "hidden") =>
        <Modo><React.Activity mode={mode}><App avisos={avisos} upload={t.upload}/></React.Activity></Modo>;
      const {container, rerender} = render(desenho("visible"));
      await escolher(container, foto("a.png"));
      const antes = avisos.length;
      await act(async () => { rerender(desenho("hidden")); });
      await assentar();
      expect(avisos.slice(antes)).toEqual([]);
      await act(async () => { rerender(desenho("visible")); });
      await assentar();
      expect(avisos.slice(antes)).toEqual(["a.png:canceled:0.9"]);
      expect(container.querySelector(".field-error")!.textContent).toBe("Upload canceled");
      expect(erros).not.toHaveBeenCalled();
    });
  });
}
