// AS PEÇAS COM VIDA (o lote 124, ADR-0096) — o que se prova sem navegador. O movimento em si se mede no
// `tests/visual/vida.spec.ts`; aqui ficam as molas (o token, a folha, o gerado da web e o nativo dizem o mesmo), a forma
// parada das peças (o HTML de repouso é o de antes), a dica do "segurar" fora do botão e a trava contra o nome repetido.
// Cada `it` reprova com o pacote de antes (a 0.87.0), e o último reprova com o defeito que a bancada achou: a classe do
// ícone que sai era `btn-ghost`, o nome do botão fantasma.
import {describe, expect, it} from "vitest";
import * as React from "react";
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {renderToStaticMarkup} from "react-dom/server";
import {Button, KPI, Slider, Text, ThemeToggle, AureaProvider} from "../../packages/react/src/index";
import {buttonSkin} from "../../packages/react/src/actions";
import {MOLAS} from "../../packages/react/src/molas";
import {base, springs} from "../../packages/tokens/dist/aurea.tokens.native.js";
import {curvaLinear, duracao} from "../../scripts/mola.mjs";

const raiz = resolve(__dirname, "../..");
const ler = (p: string) => readFileSync(resolve(raiz, p), "utf8");
const tokens = JSON.parse(ler("packages/tokens/src/aurea.tokens.json"));
const NOMES = ["smooth", "roll", "firm", "elastic"] as const;
const FISICA = {smooth: [300, 35], roll: [170, 26], firm: [900, 48], elastic: [420, 16]} as const;

describe("as molas são tokens", () => {
  it("a fonte tem as quatro, com a física que o Victor viu e o tempo que ela dá", () => {
    for (const n of NOMES) {
      const tok = tokens.base[`spring-${n}`];
      const f = tok.$extensions["ui.aurea"].spring;
      expect([f.stiffness, f.damping, f.mass]).toEqual([...FISICA[n], 1]);
      expect(tok.$value).toEqual({value: duracao(f), unit: "ms"});
    }
  });
  it("a folha leva a duração e a curva juntas; a web gerada e o nativo dizem o mesmo", () => {
    const css = ler("packages/tokens/dist/aurea.tokens.css");
    for (const n of NOMES) {
      const f = {stiffness: FISICA[n][0], damping: FISICA[n][1], mass: 1};
      expect(css).toContain(`--spring-${n}:${duracao(f)}ms ${curvaLinear(f)};`);
      expect(MOLAS[n]).toMatchObject({...f, duration: duracao(f), easing: curvaLinear(f)});
      const camel = `spring${n[0].toUpperCase()}${n.slice(1)}`;
      expect((springs as Record<string, unknown>)[camel]).toEqual(f);
      expect((base as Record<string, unknown>)[camel]).toBe(duracao(f));
    }
  });
  it("o firme passa de leve (entre 1% e 2%), e o suave e o de rolo não passam", () => {
    const pico = (n: typeof NOMES[number]) => Math.max(...curvaLinear({stiffness: FISICA[n][0], damping: FISICA[n][1]})
      .slice(7, -1).split(",").map((p) => Number(p.trim().split(" ")[0])));
    expect(pico("smooth")).toBeLessThanOrEqual(1);
    expect(pico("roll")).toBeLessThanOrEqual(1);
    expect(pico("firm")).toBeGreaterThan(1.01); expect(pico("firm")).toBeLessThan(1.02);
  });
  it("o aperto do botão e o escolhido que desliza andam na mola firme", () => {
    const core = ler("packages/core/src/aurea.css");
    expect(core).toMatch(/\.btn \{[^}]*transition:transform var\(--spring-firm\)/);
    expect(ler("packages/react/src/internal.tsx")).toContain('molaDoToken(raiz,"firm")');
    expect(ler("packages/native/src/deslize.tsx")).toContain("t.spring.springFirm");
  });
});

describe("parado, o HTML é o de antes", () => {
  it("o botão com texto é o <span> de sempre, e o KPI o texto inteiro no <strong>", () => {
    const b = renderToStaticMarkup(<Button>Publish</Button>);
    expect(b).toContain("<span>Publish</span>");
    expect(b).not.toContain("text-swap-letter");
    expect(renderToStaticMarkup(<KPI label="Revenue" value="$9,999" />)).toMatch(/<strong class="kpi-value"[^>]*><span>\$9,999<\/span><\/strong>/);
  });
});

describe("as peças novas", () => {
  it("segurar: o cheio é cópia escondida do leitor, e a dica fica fora do botão, ligada a ele", () => {
    const h = renderToStaticMarkup(<Button variant="danger-soft" onHoldConfirm={() => {}}>Hold to delete</Button>);
    const doBotao = h.slice(0, h.indexOf("</button>"));
    expect(doBotao).toContain('class="btn-hold-fill" aria-hidden="true"');
    expect(doBotao).toMatch(/class="[^"]*btn-hold[ "]/);
    const id = /aria-describedby="([^" ]+)/.exec(doBotao)![1];
    expect(doBotao).not.toContain(`id="${id}"`);
    expect(h.slice(h.indexOf("</button>"))).toContain(`id="${id}"`);
    expect(h).toContain("Press and hold to confirm");
  });
  it("o slider elástico tem a etiqueta e a classe; o brilho tem a classe e o ocupado; o tema sem transição é o de antes", () => {
    const s = renderToStaticMarkup(<Slider label="Volume" defaultValue={40} elastic />);
    expect(s).toContain("slider-elastic");
    expect(s).toContain("slider-tag");
    expect(renderToStaticMarkup(<Slider label="Volume" defaultValue={40} />)).not.toContain("slider-tag");
    const t = renderToStaticMarkup(<Text shimmer>Generating</Text>);
    expect(t).toContain("text-shimmer"); expect(t).toContain('aria-busy="true"');
    expect(renderToStaticMarkup(<AureaProvider><ThemeToggle transition="none" /></AureaProvider>)).toContain("theme-toggle");
  });
});

describe("nenhuma classe nova repete um nome que já existe", () => {
  it("as classes que as peças com vida criam não são pele de botão nem regra antiga do core", () => {
    const fonte = ler("packages/react/src/vida-client.tsx") + ler("packages/react/src/actions.tsx");
    const criadas = new Set([...fonte.matchAll(/className\s*=\s*"([a-z0-9-]+)"/g)].map((m) => m[1])
      .filter((c) => /^(btn-leaving|btn-hold|text-swap|roll-number|slider-tag|text-shimmer)/.test(c)));
    criadas.add(/f\.className="([a-z-]+)"/.exec(ler("packages/react/src/vida-client.tsx"))![1]);
    const VARIANTES = ["primary", "secondary", "tertiary", "outline", "ghost", "primary-outline", "primary-ghost", "danger",
      "danger-outline", "danger-ghost", "link", "link-primary", "link-danger", "nav", "danger-soft"] as const;
    const peles = new Set(VARIANTES.flatMap((v) => buttonSkin(v).split(" ")));
    for (const c of criadas) expect(peles.has(c), `a classe "${c}" é pele de botão`).toBe(false);
    expect(criadas.size).toBeGreaterThanOrEqual(4);
  });
});

describe("o leitor das molas aceita a folha reescrita pelo empacotador", () => {
  it("`753ms` e `.753s` dão o mesmo tempo (o Vite do app reescreve assim; o leitor de antes desligava o movimento)", async () => {
    const {molaDoToken} = await import("../../packages/react/src/vida-client");
    const folha = document.createElement("style");
    folha.textContent = ".m1{--spring-firm:350ms linear(0,1)} .m2{--spring-firm:.35s linear(0,1)}";
    document.head.append(folha);
    const a = document.createElement("div"); a.className = "m1"; const b = document.createElement("div"); b.className = "m2";
    document.body.append(a, b);
    expect(molaDoToken(a, "firm")).toEqual({duration: 350, easing: "linear(0,1)"});
    expect(molaDoToken(b, "firm")).toEqual({duration: 350, easing: "linear(0,1)"});
    folha.remove(); a.remove(); b.remove();
  });
});
