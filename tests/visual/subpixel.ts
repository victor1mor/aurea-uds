// A MESMA BORDA, medida em três motores (o AUR-023, 14/12/2026).
//
// O leiaute não anda em pixels inteiros: o Chromium e o WebKit guardam a posição em 1/64 de pixel (a `LayoutUnit`), o
// Firefox em 1/60 (a "app unit"). O `getBoundingClientRect` devolve essas unidades convertidas para número de ponto
// flutuante, e no Firefox a conversão deixa um resto: a ponta do apoio do `Progress` e a do trilho, no mesmo lugar,
// leram 360 e 360,00001525878906 — 2⁻¹⁶ de pixel, um resto de conversão, não um leiaute diferente.
//
// Um desvio de leiaute de verdade é, no mínimo, UMA unidade do motor (1/64 ≈ 0,0156 px). Metade da menor unidade (1/128 ≈
// 0,0078 px) separa os dois casos: o resto de conversão passa (é 500 vezes menor), e a menor diferença que um motor sabe
// desenhar reprova. O `tests/visual/progress.spec.ts` prova os dois lados (o resto passa; 1 px e 1/64 de px reprovam).
export const MEIA_UNIDADE_DE_LEIAUTE = 1 / 128;

/** A diferença entre duas medidas da mesma borda, para `expect(...).toBeLessThan(MEIA_UNIDADE_DE_LEIAUTE)`. */
export const desvio = (a: number, b: number) => Math.abs(a - b);
