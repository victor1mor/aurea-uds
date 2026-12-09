# ADR-0097 — O padrão novo do `AppShell`

- **Data:** 09/12/2026
- **Estado:** aceita · lote 156 (branch `claude/lote-156-appshell-padrao-c9bca1`), só a web (o nativo não tem `AppShell` nem
  `Sidebar`). O Victor viu a bancada funcional — um app de exemplo inteiro, com a peça de verdade, em sete opções, no claro e no
  escuro, na Gold e na Ember, aberta e recolhida, no computador e no celular — e escolheu: *"B aprovado"*, com a moldura
  alinhada, a lateral consertada na peça e o selo do sino no jeito de peça redonda.
- **Origem:** o pedido do Victor (09/12/2026): *"gostaria de mudar para padrão ser o sidebar fixo e vir ja com recolher lateral e
  o topo ja acompanhar mudao de modo escuro e claro"*, com a dúvida sobre a linha embaixo da barra. Antes da 1.0, porque na
  1.0 as peças ficam congeladas (ADR-0095).

## O que se mediu

- **Hoje (a 0.111.0):** sem props, o arranjo `app` — a barra de cima atravessando a tela, flutuante, com a marca; a lateral
  embaixo; sem botão de recolher; sem chave de tema; sem linha.
- **A maioria** (20 referências, a conta com a fonte de cada linha fora do repositório, no plano do lote): a lateral do alto até
  embaixo em 12 de 20; o botão de recolher na barra de cima em 7 de 13 (nos apps, no topo da lateral); a linha embaixo da barra
  em 13 de 15; a chave de tema sem maioria (as bibliotecas não a trazem; os apps a põem no menu da pessoa); recolhida, some em 9
  de 16, quase empate.
- **A escolha do Victor foi a B**: a da maioria, menos a linha (a Aurea é "sem linha", ADR-0072), e com a chave de tema na barra.
- **Três desalinhamentos da moldura**, medidos a 1280 × 663 no arranjo `"sidebar"`: o centro da marca a 38 e o da barra a 28;
  a barra com 20 de recuo e o cartão do conteúdo com 16; no celular, a trilha descia para uma segunda linha, no meio.

## A regra

1. **Sem prop do arranjo, `layout="sidebar"`**: a lateral do alto até embaixo, com a marca no topo dela. Sem nada para a lateral
   (nem `navItems`, nem `navigation`, nem `sidebarFooter`), o padrão continua `"app"`, sem lateral (o SYL-01).
2. **No `"sidebar"`, a lateral de canto** (`sidebarVariant` padrão `"flush"`). A flutuante continua: `sidebarVariant="floating"`.
3. **O botão de recolher já vem** (`sidebarCollapsible` padrão ligado, a trilha de ícones), menos no `"docs"` e quando o app
   controla o `sidebarCollapsed` com o botão dele (o AN-01). `false` tira.
4. **A chave de claro e escuro já vem** (`themeToggle`, novo, padrão ligado): a `ThemeToggle` no fim da ponta da barra, depois do
   `topbarActions`. `false` tira — o app que já põe a dele, ou a põe no menu da pessoa.
5. **Sem linha embaixo da barra** (`topbarDivider` continua desligado).
6. **A moldura alinhada** (`aurea.css`, só no `.app-shell-lateral`): o topo da lateral de canto tem a altura da barra (56), com a
   marca no meio; a barra do conteúdo tem o recuo do cartão (16); no celular, a trilha fica na linha da barra.
7. **O site** passa `sidebarCollapsible: false, themeToggle: false` e fica igual.

## Quem cobra

- `tests/unit/appshell-padrao-156.test.tsx` — o padrão (a lateral de canto até o topo, a barra com o botão e a chave, sem linha,
  a trilha), os casos que ficam (sem lateral, `docs`, o controlado), os desligamentos e as três regras da moldura na folha. Com o
  `AppShell` e o CSS da 0.111.0, reprovam 5 de 8 (medido); as 3 que passam cobrem o que continua (os desligamentos, o `docs` e
  o controlado, a flutuante).
- `tests/visual/appshell-ponta-da-barra.spec.ts` — a ponta a 16 da borda (era 20).
- A página Migration ("The AppShell default (0.112.0)"): o que muda na tela e como voltar.
