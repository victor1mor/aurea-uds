// O item 31 da verificação de 27/12/2026: na Ember o gráfico de uma série saía amarelo (a segunda cor dela, a primeira da ordem
// que os gráficos usam), e no escuro o esqueleto e o trilho da barra mediam 1,04:1 contra o cartão. A proposta: o laranja da
// Ember passa a ser o `--chart-2`, e no escuro o carregando usa o `--secondary-hover`, que ela já tem. Nada de cor nova.
// Com o código da 0.120.0, reprovam os dois da cor do gráfico e o da regra da web.
import {readFileSync} from "node:fs";
import {describe, expect, test} from "vitest";
import {resolverTokens} from "../../packages/native/src/index.js";

describe("item 31 · a Ember: o gráfico no laranja e o carregando visível no escuro", () => {
  // O laranja de gráfico que a Ember já tinha: no claro é o próprio primário; no escuro, um degrau mais claro que ele.
  test.each([["light", "#f76500"], ["dark", "#ff822a"]] as const)("no %s, a primeira cor que os gráficos usam (a `chart2`) é o laranja dela", (tema, laranja) => {
    const t = resolverTokens(tema, "comfortable", undefined, "ember");
    expect(t.color.chart2.toLowerCase()).toBe(laranja);
    // a outra é o amarelo que ela já tinha, só trocado de lugar: nenhuma cor nova
    expect(t.color.chart1).not.toBe(t.color.chart2);
  });

  test("a web: a regra do esqueleto, do trilho e do círculo é só da Ember no escuro", () => {
    const core = readFileSync("packages/core/src/aurea.css", "utf8");
    expect(core).toMatch(/\[data-theme="dark"\] :is\(\.skeleton,\.progress\):where\(\[data-brand="ember"\],\[data-brand="ember"\] \*\)[^{]*\{ background:var\(--secondary-hover\); \}/);
    expect(core).toMatch(/\[data-theme="dark"\] \.progress-circle-track:where\(\[data-brand="ember"\],\[data-brand="ember"\] \*\)[^{]*\{ stroke:var\(--secondary-hover\); \}/);
  });
});
