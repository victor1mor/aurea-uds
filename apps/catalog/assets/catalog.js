/* Aurea — comportamentos reutilizáveis do core.
 *
 * Seguro em qualquer página: nenhum trecho exige elementos específicos.
 * O script interativo da documentação vive inline em apps/docs/index.html.
 * Overlays (dialog/drawer/command) ganham gestão de foco na fase Primitives.
 */
(function () {
  "use strict";
  // SSR-safe: sem DOM (Node/SSR) o script é no-op em vez de lançar
  // "document is not defined" ao ser importado (auditoria 18/07/2026, MÉDIO 13).
  if (typeof window === "undefined" || typeof document === "undefined") return;
  var root = document.documentElement;

  function activateTab(tab) {
    var list = tab.closest('[role="tablist"]');
    if (!list) return;
    var tabs = list.querySelectorAll('[role="tab"]');
    for (var i = 0; i < tabs.length; i++) {
      var active = tabs[i] === tab;
      tabs[i].classList.toggle("active", active);
      tabs[i].setAttribute("aria-selected", String(active));
      tabs[i].tabIndex = active ? 0 : -1;
      var panel = document.getElementById(tabs[i].getAttribute("aria-controls") || "");
      if (panel && panel.hasAttribute("data-aurea-tabpanel")) panel.hidden = !active;
    }
  }

  // A lista de abas que uma peça cuida (as `Tabs` e a caixa Preview/Code do `CodeBlock`, no React) sai marcada com
  // `data-aurea-managed`, e este script a deixa em paz: ele é para a marcação pura. Sem a marca, ele tomava conta de toda
  // lista da página — a seta dava a volta mesmo com `loopFocus={false}`, o clique marcava a aba desligada como escolhida
  // e, na caixa Preview/Code, a seta andava duas vezes (a auditoria da Codex, lote C2, 11/12/2026).
  var cuidada = function (el) { return !!(el.closest && el.closest('[role="tablist"][data-aurea-managed]')); };

  document.addEventListener("click", function (event) {
    var tab = event.target.closest && event.target.closest('[role="tab"]');
    if (tab && !cuidada(tab)) activateTab(tab);
  });

  document.addEventListener("keydown", function (event) {
    var list = event.target.closest && event.target.closest('[role="tablist"]');
    if (!list || list.hasAttribute("data-aurea-managed")) return;
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    var current = tabs.indexOf(document.activeElement);
    if (current < 0) return;
    var next = current;
    if (event.key === "ArrowRight") next = (current + 1) % tabs.length;
    else if (event.key === "ArrowLeft") next = (current - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault();
    tabs[next].focus();
    activateTab(tabs[next]);
  });

  // O texto padrão dos avisos que este script escreve sozinho, pela língua da página. Quem emite a
  // marcação (o React, o catálogo) pode mandar o seu pelo atributo `data-aurea-*` de cada gatilho.
  var PT = /^pt/i.test(root.lang || "");
  var TEXTO = PT
    ? {copied: "Copiado", linkCopied: "Link copiado", linkCopyFailed: "Não deu para copiar. Copie o link abaixo.", dismissNotification: "Dispensar notificação", toolbarMore: "Mais"}
    : {copied: "Copied", linkCopied: "Link copied", linkCopyFailed: "Could not copy. Copy the link below.", dismissNotification: "Dismiss notification", toolbarMore: "More"};

  // GAR-14 (0.28.0) · UMA região de status, montada cedo, para os avisos que não têm outra voz.
  // Região que nasce junto com o texto nem sempre é lida; a que já existe, é (WCAG 4.1.3, a
  // mensagem de status). Para repetir o mesmo texto, ela é esvaziada e preenchida de novo um
  // instante depois.
  var regiao = null;
  function regiaoDeStatus() {
    if (regiao && regiao.isConnected) return regiao;
    regiao = document.createElement("div");
    regiao.className = "sr-only";
    regiao.setAttribute("role", "status");
    regiao.setAttribute("aria-live", "polite");
    regiao.setAttribute("data-aurea-status", "");
    document.body.appendChild(regiao);
    return regiao;
  }
  function anunciar(texto) {
    var r = regiaoDeStatus();
    r.textContent = "";
    setTimeout(function () { r.textContent = texto; }, 100);
  }
  if (document.body) regiaoDeStatus();
  else document.addEventListener("DOMContentLoaded", regiaoDeStatus);

  // Copiar código: comportamento do CORE, não do catálogo. Quem marca o gatilho com
  // [data-aurea-copy] ganha o copiar de graça — o CodeBlock do React emite esse mesmo
  // markup. Sem permissão de área de transferência, seleciona o texto pro Ctrl+C.
  // 0.28.0: o "copiado" também é dito ao leitor de tela — antes só o ícone mudava, e quem não vê
  // não sabia se tinha copiado.
  function copy(trigger) {
    var scope = trigger.closest("[data-aurea-copy-scope]") || trigger.parentElement;
    var source = scope && scope.querySelector("code, pre, [data-aurea-copy-source]");
    if (!source) return;
    function done() {
      trigger.classList.add("is-done");
      anunciar(trigger.getAttribute("data-aurea-copy-done") || TEXTO.copied);
      // 2 s (o lote 117, 27/11/2026 — o Victor: "Aprovo 2 segundos"). Era 1,5 s. O mesmo no `code-client.tsx`.
      setTimeout(function () { trigger.classList.remove("is-done"); }, 2000);
    }
    function select() {
      var range = document.createRange();
      range.selectNodeContents(source);
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(source.textContent).then(done, select);
    } else select();
  }

  document.addEventListener("click", function (event) {
    var trigger = event.target.closest && event.target.closest("[data-aurea-copy]");
    if (trigger) copy(trigger);
  });

  // A CAIXA EMPILHADA (ADR-0089): o [data-aurea-code-expand] abre e recolhe o código da caixa — troca `data-collapsed` por
  // `data-expanded`, o `aria-expanded` e o texto ("Expand code" / "Collapse code", lidos do próprio botão).
  document.addEventListener("click", function (event) {
    var botao = event.target.closest && event.target.closest("[data-aurea-code-expand]");
    var caixa = botao && botao.closest(".demo-stacked");
    if (!caixa) return;
    var abre = caixa.hasAttribute("data-collapsed");
    caixa.toggleAttribute("data-collapsed", !abre);
    caixa.toggleAttribute("data-expanded", abre);
    botao.setAttribute("aria-expanded", abre ? "true" : "false");
    botao.textContent = botao.getAttribute(abre ? "data-label-collapse" : "data-label-expand") || botao.textContent;
  });

  // GAR-14 (0.28.0) · COMPARTILHAR. O gatilho marcado com [data-aurea-share] (o `Button share` do
  // React emite isto) pergunta ao navegador se ele sabe compartilhar ESTE link — detectar o recurso,
  // e não adivinhar o aparelho, é o padrão da web. Sabe: abre a janela do aparelho; a pessoa
  // cancelar (`AbortError`) não é erro e não diz nada. Não sabe: copia o link e mostra "Link
  // copiado" preso ao botão. A cópia falhou: avisa e mostra o link selecionado, para o Ctrl+C.
  // O aviso tem a medida do botão (`.toast-anchored`, no aurea.css).
  var avisoAberto = null;
  function fecharAviso(devolverFoco) {
    if (!avisoAberto) return;
    var a = avisoAberto;
    avisoAberto = null;
    clearTimeout(a.timer);
    window.removeEventListener("scroll", a.fechar, true);
    window.removeEventListener("resize", a.fechar);
    document.removeEventListener("keydown", a.tecla, true);
    document.removeEventListener("pointerdown", a.fora, true);
    a.el.remove();
    if (devolverFoco && a.gatilho.isConnected) a.gatilho.focus();
  }
  function posicionar(el, gatilho) {
    var r = gatilho.getBoundingClientRect();
    // A distância é o token, lido da página — não um número escrito aqui.
    var rem = parseFloat(getComputedStyle(root).fontSize) || 16;
    var espaco = (parseFloat(getComputedStyle(root).getPropertyValue("--space-2")) || 0) * rem;
    el.style.top = (r.bottom + espaco) + "px";
    var largura = el.getBoundingClientRect().width;
    var rtl = getComputedStyle(gatilho).direction === "rtl";
    var x = rtl ? r.right - largura : r.left;
    el.style.left = Math.max(espaco, Math.min(x, window.innerWidth - largura - espaco)) + "px";
  }
  function avisoAncorado(gatilho, falhou, texto, url) {
    fecharAviso(false);
    var aviso = document.createElement("div");
    aviso.className = "toast-anchored" + (falhou ? " toast-anchored-danger" : "");
    var icone = document.createElement("span");
    icone.className = "toast-anchored-icon";
    icone.setAttribute("aria-hidden", "true");
    var rotulo = document.createElement("span");
    rotulo.textContent = texto;
    aviso.appendChild(icone);
    aviso.appendChild(rotulo);
    var el = aviso, campo = null;
    if (falhou) {
      el = document.createElement("div");
      el.className = "toast-anchored-stack toast-anchored-fixed";
      el.appendChild(aviso);
      campo = document.createElement("input");
      campo.className = "input toast-anchored-link";
      campo.readOnly = true;
      campo.value = url;
      campo.setAttribute("aria-label", texto);
      el.appendChild(campo);
    } else {
      aviso.className += " toast-anchored-fixed";
      // O texto vai pela região de status; o desenho é só para quem vê, e não fala duas vezes.
      aviso.setAttribute("aria-hidden", "true");
    }
    document.body.appendChild(el);
    posicionar(el, gatilho);
    var estado = {el: el, gatilho: gatilho, timer: 0};
    // Rolar a PÁGINA solta o aviso do botão, e ele fecha. Mas o campo do link rola o próprio texto
    // quando é selecionado — rolagem de dentro do aviso não conta (medido no navegador: sem esta
    // guarda, o aviso de erro fechava no mesmo instante em que abria).
    estado.fechar = function (e) { if (e && e.target && e.target.nodeType === 1 && el.contains(e.target)) return; fecharAviso(false); };
    estado.tecla = function (e) { if (e.key === "Escape") fecharAviso(true); };
    estado.fora = function (e) { if (!el.contains(e.target) && e.target !== gatilho) fecharAviso(false); };
    avisoAberto = estado;
    window.addEventListener("scroll", estado.fechar, true);
    window.addEventListener("resize", estado.fechar);
    if (falhou) {
      // O erro fica até a pessoa resolver: Esc devolve o foco ao botão, clicar fora fecha.
      document.addEventListener("keydown", estado.tecla, true);
      document.addEventListener("pointerdown", estado.fora, true);
      campo.focus();
      campo.select();
    } else {
      // 2 s (o lote 132; era 1,5), como o "copiado" do bloco de código.
      estado.timer = setTimeout(estado.fechar, 2000);
    }
    anunciar(texto);
  }
  function share(trigger) {
    var url = trigger.getAttribute("data-aurea-share-url") || location.href;
    var dados = {url: url};
    var titulo = trigger.getAttribute("data-aurea-share-title");
    var texto = trigger.getAttribute("data-aurea-share-text");
    if (titulo) dados.title = titulo;
    if (texto) dados.text = texto;
    var copiado = trigger.getAttribute("data-aurea-share-copied") || TEXTO.linkCopied;
    var falhou = trigger.getAttribute("data-aurea-share-failed") || TEXTO.linkCopyFailed;
    function copiar() {
      if (!navigator.clipboard || !navigator.clipboard.writeText) {
        avisoAncorado(trigger, true, falhou, url);
        return Promise.resolve();
      }
      return navigator.clipboard.writeText(url).then(
        function () { avisoAncorado(trigger, false, copiado); },
        function () { avisoAncorado(trigger, true, falhou, url); });
    }
    if (typeof navigator.share === "function" && (!navigator.canShare || navigator.canShare(dados))) {
      return navigator.share(dados).catch(function (e) {
        if (!e || e.name !== "AbortError") return copiar();
      });
    }
    return copiar();
  }

  document.addEventListener("click", function (event) {
    // O `Button` do React faz o mesmo no próprio clique e marca o evento com `preventDefault`,
    // para não compartilhar duas vezes quando os dois estão na página.
    if (event.defaultPrevented) return;
    var trigger = event.target.closest && event.target.closest("[data-aurea-share]");
    if (!trigger || trigger.disabled || trigger.getAttribute("aria-disabled") === "true") return;
    share(trigger);
  });

  // TableOfContents: marca sozinho a seção em vista. IntersectionObserver com uma faixa
  // estreita no alto da janela — a seção "atual" é a que cruza essa faixa, não a maior
  // visível, senão o item pisca entre duas ao rolar. Sem observer (browser antigo), o
  // índice continua sendo uma lista de links que funciona.
  function tocSpy(toc) {
    if (!window.IntersectionObserver) return;
    var links = {}, targets = [];
    var anchors = toc.querySelectorAll('a[href^="#"]');
    for (var i = 0; i < anchors.length; i++) {
      var id = anchors[i].getAttribute("href").slice(1);
      var target = document.getElementById(id);
      if (!target) continue;
      links[id] = anchors[i];
      targets.push(target);
    }
    if (!targets.length) return;
    var seen = {};
    // A BARRA DO ÍNDICE do `AppShell layout="docs"` (lote U, 19/10/2026): abaixo de 1280 o índice é a gaveta dela, e ela
    // mostra o nome da seção em vista, como a da referência. É o mesmo cálculo; aqui só se escreve o nome lá.
    var shell = toc.closest ? toc.closest(".app-shell") : null;
    var nomeNaBarra = shell ? shell.querySelector("[data-toc-current]") : null;
    var observer = new IntersectionObserver(function (entries) {
      // Se o React assumiu este índice depois de nós, saímos. A ordem importa e não é
      // controlável: `initTocs` roda no DOMContentLoaded, e a hidratação pode vir depois. Sem
      // esta linha, os dois observadores escreveriam o mesmo `aria-current` com faixas
      // diferentes, e o item piscaria entre duas seções ao rolar.
      if (toc.getAttribute("data-toc-spy") === "react") { observer.disconnect(); return; }
      for (var i = 0; i < entries.length; i++) seen[entries[i].target.id] = entries[i].isIntersecting;
      // o ÚLTIMO que cruza a faixa, não o primeiro: seção e subseção cruzam juntas e o
      // item específico é o que interessa. Nada cruzando = topo da página = primeiro item.
      var current = targets[0].id;
      for (var j = 0; j < targets.length; j++) if (seen[targets[j].id]) current = targets[j].id;
      for (var id in links) {
        if (id === current) links[id].setAttribute("aria-current", "true");
        else links[id].removeAttribute("aria-current");
      }
      if (nomeNaBarra && links[current]) nomeNaBarra.textContent = links[current].textContent;
    }, {rootMargin: "0px 0px -75% 0px"});
    for (var k = 0; k < targets.length; k++) observer.observe(targets[k]);
  }
  // O ANEL DE LEITURA (`TableOfContents progress`, o site B — 30/10/2026, protótipo): quanto da página já rolou, no anel
  // e no número da linha do nome. Na página estática quem escreve é este caminho; no React, o próprio componente.
  function tocProgress(toc) {
    var anel = toc.querySelector(".toc-progress .progress-circle");
    var fio = toc.querySelector(".toc-progress .progress-circle-fill");
    var numero = toc.querySelector(".toc-progress-value");
    if (!anel || !numero) return;
    function ler() {
      var alto = document.documentElement.scrollHeight - window.innerHeight;
      var v = alto > 0 ? Math.round(Math.min(1, Math.max(0, window.scrollY / alto)) * 100) : 100;
      numero.textContent = v + "%";
      anel.setAttribute("aria-valuenow", String(v));
      if (fio) fio.setAttribute("stroke-dashoffset", String(100 - v));
    }
    ler();
    window.addEventListener("scroll", ler, {passive: true});
    window.addEventListener("resize", ler);
  }
  function initTocs() {
    // `[data-toc-spy="react"]` fica de fora: o componente React observa por conta própria desde
    // 21/08/2026, e dois observadores escrevendo o mesmo `aria-current` com faixas diferentes é
    // pior que nenhum. Numa página estática — o catálogo, os docs — a marca não aparece e este
    // caminho segue sendo o único.
    var tocs = document.querySelectorAll('.toc:not([data-toc-spy="react"])');
    for (var t = 0; t < tocs.length; t++) { tocSpy(tocs[t]); tocProgress(tocs[t]); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initTocs);
  else initTocs();

  // O GRUPO QUE DOBRA da lateral (4-D), na página sem React (o site B — 30/10/2026, protótipo): o botão abre e fecha a
  // lista dele e vira a seta. No React quem faz é o próprio componente; se os dois rodam, chegam ao mesmo estado, porque
  // os dois partem do mesmo "aberto".
  document.addEventListener("click", function (e) {
    var botao = e.target.closest ? e.target.closest(".sidebar-group-toggle[aria-controls]") : null;
    if (!botao) return;
    var lista = document.getElementById(botao.getAttribute("aria-controls"));
    if (!lista) return;
    var abrir = botao.getAttribute("aria-expanded") !== "true";
    botao.setAttribute("aria-expanded", abrir ? "true" : "false");
    lista.hidden = !abrir;
    var seta = botao.querySelector(".sidebar-group-caret use");
    if (!seta) return;
    var rtl = getComputedStyle(botao).direction === "rtl";
    var nome = abrir ? "caret-down" : rtl ? "caret-left" : "caret-right";
    var href = seta.getAttribute("href") || "";
    seta.setAttribute("href", href.replace(/#i-caret-[a-z]+$/, "#i-" + nome));
  });

  // ── Gaveta de navegação do AppShell: o foco ────────────────────────────────────────────
  // O popover nativo NÃO entrega a mesma gestão de foco nos dois motores, e isto foi MEDIDO no
  // item K1 (09/08/2026), abrindo a gaveta e dando oito Tabs:
  //
  //                        | Chromium              | WebKit
  //   foco ao abrir        | fica no disparador    | vai para o <body>
  //   1º Tab entra na gav. | sim                   | NENHUM dos oito
  //   Escape devolve foco  | sim                   | não
  //
  // No WebKit a gaveta abre, fica visível, e o Tab passeia pelo conteúdo da página sem nunca
  // entrar nela: quem navega por teclado no Safari abre a navegação e não consegue alcançá-la.
  // É WCAG 2.1.1, e é barreira, não incômodo.
  //
  // O `AppShell` dizia, por escrito, que "o navegador entrega a volta do foco". Entregava —
  // num motor só, e ninguém tinha como ver, porque a suíte rodava só no Chromium. É o que o
  // cabeçalho do `shell-nav.spec` já temia: garantia de plataforma que ninguém verifica é
  // garantia que some sem nada ficar vermelho.
  //
  // Então a gaveta passa a mover o foco ela mesma, IGUAL nos três motores — em vez de detectar
  // qual navegador falha, que seria uma lista para manter. O custo está declarado: o shell
  // deixou de ser "sem uma linha de JS nossa". Publicar barreira de teclado custa mais.
  //
  // O `toggle` NÃO borbulha, por isso o listener é de CAPTURA — a fase de captura alcança o
  // alvo mesmo quando o evento não sobe. Trocar `true` por `false` aqui desliga tudo em
  // silêncio, e é por isso que o teste cobre os três motores.
  function focoDaGaveta(event) {
    var gaveta = event.target;
    if (!gaveta || !gaveta.matches || !gaveta.matches(".sidebar[popover]")) return;
    // `!== "closed"` e não `=== "open"`: idêntico em efeito (o ToggleEvent só tem os dois
    // valores), e a razão de ser esta forma está escrita no `layout.tsx`, ao lado da gêmea
    // desta função. As duas ficam iguais para ninguém ler uma e "corrigir" a outra.
    if (event.newState !== "closed") {
      // O foco vai para o PRIMEIRO FOCÁVEL de dentro, e não para a gaveta. A primeira versão
      // focava a gaveta — o leitor de tela anunciaria a região antes da lista — e ela reprovou
      // no WebKit: focar o contêiner funciona, mas o Tab a partir DELE salta para FORA do
      // popover (medido, com rastro de focusin/focusout). Ou seja, o WebKit não entra no
      // conteúdo do popover pela tabulação nem quando o foco já está no elemento dele.
      // Focando um item de dentro, o Tab seguinte anda na ordem do documento, dentro da lista.
      // Nada se perde no anúncio: o leitor de tela nomeia a região ao entrar nela.
      var primeiro = gaveta.querySelector(
        'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])');
      if (primeiro) primeiro.focus();
      else { gaveta.tabIndex = -1; gaveta.focus(); }  // gaveta vazia: ao menos não fica órfão
    } else if (!document.activeElement || document.activeElement === document.body ||
               gaveta.contains(document.activeElement)) {
      // Só devolve se o foco ficou órfão — ao fechar, o conteúdo some e o activeElement cai no
      // <body>. Se a pessoa já moveu o foco para outro lugar, puxá-lo de volta seria roubo.
      var invoker = gaveta.id && document.querySelector('[popovertarget="' + gaveta.id + '"]');
      if (invoker) invoker.focus();
    }
  }
  document.addEventListener("toggle", focoDaGaveta, true);

  // ── Gaveta de navegação: o FECHAMENTO (A-06 e A-07, 23/09/2026) ─────────────────────────
  // A gaveta abria por popover e nada a fechava por código — só Escape e clique fora. Faltavam os
  // dois gatilhos que o uso real dispara primeiro, e os dois têm gêmeo no `@aurea-uds/react`
  // (`Sidebar` e `AppShell`): este runtime serve a página sem React, aquele serve quem instala só
  // o pacote de componentes. Rodar os dois é inofensivo — o segundo encontra a gaveta já fechada.
  //
  // 1. Escolher um item fecha. A página mudou por baixo; a gaveta na frente dela esconde a mudança.
  function estaAberta(gaveta) {
    try { return gaveta.matches(":popover-open"); } catch (_) { return false; }  // motor sem popover
  }
  document.addEventListener("click", function (event) {
    if (event.defaultPrevented || !event.target || !event.target.closest) return;
    var alvo = event.target.closest("a[href], .sidebar-item");
    var gaveta = alvo && alvo.closest(".sidebar[popover]");
    if (gaveta && estaAberta(gaveta)) gaveta.hidePopover();
  });
  // 2. Subir para o desktop fecha. O top layer é estado do DOM, e nenhuma media query tira um
  // elemento de lá: sem isto a gaveta ficava flutuando, sem véu, e o botão que a fecharia sumia.
  // 64em é o `--breakpoint-lg` (1024 ÷ 16), o mesmo corte do `@media (width < 64em)` acima — em `em`, como
  // os pontos de quebra do CSS (ADR-0092): em px, com a fonte do navegador aumentada, o CSS ainda mostrava a gaveta e
  // isto já a fechava. O `consumidores-lote1.test` reprova se os dois divergirem.
  if (typeof window.matchMedia === "function") {
    var desktop = window.matchMedia("(min-width: 64em)");
    var aoSubir = function (e) {
      if (!e.matches) return;
      var abertas = document.querySelectorAll(".sidebar[popover]");
      for (var g = 0; g < abertas.length; g++) if (estaAberta(abertas[g])) abertas[g].hidePopover();
    };
    if (desktop.addEventListener) desktop.addEventListener("change", aoSubir);
    // No `layout="docs"` (lote U) a lateral é coluna desde 768 e o índice desde 1280: cada gaveta fecha no corte DELA.
    // 48em e 80em são o `--breakpoint-md` e o `--breakpoint-xl` (÷ 16), os cortes do arranjo na folha — em `em`, como ela.
    var cortes = [["(min-width: 48em)", ".app-shell-docs > .sidebar[popover]:not(.app-shell-aside)"],
      ["(min-width: 80em)", ".app-shell-docs > .sidebar.app-shell-aside[popover]"]];
    cortes.forEach(function (par) {
      var mq = window.matchMedia(par[0]);
      if (!mq.addEventListener) return;
      mq.addEventListener("change", function (e) {
        if (!e.matches) return;
        var gavetas = document.querySelectorAll(par[1]);
        for (var g = 0; g < gavetas.length; g++) if (estaAberta(gavetas[g])) gavetas[g].hidePopover();
      });
    });
  }

  function toastStack() {
    var stack = document.querySelector(".toast-stack");
    if (!stack) {
      stack = document.createElement("div");
      stack.className = "toast-stack";
      document.body.appendChild(stack);
    }
    return stack;
  }

  function showToast(title, message) {
    var toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    var body = document.createElement("div");
    var strong = document.createElement("strong");
    strong.textContent = title;
    body.appendChild(strong);
    if (message) {
      var text = document.createElement("div");
      text.className = "muted";
      text.textContent = message;
      body.appendChild(text);
    }
    var close = document.createElement("button");
    close.type = "button";
    close.className = "btn btn-ghost btn-icon btn-sm";
    close.setAttribute("aria-label", TEXTO.dismissNotification);
    close.textContent = "×";
    toast.appendChild(body);
    toast.appendChild(close);

    var timer;
    function remove() { clearTimeout(timer); toast.remove(); }
    function schedule() { clearTimeout(timer); timer = setTimeout(remove, 4800); }
    close.addEventListener("click", remove);
    toast.addEventListener("mouseenter", function () { clearTimeout(timer); });
    toast.addEventListener("mouseleave", schedule);
    toast.addEventListener("focusin", function () { clearTimeout(timer); });
    toast.addEventListener("focusout", function (event) {
      if (!toast.contains(event.relatedTarget)) schedule();
    });
    toastStack().appendChild(toast);
    schedule();
    return toast;
  }

  // A BARRA QUE NÃO CABE, na marcação pura (a auditoria da Codex, lote C, 11/12/2026 — o Victor: "O menu Mais"). A mesma
  // conta do componente React (`Toolbar`, em actions.tsx): a barra deitada fica numa linha só; o que não cabe sai
  // (`data-overflowing`) e vai ao menu do botão de três pontinhos no fim. Vale para a barra SEM a marca `data-overflow` —
  // a do React se marca e cuida de si. O botão vem do HTML (`.toolbar-more`, como o React o escreve no servidor) ou nasce
  // aqui, com o nome de `data-more-label` (sem ele, "More" ou "Mais", pela língua da página).
  var ITENS_DA_BARRA = "button:not(.toolbar-more),a[href]";
  var TRES_PONTOS = '<svg aria-hidden="true" class="icon" viewBox="0 0 256 256" fill="currentColor"><path d="M140,128a12,12,0,1,1-12-12A12,12,0,0,1,140,128Zm56-12a12,12,0,1,0,12,12A12,12,0,0,0,196,116ZM60,116a12,12,0,1,0,12,12A12,12,0,0,0,60,116Z"/></svg>';
  function caixaQueLimita(tb) {
    for (var c = tb.parentElement; c && c !== document.body && c !== root; c = c.parentElement) {
      if (getComputedStyle(c).overflowX !== "visible") return c;
    }
    return root;
  }
  function arrumarSobras(tb, mais) {
    var grupos = tb.querySelectorAll(".toolbar-group");
    for (var g = 0; g < grupos.length; g++) {
      var algum = Array.prototype.some.call(grupos[g].querySelectorAll(ITENS_DA_BARRA), function (b) { return !b.hasAttribute("data-overflowing"); });
      if (algum) grupos[g].removeAttribute("data-overflowing"); else grupos[g].setAttribute("data-overflowing", "");
    }
    var depois = false;
    var filhos = Array.prototype.filter.call(tb.children, function (c) { return c !== mais; });
    for (var i = filhos.length - 1; i >= 0; i--) {
      var c = filhos[i];
      if (c.classList.contains("toolbar-sep")) { if (depois) c.removeAttribute("data-overflowing"); else c.setAttribute("data-overflowing", ""); continue; }
      if (!c.hasAttribute("data-overflowing")) depois = true;
    }
  }
  // `larguraDoApp`: o app escreveu a largura da barra (`max-inline-size`) — a medida a respeita e conta o que cabe nela.
  function medirTransbordo(tb, mais, larguraDoApp) {
    var marcados = tb.querySelectorAll("[data-overflowing]");
    for (var k = 0; k < marcados.length; k++) marcados[k].removeAttribute("data-overflowing");
    mais.hidden = true;
    if (!larguraDoApp) tb.style.maxInlineSize = "";
    var caixa = caixaQueLimita(tb), cs = getComputedStyle(caixa), r = caixa.getBoundingClientRect(), raiz = caixa === root;
    var esquerda = raiz ? 0 : r.left + caixa.clientLeft + parseFloat(cs.paddingLeft);
    var dentro = caixa.clientWidth - (raiz ? 0 : parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight));
    var t = tb.getBoundingClientRect();
    if (!larguraDoApp && (t.right > esquerda + dentro + 0.5 || t.left < esquerda - 0.5)) tb.style.maxInlineSize = Math.max(0, Math.floor(dentro - Math.max(0, t.left - esquerda))) + "px";
    if (tb.scrollWidth <= tb.clientWidth + 1) return 0;
    mais.hidden = false;
    var itens = tb.querySelectorAll(ITENS_DA_BARRA), n = 0;
    for (var i = itens.length - 1; i >= 0 && tb.scrollWidth > tb.clientWidth + 1; i--) { itens[i].setAttribute("data-overflowing", ""); n++; arrumarSobras(tb, mais); }
    return n;
  }
  function barraComMenu(tb) {
    var mais = tb.querySelector(".toolbar-more");
    // O "More" que nasce aqui sai com a barra (`desligarDa`); o que veio no HTML fica.
    var criado = !mais;
    if (!mais) {
      mais = document.createElement("button");
      mais.type = "button"; mais.className = "btn btn-ghost btn-icon toolbar-more";
      mais.setAttribute("aria-label", tb.getAttribute("data-more-label") || TEXTO.toolbarMore);
      mais.innerHTML = "<span>" + TRES_PONTOS + "</span>";
      tb.appendChild(mais);
    }
    // O "More" que veio do HTML do app volta como estava quando a barra se desliga: escondido ou não, e com os atributos de
    // antes (a revalidação da Codex da 0.115.1-b: posto em pé, ele ficava à vista com o `aria-haspopup` e sem ação).
    var doApp = criado ? null : {hidden: mais.hidden, haspopup: mais.getAttribute("aria-haspopup"), expanded: mais.getAttribute("aria-expanded")};
    // O `aria-expanded` é do Core ENQUANTO a barra está ligada (um botão de menu diz se o menu está aberto): abrir escreve
    // "true", fechar escreve "false", mesmo que o app o tenha tirado. `expandidoPosto` guarda o último que ele escreveu, para
    // a desmontagem devolver ao app só o que ainda é do Core (a reauditoria da Codex da 0.115.1, 14/12/2026).
    var expandidoPosto = "false";
    function marcarAberto(v) { mais.setAttribute("aria-expanded", v); expandidoPosto = v; }
    mais.setAttribute("aria-haspopup", "menu"); marcarAberto("false");
    tb.setAttribute("data-overflow", "menu");
    var menu = null;
    // `soltando`: a barra está sendo desligada — o menu sai, mas o Core não escreve mais nada no botão.
    function fechar(devolver, soltando) {
      if (!menu) return;
      menu.remove(); menu = null;
      if (!soltando) marcarAberto("false");
      document.removeEventListener("pointerdown", fora, true);
      if (devolver) mais.focus();
    }
    function fora(e) { if (menu && !menu.contains(e.target) && !mais.contains(e.target)) fechar(false); }
    function abrir() {
      menu = document.createElement("div");
      menu.className = "menu"; menu.setAttribute("role", "menu"); menu.setAttribute("aria-label", mais.getAttribute("aria-label"));
      menu.style.position = "fixed";
      var itens = tb.querySelectorAll(ITENS_DA_BARRA);
      Array.prototype.forEach.call(itens, function (b) {
        if (!b.hasAttribute("data-overflowing")) return;
        var it = document.createElement("button");
        it.type = "button"; it.className = "menu-item"; it.tabIndex = -1;
        var p = b.getAttribute("aria-pressed");
        it.setAttribute("role", p == null ? "menuitem" : "menuitemcheckbox");
        if (p != null) it.setAttribute("aria-checked", p === "true" ? "true" : "false");
        var svg = b.querySelector("svg"); if (svg) it.appendChild(svg.cloneNode(true));
        it.appendChild(document.createTextNode(b.getAttribute("aria-label") || (b.textContent || "").trim()));
        var off = b.disabled || b.getAttribute("aria-disabled") === "true";
        if (off) { it.setAttribute("aria-disabled", "true"); it.setAttribute("data-disabled", ""); }
        it.addEventListener("click", function () {
          if (off) return;
          b.click();
          if (p == null) fechar(true); else it.setAttribute("aria-checked", b.getAttribute("aria-pressed") === "true" ? "true" : "false");
        });
        menu.appendChild(it);
      });
      menu.addEventListener("keydown", function (e) {
        var its = Array.prototype.slice.call(menu.querySelectorAll(".menu-item"));
        var i = its.indexOf(document.activeElement);
        if (e.key === "ArrowDown") { e.preventDefault(); its[(i + 1) % its.length].focus(); }
        else if (e.key === "ArrowUp") { e.preventDefault(); its[(i - 1 + its.length) % its.length].focus(); }
        else if (e.key === "Home") { e.preventDefault(); its[0].focus(); }
        else if (e.key === "End") { e.preventDefault(); its[its.length - 1].focus(); }
        else if (e.key === "Escape") { e.preventDefault(); fechar(true); }
        else if (e.key === "Tab") { fechar(false); }
      });
      document.body.appendChild(menu);
      var rb = mais.getBoundingClientRect();
      menu.style.top = (rb.bottom + 6) + "px";
      menu.style.left = Math.max(8, Math.min(rb.right - menu.offsetWidth, window.innerWidth - menu.offsetWidth - 8)) + "px";
      marcarAberto("true");
      document.addEventListener("pointerdown", fora, true);
      var primeiro = menu.querySelector(".menu-item"); if (primeiro) primeiro.focus();
    }
    function aoClicar() { if (menu) fechar(true); else abrir(); }
    mais.addEventListener("click", aoClicar);
    var quadro = 0, adiada = false;
    function refazer() {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(function () {
        // A barra que saiu da página (a parte viva do site a trocou pela do React) não se mede mais.
        if (!tb.isConnected) { var d = desligarDa.get(tb); if (d) d(); return; }
        // Com o foco no "More" ou o menu aberto, a medida espera (ela esconde o botão por um instante, e ele perderia o foco).
        if (menu || document.activeElement === mais) { adiada = true; return; }
        medir();
      });
    }
    // A largura que a PRÓPRIA barra pôs (`max-inline-size`), guardada para a desmontagem soltar só ela: a que o app escreveu
    // depois fica.
    // E o `hidden` que ela deu ao "More" — o que o app mudar depois também fica (a revalidação da 0.115.1-c).
    // A largura do app vale também ENTRE as medidas (a reauditoria da 0.115.1, 14/12/2026): o valor que não é o último do
    // Core (outro número, ou o `!important`, que o Core nunca escreve), escrito no HTML antes de ligar ou durante, é do app,
    // e a medida seguinte o respeita. `larguraPosta` é `null` enquanto a largura é do app; se o app a apaga, volta ao Core.
    var larguraPosta = "", escondidoPosto = mais.hidden;
    function larguraEDoApp() {
      var v = tb.style.maxInlineSize;
      if (tb.style.getPropertyPriority("max-inline-size")) return true;
      return larguraPosta === null ? v !== "" : v !== larguraPosta;
    }
    function medir() {
      var doApp = larguraEDoApp();
      medirTransbordo(tb, mais, doApp);
      larguraPosta = doApp ? null : tb.style.maxInlineSize; escondidoPosto = mais.hidden;
    }
    function aoSair() { if (adiada && !menu) { adiada = false; refazer(); } }
    mais.addEventListener("focusout", aoSair);
    var ro = typeof ResizeObserver === "function" ? new ResizeObserver(refazer) : null;
    if (ro) ro.observe(caixaQueLimita(tb));
    window.addEventListener("resize", refazer);
    var fontes = document.fonts && document.fonts.addEventListener ? document.fonts : null;
    if (fontes) fontes.addEventListener("loadingdone", refazer);
    // O texto grande, o alto contraste e a densidade, marcados na raiz, mudam a largura dos botões.
    var naRaiz = typeof MutationObserver === "function" ? new MutationObserver(refazer) : null;
    if (naRaiz) naRaiz.observe(root, {attributes: true, attributeFilter: ["data-text", "data-contrast", "data-density", "data-brand", "class", "style"]});
    // A barra que sai da página se desliga INTEIRA: nenhum ouvinte e nenhum observador sobra (o Playground do site troca a
    // barra a cada escolha, e cada troca deixava os da anterior vivos).
    // A barra que sai da página se desliga inteira e VOLTA AO ESTADO DE ANTES DE LIGAR (a revalidação da Codex da 0.115.1):
    // sem a marca `data-overflow`, sem os botões escondidos, sem a largura que ELA pôs e sem os ouvintes do "More" (o que nasceu
    // aqui sai junto; o do app volta como estava). Assim o MESMO nó, recolocado noutro lugar, liga de novo e mede o lugar novo — antes, a marca que
    // ficava o fazia parecer já ligado, e ele ficava sem observador.
    desligarDa.set(tb, function () {
      cancelAnimationFrame(quadro);
      fechar(false, true);
      if (ro) ro.disconnect();
      if (naRaiz) naRaiz.disconnect();
      window.removeEventListener("resize", refazer);
      if (fontes) fontes.removeEventListener("loadingdone", refazer);
      mais.removeEventListener("click", aoClicar);
      mais.removeEventListener("focusout", aoSair);
      var marcados = tb.querySelectorAll("[data-overflowing]");
      for (var k = 0; k < marcados.length; k++) marcados[k].removeAttribute("data-overflowing");
      // O Core escreve sem `!important`: o mesmo valor com a prioridade é do app (a revalidação da 0.115.1-c).
      if (larguraPosta !== null && tb.style.maxInlineSize === larguraPosta && !tb.style.getPropertyPriority("max-inline-size")) tb.style.maxInlineSize = "";
      tb.removeAttribute("data-overflow");
      if (criado) mais.remove();
      else {
        // Volta ao de antes só o que ainda tem o valor do Core; o que o app escreveu depois de ligar fica.
        if (mais.hidden === escondidoPosto) mais.hidden = doApp.hidden;
        if (mais.getAttribute("aria-haspopup") === "menu") { if (doApp.haspopup == null) mais.removeAttribute("aria-haspopup"); else mais.setAttribute("aria-haspopup", doApp.haspopup); }
        if (mais.getAttribute("aria-expanded") === expandidoPosto) { if (doApp.expanded == null) mais.removeAttribute("aria-expanded"); else mais.setAttribute("aria-expanded", doApp.expanded); }
      }
      desligarDa.delete(tb);
    });
    medir();
  }
  // A REVALIDAÇÃO DA CODEX (0.115.0, 12/12/2026): a barra que ENTRA DEPOIS de a página abrir também ganha o "More". O
  // Playground do site troca a prévia por uma cópia nova a cada escolha, e a barra deitada que voltava depois da em pé
  // quebrava em duas linhas, sem o botão — só a recarga a consertava. O mesmo vale para o app que monta a marcação pura
  // depois do carregamento. A barra que sai se desliga (`desligarDa`).
  var SELETOR_DA_BARRA = '.toolbar:not([data-overflow]):not([data-orientation="vertical"])';
  var desligarDa = typeof WeakMap === "function" ? new WeakMap() : {set: function () {}, get: function () {}, has: function () { return false; }, "delete": function () {}};
  function initBarras(dentro) {
    var alvo = dentro && dentro.nodeType === 1 ? dentro : document;
    if (alvo !== document && alvo.matches(SELETOR_DA_BARRA)) barraComMenu(alvo);
    var barras = alvo.querySelectorAll(SELETOR_DA_BARRA);
    for (var b = 0; b < barras.length; b++) barraComMenu(barras[b]);
  }
  // A barra ligada que saiu se desliga. Se ela já voltou (o mesmo nó, movido na mesma tarefa), entra na lista para ligar de
  // novo, no lugar novo.
  function barrasQueSairam(no, voltaram) {
    var lista = no.classList && no.classList.contains("toolbar") ? [no] : [];
    var dentro = no.getElementsByClassName ? no.getElementsByClassName("toolbar") : [];
    for (var i = 0; i < dentro.length; i++) lista.push(dentro[i]);
    for (var j = 0; j < lista.length; j++) {
      var desligar = desligarDa.get(lista[j]);
      if (!desligar) continue;
      desligar();
      if (lista[j].isConnected) voltaram.push(lista[j]);
    }
  }
  function vigiarBarras() {
    initBarras();
    if (typeof MutationObserver !== "function") return;
    new MutationObserver(function (mudancas) {
      var voltaram = [];
      // Primeiro todas as saídas, depois as entradas: um nó movido sai e entra no mesmo lote.
      for (var m = 0; m < mudancas.length; m++) {
        var saiu = mudancas[m].removedNodes;
        for (var i = 0; i < saiu.length; i++) if (saiu[i].nodeType === 1) barrasQueSairam(saiu[i], voltaram);
      }
      for (var n = 0; n < mudancas.length; n++) {
        var entrou = mudancas[n].addedNodes;
        for (var k = 0; k < entrou.length; k++) {
          var no = entrou[k];
          if (no.nodeType === 1 && no.isConnected && (no.classList.contains("toolbar") || no.getElementsByClassName("toolbar").length)) initBarras(no);
        }
      }
      for (var v = 0; v < voltaram.length; v++) if (voltaram[v].isConnected) initBarras(voltaram[v]);
    }).observe(root, {childList: true, subtree: true});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", vigiarBarras);
  else vigiarBarras();

  window.Aurea = {
    setTheme: function (theme) { root.dataset.theme = theme; },
    setDensity: function (density) { root.dataset.density = density; },
    toggleTheme: function () {
      // O D16 (0.72.0): sem `data-theme`, a página está no tema do sistema — alternar parte dele.
      var atual = root.dataset.theme || (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      root.dataset.theme = atual === "dark" ? "light" : "dark";
    },
    showToast: showToast,
    copy: copy,
    share: share
  };
})();

// O preview que mora em documento próprio (iframe) não herda o tema: cada documento tem o seu
// data-theme. Ele pede o tema ao carregar, e recebe de novo a cada troca.
const espelhaTema = alvo => (alvo ? [alvo] : [...document.querySelectorAll("iframe.demo-frame")]
  .map(f => f.contentWindow)).forEach(w => w && w.postMessage({aureaTheme: document.documentElement.dataset.theme,
    aureaBrand: document.documentElement.dataset.brand || ""}, "*"));
addEventListener("message", e => { if (e.data && e.data.aureaThemeRequest) espelhaTema(e.source); });
// A ALTURA DA MOLDURA (06/11/2026, ADR-0093): quando o documento dela avisa, a página mede o que passa da moldura — o
// documento e o que rola por dentro dele — e cresce a moldura até caber; nunca encolhe abaixo da caixa de sempre. A lista
// que rola numa altura PRÓPRIA (a moldura cresceu e a sobra dela não diminuiu) sai da conta, ou a moldura cresceria sem fim.
// Só a moldura desta página que mandou o aviso; em file:// o documento é de outra origem e a moldura fica como está.
const listaPropria = new WeakSet(), sobraDeAntes = new WeakMap();
// A JANELINHA QUE ABRE POR CIMA (o AUR-018, 14/12/2026): o posicionador de uma janelinha aberta (o calendário, o menu, a
// lista) que passa do TOPO da moldura não entra no `scrollHeight` — o documento só rola para baixo. Sem lugar embaixo, a
// janelinha virava para cima e os dias de cima ficavam fora da moldura, sem clique. A moldura cresce até ela caber EMBAIXO
// do gatilho (e o que passar embaixo); com o lugar novo, o motor da janelinha a põe embaixo. O que cresce vira um
// recuo embaixo do documento da moldura: a peça, que fica no CENTRO da moldura, não desce junto (sem o recuo, cada passo a
// descia metade do que crescia, e a moldura de 270 chegava a 810). Ao fechar, a moldura e o documento voltam ao que eram
// antes de abrir. Só enquanto a janelinha está aberta; o resto da regra não muda.
const antesDaJanela = new WeakMap();
// A conta não depende de quantas vezes se mede: a janelinha que ainda está em cima (o motor só a muda de lado no quadro
// seguinte) dá a mesma altura na segunda medida. Para a de cima, a altura que a põe EMBAIXO: o fim do gatilho (o que está
// aberto, `[data-popup-open]` ou `aria-expanded="true"`), a mesma distância que ela guarda dele, a altura dela e a mesma
// distância de novo até a borda (a folga que o motor pede para escolher o lado de baixo).
const alturaDaJanela = doc => {
  const altura = doc.documentElement.clientHeight, largura = doc.documentElement.clientWidth;
  let precisa = 0, aberta = false, falta = 0, direita = -Infinity;
  for (const e of doc.querySelectorAll(".positioner")) {
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    aberta = true;
    // Até onde a janelinha desenha à direita (o AUR-028): a ponta de tudo o que ela mostra, mesmo o que o motor apertou e
    // passa dela.
    for (const q of [r, ...[...e.querySelectorAll("*")].map(n => n.getBoundingClientRect())]) if (q.width && q.height) direita = Math.max(direita, q.right);
    // E NA LARGURA: numa tela estreita a moldura (261 a 375 de tela) fica mais estreita que o calendário (276) — o motor
    // aperta a janelinha à largura que sobra, o conteúdo passa dela, e a última coluna de dias saía pela direita.
    falta = Math.max(falta, Math.max(0, -r.left) + Math.max(0, r.left + Math.max(r.width, e.scrollWidth) - largura),
      e.scrollWidth - r.width);
    if (r.top >= 0 && r.bottom <= altura) continue;
    const gatilho = r.top < 0 && [...doc.querySelectorAll("[data-popup-open],[aria-expanded='true']")]
      .map(g => g.getBoundingClientRect()).filter(g => g.top >= r.bottom - 1).sort((x, y) => x.top - y.top)[0];
    precisa = Math.max(precisa, gatilho ? gatilho.bottom + 2 * (gatilho.top - r.bottom) + r.height
      : altura + Math.max(0, -r.top) + Math.max(0, r.bottom - altura));
  }
  return {precisa, aberta, falta, direita};
};
const ajustaMoldura = f => {
  if (f.dataset.altura === "fixa") return;
  // A moldura-tela (`data-tela`) na largura de computador tem a altura de uma tela, como no app: quem rola é o que está dentro.
  if (f.hasAttribute("data-tela") && f.offsetWidth >= 1280) { f.style.blockSize = ""; return; }
  let doc;
  try { doc = f.contentDocument; } catch (err) { return; }
  const alto = f.clientHeight;
  if (!doc || !doc.body || !alto) return;
  const janela = alturaDaJanela(doc);
  const guardar = () => { if (!antesDaJanela.has(f)) antesDaJanela.set(f, {bloco: f.style.blockSize, altura: f.dataset.altura, alto,
    recuo: doc.body.style.paddingBlockEnd, largura: f.style.inlineSize, margem: f.style.marginInline, alarga: 0,
    larguraDoDoc: doc.documentElement.clientWidth, cartao: 0, margemDoCartao: f.closest(".demo")?.style.marginInline,
    // o cartão alarga no máximo até as bordas da caixa em volta dele (a do exemplo), e nunca passa da página
    ateABorda: (c => { if (!c) return 0; const r = c.getBoundingClientRect(), p = c.parentElement.getBoundingClientRect();
      return Math.max(0, Math.floor(Math.min(r.left - Math.max(p.left, 0), Math.min(p.right, document.documentElement.clientWidth) - r.right))); })(
      f.closest(".demo"))}); return antesDaJanela.get(f); };
  // Na largura, a moldura toma o recheio da caixa do exemplo (40 de cada lado, no arranjo empilhado), e só o que falta;
  // nunca devolve enquanto a janelinha está aberta (a medida seguinte, já com o lugar, diz que não falta nada).
  if (janela.falta > 1) {
    const antes = guardar();
    const recheio = parseFloat(getComputedStyle(f.parentElement).paddingInlineStart) || 0;
    let alarga = Math.min(recheio, antes.alarga + Math.ceil(janela.falta));
    if (alarga > antes.alarga) {
      antes.alarga = alarga;
      f.style.marginInline = -alarga + "px";
      f.style.inlineSize = "calc(100% + " + 2 * alarga + "px)";
    }
    // O CARTÃO ALARGA (o AUR-028, a reauditoria da Codex de 21/12/2026): em 320 o recheio inteiro dá à moldura 270, e o
    // calendário pede 276 e a folga do motor (o `collisionPadding` padrão da Base UI 1.9.0, 5 de cada lado) — a última
    // coluna de dias saía pela direita, com o centro fora da moldura. Quando o recheio já foi todo e o desenho da janelinha
    // ainda passa da borda do documento, o CARTÃO do exemplo inteiro alarga por igual dos dois lados o que falta (as bordas
    // ficam retas de cima a baixo), no máximo até as bordas da caixa em volta dele e sem passar da página (nada rola de
    // lado). Ao fechar, ele volta.
    // A conta é contra a largura PEDIDA, e não contra a medida: logo depois de alargar, a moldura e o documento de dentro
    // ainda dizem a largura de antes (245 numa moldura que vai a 325, medido no Chromium) — somar contra essa medida
    // alargava a cada aviso. O desenho fica no mesmo lugar do documento quando a moldura alarga (a peça está a um recheio
    // fixo da borda da esquerda): cada lado alarga a metade do que passa.
    const cartao = f.closest(".demo");
    const passa = Math.ceil(Math.max(0, janela.direita + 5 - (antes.larguraDoDoc + 2 * (antes.alarga + antes.cartao))) / 2);
    if (cartao && antes.alarga >= recheio && passa > 0) {
      const novo = Math.min(antes.ateABorda, antes.cartao + passa);
      if (novo > antes.cartao) { antes.cartao = novo; cartao.style.marginInline = -novo + "px"; }
    }
  }
  if (janela.precisa > alto + 1) {
    const antes = guardar();
    const cresce = Math.ceil(janela.precisa) - antes.alto;
    doc.body.style.paddingBlockEnd = cresce + "px";
    f.style.blockSize = antes.alto + cresce + "px";
    f.dataset.altura = "conteudo";
    return;
  }
  if (!janela.aberta && antesDaJanela.has(f)) {
    const antes = antesDaJanela.get(f);
    antesDaJanela.delete(f);
    doc.body.style.paddingBlockEnd = antes.recuo;
    f.style.blockSize = antes.bloco;
    f.style.inlineSize = antes.largura;
    f.style.marginInline = antes.margem;
    if (antes.cartao) f.closest(".demo").style.marginInline = antes.margemDoCartao ?? "";
    if (antes.altura === undefined) delete f.dataset.altura; else f.dataset.altura = antes.altura;
    // e mede de novo com a altura de antes: o conteúdo pode ter crescido enquanto a janelinha estava aberta
    requestAnimationFrame(() => ajustaMoldura(f));
    return;
  }
  let sobra = 0;
  for (const e of doc.body.querySelectorAll("*")) {
    if (listaPropria.has(e)) continue;
    const o = doc.defaultView.getComputedStyle(e).overflowY;
    if ((o !== "auto" && o !== "scroll") || !e.clientHeight) continue;
    const s = e.scrollHeight - e.clientHeight;
    // A lista que parou de passar perde o histórico (09/12/2026): a lateral com topo e pé que cabia aberta e, recolhida,
    // passou de novo (a pessoa empilhada é mais alta) era tomada por "lista de altura própria" — a moldura tinha crescido
    // por uma sobra antiga, e a nova não era menor — e o último item ficava escondido embaixo da pessoa.
    if (s <= 1) { sobraDeAntes.delete(e); continue; }
    const a = sobraDeAntes.get(e);
    if (a && alto > a.alto && s >= a.s) { listaPropria.add(e); continue; }
    sobraDeAntes.set(e, {alto, s});
    sobra = Math.max(sobra, s);
  }
  // A ALTURA MÍNIMA QUE AINDA NÃO SE ATUALIZOU (o AUR-029, a reauditoria da Codex de 21/12/2026): o documento da moldura tem
  // a altura mínima da própria moldura (`.embed-doc`, `min-height:100dvh`). Logo depois de a moldura voltar à altura de
  // antes, essa unidade ainda vale a altura da janelinha aberta (485, numa moldura de 270, medido no Chromium; no Firefox, o mesmo sintoma),
  // e a medida seguinte — com menos movimento, ela chega no mesmo quadro — lia 485 de conteúdo e crescia a moldura de novo,
  // vazia. Enquanto o corpo só tem a altura mínima, e ela passa da moldura, ele não pede espaço: quando a unidade se
  // atualiza, o documento avisa (`resize`) e a moldura se mede de novo.
  const corpo = doc.body, minimo = parseFloat(doc.defaultView.getComputedStyle(corpo).minHeight) || 0;
  const soOMinimo = minimo > alto + 1 && Math.abs(corpo.getBoundingClientRect().height - minimo) < 1
    && doc.documentElement.scrollHeight <= minimo + 1;
  const quer = (soOMinimo ? alto : doc.documentElement.scrollHeight) + sobra;
  if (quer <= alto + 1) return;
  f.style.blockSize = Math.ceil(quer) + "px";
  f.dataset.altura = "conteudo";
};
addEventListener("message", e => {
  if (!e.data || !e.data.aureaFrameMeasure) return;
  const f = [...document.querySelectorAll("iframe.demo-frame")].find(x => x.contentWindow === e.source);
  if (f) ajustaMoldura(f);
});
// O TEMA (15/10/2026): quem escolhe é a chave de três posições, viva no search.js, que grava a escolha (pode ser
// "system"); quem aplica no primeiro quadro é o script inline do <head>. Aqui só se ESPELHA nas molduras de prévia o tema
// e a marca que estiverem no <html> — observados, e não avisados: o "system" muda o tema sem clique nenhum.
new MutationObserver(() => espelhaTema()).observe(document.documentElement, {attributes: true, attributeFilter: ["data-theme", "data-brand"]});
// -- "Copy Markdown" (ADR-0067) -------------------------------------------------------------
// Copia o texto da pagina, que mora nela mesma num script type="application/json" (sem rede). A
// confirmacao fica no proprio botao por dois segundos, como o "copiar" do bloco de codigo.
const copiarNoBotao = (botao, texto) => navigator.clipboard.writeText(texto).then(() => {
  const alvo = [...botao.querySelectorAll("span")].filter(s => !s.querySelector("svg") && s.textContent.trim()).pop() || botao;
  const antes = alvo.textContent;
  alvo.textContent = "Copied";
  setTimeout(() => { alvo.textContent = antes; }, 2000);
}, () => {});
document.addEventListener("click", e => {
  const botao = e.target.closest("[data-copy-page]");
  if (!botao) return;
  const fonte = document.getElementById("page-markdown");
  if (!fonte || !navigator.clipboard) return;
  let texto;
  try { texto = JSON.parse(fonte.textContent); } catch (err) { return; }
  copiarNoBotao(botao, texto);
});
// -- O "Copy" das linhas de instalar (o site B, 30/10/2026): o comando vem no próprio botão. --------------
document.addEventListener("click", e => {
  const botao = e.target.closest("[data-copiar]");
  if (!botao || !navigator.clipboard) return;
  copiarNoBotao(botao, botao.dataset.copiar);
});
// -- "Copy Prompt" (lote U, SITE-06) ---------------------------------------------------------
// O texto que prepara um assistente de IA para a Aurea: instalar a skill e ler o llms.txt. O endereco
// sai da propria pagina (o site, a bancada ou o disco), e nao escrito aqui.
document.addEventListener("click", e => {
  const botao = e.target.closest("[data-copy-prompt]");
  if (!botao || !navigator.clipboard) return;
  copiarNoBotao(botao, "These are the official instructions from Aurea UDS to set up an AI development environment for building interfaces with Aurea: `@aurea-uds/react` on the web and `@aurea-uds/native` on React Native.\n\nComplete the following steps yourself by running the commands directly. Do not ask the user to run them.\n\n## 1. Install the Aurea skill\n\n```bash\nnpx skills add victor1mor/aurea-uds\n```\n\nThe installer finds your agent and puts the skill where it reads skills from.\n\n## 2. Read the documentation index\n\nFetch {base}llms.txt. It lists every page of the documentation, each one as Markdown. Read the pages you need before writing code. The whole documentation in one file is {base}llms-full.txt.\n\n## 3. Ask before installing packages\n\nAsk whether the app is for the web or for React Native. The two have different packages and different component lists.\n".replaceAll("{base}", new URL("./", location.href).href));
});
// A MARCA troca pelo mesmo caminho do tema: atributo no <html>, gravado, espelhado nos iframes.
// Quem escolhe é o botão "Theme" (14/10/2026), vivo no search.js: ele avisa com o evento 'aurea-brand', e a
// cola é daqui, num lugar só. Valor vazio = SEM marca, e é assim que a Aurea volta a ser a Aurea: 'delete' do
// atributo, não 'data-brand="aurea"'. Marca padrão não tem nome porque não é marca — é o padrão (ADR-0036).
document.addEventListener("aurea-brand", e => {
  const marca = (e.detail && e.detail.brand) || "";
  if (marca) document.documentElement.dataset.brand = marca;
  else delete document.documentElement.dataset.brand;
  espelhaTema();
  try { localStorage.setItem("aurea-brand", marca); } catch (err) {}
});

// -- a lateral abre onde voce parou ------------------------------------------------------
// Cada pagina e um documento novo, entao a lateral remontava rolada no topo: escolher um
// componente do fim da lista e ter de descer de novo para pegar o proximo (relatado em
// 13/08/2026, junto com o tema).
//
// Enquadrar o item ATUAL, e nao restaurar o scrollTop guardado. Os dois resolvem o incomodo, e
// este tem menos peca: nao precisa de storage (logo nao depende de file://), e nao tem o modo de
// falha do outro -- chegar por busca, pelo indice ou por link direto deixaria uma posicao
// guardada que nao corresponde ao item aberto.
//
// Aritmetica em vez de scrollIntoView: scrollIntoView rola TODOS os ancestrais roláveis, e o
// documento junto -- a pagina saltaria. Aqui so o scrollTop da lateral se mexe.
//
// O aria-current e escopado a lateral porque a nav de secoes do topo tambem marca o dela.
const enquadrarLateral = () => {
  const lateral = document.querySelector(".sidebar");
  // Abaixo de 768px a lateral vira estatica (nao rola sozinha) e este guarda a desliga: sem ele,
  // mexer no scrollTop de quem nao rola e no-op, mas o calculo ja teria lido rects a toa.
  if (!lateral || lateral.scrollHeight <= lateral.clientHeight) return;
  const atual = lateral.querySelector('[aria-current="page"]');
  if (!atual) return;
  const a = atual.getBoundingClientRect(), l = lateral.getBoundingClientRect();
  // Ja visivel inteiro: nao mexer. Rolar um item que a pessoa ja esta vendo e movimento gratuito.
  if (a.top >= l.top && a.bottom <= l.bottom) return;
  // Centralizado, e nao "o mais perto possivel": o que ele faz em seguida e escolher o VIZINHO,
  // entao precisa ver o que vem antes e depois, nao o item colado na borda.
  lateral.scrollTop += a.top - l.top - (l.height - a.height) / 2;
};
enquadrarLateral();

// -- enquadrar o grafo -------------------------------------------------------------------
// O DependencyGraph renderiza inteiro no servidor (no, aresta e um fitView calculado sobre a
// EXTENSAO do layout), mas o servidor nao sabe a largura do painel de demo -- que muda com a
// janela. Sem isto o grafo sai com os primeiros nos dentro e o resto cortado pelo
// overflow:hidden: medido no catalogo, 2 de 5 visiveis numa caixa de 635px.
//
// O enquadramento e uma transformacao de viewport, e e aritmetica -- nao precisa do motor. Isto
// e chrome do CATALOGO, no mesmo lugar onde ja moram as abas e o tema; em aplicacao de verdade
// quem resolve e o fitView do proprio motor, que roda no navegador.
const enquadrarGrafos = () => {
  for (const tela of document.querySelectorAll(".dependency-graph")) {
    const viewport = tela.querySelector(".react-flow__viewport");
    const nos = [...tela.querySelectorAll(".react-flow__node")];
    if (!viewport || !nos.length) continue;
    // A posicao do no esta no transform dele, em coordenada de GRAFO -- ler dali evita medir a
    // tela ja transformada, que devolveria a conta que estamos tentando fazer.
    // DOMMatrix e nao expressao regular, e isto e cicatriz: este bloco e emitido de dentro de
    // um TEMPLATE LITERAL, e la a barra invertida de um d desaparece antes de virar codigo.
    // A primeira versao usava regex, saiu no catalog.js como [d.] e nao casava com nada -- o
    // enquadramento simplesmente nao rodava, sem erro nenhum no console.
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const no of nos) {
      if (!no.style.transform) continue;
      const m = new DOMMatrix(no.style.transform);
      const x = m.m41, y = m.m42;
      x0 = Math.min(x0, x); y0 = Math.min(y0, y);
      x1 = Math.max(x1, x + no.offsetWidth); y1 = Math.max(y1, y + no.offsetHeight);
    }
    if (!isFinite(x0)) continue;
    const folga = 24, larg = tela.clientWidth - folga * 2, alt = tela.clientHeight - folga * 2;
    // Nunca AMPLIA: um grafo de dois nos esticado ate encher a caixa vira caricatura.
    const escala = Math.min(larg / (x1 - x0), alt / (y1 - y0), 1);
    const dx = folga + (larg - (x1 - x0) * escala) / 2 - x0 * escala;
    const dy = folga + (alt - (y1 - y0) * escala) / 2 - y0 * escala;
    viewport.style.transform = "translate(" + dx + "px, " + dy + "px) scale(" + escala + ")";
  }
};
enquadrarGrafos();
addEventListener("resize", enquadrarGrafos);
// -- O SITE B (30/10/2026) -------------------------------------------------------------------
// AS PEÇAS QUE FLUTUAM no palco da abertura seguem o ponteiro, cada uma com a sua profundidade (data-fundo). Paradas
// para quem pede menos movimento.
const palcoDaAbertura = document.querySelector("[data-palco]");
if (palcoDaAbertura && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const pecasDoPalco = [...palcoDaAbertura.querySelectorAll("[data-fundo]")];
  palcoDaAbertura.addEventListener("mousemove", e => {
    const r = palcoDaAbertura.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 2, y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    pecasDoPalco.forEach(p => { const f = Number(p.dataset.fundo) || 1; p.style.transform = "translate3d(" + (x * 10 * f) + "px," + (y * 8 * f) + "px,0)"; });
  });
  palcoDaAbertura.addEventListener("mouseleave", () => pecasDoPalco.forEach(p => { p.style.transform = ""; }));
}
// A "ALL COMPONENTS" DO SITE B (01/11/2026): a busca, a chave Grade | Lista e o
// "Show all". Sem este script a página mostra tudo, em grade.
const catalogo = document.querySelector("[data-catalogo]");
if (catalogo) {
  const estado = {q: "", abertas: new Set()};
  const busca = catalogo.querySelector("[data-cat-busca]");
  const secoes = [...catalogo.querySelectorAll("[data-familia]")];
  const total = catalogo.querySelectorAll("[data-cat-item]").length;
  const mostrando = catalogo.querySelector("[data-cat-mostrando]");
  const vazio = catalogo.querySelector("[data-cat-vazio]");
  const tituloDoVazio = catalogo.querySelector("[data-cat-vazio-titulo]");
  const aplicar = () => {
    const q = estado.q.trim().toLowerCase();
    let vistos = 0;
    secoes.forEach(secao => {
      const cartoes = [...secao.querySelectorAll("[data-cat-item]")];
      const acham = cartoes.filter(c => !q || c.dataset.nome.includes(q));
      // Só os quatro primeiros, até o "Show all" — menos quando se busca: aí aparece tudo o que acha.
      const resumida = !q && !estado.abertas.has(secao.dataset.familia);
      cartoes.forEach(c => { c.hidden = !acham.includes(c) || (resumida && c.hasAttribute("data-mais")); });
      secao.hidden = acham.length === 0;
      const mais = secao.querySelector(".cat-mais");
      if (mais) {
        mais.hidden = Boolean(q);
        const botao = mais.querySelector("[data-cat-mais]");
        const aberta = estado.abertas.has(secao.dataset.familia);
        botao.setAttribute("aria-expanded", String(aberta));
        const rotulo = botao.querySelector(".btn-label") || botao;
        if (!botao.dataset.rotulo) botao.dataset.rotulo = rotulo.textContent;
        rotulo.textContent = aberta ? "Show less" : botao.dataset.rotulo;
      }
      vistos += cartoes.filter(c => !c.hidden).length;
    });
    if (mostrando) mostrando.textContent = String(vistos);
    if (vazio) {
      vazio.hidden = vistos > 0;
      if (tituloDoVazio) tituloDoVazio.textContent = "No component called “" + estado.q.trim() + "”";
    }
  };
  if (busca) busca.addEventListener("input", () => { estado.q = busca.value; aplicar(); });
  catalogo.querySelectorAll("[data-cat-limpar]").forEach(b => b.addEventListener("click", () => {
    estado.q = ""; if (busca) { busca.value = ""; busca.focus(); } aplicar();
  }));
  catalogo.querySelectorAll("[data-cat-mais]").forEach(b => b.addEventListener("click", () => {
    const f = b.closest("[data-familia]").dataset.familia;
    if (estado.abertas.has(f)) estado.abertas.delete(f); else estado.abertas.add(f);
    aplicar();
  }));
  // A chave Grade | Lista: troca o arranjo; a escolhida fica marcada como as outras chaves de segmentos.
  catalogo.querySelectorAll("[data-cat-vista] .segmented :is(button,a)").forEach((b, n) => b.addEventListener("click", e => {
    e.preventDefault();
    catalogo.dataset.vista = n === 0 ? "grid" : "list";
    b.parentElement.querySelectorAll(":scope > :is(button,a)").forEach(x => {
      const on = x === b; x.classList.toggle("active", on);
      if (x.hasAttribute("aria-pressed")) x.setAttribute("aria-pressed", String(on));
      if (x.hasAttribute("aria-checked")) x.setAttribute("aria-checked", String(on));
    });
  }));
  aplicar();
}
/* site-b/js/_docs-b.js */
// O COMPORTAMENTO COMUM DAS PÁGINAS DO HANDBOOK NO DESENHO B (02/11/2026): Dark Mode, Styling, Animation, Composition,
// Density e Icons. As páginas são estáticas: as peças da Aurea saem do gerador já desenhadas, mas paradas (sem o React). Aqui
// estão os três jeitos de elas responderem ao clique — a chave de segmentos (escolha única), o botão de ligar (`Toggle`) e
// o `Slider` —, escrevendo nelas os MESMOS atributos que o motor escreveria, para a pele da Aurea fazer o resto. Cada
// página chama o que precisa (`window.AureaDocsB`); sem a página, nada acontece.
(function () {
  // A chave de segmentos (`role="radiogroup"`, os itens `role="radio"`): escolhe pelo clique e pelas setas, com UMA parada
  // de Tab (a escolhida), como o motor faz. O ícone da escolhida troca para a forma cheia sozinho (o `-fill`).
  function escolha(grupo, aoEscolher) {
    var itens = Array.prototype.slice.call(grupo.querySelectorAll("[role='radio']"));
    function marcar(item, avisar) {
      itens.forEach(function (x) {
        var sim = x === item;
        x.setAttribute("aria-checked", sim ? "true" : "false");
        x.tabIndex = sim ? 0 : -1;
        x.classList.toggle("active", sim);
        if (sim) { x.setAttribute("data-checked", ""); x.removeAttribute("data-unchecked"); }
        else { x.setAttribute("data-unchecked", ""); x.removeAttribute("data-checked"); }
        var uso = x.querySelector("use");
        if (uso) {
          var nome = uso.getAttribute("href").replace(/-fill$/, "");
          uso.setAttribute("href", sim ? nome + "-fill" : nome);
        }
        var entrada = x.nextElementSibling;
        if (entrada && entrada.tagName === "INPUT") entrada.checked = sim;
      });
      if (avisar && aoEscolher) aoEscolher(valor(item), item);
    }
    function valor(item) {
      var entrada = item.nextElementSibling;
      return entrada && entrada.tagName === "INPUT" ? entrada.value : item.textContent;
    }
    itens.forEach(function (item, n) {
      item.addEventListener("click", function () { marcar(item, true); });
      item.addEventListener("keydown", function (e) {
        var passo = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
        if (e.key === "Home" || e.key === "End") passo = e.key === "Home" ? -n : itens.length - 1 - n;
        if (!passo) return;
        e.preventDefault();
        if (getComputedStyle(grupo).direction === "rtl" && (e.key === "ArrowRight" || e.key === "ArrowLeft")) passo = -passo;
        var outro = itens[(n + passo + itens.length) % itens.length];
        marcar(outro, true);
        outro.focus();
      });
    });
    var atual = itens.filter(function (x) { return x.getAttribute("aria-checked") === "true"; })[0] || itens[0];
    if (atual) marcar(atual, false);
    return {escolher: function (v) { var it = itens.filter(function (x) { return valor(x) === v; })[0]; if (it) marcar(it, true); }};
  }

  // O botão de ligar (`Toggle`): `aria-pressed` e `data-pressed`, os dois que o motor escreve. Cada um é uma parada de Tab.
  function aperta(botao, aoMudar) {
    botao.tabIndex = 0;
    botao.addEventListener("click", function () { ligar(botao.getAttribute("aria-pressed") !== "true", true); });
    function ligar(sim, avisar) {
      botao.setAttribute("aria-pressed", sim ? "true" : "false");
      if (sim) botao.setAttribute("data-pressed", ""); else botao.removeAttribute("data-pressed");
      if (avisar && aoMudar) aoMudar(sim, botao);
    }
    return {ligar: ligar};
  }

  // O grupo de botões de ligar (`ToggleGroup`): com `unico`, ligar um desliga os outros (e o ligado não se desliga).
  function grupoDeBotoes(grupo, aoMudar, unico) {
    var botoes = Array.prototype.slice.call(grupo.querySelectorAll("button"));
    var controles = botoes.map(function (b) {
      return aperta(b, function (sim) {
        if (unico) {
          if (!sim) { controles[botoes.indexOf(b)].ligar(true, false); return; }
          botoes.forEach(function (o, i) { if (o !== b) controles[i].ligar(false, false); });
        }
        if (aoMudar) aoMudar(botoes.filter(function (o) { return o.getAttribute("aria-pressed") === "true"; }), b);
      });
    });
    return controles;
  }

  // O `Slider`: o clique e o arrasto na trilha, e as setas no campo de dentro (o `input type="range"` que a peça já traz).
  function deslizante(raiz, aoMudar) {
    var entrada = raiz.querySelector("input[type='range']");
    var controle = raiz.querySelector(".slider-control");
    var trilha = raiz.querySelector(".slider-track") || controle;
    var cheio = raiz.querySelector(".slider-fill");
    var botao = raiz.querySelector(".slider-thumb");
    var saida = raiz.querySelector(".slider-output");
    if (!entrada || !controle) return null;
    var min = +entrada.min, max = +entrada.max, passo = +entrada.step || 1;
    function por(v) {
      v = Math.min(max, Math.max(min, Math.round((v - min) / passo) * passo + min));
      var pct = (v - min) / (max - min) * 100;
      entrada.value = String(v);
      entrada.setAttribute("aria-valuenow", String(v));
      if (cheio) cheio.style.width = pct + "%";
      if (botao) botao.style.insetInlineStart = pct + "%";
      if (saida) saida.textContent = String(v);
      if (aoMudar) aoMudar(v);
    }
    function doPonteiro(e) {
      var r = trilha.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width;
      if (getComputedStyle(raiz).direction === "rtl") x = 1 - x;
      por(min + x * (max - min));
    }
    controle.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      controle.setPointerCapture(e.pointerId);
      entrada.focus({preventScroll: true});
      doPonteiro(e);
      function mover(ev) { doPonteiro(ev); }
      function soltar() { controle.removeEventListener("pointermove", mover); controle.removeEventListener("pointerup", soltar); }
      controle.addEventListener("pointermove", mover);
      controle.addEventListener("pointerup", soltar);
    });
    entrada.addEventListener("input", function () { por(+entrada.value); });
    por(+entrada.value);
    return {por: por};
  }

  window.AureaDocsB = {escolha: escolha, aperta: aperta, grupoDeBotoes: grupoDeBotoes, deslizante: deslizante};
})();

/* site-b/js/_filtro.js */
/* O FILTRO DA LATERAL (o desenho B, 02/11/2026): nas áreas Blocks, Patterns, Releases e Tokens, os itens da lateral levam a
   `#filtro/<valor>`. Este script marca o escolhido (`aria-current="true"`) e avisa a página com o evento `site-filtro`
   (`detail` = o valor; "all" sem filtro). Quem mostra e esconde é o script de cada página. Sem script, a página mostra tudo. */
(function () {
  var links = function () { return document.querySelectorAll('.sidebar a[href^="#filtro/"]'); };
  if (!links().length) return;
  function aplicar() {
    var m = /^#filtro\/(.+)$/.exec(location.hash);
    var valor = m ? decodeURIComponent(m[1]) : "all";
    links().forEach(function (a) {
      var sim = a.getAttribute("href") === "#filtro/" + valor;
      if (sim) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      a.classList.toggle("is-selected", sim);
    });
    document.dispatchEvent(new CustomEvent("site-filtro", {detail: valor}));
  }
  window.addEventListener("hashchange", aplicar);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", aplicar); else aplicar();
})();

/* O campo de filtrar da lateral de Patterns SAIU (o lote 118, 27/11/2026, a "Lateral que acompanha"): a busca é uma só, a
   do meio da lista, que procura também no nome do componente. */

/* O "ON THIS PAGE" DA LATERAL (o desenho B): a âncora da seção que está na tela fica marcada enquanto a página rola. */
(function () {
  var links = [].slice.call(document.querySelectorAll('.sidebar a[href^="#"]:not([href*="#filtro/"])'));
  var alvos = links.map(function (a) { return document.getElementById(decodeURIComponent(a.getAttribute("href").slice(1))); });
  if (!links.length || !alvos.some(Boolean) || !("IntersectionObserver" in window)) return;
  var visiveis = new Set();
  function marcar() {
    var k = alvos.findIndex(function (el) { return el && visiveis.has(el); });
    links.forEach(function (a, i) { if (i === k) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) visiveis.add(e.target); else visiveis.delete(e.target); });
    marcar();
  }, {rootMargin: "-20% 0px -60% 0px"});
  alvos.forEach(function (el) { if (el) io.observe(el); });
})();

/* site-b/js/_getting-started.js */
// AS PÁGINAS DA GETTING STARTED NO DESENHO B (02/11/2026): o que as sete repetem. Só age numa página que tem o
// `[data-gs-pagina]` (o corpo delas, em `site-b/paginas/_getting-started/comum.mjs`).
(() => {
  const corpo = document.querySelector("[data-gs-pagina]");
  if (!corpo) return;
  // A CHAVE DE SEGMENTOS (a pele da SegmentedControl, com botões de ligar): o clique muda o escolhido e avisa a página
  // pelo evento "gs-chave" ({nome, valor}), no próprio grupo (ele sobe até o documento).
  const escolher = (grupo, valor) => {
    grupo.querySelectorAll("[data-valor]").forEach(b => {
      const sim = b.dataset.valor === valor;
      b.classList.toggle("active", sim);
      b.setAttribute("aria-pressed", sim ? "true" : "false");
    });
    grupo.dispatchEvent(new CustomEvent("gs-chave", {bubbles: true, detail: {nome: grupo.dataset.gsChave, valor}}));
  };
  document.addEventListener("click", e => {
    const botao = e.target.closest("[data-gs-chave] [data-valor]");
    if (!botao || !corpo.contains(botao)) return;
    escolher(botao.closest("[data-gs-chave]"), botao.dataset.valor);
  });
  // Mudar a chave por código (uma página que liga duas chaves à mesma escolha).
  window.gsEscolher = (nome, valor) => document.querySelectorAll(`[data-gs-chave="${nome}"]`).forEach(g => {
    const atual = g.querySelector(".active");
    if (!atual || atual.dataset.valor !== valor) escolher(g, valor);
  });
  // O ÍNDICE: a seção escondida (a da outra plataforma, o outro framework) sai também do índice da direita.
  window.gsIndice = () => {
    document.querySelectorAll(".toc a[href^='#']").forEach(a => {
      const alvo = document.getElementById(decodeURIComponent(a.getAttribute("href").slice(1)));
      if (!alvo) return;
      const escondida = !!alvo.closest("[hidden]");
      const item = a.closest("li") || a;
      item.hidden = escondida;
    });
  };
  window.gsIndice();
})();

/* site-b/js/_grupo-1.js */
// O GRUPO 1 DO SITE B (02/11/2026): o que a página de componente, Releases, Patterns e Blocks repetem. Num bloco, para os
// nomes não vazarem para o `catalog.js`, que é um script só. Cada parte procura o elemento dela antes de agir.
{
  // A ESCOLHA DE UM VALOR: a `SegmentedControl` desenhada no servidor ([data-g1-escolha] em volta dela). O clique e as
  // setas escolhem; só a escolhida entra no Tab, como num grupo de rádios. Quem escuta recebe o evento "g1-escolheu",
  // com o texto da escolhida.
  const marcar = (botao) => {
    const grupo = botao.closest("[role=radiogroup]");
    grupo.querySelectorAll("[role=radio]").forEach((b) => {
      const on = b === botao;
      b.setAttribute("aria-checked", String(on));
      b.classList.toggle("active", on);
      b.toggleAttribute("data-checked", on);
      b.toggleAttribute("data-unchecked", !on);
      b.tabIndex = on ? 0 : -1;
      const radio = b.nextElementSibling;
      if (radio && radio.type === "radio") radio.checked = on;
    });
    grupo.dispatchEvent(new CustomEvent("g1-escolheu", {bubbles: true, detail: {valor: botao.textContent.trim()}}));
  };
  document.querySelectorAll("[data-g1-escolha]").forEach((caixa) => {
    const botoes = [...caixa.querySelectorAll("[role=radio]")];
    if (!botoes.length) return;
    const atual = botoes.find((b) => b.getAttribute("aria-checked") === "true") || botoes[0];
    botoes.forEach((b) => { b.tabIndex = b === atual ? 0 : -1; });
    caixa.addEventListener("click", (e) => {
      const b = e.target.closest("[role=radio]");
      if (b) marcar(b);
    });
    caixa.addEventListener("keydown", (e) => {
      const passo = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key];
      if (!passo) return;
      e.preventDefault();
      const k = botoes.indexOf(document.activeElement);
      const b = botoes[(k + passo + botoes.length) % botoes.length];
      marcar(b);
      b.focus();
    });
  });

  // A TROCA DE PAINEL por uma escolha ([data-g1-paineis]): mostra o filho [data-g1-painel] com o mesmo nome da escolhida
  // (o "Web | Native" da caixa de atualizar).
  document.querySelectorAll("[data-g1-paineis]").forEach((caixa) => {
    caixa.addEventListener("g1-escolheu", (e) => {
      caixa.querySelectorAll("[data-g1-painel]").forEach((p) => { p.hidden = p.dataset.g1Painel !== e.detail.valor; });
    });
  });

  // A LISTA COM BUSCA E "SHOW ALL" ([data-g1-lista]): cada item ([data-g1-item]) leva o texto em que se busca
  // (data-busca); os grupos ([data-g1-grupo]) mostram os primeiros até o "Show all" ([data-g1-mais]); os itens a mais
  // levam [data-mais]. Os grupos a mais ([data-g1-grupo-mais]) esperam o botão [data-g1-mais-grupos]. Sem script, tudo
  // aparece.
  // O FILTRO DA LATERAL (S-01, 05/11/2026 — o Victor: "o item fica marcado e a lista não filtra"): o grupo com
  // [data-g1-filtro] aparece só quando o valor é o escolhido na lateral (o evento "site-filtro" do `_filtro.js`, ou o
  // `#filtro/<valor>` do endereço), já aberto, com todos os itens; "all" mostra todos, como antes.
  const filtroDoEndereco = () => { const m = /^#filtro\/(.+)$/.exec(location.hash); return m ? decodeURIComponent(m[1]) : "all"; };
  document.querySelectorAll("[data-g1-lista]").forEach((lista) => {
    const estado = {q: "", abertos: new Set(), todosOsGrupos: false, filtro: filtroDoEndereco()};
    const busca = lista.querySelector("[data-g1-busca] input, input[data-g1-busca]");
    const grupos = [...lista.querySelectorAll("[data-g1-grupo]")];
    const mostrando = lista.querySelector("[data-g1-mostrando]");
    const vazio = lista.querySelector("[data-g1-vazio]");
    const tituloDoVazio = lista.querySelector("[data-g1-vazio-titulo]");
    const maisGrupos = lista.querySelector("[data-g1-mais-grupos]");
    const fraseDoVazio = lista.dataset.g1Frase || "Nothing called";
    const filtravel = grupos.some((g) => g.hasAttribute("data-g1-filtro"));
    const aplicar = () => {
      const q = estado.q.trim().toLowerCase();
      const f = filtravel && estado.filtro !== "all" ? estado.filtro : null;
      let vistos = 0;
      grupos.forEach((g) => {
        const itens = [...g.querySelectorAll("[data-g1-item]")];
        const acham = itens.filter((c) => !q || (c.dataset.busca || "").includes(q));
        const resumido = !q && !f && !estado.abertos.has(g);
        itens.forEach((c) => { c.hidden = !acham.includes(c) || (resumido && c.hasAttribute("data-mais")); });
        const escondidoPorQuantidade = !q && !f && !estado.todosOsGrupos && g.hasAttribute("data-g1-grupo-mais");
        g.hidden = (f != null && g.dataset.g1Filtro !== f) || acham.length === 0 || escondidoPorQuantidade;
        const mais = g.querySelector("[data-g1-mais]");
        if (mais) {
          const caixa = mais.closest(".g1-mais") || mais;
          caixa.hidden = Boolean(q) || f != null;
          const aberto = estado.abertos.has(g);
          mais.setAttribute("aria-expanded", String(aberto));
          const rotulo = mais.querySelector("span:not([class])") || mais;
          if (!mais.dataset.rotulo) mais.dataset.rotulo = rotulo.textContent;
          rotulo.textContent = aberto ? "Show less" : mais.dataset.rotulo;
        }
        if (!g.hidden) vistos += itens.filter((c) => !c.hidden).length;
      });
      if (mostrando) mostrando.textContent = String(vistos);
      if (vazio) {
        vazio.hidden = vistos > 0;
        if (tituloDoVazio) tituloDoVazio.textContent = fraseDoVazio + " “" + estado.q.trim() + "”";
      }
      if (maisGrupos) { const c = maisGrupos.closest("[data-g1-mais-grupos-caixa]") || maisGrupos; c.hidden = Boolean(q) || f != null || estado.todosOsGrupos; }
    };
    if (filtravel) document.addEventListener("site-filtro", (e) => { estado.filtro = e.detail || "all"; aplicar(); });
    if (busca) busca.addEventListener("input", () => { estado.q = busca.value; aplicar(); });
    lista.querySelectorAll("[data-g1-limpar]").forEach((b) => b.addEventListener("click", () => {
      estado.q = ""; if (busca) { busca.value = ""; busca.focus(); } aplicar();
    }));
    lista.querySelectorAll("[data-g1-mais]").forEach((b) => b.addEventListener("click", () => {
      const g = b.closest("[data-g1-grupo]");
      if (estado.abertos.has(g)) estado.abertos.delete(g); else estado.abertos.add(g);
      aplicar();
    }));
    if (maisGrupos) maisGrupos.addEventListener("click", () => { estado.todosOsGrupos = true; aplicar(); });
    aplicar();
  });
}

/* site-b/js/_lateral.js */
/* A LATERAL QUE NÃO SOBE (o Victor, 03/11/2026, com a imagem: "sidebar sobe quando rola a pagina ate final"). A lateral
   gruda no topo (`sticky`), mas não passa do fim do `AppShell`, que acaba antes do rodapé: no fim da página ela era
   empurrada para cima e sumia atrás da barra de cima. Aprovado pela imagem: o topo dela fica parado, e no fim ela ENCOLHE
   por baixo até a linha do conteúdo, com a lista rolando por dentro; o rodapé continua de ponta a ponta. A peça não muda:
   só o site passa a altura, quando o que sobra é menos que a altura dela. Sem script, a lateral sobe como antes. */
(function () {
  var laterais = document.querySelectorAll(".app-shell-docs > .sidebar");
  if (!laterais.length) return;
  var pedido = 0;
  // O teto de cada lateral, o da folha: lido só sem o nosso por cima, e com a transição desligada (01/01/2027). Com "menos
  // movimento", toda propriedade transita por um instante; no Firefox, a altura lida logo depois de tirar o teto ainda era
  // a da lateral encolhida, e uma rolagem sim, outra não, a coluna subia para trás da barra de cima.
  function teto(lateral) {
    lateral.style.transitionProperty = "none";
    lateral.style.removeProperty("max-block-size");
    var cs = getComputedStyle(lateral), topo = parseFloat(cs.top) || 0, max = parseFloat(cs.maxHeight);
    lateral.style.removeProperty("transition-property");
    return {preso: cs.position === "sticky", topo: topo, max: isNaN(max) ? innerHeight - topo : max};
  }
  var tetos = [];
  function ajusta() {
    pedido = 0;
    laterais.forEach(function (lateral, i) {
      if (!tetos[i] || !lateral.style.maxBlockSize) tetos[i] = teto(lateral);
      var t = tetos[i], sobra = lateral.parentElement.getBoundingClientRect().bottom - t.topo;
      var valor = t.preso && sobra < t.max ? Math.max(sobra, 0) + "px" : "";
      if (lateral.style.maxBlockSize !== valor) lateral.style.maxBlockSize = valor;
    });
  }
  function pede() { if (!pedido) pedido = requestAnimationFrame(ajusta); }
  addEventListener("scroll", pede, {passive: true});
  addEventListener("resize", function () { tetos = []; pede(); });
  pede();
})();

/* A LATERAL ABRE NO ITEM ATUAL (S-07 — o Victor, 05/11/2026, em Chart: "rolei, cliquei em um item, e a sidebar sobe de novo
   para o topo"). Cada página é um documento novo, e a lateral nascia rolada no topo, com o item atual fora da vista.
   Aprovado pela imagem: ao sair, a página guarda a rolagem da lateral (por área, só nesta aba); ao abrir, a lateral volta
   a ela — e, se o item atual ainda ficar fora da vista (chegou de outra área, ou do endereço direto), rola até ele ficar
   no meio. Sem script, ou sem onde guardar, só a segunda parte. */
(function () {
  var lateral = document.querySelector(".app-shell-docs > .sidebar:not(.app-shell-aside)");
  if (!lateral) return;
  var area = (/\bsite-area-([\w-]+)/.exec(lateral.parentElement.className) || [])[1] || "";
  var chave = "aurea-lateral:" + area;
  function rola() {
    // Quem rola: a própria lateral (na coluna, medido) ou a caixa de dentro dela que tiver a rolagem.
    var rolavel = function (el) { return el && el.clientHeight > 0 && el.scrollHeight > el.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(el).overflowY); };
    var caixa = [lateral, lateral.querySelector(".sidebar-body")].filter(rolavel)[0];
    if (!caixa) return;
    var atual = lateral.querySelector('.sidebar-nav a[aria-current="page"]');
    try { var guardado = sessionStorage.getItem(chave); if (guardado != null) caixa.scrollTop = Number(guardado) || 0; } catch (e) { /* sem onde guardar */ }
    if (atual) {
      var c = caixa.getBoundingClientRect(), a = atual.getBoundingClientRect();
      if (a.top < c.top || a.bottom > c.bottom) caixa.scrollTop += a.top - c.top - (caixa.clientHeight - a.height) / 2;
    }
    addEventListener("pagehide", function () {
      try { sessionStorage.setItem(chave, String(Math.round(caixa.scrollTop))); } catch (e) { /* sem onde guardar */ }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", rola); else rola();
})();

/* site-b/js/_tela-cheia.js */
/* O "FULL WIDTH" DAS CAIXAS (05/11/2026, o S-11 — a forma B da caixa larga; o Victor: "não quero flutuante … só quero
   que ele cresça na própria página"). Toda caixa de exemplo de uma página que não é larga ganha o botão "Full width". O
   clique põe a página no arranjo largo (`g1-largo` + `data-pagina-larga` no conteúdo, o mesmo das receitas: sem o índice
   da direita e sem o teto de largura) e traz a caixa de volta à vista; o botão vira "Normal width" e desfaz. Um botão só
   vale pela página inteira: todos trocam juntos. O botão mora no invólucro (`.demo`), fora do painel — a parte viva tira
   do painel tudo o que era desenho pronto quando acende. Script comum, sem `import`: entra no fim do `assets/catalog.js`.
   AS MOLDURAS TAMBÉM (06/11/2026, ADR-0093): elas ficavam de fora, e 87 exemplos de 25 páginas (a Sidebar, o BottomNav, o
   AppShell, as peças de cor) saíam sem o botão — o Victor achou na Sidebar. A moldura cresce com a página como qualquer
   caixa. */
(function () {
  var raiz = function () { return document.querySelector(".site-shell > .content > *"); };
  // O sprite da página só leva os ícones que o HTML de alguma página usa: sem o símbolo, o botão sai só com o texto.
  var icone = function (nome) {
    return document.getElementById("i-" + nome)
      ? '<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-' + nome + '"></use></svg>' : "";
  };
  var botoes = [];
  var desenhar = function (largo) {
    botoes.forEach(function (b) {
      b.innerHTML = icone(largo ? "arrows-in-simple" : "arrows-out") + (largo ? "Normal width" : "Full width");
    });
  };
  function trocar(botao) {
    var r = raiz();
    if (!r) return;
    var largo = !r.hasAttribute("data-pagina-larga-ligada");
    r.classList.toggle("g1-largo", largo);
    r.toggleAttribute("data-pagina-larga", largo);
    r.toggleAttribute("data-pagina-larga-ligada", largo);
    desenhar(largo);
    var caixa = botao.closest(".demo");
    if (caixa) caixa.scrollIntoView({block: "nearest"});
    botao.focus();
  }
  // A TELA DE UM APP (item 55, 30/12/2026): a moldura mostra uma janela de computador reduzida. O botão do canto abre a mesma tela
  // numa aba, do tamanho de verdade. É um link: abre com o teclado, e o leitor de tela diz que é outra aba.
  function abrirATela() {
    Array.prototype.forEach.call(document.querySelectorAll(".demo > .demo-panel .demo-frame[data-tela]"), function (moldura) {
      var link = document.createElement("a");
      link.className = "btn btn-tertiary btn-sm tela-cheia-abrir";
      link.href = moldura.getAttribute("src");
      link.target = "_blank";
      link.rel = "noopener";
      link.innerHTML = icone("arrow-square-out") + 'Open full size<span class="sr-only"> (opens in a new tab)</span>';
      moldura.closest(".demo-panel").before(link);
    });
  }
  // NO CELULAR NÃO HÁ PARA ONDE CRESCER (30/12/2026): abaixo de 48em a caixa já é da largura da tela, o clique não mudava
  // nada, e o botão ficava por cima do exemplo. Lá ele nem entra na página — e a caixa não guarda o lugar dele. Ao deitar o
  // aparelho, volta. O link "Open full size" continua sempre: abre a tela do app no tamanho de verdade.
  var estreito = window.matchMedia("(width < 48em)");
  var lugares = [];
  var porOsBotoes = function () {
    lugares.forEach(function (painel, i) { if (estreito.matches) botoes[i].remove(); else painel.before(botoes[i]); });
  };
  function ligar() {
    abrirATela();
    var r = raiz();
    // A página que já nasce larga (as receitas, as listas) não precisa do botão.
    if (!r || r.hasAttribute("data-pagina-larga") || r.classList.contains("g1-largo")) return;
    Array.prototype.forEach.call(document.querySelectorAll('.demo > .demo-panel[data-panel="preview"]'), function (painel) {
      var botao = document.createElement("button");
      botao.type = "button";
      botao.className = "btn btn-tertiary btn-sm tela-cheia-abrir";
      botao.addEventListener("click", function () { trocar(botao); });
      botoes.push(botao);
      lugares.push(painel);
    });
    desenhar(false);
    porOsBotoes();
    estreito.addEventListener("change", porOsBotoes);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ligar);
  else ligar();
})();

/* site-b/js/accessibility.js */
// A PÁGINA "Accessibility" DO SITE B (02/11/2026, o grupo 5): o campo que fica inválido (o anel muda de cor), a área de
// toque de 44 pintada, e o texto a 200% numa JANELA PRÓPRIA — um `iframe` com a folha do site, em que a régua muda o
// tamanho da letra da RAIZ (as peças medem em `rem`, como a varredura de 200% mede). A régua é a `Slider` da Aurea, sem
// React nesta página: o campo de faixa dela recebe o teclado, e o arrastar é daqui. Só age na página que tem a régua.
(function () {
  var reflow = document.querySelector("[data-acc-reflow]");
  if (!reflow) return;

  // O CAMPO INVÁLIDO.
  var botaoInvalido = document.querySelector("[data-acc-invalido]");
  var campo = document.querySelector("[data-acc-campo]");
  if (botaoInvalido && campo) botaoInvalido.addEventListener("click", function () {
    var ligado = botaoInvalido.getAttribute("aria-pressed") !== "true";
    botaoInvalido.setAttribute("aria-pressed", ligado ? "true" : "false");
    botaoInvalido.textContent = ligado ? "Make it valid" : "Make the field invalid";
    if (ligado) campo.setAttribute("aria-invalid", "true"); else campo.removeAttribute("aria-invalid");
    campo.value = ligado ? "not-an-email" : "you@company.com";
  });

  // A ÁREA DE TOQUE.
  var toque = document.querySelector("[data-acc-toque]");
  var botaoArea = document.querySelector("[data-acc-area]");
  if (toque && botaoArea) botaoArea.addEventListener("click", function () {
    var ligado = botaoArea.getAttribute("aria-pressed") !== "true";
    botaoArea.setAttribute("aria-pressed", ligado ? "true" : "false");
    botaoArea.textContent = ligado ? "Hide the 44px hit area" : "Show the 44px hit area";
    toque.setAttribute("data-mostrar", ligado ? "true" : "false");
  });

  // A JANELA PRÓPRIA.
  var lugar = reflow.querySelector("[data-acc-janela]");
  var numero = reflow.querySelector("[data-acc-tamanho]");
  var faixa = reflow.querySelector('input[type="range"]');
  var trilho = reflow.querySelector(".slider-control");
  var cheio = reflow.querySelector(".slider-fill");
  var bolinha = reflow.querySelector(".slider-thumb");
  if (!lugar || !faixa) return;
  var raiz = document.documentElement;
  var janela = document.createElement("iframe");
  janela.title = "The card at the chosen text size";
  var folha = new URL("./assets/catalog.css", location.href).href;
  janela.srcdoc = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
    + '<link rel="stylesheet" href="' + folha + '"><style>html,body{margin:0;background:transparent}body{padding:var(--space-1)}</style></head><body>'
    + lugar.innerHTML + "</body></html>";
  var pct = 100;
  function doc() { try { return janela.contentDocument; } catch (e) { return null; } }
  function espelhar() {
    var d = doc();
    if (!d || !d.documentElement) return;
    ["data-theme", "data-brand", "data-density"].forEach(function (a) {
      var v = raiz.getAttribute(a);
      if (v == null) d.documentElement.removeAttribute(a); else d.documentElement.setAttribute(a, v);
    });
    d.documentElement.style.fontSize = pct + "%";
    janela.style.transitionProperty = "none"; // com "menos movimento", a altura transitaria, e a medida seria a de antes (como em _lateral.js)
    janela.style.height = "0px";
    janela.style.height = d.documentElement.scrollHeight + "px";
  }
  janela.addEventListener("load", espelhar);
  lugar.replaceChildren(janela);
  new MutationObserver(espelhar).observe(raiz, {attributes: true, attributeFilter: ["data-theme", "data-brand", "data-density"]});
  window.addEventListener("resize", espelhar);

  function mudar(valor) {
    var min = Number(faixa.min) || 100, max = Number(faixa.max) || 200, passo = Number(faixa.step) || 10;
    valor = Math.min(max, Math.max(min, Math.round(valor / passo) * passo));
    pct = valor;
    faixa.value = String(valor);
    faixa.setAttribute("aria-valuenow", String(valor));
    faixa.setAttribute("aria-valuetext", valor + "%");
    var parte = ((valor - min) / (max - min)) * 100;
    if (cheio) cheio.style.width = parte + "%";
    if (bolinha) bolinha.style.insetInlineStart = parte + "%";
    if (numero) numero.textContent = valor + "%";
    espelhar();
  }
  faixa.setAttribute("aria-valuetext", "100%");
  faixa.addEventListener("input", function () { mudar(Number(faixa.value)); });
  // O arrastar no trilho (sem React, o motor da régua não está aqui): a posição vira o valor, e o teclado fica no campo.
  if (trilho) {
    var arrastando = false;
    var porPonto = function (x) {
      var r = trilho.getBoundingClientRect();
      var parte = (x - r.left) / r.width;
      if (getComputedStyle(trilho).direction === "rtl") parte = 1 - parte;
      mudar(Number(faixa.min) + parte * (Number(faixa.max) - Number(faixa.min)));
    };
    trilho.addEventListener("pointerdown", function (e) {
      arrastando = true;
      trilho.setPointerCapture(e.pointerId);
      faixa.focus({preventScroll: true});
      porPonto(e.clientX);
      e.preventDefault();
    });
    trilho.addEventListener("pointermove", function (e) { if (arrastando) porPonto(e.clientX); });
    trilho.addEventListener("pointerup", function () { arrastando = false; });
    trilho.addEventListener("pointercancel", function () { arrastando = false; });
  }
})();

/* site-b/js/agent-skills.js */
// A PÁGINA "Agent Skills" DO SITE B (02/11/2026, o grupo 5): o cartão escolhido troca o comando do bloco (o "Copy" copia
// o que está escrito). Só age na página que tem os cartões.
(function () {
  var onde = document.querySelector("[data-skills-onde]");
  var caixa = document.querySelector("[data-skills-comando]");
  if (!onde || !caixa) return;
  onde.addEventListener("change", function (e) {
    if (!e.target || e.target.type !== "radio") return;
    var codigo = caixa.querySelector("pre code");
    if (codigo) codigo.textContent = caixa.getAttribute(e.target.value === "user" ? "data-usuario" : "data-projeto");
  });
})();

/* site-b/js/agents-md.js */
// A PÁGINA "AGENTS.md" DO SITE B (02/11/2026, o grupo 5): as duas perguntas montam o comando (o "Copy" copia o que está
// escrito) e a pasta antes e depois dele. Só age na página que tem o comando.
(function () {
  var caixa = document.querySelector("[data-agents-comando]");
  if (!caixa) return;
  var modo = document.querySelector('[data-g5-chave="agents-modo"]');
  var nome = document.querySelector('[data-g5-chave="agents-nome"]');
  var antes = document.querySelector("[data-agents-antes]");
  var depois = document.querySelector("[data-agents-depois]");
  var estado = {modo: "new", nome: "AGENTS.md"};

  function linha(texto, nota, nova) {
    var li = document.createElement("li");
    if (nova) li.className = "agents-pasta-nova";
    var code = document.createElement("code");
    code.textContent = texto;
    li.appendChild(code);
    if (nota) { var s = document.createElement("small"); s.textContent = nota; li.appendChild(s); }
    return li;
  }
  function desenhar() {
    var somar = estado.modo === "append";
    var codigo = caixa.querySelector("pre code");
    if (codigo) codigo.textContent = caixa.getAttribute("data-base") + (somar ? " >> " : " -o ") + estado.nome;
    antes.replaceChildren.apply(antes, somar ? [linha("package.json"), linha(estado.nome, "your rules")] : [linha("package.json"), linha("src/")]);
    depois.replaceChildren.apply(depois, somar
      ? [linha("package.json"), linha(estado.nome, "your rules + the Aurea rules at the end", true)]
      : [linha("package.json"), linha("src/"), linha(estado.nome, "new · the Aurea rules", true)]);
  }
  function chave(grupo, campo) {
    if (!grupo) return;
    grupo.addEventListener("click", function (e) {
      var botao = e.target.closest("button[data-valor]");
      if (!botao) return;
      grupo.querySelectorAll("button[data-valor]").forEach(function (b) {
        var sim = b === botao;
        b.classList.toggle("active", sim);
        b.setAttribute("aria-pressed", sim ? "true" : "false");
      });
      estado[campo] = botao.getAttribute("data-valor");
      desenhar();
    });
  }
  chave(modo, "modo");
  chave(nome, "nome");
})();

/* site-b/js/animation.js */
// ANIMATION (site B): os botões que abrem e fecham as janelas presas nos palcos, o "Play" de cada token e a corrida das
// duas curvas. As janelas são as da Aurea; aqui só se escrevem os atributos que o motor escreveria — `data-starting-style`
// no primeiro quadro da entrada e `data-ending-style` na saída —, e a transição do `aurea.css` faz o movimento.
(function () {
  if (!document.querySelector(".animation-galeria")) return;
  var PARTES = {dialog: ".dialog-backdrop, .dialog", drawer: ".drawer", popover: ".popover", toast: ".toast"};

  function abrir(el) {
    el.removeAttribute("data-ending-style");
    el.removeAttribute("data-fechada");
    el.setAttribute("data-starting-style", "");
    el.getBoundingClientRect();
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.removeAttribute("data-starting-style"); }); });
  }
  function fechar(el) {
    el.setAttribute("data-ending-style", "");
    var feito = false;
    function fim() {
      if (feito || !el.hasAttribute("data-ending-style")) return;
      feito = true;
      el.setAttribute("data-fechada", "");
      el.removeAttribute("data-ending-style");
    }
    el.addEventListener("transitionend", fim, {once: true});
    setTimeout(fim, 600);
  }

  document.querySelectorAll("[data-abre]").forEach(function (botao) {
    var cartao = botao.closest(".animation-movimento");
    var mini = cartao && cartao.querySelector(".animation-mini");
    if (!mini) return;
    var partes = mini.querySelectorAll(PARTES[botao.getAttribute("data-abre")]);
    var rotulo = botao.querySelector("span") || botao;
    botao.addEventListener("click", function () {
      var abre = !botao.hasAttribute("data-aberta");
      botao.toggleAttribute("data-aberta", abre);
      rotulo.textContent = abre ? "Close" : "Open";
      partes.forEach(abre ? abrir : fechar);
    });
  });

  // O "Play" de cada token e a corrida: a bolinha vai até a outra ponta (e volta no clique seguinte).
  function correr(bolas) { bolas.forEach(function (b) { b.toggleAttribute("data-ligada"); }); }
  // Pela PÁGINA, e não em cada botão: a tabela é uma `DataGrid` que acende por cima do desenho pronto (S-02, 05/11/2026)
  // e redesenha as fileiras ao ordenar — o botão de agora não é o de quando este script rodou.
  document.addEventListener("click", function (e) {
    var botao = e.target.closest && e.target.closest(".animation-play");
    if (botao) correr([botao.closest("tr").querySelector(".animation-bola")]);
  });
  var corrida = document.querySelector(".animation-corrida");
  var correrBotao = corrida && corrida.querySelector(".animation-correr");
  if (correrBotao) correrBotao.addEventListener("click", function () { correr(corrida.querySelectorAll(".animation-bola")); });
})();

// "SIMULATE REDUCE MOTION": o On para o movimento da página (a regra `.animation-parado`, em `site-b/css/animation.css`),
// como o "reduzir movimento" do sistema; o Off devolve. A frase da ponta diz o que acontece.
(function () {
  var faixa = document.querySelector(".animation-simula");
  if (!faixa) return;
  var corpo = faixa.parentElement, frase = faixa.querySelector("[data-an-reduz-frase]");
  faixa.addEventListener("click", function (e) {
    var b = e.target.closest("[data-an-reduz]");
    if (!b) return;
    var parado = b.getAttribute("data-an-reduz") === "on";
    corpo.classList.toggle("animation-parado", parado);
    faixa.querySelectorAll("[data-an-reduz]").forEach(function (x) {
      var sim = x === b;
      x.classList.toggle("active", sim);
      x.setAttribute("aria-pressed", sim ? "true" : "false");
    });
    frase.textContent = parado ? "the motion below stops" : "the motion below plays";
  });
})();

/* site-b/js/blocks.js */
// "BLOCKS" NO SITE B (02/11/2026): o "Preview" abre o bloco no lugar, numa linha inteira (um de cada vez); o "×" fecha e
// devolve o foco ao "Preview"; o "Next block" abre o próximo. A busca e os grupos são do `_grupo-1.js`. Só age na página
// dos blocos.
{
  const pagina = document.querySelector(".blk-b");
  if (pagina) {
    const botaoDe = (slug) => pagina.querySelector('[data-blk="' + slug + '"] [data-blk-abrir]');
    const painelDe = (slug) => pagina.querySelector('[data-blk-painel="' + slug + '"]');
    const fechar = (painel, devolver) => {
      if (!painel || painel.hidden) return;
      painel.hidden = true;
      const slug = painel.dataset.blkPainel;
      const botao = botaoDe(slug);
      if (botao) {
        botao.setAttribute("aria-expanded", "false");
        botao.closest("[data-blk]").removeAttribute("data-aberto");
        if (devolver) botao.focus();
      }
    };
    const abrir = (slug) => {
      pagina.querySelectorAll("[data-blk-painel]:not([hidden])").forEach((p) => fechar(p, false));
      const painel = painelDe(slug), botao = botaoDe(slug);
      if (!painel || !botao) return;
      // O grupo e o cartão podem estar escondidos pela busca: abrir mostra os dois.
      const grupo = painel.closest("[data-g1-grupo]");
      if (grupo) grupo.hidden = false;
      botao.closest("[data-blk]").hidden = false;
      painel.hidden = false;
      botao.setAttribute("aria-expanded", "true");
      botao.closest("[data-blk]").setAttribute("data-aberto", "");
      painel.scrollIntoView({block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"});
      const titulo = painel.querySelector("h3");
      if (titulo) { titulo.tabIndex = -1; titulo.focus({preventScroll: true}); }
    };
    pagina.addEventListener("click", (e) => {
      const abre = e.target.closest("[data-blk-abrir]");
      if (abre) {
        const slug = abre.closest("[data-blk]").dataset.blk;
        if (abre.getAttribute("aria-expanded") === "true") fechar(painelDe(slug), true); else abrir(slug);
        return;
      }
      const fecha = e.target.closest("[data-blk-fechar]");
      if (fecha) { fechar(fecha.closest("[data-blk-painel]"), true); return; }
      const proximo = e.target.closest("[data-blk-proximo]");
      if (proximo) abrir(proximo.dataset.blkProximo);
    });
    pagina.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      const painel = e.target.closest && e.target.closest("[data-blk-painel]");
      if (painel) fechar(painel, true);
    });
  }
}

// O FILTRO DA LATERAL (o desenho B, 02/11/2026): "By area" mostra só os blocos da área escolhida; "Every area" mostra todos.
// A contagem de cada grupo diz quantos aparecem ("1 of 7"); o grupo que fica vazio some.
document.addEventListener("site-filtro", (e) => {
  const pagina = document.querySelector(".blk-b");
  if (!pagina) return;
  const valor = e.detail;
  pagina.querySelectorAll("[data-blk]").forEach((c) => { c.hidden = valor !== "all" && c.dataset.area !== valor; });
  pagina.querySelectorAll(".blk-grupo").forEach((g) => {
    const cartoes = g.querySelectorAll("[data-blk]");
    const vistos = [...cartoes].filter((c) => !c.hidden).length;
    const conta = g.querySelector("[data-blk-conta]");
    if (conta) conta.textContent = vistos + " of " + cartoes.length;
    g.hidden = vistos === 0;
  });
});

/* site-b/js/cartoes.js */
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

/* site-b/js/colors.js */
// A COLORS DO SITE B (02/11/2026): escolher um papel do tema padrão mostra-o grande nos dois temas; a chave do link troca
// o marca-texto pelo sublinhado (`data-link="underline"`) no quadro claro; a chave da plataforma troca o código. Sem este
// script, a página mostra o "--primary" escolhido, o marca-texto e o código da web.
(() => {
  const pagina = document.querySelector('[data-gs-pagina="colors"]');
  if (!pagina) return;
  const grande = pagina.querySelector("[data-co-grande]");
  pagina.addEventListener("click", e => {
    const papel = e.target.closest(".co-papel[data-token]");
    if (!papel || !grande) return;
    pagina.querySelectorAll(".co-papel[data-token]").forEach(b => b.setAttribute("aria-pressed", b === papel ? "true" : "false"));
    grande.querySelector("[data-co-nome]").textContent = papel.dataset.token;
    grande.querySelectorAll("[data-co-tema]").forEach(bloco => {
      const claro = bloco.dataset.coTema === "light";
      bloco.style.background = "var(" + papel.dataset.token + ")";
      bloco.dataset.tinta = claro ? papel.dataset.tintaClaro : papel.dataset.tintaEscuro;
      bloco.querySelector("[data-co-valor]").textContent = claro ? papel.dataset.claro : papel.dataset.escuro;
    });
  });
  pagina.addEventListener("gs-chave", e => {
    if (e.detail.nome === "co-link") {
      pagina.querySelectorAll("[data-co-link]").forEach(q => {
        if (e.detail.valor === "underline") q.dataset.link = "underline"; else delete q.dataset.link;
      });
    } else if (e.detail.nome === "co-plataforma") {
      pagina.querySelectorAll("[data-co-plataforma]").forEach(el => { el.hidden = el.dataset.coPlataforma !== e.detail.valor; });
    }
  });
})();

/* site-b/js/componente.js */
// A PÁGINA DE UM COMPONENTE NO SITE B (02/11/2026): o palco de testes, o filtro e o "More" da API, e o "Show all" dos
// tokens. A escolha de um valor (o clique e as setas na `SegmentedControl`) é do `_grupo-1.js`. Só age na página de
// componente (procura o elemento dela antes). Num bloco, para os nomes não vazarem para o `catalog.js`.
{
  const pagina = document.querySelector(".comp-b");
  const rotuloDe = (botao) => botao.querySelector("span:not([class])") || botao;
  if (pagina) {
    // A MINIATURA DE TELA no alto (item 37: AppShell, Sidebar) é um documento próprio. Ela pede o tema ao carregar (o
    // `catalog.js` responde); a troca de tema depois vem daqui, porque o espelho dele só alcança as molduras `demo-frame`.
    const miniatura = pagina.querySelector(".comp-teste-moldura");
    if (miniatura) new MutationObserver(() => miniatura.contentWindow && miniatura.contentWindow.postMessage({
      aureaTheme: document.documentElement.dataset.theme, aureaBrand: document.documentElement.dataset.brand || ""}, "*"))
      .observe(document.documentElement, {attributes: true, attributeFilter: ["data-theme", "data-brand"]});

    // O PALCO DE TESTES: cada forma é um <template> pronto, com o código dela; a escolha monta a chave.
    const palco = pagina.querySelector("[data-comp-palco]");
    const ordemJson = palco && palco.querySelector("[data-comp-ordem]");
    if (palco && ordemJson) {
      let ordem = null;
      try { ordem = JSON.parse(ordemJson.textContent); } catch (err) { ordem = null; }
      const peca = palco.querySelector("[data-comp-peca]");
      const codigo = palco.querySelector(".comp-teste-codigo code");
      const escolhido = (id) => {
        const b = palco.querySelector('[data-comp-escolha="' + id + '"] [role=radio][aria-checked="true"]');
        return b ? b.textContent.trim() : "";
      };
      const ligado = (id) => {
        const caixa = palco.querySelector('[data-comp-estado="' + id + '"]');
        const entrada = caixa && (caixa.matches("input") ? caixa : caixa.querySelector("input"));
        return entrada && entrada.checked ? 1 : 0;
      };
      const trocar = () => {
        if (!ordem) return;
        const chave = [ordem.variant == null ? escolhido("variant") : ordem.variant,
          ordem.size == null ? escolhido("size") : ordem.size, ...ordem.estados.map(ligado)].join("|");
        const forma = [...palco.querySelectorAll("template[data-comp-forma]")].find((t) => t.dataset.compForma === chave);
        if (!forma) return;
        peca.replaceChildren(forma.content.cloneNode(true));
        if (codigo) codigo.textContent = forma.dataset.codigo;
      };
      palco.addEventListener("g1-escolheu", trocar);
      palco.addEventListener("change", (e) => { if (e.target.closest("[data-comp-estado]")) trocar(); });
    }

    // A API: o filtro pelo nome da prop, e o "More" que abre o resto do texto.
    const api = pagina.querySelector("[data-comp-api]");
    if (api) {
      const filtro = api.querySelector("[data-comp-api-filtro]");
      const campo = filtro && (filtro.matches("input") ? filtro : filtro.querySelector("input"));
      const props = [...api.querySelectorAll("[data-comp-prop]")];
      const vazio = api.querySelector("[data-comp-api-vazio]");
      if (campo) campo.addEventListener("input", () => {
        const q = campo.value.trim().toLowerCase();
        let vistas = 0;
        props.forEach((p) => { p.hidden = Boolean(q) && !p.dataset.compProp.includes(q); if (!p.hidden) vistas++; });
        if (vazio) vazio.hidden = vistas > 0;
      });
      api.addEventListener("click", (e) => {
        const botao = e.target.closest("[data-comp-mais]");
        if (!botao) return;
        const cartao = botao.closest("[data-comp-prop]");
        const aberto = !cartao.hasAttribute("data-aberto");
        cartao.toggleAttribute("data-aberto", aberto);
        botao.setAttribute("aria-expanded", String(aberto));
        rotuloDe(botao).textContent = aberto ? "Less" : "More";
      });
    }

    // Os TOKENS: os doze primeiros, e o resto no "Show all".
    pagina.querySelectorAll("[data-comp-tokens]").forEach((botao) => botao.addEventListener("click", () => {
      const aberto = botao.getAttribute("aria-expanded") !== "true";
      botao.closest("dd").querySelectorAll("[data-mais]").forEach((c) => { c.hidden = !aberto; });
      botao.setAttribute("aria-expanded", String(aberto));
      rotuloDe(botao).textContent = aberto ? "Show fewer" : botao.dataset.rotulo;
    }));
  }
}

/* site-b/js/composition.js */
// COMPOSITION (site B): as partes do cartão, a área do `AppShell` e a categoria de importar.
(function () {
  var D = window.AureaDocsB;
  var montador = document.querySelector(".composition-montador");
  if (!D || !montador) return;

  // As partes: cada `Toggle` liga ou desliga uma parte do cartão de verdade, e o código ao lado acompanha.
  var cartao = montador.querySelector(".composition-cartao");
  var codigo = montador.querySelector(".composition-codigo code");
  // As partes são caixas de marcar (o `Checkbox variant="pill"`): cada uma liga ou desliga a parte dela.
  function partes() {
    var on = {};
    // O atributo vai na própria caixa (o `input` do `Checkbox`).
    montador.querySelectorAll("input[data-composition-parte]").forEach(function (caixa) {
      on[caixa.getAttribute("data-composition-parte")] = caixa.checked;
    });
    return on;
  }
  function montar() {
    var c = partes();
    var cabeca = c.header && (c.title || c.desc);
    var mostra = {media: c.media, header: cabeca, title: c.title, desc: c.desc, content: c.content, footer: c.footer};
    mostra.none = !c.media && !cabeca && !c.content && !c.footer;
    var CLASSE = {media: ".card-media", header: ".card-header", title: ".card-title", desc: ".card-description", content: ".card-content",
      footer: ".card-footer", none: ".composition-vazio"};
    Object.keys(mostra).forEach(function (k) {
      var el = cartao.querySelector(CLASSE[k]);
      if (el) el.hidden = !mostra[k];
    });
    var l = ["<Card>"];
    if (c.media) l.push("  <Card.Media>…</Card.Media>");
    if (cabeca) {
      l.push("  <Card.Header>");
      if (c.title) l.push("    <Card.Title>Weekly report</Card.Title>");
      if (c.desc) l.push("    <Card.Description>Sent every Monday at 9:00.</Card.Description>");
      l.push("  </Card.Header>");
    }
    if (c.content) l.push("  <Card.Content>12 people receive it.</Card.Content>");
    if (c.footer) l.push("  <Card.Footer>", "    <Button variant=\"primary\">Edit</Button>", "    <Button>Pause</Button>", "  </Card.Footer>");
    l.push("</Card>");
    if (codigo) codigo.textContent = l.join("\n");
  }
  montador.addEventListener("change", function (e) { if (e.target.closest("[data-composition-parte]")) montar(); });
  montar();

  // As áreas do `AppShell`: uma escolhida por vez; o painel diz o nome e para que serve.
  var moldura = document.querySelector(".composition-moldura");
  var nome = document.querySelector(".composition-info-nome");
  var frase = document.querySelector(".composition-info-frase");
  if (moldura) D.grupoDeBotoes(moldura, function (ligados) {
    var area = ligados[0] && ligados[0].textContent;
    var texto = area && document.querySelector(".composition-info [data-area='" + area + "']");
    if (area && nome) nome.textContent = area;
    if (texto && frase) frase.textContent = texto.textContent;
  }, true);

  // As categorias: uma por vez; o código mostra a linha de importar dela.
  var categorias = document.querySelector(".composition-categorias .toggle-group");
  var importar = document.querySelector(".composition-importar code");
  var EXEMPLO = {actions: "{Button, IconButton}", inputs: "{Input, Select}"};
  if (categorias && importar) D.grupoDeBotoes(categorias, function (ligados) {
    var c = ligados[0] && ligados[0].textContent;
    if (c) importar.textContent = "import " + (EXEMPLO[c] || "{/* … */}") + " from \"@aurea-uds/react/" + c + "\";";
  }, true);
})();

/* site-b/js/dark-mode.js */
// DARK MODE (site B): o `ThemeToggle` redondo do cartão "light-dark", vivo. A página é estática; a peça sai parada do
// gerador (lá o tema ainda não existe, e ela nasce com a lua). Aqui ela mostra para onde VAI — a lua escura no claro, o sol
// amarelo no escuro — e, ao clicar, troca o tema pela chave de três posições do site (a parte viva do topo), que é quem
// grava a escolha: a página e o topo nunca discordam.
(function () {
  var lugar = document.querySelector(".dark-mode-alterna");
  if (!lugar) return;
  var botao = lugar.querySelector("button");
  var uso = botao && botao.querySelector("use");
  if (!botao || !uso) return;
  var raiz = document.documentElement;
  function desenhar() {
    var escuro = raiz.getAttribute("data-theme") === "dark";
    botao.classList.toggle("theme-toggle-sun", escuro);
    botao.classList.toggle("theme-toggle-moon", !escuro);
    botao.setAttribute("aria-label", escuro ? "Switch to light theme" : "Switch to dark theme");
    uso.setAttribute("href", escuro ? "#i-sun-fill" : "#i-moon-fill");
  }
  botao.addEventListener("click", function () {
    var vai = raiz.getAttribute("data-theme") === "dark" ? "light" : "dark";
    // A chave viva do site (o topo, ou a do cartão ao lado): a mesma escolha, gravada pelo provedor do site.
    var opcao = document.querySelector("[data-site-theme-switch] input[value='" + vai + "']");
    if (opcao) { opcao.click(); return; }
    // Sem a parte viva (a rede caiu): o atributo e a escolha guardada, como o script do <head> lê.
    raiz.setAttribute("data-theme", vai);
    try { localStorage.setItem("aurea-theme", vai); } catch (e) { /* sem armazenamento: vale até recarregar */ }
  });
  new MutationObserver(desenhar).observe(raiz, {attributes: true, attributeFilter: ["data-theme"]});
  desenhar();
})();

// "SIMULATE THE COMPUTER": finge a escolha clara ou escura do computador. A preferência é a guardada pelo site ("light",
// "dark" ou "system"; sem nada guardado, "system"). Só com "system" a tela segue o que se finge; a linha ao lado diz a
// preferência e o tema que está na tela.
(function () {
  var faixa = document.querySelector(".dark-mode-simula");
  if (!faixa) return;
  var raiz = document.documentElement;
  var pref = faixa.querySelector("[data-dm-pref]"), tela = faixa.querySelector("[data-dm-tela]");
  var computador = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  function preferencia() {
    var t = null;
    try { t = localStorage.getItem("aurea-theme"); } catch (e) { /* sem armazenamento */ }
    return t === "light" || t === "dark" ? t : "system";
  }
  function desenhar() {
    faixa.querySelectorAll("[data-dm-simula]").forEach(function (b) {
      var sim = b.getAttribute("data-dm-simula") === computador;
      b.classList.toggle("active", sim);
      b.setAttribute("aria-pressed", sim ? "true" : "false");
    });
    pref.textContent = '"' + preferencia() + '"';
    tela.textContent = '"' + (raiz.getAttribute("data-theme") || computador) + '"';
  }
  faixa.addEventListener("click", function (e) {
    var b = e.target.closest("[data-dm-simula]");
    if (!b) return;
    computador = b.getAttribute("data-dm-simula");
    if (preferencia() === "system") raiz.setAttribute("data-theme", computador);
    desenhar();
  });
  new MutationObserver(desenhar).observe(raiz, {attributes: true, attributeFilter: ["data-theme"]});
  window.addEventListener("storage", desenhar);
  desenhar();
})();

/* site-b/js/density.js */
// DENSITY (site B): a chave das três densidades muda o `data-density` do cartão de peças, as medidas ao lado (lidas dos
// tokens, em px, como a página está agora), a coluna acesa da tabela e o atributo do palco. E o botão de cada densidade
// no toque diz a altura que tem aqui.
(function () {
  var D = window.AureaDocsB;
  var previa = document.querySelector(".density-previa");
  if (!D || !previa) return;
  var px = function (el, token) {
    var t = document.createElement("div");
    t.style.blockSize = "var(" + token + ")";
    t.style.position = "absolute";
    t.style.visibility = "hidden";
    el.appendChild(t);
    var v = Math.round(t.getBoundingClientRect().height);
    t.remove();
    return v;
  };
  function medir() {
    document.querySelectorAll(".density-medidas [data-token]").forEach(function (dd) {
      dd.textContent = px(previa, dd.getAttribute("data-token")) + "px";
    });
  }
  var chave = document.querySelector(".density-chave .segmented");
  if (chave) D.escolha(chave, function (d) {
    previa.setAttribute("data-density", d);
    var tabela = document.querySelector(".density-tokens");
    if (tabela) tabela.setAttribute("data-coluna", d);
    var atributo = document.querySelector(".density-atributo");
    if (atributo) atributo.textContent = "data-density=\"" + d + "\"";
    medir();
  });
  medir();
  // A altura do botão de verdade em cada densidade, nesta tela (no toque, a peça sobe para 44).
  document.querySelectorAll(".density-toque").forEach(function (c) {
    var botao = c.querySelector(".btn");
    var lugar = c.querySelector("[data-altura]");
    if (botao && lugar) lugar.textContent = Math.round(botao.getBoundingClientRect().height) + "px here";
  });
})();

/* site-b/js/design-principles.js */
// A DESIGN PRINCIPLES DO SITE B (02/11/2026): os painéis das regras. O anel de foco pintado no "Save" (01), a linha contra
// o fundo (04), a linha do botão montada nas duas chaves (07) e a plataforma das regras 08 e 09 (as duas chaves andam
// juntas). Sem este script, os painéis mostram o estado de partida do desenho.
(() => {
  const pagina = document.querySelector('[data-gs-pagina="design-principles"]');
  if (!pagina) return;
  // 01: o botão de ligar pinta o anel no "Save".
  const ligar = pagina.querySelector(".dp-ligar");
  const salvar = pagina.querySelector("[data-dp-salvar]");
  if (ligar && salvar) ligar.addEventListener("click", () => {
    const ligado = ligar.getAttribute("aria-pressed") !== "true";
    ligar.setAttribute("aria-pressed", ligado ? "true" : "false");
    ligar.toggleAttribute("data-pressed", ligado);
    salvar.classList.toggle("dp-foco-ligado", ligado);
    ligar.textContent = ligado ? "Hide the focus ring" : "Show the focus ring";
  });
  const saida = nome => pagina.querySelector(`[data-dp-saida="${nome}"]`);
  pagina.addEventListener("gs-chave", e => {
    const {nome, valor} = e.detail;
    // 04: a caixa com a linha ou a de fundo.
    if (nome === "dp-linha") pagina.querySelectorAll("[data-dp-linha]").forEach(el => {
      if (el.dataset.dpLinha === valor) el.removeAttribute("hidden"); else el.setAttribute("hidden", "");
    });
    // 07: a linha do botão.
    if (nome === "dp-aparencia" && saida("aparencia")) saida("aparencia").textContent = valor;
    if (nome === "dp-tom" && saida("tom")) saida("tom").textContent = valor;
    // 08 e 09: a plataforma, nas duas chaves e em tudo o que é de uma só.
    if (nome === "dp-plataforma") {
      if (window.gsEscolher) window.gsEscolher("dp-plataforma", valor);
      pagina.querySelectorAll("[data-dp-web]").forEach(el => { el.hidden = valor !== "web"; });
      pagina.querySelectorAll("[data-dp-native]").forEach(el => { el.hidden = valor !== "native"; });
    }
  });
})();

/* site-b/js/frameworks.js */
// A FRAMEWORKS DO SITE B (02/11/2026): o cartão escolhido mostra os passos do framework dele; o gerenciador muda os
// comandos de instalar. Sem este script, a página mostra o Next.js com o pnpm.
(() => {
  const pagina = document.querySelector('[data-gs-pagina="frameworks"]');
  if (!pagina) return;
  const ADD = {pnpm: "pnpm add ", npm: "npm install ", yarn: "yarn add ", bun: "bun add "};
  const ARQUIVO = {next: "app/layout.tsx", vite: "src/main.tsx", html: "index.html", rn: "@aurea-uds/native"};
  const estado = {fw: "next", pm: "pnpm"};
  const aplicar = () => {
    pagina.querySelectorAll("[data-fw-painel]").forEach(p => { p.hidden = p.dataset.fwPainel !== estado.fw; });
    pagina.querySelectorAll("[data-fw-instalar]").forEach(c => {
      const codigo = c.querySelector("code");
      if (codigo) codigo.textContent = ADD[estado.pm] + c.dataset.fwInstalar;
    });
    document.querySelectorAll("[data-fw-arquivo]").forEach(el => { el.textContent = ARQUIVO[estado.fw]; });
    if (window.gsIndice) window.gsIndice();
  };
  const escolher = fw => {
    estado.fw = fw;
    const radio = pagina.querySelector(`input[name="fw-qual"][value="${fw}"]`);
    if (radio) radio.checked = true;
    aplicar();
  };
  pagina.addEventListener("change", e => { if (e.target.name === "fw-qual") escolher(e.target.value); });

  // O Victor, 02/11/2026: escolher o gerenciador lá em cima não dizia nada — o comando que muda fica embaixo. Agora a página
  // desce até ele (suave, menos com o "reduzir movimento" do sistema). Só no clique: o evento "gs-chave" sai da pessoa.
  const descerAte = el => { if (el) el.scrollIntoView({block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"}); };
  pagina.addEventListener("gs-chave", e => {
    if (e.detail.nome !== "fw-pm") return;
    estado.pm = e.detail.valor;
    aplicar();
    // o primeiro comando de instalar do framework escolhido (a caixa inteira, com o "Terminal")
    const cmd = pagina.querySelector("[data-fw-painel]:not([hidden]) [data-fw-instalar]");
    descerAte(cmd);
  });
  // Quem chega pelo endereço de um passo (#vite-2, #plain-html…) vê o framework dele.
  const doEndereco = () => {
    const el = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    const painel = el && el.closest("[data-fw-painel]");
    if (!painel || !painel.hidden) return;
    escolher(painel.dataset.fwPainel);
    el.scrollIntoView();
  };
  aplicar();
  doEndereco();
  addEventListener("hashchange", doEndereco);
})();

/* site-b/js/hooks.js */
// A PÁGINA "HOOKS" DO SITE B: o "Try it" de cada hook. O aviso e o tema passam pela ponte do site (o evento `site-hook`,
// no `live/site.tsx`), que chama o `useToast` e o `useAureaTheme` de verdade; a lateral, o dicionário e o sprite são
// demonstrações paradas que este arquivo troca. Só age na página dela (o `[data-hooks]`).
(function () {
  var raiz = document.querySelector("[data-hooks]");
  if (!raiz) return;
  var ponte = function (d) { document.dispatchEvent(new CustomEvent("site-hook", {detail: d})); };
  var q = function (s) { return raiz.querySelector(s); };
  var AVISOS = {
    success: {title: "Saved", description: "Two files uploaded.", type: "success"},
    info: {title: "Heads up", description: "A new version is available.", type: "info"},
    warning: {title: "Almost full", description: "You have used 90% of the space.", type: "warning"},
    danger: {title: "Could not save", description: "The connection dropped. Try again.", type: "danger"}
  };
  var marcar = function (botoes, escolhido) {
    botoes.forEach(function (b) { var on = b === escolhido; b.setAttribute("aria-pressed", on ? "true" : "false"); b.classList.toggle("active", on); });
  };

  // A lateral da demonstração: as duas formas (aberta e recolhida) são a `Sidebar` de verdade; o botão troca uma pela outra.
  var recolhida = false;
  var lateral = function (fechar) {
    recolhida = fechar;
    q('[data-hk-lateral="aberta"]').hidden = recolhida;
    q('[data-hk-lateral="fechada"]').hidden = !recolhida;
    q("[data-hk-lateral-estado]").textContent = "sidebar.collapsed   // " + recolhida + "\nsidebar.collapsible // \"icon\"";
  };

  // O tema e a densidade: lidos do <html>, que é quem o `useAureaTheme` escreve.
  var estadoDoTema = function () {
    var alvo = q("[data-hk-tema-estado]");
    if (!alvo) return;
    var html = document.documentElement;
    alvo.textContent = "theme   // \"" + (html.dataset.theme || "dark") + "\"\ndensity // \"" + (html.dataset.density || "comfortable") + "\"";
    var botoes = Array.prototype.slice.call(raiz.querySelectorAll("[data-hk-densidade]"));
    marcar(botoes, botoes.find(function (b) { return b.dataset.hkDensidade === (html.dataset.density || "comfortable"); }));
  };
  new MutationObserver(estadoDoTema).observe(document.documentElement, {attributes: true, attributeFilter: ["data-theme", "data-density"]});
  estadoDoTema();

  raiz.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.hkAviso) {
      if (b.dataset.hkAviso === "promise") ponte({promise: {loading: "Uploading…", success: "Uploaded", error: "Upload failed"}});
      else ponte({toast: AVISOS[b.dataset.hkAviso]});
    } else if (b.hasAttribute("data-hk-lateral-foco")) lateral(true);
    else if (b.hasAttribute("data-hk-lateral-alterna")) lateral(!recolhida);
    else if (b.hasAttribute("data-hk-tema")) ponte({toggleTheme: true});
    else if (b.dataset.hkDensidade) ponte({density: b.dataset.hkDensidade});
    else if (b.dataset.hkSprite) {
      marcar(Array.prototype.slice.call(raiz.querySelectorAll("[data-hk-sprite]")), b);
      var u = b.dataset.hkSprite;
      q("[data-hk-sprite-uso]").textContent = "<Icon name=\"plus\"/> draws\n<use href=\"" + u + "#plus\"/>";
      q("[data-hk-sprite-valor]").textContent = "useSpriteUrl()  // \"" + u + "\"";
    }
  });

  // O dicionário: a frase escrita no campo é a que a lista vazia diz.
  var frase = q("[data-hk-frase]");
  if (frase) frase.addEventListener("input", function () {
    var t = frase.value || "No results";
    q("[data-hk-frase-mostra]").textContent = t;
    q("[data-hk-frase-codigo]").textContent = "<AureaProvider strings={{comboboxEmpty: " + JSON.stringify(t) + "}}>";
  });
})();

/* site-b/js/icons.js */
// ICONS (site B): a mesa de experimentar — o nome (um ladrilho por vez), o peso e o tamanho trocam o desenho grande, o
// `Icon` no tamanho de verdade e a linha de código — e a chave "Home / Alerts / Settings" (a escolhida fica cheia sozinha).
(function () {
  var D = window.AureaDocsB;
  var mesa = document.querySelector(".icons-mesa");
  if (!D || !mesa) return;
  var PX = {sm: 16, md: 20, lg: 24, xl: 32};
  var estado = {nome: "house", peso: "regular", tamanho: "md"};
  var grande = mesa.querySelector(".icons-grande use");
  var real = mesa.querySelector(".icons-real .icon");
  var px = mesa.querySelector(".icons-px");
  var linha = mesa.querySelector(".icons-linha code");
  function desenhar() {
    var id = "#i-" + estado.nome + (estado.peso === "fill" ? "-fill" : "");
    if (grande) grande.setAttribute("href", id);
    if (real) {
      real.querySelector("use").setAttribute("href", id);
      real.setAttribute("class", "icon" + (estado.tamanho === "md" ? "" : " icon-" + estado.tamanho));
    }
    if (px) px.textContent = PX[estado.tamanho] + "px";
    // O arquivo inteiro, como a página o monta (`icons.mjs`, AUR-010): o import, a função e a peça.
    if (linha) linha.textContent = "import {Icon} from \"@aurea-uds/react\";\n\nexport function Example() {\n  return <Icon name=\"" +
      estado.nome + "\"" + (estado.peso === "fill" ? " weight=\"fill\"" : "") + " size=\"" + estado.tamanho + "\" />;\n}";
  }
  D.grupoDeBotoes(mesa.querySelector(".icons-grade"), function (ligados) {
    if (ligados[0]) { estado.nome = ligados[0].querySelector(".icons-ladrilho-dentro > span").textContent; desenhar(); }
  }, true);
  var chaves = mesa.querySelectorAll(".icons-escolhas .segmented");
  if (chaves[0]) D.escolha(chaves[0], function (v) { estado.peso = v; desenhar(); });
  if (chaves[1]) D.escolha(chaves[1], function (v) { estado.tamanho = v; desenhar(); });
  var abas = document.querySelector(".icons-abas .segmented");
  if (abas) D.escolha(abas);
})();

/* site-b/js/llms-txt.js */
// A PÁGINA "LLMs.txt" DO SITE B (02/11/2026, o grupo 5): o arquivo escolhido mostra o começo dele; a página escolhida
// troca o endereço; o jeito de ler troca a resposta. E os TAMANHOS: a página publicada lê os três arquivos e escreve o
// tamanho de cada um (o do llms-full.txt só existe depois de montadas as páginas). Só age na página que tem os cartões.
(function () {
  var cartoes = document.querySelector("[data-llms-arquivos]");
  if (!cartoes) return;

  function mostrar(atributo, valor) {
    document.querySelectorAll("[" + atributo + "]").forEach(function (el) {
      if (el.tagName === "BUTTON" || el.tagName === "SPAN") return;
      el.hidden = el.getAttribute(atributo) !== valor;
    });
  }
  cartoes.addEventListener("change", function (e) {
    if (e.target && e.target.type === "radio") mostrar("data-llms-espiada", e.target.value);
  });

  // Os botões de ligar (as páginas, o jeito de ler): um ligado por vez.
  function ligar(grupo, botao) {
    grupo.querySelectorAll("button[data-valor]").forEach(function (b) {
      var sim = b === botao;
      b.setAttribute("aria-pressed", sim ? "true" : "false");
      b.classList.toggle("active", sim && grupo.classList.contains("segmented"));
      if (sim) b.setAttribute("data-pressed", ""); else b.removeAttribute("data-pressed");
    });
  }
  var paginas = document.querySelector("[data-llms-paginas]");
  if (paginas) paginas.addEventListener("click", function (e) {
    var botao = e.target.closest("button[data-valor]");
    if (!botao) return;
    ligar(paginas, botao);
    document.querySelectorAll("[data-llms-pagina]").forEach(function (s) { s.textContent = botao.getAttribute("data-valor"); });
  });
  var uso = document.querySelector('[data-g5-chave="llms-uso"]');
  if (uso) uso.addEventListener("click", function (e) {
    var botao = e.target.closest("button[data-valor]");
    if (!botao) return;
    ligar(uso, botao);
    mostrar("data-llms-uso", botao.getAttribute("data-valor"));
  });

  // Os tamanhos, lidos dos arquivos de verdade (KB de 1000 bytes e as linhas, como a montagem conta).
  if (location.protocol === "file:" || !window.fetch) return;
  var nomes = {llms: "llms.txt", full: "llms-full.txt", agents: "aurea-agents.md"};
  Object.keys(nomes).forEach(function (chave) {
    fetch(new URL("./" + nomes[chave], location.href).href).then(function (r) { return r.ok ? r.text() : null; }).then(function (texto) {
      if (texto == null) return;
      var bytes = new TextEncoder().encode(texto).length, k = bytes / 1000;
      var linhas = texto.replace(/\n$/, "").split("\n").length;
      var rotulo = (k < 10 ? k.toFixed(1) : Math.round(k)) + " KB · " + linhas.toLocaleString("en-US") + " lines";
      document.querySelectorAll('[data-llms-tamanho="' + chave + '"]').forEach(function (el) { el.textContent = rotulo; });
    }, function () {});
  });
})();

/* site-b/js/mascote.js */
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

/* site-b/js/quick-start.js */
// A QUICK START DO SITE B (02/11/2026): o alvo (Web | React Native) mostra os passos dele; o gerenciador muda o comando
// de instalar; o "Mark as done" pinta o círculo do passo, a parte da barra "Your setup" e as contagens. Sem este script, a
// página mostra a Web com o pnpm, e nada marcado.
(() => {
  const pagina = document.querySelector('[data-gs-pagina="quick-start"]');
  if (!pagina) return;
  const ADD = {pnpm: "pnpm add ", npm: "npm install ", yarn: "yarn add ", bun: "bun add "};
  const PASSOS = {web: ["install", "styles", "provider", "icons", "first", "theme"], native: ["install", "setup", "pickers"]};
  const estado = {alvo: "web", pm: "pnpm", feitos: {web: new Set(), native: new Set()}};
  const aplicar = () => {
    const alvo = estado.alvo, feitos = estado.feitos[alvo], passos = PASSOS[alvo];
    pagina.querySelectorAll("[data-qs-plataforma]").forEach(el => {
      const p = el.dataset.qsPlataforma;
      el.hidden = p !== "both" && p !== alvo;
    });
    pagina.querySelectorAll("[data-qs-setup]").forEach(el => { el.hidden = el.dataset.qsSetup !== alvo; });
    // O comando de instalar, no bloco e na peça que flutua.
    const caixa = pagina.querySelector("[data-qs-instalar]");
    const codigo = caixa && caixa.querySelector("code");
    if (codigo) codigo.textContent = ADD[estado.pm] + caixa.dataset[alvo];
    document.querySelectorAll("[data-qs-comando]").forEach(el => {
      el.textContent = ADD[estado.pm] + (alvo === "web" ? "@aurea-uds/react" : "@aurea-uds/native");
    });
    // Os passos: a caixa, o rótulo ("Mark as done" → "Done") e o círculo do número.
    pagina.querySelectorAll("section[data-gs-sec]").forEach(sec => {
      const caixaDoPasso = sec.querySelector(".qs-feito input");
      if (!caixaDoPasso) return;
      const feito = feitos.has(sec.dataset.gsSec);
      caixaDoPasso.checked = feito;
      const rotulo = caixaDoPasso.closest("label").lastElementChild;
      if (rotulo) rotulo.textContent = feito ? "Done" : "Mark as done";
      const n = sec.querySelector("[data-qs-n]");
      if (n) n.toggleAttribute("data-feito", feito);
    });
    // A barra do alvo: a parte verde quando feita, e o nome dela diz "done" ao leitor de tela.
    const barra = pagina.querySelector(`[data-qs-setup="${alvo}"]`);
    if (barra) {
      barra.querySelectorAll(".step").forEach((parte, i) => {
        const feito = feitos.has(passos[i]);
        parte.classList.toggle("step-done", feito);
        const nome = parte.querySelector(".sr-only");
        if (nome) {
          nome.dataset.nome = nome.dataset.nome || nome.textContent;
          nome.textContent = nome.dataset.nome + (feito ? ", done" : "");
        }
      });
      const conta = barra.querySelector(".stepper-bar-count");
      const n = passos.filter(p => feitos.has(p)).length;
      if (conta) conta.textContent = n + " of " + passos.length + " done";
    }
    document.querySelectorAll("[data-qs-feitos]").forEach(el => { el.textContent = passos.filter(p => feitos.has(p)).length; });
    document.querySelectorAll("[data-qs-total]").forEach(el => { el.textContent = passos.length; });
    if (window.gsIndice) window.gsIndice();
  };
  pagina.addEventListener("change", e => {
    const t = e.target;
    if (t.name === "qs-alvo") { estado.alvo = t.value; aplicar(); }
    else if (t.closest(".qs-feito")) {
      const id = t.closest("section[data-gs-sec]").dataset.gsSec;
      const feitos = estado.feitos[estado.alvo];
      if (t.checked) feitos.add(id); else feitos.delete(id);
      aplicar();
    }
  });

  // O Victor, 02/11/2026: escolher o gerenciador lá em cima não dizia nada — o comando que muda fica embaixo. Agora a página
  // desce até ele (suave, menos com o "reduzir movimento" do sistema). Só no clique: o evento "gs-chave" sai da pessoa.
  const descerAte = el => { if (el) el.scrollIntoView({block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"}); };
  pagina.addEventListener("gs-chave", e => {
    if (e.detail.nome !== "qs-pm") return;
    estado.pm = e.detail.valor;
    aplicar();
    descerAte(pagina.querySelector('[data-gs-sec="install"]'));
  });
  // Quem chega por um endereço de uma seção do React Native (o "#react-native" da Frameworks) vê o alvo dele.
  const alvoDoEndereco = () => {
    const el = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!el || !el.closest('[data-qs-plataforma="native"]')) return;
    estado.alvo = "native";
    const radio = pagina.querySelector('input[name="qs-alvo"][value="native"]');
    if (radio) radio.checked = true;
    aplicar();
    el.scrollIntoView();
  };
  aplicar();
  alvoDoEndereco();
  addEventListener("hashchange", alvoDoEndereco);
})();

/* site-b/js/roadmap.js */
// A ROADMAP DO SITE B (02/11/2026): cada etapa do caminho («Before 1.0») escolhe o que o quadro de baixo explica;
// Previous e Next andam pelas seis, em roda. Sem este script, o quadro mostra a primeira.
(() => {
  const pagina = document.querySelector('[data-gs-pagina="roadmap"]');
  if (!pagina) return;
  const etapas = [...pagina.querySelectorAll(".stepper-path .step")];
  const textos = [...pagina.querySelectorAll("[data-rm-texto]")];
  const numero = pagina.querySelector("[data-rm-numero]");
  if (!etapas.length || etapas.length !== textos.length) return;
  let atual = 0;
  const escolher = n => {
    atual = (n + etapas.length) % etapas.length;
    etapas.forEach((e, i) => {
      const sim = i === atual;
      e.classList.toggle("step-active", sim);
      if (sim) e.setAttribute("aria-current", "step"); else e.removeAttribute("aria-current");
    });
    textos.forEach((t, i) => { t.hidden = i !== atual; });
    if (numero) numero.textContent = String(atual + 1).padStart(2, "0");
  };
  pagina.addEventListener("click", e => {
    const gatilho = e.target.closest(".stepper-path .step .step-trigger");
    if (gatilho) { escolher(etapas.indexOf(gatilho.closest(".step"))); return; }
    const ir = e.target.closest("[data-rm-ir]");
    if (ir) escolher(atual + Number(ir.dataset.rmIr));
  });
})();

/* site-b/js/rtl.js */
// A PÁGINA "RTL" DO SITE B (02/11/2026, o grupo 5): a chave ltr | rtl troca o `dir` da caixa que espelha. Só age na
// página que tem a caixa.
(function () {
  var caixa = document.querySelector("[data-rtl-caixa]");
  var chave = document.querySelector('[data-g5-chave="rtl-sentido"]');
  if (!caixa || !chave) return;
  var nome = document.querySelector("[data-rtl-sentido]");
  chave.addEventListener("click", function (e) {
    var botao = e.target.closest("button[data-valor]");
    if (!botao) return;
    var sentido = botao.getAttribute("data-valor");
    chave.querySelectorAll("button[data-valor]").forEach(function (b) {
      var ligado = b === botao;
      b.classList.toggle("active", ligado);
      b.setAttribute("aria-pressed", ligado ? "true" : "false");
    });
    caixa.setAttribute("dir", sentido);
    if (nome) nome.textContent = sentido;
  });
})();

/* site-b/js/showcase.js */
// A SHOWCASE DO SITE B (02/11/2026): a ÁREA escolhida na miniatura (clique, ou o mouse por cima) liga só ela e troca o
// painel ao lado; o botão "See it in light" troca o tema pela chave do topo. Sem este script, o painel mostra o topo.
(() => {
  const pagina = document.querySelector('[data-gs-pagina="showcase"]');
  if (!pagina) return;
  let partes = [];
  try { partes = JSON.parse(document.getElementById("sc-partes").textContent); } catch (e) { return; }
  // O Toggle não repassa atributos "data-": a parte sai da classe "sc-area-<parte>".
  const areas = [...pagina.querySelectorAll(".sc-area")];
  const parteDe = a => (a.className.match(/sc-area-([a-z]+)/) || [])[1];
  const campo = nome => pagina.querySelector(`[data-sc-campo="${nome}"]`);
  const escolher = chave => {
    const parte = partes.find(p => p[0] === chave);
    if (!parte) return;
    areas.forEach(a => { const sim = parteDe(a) === chave; a.setAttribute("aria-pressed", sim ? "true" : "false"); a.toggleAttribute("data-pressed", sim); });
    const [, nome, peca, frase, href] = parte;
    if (campo("nome")) campo("nome").textContent = nome;
    if (campo("peca")) campo("peca").textContent = peca;
    if (campo("frase")) campo("frase").textContent = frase;
    if (campo("href")) campo("href").setAttribute("href", href);
  };
  areas.forEach(a => {
    a.addEventListener("click", () => escolher(parteDe(a)));
    a.addEventListener("mouseenter", () => escolher(parteDe(a)));
  });
  escolher("header");
  // O TEMA: pela chave de três posições do topo (que grava a escolha); sem ela, direto no <html>.
  const botao = pagina.querySelector("[data-sc-tema]");
  if (!botao) return;
  const rotulo = () => { botao.textContent = document.documentElement.dataset.theme === "light" ? "See it in dark" : "See it in light"; };
  botao.addEventListener("click", () => {
    const alvo = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    const opcao = [...document.querySelectorAll(".theme-switch-option, .theme-switch [role='radio'], .theme-switch button")]
      .find(b => (b.getAttribute("aria-label") || b.textContent || "").trim().toLowerCase() === alvo);
    if (opcao) opcao.click(); else document.documentElement.dataset.theme = alvo;
  });
  new MutationObserver(rotulo).observe(document.documentElement, {attributes: true, attributeFilter: ["data-theme"]});
  rotulo();
})();

/* site-b/js/styling.js */
// STYLING (site B): a chave das camadas, o `Toggle` "Autosave" e a régua da largura.
(function () {
  var D = window.AureaDocsB;
  if (!D || !document.querySelector(".styling-camadas")) return;

  // "Does your app use layers too?": "No" mostra a regra solta; "Yes", a ordem das camadas.
  var chave = document.querySelector(".styling-camadas .segmented");
  var voce = document.querySelector(".styling-voce");
  if (chave) D.escolha(chave, function (v) {
    document.querySelectorAll("[data-camadas]").forEach(function (p) { p.hidden = p.getAttribute("data-camadas") !== v; });
    if (voce) voce.textContent = v === "yes" ? "@layer app (declared after aurea)" : "your CSS, outside any layer";
  });

  // O `Toggle`: a marcação ao lado mostra o `data-pressed` quando ele está ligado.
  var estado = document.querySelector(".styling-estado");
  var botao = estado && estado.querySelector(".toggle");
  var atributo = estado && estado.querySelector(".styling-atributo");
  if (botao && atributo) D.aperta(botao, function (sim) { atributo.textContent = sim ? " data-pressed" : ""; });

  // A régua: a largura escolhida acende os degraus até ela, e o botão fica "lg" do `md` (768) para cima.
  var regua = document.querySelector(".styling-regua");
  if (!regua) return;
  var largura = regua.querySelector(".styling-largura");
  var degraus = regua.querySelectorAll(".styling-degrau-vw");
  var salvar = regua.querySelector(".styling-salvar .btn");
  var explica = regua.querySelector(".styling-explica");
  var deslizante = regua.querySelector(".slider");
  if (deslizante) D.deslizante(deslizante, function (v) {
    largura.textContent = v + "px";
    degraus.forEach(function (d) {
      var sim = v >= +d.getAttribute("data-px");
      d.classList.toggle("badge-primary", sim);
      d.classList.toggle("badge-solid", sim);
    });
    var grande = v >= 768;
    if (salvar) { salvar.classList.toggle("btn-lg", grande); salvar.classList.toggle("btn-sm", !grande); }
    if (explica) explica.textContent = grande ? "md applies (768px or wider) → size \"lg\"" : "below md → base, size \"sm\"";
  });
})();

/* site-b/js/theming.js */
// A THEMING DO SITE B (02/11/2026): o laboratório põe os três atributos na prévia (tema, densidade e marca) e escreve a
// linha do html; os botões de marca do laboratório e os cartões das marcas são a mesma escolha. Sem este script, a prévia
// fica no claro, confortável, na Aurea Gold (como o desenho).
(() => {
  const pagina = document.querySelector('[data-gs-pagina="theming"]');
  if (!pagina) return;
  const previa = pagina.querySelector("[data-th-previa]");
  const estado = {tema: "light", densidade: "comfortable", marca: "gold"};
  // A altura do controle em cada densidade (o --control-h-md de cada uma), como a barra da prévia do desenho.
  const ALTURA = {compact: 32, comfortable: 36, spacious: 40};
  const nomeDa = id => "Aurea " + id.charAt(0).toUpperCase() + id.slice(1);
  const aplicar = () => {
    if (!previa) return;
    previa.dataset.theme = estado.tema;
    previa.dataset.density = estado.densidade;
    if (estado.marca === "gold") delete previa.dataset.brand; else previa.dataset.brand = estado.marca;
    previa.querySelector("[data-th-rotulo]").textContent = nomeDa(estado.marca) + " · " + estado.tema;
    previa.querySelector("[data-th-dens]").textContent = estado.densidade + " · control " + ALTURA[estado.densidade] + "px";
    const nota = previa.querySelector("[data-th-ember]");
    if (nota) nota.hidden = estado.marca !== "ember";
    const marca = estado.marca === "gold" ? "" : ' data-brand="' + estado.marca + '"';
    const linha = "<html" + marca + ' data-theme="' + estado.tema + '" data-density="' + estado.densidade + '">';
    pagina.querySelectorAll("[data-th-linha]").forEach(el => { el.textContent = linha; });
    pagina.querySelectorAll("[data-th-copiar]").forEach(el => { el.dataset.copiar = linha; });
    document.querySelectorAll("[data-th-curto]").forEach(el => {
      el.textContent = estado.marca === "gold" ? 'data-theme="' + estado.tema + '"' : 'data-brand="' + estado.marca + '"';
    });
    pagina.querySelectorAll("[data-th-marca]").forEach(b => {
      const sim = b.dataset.thMarca === estado.marca;
      b.setAttribute("aria-pressed", sim ? "true" : "false");
      b.toggleAttribute("data-pressed", sim);
    });
    const radio = pagina.querySelector('input[name="th-marca"][value="' + estado.marca + '"]');
    if (radio && !radio.checked) radio.checked = true;
  };
  pagina.addEventListener("gs-chave", e => {
    if (e.detail.nome === "th-tema") estado.tema = e.detail.valor;
    else if (e.detail.nome === "th-densidade") estado.densidade = e.detail.valor;
    else return;
    aplicar();
  });
  pagina.addEventListener("click", e => {
    const botao = e.target.closest("[data-th-marca]");
    if (!botao) return;
    estado.marca = botao.dataset.thMarca;
    aplicar();
  });
  pagina.addEventListener("change", e => {
    if (e.target.name !== "th-marca") return;
    estado.marca = e.target.value;
    aplicar();
  });
  aplicar();
})();

/* site-b/js/tokens.js */
// A PÁGINA "TOKENS" DO SITE B: o valor de cada token lido do CSS na hora (no tema de "Values for"), copiar ao apertar, achar
// pelo nome, a densidade das alturas e o "Play" do movimento. Só age na página dela (o `[data-tokens]`).
(function () {
  var raiz = document.querySelector("[data-tokens]");
  if (!raiz) return;
  var escopo = raiz.querySelector("[data-tk-escopo]");
  var estado = raiz.querySelector("[data-tk-estado]");
  var todos = function (s, de) { return Array.prototype.slice.call((de || raiz).querySelectorAll(s)); };

  // O valor: o que o CSS resolve para a variável, no elemento (o tema e a densidade do escopo valem).
  function valores() {
    // Lê tudo e só depois escreve: escrever no meio faz o navegador recalcular a página inteira a cada leitura.
    var lidos = todos("[data-tk-valor]").map(function (v) {
      return [v, getComputedStyle(v).getPropertyValue("--" + v.dataset.tkValor).trim().replace(/\s+/g, " ")];
    });
    lidos.forEach(function (par) { par[0].textContent = par[1]; });
  }

  // "Values for": o tema das amostras, sem trocar o da página. Abre no tema da página.
  function tema(t) {
    escopo.setAttribute("data-theme", t);
    todos("[data-tk-tema]").forEach(function (b) { var on = b.dataset.tkTema === t; b.setAttribute("aria-pressed", on ? "true" : "false"); b.classList.toggle("active", on); });
    valores();
  }
  // Até alguém escolher, as amostras seguem o tema da página (e a troca dele).
  var escolhido = false;
  var daPagina = function () { return document.documentElement.dataset.theme === "light" ? "light" : "dark"; };
  tema(daPagina());
  new MutationObserver(function () { if (!escolhido) tema(daPagina()); })
    .observe(document.documentElement, {attributes: true, attributeFilter: ["data-theme"]});

  // A densidade escolhida: pelos três botões ou, em tela estreita, pelo `Select` (19/11/2026) — os dois ficam iguais.
  var densidade = function (d) {
    raiz.querySelector("[data-tk-densidade-escopo]").setAttribute("data-density", d);
    todos("[data-tk-densidade]").forEach(function (x) { var on = x.dataset.tkDensidade === d; x.setAttribute("aria-pressed", on ? "true" : "false"); x.classList.toggle("active", on); });
    var sel = raiz.querySelector("[data-tk-densidade-select]");
    if (sel && sel.value !== d) sel.value = d;
    valores();
  };
  raiz.addEventListener("change", function (e) {
    if (e.target.matches && e.target.matches("[data-tk-densidade-select]")) densidade(e.target.value);
  });

  raiz.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b || !raiz.contains(b)) return;
    if (b.dataset.tkTema) { escolhido = true; tema(b.dataset.tkTema); return; }
    if (b.dataset.tkDensidade) { densidade(b.dataset.tkDensidade); return; }
    if (b.dataset.tkPlay) {
      var bola = raiz.querySelector('[data-tk-mov="' + b.dataset.tkPlay + '"]');
      var nome = b.dataset.tkPlay;
      var ehTempo = nome.indexOf("duration") === 0;
      bola.style.transition = "none";
      bola.classList.remove("tk-bola-fim");
      void bola.offsetWidth;
      bola.style.transition = "inset-inline-start " + (ehTempo ? "var(--" + nome + ")" : "var(--duration-slow)") + " " + (ehTempo ? "var(--ease-standard)" : "var(--" + nome + ")");
      bola.classList.add("tk-bola-fim");
      return;
    }
    if (b.hasAttribute("data-tk-limpar")) { var campo = busca(); if (campo) { campo.value = ""; achar(); campo.focus(); } return; }
    var texto = b.dataset.tk ? "var(--" + b.dataset.tk + ")" : b.dataset.tkCopia;
    if (!texto) return;
    var feito = function () { estado.textContent = "Copied " + texto; };
    if (navigator.clipboard) navigator.clipboard.writeText(texto).then(feito, function () { estado.textContent = texto; });
    else estado.textContent = texto;
  });

  // Achar pelo nome: some o que não casa, e a parte que ficou vazia; nada casou, o vazio com o "Clear the search".
  // E O FILTRO DA LATERAL ("By $type", S-01, 05/11/2026): só os tokens do `$type` escolhido (`data-tk-tipo`), junto da busca.
  var filtro = "all";
  function busca() { var c = raiz.querySelector("[data-tk-busca]"); return c && (c.matches("input") ? c : c.querySelector("input")); }
  function achar() {
    var t = (busca().value || "").trim().toLowerCase(), nomes = {};
    var itens = todos("[data-tk], [data-tk-copia]").filter(function (el) { return !el.closest(".tk-ferramentas"); });
    itens.forEach(function (el) {
      var nome = (el.dataset.tk || el.dataset.tkCopia || "") + " " + el.textContent;
      var mostra = (!t || nome.toLowerCase().indexOf(t) >= 0) && (filtro === "all" || el.dataset.tkTipo === filtro);
      var alvo = el.closest(".tk-mov, tr") || el;
      alvo.hidden = !mostra;
      // O mesmo nome aparece na sua parte e na lista completa: conta uma vez.
      if (mostra) nomes[el.dataset.tk || el.dataset.tkCopia] = true;
    });
    var achados = Object.keys(nomes).length;
    todos("[data-tk-sec]").forEach(function (s) {
      s.hidden = (!!t || filtro !== "all") && !todos("[data-tk], [data-tk-copia]", s).some(function (el) { return !(el.closest(".tk-mov, tr") || el).hidden; });
    });
    var vazio = raiz.querySelector("[data-tk-vazio]");
    vazio.hidden = achados > 0;
    if (!achados) raiz.querySelector("[data-tk-vazio-titulo]").textContent = t ? "No token called “" + t + "”" : "No " + filtro + " token";
    var tipo = filtro === "all" ? "" : " of $type " + filtro;
    estado.textContent = t ? achados + (achados === 1 ? " token" : " tokens") + tipo + " match “" + t + "”."
      : filtro !== "all" ? achados + (achados === 1 ? " token" : " tokens") + tipo + "." : "Press any token to copy it.";
  }
  document.addEventListener("site-filtro", function (e) { filtro = e.detail || "all"; achar(); });
  var doEndereco = /^#filtro\/(.+)$/.exec(location.hash);
  if (doEndereco) { filtro = decodeURIComponent(doEndereco[1]); achar(); }
  var campo = busca();
  if (campo) {
    campo.addEventListener("input", achar);
    campo.addEventListener("keydown", function (e) { if (e.key === "Escape") { campo.value = ""; achar(); } });
  }
})();
