// O LOTE 153 (09/12/2026), a parte da web que se prova sem navegador — os últimos efeitos do kit (o 1.0-G; ADR-0096), cada
// um visto e aprovado pelo Victor na bancada (*"pode, aprovo os dois; a, b e c sim"*):
//   · o `CostMeter` com `segmentsLayout="bars"`: uma barra em cada parte, a maior cheia e as outras na proporção dela, que
//     enchem uma depois da outra; sem a opção, a lista de antes;
//   · a abertura com `reveal`: a imagem assenta de uma inclinação 3D (a perspectiva e a mola suave), e nada com menos
//     movimento;
//   · o retrato do `AvatarGroup` sob o mouse ganha o anel na cor da marca (a exceção à regra "sem linha").
// O "Write" da `Sidebar` que cresce até a janela não tem prova aqui: é o `origin` da `Dialog` (lote 151), com prova própria;
// o que este lote acrescenta é o exemplo, cobrado pelo `exemplos-compilam`.
// Provado contra o defeito: com o pacote de antes (a 0.111.0), os blocos "com a opção" e "as regras" reprovam.
import {render} from "@testing-library/react";
import {describe, expect, it} from "vitest";
import * as React from "react";
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {AureaProvider, CostMeter} from "../../packages/react/src/index.js";

const css = readFileSync(resolve(__dirname, "../../packages/core/src/aurea.css"), "utf8");
const com = (n: React.ReactNode) => render(<AureaProvider>{n}</AureaProvider>);
const regra = (sel: string) => {
  const i = css.indexOf(sel);
  expect(i, `a regra ${sel}`).toBeGreaterThan(-1);
  return css.slice(i, css.indexOf("}", i) + 1);
};
const PARTES = [{id: "m", label: "Models", amount: 40}, {id: "s", label: "Search", amount: 10}, {id: "e", label: "Email", amount: 30}];

describe("o CostMeter", () => {
  it("sem a opção, as partes são a lista de antes", () => {
    const {container} = com(<CostMeter spent={80} limit={100} segments={PARTES} />);
    expect(container.querySelector(".cost-meter-segments")).toBeNull();
    expect(container.querySelectorAll(".cost-meter dt")).toHaveLength(3);
  });
  it("com segmentsLayout=\"bars\", cada parte tem uma barra: a maior cheia, as outras na proporção dela, em ordem", () => {
    const {container} = com(<CostMeter spent={80} limit={100} segments={PARTES} segmentsLayout="bars" />);
    const linhas = [...container.querySelectorAll<HTMLElement>(".cost-meter-segments > .cost-meter-segment")];
    expect(linhas.map((l) => l.querySelector(".cost-meter-segment-label")?.textContent)).toEqual(["Models", "Search", "Email"]);
    expect(linhas.map((l) => l.querySelector(".cost-meter-segment-amount")?.textContent)).toEqual(["$40.00", "$10.00", "$30.00"]);
    expect(linhas.map((l) => (l.querySelector(".cost-meter-segment-fill") as HTMLElement).style.inlineSize)).toEqual(["100%", "25%", "75%"]);
    // a ordem da cascata, e a barra é enfeite: o valor está escrito ao lado
    expect(linhas.map((l) => l.style.getPropertyValue("--cost-i"))).toEqual(["0", "1", "2"]);
    expect(linhas.every((l) => l.querySelector(".cost-meter-segment-track")?.getAttribute("aria-hidden") === "true")).toBe(true);
    // só um medidor no papel `meter`: o do total
    expect(container.querySelectorAll("[role=meter]")).toHaveLength(1);
  });
});

describe("as regras do aurea.css", () => {
  it("as barras das partes enchem pela largura, em cascata, com a mola suave; com menos movimento, já cheias", () => {
    expect(regra(".cost-meter-segment-fill {")).toMatch(/animation:aurea-parte-enche var\(--spring-smooth\) backwards;\s*animation-delay:calc\(var\(--cost-i,0\) \* var\(--duration-fast\) \/ 2\)/);
    expect(regra("@keyframes aurea-parte-enche")).toContain("from { inline-size:0; }");
    expect(css).toMatch(/@media \(prefers-reduced-motion:reduce\) \{ \.cost-meter-segment-fill \{ animation:none; \} \}/);
  });
  it("a abertura com reveal: a imagem assenta de uma inclinação 3D, presa pela borda de cima, com a mola suave", () => {
    expect(regra(".section-hero-reveal .section-hero-media { perspective")).toMatch(/perspective:var\(--breakpoint-md\); perspective-origin:50% 0;/);
    const dentro = regra(".section-hero-reveal .section-hero-media > * {");
    expect(dentro).toContain("transform-origin:50% 0;");
    expect(dentro).toContain("animation:aurea-abertura-assenta var(--spring-smooth) backwards;");
    expect(css).toMatch(/@keyframes aurea-abertura-assenta \{ from \{ rotate:x 22deg; scale:\.94; \} to \{ rotate:x 0deg; scale:1; \} \}/);
  });
  it("com menos movimento, a inclinação também não acontece", () => {
    const i = css.indexOf("@media (prefers-reduced-motion:reduce) { .section-hero-reveal");
    expect(i).toBeGreaterThan(-1);
    expect(css.slice(i, css.indexOf("}", i))).toContain(".section-hero-media > *");
  });
  it("o retrato sob o mouse ganha o anel na cor da marca, só onde há mouse", () => {
    const i = css.indexOf(".avatar-group .avatar:not(.avatar-count):hover {");
    expect(i).toBeGreaterThan(-1);
    const antes = css.slice(0, i);
    expect(antes.lastIndexOf("@media (hover:hover) {")).toBeGreaterThan(antes.lastIndexOf("}\n}"));
    expect(regra(".avatar-group .avatar:not(.avatar-count):hover {")).toContain("box-shadow:0 0 0 calc(var(--border-width) * 2) var(--primary);");
    expect(regra(".avatar-group .avatar:not(.avatar-count) {")).toContain("transition:box-shadow var(--duration-fast) var(--ease-standard);");
  });
});
