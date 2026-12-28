/* O MASCOTE que passeia e nunca deixa o mouse chegar (o Victor, 28/12/2026). Script comum, sem `import`: entra no fim do
   `assets/catalog.js`. O desenho é a PRÓPRIA estrela da barra do topo, copiada da página — nada é redesenhado: os dois
   olhos são agrupados para olhar e piscar, e o resto se mexe inteiro, só com `transform`.
   Sem mouse (celular, tablet) ele não aparece. Com "reduzir movimento", fica parado num canto. O botão "Hide mascot"
   esconde e guarda a escolha. */
(function () {
  var logo = document.querySelector(".site-brand .site-logo svg");
  if (!document.querySelector(".inicio-palco") || !logo || !window.matchMedia || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  var LARGO = 64, ALTO = 60;
  var ALERTA = 108;   // daqui para dentro ele foge
  var JAMAIS = 62;    // o ponteiro nunca fica mais perto que isto do meio dele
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

  // O rastro de estrela cadente: uma cauda e umas estrelinhas, que são a mesma ponta a ponta do desenho, sem o rosto.
  var cauda = document.createElement("div");
  cauda.className = "mascote-cauda mascote-fora";
  cauda.setAttribute("aria-hidden", "true");
  var faiscas = [0, 1, 2, 3, 4].map(function () {
    var el = document.createElement("div");
    el.className = "mascote-faisca mascote-fora";
    el.setAttribute("aria-hidden", "true");
    var s = svg.cloneNode(false);
    s.appendChild(svg.querySelector("path").cloneNode(true));
    el.appendChild(s);
    return {el: el, t: -1e9, x: 0, y: 0, giro: 0};
  });
  var botao = document.createElement("button");
  botao.type = "button";
  botao.className = "btn btn-secondary btn-sm mascote-botao";
  var rotular = function () { botao.textContent = escondido ? "Show mascot" : "Hide mascot"; };
  rotular();

  document.body.appendChild(cauda);
  faiscas.forEach(function (f) { document.body.appendChild(f.el); });
  document.body.appendChild(caixa);
  document.body.appendChild(botao);

  // ── o estado ──────────────────────────────────────────────────────────────────────────────────────
  var x = 0, y = 0;            // o meio dele, na janela
  var mouse = null;            // {x, y, t}
  var modo = "fora";           // fora | parado | andando | fugindo | voando
  var ate = 0;                 // quando o "parado" acaba
  var alvo = null;             // para onde anda
  var voo = null;              // {de, meio, para, inicio, dura, fim}
  var rasto = [], faisca = 0, ultimaFaisca = 0;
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
  var OCUPA = ".card,a,button,input,select,textarea,label,summary,img,svg,video,canvas,iframe,pre,table,[role=button],[tabindex]:not([tabindex='-1'])";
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
    x = preso(p.x + sorte(-300, 300), 0, innerWidth); y = -ALTO; rasto = [];
    voar(agora, p);
  }

  // Nada de sumir num lugar e surgir noutro: toda mudança grande é um VOO de estrela cadente, em curva, com rastro.
  // A curva escolhida é a que passa mais longe do mouse.
  function voar(agora, para, sair) {
    var dx = para.x - x, dy = para.y - y, l = Math.hypot(dx, dy) || 1, b = limites(), meio = null;
    [70, -70, 170, -170].forEach(function (desvio) {
      var m = {x: preso((x + para.x) / 2 - dy / l * desvio, b.x0, b.x1), y: preso((y + para.y) / 2 + dx / l * desvio, b.y0, b.y1), folga: 1e9};
      for (var i = 2; i <= 10; i++) {
        var p = curva({x: x, y: y}, m, para, i / 10);
        m.folga = Math.min(m.folga, doMouse(p.x, p.y));
      }
      m.folga = Math.min(m.folga, 260) - Math.abs(desvio) / 20;
      if (!meio || m.folga > meio.folga) meio = m;
    });
    modo = "voando"; alvo = null; mostrar(true);
    voo = {de: {x: x, y: y}, meio: meio, para: para, inicio: agora, dura: preso(300 + l * 0.35, 360, 650), sair: sair};
  }
  function curva(a, m, b, k) {
    var j = 1 - k;
    return {x: j * j * a.x + 2 * j * k * m.x + k * k * b.x, y: j * j * a.y + 2 * j * k * m.y + k * k * b.y};
  }
  function saltar(agora) {
    var p = procurar(false);
    if (p) voar(agora, p);
    else voar(agora, {x: x, y: -ALTO * 2}, true);   // sem lugar livre: sai voando por cima
  }
  // Sem lugar livre nenhum: o canto mais longe do mouse.
  function cantoLonge() {
    var b = limites();
    var cs = [[b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1]];
    cs.sort(function (m, n) { return doMouse(n[0], n[1]) - doMouse(m[0], m[1]); });
    return {x: cs[0][0], y: cs[0][1]};
  }

  // Encostou no limite: desliza por fora do círculo proibido em volta do ponteiro.
  function afastar() {
    var d = doMouse(x, y);
    if (d >= JAMAIS) return false;
    var a = d > 6 ? Math.atan2(y - mouse.y, x - mouse.x)
      : Math.atan2(innerHeight / 2 - mouse.y, innerWidth / 2 - mouse.x);
    var px = mouse.x + Math.cos(a) * JAMAIS, py = mouse.y + Math.sin(a) * JAMAIS;
    var b = limites();
    if (px < b.x0 || px > b.x1) px = mouse.x - Math.cos(a) * JAMAIS;   // sem espaço: passa para o outro lado
    if (py < b.y0 || py > b.y1) py = mouse.y - Math.sin(a) * JAMAIS;
    x = px; y = py;
    return true;
  }
  // A garantia: roda em todo movimento do mouse e no fim de todo quadro.
  function garantir(agora) {
    if (modo === "fora" || !mouse || doMouse(x, y) >= JAMAIS) return;
    rasto.push({x: x, y: y, t: agora});
    afastar();
    if (modo !== "voando") { susto = agora; voar(agora, procurar(false) || cantoLonge()); }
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
    if (d < 80 && doMouse(melhor.x, melhor.y) <= d + v * dt * 0.25) { saltar(agora); return; }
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
    if (mouse && agora - mouse.t > 3500 && doMouse(x, y) > ALERTA + 100 && Math.random() < 0.5) {
      var k = (ALERTA + 15) / doMouse(x, y);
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
      giro = Math.sin(fase) * (modo === "fugindo" ? 6 : 9) + (modo === "fugindo" ? lado * 7 : 0);
      alto = -Math.abs(Math.cos(fase)) * 4;
    }
    var p = (agora - pouso) / 280;                 // o amassado de quando pousa
    if (p >= 0 && p < 1) { var q = Math.sin(p * Math.PI) * (1 - p); ex += q * 0.3; ey -= q * 0.3; }
    var s = (agora - susto) / 360;                 // o pulinho do susto
    if (s >= 0 && s < 1) alto -= Math.sin(s * Math.PI) * 6;
    if (modo === "voando") {
      var k = Math.min(1, (agora - voo.inicio) / voo.dura);
      giro = 360 * (1 - Math.pow(1 - k, 2)) * (voo.para.x >= voo.de.x ? 1 : -1); ex = ey = 1.06;
    }
    riscar(agora);
    caixa.style.transform = "translate3d(" + (x - LARGO / 2).toFixed(1) + "px," + (y - ALTO / 2).toFixed(1) + "px,0)";
    corpo.style.transformOrigin = modo === "voando" ? "50% 50%" : "";
    corpo.style.transform = "translateY(" + alto.toFixed(1) + "px) rotate(" + giro.toFixed(1) + "deg) scale(" + ex.toFixed(3) + "," + ey.toFixed(3) + ")";

    var assustado = agora - susto < 500;
    var fecha = agora - piscada < 130 && !assustado ? 0.12 : 1;
    var abre = assustado ? 1.3 : 1;
    olhos.forEach(function (o) {
      o.g.setAttribute("transform", "translate(" + (o.cx + olhar.x).toFixed(2) + " " + (6 + olhar.y).toFixed(2) + ") scale(" + abre + " " + (abre * fecha) + ") translate(" + (-o.cx) + " -6)");
    });
  }

  // A cauda liga o lugar de agora ao de um instante atrás; as estrelinhas ficam no caminho e apagam.
  function riscar(agora) {
    rasto.push({x: x, y: y, t: agora});
    while (rasto.length > 1 && agora - rasto[0].t > 130) rasto.shift();
    var dx = x - rasto[0].x, dy = y - rasto[0].y, l = Math.hypot(dx, dy);
    var risca = l > 26;
    cauda.classList.toggle("mascote-fora", !risca);
    if (risca) cauda.style.transform = "translate3d(" + (x - LARGO).toFixed(1) + "px," + (y - 12).toFixed(1) + "px,0) rotate("
      + Math.atan2(dy, dx).toFixed(3) + "rad) scaleX(" + Math.min(3, l / LARGO * 1.3).toFixed(2) + ")";
    if (modo === "voando" && agora - ultimaFaisca > 70) {
      var f = faiscas[faisca++ % faiscas.length];
      f.t = ultimaFaisca = agora; f.x = x + sorte(-14, 14); f.y = y + sorte(-14, 14); f.giro = sorte(0, 70);
    }
    faiscas.forEach(function (f) {
      var k = (agora - f.t) / 480;
      f.el.classList.toggle("mascote-fora", k >= 1);
      if (k >= 1) return;
      f.el.style.opacity = (1 - k).toFixed(2);
      f.el.style.transform = "translate3d(" + (f.x - 8).toFixed(1) + "px," + (f.y - 8 + k * 14).toFixed(1) + "px,0) rotate("
        + (f.giro + k * 160).toFixed(0) + "deg) scale(" + (1 - k * 0.6).toFixed(2) + ")";
    });
  }
  function apagar() {
    rasto = [];
    cauda.classList.add("mascote-fora");
    faiscas.forEach(function (f) { f.t = -1e9; f.el.classList.add("mascote-fora"); });
  }

  function tique(agora) {
    quadro = requestAnimationFrame(tique);
    var dt = Math.min(0.05, Math.max(0, (agora - antes) / 1000));
    antes = agora;
    if (modo === "fora") { if (agora > ate) aparecer(agora); if (modo === "fora") return; }

    var d = doMouse(x, y);
    if (modo !== "voando" && d < ALERTA) {
      if (modo !== "fugindo") { susto = agora; modo = "fugindo"; alvo = null; }
      fugir(agora, dt);
    } else if (modo === "fugindo") {
      parar(agora, 500);
    } else if (modo === "andando") {
      andar(agora, dt);
    } else if (modo === "parado" && agora > ate) {
      decidir(agora);
    } else if (modo === "voando") {
      var k = Math.min(1, (agora - voo.inicio) / voo.dura);
      var p = curva(voo.de, voo.meio, voo.para, 1 - Math.pow(1 - k, 2.4));
      x = p.x; y = p.y;
      if (mouse) afastar();
      if (k >= 1) {
        if (voo.sair) { modo = "fora"; mostrar(false); apagar(); ate = agora + 900; return; }
        pouso = agora; parar(agora, 700);
      }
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

  function parado() { cancelAnimationFrame(quadro); quadro = 0; apagar(); }
  function ligar() {
    parado();
    if (escondido) { mostrar(false); modo = "fora"; return; }
    if (quieto.matches) { modo = "fora"; estacionar(); return; }
    if (document.hidden) return;
    antes = performance.now();
    if (modo === "fora") { mostrar(false); ate = antes; }
    else if (modo === "voando") { x = voo.para.x; y = Math.max(voo.para.y, ALTO); parar(antes, 300); }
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
