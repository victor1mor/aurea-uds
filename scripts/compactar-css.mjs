// Aurea — a folha COMPACTADA (o lote 146, 04/12/2026; o item "CSS sem minificar" da distribuição, decidido pelo Victor em
// 24/11/2026 e deixado pelo lote 112 porque a ferramenta testada mudava regras).
//
// O que este arquivo faz, e SÓ isto: tira os comentários e os espaços ENTRE as partes da folha (antes de cada regra, entre
// a propriedade e o valor, o último `;` de cada bloco). Não toca em nenhum seletor, nenhum valor e nenhum parâmetro de
// `@media`/`@supports`/`@layer`: o texto deles sai como entrou. Por isso não há navegador-alvo, prefixo acrescentado ou
// regra apagada — o defeito da ferramenta medida no lote 112, que apagava os `-webkit-backdrop-filter` ou punha prefixos.
//
// O leitor é o postcss (o parse e a escrita, mais nada; sem mapa de origem, `map: false`). A entrada é a nossa própria
// folha montada, nunca CSS de fora.
//
// A prova de que a folha é a MESMA: `regras(css)` lista cada declaração com o caminho inteiro (as regras e os `@` de fora
// até ela), e a lista da folha legível tem de ser igual à da compactada — `tests/unit/css-compactado.test.tsx`. E no
// navegador, as duas folhas carregadas dão o mesmo texto de regra em regra — `tests/visual/css-compactado.spec.ts`.
import postcss from "postcss";

export function compactar(css) {
  const raiz = postcss.parse(css, {from: undefined, map: false});
  raiz.walkComments((c) => c.remove());
  raiz.walk((n) => {
    n.raws.before = "";
    n.raws.after = "";
    if (n.type === "decl") {
      n.raws.between = ":";
      if (n.important) n.raws.important = "!important";
    } else if (n.type === "rule") {
      n.raws.between = "";
      n.raws.semicolon = false;
    } else if (n.type === "atrule") {
      n.raws.between = "";
      n.raws.afterName = n.params ? " " : "";
      n.raws.semicolon = false;
    }
  });
  raiz.raws.after = "";
  raiz.raws.semicolon = false;
  return raiz.toString() + "\n";
}

// Cada declaração (e cada `@` sem bloco) com o caminho até ela. Os espaços de DENTRO de um seletor, de um valor ou de um
// parâmetro não mudam com o `compactar()`, e por isso entram como estão: a comparação é exata.
export function regras(css) {
  const lista = [];
  const caminho = (n) => {
    const partes = [];
    for (let p = n.parent; p && p.type !== "root"; p = p.parent)
      partes.unshift(p.type === "rule" ? p.selector : `@${p.name} ${p.params}`);
    return partes.join(" » ");
  };
  postcss.parse(css, {from: undefined, map: false}).walk((n) => {
    if (n.type === "decl") lista.push(`${caminho(n)} » ${n.prop}:${n.value}${n.important ? "!important" : ""}`);
    else if (n.type === "atrule" && !n.nodes) lista.push(`${caminho(n)} » @${n.name} ${n.params}`);
    else if ((n.type === "rule" || n.type === "atrule") && n.nodes && n.nodes.length === 0) lista.push(`${caminho(n)} » ${n.type === "rule" ? n.selector : `@${n.name} ${n.params}`} {}`);
  });
  return lista;
}
