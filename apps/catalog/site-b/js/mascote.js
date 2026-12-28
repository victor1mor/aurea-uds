/* O MASCOTE que passeia e nunca deixa o mouse chegar (o Victor, 28/12/2026). Script comum, sem `import`: entra no fim do
   `assets/catalog.js`. O desenho é a PRÓPRIA estrela da barra do topo, copiada da página — nada é redesenhado: os dois
   olhos são agrupados para olhar e piscar, e o resto se mexe inteiro, só com `transform`.
   Sem mouse (celular, tablet) ele não aparece. Com "reduzir movimento", fica parado num canto. O botão "Hide mascot"
   esconde e guarda a escolha. */
(function () {
  var logo = document.querySelector(".site-brand .site-logo svg");
  if (!logo || !window.matchMedia || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  var LARGO = 64, ALTO = 60;
  var ALERTA = 170;   // daqui para dentro ele foge
  var JAMAIS = 80;    // o ponteiro nunca fica mais perto que isto do meio dele
  var quieto = matchMedia("(prefers-reduced-motion: reduce)");
  var CHAVE = "aurea-mascot";
  var lembrar = function (v) { try { localStorage.setItem(CHAVE, v); } catch (e) {} };
  var escondido = false;
  try { escondido = localStorage.getItem(CHAVE) === "off"; } catch (e) {}

  // ── o boneco ──────────────────────────────────────────────────────────────────────────────────────
  var caixa = document.createElement("div");
  caixa.className = "mascote mascote-fora";
  caixa.setAttribute("aria-hidden", "true");
  var corpo = document.createElement("span");
  corpo.className = "mascote-corpo";
  var svg = logo.cloneNode(true);
  corpo.appendChild(svg);
  caixa.appendChild(corpo);

  var olhos = [-25, 25].map(function (cx) {
    var pecas = Array.prototype.filter.call(svg.querySelectorAll("ellipse, circle"), function (el) {
      var x = Number(el.getAttribute("cx"));
      return Number(el.getAttribute("cy")) < 15 && Math.abs(x - cx) < 6;
    });
    var g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    if (pecas.length) pecas[0].parentNode.insertBefore(g, pecas[0]);
    pecas.forEach(function (el) { g.appendChild(el); });
    return {g: g, cx: cx};
  });

  var botao = document.createElement("button");
  botao.type = "button";
  botao.className = "btn btn-secondary btn-sm mascote-botao";
  var rotular = function () { botao.textContent = escondido ? "Show mascot" : "Hide mascot"; };
  rotular();

  document.body.appendChild(caixa);
  document.body.appendChild(botao);

  // ── o estado ──────────────────────────────────────────────────────────────────────────────────────
  var x = 0, y = 0;            // o meio dele, na janela
  var mouse = null;            // {x, y, t}
  var modo = "fora";           // fora | parado | andando | fugindo | pulando
  var ate = 0;                 // quando o "parado" acaba
  var alvo = null;             // para onde anda
  var pulo = null;             // {de, para, inicio, dura}
  var susto = -1e9, pouso = -1e9, piscada = 0, passo = 0, lado = 1;
  var olhar = {x: 0, y: 0, ax: 0, ay: 0};
  var quadro = 0, antes = 0;

  var sorte = function (a, b) { return a + Math.random() * (b - a); };
  var dist = function (ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); };
  var doMouse = function (px, py) { return mouse ? dist(px, py, mouse.x, mouse.y) : 1e9; };

  function limites() {
    var topo = 0;
    var barra = document.querySelector(".topbar");
    if (barra) topo = Math.max(0, barra.getBoundingClientRect().bottom);
    var l = document.documentElement.clientWidth, a = document.documentElement.clientHeight;
    return {x0: LARGO / 2 + 4, x1: l - LARGO / 2 - 4, y0: topo + ALTO / 2 + 4, y1: a - ALTO / 2 - 4};
  }
  var preso = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  // Livre = sem texto, botão, campo ou imagem debaixo dele. Pergunta à página em 16 pontos da caixa.
  var OCUPA = "a,button,input,select,textarea,label,summary,img,svg,video,canvas,iframe,pre,table,[role=button],[tabindex]:not([tabindex='-1'])";
  function livre(px, py) {
    var e = px - LARGO / 2 - 8, t = py - ALTO / 2 - 8, l = LARGO + 16, a = ALTO + 16;
    var vistos = [];
    for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) {
      var el = document.elementFromPoint(e + l * i / 3, t + a * j / 3);
      if (!el || vistos.indexOf(el) >= 0) continue;
      vistos.push(el);
      if (el.closest(OCUPA)) return false;
      for (var n = el.firstChild; n; n = n.nextSibling) {
        if (n.nodeType !== 3 || !n.textContent.trim()) continue;
        var faixa = document.createRange();
        faixa.selectNodeContents(n);
        var rs = faixa.getClientRects();
        for (var k = 0; k < rs.length; k++)
          if (rs[k].right > e && rs[k].left < e + l && rs[k].bottom > t && rs[k].top < t + a) return false;
      }
    }
    return true;
  }
  // Um lugar livre, longe do mouse. `perto` = passeio curto (o caminho também livre).
  function procurar(perto) {
    var b = limites();
    if (b.x1 <= b.x0 || b.y1 <= b.y0) return null;
    for (var i = 0; i < (perto ? 16 : 70); i++) {
      var px = perto ? preso(x + sorte(-220, 220), b.x0, b.x1) : sorte(b.x0, b.x1);
      var py = perto ? preso(y + sorte(-120, 120), b.y0, b.y1) : sorte(b.y0, b.y1);
      if (doMouse(px, py) < ALERTA + 90 || !livre(px, py)) continue;
      if (perto && !(livre((x + px) / 2, (y + py) / 2))) continue;
      return {x: px, y: py};
    }
    return null;
  }

  function parar(agora, ms) { modo = "parado"; alvo = null; ate = agora + (ms || sorte(900, 2800)); }
  function mostrar(sim) { caixa.classList.toggle("mascote-fora", !sim); }

  function aparecer(agora) {
    var p = procurar(false);
    if (!p) { modo = "fora"; mostrar(false); ate = agora + 800; return; }
    x = p.x; y = p.y; pouso = agora; mostrar(true); parar(agora);
  }

  // O salto: em arco quando o caminho passa longe do mouse; senão some de um lugar e surge no outro.
  function saltar(agora) {
    var p = procurar(false) || cantoLonge();
    if (!p) { modo = "fora"; mostrar(false); ate = agora + 800; return; }
    var limpo = true;
    for (var i = 0; i <= 12; i++) {
      var k = i / 12;
      if (doMouse(x + (p.x - x) * k, y + (p.y - y) * k - Math.sin(Math.PI * k) * 90) < JAMAIS + 10) { limpo = false; break; }
    }
    if (limpo) { modo = "pulando"; pulo = {de: {x: x, y: y}, para: p, inicio: agora, dura: 520}; return; }
    x = p.x; y = p.y; pouso = agora; parar(agora, 700);
  }
  // Sem lugar livre nenhum: o canto mais longe do mouse.
  function cantoLonge() {
    var b = limites();
    var cs = [[b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1]];
    cs.sort(function (m, n) { return doMouse(n[0], n[1]) - doMouse(m[0], m[1]); });
    return {x: cs[0][0], y: cs[0][1]};
  }

  // A garantia: roda em todo movimento do mouse e no fim de todo quadro.
  function garantir(agora) {
    if (modo === "fora" || !mouse || doMouse(x, y) >= JAMAIS) return;
    susto = agora;
    var p = procurar(false) || cantoLonge();
    x = p.x; y = p.y; pouso = agora; pulo = null; parar(agora, 600);
    pintar(agora);
  }

  function fugir(agora, dt) {
    var b = limites();
    var d = doMouse(x, y);
    var base = Math.atan2(y - mouse.y, x - mouse.x);
    var v = 260 + 700 * Math.max(0, 1 - d / ALERTA);
    var melhor = null;
    // Em leque: de preferência para longe do mouse; encostado na parede, escorrega de lado.
    [0, 0.6, -0.6, 1.2, -1.2].forEach(function (a) {
      var px = preso(x + Math.cos(base + a) * v * dt, b.x0, b.x1);
      var py = preso(y + Math.sin(base + a) * v * dt, b.y0, b.y1);
      var nota = doMouse(px, py) - Math.abs(a);
      if (!melhor || nota > melhor.nota) melhor = {x: px, y: py, nota: nota};
    });
    if (d < 130 && doMouse(melhor.x, melhor.y) <= d + v * dt * 0.25) { saltar(agora); return; }
    passo += dist(x, y, melhor.x, melhor.y);
    lado = melhor.x >= x ? 1 : -1;
    x = melhor.x; y = melhor.y;
  }

  function andar(agora, dt) {
    var d = dist(x, y, alvo.x, alvo.y), v = 62 * dt;
    if (d <= v) { x = alvo.x; y = alvo.y; parar(agora); return; }
    lado = alvo.x >= x ? 1 : -1;
    x += (alvo.x - x) / d * v;
    y += (alvo.y - y) / d * v;
    passo += v;
  }

  function decidir(agora) {
    // Curioso: o mouse parado há um tempo, ele chega um pouco mais perto para ver — e só até ali.
    if (mouse && agora - mouse.t > 3500 && doMouse(x, y) > ALERTA + 140 && Math.random() < 0.5) {
      var k = (ALERTA + 40) / doMouse(x, y);
      var px = mouse.x + (x - mouse.x) * k, py = mouse.y + (y - mouse.y) * k;
      var b = limites();
      px = preso(px, b.x0, b.x1); py = preso(py, b.y0, b.y1);
      if (doMouse(px, py) >= ALERTA && livre(px, py)) { modo = "andando"; alvo = {x: px, y: py}; return; }
    }
    var p = procurar(true);
    if (p) { modo = "andando"; alvo = p; return; }
    if (!livre(x, y)) saltar(agora); else parar(agora);
  }

  function pintar(agora) {
    var alto = 0, ex = 1, ey = 1, giro = 0;
    var andando = modo === "andando" || modo === "fugindo";
    if (andando) {
      // O passo da estrela: ela se apoia numa ponta de baixo e depois na outra.
      var fase = passo / (modo === "fugindo" ? 24 : 13);
      giro = Math.sin(fase) * (modo === "fugindo" ? 6 : 9) + (modo === "fugindo" ? lado * 12 : 0);
      alto = -Math.abs(Math.cos(fase)) * 4;
    }
    var p = (agora - pouso) / 280;                 // o amassado de quando pousa
    if (p >= 0 && p < 1) { var q = Math.sin(p * Math.PI) * (1 - p); ex += q * 0.3; ey -= q * 0.3; }
    var s = (agora - susto) / 360;                 // o pulinho do susto
    if (s >= 0 && s < 1) alto -= Math.sin(s * Math.PI) * 10;
    if (modo === "pulando") {
      var k = Math.min(1, (agora - pulo.inicio) / pulo.dura);
      giro = 360 * k * lado; ex = 0.95; ey = 1.08;
    }
    caixa.style.transform = "translate3d(" + (x - LARGO / 2).toFixed(1) + "px," + (y - ALTO / 2).toFixed(1) + "px,0)";
    corpo.style.transformOrigin = modo === "pulando" ? "50% 50%" : "";
    corpo.style.transform = "translateY(" + alto.toFixed(1) + "px) rotate(" + giro.toFixed(1) + "deg) scale(" + ex.toFixed(3) + "," + ey.toFixed(3) + ")";

    var assustado = agora - susto < 500;
    var fecha = agora - piscada < 130 && !assustado ? 0.12 : 1;
    var abre = assustado ? 1.3 : 1;
    olhos.forEach(function (o) {
      o.g.setAttribute("transform", "translate(" + (o.cx + olhar.x).toFixed(2) + " " + (6 + olhar.y).toFixed(2) + ") scale(" + abre + " " + (abre * fecha) + ") translate(" + (-o.cx) + " -6)");
    });
  }

  function tique(agora) {
    quadro = requestAnimationFrame(tique);
    var dt = Math.min(0.05, Math.max(0, (agora - antes) / 1000));
    antes = agora;
    if (modo === "fora") { if (agora > ate) aparecer(agora); if (modo === "fora") return; }

    var d = doMouse(x, y);
    if (modo !== "pulando" && d < ALERTA) {
      if (modo !== "fugindo") { susto = agora; modo = "fugindo"; alvo = null; }
      fugir(agora, dt);
    } else if (modo === "fugindo") {
      parar(agora, 500);
    } else if (modo === "andando") {
      andar(agora, dt);
    } else if (modo === "parado" && agora > ate) {
      decidir(agora);
    } else if (modo === "pulando") {
      var k = Math.min(1, (agora - pulo.inicio) / pulo.dura);
      x = pulo.de.x + (pulo.para.x - pulo.de.x) * k;
      y = pulo.de.y + (pulo.para.y - pulo.de.y) * k - Math.sin(Math.PI * k) * 90;
      if (k >= 1) { pouso = agora; pulo = null; parar(agora); }
    }

    // Os olhos: no mouse; sem mouse, ele olha em volta.
    if (mouse) {
      var m = Math.max(1, d);
      olhar.ax = (mouse.x - x) / m * 4.5; olhar.ay = (mouse.y - y) / m * 4;
    } else if (Math.random() < dt / 1.6) {
      olhar.ax = sorte(-4.5, 4.5); olhar.ay = sorte(-2, 3);
    }
    var suave = Math.min(1, dt * 14);
    olhar.x += (olhar.ax - olhar.x) * suave;
    olhar.y += (olhar.ay - olhar.y) * suave;
    if (agora - piscada > 2200 && Math.random() < dt / 2.2) piscada = agora;

    if (modo !== "fora") pintar(agora);
    garantir(agora);
  }

  // ── "reduzir movimento": parado num canto, sem olhar nem piscar ──────────────────────────────────
  function estacionar() {
    var b = limites();
    var cantos = [[b.x1, b.y1 - 44], [b.x0, b.y1], [b.x1, b.y0], [b.x0, b.y0]];
    // Canto ocupado: o lugar livre mais baixo, descendo pelas bordas e depois pela página.
    for (var py = b.y1; py >= b.y0; py -= 24) cantos.push([b.x1, py], [b.x0, py]);
    for (var qy = b.y1; qy >= b.y0; qy -= 48) for (var qx = b.x1; qx >= b.x0; qx -= 48) cantos.push([qx, qy]);
    for(var i = 0; i < cantos.length; i++) {
      if (!livre(cantos[i][0], cantos[i][1])) continue;
      caixa.style.transform = "translate3d(" + (cantos[i][0] - LARGO / 2) + "px," + (cantos[i][1] - ALTO / 2) + "px,0)";
      corpo.style.transform = "";
      olhos.forEach(function (o) { o.g.removeAttribute("transform"); });
      mostrar(true);
      return;
    }
    mostrar(false);
  }

  function parado() { cancelAnimationFrame(quadro); quadro = 0; }
  function ligar() {
    parado();
    if (escondido) { mostrar(false); modo = "fora"; return; }
    if (quieto.matches) { modo = "fora"; estacionar(); return; }
    if (document.hidden) return;
    antes = performance.now();
    if (modo === "fora") { mostrar(false); ate = antes; }
    quadro = requestAnimationFrame(tique);
  }

  botao.addEventListener("click", function () {
    escondido = !escondido;
    lembrar(escondido ? "off" : "on");
    rotular();
    ligar();
  });
  addEventListener("pointermove", function (e) {
    mouse = {x: e.clientX, y: e.clientY, t: performance.now()};
    if (quadro) garantir(mouse.t);
  }, {passive: true, capture: true});
  document.documentElement.addEventListener("pointerleave", function () { mouse = null; });

  // A página rolou ou mudou de tamanho: se ficou em cima de alguma coisa, sai de lá.
  var depois = 0;
  function conferir() {
    clearTimeout(depois);
    depois = setTimeout(function () {
      if (escondido) return;
      if (quieto.matches) { estacionar(); return; }
      var b = limites();
      if (modo === "parado" && (x < b.x0 || x > b.x1 || y < b.y0 || y > b.y1 || !livre(x, y))) saltar(performance.now());
      else if (modo === "andando") parar(performance.now(), 200);
    }, 250);
  }
  addEventListener("scroll", conferir, {passive: true, capture: true});
  addEventListener("resize", conferir);
  document.addEventListener("visibilitychange", function () { if (document.hidden) parado(); else ligar(); });
  if (quieto.addEventListener) quieto.addEventListener("change", function () { modo = "fora"; ligar(); });

  ligar();
})();
