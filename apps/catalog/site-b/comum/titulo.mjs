// O NOME DA PEÇA INTEIRO NO TÍTULO (item 34, verificação de prontidão da 1.0, 27/12/2026): "CloseButt / on" e
// "DatePicke / r". A folha (`_grupo-1.css`) diminui a letra pela largura da coluna, e para isso precisa saber quanto o nome
// mede: aqui sai a largura dele, em `em`, e o ponto onde ele pode quebrar (`<wbr>` antes de cada palavra do nome). O texto
// não muda: o leitor de tela lê o nome inteiro, e copiar dá `CloseButton`, sem espaço nem traço.

// A largura de cada letra da Sora ExtraBold, em milésimos de `em`, do espaço (32) ao til (126), medida no navegador em
// 29/12/2026. A letra que não está aqui vale um `em` inteiro (a letra diminui um pouco mais, e o nome não estoura).
const LARGURAS = [200, 320, 520, 730, 650, 900, 750, 270, 400, 400, 570, 600, 280, 510, 280, 430, 770, 430, 640, 640, 680,
  650, 700, 620, 680, 700, 280, 280, 600, 590, 600, 570, 1130, 790, 700, 800, 780, 590, 560, 830, 800, 340, 640, 780, 560,
  990, 890, 860, 680, 860, 740, 660, 630, 770, 750, 1080, 730, 660, 650, 400, 430, 400, 630, 590, 300, 600, 710, 610, 710,
  630, 380, 690, 660, 340, 350, 660, 320, 990, 660, 680, 710, 710, 420, 560, 440, 650, 610, 950, 610, 580, 510, 400, 380,
  400, 560];
// Folga: a soma das letras sai até 0,5% menor que o texto de verdade (e o navegador arredonda a letra).
const FOLGA = 1.03;

// A largura em `em`, com o aperto entre letras de quem desenha (o `letter-spacing`, em `em`; negativo aperta).
const largura = (texto, aperto) => Math.ceil(1000 * FOLGA *
  [...texto].reduce((soma, c) => soma + (LARGURAS[c.codePointAt(0) - 32] ?? 1000) / 1000 + aperto, 0)) / 1000;

// As palavras de um nome: "CloseButton" → Close · Button; "OTPField" → OTP · Field; "useToast" → use · Toast. A sigla e o
// número ("KPI", "v0.100.0") ficam inteiros. Depois da barra ("CRM/ERP") também entra o `<wbr>`: entre letras, o
// navegador não quebra ali sozinho.
const PALAVRAS = /(?<=[a-z0-9])(?=[A-Z])|(?<=[A-Z])(?=[A-Z][a-z])|(?<=\/)(?=.)/;

// O nome de uma peça com o ponto onde ele pode quebrar, para quem não é título (o cartão da lista de peças, item 49).
export const partido = (h, nome) => String(nome).split(PALAVRAS).flatMap((palavra, n) => n ? [h("wbr", {key: n}), palavra] : [palavra]);

// Os filhos do `<h1>` (o texto, com o `<wbr>` entre as palavras de um nome) e as duas medidas que a folha usa:
// `--g1-palavra`, o maior pedaço que não quebra, e `--g1-linha`, o título inteiro quando ele é UM nome (o título de várias
// palavras, "Questions on a marketing page", continua do tamanho de sempre e quebra nos espaços).
export function tituloInteiro(h, titulo, aperto = 0) {
  const pedacos = String(titulo).split(/(\s+)/);
  const filhos = pedacos.flatMap((p, i) => /^\s*$/.test(p) ? p
    : p.split(PALAVRAS).flatMap((palavra, n) => n ? [h("wbr", {key: `${i}-${n}`}), palavra] : palavra));
  const nomes = String(titulo).split(/\s+/).filter(Boolean);
  // o navegador quebra também depois do traço
  const palavras = nomes.flatMap(n => n.split(PALAVRAS)).flatMap(n => n.split(/(?<=-)/));
  return {
    filhos,
    medidas: {"--g1-palavra": Math.max(...palavras.map(p => largura(p, aperto))),
      ...(nomes.length === 1 ? {"--g1-linha": largura(nomes[0], aperto)} : {})},
  };
}
