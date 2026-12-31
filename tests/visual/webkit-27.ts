// AS EXCEÇÕES DO WEBKIT 27.2 (o do Playwright 1.66, no Linux da CI) — decisão do Victor de 17/12/2026: "Pode, as seis".
//
// Cada uma foi MEDIDA na CI antes de virar exceção (as rodadas de diagnóstico 50125076597, 50126406485, 50127277641,
// 50128340366 e 50129217455), e nenhuma é defeito da peça: no Chromium e no Firefox as mesmas provas continuam cobradas
// por inteiro. Quem tirar uma exceção daqui tem de ver a prova passar na rodada semanal do WebKit (`semanal.yml`).
//
// ~~As provas que contam quadros de uma animação também saíam (6 linhas, 8 provas).~~ O motivo estava errado: pelo registro
// das rodadas, as cinco de animação já reprovavam no WebKit 26.5 (o anterior). A causa era a tela desenhar poucas vezes por
// segundo com a tela em 2x; elas voltaram, medidas pelo `movimento.ts` (item 05, 30/12/2026).
// Só o WebKit sai; os outros dois navegadores continuam medindo tudo.

/** A parte do `MediaEmbed` que confere a página DENTRO do quadro. */
export const QUADRO_DO_VIDEO_NO_WEBKIT_27 =
  "WebKit 27.2 do Linux: em 2 de 8 vezes o quadro do vídeo fica na página em branco e não carrega o endereço servido pela " +
  "prova. O endereço do quadro e o foco nele continuam cobrados no WebKit; a página de dentro, no Chromium e no Firefox.";
