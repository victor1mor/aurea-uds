// A MEDIDA DO MOVIMENTO (item 05 da prontidão, 30/12/2026). A rodada semanal nunca ficou verde: no WebKit da CI, a tela
// desenha poucas vezes por segundo (3 quadros em 0,9 s, medido na rodada de 27/12), e as provas que liam o fim depois
// de um tempo fixo achavam a peça no meio do caminho. Duas coisas, as mesmas para todas as provas de movimento:
//   1. a tela em 1x (`TELA_1X`): medido no WebKit 26.5, com a tela em 2x (o `Desktop Safari`) as peças reprovam, e em
//      1x o selo passa;
//   2. `porQuadro` amostra por `ms` e, depois, até a peça MUDAR E PARAR (o valor igual em 5 quadros e nenhuma animação do
//      CSS em andamento), no máximo 6 s a mais. O que se cobra da amostra não muda: ela só não para antes da hora;
//   3. o que anda por CSS ou por `animate()` anda no relógio, e com poucos quadros a amostra não vê o meio: aí vale também
//      a animação DECLARADA (`gravarAnimacoes`). O que anda por código (a mola quadro a quadro) se mede pela amostra;
//   4. no WebKit, enquanto se amostra, o tempo anda POR QUADRO, demore o quadro o que demorar: cada animação do navegador
//      se divide em 16 passos, um por quadro, e a mola que anda por código (`animarMola`, pelo `requestAnimationFrame`)
//      recebe 50 ms por quadro. A câmera lenta de antes não bastava: na rodada de 31/12/2026 os quadros chegaram tão
//      desiguais que a largura foi de 103 a 117 num quadro só. A peça tem de andar do mesmo jeito (a que pula continua
//      pulando, e reprova); o que muda é haver quadros para vê-la.
import {expect, type Page} from "@playwright/test";

export const TELA_1X = {deviceScaleFactor: 1} as const;

/** Amostra a leitura `ler` a cada quadro: por `ms`, e depois até a peça parar. */
export function porQuadro<T>(page: Page, ms: number, ler: string): Promise<T[]> {
  const safari = page.context().browser()?.browserType().name() === "webkit" ? "sim" : "";
  return page.evaluate(([ms, ler, safari]) => new Promise<T[]>((ok) => {
    type Relogio = {usos: number; quadro: number; tempo: number; passo: Map<Animation, number>; pedir: typeof requestAnimationFrame};
    const w = window as unknown as {__relogio?: Relogio};
    const finitas = () => document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity);
    // um relógio só, também com duas amostras ao mesmo tempo
    const r: Relogio = w.__relogio ??= {usos: 0, quadro: -1, tempo: 0, passo: new Map(), pedir: window.requestAnimationFrame.bind(window)};
    const virar = (t: number) => {
      if (t === r.quadro) return;
      r.tempo = r.quadro < 0 ? t : r.tempo + 50; r.quadro = t;
      for (const a of finitas()) {
        const fim = Number(a.effect!.getComputedTiming().endTime);
        // o primeiro quadro é o começo; menos de 100 ms é pular, não andar (com "menos movimento" a folha deixa 0,01 ms)
        if (!r.passo.has(a)) { if (a.playState !== "running" || !(fim >= 100)) continue; a.pause(); a.currentTime = 0; r.passo.set(a, 0); continue; }
        const n = r.passo.get(a)! + 1; r.passo.set(a, n);
        if (n > 16) { if (a.playState === "paused") a.finish(); } else a.currentTime = fim * Math.min(n / 16, 0.999);
      }
    };
    if (safari && !r.usos++) window.requestAnimationFrame = (f) => r.pedir((t) => { virar(t); f(r.tempo); });
    const soltar = () => {
      if (!safari || --r.usos) return;
      window.requestAnimationFrame = r.pedir; r.quadro = -1;
      for (const a of r.passo.keys()) if (a.playState === "paused") a.play();
      r.passo.clear();
    };
    const f = new Function(`return (${ler})`) as () => T; const v: T[] = []; const t0 = performance.now();
    let iguais = 0, mudou = false, anterior: string | undefined;
    const passo = (quadro: number) => {
      if (safari) virar(quadro);
      const x = f(); v.push(x);
      const s = JSON.stringify(x); mudou ||= anterior !== undefined && s !== anterior;
      iguais = s === anterior ? iguais + 1 : 0; anterior = s;
      const t = performance.now() - t0;
      const andando = () => finitas().some((a) => a.playState === "running" || (r.passo.has(a) && a.playState === "paused"));
      if (t < Number(ms) || ((!mudou || iguais < 5 || andando()) && t < Number(ms) + 6000)) r.pedir(passo); else { soltar(); ok(v); }
    };
    r.pedir(passo);
  }), [String(ms), ler, safari] as const);
}

/** Guarda toda animação DECLARADA na página: os quadros-chave de cada `animate()` e a propriedade de cada transição do
 *  CSS que começou (`"transition:width"`). Lê-se mesmo quando o navegador desenha poucos quadros e ela já terminou.
 *  Chamar antes de abrir a página. */
export const gravarAnimacoes = (page: Page) => page.addInitScript(() => {
  const original = Element.prototype.animate;
  const feitas: {alvo: Element; quadros: string}[] = [];
  (window as unknown as {__animadas: typeof feitas}).__animadas = feitas;
  // uma cópia oca da peça e das que a envolvem, tirada NA HORA: a peça de passagem já saiu da página quando se pergunta,
  // e um seletor com ancestral não casaria com ela. Os irmãos vão junto, ocos, para `:nth-child` e `:last-child` valerem
  const copia = (e: Element): Element => {
    const c = e.cloneNode(false) as Element;
    if (e.parentElement) {
      const pai = copia(e.parentElement);
      for (const irmao of e.parentElement.children) pai.appendChild(irmao === e ? c : irmao.cloneNode(false));
    }
    return c;
  };
  Element.prototype.animate = function (quadros, tempo) {
    // só conta o que dura: com "menos movimento" a folha deixa 0,01 ms, e isso é pular, não andar
    const dura = typeof tempo === "number" ? tempo : Number(tempo?.duration);
    if (dura >= 100) feitas.push({alvo: copia(this), quadros: JSON.stringify(quadros)});
    return original.call(this, quadros, tempo);
  };
  document.addEventListener("transitionrun", (e) => {
    const alvo = e.target as Element;
    const dura = Math.max(...getComputedStyle(alvo, e.pseudoElement || null).transitionDuration.split(",").map((d) => parseFloat(d) * 1000));
    if (dura >= 100) feitas.push({alvo: copia(alvo), quadros: `transition:${e.propertyName}`});
  }, true);
});
/** O que foi declarado para os elementos que casam com o seletor. */
export const declaradas = (page: Page, seletor: string) => page.evaluate((s) =>
  ((window as unknown as {__animadas?: {alvo: Element; quadros: string}[]}).__animadas ?? [])
    .filter((a) => a.alvo.matches(s)).map((a) => a.quadros), seletor);
/** A peça ANDA? Mais de `passos` valores diferentes na amostra, ou a animação que ela declara casa com `nome`. Uma peça
 *  que troca de uma vez não tem nenhum dos dois. */
export async function anda(page: Page, amostra: unknown[], passos: number, seletor: string, nome: RegExp, oQue: string) {
  const vistos = new Set(amostra.map((x) => JSON.stringify(x))).size;
  if (vistos > passos) return;
  await expect.poll(async () => (await declaradas(page, seletor)).join("|"), `${oQue}: anda (a amostra viu ${vistos} valores)`).toMatch(nome);
}
