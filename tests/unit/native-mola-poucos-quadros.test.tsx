// A MOLA EM TELA QUE DESENHA POUCO (30/12/2026). `animarMola` cortava o tempo de cada quadro em 0,032 s: abaixo de uns
// 31 quadros por segundo, a mola andava só 32 ms por quadro, e a animação demorava várias vezes o tempo dela — a 10
// quadros por segundo, três vezes mais. Agora ela anda o tempo de verdade, em passos pequenos, com teto de 1 s (a aba que
// dormiu). A 60 quadros a conta é a mesma, número por número.
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {springs} from "../../packages/tokens/dist/aurea.tokens.native.js";
import {animarMola} from "../../packages/native/src/vida.js";

const fila: ((t: number) => void)[] = [];
beforeEach(() => {
  fila.length = 0;
  vi.stubGlobal("requestAnimationFrame", (f: (t: number) => void) => fila.push(f));
  vi.stubGlobal("cancelAnimationFrame", () => {});
});
afterEach(() => vi.unstubAllGlobals());

/** Roda a mola de 0 a 1 com um quadro a cada `quadro` ms. Devolve o valor de cada quadro e em quanto tempo parou. */
function rodar(mola: {stiffness: number; damping: number; mass: number}, quadro: number) {
  const valores: {t: number; x: number}[] = [];
  let t = 0, parou: number | null = null;
  animarMola(0, 1, mola, (x) => valores.push({t, x}), {eps: 0.002, aoFim: () => { parou = t; }});
  for (let i = 0; i < 2000 && parou === null; i++) {
    fila.shift()!(t);
    t += quadro;
  }
  return {valores, parou: parou as number | null};
}

/** O laço como era, para provar que a 60 quadros nada mudou. */
function deAntes(mola: {stiffness: number; damping: number; mass: number}, quadro: number, quadros: number) {
  let x = 0, v = 0, ult: number | null = null;
  const saida: number[] = [];
  for (let q = 0, t = 0; q < quadros; q++, t += quadro) {
    if (ult === null) ult = t;
    const dt = Math.min(0.032, (t - ult) / 1000) || 1 / 60; ult = t;
    for (let i = 0, h = dt / 6; i < 6; i++) { const a = (-mola.stiffness * (x - 1) - mola.damping * v) / mola.mass; v += a * h; x += v * h; }
    saida.push(x);
  }
  return saida;
}

describe.each(Object.entries(springs))("a mola %s", (_nome, mola) => {
  it("a 60 quadros anda como antes, número por número", () => {
    const {valores} = rodar(mola, 1000 / 60);
    // O último quadro é o que encosta no alvo (vale 1 nos dois); os de antes são a conta crua.
    const crus = valores.slice(0, -1).map((v) => v.x);
    expect(crus.length).toBeGreaterThan(5);
    expect(crus).toEqual(deAntes(mola, 1000 / 60, crus.length));
  });

  it.each([10, 5])("a %i quadros por segundo para na mesma hora que a 60", (porSegundo) => {
    const cheio = rodar(mola, 1000 / 60).parou!;
    const pouco = rodar(mola, 1000 / porSegundo).parou!;
    // No máximo um quadro lento de atraso: a mola só pode parar quando um quadro chega.
    expect(pouco).toBeLessThanOrEqual(cheio + 1000 / porSegundo);
  });
});

it("a aba que dormiu não faz a mola dar um salto sem fim: um quadro anda no máximo 1 s", () => {
  // Uma mola lenta de propósito: em 1 s ela ainda está a um quarto do caminho (1 − 2/e); em 60 s estaria no alvo.
  const xs: number[] = [];
  animarMola(0, 1, {stiffness: 1, damping: 2, mass: 1}, (x) => xs.push(x));
  fila.shift()!(0);
  fila.shift()!(60_000);
  expect(xs.at(-1)).toBeCloseTo(1 - 2 / Math.E, 1);
});
