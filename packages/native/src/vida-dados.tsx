// Aurea nativo — AS PEÇAS DE DADOS COM VIDA (o lote 138b, o 1.0-G, a onda 3), o par do `vida-dados-client.tsx` da web.
//
// O `Chart`, o `KPI` e a `Timeline` já existiam; aqui mora só a parte que se mexe. As molas são as dos tokens (`t.spring`).
// Quem pediu menos movimento — ou enquanto o sistema não respondeu — vê o desenho final de uma vez.
//
// Um arquivo só deste lote, e não o fim do `vida.tsx`, porque outros lotes acrescentam lá ao mesmo tempo.
import * as React from "react";
import {Animated} from "react-native";
import {driverNativo, useReduceMotion} from "./movimento.js";
import {useAureaTokens} from "./theme.js";
import {animarMola} from "./vida.js";

type Dados = readonly (readonly (number | null)[])[];

/**
 * O GRÁFICO QUE CRESCE E ANDA. Devolve `f` (de 0 a 1, a mola suave) e `valor(n, i)`, o número que se desenha agora:
 *   • quando o gráfico aparece (`pronto` passa a verdadeiro — a largura foi medida), as barras crescem da base e a linha se
 *     desenha da esquerda para a direita (`nascendo`: o recorte vai de 0 à largura toda, `f`);
 *   • quando os dados mudam, cada ponto anda do valor que estava desenhado até o novo.
 * Com menos movimento, `f` é 1 e `valor` é o dado, sempre. É o par do motor da web, que faz o mesmo com o tempo da Aurea.
 */
export function useDadosQueAndam(dados: Dados, pronto: boolean): {f: number; nascendo: boolean; valor: (n: number, i: number) => number | null;
  /** Os dados de onde a troca partiu (o lote 151: a escala anda deles até a nova); fora de uma troca, e ao nascer, `null`. */
  de: Dados | null} {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const chave = JSON.stringify(dados);
  // o estado da troca: de onde partiu (`de`; nulo ao nascer), para onde vai (`alvo`), quanto andou (`f`), e se é o nascer
  const [troca, setTroca] = React.useState<{de: Dados | null; alvo: Dados; f: number; nascendo: boolean} | null>(null);
  const atual = React.useRef(troca); atual.current = troca;
  const nasceu = React.useRef(false);
  const antes = React.useRef<Dados>(dados);
  const anima = pronto && reduzir === false;
  React.useLayoutEffect(() => {
    const ultimo = antes.current; antes.current = dados;
    if (!anima) { if (pronto) nasceu.current = true; setTroca(null); return; }
    const agora = atual.current;
    let de: Dados | null = null, nascendo = false;
    if (!nasceu.current) { nasceu.current = true; nascendo = true; }
    // parte do que está desenhado agora (no meio de uma troca, o caminho dela), para nunca pular
    else de = agora ? agora.alvo.map((s, n) => s.map((_, i) => naTela(agora, n, i))) : ultimo;
    if (!nascendo && de === dados) return;
    setTroca({de, alvo: dados, f: 0, nascendo});
    return animarMola(0, 1, t.spring.springSmooth, (x) => setTroca((v) => (v ? {...v, f: x} : v)),
      {eps: 0.002, aoFim: () => setTroca(null)});
  }, [chave, anima]);
  // o primeiro desenho depois da troca ainda mostra o de antes (o efeito começa a troca antes de a tela pintar)
  const valor = (n: number, i: number) => (troca ? naTela(troca, n, i) : dados[n]?.[i] ?? null);
  return {f: troca?.f ?? 1, nascendo: !!troca?.nascendo, valor, de: troca?.de ?? null};
}
/** O número desenhado no meio de uma troca: ao nascer, o dado vezes `f`; depois, o caminho entre o de antes e o alvo. */
function naTela(troca: {de: Dados | null; alvo: Dados; f: number; nascendo: boolean}, n: number, i: number): number | null {
  const v = troca.alvo[n]?.[i] ?? null;
  if (v == null) return null;
  if (troca.nascendo) return v * troca.f;
  const v0 = troca.de?.[n]?.[i];
  return v0 == null ? v : v0 + (v - v0) * troca.f;
}

/**
 * A VARIAÇÃO QUE ENTRA DO LADO DO NÚMERO (o `KPI`). Quando `chave` muda, ela começa `space2` abaixo (se o número subiu) ou
 * acima (se desceu), transparente, e assenta com a mola suave. Na primeira vez, e com menos movimento, nada se move.
 */
export function useTendenciaQueEntra(chave: string, direcao?: "up" | "down" | "flat") {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const v = React.useRef(new Animated.Value(1)).current;
  const [lado, setLado] = React.useState(1);
  const primeira = React.useRef(true);
  React.useLayoutEffect(() => {
    if (primeira.current) { primeira.current = false; return; }
    if (reduzir !== false) return;
    setLado(direcao === "down" ? -1 : 1);
    v.setValue(0);
    const a = Animated.spring(v, {toValue: 1, ...t.spring.springSmooth, useNativeDriver: driverNativo()});
    a.start();
    return () => { a.stop(); v.setValue(1); };
  }, [chave]);
  return React.useMemo(() => ({
    opacity: v,
    transform: [{translateY: v.interpolate({inputRange: [0, 1], outputRange: [lado * t.size.space2, 0]})}],
  }), [v, lado, t.size.space2]);
}

/**
 * A NOVIDADE QUE ENTRA NO TOPO (a `Timeline`). Os itens são comparados pelo título; quando chegam itens no começo, cada
 * um novo sobe `space2` aparecendo, com a mola suave, e os que já estavam continuam onde o desenho os põe. Quando chegam
 * no fim, só os novos entram. Na primeira vez, e com menos movimento, nada se move. Devolve o valor de cada item (1 =
 * parado), pela posição.
 */
export function useNovidadeQueEntra(chaves: readonly string[]): (i: number) => Animated.Value | null {
  const t = useAureaTokens();
  const reduzir = useReduceMotion();
  const antes = React.useRef<readonly string[] | null>(null);
  const [novos, setNovos] = React.useState<{de: number; ate: number; v: Animated.Value} | null>(null);
  const assinatura = chaves.join("\u0000");
  React.useLayoutEffect(() => {
    const de = antes.current; antes.current = chaves;
    if (!de || chaves.length <= de.length || reduzir !== false) return;
    const k = chaves.length - de.length;
    const noTopo = de.every((c, i) => c === chaves[i + k]), noFim = de.every((c, i) => c === chaves[i]);
    if (!noTopo && !noFim) return;
    const v = new Animated.Value(0);
    setNovos(noTopo ? {de: 0, ate: k, v} : {de: de.length, ate: chaves.length, v});
    const a = Animated.spring(v, {toValue: 1, ...t.spring.springSmooth, useNativeDriver: driverNativo()});
    a.start(() => setNovos(null));
    return () => a.stop();
  }, [assinatura]);
  return (i: number) => (novos && i >= novos.de && i < novos.ate ? novos.v : null);
}
