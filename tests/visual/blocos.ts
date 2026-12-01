// AS VARREDURAS EM BLOCOS DE PÁGINAS (lote 129, 01/12/2026 — o Victor: *"sim, acelerar"*).
//
// A varredura do catálogo e a das cores forçadas e do movimento eram, cada uma, poucos testes que passavam por TODAS as
// páginas num laço. O `--shard` do Playwright reparte TESTES entre máquinas, e um teste não se parte: o axe do tema claro
// sozinho levava 15 minutos no WebKit da CI, e a varredura inteira, 66 (medido no pedido #185). Agora cada teste roda
// uma vez por BLOCO de páginas, e o `--shard` da CI (o job `varredura`) espalha os blocos pelas partes.
//
// Nada deixa de ser medido: os blocos juntos são a lista inteira, sem repetição (`tests/unit/blocos.test.tsx` prova), e
// cada teste roda as mesmas medidas, página a página, como antes. Muda só o tamanho do relatório: a lista de falhas sai
// por bloco.
//
// A repartição é um item para cada bloco, em rodízio (a 1ª página no bloco 1, a 2ª no 2…, a 13ª de novo no 1): as
// páginas estão em ordem alfabética, e o rodízio põe em cada bloco a mesma mistura de componentes, receitas, padrões e
// páginas do nativo. Blocos de peso parecido são o que faz as partes da CI terminarem juntas.
//
// 12 blocos na CI de todo pedido. A rodada semanal (`.github/workflows/semanal.yml`) reparte TODA a pasta de provas, e
// ali os testes da varredura ficam todos juntos na fila: com blocos maiores, as partes que pegam a varredura demorariam
// muito mais que as outras. Ela pede blocos menores pela `AUREA_BLOCOS`.
export const BLOCOS = Math.max(1, Math.floor(Number(process.env.AUREA_BLOCOS)) || 12);

export function emBlocos<T>(lista: readonly T[], n: number = BLOCOS): T[][] {
  const blocos = Array.from({length: n}, () => [] as T[]);
  lista.forEach((item, i) => blocos[i % n].push(item));
  return blocos;
}

/** As páginas-âncora que caíram neste bloco. A guarda do seletor que deixou de casar ("nada foi medido") se faz nelas:
 *  uma página que sempre tem o que medir (o `Button` tem foco, a `Checkbox` tem estado) tem de medir alguma coisa no
 *  bloco em que cair. O piso proporcional não serve para o foco e o estado: eles moram em poucas páginas, e um bloco
 *  pode, de verdade, ter poucos ou nenhum (medido no lote 129: um bloco com 0 estados, outro com 8 focos contra um piso
 *  de 8). Se o seletor quebrar, todas as âncoras medem zero, e todo bloco que tem âncora reprova. */
export const ancorasNoBloco = (ancoras: readonly string[], bloco: readonly string[]) => ancoras.filter((a) => bloco.includes(a));

/** O piso de uma guarda de contagem ("poucas peças medidas") num bloco: a fração do piso da lista inteira que cabe
 *  ao bloco. A guarda existe para pegar o seletor que deixou de casar — aí todo bloco mede zero e todo bloco reprova. */
export const pisoDoBloco = (pisoDaLista: number, bloco: readonly unknown[], lista: readonly unknown[]) =>
  Math.floor((pisoDaLista * bloco.length) / lista.length);
