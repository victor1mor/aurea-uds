// Aurea nativo — OS GRÁFICOS E AS TABELAS COM VIDA (o lote 151, a leva 147 a 152; ADR-0096), o par do
// `vida-graficos-client.tsx` da web.
//
// O `Chart`, a `Table`, o `KPI` e a `Timeline` já existiam; aqui mora só a parte que se mexe. As molas são as dos tokens
// (`t.spring`). Quem pediu menos movimento — ou enquanto o sistema não respondeu — vê o desenho final de uma vez.
//
// Um arquivo só deste lote, e não o fim do `vida.tsx` ou do `vida-dados.tsx`, porque outros lotes acrescentam lá ao mesmo
// tempo.
import * as React from "react";
import {Animated, type LayoutChangeEvent} from "react-native";
import {driverNativo, useReduceMotion} from "./movimento.js";
import {useAureaTokens} from "./theme.js";
import {animarMola} from "./vida.js";

type Fisica = {readonly stiffness: number; readonly damping: number; readonly mass: number};
const curvas = new Map<string, number[]>();
/** A mola de 0 a 1 no tempo, um valor por milissegundo, até parar — a mesma conta do `animarMola` (passos de 1/600 s). */
function curvaNoTempo(mola: Fisica): number[] {
  const chave = `${mola.stiffness}|${mola.damping}|${mola.mass}`;
  const pronta = curvas.get(chave);
  if (pronta) return pronta;
  const pontos = [0];
  let x = 0, v = 0, ms = 0;
  for (let passo = 1; passo < 600 * 5; passo++) {
    const a = (-mola.stiffness * (x - 1) - mola.damping * v) / mola.mass;
    v += a / 600; x += v / 600;
    if (passo * 1000 / 600 >= ms + 1) { ms++; pontos.push(x); }
    if (Math.abs(v) < 0.016 && Math.abs(x - 1) < 0.002) break;
  }
  pontos.push(1);
  curvas.set(chave, pontos);
  return pontos;
}
/**
 * A CASCATA DAS BARRAS (o `Chart`, ao nascer). `f` é a mola do gráfico que nasce (de 0 a 1, sem passar do ponto); a barra
 * `i` de `n` faz o MESMO caminho da mola, mais curto e começando um pouco depois da anterior — a primeira sai na hora, a
 * última chega junto com o fim. O passo entre duas é no máximo 6% do tempo, e a espera toda, no máximo 40%.
 */
export function cascata(f: number, i: number, n: number, mola: Fisica): number {
  if (n <= 1 || f >= 1) return f >= 1 ? 1 : f;
  const c = curvaNoTempo(mola), fim = c.length - 1;
  // o instante em que a mola do gráfico está em `f` (ela só cresce: a busca é pela metade)
  let lo = 0, hi = fim;
  while (lo < hi) { const m = (lo + hi) >> 1; if (c[m] < f) lo = m + 1; else hi = m; }
  const passo = Math.min(fim * 0.06, (fim * 0.4) / (n - 1));
  const janela = fim - (n - 1) * passo;
  const ti = Math.min(fim, Math.max(0, ((lo - i * passo) / janela) * fim));
  return c[Math.round(ti)];
}

/**
 * O CURSOR QUE DESLIZA (a seleção do `Chart`). Devolve a posição desenhada agora — um índice QUEBRADO, entre dois pontos,
 * durante a viagem —, que parte de onde estava e chega ao escolhido com a mola firme. Sem escolha, `null`. Na primeira
 * escolha, e com menos movimento, ela fica direto no ponto.
 */
export function usePosicaoQueDesliza(alvo: number | null): number | null {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const [pos, setPos] = React.useState<number | null>(alvo);
  const agora = React.useRef(pos); agora.current = pos;
  React.useLayoutEffect(() => {
    const de = agora.current;
    if (alvo == null || de == null || reduzir !== false || de === alvo) { setPos(alvo); return; }
    return animarMola(de, alvo, t.spring.springFirm, (x) => setPos(x), {eps: 0.002});
  }, [alvo, reduzir]);
  return pos;
}

/**
 * AS LINHAS QUE DESLIZAM (a `Table`, quando o app reordena). Cada linha diz onde ficou (`aoMedir`); quando a ordem das
 * chaves muda, a nova posição de cada uma é prevista pela altura das outras e ela parte de onde estava, assentando com a
 * mola firme — antes de a tela pintar, sem o quadro no lugar novo. Só depois da primeira medida; com menos movimento, nada.
 */
export function useLinhasQueDeslizam(chaves: readonly string[]): {
  aoMedir: (chave: string) => (e: LayoutChangeEvent) => void;
  deslocamento: (chave: string) => Animated.Value;
} {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const medidas = React.useRef(new Map<string, {y: number; h: number}>());
  const valores = React.useRef(new Map<string, Animated.Value>());
  const antes = React.useRef<readonly string[] | null>(null);
  const assinatura = chaves.join("\u001f");
  React.useLayoutEffect(() => {
    const de = antes.current; antes.current = chaves;
    if (!de || reduzir !== false || de.join("\u001f") === assinatura) return;
    const m = medidas.current;
    const velhas = de.filter((c) => m.has(c));
    if (velhas.length < 2) return;
    // o vão entre duas linhas, e o topo da primeira, medidos na ordem de antes
    const [a, b] = [m.get(velhas[0])!, m.get(velhas[1])!];
    const vao = b.y - (a.y + a.h);
    let y = Math.min(...velhas.map((c) => m.get(c)!.y));
    const paradas: Array<() => void> = [];
    for (const c of chaves) {
      const medida = m.get(c);
      if (!medida) continue;
      const d = medida.y - y;
      y += medida.h + vao;
      if (Math.abs(d) < 1) continue;
      let v = valores.current.get(c);
      if (!v) { v = new Animated.Value(0); valores.current.set(c, v); }
      v.setValue(d);
      const anim = Animated.spring(v, {toValue: 0, ...t.spring.springFirm, useNativeDriver: driverNativo()});
      anim.start();
      paradas.push(() => anim.stop());
    }
    return () => paradas.forEach((p) => p());
  }, [assinatura]);
  return {
    aoMedir: (chave) => (e) => { const {y, height} = e.nativeEvent.layout; medidas.current.set(chave, {y, h: height}); },
    // o valor nasce junto com a linha (0 = no lugar), para o desenho já estar ligado a ele quando a ordem mudar
    deslocamento: (chave) => {
      let v = valores.current.get(chave);
      if (!v) { v = new Animated.Value(0); valores.current.set(chave, v); }
      return v;
    },
  };
}

/** O texto com cada algarismo trocado por zero ("R$ 12.400" → "R$ 00.000"): a mesma largura, os mesmos separadores. */
export const comZeros = (texto: string) => texto.replace(/[0-9]/g, "0");

/**
 * O NÚMERO QUE CONTA DO ZERO (o `KPI countUp`). Ao nascer, o texto mostrado tem os algarismos em zero; logo depois passa ao
 * valor, e o número que rola (o do `KPI`) faz o caminho. O número sobe `space2` aparecendo, com a mola suave. Com menos
 * movimento, o valor direto. Devolve o texto mostrado e o valor da entrada (1 = parado).
 */
export function useContagemQueComeca(valor: string | null, ativo: boolean): {texto: string | null; entrada: Animated.Value} {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const [contou, setContou] = React.useState(!ativo);
  const entrada = React.useRef(new Animated.Value(ativo ? 0 : 1)).current;
  React.useEffect(() => {
    if (contou || reduzir === null) { if (contou) entrada.setValue(1); return; }
    if (reduzir) { entrada.setValue(1); setContou(true); return; }
    // um quadro com os zeros na tela, e só então o valor: é a troca que faz o número rolar
    const id = requestAnimationFrame(() => setContou(true));
    const a = Animated.spring(entrada, {toValue: 1, ...t.spring.springSmooth, useNativeDriver: driverNativo()});
    a.start();
    return () => { cancelAnimationFrame(id); a.stop(); };
    // Só o `reduzir`: com o `contou` aqui, a passagem dos zeros ao valor cancelava a entrada, e o número ficava invisível.
  }, [reduzir]);
  return {texto: valor == null ? null : contou ? valor : comZeros(valor), entrada};
}

/**
 * A TRILHA QUE SE DESENHA (a `Timeline`, ao nascer). O trilho cresce de cima para baixo com a mola suave e cada ponto entra
 * crescendo de 0,4, um depois do outro (a cascata curta do menu, no tempo da mola firme). Com menos movimento, ou enquanto o
 * sistema não respondeu, tudo parado no lugar. Devolve o valor do trilho e o de cada ponto (1 = parado).
 */
export function useTrilhaQueSeDesenha(n: number): {trilho: Animated.Value; ponto: (i: number) => Animated.Value} {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const trilho = React.useRef(new Animated.Value(1)).current;
  const pontos = React.useRef<Animated.Value[]>([]);
  const feito = React.useRef(false);
  while (pontos.current.length < n) pontos.current.push(new Animated.Value(1));
  React.useLayoutEffect(() => {
    if (feito.current || reduzir === null) return;
    feito.current = true;
    if (reduzir) return;
    trilho.setValue(0);
    const passo = t.size.durationFast / 2;
    const anims = [
      Animated.spring(trilho, {toValue: 1, ...t.spring.springSmooth, useNativeDriver: driverNativo()}),
      ...pontos.current.slice(0, n).map((v, i) => {
        v.setValue(0);
        return Animated.sequence([Animated.delay(Math.min(i, 6) * passo),
          Animated.spring(v, {toValue: 1, ...t.spring.springFirm, useNativeDriver: driverNativo()})]);
      }),
    ];
    const tudo = Animated.parallel(anims);
    tudo.start();
    // Interrompida (o "menos movimento" ligado no meio), a trilha fica inteira, e não no ponto em que estava.
    return () => { tudo.stop(); trilho.setValue(1); for (const v of pontos.current) v.setValue(1); };
  }, [reduzir]);
  return {trilho, ponto: (i) => pontos.current[i] ?? trilho};
}
