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
