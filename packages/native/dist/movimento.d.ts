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
export declare function useReduceMotion(): boolean | null;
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
export declare function driverNativo(podeNoAparelho?: boolean): boolean;
/** `true` depois que a primeira tela do app foi desenhada. */
export declare function jaNaTela(): boolean;
/** Usado pelo `AureaProvider`: marca a primeira tela, um quadro depois de montar. */
export declare function useMarcarPrimeiraTela(): void;
/** Só para os testes: volta ao começo do app. */
export declare function __recomecarTela(): void;
