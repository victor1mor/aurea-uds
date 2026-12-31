// Aurea nativo — "a pessoa pediu menos movimento?".
//
// ── POR QUE ISTO EXISTE, E NÃO É ZELO ────────────────────────────────────────────────────────
// A web já respeita isso, e de graça: o `aurea.css` tem, na linha 2128, uma regra global que
// zera `animation-duration`, `transition-duration` e `scroll-behavior` sob
// `@media (prefers-reduced-motion: reduce)`. Um `.skeleton` da web para sozinho, sem o componente saber de nada
// (a rodinha, desde a 0.81.0, gira devagar: os laços continuam).
//
// **No React Native não existe essa regra global**, porque não existe folha em cascata: cada
// `Animated.loop` roda até alguém mandar parar. Se o alvo nativo não perguntar, ele fica MENOS
// acessível que a web nos mesmos componentes — e a diferença não apareceria em teste de
// estrutura nenhum. É uma paridade que se perde em silêncio, que é a classe de defeito que este
// pacote existe para não ter.
//
// A pergunta é do sistema: iOS "Reduzir movimento", Android "Remover animações".
import * as React from "react";
import {AccessibilityInfo, Platform} from "react-native";

/**
 * `true` quando a pessoa pediu menos movimento, `false` quando não, **`null` enquanto o sistema
 * não respondeu**.
 *
 * ⚠ **O `null` não é preguiça de tipo — é a única resposta honesta, e ela muda o comportamento.**
 * `isReduceMotionEnabled()` é assíncrono nas duas plataformas: não existe leitura síncrona, ao
 * contrário da media query do CSS, que a web resolve antes do primeiro pixel. Começar em `false`
 * pareceria mais simples e faria **um quadro de animação tocar na cara de quem pediu que não
 * tocasse** — pequeno, e exatamente o público que pediu para não ver isso.
 *
 * Então quem anima espera saber: `if (reduzir !== false) return;`. O custo é uma microtarefa
 * antes de a animação começar, para todo mundo. O ganho é que a preferência é respeitada desde o
 * primeiro quadro.
 *
 * Quem só quer um booleano escreve `useReduceMotion() === true`.
 */
export function useReduceMotion(): boolean | null {
  const [reduzir, setReduzir] = React.useState<boolean | null>(null);
  React.useEffect(() => {
    let vivo = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => { if (vivo) setReduzir(v); });
    // A pessoa pode ligar a preferência com o app aberto — e aí a animação tem de parar sozinha.
    const inscricao = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduzir);
    return () => { vivo = false; inscricao?.remove?.(); };
  }, []);
  return reduzir;
}

/**
 * O `useNativeDriver` de toda animação da Aurea — E13, 02/10/2026.
 *
 * No aparelho, `true`: a animação roda fora do JS. **No navegador não existe esse motor**: o
 * React Native Web (0.21.3, `NativeAnimatedHelper.js:429`) avisa no console *"`useNativeDriver`
 * is not supported"* toda vez que recebe `true`, e anima pelo JS do mesmo jeito. Então lá vai
 * `false`, dito com todas as letras (sem a chave, ele avisa outra coisa: *"was not specified"*).
 *
 * Função, e não constante, para o teste conseguir trocar a plataforma entre um caso e outro.
 * Quem pega o `useNativeDriver: true` escrito à mão é o `native-e13.test.tsx`.
 */
export function driverNativo(podeNoAparelho = true): boolean {
  // `podeNoAparelho = false`: a animação mexe no que o driver nativo não anima (a largura, a altura) — vai pelo JS em todo lugar.
  return podeNoAparelho && Platform.OS !== "web";
}

// ── O RECADO AO LEITOR DE TELA NO iPHONE (item 65, 30/12/2026) ──────────────────────────────────────────────────────────
// `accessibilityLiveRegion` é só do Android: no iPhone o VoiceOver não fala nada quando o aviso aparece ou muda. Lá quem
// fala é o recado ao sistema. No Android e no navegador a região viva já fala, e um recado a mais falaria duas vezes.

/** O texto que há dentro de um nó, para o recado. Peça própria que guarda o texto em outra prop não é lida. */
export function textoDeNo(no: React.ReactNode): string {
  const juntar = (n: React.ReactNode): string => {
    if (typeof n === "string" || typeof n === "number") return String(n);
    if (Array.isArray(n)) return n.map(juntar).filter(Boolean).join(" ");
    if (React.isValidElement<{children?: React.ReactNode}>(n)) return juntar(n.props.children);
    return "";
  };
  return juntar(no).replace(/\s+/g, " ").trim();
}

/** Diz ao VoiceOver: o urgente corta o que ele está lendo; o resto espera a vez. */
export function anunciarNoIPhone(texto: string, urgente = false): void {
  if (Platform.OS !== "ios" || !texto) return;
  if (urgente) AccessibilityInfo.announceForAccessibility(texto);
  else AccessibilityInfo.announceForAccessibilityWithOptions(texto, {queue: true});
}

/**
 * O par da região viva no iPhone: fala quando o texto MUDA. O que já está lá na primeira vez só fala com `aoNascer`.
 * O mesmo texto redesenhado (o app que escreve o nó na própria linha) não fala de novo.
 */
export function useAnuncioNoIPhone(texto: string, {urgente = false, aoNascer = false}: {urgente?: boolean; aoNascer?: boolean} = {}): void {
  const dito = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (dito.current === texto) return;
    const primeira = dito.current === null;
    dito.current = texto;
    if (!primeira || aoNascer) anunciarNoIPhone(texto, urgente);
  }, [texto, urgente, aoNascer]);
}

// ── O APP JÁ ESTÁ NA TELA? (o lote 150, o par do `jaMexeu` da web) ──────────────────────────────────────────────────────
// O que já está na tela quando o app abre não "aparece": o aviso que nasce com a primeira tela fica parado, e o que chega
// depois (o erro do formulário, o aviso de salvo) abre a altura. Quem marca é o `AureaProvider`: um quadro depois de ele
// montar, a primeira tela já está desenhada.
let telaPronta = false;
let agendada = false;
/** `true` depois que a primeira tela do app foi desenhada. */
export function jaNaTela(): boolean { return telaPronta; }
/** Usado pelo `AureaProvider`: marca a primeira tela, um quadro depois de montar. */
export function useMarcarPrimeiraTela(): void {
  React.useEffect(() => {
    if (agendada) return;
    agendada = true;
    const marcar = () => { telaPronta = true; };
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(marcar); else setTimeout(marcar, 0);
  }, []);
}
/** Só para os testes: volta ao começo do app. */
export function __recomecarTela(): void { telaPronta = false; agendada = false; }
