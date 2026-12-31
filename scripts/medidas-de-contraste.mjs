// AS RAZÕES DE CONTRASTE QUE A PÁGINA "Accessibility" DECLARA (30/12/2026, o item 87 da verificação da 1.0). Eram
// números escritos à mão no `.md` e no desenho da página, e envelheceram: o campo branco no cartão branco (ADR-0083) mede
// 1,00 e a página dizia 1,21. Aqui cada razão sai, na montagem, dos tokens (`aurea.tokens.json`) e das três porcentagens
// de fundo do core (`--fill-2`, `--fill-3`). No `content/docs/`, o número se escreve `{{medida:nome}}`.
//
// Qual fundo vai em qual peça é regra do `aurea.css`, repetida aqui; quem confere contra a tela pintada é o
// `tests/visual/site-acessibilidade-numeros.spec.ts`.
import {linearSrgbParaHex, oklchParaLinearSrgb} from "./cor-oklch.mjs";

export function medidasDeContraste(tokens, css) {
  const porcentagem = nome => {
    const m = css.match(new RegExp(`--${nome}:color-mix\\(in oklab,var\\(--foreground\\) (\\d+)%,transparent\\)`));
    if (!m) throw new Error(`medidas de contraste: o core não tem o --${nome} no formato esperado`);
    return Number(m[1]) / 100;
  };
  const F2 = porcentagem("fill-2"), F3 = porcentagem("fill-3");

  const hex = v => v.hex ?? linearSrgbParaHex(v.colorSpace === "oklch" ? oklchParaLinearSrgb(v.components) : semGama(v.components));
  const semGama = rgb => rgb.map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const cor = (tema, nome, marca) => {
    const t = (marca && tokens.brand[marca][tema][nome]) || tokens.theme[tema][nome] || tokens.base[nome];
    if (!t) throw new Error(`medidas de contraste: falta o token ${nome} (${tema}${marca ? ", " + marca : ""})`);
    return typeof t.$value === "string" ? cor(tema, t.$value.slice(1, -1), marca) : hex(t.$value);
  };
  const canais = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const luz = h => canais(h).map(c => c / 255).map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
    .reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
  const razao = (a, b) => { const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  // A cor que o fundo translúcido pinta: a letra, na porcentagem dele, por cima do que está atrás.
  const sobre = (letra, atras, p) => "#" + canais(letra).map((c, i) => Math.round(p * c + (1 - p) * canais(atras)[i]).toString(16).padStart(2, "0")).join("");

  const tema = (t, marca) => ({letra: cor(t, "foreground", marca), pagina: cor(t, "background", marca), cartao: cor(t, "card", marca)});
  const claro = tema("light"), escuro = tema("dark"), ember = tema("light", "ember");
  const amarelo = cor("light", "brand-yellow"), tinta = cor("light", "brand-yellow-ink"), branco = "#ffffff";
  const laranja = cor("light", "primary", "ember");
  const campo = (t, atras, p) => razao(sobre(t.letra, atras, p), atras);

  const valores = {
    "tinta-no-amarelo": razao(tinta, amarelo),
    "anel-na-pagina": razao(claro.letra, claro.pagina),
    "anel-no-amarelo": razao(claro.letra, amarelo),
    "branco-no-amarelo": razao(branco, amarelo),
    "amarelo-na-pagina": razao(amarelo, claro.pagina),
    "ember-botao": razao(cor("light", "primary-foreground", "ember"), laranja),
    "ember-escuro": razao(ember.letra, laranja),
    "ember-preto": razao("#000000", laranja),
    "ember-link-cartao": razao(cor("light", "link", "ember"), ember.cartao),
    "ember-link-pagina": razao(cor("light", "link", "ember"), ember.pagina),
    "ember-perigo": razao(cor("light", "destructive-foreground", "ember"), cor("light", "destructive", "ember")),
    // O campo do claro é a cor do cartão (ADR-0083); na Ember, dentro do cartão, continua o fundo translúcido.
    "campo-pagina-claro": razao(claro.cartao, claro.pagina),
    "campo-cartao-claro": razao(claro.cartao, claro.cartao),
    "ember-campo-cartao": campo(ember, ember.cartao, F2),
    "campo-pagina-escuro": campo(escuro, escuro.pagina, F2),
    "campo-cartao-escuro": campo(escuro, escuro.cartao, F2),
    // Caixa, rádio e chave desligada: o fundo mais forte, nos dois temas.
    "controle-pagina-claro": campo(claro, claro.pagina, F3),
    "controle-pagina-escuro": campo(escuro, escuro.pagina, F3),
    "controle-cartao-escuro": campo(escuro, escuro.cartao, F3),
  };
  const texto = nome => {
    if (!(nome in valores)) throw new Error(`medidas de contraste: não há "${nome}"`);
    return valores[nome].toFixed(2);
  };
  return {valores, texto, noTexto: t => t.replace(/\{\{medida:([a-z-]+)\}\}/g, (_, nome) => texto(nome))};
}
