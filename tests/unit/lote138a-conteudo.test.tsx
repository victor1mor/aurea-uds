// O LOTE 138a (03/12/2026), a parte da web que se prova sem navegador — o conteúdo com vida (o 1.0-G, a onda 3; ADR-0096):
//   · a `Gallery` com `minTileWidth`, o nome do nativo (o padrão continua 8rem);
//   · em repouso, o selo, o grupo de retratos e o retrato desenham o mesmo de antes (o texto, o `aria-hidden`, o "+N");
//   · as regras do `aurea.css`: tempo e curva só de token; com menos movimento, a foto do cartão não cresce; o ponto do
//     carrossel estica em pílula; o "copiado" desenha só o visto.
// O movimento (a mola da largura, o borrão, a escala) se mede no navegador, em `tests/visual/lote138a-conteudo.spec.ts`.
// Provado contra o defeito: com o pacote de antes (a 0.100.0), a `Gallery` ignora `minTileWidth` e as regras não existem.
import {render} from "@testing-library/react";
import {describe, expect, it} from "vitest";
import * as React from "react";
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {AureaProvider, Avatar, AvatarGroup, Badge, Card, Gallery} from "../../packages/react/src/index.js";

const css = readFileSync(resolve(__dirname, "../../packages/core/src/aurea.css"), "utf8");
const secao = css.slice(css.indexOf("O LOTE 138a"), css.indexOf("08. ÍCONES"));
const ITENS = [{id: "a", src: "data:image/gif;base64,R0lGODlhAQABAAAAACw=", alt: "A"}];
const comProvedor = (n: React.ReactNode) => render(<AureaProvider>{n}</AureaProvider>);

describe("Gallery · minTileWidth", () => {
  const lista = (c: HTMLElement) => c.querySelector("ul.gallery") as HTMLElement;
  it("um número vira pixels na variável da grade", () => {
    const {container} = comProvedor(<Gallery items={ITENS} minTileWidth={200} />);
    expect(lista(container).style.getPropertyValue("--gallery-min")).toBe("200px");
  });
  it("um texto vai como medida de CSS, e o `style` do app continua valendo", () => {
    const {container} = comProvedor(<Gallery items={ITENS} minTileWidth="12rem" style={{marginTop: 4}} />);
    expect(lista(container).style.getPropertyValue("--gallery-min")).toBe("12rem");
    expect(lista(container).style.marginTop).toBe("4px");
  });
  it("sem a prop, nada no estilo: vale o 8rem da folha", () => {
    const {container} = comProvedor(<Gallery items={ITENS} />);
    expect(lista(container).getAttribute("style")).toBeNull();
    expect(css).toMatch(/\n\.gallery \{[^}]*minmax\(var\(--gallery-min,8rem\),1fr\)/);
  });
});

describe("Card · o nome do celular para o cartão amarelo (o Victor: \"Nome do celular na web\")", () => {
  it("`variant=\"brand\"` é o mesmo cartão do `fill=\"brand\"`, sem classe nova", () => {
    const {container} = comProvedor(<><Card variant="brand" action={<button>Ir</button>}>A</Card><Card fill="brand">B</Card></>); // lote 145: o `brand` exige `action`
    const [a, b] = [...container.querySelectorAll(".card")];
    expect(a.className).toBe(b.className);
    expect(a.classList.contains("card-fill-brand")).toBe(true);
    expect(a.classList.contains("card-brand")).toBe(false);
  });
});

describe("Card · a sombra fina em todo cartão (o Victor: \"Sim, sombra em todos\")", () => {
  const regra = (sel: string) => css.match(new RegExp(`\\n${sel.replace(/[.()*+?[\]]/g, "\\$&")} \\{[^}]*\\}`))?.[0] ?? "";
  it("o cartão comum tem a `--shadow-sm`; o `inset`, o `outline` e o amarelo, não", () => {
    expect(regra(".card")).toMatch(/box-shadow:var\(--shadow-sm\);/);
    expect(regra(".card-inset")).toMatch(/box-shadow:none;/);
    expect(regra(".card-outline")).toMatch(/box-shadow:none;/);
    expect(css).toMatch(/\.card\.card-fill-brand:where\([^{]*\{[^}]*box-shadow:none; \}/);
  });
  it("o traço do topo soma a sombra, e não a apaga", () => {
    expect(regra(".card.card-accent")).toMatch(/box-shadow:inset 0 var\(--accent-width\) 0 0 var\(--card-accent\),var\(--shadow-sm\);/);
  });
});

describe("Em repouso, o mesmo de antes", () => {
  it("o selo mostra o texto, e o preso continua escondido do leitor de tela", () => {
    const {container} = comProvedor(<>
      <Badge tone="info">Rascunho</Badge>
      <Badge anchor="top-end" count={3} tone="danger" emphasis="solid"><button type="button">Avisos</button></Badge>
    </>);
    const selos = container.querySelectorAll(".badge");
    expect(selos[0].textContent).toBe("Rascunho");
    expect(selos[1].textContent).toBe("3");
    expect(selos[1].getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector(".badge-anchor")).not.toBeNull();
  });
  it("o grupo continua um grupo com nome, e o \"+N\" diz quantos sobram", () => {
    const {container} = comProvedor(<AvatarGroup max={2} label="Equipe">
      <Avatar fallback="AN" /><Avatar fallback="BR" /><Avatar fallback="CA" /><Avatar fallback="DA" />
    </AvatarGroup>);
    const g = container.querySelector('[role="group"]')!;
    expect(g.getAttribute("aria-label")).toBe("Equipe");
    expect(g.querySelector(".avatar-count")!.textContent).toBe("+2");
  });
});

describe("aurea.css · as regras do lote", () => {
  it("tempo e curva só de token (nenhum `ms` nem curva escrita à mão)", () => {
    expect(secao).not.toMatch(/\d+ms\b/);
    expect(secao).not.toMatch(/\b(ease|ease-in|ease-out|ease-in-out|cubic-bezier)\b(?!-)/);
    expect(secao).toContain("var(--spring-firm)");
    expect(secao).toContain("var(--spring-smooth)");
  });
  it("com menos movimento, a foto do cartão não cresce — com a MESMA força da regra que a faz crescer", () => {
    const cresce = /\.card-interactive:not\(\.card-disabled\):hover \.card-media > :is\(img,video,\.image\) \{ scale:1\.04; \}/;
    const para = /@media \(prefers-reduced-motion:reduce\) \{ @media \(hover:hover\) \{ \.card-interactive:not\(\.card-disabled\):hover \.card-media > :is\(img,video,\.image\) \{ scale:none; \} \} \}/;
    expect(secao).toMatch(cresce);
    expect(secao).toMatch(para);
  });
  it("o ponto da foto à vista estica em pílula; o carrossel para com menos movimento", () => {
    expect(secao).toMatch(/\.carousel-dot\[aria-current="true"\]::before \{ inline-size:var\(--space-5\); border-radius:var\(--radius-control\); \}/);
    expect(secao).toMatch(/@media \(prefers-reduced-motion:reduce\) \{ \.carousel-slide \{ animation:none; \} \}/);
  });
  it("o slide atual para NO MEIO (o pedido do Victor): encaixe pelo meio, e o primeiro e o último com a sobra do lado de fora", () => {
    expect(css).toMatch(/\n\.carousel-slide \{[^}]*scroll-snap-align:center;/);
    expect(css).toMatch(/\.carousel-slide:first-child \{ margin-inline-start:calc\(\(100% - var\(--carousel-slide,100%\)\) \/ 2\); \}/);
    expect(css).toMatch(/\.carousel-slide:last-child \{ margin-inline-end:calc\(\(100% - var\(--carousel-slide,100%\)\) \/ 2\); \}/);
    // A faixa que embaça nunca passa do vizinho que espia; com o slide inteiro, é zero.
    expect(secao).toMatch(/--carousel-ponta:min\(var\(--space-10\),calc\(\(100% - var\(--carousel-slide,100%\)\) \/ 2\)\)/);
  });
  it("as pontas do carrossel embaçam (o pedido do Victor na bancada): pela rolagem, com a faixa e o desfoque nos tokens", () => {
    const bloco = secao.slice(secao.indexOf("AS PONTAS DO CARROSSEL EMBAÇAM"));
    expect(bloco).toMatch(/@supports \(animation-timeline:scroll\(\)\)/);
    expect(bloco).toMatch(/\.carousel > \.carousel-track \{[^}]*scroll-timeline:--aurea-carrossel inline;[^}]*mask-image:linear-gradient/);
    expect(bloco).toMatch(/\.carousel::before,\.carousel::after \{[^}]*backdrop-filter:blur\(var\(--space-1\)\)/);
    expect(bloco).toMatch(/\.carousel::before \{[^}]*opacity:var\(--carousel-fade-start\)/);
    expect(bloco).toMatch(/\.carousel::after \{[^}]*opacity:var\(--carousel-fade-end\)/);
    expect(bloco).toMatch(/:where\(\[dir="rtl"\]\) \.carousel \{ --carousel-fim:left; --carousel-inicio:right; \}/);
  });
  it("o \"copiado\" desenha só o visto (o texto \"Copied\" não é recortado)", () => {
    expect(secao).toMatch(/:is\(\.copy-code,\.copy-code-text\)\.is-done \.icon\.c-done \{ animation:aurea-visto /);
    expect(secao).not.toMatch(/\.is-done \.c-done \{/);
  });
});
