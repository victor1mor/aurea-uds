// Aurea — a MOLA de um token: da física (rigidez, amortecimento, massa) para o que cada alvo lê.
//
// O lote 124 (o 1.0-G, a onda 2): as quatro molas que o Victor viu rodando na bancada de 23/11/2026 (*"estão
// perfeitos"*) viram tokens. O DTCG 2025.10 não tem tipo de mola; o token é uma `duration` (o tempo até a mola parar) com
// a física no `$extensions["ui.aurea"].spring`, que é o lugar que o formato dá para dado próprio.
//
// DOIS consumidores, um dono só (a mesma regra do `token-value.mjs`): o gerador de tokens (o CSS e o nativo) e o gerador
// do `molas.ts` da web. O módulo é PURO: quem importa não paga nada.
//
// A conta é a mesma do motor de mola da web (`packages/react/src/mola.ts`) e do nativo (`packages/native/src/mola.ts`):
// a força `-k·(x − alvo) − c·v`, em passos de 1/600 s. "Parou" é a distância ao alvo e a velocidade abaixo de 1/1000 do
// caminho — no CSS, é onde a curva `linear()` termina.

const PASSO = 1 / 600;
const LIMITE = 1e-3;

/** Simula a mola de 0 a 1 e devolve as amostras (a cada `PASSO`) até ela parar. */
export function simular({stiffness, damping, mass = 1}) {
  let x = 0, v = 0, t = 0;
  const pontos = [[0, 0]];
  while (t < 5) {
    const a = (-stiffness * (x - 1) - damping * v) / mass;
    v += a * PASSO; x += v * PASSO; t += PASSO;
    pontos.push([t, x]);
    if (Math.abs(x - 1) < LIMITE && Math.abs(v) < LIMITE) break;
  }
  return pontos;
}

/** O tempo, em ms inteiros, até a mola parar. */
export const duracao = (mola) => Math.round(simular(mola).at(-1)[0] * 1000);

/**
 * A curva `linear()` do CSS (Baseline desde 12/2023: Chrome 113, Firefox 112, Safari 17.2) com a forma da mola. Os pontos
 * que caem em linha reta com os vizinhos saem (o desvio máximo é 1/500 do caminho): a curva fica curta e igual à vista.
 */
export function curvaLinear(mola) {
  const pts = simular(mola);
  const fim = pts.at(-1)[0];
  const norm = pts.map(([t, x]) => [t / fim, x]);
  norm[norm.length - 1] = [1, 1];
  // Douglas-Peucker: guarda o ponto que mais foge da reta entre as pontas, e repete nas duas metades.
  const guardar = new Set([0, norm.length - 1]);
  const pilha = [[0, norm.length - 1]];
  while (pilha.length) {
    const [a, b] = pilha.pop();
    const [ta, xa] = norm[a], [tb, xb] = norm[b];
    let pior = -1, dist = 0;
    for (let i = a + 1; i < b; i++) {
      const [t, x] = norm[i];
      const naReta = xa + (xb - xa) * ((t - ta) / (tb - ta));
      const d = Math.abs(x - naReta);
      if (d > dist) { dist = d; pior = i; }
    }
    if (pior > 0 && dist > 0.002) { guardar.add(pior); pilha.push([a, pior], [pior, b]); }
  }
  const usados = [...guardar].sort((p, q) => p - q).map((i) => norm[i]);
  const r = (n, c) => Number(n.toFixed(c));
  const partes = usados.map(([t, x], i) =>
    i === 0 ? "0" : i === usados.length - 1 ? "1" : `${r(x, 3)} ${r(t * 100, 1)}%`);
  return `linear(${partes.join(", ")})`;
}

/** A física de um token, ou `null` se ele não é mola. */
export const fisica = (tok) => tok?.$extensions?.["ui.aurea"]?.spring ?? null;
