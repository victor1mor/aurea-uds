import {afterEach, describe, expect, test, vi} from "vitest";
import {animarMola} from "../../packages/react/src/vida-client";
import {MOLAS} from "../../packages/react/src/molas";

// Leva 7, do item 05: o tempo de cada quadro era cortado em 0,032 s. Numa tela que desenha pouco, a mola andava em
// câmera lenta (a 10 quadros por segundo, três vezes mais devagar).

/** Roda a mola com um quadro a cada `intervalo(i)` ms e devolve o que ela desenhou, com a hora de cada ponto. */
function rodar(intervalo: (i: number) => number, nome: keyof typeof MOLAS = "firm") {
  const fila: FrameRequestCallback[] = [];
  vi.stubGlobal("requestAnimationFrame", (f: FrameRequestCallback) => fila.push(f));
  vi.stubGlobal("cancelAnimationFrame", () => {});
  const pontos: {t: number; x: number}[] = [];
  let t = 0, fim = -1;
  animarMola(0, 100, nome, (x) => pontos.push({t, x}), {aoFim: () => { fim = t; }});
  for (let i = 0; fim < 0 && i < 2000; i++) { if (i) t += intervalo(i); fila.shift()!(t); }
  return {pontos, fim};
}
afterEach(() => vi.unstubAllGlobals());

describe("a mola com poucos quadros", () => {
  for (const nome of Object.keys(MOLAS) as (keyof typeof MOLAS)[]) {
    test(`${nome}: a 10 quadros por segundo, termina na mesma hora que a 60`, () => {
      const cheio = rodar(() => 1000 / 60, nome).fim;
      const pouco = rodar(() => 100, nome).fim;
      expect(cheio).toBeGreaterThan(0);
      // o fim só se decide num quadro desenhado: de 100 em 100 ms, a que oscila pode precisar de um quadro a mais
      expect(pouco, `${pouco} contra ${cheio} ms`).toBeLessThanOrEqual(cheio + 200);
    });
  }

  test("a 60 quadros, o caminho é o mesmo de antes (seis passos por quadro)", () => {
    const {stiffness: k, damping: c, mass: m} = MOLAS.firm;
    let x = 0, v = 0;
    const antes: number[] = [];
    for (let i = 0; i < 20; i++) {
      for (let j = 0, h = 1 / 60 / 6; j < 6; j++) { const a = (-k * (x - 100) - c * v) / m; v += a * h; x += v * h; }
      antes.push(x);
    }
    const agora = rodar(() => 1000 / 60).pontos.slice(0, 20).map((p) => p.x);
    agora.forEach((valor, i) => expect(valor).toBeCloseTo(antes[i]!, 8));
  });

  for (const nome of Object.keys(MOLAS) as (keyof typeof MOLAS)[]) {
    test(`${nome}: um quadro de 1 s (ou mais) não faz a mola explodir`, () => {
      for (const salto of [1000, 60_000]) {
        const {pontos, fim} = rodar((i) => (i === 2 ? salto : 1000 / 60), nome);
        expect(fim).toBeGreaterThan(0);
        for (const p of pontos) { expect(Number.isFinite(p.x)).toBe(true); expect(Math.abs(p.x - 100)).toBeLessThanOrEqual(150); }
        expect(pontos.at(-1)!.x).toBe(100);
      }
    });
  }
});
