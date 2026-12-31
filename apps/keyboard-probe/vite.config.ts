import {defineConfig} from "vite";
import react from "@vitejs/plugin-react";

// Mesma configuração do `proof-client`, e pelas mesmas duas razões: `base: "./"` porque o
// servidor do Playwright serve a RAIZ do repositório, e `outDir: "out"` porque `dist/` aqui é
// saída commitada e gateada — esta é descartável e está no .gitignore.
export default defineConfig({
  plugins: [react()],
  base: "./",
  // Três páginas: o banco de teclado; desde 03/10/2026 (AN-01), o da moldura (`shell.html`); e desde
  // 04/10/2026 (Lote H), o da conversa, da galeria e da árvore (`lote-h.html`); desde 10/10/2026
  // (ADR-0064), o do mapa de rede (`rede.html`); e desde a rodada 2 (ADR-0065), o do mapa que se arruma
  // (`rede2.html`); e desde 17/10/2026 (MNT-27), o das faixas (`rede4.html`); e desde 19/10/2026 (lote U), o do aviso de
  // cookies, da abertura e do Chip (`lote-u.html`); e desde 21/10/2026 (MNT-31), o da legenda e do minimapa (`rede5.html`);
  // e desde 25/10/2026 (o bloco 2), o da lateral: as quinze laterais, o item atual e a lateral solta (`lateral.html`); e
  // desde 27/10/2026 (as cores, passo A — ADR-0083), o da paleta: as peças que a paleta da 1.0 toca (`paleta.html`).
  // E o dos estilos (o passo B — ADR-0084): as peças em todos os estilos novos (`estilos.html`). E desde 30/10/2026 (MNT-36,
  // ADR-0087), o da lateral de contraste, com o botão de recolher do shell (`contraste.html`). E o da ponta da barra de cima
  // (MNT-37): o `topbarActions` com a chave de tema (`ponta.html`). E o das tabelas (MNT-38, S-10, S-02, 05/11/2026): a linha
  // entre as fileiras, o cabeçalho preso à página e o título dentro da moldura (`tabelas.html`). E o do bloco 3 (ADR-0090): o alto contraste e o texto grande (`acessibilidade.html`).
  // E desde 05/11/2026 (S-04 e S-05), o do movimento: o escolhido que desliza, os menus que entram e o arrasto que anda
  // (`movimento.html`, com `?tema=dark&marca=ember&reduzir=1`). E desde 26/11/2026 (lote 108), o da marca na trilha com
  // painel: o hoje e a proposta lado a lado, nas 13 marcas e nos dois temas (`marca.html`). E desde 29/11/2026 (lote 124,
  // ADR-0096), o das peças com vida: o botão que se transforma, segurar, os números, o slider elástico e o tema (`vida.html`).
  // E desde 02/12/2026 (lote 136), o da navegação com vida: as abas, as páginas, as etapas, a trilha, a busca e a lateral
  // (`navegacao.html`). E desde 03/12/2026 (lote 137), o do que abre por cima: o menu, o ícone, a janela, a janelinha, a dica,
  // a barra, o esqueleto, o estado vazio, o sino e o encaixe do botão (`abre-por-cima.html`). E, no mesmo dia (lote 138a), o
  // do conteúdo com vida: o selo, o retrato, o grupo, o cartão, o carrossel, o player, a conversa, o código recolhido e a
  // galeria (`conteudo.html`). E o das listas com vida (lote 140): o Select, o Combobox, o MultiCombobox e a ListBox
  // (`listas.html`). E o dos botões e da navegação com vida (lote 149): o botão que se transforma, o sino, o tema, o menu
  // que vira folha, a trilha, a busca, a lateral, as páginas, as etapas, o topo que reage à rolagem e o índice
  // (`botoes-navegacao.html`). E o dos avisos e das janelas com vida (lote 150) (`avisos-janelas.html`). E o dos campos de escolha com vida (lote 148): o rádio, as
  // etiquetas, a data, o intervalo, a cor, o slider e o selo do segmento (`escolha.html`). E desde 27/12/2026, o da mídia quando o endereço muda: o tocador e as fotos (`midia.html`).
  build: {outDir: "out", emptyOutDir: true, rollupOptions: {input: {index: "index.html", shell: "shell.html", "lote-h": "lote-h.html", rede: "rede.html", rede2: "rede2.html", rede3: "rede3.html", rede4: "rede4.html", rede5: "rede5.html", "lote-u": "lote-u.html", lateral: "lateral.html", paleta: "paleta.html", estilos: "estilos.html", contraste: "contraste.html", ponta: "ponta.html", tabelas: "tabelas.html", acessibilidade: "acessibilidade.html", movimento: "movimento.html", independentes: "independentes.html", toque: "toque.html", marca: "marca.html", vida: "vida.html", navegacao: "navegacao.html", "abre-por-cima": "abre-por-cima.html", conteudo: "conteudo.html", dados: "dados.html", agentes: "agentes.html", listas: "listas.html", "botoes-navegacao": "botoes-navegacao.html", "avisos-janelas": "avisos-janelas.html", escolha: "escolha.html", midia: "midia.html",
    "grade-teclado": "grade-teclado.html",
    datas: "datas.html",
    formulario: "formulario.html",
    opcoes: "opcoes.html",
    ocupado: "ocupado.html",
    combobox: "combobox.html",
    "pecas-leva7": "pecas-leva7.html",
    "leva8-g": "leva8-g.html"}}},
});
