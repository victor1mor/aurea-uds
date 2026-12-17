// AS EXCEÇÕES DO WEBKIT 27.2 (o do Playwright 1.66, no Linux da CI) — decisão do Victor de 17/12/2026: "Pode, as seis".
//
// Cada uma foi MEDIDA na CI antes de virar exceção (as rodadas de diagnóstico 50125076597, 50126406485, 50127277641,
// 50128340366 e 50129217455), e nenhuma é defeito da peça: no Chromium e no Firefox as mesmas provas continuam cobradas
// por inteiro. Quem tirar uma exceção daqui tem de ver a prova passar na rodada semanal do WebKit (`semanal.yml`).
//
// Só o WebKit sai; os outros dois navegadores continuam medindo tudo.

/** As provas que contam QUADROS de uma animação. */
export const QUADROS_DO_WEBKIT_27 =
  "WebKit 27.2 do Linux: durante estas animações a página deixa de desenhar quadros sozinha (o requestAnimationFrame fica " +
  "300 ms a 30 s sem chamar). A peça anima: com uma foto da tela a cada passo, os valores do meio aparecem (a lateral: " +
  "264, 245, 213, 181… 73). A contagem de quadros vale no Chromium e no Firefox.";

/** A parte do `MediaEmbed` que confere a página DENTRO do quadro. */
export const QUADRO_DO_VIDEO_NO_WEBKIT_27 =
  "WebKit 27.2 do Linux: em 2 de 8 vezes o quadro do vídeo fica na página em branco e não carrega o endereço servido pela " +
  "prova. O endereço do quadro e o foco nele continuam cobrados no WebKit; a página de dentro, no Chromium e no Firefox.";
