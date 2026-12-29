// A PERGUNTA DE TELA DO JAVASCRIPT É EM `em` (ADR-0092), e o aviso do `aurea.js` fala a língua da página.
//
// Numa consulta de mídia, `em` é a fonte que a pessoa escolheu no navegador; `px` não é. Uma pergunta em px no JavaScript
// discorda do CSS com a letra aumentada: o CSS já mostra a gaveta e o JavaScript ainda acha que a tela é larga.
// Provado contra o defeito: com as fontes de antes, a trava acha os três `px` e o aviso em inglês reprova.
import {readFileSync, readdirSync} from "node:fs";
import {join} from "node:path";
import {afterEach, describe, expect, it, vi} from "vitest";

/** `(min-width: 768px)`, `(width < ${N}px)`, `(768px <= width)`. */
const EM_PX = /\(\s*(?:(?:(?:min|max)-)?(?:width|height)\s*(?::|[<>]=?)\s*(?:\$\{[^}]*\}|[\d.]+)px|(?:\$\{[^}]*\}|[\d.]+)px\s*[<>]=?\s*(?:width|height))/g;
// O contêiner mede o espaço da caixa, e não a tela: continua em px. O comentário não pergunta nada.
const perguntas = (fonte: string) => fonte.split("\n")
  .filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l) && !l.includes("@container"))
  .join("\n").match(EM_PX) ?? [];

const fontes = readdirSync("packages").flatMap((p) => {
  try {
    return readdirSync(join("packages", p, "src"), {recursive: true, encoding: "utf8"})
      .filter((f) => /\.(tsx?|m?js)$/.test(f)).map((f) => join("packages", p, "src", f));
  } catch { return []; }
});

describe("as perguntas de tela do JavaScript dos pacotes", () => {
  it("nenhuma é em px", () => {
    expect(fontes.length).toBeGreaterThan(20);
    expect(fontes.flatMap((f) => perguntas(readFileSync(f, "utf8")).map((q) => `${f}: ${q}`))).toEqual([]);
  });

  it("a trava acha as três formas de antes", () => {
    expect(perguntas('matchMedia("(min-width: 768px)")')).toHaveLength(1);
    expect(perguntas("const Q=`(width < ${ESCALA.lg}px)`;")).toHaveLength(1);
    expect(perguntas('"(1280px <= width)"')).toHaveLength(1);
    expect(perguntas('matchMedia("(width < 64em)")')).toEqual([]);
  });
});

describe("o aurea.js fala a língua da página", () => {
  afterEach(() => { document.body.innerHTML = ""; document.documentElement.lang = ""; vi.useRealTimers(); });

  // O script lê a língua quando carrega: cada caso carrega o seu. O clique é delegado no `document`, e os de um caso
  // anterior continuam ouvindo — por isso o aviso se pede pela API, e não por clique.
  it.each([
    ["pt-BR", "Dispensar notificação", "Mais"],
    ["en", "Dismiss notification", "More"],
    ["es", "Dismiss notification", "More"],
  ])("em %s", (lang, fechar, mais) => {
    vi.useFakeTimers();
    document.documentElement.lang = lang;
    document.body.innerHTML = '<div class="toolbar" role="toolbar"><button type="button">A</button></div>';
    new Function(readFileSync("packages/core/src/aurea.js", "utf8"))();
    vi.advanceTimersByTime(50);
    const aurea = (window as unknown as {Aurea: {showToast(t: string): HTMLElement}}).Aurea;
    expect(aurea.showToast("x").querySelector("button")!.getAttribute("aria-label")).toBe(fechar);
    expect(document.querySelector(".toolbar-more")!.getAttribute("aria-label")).toBe(mais);
  });
});
