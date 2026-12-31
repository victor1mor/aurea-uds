/* A PEÇA INTEIRA E NO MEIO DO CARTÃO (V27-59). O cartão da lista mostra o exemplo de verdade, parado; muitos são maiores
   que a caixa (saíam cortados) ou alinhados à esquerda (saíam tortos). Aqui cada um é medido pelo que PINTA — letra, ícone,
   campo, fundo, sombra —, centrado e encolhido até caber. Só acontece quando o cartão chega perto da tela. */
(function () {
  var caixas = document.querySelectorAll("[data-catalogo] .cat-previa");
  if (!caixas.length || !window.IntersectionObserver) return;
  var FOLGA = 8;
  function pinta(el, estilo) {
    if (/^(svg|img|input|textarea|select|canvas|video|meter|progress)$/i.test(el.tagName)) return true;
    var fundo = estilo.backgroundColor;
    /* Transparente é alfa 0: `rgba(…, 0)` ou `… / 0)`. O `rgb(240, 177, 0)` do amarelo termina em 0 e NÃO é. */
    if (estilo.backgroundImage !== "none" || (fundo && fundo !== "transparent" && !/^rgba\(.*, 0\)$|\/ 0\)$/.test(fundo))) return true;
    return estilo.boxShadow !== "none";
  }
  function somar(u, r) {
    /* Fora o que não tem tamanho e o escondido de 1 por 1; a linha de um separador (1 de altura) conta. */
    if (!r.width || !r.height || (r.width <= 1 && r.height <= 1)) return u;
    if (!u) return {l: r.left, t: r.top, r: r.right, b: r.bottom};
    u.l = Math.min(u.l, r.left); u.t = Math.min(u.t, r.top); u.r = Math.max(u.r, r.right); u.b = Math.max(u.b, r.bottom);
    return u;
  }
  function desenho(no, u) {
    var estilo = getComputedStyle(no);
    if (estilo.display === "none" || estilo.opacity === "0") return u;
    var visivel = estilo.visibility !== "hidden";
    if (visivel && estilo.display !== "contents" && pinta(no, estilo)) u = somar(u, no.getBoundingClientRect());
    if (no.tagName.toLowerCase() === "svg") return u;
    /* A caixa que corta o que passa dela (a lista que rola, o carrossel) vale pelo que se vê: ela mesma. */
    if (estilo.overflowX !== "visible" && estilo.display !== "contents")
      return visivel ? somar(u, no.getBoundingClientRect()) : u;
    for (var f = no.firstChild; f; f = f.nextSibling) {
      if (f.nodeType === 1) u = desenho(f, u);
      else if (f.nodeType === 3 && visivel && f.textContent.trim()) {
        var faixa = document.createRange(); faixa.selectNodeContents(f);
        u = somar(u, faixa.getBoundingClientRect());
      }
    }
    return u;
  }
  function ajustar(caixa) {
    var miolo = caixa.querySelector(".cat-previa-miolo"), torta = miolo && miolo.parentElement;
    if (!miolo || !caixa.clientWidth || caixa.getAttribute("data-ajustada") === String(caixa.clientWidth)) return;
    /* Medido sem a inclinação nem o zoom do cartão, que voltam em seguida. Sem transição: a medida tem de valer na hora. */
    miolo.style.transition = "none";
    miolo.style.translate = miolo.style.scale = "";
    torta.style.transform = "none"; torta.style.zoom = "1"; torta.style.transition = "none";
    var u = desenho(miolo, null), m = miolo.getBoundingClientRect(), c = caixa.getBoundingClientRect();
    torta.style.transform = torta.style.zoom = "";
    if (!u) return;
    /* A conta já leva o zoom de .8 do cartão; o que sobra dele (o `scale` de .96) absorve a inclinação de 3 graus. */
    var escala = Math.min(1, (c.width - 2 * FOLGA) / ((u.r - u.l) * .8), (c.height - 2 * FOLGA) / ((u.b - u.t) * .8));
    var mx = m.left + m.width / 2, my = m.top + m.height / 2;
    var dx = (c.left + c.width / 2 - mx) + (mx - (u.l + u.r) / 2) * escala;
    var dy = (c.top + c.height / 2 - my) + (my - (u.t + u.b) / 2) * escala;
    miolo.style.scale = String(escala);
    miolo.style.translate = dx + "px " + dy + "px";
    /* Confere no tamanho final: encolhido, o texto pode quebrar noutro ponto (no Linux quebra), e o meio muda. A sobra se
       corrige aqui; o `translate` anda já com o zoom do cartão, por isso a divisão. */
    var f = desenho(miolo, null), zoom = parseFloat(getComputedStyle(torta).zoom) || 1;
    if (f) miolo.style.translate = (dx + (c.left + c.width / 2 - (f.l + f.r) / 2) / zoom) + "px "
      + (dy + (c.top + c.height / 2 - (f.t + f.b) / 2) / zoom) + "px";
    torta.offsetWidth; torta.style.transition = "";
    caixa.setAttribute("data-ajustada", String(caixa.clientWidth));
  }
  var vistas = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) { if (e.isIntersecting) ajustar(e.target); });
  }, {rootMargin: "400px"});
  function observar() { vistas.disconnect(); caixas.forEach(function (c) { vistas.observe(c); }); }
  var largura = window.innerWidth, espera;
  window.addEventListener("resize", function () {
    if (window.innerWidth === largura) return;
    largura = window.innerWidth; clearTimeout(espera); espera = setTimeout(observar, 200);
  });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(observar);
  /* A letra que chega depois (as do celular só carregam quando o cartão aparece) muda a largura do texto: mede de novo. */
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", function () {
    caixas.forEach(function (c) { c.removeAttribute("data-ajustada"); });
    observar();
  });
})();
