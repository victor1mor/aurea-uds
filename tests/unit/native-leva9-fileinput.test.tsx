// Leva 9 (01/01/2027) — o `FileInput` do nativo ganha a FILA DE ENVIO que só a web tinha: `upload`, `multiple` (com o
// aviso de nome repetido), `initialQueue`/`onQueueChange`, `preview`, `label` e `hint`. Aqui se prova o contrato com os
// dublês; o desenho, no navegador. Sem essas opções a peça é a de antes (`native-r21.test.tsx` continua valendo).
import {render, act} from "@testing-library/react";
import {beforeEach, describe, expect, it, vi} from "vitest";
import * as React from "react";
import {__definirPlataforma, __instancias, __limpar, Share} from "./native-stubs/react-native";
import {__definirDocumentos, __limparDocumentos, __pedidos} from "./native-stubs/expo-document-picker";
import {AureaProvider, criarRegistroDeIcones, defaultStrings as f} from "../../packages/native/src/index.js";
import {FileInput, type FileQueueItem, type UploadContext, type AureaFile} from "../../packages/native/src/arquivo.js";

const Glifo = () => null;
const ICONES = criarRegistroDeIcones(Object.fromEntries(["paperclip", "file-text", "x", "pause", "play",
  "arrow-counter-clockwise", "check-circle", "copy"].map((n) => [n, Glifo])));
const Envolve = ({children}: {children: React.ReactNode}) => <AureaProvider icons={ICONES}>{children}</AureaProvider>;
const botao = (nome: string) => __instancias("Pressable").filter((p) => p.accessibilityLabel === nome).at(-1);
const gatilho = () => __instancias("Pressable").filter((p) =>
  typeof p.accessibilityLabel === "string" && p.accessibilityLabel.endsWith(f.fileChoose)).at(-1);
const apertar = async (p: Record<string, unknown> | undefined) => {
  expect(p, "o botão está na tela").toBeDefined();
  await act(async () => { await (p!.onPress as (e?: unknown) => unknown)({nativeEvent: {}}); });
};
const escolher = () => apertar(gatilho());
// o `Button` de texto não leva rótulo: acha-se pelo texto que ele desenha
const temTexto = (no: unknown, x: string): boolean => no === x
  || (Array.isArray(no) ? no.some((n) => temTexto(n, x))
    : React.isValidElement<{children?: unknown}>(no) && temTexto(no.props.children, x));
const comTexto = (x: string) => __instancias("Pressable").filter((p) => temTexto(p.children, x)).at(-1);
const ativo = (nome: string, mimeType = "application/pdf") =>
  ({uri: `file:///cache/${nome}`, name: nome, size: 2048, mimeType, lastModified: 0});
const sistema = (...nomes: string[]) => __definirDocumentos({canceled: false, assets: nomes.map((n) => ativo(n))});
// os textos da última pintura: a árvore do teste, e não o registro (que guarda tudo o que já passou)
const tela = (r: ReturnType<typeof render>) => r.container.textContent ?? "";

/** Um envio que o teste controla: cada chamada guarda o contexto e espera a ordem. */
function envio() {
  const chamadas: {file: AureaFile; ctx: UploadContext; ok: () => void; falhar: () => void}[] = [];
  const upload = vi.fn((file: AureaFile, ctx: UploadContext) => new Promise<void>((ok, falhar) => {
    chamadas.push({file, ctx, ok, falhar: () => falhar(new Error("rede"))});
  }));
  return {upload, chamadas};
}
const resposta = async (fn: () => void) => { await act(async () => { fn(); await Promise.resolve(); await Promise.resolve(); }); };

beforeEach(() => { __limparDocumentos(); __limpar(); __definirPlataforma("android"); });

describe("leva 9 · FileInput com upload", () => {
  it("escolher envia o arquivo, anda a barra e termina com o recibo", async () => {
    const {upload, chamadas} = envio();
    const fila = vi.fn(), mudar = vi.fn();
    const r = render(<Envolve><FileInput testID="a" upload={upload} onQueueChange={fila} onValueChange={mudar} /></Envolve>);
    sistema("nota.pdf");
    await escolher();
    expect(upload).toHaveBeenCalledTimes(1);
    expect(chamadas[0].file.uri).toBe("file:///cache/nota.pdf");
    expect(chamadas[0].ctx.resumeFrom).toBe(0);
    expect(mudar.mock.calls[0][0].map((a: AureaFile) => a.name)).toEqual(["nota.pdf"]);
    await resposta(() => chamadas[0].ctx.onProgress(0.4));
    expect(tela(r)).toContain("40%");
    expect((fila.mock.calls.at(-1)![0] as FileQueueItem[])[0]).toMatchObject({status: "uploading", progress: 0.4, bytes: 2048});
    await resposta(chamadas[0].ok);
    expect((fila.mock.calls.at(-1)![0] as FileQueueItem[])[0]).toMatchObject({status: "done", progress: 1});
    // o Android fala pela região viva (no iPhone, o anúncio)
    expect(tela(r)).toContain(`${f.uploadComplete}: nota.pdf`);
    expect(tela(r)).toContain(f.uploadReceipt);
    const partilhar = vi.spyOn(Share, "share");
    await apertar(comTexto(f.uploadReceiptShare));
    expect(partilhar).toHaveBeenCalledWith({message: expect.stringContaining("nota.pdf\tdone\t")});
    partilhar.mockRestore();
  });

  it("pausar aborta e retomar manda de onde parou; cancelar e tentar de novo começam do zero", async () => {
    const {upload, chamadas} = envio();
    const r = render(<Envolve><FileInput upload={upload} /></Envolve>);
    sistema("nota.pdf");
    await escolher();
    await resposta(() => chamadas[0].ctx.onProgress(0.5));
    await apertar(botao(`${f.uploadPause} nota.pdf`));
    expect(chamadas[0].ctx.signal.aborted).toBe(true);
    await resposta(chamadas[0].falhar);
    expect(tela(r)).toContain(`${f.uploadPaused} · 50%`);
    await apertar(botao(`${f.uploadResume} nota.pdf`));
    expect(chamadas[1].ctx.resumeFrom).toBe(0.5);
    await apertar(botao(`${f.uploadCancel} nota.pdf`));
    expect(chamadas[1].ctx.signal.aborted).toBe(true);
    // o envio que ignora o sinal e responde depois não desfaz o cancelado
    await resposta(chamadas[1].ok);
    expect(tela(r)).toContain(f.uploadCanceled);
    await apertar(botao(`${f.uploadRetry} nota.pdf`));
    expect(chamadas[2].ctx.resumeFrom).toBe(0);
    await resposta(chamadas[2].falhar);
    expect(tela(r)).toContain(f.uploadError);
    expect(botao(`${f.uploadRetry} nota.pdf`)).toBeDefined();
  });

  it("com `value`, só envia o que o app guardou: o atrasado envia quando guardar, o que recusa não envia", async () => {
    const {upload} = envio();
    const mudar = vi.fn();
    const r = render(<Envolve><FileInput value={[]} upload={upload} onValueChange={mudar} /></Envolve>);
    sistema("nota.pdf");
    await escolher();
    expect(mudar).toHaveBeenCalledTimes(1);
    expect(upload, "o app ainda não guardou").not.toHaveBeenCalled();
    await act(async () => { r.rerender(<Envolve><FileInput value={mudar.mock.calls[0][0]} upload={upload} onValueChange={mudar} /></Envolve>); });
    expect(upload).toHaveBeenCalledTimes(1);
    const sinal = (upload.mock.calls[0][1] as UploadContext).signal;
    await act(async () => { r.rerender(<Envolve><FileInput value={[]} upload={upload} onValueChange={mudar} /></Envolve>); });
    expect(sinal.aborted, "o app tirou: o envio para").toBe(true);
  });

  it("sair da tela aborta o que estava subindo", async () => {
    const {upload, chamadas} = envio();
    const r = render(<Envolve><FileInput upload={upload} /></Envolve>);
    sistema("nota.pdf");
    await escolher();
    act(() => { r.unmount(); });
    expect(chamadas[0].ctx.signal.aborted).toBe(true);
  });
});

describe("leva 9 · FileInput com vários", () => {
  it("`multiple` soma as escolhas, sem limite, e pede vários ao sistema", async () => {
    const mudar = vi.fn();
    const r = render(<Envolve><FileInput multiple onValueChange={mudar} /></Envolve>);
    sistema("a.pdf", "b.pdf");
    await escolher();
    sistema("c.pdf");
    await escolher();
    expect(__pedidos.at(-1)).toMatchObject({multiple: true});
    expect(mudar.mock.calls.at(-1)![0].map((x: AureaFile) => x.name)).toEqual(["a.pdf", "b.pdf", "c.pdf"]);
    expect(tela(r)).toContain("c.pdf");
    expect(gatilho()).toBeDefined();
  });

  it("nome repetido pergunta antes: substituir, manter os dois ou pular", async () => {
    const mudar = vi.fn();
    const r = render(<Envolve><FileInput multiple onValueChange={mudar} /></Envolve>);
    sistema("a.pdf");
    await escolher();
    const responder = async (rotulo: string) => {
      await escolher();
      expect(tela(r)).toContain(`${f.fileConflict}: a.pdf`);
      await apertar(comTexto(rotulo));
      expect(tela(r)).not.toContain(f.fileConflict);
    };
    await responder(f.fileSkip);
    expect(mudar).toHaveBeenCalledTimes(1);
    await responder(f.fileKeepBoth);
    expect(mudar.mock.calls.at(-1)![0]).toHaveLength(2);
    await responder(f.fileReplace);
    expect(mudar.mock.calls.at(-1)![0]).toHaveLength(2);
  });
});

describe("leva 9 · o limite no conflito de nome", () => {
  it("Substituir um arquivo que já saiu, com a lista cheia, não passa do limite", async () => {
    const mudar = vi.fn();
    const r = render(<Envolve><FileInput multiple max={2} onValueChange={mudar} /></Envolve>);
    sistema("a.pdf");
    await escolher();
    await escolher(); // a pergunta fica em espera
    await apertar(botao(`${f.fileRemove} a.pdf`));
    sistema("b.pdf", "c.pdf");
    await escolher();
    await apertar(comTexto(f.fileReplace));
    expect(mudar.mock.calls.at(-1)![0].map((x: AureaFile) => x.name)).toEqual(["b.pdf", "c.pdf"]);
    expect(tela(r)).not.toContain(f.fileConflict);
  });
});

describe("leva 9 · a linha subindo numa tela estreita", () => {
  it("o nome guarda 80 e a barra cede; antes da subida e depois, a linha é a de sempre", async () => {
    const {upload, chamadas} = envio();
    render(<Envolve><FileInput upload={upload} /></Envolve>);
    sistema("relatorio-trimestral.pdf");
    await escolher();
    const estiloDe = (v: Record<string, unknown>) => Object.assign({}, ...[v.style].flat(5).filter(Boolean));
    const linhaDoNome = () => __instancias("View").filter((v) => String(v.accessibilityLabel).startsWith("relatorio")).at(-1)!;
    expect(estiloDe(linhaDoNome())).toMatchObject({minWidth: 80});
    expect(estiloDe(__instancias("View").filter((v) => v.accessibilityRole === "progressbar").at(-1)!)).toMatchObject({flexShrink: 1, minWidth: 32});
    await resposta(chamadas[0].ok);
    expect(estiloDe(linhaDoNome()).minWidth).toBe(0);
    // pronto, o tamanho não quebra em duas linhas
    expect(estiloDe(__instancias("Text").filter((x) => /^2(\.0)? KB$/i.test(String(x.children))).at(-1)!)).toMatchObject({flexShrink: 0});
  });
});

describe("leva 9 · FileInput com fila guardada, miniatura, rótulo e dica", () => {
  const guardada: FileQueueItem[] = [
    {id: "f0", name: "subindo.pdf", bytes: 100, status: "uploading", progress: 0.3},
    {id: "f1", name: "pronto.pdf", bytes: 2048, status: "done", progress: 1, checksum: "abcdef0123456789"},
  ];

  it("`initialQueue`: o que estava em andamento volta cancelado, sem repetir, e não avisa à toa", async () => {
    const {upload} = envio();
    const fila = vi.fn();
    const r = render(<Envolve><FileInput multiple upload={upload} initialQueue={guardada} onQueueChange={fila} /></Envolve>);
    expect(tela(r)).toContain("subindo.pdf");
    expect(tela(r)).toContain(f.uploadCanceled);
    expect(tela(r)).toContain("abcdef01");
    expect(botao(`${f.uploadRetry} subindo.pdf`)).toBeUndefined();
    expect(upload).not.toHaveBeenCalled();
    expect(fila).not.toHaveBeenCalled();
    // um arquivo novo não repete o id restaurado
    sistema("novo.pdf");
    await escolher();
    expect((fila.mock.calls.at(-1)![0] as FileQueueItem[]).map((x) => x.id)).toEqual(["f0", "f1", "f2"]);
  });

  it("`preview` mostra a imagem no lugar do ícone", async () => {
    render(<Envolve><FileInput preview /></Envolve>);
    __definirDocumentos({canceled: false, assets: [ativo("foto.png", "image/png")]});
    await escolher();
    expect(__instancias("Image").at(-1)).toMatchObject({source: {uri: "file:///cache/foto.png"}});
  });

  it("`label` e `hint`: o nome em cima e no leitor, a dica embaixo do gatilho", () => {
    const r = render(<Envolve><FileInput label="Invoice" hint="PDF up to 5 MB" /></Envolve>);
    expect(tela(r)).toContain("Invoice");
    expect(tela(r)).toContain("PDF up to 5 MB");
    expect(gatilho()!.accessibilityLabel).toBe(`Invoice, ${f.fileChoose}`);
    expect(gatilho()!.accessibilityHint).toBe("PDF up to 5 MB");
  });
});
