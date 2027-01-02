# Changelog

Este arquivo existe porque a [ADR-0014](decisions/0014-primeira-versao-publica-0-1-0.md) definiu o
que `0.x` quer dizer aqui: **pode quebrar numa versão do meio, e a quebra sai com aviso — `0.x`
não é licença para quebrar em silêncio.**

Os **sete** pacotes sobem de versão **juntos**: `@aurea-uds/tokens`, `@aurea-uds/core`,
`@aurea-uds/icons`, `@aurea-uds/fonts`, `@aurea-uds/react`, `@aurea-uds/contracts` e
`@aurea-uds/native`. O formato segue o [Keep a Changelog](https://keepachangelog.com); a numeração
segue o [SemVer](https://semver.org), com a ressalva do `0.x` acima.

Nada aqui é palpite: toda contagem deste arquivo foi medida contra o commit publicado, e os comandos
estão em [How this was measured](#how-this-was-measured). As entradas até a `0.6.0` foram escritas
em inglês e ficam como estão: são registro.

---

## [Unreleased]

### O registro da 0.121.1 (01/01/2027)

- **A 0.121.1 publicada** (a seção dela, abaixo); o `released-surface.json` regravado da junção do pedido #227: nenhum componente e
  nenhuma frase novos.
- Não muda nenhum pacote publicado.

### O registro da 0.121.0 (31/12/2026)

- **A 0.121.0 publicada** (a seção dela, abaixo); o `released-surface.json` regravado da junção do pedido #226: nenhum componente novo e
  duas frases novas na web, `sortableMoveUp` e `sortableMoveDown`.
- Não muda nenhum pacote publicado.

### O registro da 0.120.0 (31/12/2026)

- **A 0.120.0 publicada** (a seção dela, abaixo); o `released-surface.json` regravado da junção do pedido #225: nenhum componente novo e
  uma frase nova no nativo, `holdToConfirm`.
- Não muda nenhum pacote publicado.

### O registro da 0.119.0 (30/12/2026)

- **A 0.119.0 publicada** (a seção dela, abaixo); o `released-surface.json` regravado da junção do pedido #224: nenhum componente e
  nenhuma frase novos.
- Não muda nenhum pacote publicado.

### O registro da 0.118.0 (29/12/2026)

- **A 0.118.0 publicada** (a seção dela, abaixo); o `released-surface.json` regravado da junção do pedido #223: nenhum componente e
  nenhuma frase novos.
- Não muda nenhum pacote publicado.

### O registro da 0.117.0 (29/12/2026)

- **A 0.117.0 publicada** (a seção dela, abaixo); o `released-surface.json` regravado da junção do pedido #222: nenhum componente e
  nenhuma frase novos.
- **O `node-forge` na 1.5.0, pelo override** (GHSA-9qhm-wq3j-j774 e GHSA-q5xr-2c22-5qfr, altos): saíram no meio do pedido #222 e
  reprovaram a CI. Só ferramenta (o Expo, pelas `devDependencies` do nativo).
- Não muda nenhum pacote publicado.

### O registro da 0.116.1 e o `plist` corrigido (22/12/2026)

- **A 0.116.1 publicada** (a seção dela, abaixo); o `released-surface.json` regravado da junção do pedido #216: nenhum
  componente e nenhuma frase novos.
- **O `plist` corrigido por override** (GHSA-rwwr-mcmf-whxp, alto): da 3.1.1 à 5.2.2. O alerta reprovou a CI do pedido #216 sem
  nenhuma dependência nossa mudar. Só ferramenta (o Expo, pelas `devDependencies` do nativo); os sete tarballs saíram byte a
  byte iguais.
- Não muda nenhum pacote publicado.

### As dependências de ferramenta: vite e semver (16/12/2026)

- **O `vite` de desenvolvimento sobe de 8.1.6 para 8.4.4** (catálogo, `keyboard-probe` e `proof-client`; o Victor: *"Pode,
  vite 8.4.4"*). Um alerta crítico (GHSA-p4f5-76q4-ffq7, o servidor de desenvolvimento exposto na rede deixa rodar código,
  faixa 8.0.0 a 8.1.6) estava aberto no Dependabot; a 8.1.7 corrige, e a 8.4.4 é a última da linha 8 (medido com
  `npm view`). Só ferramenta: nenhum pacote publicado usa o `vite`. As cinco folhas do site que ele monta
  (`home.js`, `live.js`, `live-motores.js`, `live-nativo.js`, `search.js`) saem regeradas pelo empacotador novo, de 0,3% a
  3,5% menores; as provas de navegador da CI conferem que o site funciona igual.
- **O `semver` corrigido por override** (GHSA-rfgr-cjwv-66j6, moderado): 6.3.2 e 7.8.6, na mesma linha de quem pede (o
  Babel, o Expo, o React Native e o `next` do `proof-server`). Só ferramenta.
- Sobram os três moderados do `css-what`, sem correção compatível (o registro de 14/12/2026 no `pnpm-workspace.yaml`).
- Não muda nenhum pacote publicado.

### O registro da 0.92.0 e da 0.93.0 (01/12/2026)

- **As duas publicadas, cada uma sozinha, pela publicação em etapa** (Brasília, medido no npm): a 0.92.0 em 01/12/2026,
  entre 14:10 e 14:14, da junção do pedido #186 (`a337e528`); a 0.93.0 no mesmo dia, entre 17:24 e 17:25, do #187
  (`db736d5e`). O `released-surface.json` regravado do commit da 0.93.0: nenhum componente novo (162) e nenhuma frase nova,
  na web e no nativo. O CHANGELOG (as duas seções marcadas como publicadas) e o CLAUDE.md (as duas linhas da tabela "O que já
  saiu" e os itens 91 e 92 do "O próximo passo"); as releases `v0.92.0` e `v0.93.0` no GitHub já existiam.
- **As regras novas no CLAUDE.md** (o Victor, 01/12/2026): os lotes grandes por assunto, de 10 a 15 itens com uma bancada só
  (*"Lotes grandes"*), no lugar dos lotes de até 3 horas; a conferência pesada fica com a CI do pedido, e o notebook roda só a
  bancada e os testes do que mudou; e, no §4, a CI acelerada do lote 129 (pedido #188) e a rodada semanal.
- Não muda nenhum pacote publicado.

### O registro da 0.88.0, da 0.89.0, da 0.90.0 e da 0.91.0 (01/12/2026)

- **As quatro publicadas, cada uma sozinha, pela publicação em etapa** (Brasília, medido no npm): a 0.88.0 em 30/11/2026,
  entre 07:43 e 07:44, da junção do pedido #182 (`c974e086`); a 0.89.0 em 30/11, entre 17:33 e 17:34, do #183
  (`e7efaa02`); a 0.90.0 em 01/12, entre 04:58 e 04:59, do #184 (`5fbbf38b`); a 0.91.0 em 01/12, entre 05:54 e 05:55, do
  #185 (`1e010bf0`). O `released-surface.json` regravado do commit da 0.91.0: nenhum nome novo (162 componentes, como na
  0.87.0) e três frases novas na web (`holdToConfirm`, da 0.89.0; `codeBlockLineAdded` e `codeBlockLineRemoved`, da
  0.90.0); nenhuma no nativo. O CHANGELOG (as quatro seções marcadas como publicadas) e o CLAUDE.md (as quatro linhas da
  tabela "O que já saiu" e os itens 87 a 90 do "O próximo passo"); as releases `v0.88.0` a `v0.91.0` no GitHub já existiam.
- Não muda nenhum pacote publicado.

### O registro da 0.87.0 (29/11/2026)

- **A 0.87.0 publicada em 29/11/2026, entre 12:42 e 12:43** (Brasília, medido no npm), pela publicação em etapa, da
  junção do pedido #181 (`5007b8b4`). Leva a 0.86.0, que não saiu sozinha. O `released-surface.json` regravado desse
  commit: nenhum nome novo nem frase nova (162 componentes, como na 0.85.0); o mesmo arquivo ganhou a linha da regravação
  da 0.85.0, que tinha ficado sem ela. O CHANGELOG ([0.86.0] e [0.87.0] publicadas) e o CLAUDE.md (as duas linhas da
  tabela "O que já saiu" e os itens 85 e 86 do "O próximo passo"); a release `v0.87.0` no GitHub já existia.
- Não muda nenhum pacote publicado.

### O site: o modelo da página de peça (o lote 122, 28/11/2026)

- Só o site; nenhum pacote muda. O UDS-A5 (*"Sim, os 5"*, 24/11/2026): a página de peça ganha as sete seções de
  orientação — Anatomy, When to Use, When Not to Use, What to Use Instead, Content, Accessibility e Changes —, na ordem das
  páginas modelo das referências, ainda SEM o texto, que entra depois da 1.0, depois do guia de escrita.
- Até lá, as sete ficam juntas numa seção só, "02 · Guidance", logo depois do "Usage": um cartão por seção, com o que ela
  vai trazer, e o aviso de que o texto chega depois da 1.0. Os números das seções seguintes sobem um. Escolhida pelo Victor
  na bancada, contra a de cada seção no seu lugar, que punha quatro seções vazias antes dos exemplos (*"deixa uma caixa so
  então"*); a página final vista funcionando, ao lado da de hoje, na Gold e na Ember, nos dois temas (*"Pode"*).
- As páginas dos hooks e as do nativo não mudam; o texto que se copia ("Copy Markdown") não leva a seção.
- Prova: `tests/unit/site-orientacao.test.tsx` (toda página de peça tem a seção, no lugar, com as sete na ordem),
  reprovada com o site de antes.

### O site: a lateral (o lote 118, 27/11/2026)

- Só o site; nenhum pacote muda. Cada conserto visto funcionando e aprovado pelo Victor na página de verdade.
- **O filtro da lateral** (Patterns, Blocks, Releases): fora da página da lista, o link leva à lista já filtrada
  (`./patterns.html#filtro/alert`) — antes só mudava o fim do endereço, e nada filtrava.
- **As áreas do site ficam no topo** (*"os itens do topo devem continuar no topo e não ir pra baixo"*): entre 1025 e 1120
  elas desciam para dentro da lateral; agora, onde as abas não cabem, o topo mostra o botão Menu em toda página, como no
  Início.
- **"Tudo alinhado"**: a cápsula do item atual começa onde a chave Web | Native e os outros itens começam (passava 14 e saía
  2 do painel); troca o *"Fundo cresce p/ esquerda"* de 19/11/2026.
- **A lateral de Patterns acompanha a página**: um "All patterns" só no alto; o campo de filtro da lateral sai (a busca do
  meio da lista acha também pelo nome do componente); cada componente com o ícone da ficha na bolinha da cor da família; na
  página de um padrão, o componente aberto com os padrões dele e o atual marcado; a trilha "Patterns / Alert" leva de volta.
- **A lateral de Patterns não rola de lado** (28/11/2026, *"proíbo total essa barra de baixo"*): a coluna dos padrões
  abertos esticava até o nome inteiro do padrão, e a cápsula do escolhido passava da borda (de 188 a 204 das 239 páginas
  de padrão, conforme a largura). Agora a coluna é `minmax(0, 1fr)`, o nome comprido termina em reticências, e a lista é a de um grupo de
  Components: o mesmo recuo, a cápsula do mesmo tamanho (*"não está como a sidebar das outras páginas"*). Nenhuma outra
  área tinha o defeito (varridas as 645 páginas em cinco larguras). Aprovado na bancada (*"Pode, aprovado"*).
- Provas: `tests/visual/site-navegacao.spec.ts` e `tests/visual/lote-089.spec.ts`, cada uma reprovada com o site de antes.

### O registro da 0.83.0 (27/11/2026)

- **A 0.83.0 publicada em 27/11/2026, entre 08:15 e 08:16** (Brasília, medido no npm), pela publicação em etapa, da
  junção do pedido #171 (`69e8c6a6`). O `released-surface.json` regravado desse commit: nenhum nome novo nem frase nova
  (162 componentes, como na 0.82.0). O CHANGELOG ([0.83.0] publicada) e o CLAUDE.md (a linha da tabela "O que já saiu" e
  o item 81 do "O próximo passo"); a release `v0.83.0` no GitHub já existia.
- Não muda nenhum pacote publicado.

### O registro da 0.81.1 e da 0.82.0 (26/11/2026)

- **A 0.81.1 publicada em 25/11/2026, entre 19:21 e 19:22** (Brasília, medido no npm), pela publicação em etapa, da
  junção do pedido #164 (`ffc55433`); **a 0.82.0, em 26/11/2026, entre 18:15 e 18:16**, da junção do pedido #170
  (`189bc36a`). A 0.81.1 não tinha sido registrada; o `released-surface.json` foi regravado direto do commit da 0.82.0,
  que cobre as duas (nenhum nome novo nem frase nova: 162 componentes, como na 0.81.0). O CHANGELOG ([0.81.1] e [0.82.0]
  publicadas); as releases `v0.81.1` e `v0.82.0` no GitHub já existiam. O CLAUDE.md, com o sim do Victor (*"Pode
  registrar"*): as duas linhas da tabela "O que já saiu" e os itens 79 e 80 do "O próximo passo".
- Não muda nenhum pacote publicado.

### O registro da 0.80.0 e da 0.81.0 (25/11/2026)

- **A 0.80.0 publicada em 24/11/2026, entre 18:02 e 18:03** (Brasília, medido no npm), pela publicação em etapa, da
  junção do pedido #161 (`5bbb3eb2`); **a 0.81.0, no mesmo dia, entre 21:57 e 21:58**, da junção do pedido #162
  (`fd61f606`). O `released-surface.json` regravado dos dois commits, nessa ordem (fica na 0.81.0: entra o nome
  `useResponsiveValue`). O CHANGELOG ([0.80.0] e [0.81.0] publicadas), o CLAUDE.md (as duas linhas na tabela e os itens 77
  e 78); as releases `v0.80.0` e `v0.81.0` no GitHub já existiam.
- Não muda nenhum pacote publicado.

### O registro da 0.79.0 (24/11/2026)

- **A 0.79.0 publicada em 24/11/2026, entre 10:12 e 10:13** (Brasília, medido no npm), pela publicação em etapa, da
  junção do pedido #160 (`2201ef9a`): o `released-surface.json` desse commit. O CHANGELOG ([0.79.0] publicada), o
  CLAUDE.md (a linha na tabela e o item 76) e a release `v0.79.0` no GitHub.
- Não muda nenhum pacote publicado.

### O registro da 0.78.0 (23/11/2026)

- **A 0.78.0 publicada em 23/11/2026, entre 16:37 e 16:38** (Brasília, medido no npm), pela publicação em etapa, da
  junção do pedido #158 (`5ef4702c`): o `released-surface.json` desse commit. O CHANGELOG ([0.78.0] publicada), o
  CLAUDE.md (a linha na tabela e o item 75) e a release `v0.78.0` no GitHub.
- Não muda nenhum pacote publicado.

### O manual de construção reescrito (23/11/2026)

- **O `docs/BUILDING.md` é o processo de hoje, passo a passo** (o Victor: *"pode reescrever o BUILDING.md"*, depois de
  perguntar se outra IA construiria do mesmo jeito): medir a Aurea, comparar com as referências pela maioria, mostrar na
  bancada viva antes de construir, construir com a Ember e o outro alvo, provar com teste que reprova o defeito, a
  versão, a conferência, enviar, publicar e registrar. A versão de 07/10/2026 descrevia uma pasta de referências e uma
  trava que não existem mais, e não falava de bancada, da maioria das referências nem da Ember.
- O `AGENTS.md` (o arquivo que outras IAs leem primeiro) aponta para ele.
- Não muda nenhum pacote publicado.

### O registro da 0.77.0 (23/11/2026)

- **A 0.77.0 publicada em 23/11/2026, entre 05:30 e 05:31** (Brasília, medido no npm), pela publicação em etapa, da
  junção do pedido #155 (`c1fc389b`): o `released-surface.json` desse commit. O CHANGELOG ([0.77.0] publicada), o
  CLAUDE.md (a linha na tabela e o item 74) e a release `v0.77.0` no GitHub.
- Não muda nenhum pacote publicado.

### O registro da 0.76.0 (22/11/2026)

- **A 0.76.0 publicada em 22/11/2026, entre 09:00 e 09:37** (Brasília, medido no npm), a primeira pela publicação em
  etapa, da junção do pedido #153 (`fde7ec37`, que leva a #152): o `released-surface.json` desse commit. O CHANGELOG
  ([0.76.0] publicada), o CLAUDE.md (a linha na tabela, o item 73 e o caminho novo na seção 4) e a release `v0.76.0` no
  GitHub.
- Não muda nenhum pacote publicado.

### A publicação em etapa (21/11/2026)

- **O `release.yml` manda os sete para a área de espera do npm** (`npm stage publish`), em vez de publicar: eles só
  ficam públicos quando o Victor aprova, com 2FA, em npmjs.com → Staged Packages. O D18 e o 1.0-C, decididos pelo
  Victor em 19/11/2026 (*"Sim, seguir"*), e o caminho novo para a 0.76.0 (*"Sim, pelo caminho novo"*, 20/11/2026).
- **Sem cache na montagem que publica** (`package-manager-cache: false`), como a documentação do npm manda.
- **O último passo** deixa de conferir o registro (o que está na espera não aparece no `npm view` antes da aprovação)
  e escreve no resumo da rodada a lista do que foi para a espera.
- **O ambiente `npm`** foi criado no GitHub em 21/11/2026, sem aprovador (*"Pode, sem aprovador"*): a aprovação é a
  do npm. Nenhum pacote publicado muda.

### A página Migration (20/11/2026)

- **O site:** a área Getting Started ganha a página Migration, no fim do Overview, depois da Versioning (a área Migration
  decidida pelo Victor em 17/10/2026, "na 1.0"; aprovada olhando em 20/11/2026: *"Aprovo os dois"*). Ela lista os sete
  nomes que saem na 1.0 e o que fica no lugar de cada um (o levantamento do 1.0-A de 19/11/2026, com o `pressed` do
  `Button` e do `IconButton` trocado pelo `Toggle`), o código de antes e de depois, e os nomes antigos que continuam
  (`Topbar`, `MenuItemDef`, os quatro nomes antigos do `BottomNav` e o `onClick`). Os nomes ainda não saem: isso é o 1.0-A.
- **O conserto da Versioning:** dentro dos cartões, o código (`@aurea-uds/native/system`) saía na fonte de código do
  navegador, sem o fundo; agora é a mesma pílula do código no texto, como na Migration.
- **Quem cobra:** o `site-getting-started.spec.ts` (a página na lista) e o `site-lateral-por-area.spec.ts` (o "Next" da
  Versioning é a Migration, e o da Migration é a Colors).
- Não muda nenhum pacote publicado.

### O registro da 0.75.0 (20/11/2026)

- **A 0.75.0 publicada em 20/11/2026, entre 06:40 e 07:01** (Brasília, medido no npm), da junção do pedido #149
  (`7a311b09`): o `released-surface.json` desse commit. O CHANGELOG ([0.75.0] publicada), o CLAUDE.md (a linha na tabela
  e o item 72) e a release `v0.75.0` no GitHub.
- Não muda nenhum pacote publicado.

### O registro da 0.74.0 (19/11/2026)

- **A 0.74.0 publicada em 19/11/2026, entre 21:29 e 21:39** (Brasília, medido no npm), da junção do pedido #148
  (`bc24240c`): o `released-surface.json` desse commit. O CHANGELOG ([0.74.0] publicada), o CLAUDE.md (a linha na tabela
  e o item 71) e a release `v0.74.0` no GitHub.
- Não muda nenhum pacote publicado.

### O registro da 0.73.0 (19/11/2026)

- **A 0.73.0 publicada em 18/11/2026, entre 17:41 e 17:51** (Brasília, medido no npm), da junção do pedido #146
  (`fc87440f`): o `released-surface.json` desse commit. O CHANGELOG ([0.73.0] publicada), o CLAUDE.md (a linha na tabela
  e o item 70) e a release `v0.73.0` no GitHub.
- Não muda nenhum pacote publicado.

### O registro da 0.72.0 (16/11/2026)

- **A 0.72.0 publicada em 16/11/2026, entre 15:35 e 15:47** (Brasília, medido no npm), da junção do pedido #144
  (`f7158de8`): o `released-surface.json` desse commit. O CHANGELOG ([0.72.0] publicada), o CLAUDE.md (a linha na tabela
  e o item 69) e a release `v0.72.0` no GitHub.
- Não muda nenhum pacote publicado.

### O registro da 0.71.0 (16/11/2026)

- **A 0.71.0 publicada em 16/11/2026, entre 07:09 e 07:20** (Brasília, medido no npm), da junção do pedido #142
  (`dc5216f3`): o `released-surface.json` desse commit. O CHANGELOG ([0.71.0] publicada), o CLAUDE.md (a linha na tabela
  e o item 68) e a release `v0.71.0` no GitHub.
- Não muda nenhum pacote publicado.

### O registro da 0.70.0 (15/11/2026)

- **A 0.70.0 publicada em 15/11/2026, entre 13:41 e 13:51** (Brasília, medido no npm), da junção do pedido #140
  (`b9e17cf1`): o `released-surface.json` desse commit. O CHANGELOG ([0.70.0] publicada), o CLAUDE.md (a linha na tabela
  e o item 67) e a release `v0.70.0` no GitHub.
- Não muda nenhum pacote publicado.

### O registro da 0.69.0 (14/11/2026)

- **A 0.69.0 publicada em 14/11/2026, entre 13:49 e 13:58** (Brasília, medido no npm), da junção do pedido #138
  (`148bad61`): o `released-surface.json` desse commit. O CHANGELOG ([0.69.0] publicada), o CLAUDE.md (a linha na tabela
  e o item 66) e a release `v0.69.0` no GitHub.
- Não muda nenhum pacote publicado.

### O exemplo de erro na página do componente (13/11/2026)

- **O site:** a página do `NumberField`, do `InputGroup` e do `OTPField` da web ganha o exemplo "With an error" — o
  `Field` com `error` em volta da peça. A 0.67.0 pôs esses exemplos só na área Patterns, e o Victor procurou na página da
  peça (*"OTPField erro so existe no nativo e não no web?"*): a do nativo tinha, a da web não. O `FileInput` já tinha.
  Nenhuma peça muda.
- **Quem cobra:** o `tests/visual/nome-no-field.spec.ts` mede também as três páginas de componente — o campo com o nome
  do rótulo e a frase de erro; sem o exemplo, o `Field` com a frase não existe na página e o teste reprova.
- Não muda nenhum pacote publicado.

### O registro da 0.68.0 (13/11/2026)

- **A 0.68.0 publicada em 13/11/2026, entre 17:58 e 18:09** (Brasília, medido no npm), da junção do pedido #135
  (`f1d92e4b`): o `released-surface.json` desse commit. O CHANGELOG ([0.68.0] publicada), o CLAUDE.md (a linha na tabela
  e o item 65) e a release `v0.68.0` no GitHub.
- Não muda nenhum pacote publicado.

### O registro da 0.67.0 (12/11/2026)

- **A 0.67.0 publicada em 12/11/2026, entre 15:08 e 15:21** (Brasília, medido no npm), da junção do pedido #133
  (`977e306a`): o `released-surface.json` desse commit. O CHANGELOG ([0.67.0] publicada), o CLAUDE.md (a linha na tabela
  e o item 64) e a release `v0.67.0` no GitHub.
- Não muda nenhum pacote publicado.

### O registro da 0.66.0 (12/11/2026)

- **A 0.66.0 publicada em 12/11/2026, entre 07:57 e 08:08** (Brasília, medido no npm), da junção do pedido #131
  (`bfb67b24`): o `released-surface.json` desse commit — nenhum nome novo e nenhuma frase nova, nem na web nem no nativo.
  O CHANGELOG ([0.66.0] publicada), o CLAUDE.md (a linha na tabela e o item 63) e a release `v0.66.0` no GitHub.
- Não muda nenhum pacote publicado.

### A porta em inglês e a promessa que se prova (07/11/2026)

- **Tudo o que é público passa ao inglês** (o Victor: *"tudo deve ser em inglês"*): o README (sem o processo interno —
  o validador, os números de ADR —, com o link do site e as notas de versão), o `CONTRIBUTING.md`, o `SECURITY.md`, os
  dois modelos de issue, o de pedido de junção e o bloco de estado do README, que o `validate.py` gera. A descrição e os
  tópicos do repositório também (fora do git). Os READMEs dos sete pacotes ficam para o lote seguinte (1.440 linhas).
- **A Aurea não se anuncia mais como "feita para baixa visão"** (o Victor: *"é mentira, isso era da fonte antiga"* — a
  promessa era da Atkinson): a abertura do site, a Introduction, o primeiro princípio ("Accessible by measure, not by
  promise"), a página de acessibilidade, o `llms.txt`, a skill, duas páginas da Getting Started e o exemplo da `Section`
  dizem o que se prova — o contraste medido em todo tema e marca. As frases que descrevem um recurso para quem enxerga
  pouco (o texto grande do mapa) e as que admitem o que a fonte nova perdeu ficam.
- **No `CLAUDE.md`:** tudo o que é público em inglês; a release no GitHub a cada publicação (as 37 de antes criadas em
  07/11); a auditoria da 1.0 pela Codex, com os relatórios fora do repositório; e o placar do "pronto".
- Não muda nenhum pacote publicado.

### O site B: a All Components e a lateral de Components no padrão da Docs (01/11/2026)

- **A página All Components no desenho B** (aprovada pelo Victor na bancada da página inteira, *"Pode"*, 01/11/2026): o palco
  da Introduction com a trilha "Components / Web", o título, o texto, a busca (`SearchField lg`, até 400) e a chave Grid |
  List; as três peças que flutuam (os componentes, "Live" e as famílias; somem no celular); "Showing N of 148"; as 18
  famílias, cada uma com o número, o ladrilho na cor e a contagem, quatro cartões e o "Show all"; o cartão que sobe
  (`Card lift`) com a prévia torta (a peça de verdade, parada); a Lista (a linha em cápsula com a inicial na cor da família);
  e o vazio da busca com a moldura (`EmptyState framed`) e o título maior. A busca, a Lista e o "Show all" são o
  `catalog.js`; sem ele, tudo aparece, em grade. Sem o índice da direita, a página ocupa a coluna dele.
- **A lateral de Components no padrão da Getting Started** (o Victor: *"quero padronizar o sidebar ... como padrão com da
  docs"*): em toda página da área, cada família é um grupo numerado, com o ícone na bolinha da cor dela, que abre e fecha; os
  itens são os componentes da família; "All Components" fica no alto. O anterior e o próximo de cada página seguem essa
  ordem.
- **O lado Native igual** (*"e o nativo?"*): a lateral por famílias (as 14 do pacote nativo, pela categoria da ficha, com a
  cor e o ícone da web) e a página All Components do nativo, a mesma da web (a prévia do cartão é o ícone da ficha: a peça
  do nativo roda na página de cada uma).
- Os números são os de hoje: 148 componentes na web e 79 peças no nativo.

### O site B: a moldura e a Introduction (31/10/2026)

- **O site no desenho B aprovado** ([ADR-0088](decisions/0088-o-site-b.md); *"pode"*, 31/10/2026): a pílula que flutua com as
  áreas numa `SegmentedControl`, a lateral e o índice em blocos de canto 22, a chave Web | Native no alto da lateral, os
  grupos numerados, o índice com o anel de leitura, o rodapé de uma linha, e a página Introduction com o palco das quatro
  peças que flutuam, os cartões e as perguntas. As cores são as de hoje (*"Cores de hoje"*).
- **O que a suíte achou na moldura, consertado antes de sair:** com o texto a 200%, toda página rolava de lado (a fileira das
  áreas não quebrava; agora quebra); a busca ficava sem nome de 1121 a 1334 (`aria-label`); o
  "Native" do claro dava 4,34:1 (o trilho no `--fill-1`: 4,74:1); a letra pequena das peças da abertura, no escuro, dava
  4,07:1 (6,6:1); o menu do rodapé do site tinha o mesmo nome do menu do rodapé de exemplo ("Site footer"); e a chave
  Web | Native subia por `order:-1` — agora ela vem antes da lista no próprio HTML (a lista é a `Sidebar.Nav`), e o Tab
  segue a ordem da tela.
- As mudanças de PEÇA que a moldura pediu estão na 0.52.1, cada uma aprovada pela imagem (antes e depois) em 01/11/2026. A
  cápsula que quebraria linha com o texto a 200% saiu: medido, com a fileira das áreas quebrando, a página já não rola de
  lado.
- **A lateral do claro mais escura que a página** (235 contra 245) é a do desenho aprovado: o `marca.spec.ts` deixa de
  cobrar isso só na moldura do site B (o Victor, sem preferência; a sessão seguiu o desenho).
- Não muda nenhum pacote publicado.

### O registro da 0.52.0 (31/10/2026)

- **A 0.52.0 publicada por volta das 21:53 de 31/10/2026** (Brasília, medido no npm), da junção do pedido #110 (o #109, as
  peças, foi juntado antes): o `released-surface.json` do commit do publish (`d085a363`) — nenhum nome novo e nenhuma frase
  nova, nem na web nem no nativo. O CHANGELOG ([0.52.0] publicada) e o CLAUDE.md (a linha na tabela e o item 51).
- Não muda nenhum pacote publicado.

### O registro da 0.51.0 (31/10/2026)

- **A 0.51.0 publicada entre 18:20 e 18:23 de 30/10/2026** (Brasília, medido no npm; o `tokens` às 18:20 e o `native`, o
  último a aparecer no registro, às 18:23): o `released-surface.json` do commit do publish (`7cffd0df`) — nenhum nome novo
  e nenhuma frase nova, nem na web nem no nativo. O CHANGELOG ([0.51.0] publicada) e o CLAUDE.md (a linha na tabela e o
  item 50).
- Não muda nenhum pacote publicado.

### O site não para num erro passageiro do GitHub (30/10/2026)

- **A página de saúde tenta de novo** (`scripts/saude-rodadas.mjs`, que roda na publicação do site): ela faz 30 consultas
  à API do GitHub, e parava no primeiro erro. Em 30/10/2026 a API respondeu 502 a uma delas, duas vezes seguidas, e o site
  da 0.50.0 só saiu na terceira tentativa. Agora, nos erros que passam sozinhos (5xx, 429 e a rede que cai), ela espera 2,
  5 e 10 segundos e tenta de novo; nos outros (404…), para na hora. Quem cobra: `tests/unit/saude-rodadas.test.tsx`.
- Não muda nenhum pacote publicado.

### O registro da 0.50.0 (30/10/2026)

- **A 0.50.0 publicada entre 10:02 e 10:09 de 30/10/2026** (Brasília, medido no npm; o `tokens` às 10:02 e o `native`, o
  último a aparecer no registro, às 10:09): o `released-surface.json` do commit do publish (`66a90c72`) — nenhum nome novo
  e nenhuma frase nova, nem na web nem no nativo. O CHANGELOG ([0.50.0] publicada) e o CLAUDE.md (a linha na tabela e o
  item 49).
- Não muda nenhum pacote publicado.

### O registro da 0.49.1 (29/10/2026)

- **A 0.49.1 publicada entre 22:28 e 22:35 de 29/10/2026** (Brasília, medido no npm; o `fonts` às 22:28 e o `native`, o
  último a aparecer no registro, às 22:35): o `released-surface.json` do commit do publish (`b28d7059`) — nenhum nome novo
  e nenhuma frase nova, nem na web nem no nativo. O CHANGELOG ([0.49.1] publicada) e o CLAUDE.md (a linha na tabela e o
  item 48), as três partes juntas.
- Não muda nenhum pacote publicado.

### O registro da 0.49.0 (29/10/2026)

- **A 0.49.0 publicada entre 14:40 e 14:50 de 29/10/2026** (Brasília, medido no npm; o `tokens` às 14:40 e o `native`,
  o último a aparecer no registro, às 14:50): o `released-surface.json` do commit do publish (`127c7e61`) — nenhum nome
  novo; uma frase nova na web (`graphSelectionCleared`) e nenhuma no nativo. O CHANGELOG ([0.49.0] publicada) e o
  CLAUDE.md (a linha na tabela e o item 47).
- Não muda nenhum pacote publicado.

### O registro da 0.48.0 (29/10/2026, completado em 29/10/2026)

- **A 0.48.0 publicada entre 10:42 e 10:48 de 29/10/2026** (Brasília, medido no npm). O CHANGELOG e o CLAUDE.md foram
  registrados no lote da 0.49.0; o `released-surface.json` ficou para trás, na 0.47.0 — medido depois: a 0.48.0 não trouxe
  nome nem frase nova, e o arquivo vai direto à 0.49.0.
- Não muda nenhum pacote publicado.

### O registro da 0.47.0 (28/10/2026)

- **A 0.47.0 publicada entre 19:35 e 19:41 de 28/10/2026** (Brasília, medido no npm; o `tokens` às 19:35 e o `native`,
  o último a aparecer no registro, às 19:41): o `released-surface.json` do commit do publish (`a30fc547`) — nenhum nome
  novo e nenhuma frase nova, nem na web nem no nativo. O CHANGELOG ([0.47.0] publicada) e o CLAUDE.md (a linha na tabela
  e o item 45). E dois textos do `marcas-passo-c.test.tsx` que a troca de nome deixou dizendo `ember` onde era `lory`.
- Não muda nenhum pacote publicado.

### O registro da 0.46.0 (28/10/2026)

- **A 0.46.0 publicada entre 09:55 e 10:02 de 28/10/2026** (Brasília, medido no npm; o `icons` às 09:55 e o `native`,
  o último a aparecer no registro, às 10:02): o `released-surface.json` do commit do publish (`920f0a0e`) — nenhum nome
  novo e nenhuma frase nova, nem na web nem no nativo. O CHANGELOG ([0.46.0] publicada) e o CLAUDE.md (a linha na tabela
  e o item 44).
- Não muda nenhum pacote publicado.

### O registro da 0.45.0 (27/10/2026)

- **A 0.45.0 publicada entre 16:20 e 16:28 de 27/10/2026** (Brasília, medido no npm; o `tokens` às 16:20 e o `native`,
  o último a aparecer no registro, às 16:28): o `released-surface.json` do commit do publish (`3d5db12d`) — nenhum nome
  novo e nenhuma frase nova, nem na web nem no nativo. O CHANGELOG ([0.45.0] publicada) e o CLAUDE.md (a linha na tabela
  e o item 43).
- Não muda nenhum pacote publicado.

### O registro da 0.44.0 (27/10/2026)

- **A 0.44.0 publicada entre 19:50 e 19:55 de 26/10/2026** (Brasília, medido no npm; o `contracts` às 19:52 e o `native`,
  o último, às 19:55): o `released-surface.json` do commit do publish (`8e6ad892`) — entra 1 nome, o `useSidebar`; nenhuma
  frase nova. O CHANGELOG ([0.44.0] publicada) e o CLAUDE.md (a linha na tabela e o item 42).
- Não muda nenhum pacote publicado.

### O registro da 0.43.0 (25/10/2026)

- **A 0.43.0 publicada entre 17:23 e 17:29 de 25/10/2026** (Brasília, medido no npm): o `released-surface.json` do
  commit do publish (`24eb582a`) — entram os 12 nomes das fichas das peças só do nativo que o bloco 1 criou (as peças já
  saíam no pacote do nativo) e as duas frases novas do nativo, `comboboxOpen` e `timePlaceholder`; a web sem frase nova.
  O CHANGELOG ([0.43.0] publicada) e o CLAUDE.md (a linha na tabela e o item 41).
- Não muda nenhum pacote publicado.

### As duas pontas do bloco 1 (25/10/2026)

- **O site: as 10 molduras de exemplo que estavam paradas acendem.** Das 67 molduras (`apps/catalog/embeds/`), as 9 dos
  padrões de moldura própria (o AppShell, a abertura de página e a lateral) e a primeira prévia do AppShell não tinham a
  parte viva: o botão de recolher a lateral não respondia. O gerador só dava a chave do exemplo à moldura de componente
  com arquivo próprio; agora a dá também ao exemplo de partida e ao padrão (`padrao/<Arquivo>.<n>`), e a moldura carrega o
  `live-motores.js` quando o exemplo tem motor. A moldura marca `data-ligada` ("sim" ou "erro"), como as caixas. Quem
  cobra: `tests/unit/molduras-vivas.test.tsx` (com o site de antes, acusa as 10) e o teste "toda moldura acende" do
  `moldura-da-previa.spec.ts` (abre as 67 na largura de computador e aperta o botão de recolher).
- **O app de teste de aparelho ganha o bloco 0.43.0**, no topo: as mudanças das peças do nativo na 0.43.0, que só tinham
  rodado no navegador — a aba escolhida e o Tabs amarelos, a barra de baixo com a cápsula, o texto primary, a cor do
  escolhido, o toque a mais da caixa e do rádio, o align do interruptor, a busca sem value e o modo hora do seletor —,
  com o critério de cada uma escrito na tela.
- Não muda nenhum pacote publicado.

### A auditoria de volta ao verde (25/10/2026)

- **Dois alertas `high` novos** reprovaram a auditoria da `build` no `main`, na junção do pedido #95, sem nenhuma
  dependência nossa mudar (a CI do pedido tinha passado antes de eles saírem). Os dois são de ferramenta e nenhum entra
  em pacote publicado; os dois têm correção, então vão por `overrides` no `pnpm-workspace.yaml`:
  - **`undici` 7.30.1** (GHSA-xjj6-f33q-929c), sob o `jsdom` dos testes — cabe na faixa que ele pede.
  - **`zod` 4.6.7** (GHSA-mrhx-c7xc-m3w5), sob o `@expo/cli` das devDependencies do `@aurea-uds/native`. A linha 3 não
    tem correção, e o `@expo/cli` mais novo ainda pede a 3; o salto para a 4 foi conferido rodando os dois esquemas do
    `@expo/cli` com ela. O `apps/native-smoke`, que roda o Expo, fica fora do workspace e não muda.
- Com a CI verde no `main`, o site volta a publicar sozinho (a rodada do site ficou parada desde a junção).
- Não muda nenhum pacote publicado.

### O site: a parte viva em toda caixa, as molduras e o centro (21/10/2026)

Só o site — nenhum pacote muda. O Victor, no site publicado: *"o fundo de alguns é cinza e não preto"*, *"alguns
componentes não esta sendo apresentados de forma centralizada, alguns nem aparecem na caixa"*, *"o bottonnav quando
clico nas opções dele os icones somem"*, e *"adicione o javascript ao site da aurea assim todos os componente funciona
como deveria funcionar"*.

- **As molduras** (`embeds/*.html`, 43): o `#root` é a caixa de prévia do core (o fundo `--surface-inset`, o recheio e o
  centro); a moldura que é página (a lateral, o AppShell, a abertura de página) fica com o fundo e sem o centro. O
  exemplo da lateral não pinta mais o cinza do app.
- **A forma cheia de todo ícone** vai no desenho embutido (86, +32,7 KB): o `BottomNav` perdia o ícone ao trocar de
  item (`wrench-fill`, `user-fill`) — o mesmo defeito da chave de tema de 15/10, consertado só para ela.
- **A parte viva em toda caixa das páginas de componente**: sob o provedor ÚNICO do site, junto da busca, por portal,
  quando a caixa chega perto da tela; o HTML pronto continua sendo o piso e só sai depois que o vivo está no lugar. A
  página de componente carrega o `assets/live.js` (457 KB em gzip) NO LUGAR do `search.js` — com duas raízes, a página
  tinha duas regiões de avisos com o mesmo nome (o `landmark-unique` do axe, a lição do Início de 14/10). Nas sete
  páginas cujo exemplo usa motor pesado (os gráficos, o editor, a grade, o mapa, o QR —
  `content/_starters-motores.mjs`), o `assets/live-motores.js` (1,19 MB). O exemplo do `AureaProvider` não desenha mais
  um segundo provedor (pela mesma razão).
- **Os exemplos que abrem**: o botão do `Dialog`, `ConfirmDialog`, `Drawer`, `CommandPalette` e `CommandPaletteShell`
  abre a janela; o `HoverCard` tem o cartão; os ganchos `useTheme`, `useDensity` e `useToast` mexem na página; os
  exemplos controlados guardam o valor (`content/_estado.mjs`: `Tabs`, `SegmentedControl`, `SortableList`,
  `BlockEditor`, `AutomationCard`, o mapa). Saíram as notas de "página estática". O `CommandPaletteShell` tinha texto e
  exemplo de antes do lote R ("não modal", aberta de saída). O "Sizes" do `Combobox`, o `useAureaStrings` e o
  `useSpriteUrl` ganharam desenho (eram `render: null`); o `useSpriteUrl` ensinava `#chevron--down`, nome da época
  dos ícones Carbon.
- **17 exemplos no centro**: a caixa de largura fixa virou limite (`maxWidth`), como a referência mostra — a peça no
  centro, na largura dela (`Checkbox`, `Radio`, `Switch`, `Collapsible`, `DataList`, `Timeline`, `TreeView`); a
  `Gallery` com a largura de quatro colunas; a `Table` com a largura do painel (cortava a coluna "Role"); o
  `TableOfContents` numa caixa (ele se prende ao topo); o `ContainerScope` e o `useValorResponsivo` centralizam as
  duas caixas quando quebram a linha.
- **Quem cobra**: `tests/visual/moldura-da-previa.spec.ts` (o `BottomNav` clicado item a item; o fundo e o centro de
  toda moldura; o centro de toda caixa do meio da página, já viva, na tela do Victor — 1280 × 663 —, com as exceções
  escritas e o motivo de cada uma) e `tests/visual/parte-viva.spec.ts` (toda caixa de toda página de componente acende,
  sem erro no console; o editor monta, a janela abre e fecha, a aba troca, a caixa de seleção marca). Os dois reprovam
  o site de antes.

### A CI mais curta, e a queda do WebKit (03/10/2026)

- **A varredura do catálogo roda em três jobs ao mesmo tempo**, um por navegador (`varredura`, no
  `ci.yml`). Dentro do `visual` os três rodavam um depois do outro, e só ela levava 45 a 47 min
  (rodadas #69 e #70). Nada deixa de ser testado; a CI passa a esperar o navegador mais lento.
  ⚠ Os minutos da CI deste repositório não saem da cota: repositório público, máquina padrão do
  GitHub (conferido na página de cobrança do GitHub em 03/10/2026).
- **A página em que o WebKit quebra por dentro é aberta de novo, uma vez só.** Em 3 de 4 rodadas
  (#67, #69, #70) a varredura do WebKit morreu com `page.goto: WebKit encountered an internal
  error`, cada vez numa página diferente — defeito do WebKit do Playwright no Linux
  (microsoft/playwright#42803 e #34450). `tests/visual/abrir-pagina.ts` repete só essa mensagem,
  só uma vez, avisa no log da CI, e reprova se cair de novo. Controle:
  `tests/unit/abrir-pagina.test.tsx` (com o `goto` puro, a página que cai uma vez reprova; e a
  varredura não pode voltar a abrir página sem o `abrir`).
- **Auditoria de dependências: o `braces` aceito com registro**, como o `node-forge` em
  01/10/2026. Um alerta grave novo (GHSA-vfj7-8cjw-p6xm, CVE-2026-93687) reprovou a CI do pedido
  #32 sem nenhuma dependência nossa mudar. Não há versão corrigida (a 3.0.3 é a última, e está na
  faixa); ele só vive em ferramenta de desenvolvimento (`micromatch`, sob Vite, Vitest e Metro), e
  `pnpm why braces --prod` dá zero nos sete pacotes. O check 40 cobra a saída: reprova quando
  chegar a 3.0.4 — provado com a 3.0.4 posta à força na árvore.
- Não muda nenhum pacote publicado.

### A CI de volta ao verde (01/10/2026, à noite)

- **Auditoria de dependências:** um alerta novo, publicado no meio da CI do pedido #24, deixou a
  auditoria vermelha sem nenhuma dependência nossa ter mudado — no pedido e no `main`. É o
  `node-forge` (GHSA-86w9-cpqp-85rv, grave, sem versão corrigida), que só chega por
  devDependencies do `@aurea-uds/native` (Expo CLI) e não entra em tarball nenhum. Aceito com
  registro em `pnpm-workspace.yaml` e condição de saída no check 40 do `validate.py` (qualquer
  `node-forge` 1.4.1 em diante), provada contra uma árvore com a 1.4.1.
- **Espera de transição nos testes de cor:** a varredura do catálogo trocava para o tema claro e
  esperava 250ms fixos. Na CI do pedido #23 o WebKit passou disso, e o axe acusou contraste baixo
  no item ativo do topo — num catálogo idêntico ao que tinha passado antes. Reproduzido no Chromium
  com a transição alongada: a espera fixa dá a mesma acusação; esperar as transições TERMINAREM dá
  zero. A espera nova (`tests/visual/esperar-transicoes.ts`) entrou nos quatro testes que medem cor
  depois de trocar o tema: `catalog-sweep`, `catalog`, `marca` e `tone-contrast`.
- Não muda nenhum pacote publicado.

### O site sem o script da Cloudflare

- **Medido no site no ar (01/10/2026):** a Cloudflare põe um script de estatística dela
  (`static.cloudflareinsights.com`) em toda página que um navegador pede. O `curl` comum não via.
  A trava proíbe recurso de fora.
- `scripts/montar-site.mjs` grava um `_headers` com `Cache-Control: ... no-transform`, que impede a
  injeção pelo lado do site, mesmo que a estatística seja religada no painel.
- `node scripts/montar-site.mjs --conferir <endereço>` lê o site publicado como um navegador e
  reprova recurso de fora. Roda no fim do `.github/workflows/site.yml`. Provado contra o defeito:
  reprovou as 3 páginas do site de hoje.

### O site, aureauds.dev (Fase 1)

- **O catálogo vira o site.** As 130 peças da web, vivas, em `aureauds.dev`. Nada novo se constrói
  para o site: `scripts/montar-site.mjs` copia as páginas geradas de `apps/catalog` para
  `site-dist/`.
- **Publica sozinho**: o `.github/workflows/site.yml` roda depois da CI verde no `main` e manda
  para a Cloudflare (Workers com arquivos estáticos, plano gratuito), com o `wrangler.jsonc`.
- **A trava (check 45 do `validate.py`)**: o site só importa a Aurea, o próprio repositório e as
  dependências que o `@aurea-uds/react` declara; e nenhuma página puxa script, folha, imagem ou
  moldura de outro endereço. O `montar-site.mjs` confere a segunda metade de novo na publicação.
- Não muda nenhum pacote publicado.

---

## [0.122.0] — 2027-01-01

**O celular ganha as opções que só a web tinha**, nas peças que existem nos dois lados (o Victor, 01/01/2027: *"Tudo antes da 1.0"*), com os
mesmos nomes; e as últimas pendências técnicas antes da 1.0. Em quatro sessões, auditadas e juntadas. O que muda na tela foi aprovado pelo
Victor na mostra, em 01/01/2027 (*"Aprovo tudo"*). Falta ver num celular de verdade.

### ⚠ Pode quebrar a compilação

- **`AureaStrings` do `@aurea-uds/native`** ganha frases. Quem monta o objeto inteiro com esse tipo precisa delas: `themeChoice`, `themeLight`,
  `themeDark`, `themeSystem`, `headerNavLabel`, `headerMenuLabel`, `headerTabsLabel`, `dateRangePlaceholder`, `fileAdded`, `fileRemoved`,
  `fileConflict`, `fileReplace`, `fileKeepBoth`, `fileSkip`, `uploadSending`, `uploadPause`, `uploadResume`, `uploadCancel`, `uploadRetry`,
  `uploadPaused`, `uploadComplete`, `uploadCanceled`, `uploadError`, `uploadReceipt`, `uploadReceiptCopy`, `uploadReceiptShare`, `copied`,
  `colorChannel`, `colorHue`, `colorTone` e `colorNameFormat`.
- **As bibliotecas de foto e de arquivo do celular** pedem a versão 55 ou mais nova: `expo-image-picker` e `expo-document-picker` (eram 16 e
  12). É a linha do Expo que usa o React Native pedido pelo pacote (0.82).
- **Tipos do `@aurea-uds/native`**: `DatePickerProps` passa a ser uma união (o intervalo), `useAureaTheme()` devolve também `preference`, e os
  tipos de aparência, de tom e de lado ganham valores. Só alcança quem estende o tipo ou lista todos os valores.

### Acrescentado — no celular (`@aurea-uds/native`)

- **Botões:** `variant` com os quinze nomes da web, as aparências `link`, `nav` e `soft`, `href`, `quiet`, `grow` e `keepWidth` no `Button`; no
  `IconButton`, também `loading` e `fullWidth`. O `href` abre só `https:`, `mailto:` e `tel:`, como no menu.
- **`ThemeToggle mode="light-dark-system"`**: a chave de três posições. O `AureaProvider` aceita `theme="system"`, com
  `onThemePreferenceChange`, e `toastPlacement` escolhe onde os avisos aparecem.
- **Selos, avisos e texto:** os estados de trabalho, a foto (`image`, `imageAlt`) e o `flat` no `Badge` e no `Chip`; `running` no `Status`;
  `tone="brand"` no `Alert`; `showLabel`, `showValue` e `size` no `Progress`; `xl` no `Spinner`; `src` no `Avatar`; `tone`, `numeric`,
  `truncate`, `level` e `size` nos textos; `columns` no `Grid` e `spacing` no `Separator`.
- **Formulário:** `errors` no `Form` com `name` no `Field`; `description`, `orientation="horizontal"` e `labelWidth` no `Field`;
  `indeterminate` no `Checkbox`; `labelHidden` no `Checkbox`, no `Radio` e no `Switch`; `indicatorPlacement` no `Switch`; `defaultValue`,
  `description`, `error` e `required` no `RadioGroup`; `defaultValue` no `Select`; `width` no `InputGroup`; `side` e `layout` no
  `InputGroupAddon`.
- **Valores:** `range`, `defaultValue` e `locale` no `DatePicker`; a fila de envio do `FileInput` (`upload`, `multiple`, `initialQueue`,
  `onQueueChange`, `preview`, `label`, `hint`); `scrubbable` no `NumberField`; `groupSize` e `variant` no `OTPField`; `channel` e `colorSpace`
  no `Slider`; `defaultValue` e `label` no `Combobox`; `width` no `SearchField`.
- **Janelas, navegação e dados:** `size`, `icon`, `iconTone`, `placement` e `dismissible` no `Dialog`; `icon`, `iconTone` e `placement` na
  `ConfirmDialog`; a `Drawer` de cima e de baixo, com `footer` e `snapPoints`; `align`, `onPress`, `description` e `trailingIcon` no
  `DropdownMenu`; o cabeçalho de site no `Header` (`items`, `tabs`, `actions`, `menuActions`, `size`, `maxWidth`, `divider`); `orientation` no
  `Tabs`; `highlightColumn` e `differencesOnly` na `Table`; `selectionMode` e o carregar por partes na `Gallery`.
- **Ficou de fora, por não existir no telefone:** o que é do navegador (`className`, `id`, `target`, `name` dos controles, o envio do `<form>`),
  os atalhos de teclado, a coluna presa da `Table`, o `blurred` do `Header` e o `checksum` do `FileInput`. Cada motivo está no código da peça.

### Acrescentado — na web

- **`onCheckedChange` no `Checkbox` e no `Radio`** (`@aurea-uds/react`), com o valor, como no `Switch` e no celular. O `onChange` continua.

### Mudado

- **A letra na cor da marca, no celular, é a da web** (`@aurea-uds/native`): o botão de contorno, o fantasma, o de texto e o texto no tom `brand`
  saíam pretos no claro, ou na cor cheia no escuro, nas marcas coloridas e na Ember. Na Ember, o link no texto perde o marca-texto e o
  sublinhado, como na web. Na Gold, nada muda.

### Corrigido

- **O `Collapsible` desativado continua no Tab** (`@aurea-uds/react`). Na Base UI 1.10.0, que os apps já recebem pelo `^1.9.0`, o botão
  desativado saía do Tab. As provas passam a usar a 1.10.0.
- **Peças que não cabiam na tela estreita** (`@aurea-uds/core`): o `NumberField` com a alça cortava o botão de somar; a linha do `FileInput`
  passava da borda, e o nome do arquivo sumia; o período do `DatePicker` saía cortado, sem o ícone.
- **O `max` do `FileInput` vale também no nome repetido** (`@aurea-uds/react`): com a lista cheia, "Manter os dois" passava do limite.
- **O período do `DatePicker` num app que responde atrasado** (`@aurea-uds/react`): o segundo dia fecha o período com o primeiro dia clicado.

### Site

- Um exemplo de cada opção nova do celular. Quatro exemplos que saíam cortados numa tela de celular agora cabem.
- A página Quick Start diz os navegadores aceitos. O `robots.txt` do site deixa entrar os robôs de busca e os das IAs, com o mapa do site.

### As travas e o repositório

- **O peso das páginas** (`scripts/peso-das-paginas.mjs`): a CI reprova a página que passar de 10% a mais que a medida de 01/01/2027.
- **A 1.0 e a candidata só saem com a rodada dos três navegadores verde** no mesmo commit (`scripts/conferir-publicacao.mjs`).
- **A montagem do site para quando um exemplo do celular pede um ícone que o registro não tem**: o ícone saía em branco.
- **O `CLAUDE.md` fica só com regras**; o diário das versões mora em `docs/DIARIO-DAS-VERSOES.md`. Saem do repositório 18 documentos antigos de
  auditoria e as 24 fotos do Windows, com cópia guardada.

## [0.121.1] — 2027-01-01

✅ **Publicada em 01/01/2027, entre 18:20 e 18:21 (Brasília, medido no npm: `native` e `react` às 18:20; `core`, `contracts`, `fonts`, `icons` e
`tokens` às 18:21), pela publicação em etapa, da junção do pedido #227** (`a275928c3`).

**O que a rodada completa nos três navegadores achou** (o item 05 da verificação de prontidão da 1.0). Pela primeira vez, todas as provas de
`tests/visual/` passaram no Chromium, no Firefox e no WebKit: 24 de 24 partes, na rodada 53096045781 (01/01/2027). Só correção: nenhuma prop,
token, frase ou nome muda, e nada muda na tela parada.

### Corrigido

- **O foco volta à linha da `DataGrid` no Firefox e no Safari** (`@aurea-uds/react`). Quando o app pergunta antes de fechar o painel de detalhe
  (um `ConfirmDialog`), o foco voltava à tabela só no Chromium: os outros dois não avisam que ele saiu de uma janela tirada da página, e ele
  caía no corpo do documento. Agora a saída da janela também é vigiada.
- **A página não pula no Firefox** (`@aurea-uds/react`): na `DataGrid` com `stickyHeader="page"`, abrir o painel de detalhe tirava o cabeçalho do
  lugar por um instante, e o Firefox rolava a página a distância inteira.
- **O botão de legenda do `MediaPlayer` acompanha a mudança feita por fora** (`@aurea-uds/react`): pelo menu do próprio navegador ou pelo código
  do app. Ele ficava no estado antigo.

### Site

- **A lateral e o índice não sobem mais no fim da página**, no Firefox com "menos movimento": a altura era lida no meio da transição.

### As provas

- As cinco provas de animação dispensadas no WebKit em 17/12/2026 voltaram a valer. A causa não era a versão do navegador: a tela de teste
  desenha poucas vezes por segundo, e a medida agora é por quadro (`tests/visual/movimento.ts`). Resta uma dispensa, a página de dentro do vídeo.
- As provas do calendário esperam ele terminar de abrir antes de clicar (`tests/visual/calendario.ts`).

## [0.121.0] — 2026-12-31

✅ **Publicada em 31/12/2026, entre 15:13 e 15:15 (Brasília, medido no npm: `native`, `react` e `contracts` às 15:13, `core`, `fonts` e
`icons` às 15:14, `tokens` às 15:15), pela publicação em etapa, da junção do pedido #226** (`3eb9464c8`).

**As decisões de aparência e de nomes que a verificação de prontidão da 1.0 deixou para o Victor** (27/12/2026), em cinco sessões: os selos, a
tabela, a Ember, o toque, o desenho do celular, o site e os nomes que a 1.0 congela ([ADR-0098](decisions/0098-os-nomes-que-a-1-0-congela.md)).
O que muda na tela e a lista dos nomes foram aprovados pelo Victor na mostra, em 31/12/2026 (*"Aprovo tudo"*). Falta ver num celular de verdade.

### ⚠ Pode quebrar a compilação

- **`AureaStrings` da web ganha `sortableMoveUp` e `sortableMoveDown`** (o menu da alça de arrastar). Quem monta o objeto inteiro com esse tipo
  precisa das duas.
- **`"brand"` entra em seis listas de cor:** `TypographyTone`, `BadgeVariant`, `TimelineTone` e `AlertVariant` na web, `AureaTextTone` e
  `AureaBadgeTone` no nativo. Só quem lista todos os valores (um `Record` com cada um) precisa dele.

### Removido

- **19 cores que nenhuma peça usava:** `--oracle-50` a `--oracle-950` (onze), `--success-500` e `--success-700`, `--warning-500` e `--warning-800`,
  `--info-500` e `--info-800`, `--danger-500` e `--danger-800`, e as mesmas no nativo. A página Migration diz o que pôr no lugar.

### Adicionado

- **Um nome para cada ideia; o antigo continua, marcado como em desuso:** `loading`, `disabled`, `error`, `onValueChange`, `onEndReached`,
  `onStartReached`, `selectedId`, `destructive`, `side`, `leading` e `trailing`, `aria-label`, `onItemPress`, `tone` e `"brand"`; no `AppShell`,
  `header…` no lugar de `topbar…`.
- **Os nomes públicos que estavam em português ganham o nome em inglês** (`createStyles`, `withOpacity`, `createGlyph`, `useField`,
  `BREAKPOINTS`…). O `createGlyph` nasce na medida dos ícones da Aurea, 256; o `criarGlifo` continua em 32.
- **Tocar na alça abre "Move up" e "Move down"** na `SortableList` e no `BlockEditor`, para quem não consegue arrastar.
- **`gap` na `Stack`, no `Cluster` e no `Grid` do nativo**, com os nomes da web.
- **`anchorShape` no `Badge` e no `Chip` do nativo:** o ponto de presença encosta no retrato redondo.
- **`labelHidden` no `RadioGroup` do nativo.**

### Muda na web

- **A tabela cabe na caixa:** a `Table` e a `DataGrid` deixam de exigir 720 de largura. Em espaço estreito, o texto quebra em duas linhas antes de
  a tabela rolar de lado. O `fit` fica por compatibilidade.
- **Os selos de estado no claro têm fundo que se vê** (também os de categoria), e com eles o `Alert` e o `Banner`, que usam a mesma cor. A Ember já
  se via.
- **Na Ember, os gráficos começam pelo laranja:** o `--chart-1` e o `--chart-2` trocam de lugar. Quem escreveu `--chart-1` à mão na Ember passa a
  ver o amarelo.
- **Na Ember escura, o carregando se vê:** o `Skeleton`, o trilho do `Progress` e o `ProgressCircle`.
- **No toque, 44:** os campos, a opção das listas e a área da aba. Com o mouse, nada muda.
- **Seis detalhes:** a casa do `OTPField` é um círculo; o número da `NotificationCenter`, vermelho; o item de dentro da `Sidebar` alinhado com o
  nome do pai; o `LogStream` com o canto de 22; o escolhido numa tabela acende a linha inteira; as barras do `Chart` com o topo arredondado.
- **Um `AureaProvider` dentro de outro guarda o que o de fora disse:** frases, direção, ícones e o lugar das janelas.

### Corrigido na web

- **O campo com erro em foco, no claro:** o anel saía amarelo em volta da borda vermelha; agora os dois são vermelhos, como no escuro
  ([ADR-0094](decisions/0094-o-invalido-e-o-da-referencia.md)). A varredura só abria o site no escuro, e por isso ninguém via.

### Muda no nativo

- **`NumberField`:** o menos e o mais ficam dentro do campo, um em cada ponta.
- **`RadioGroup`:** o nome do grupo aparece em cima das opções. ⚠ Quem já escreve o nome por fora usa `labelHidden`, ou o vê duas vezes.
- **Os campos se alinham:** o texto a 12 (16 no grande) e o ícone da ponta a 16, em todos eles; no grande, a mesma letra.
- **`Gallery`:** a foto escolhida ganha o fio embaixo, como na web.
- **`OTPField` em círculo, a barra do `Chart` com a base reta e o carregando da Ember escura**, como na web.
- **Um `AureaProvider` dentro de outro guarda a marca**, as fontes, as frases, a densidade e o tema do app.

### Site

- **Abre no tema do computador** na primeira visita; quem já escolheu continua com a escolha.
- **A vitrine mostra a peça de verdade** em cada cartão, na web e no nativo.
- **Oito telas de operação refeitas** no molde das receitas, com o código que desenha o que se vê.
- **Uma ideia, um desenho:** o código, o escolhido, o "abrir a página" e o aviso são iguais no site inteiro.
- **As páginas Tokens e Hooks** vão até o fim da coluna, como as outras listas; as tabelas dos guias têm nome para o leitor de tela.
- Os exemplos mostram tudo o que a página promete, os 17 nomes exportados sem explicação ganharam a deles, e os textos ensinam os nomes novos.

### Provas

- **Provas que acusavam a peça à toa no Firefox e no Safari:** a medida no meio da rolagem suave, a foto preguiçosa fora da tela, o painel que sai da
  aba e o que se faz pelo protocolo do Chromium.

## [0.120.0] — 2026-12-30

✅ **Publicada em 31/12/2026, entre 08:00 e 08:01 (Brasília, medido no npm: `native` e `react` às 08:00, depois `contracts`, `core`, `fonts`,
`icons` e `tokens` às 08:01), pela publicação em etapa, da junção do pedido #225** (`3b755b75d`).

**A quarta parte dos consertos da verificação de prontidão da 1.0** (27/12/2026): 41 itens, nas peças da web, nas do celular, nos pacotes, no
site e nas provas. O que muda na tela foi aprovado pelo Victor na mostra, em 30/12/2026. Falta ver num celular de verdade.

### ⚠ Pode quebrar a compilação

- **`AureaStrings` do nativo ganha `holdToConfirm`** (a dica do botão de segurar). Quem monta o objeto inteiro com esse tipo precisa dela.
- **`useToast` da web aceita só `info`, `success`, `warning`, `danger`, `loading` e `error` em `type`.** Um texto qualquer compilava, e o aviso
  saía sem cor nem ícone.
- **Os campos do `api-surface.json` e do `api-surface-native.json`** (`@aurea-uds/contracts`) têm nome em inglês. O `componentRules` do contrato
  sai das fichas, e o `referencePreset` saiu.

### Adicionado

- **A web aceita os nomes do nativo, e os de antes continuam:** `type` no `Heading` e no `Paragraph`, `weight` em número no `Text`, `source` no
  `Avatar`, no `Image` e na foto da `NavList`, `duration` no `useToast`.
- **`label` no `Input`, no `PasswordField` e no `DatePicker` do nativo:** o nome para o leitor de tela quando não há rótulo à vista.
- **Os pacotes se acham também por `require`** (o Jest): cada porta do `react` e do `native` tem `default`.
- O `NOTICE` dos ícones vai no `@aurea-uds/core`.

### Corrigido na web

- **A letra de cada peça é dela:** os campos, as abas, o `SegmentedControl`, o `Stepper` e a `TreeView` ficam com 14 em qualquer lugar (pegavam a
  letra da caixa em volta). O campo continua com 16 no celular.
- **Nada some no fundo:** trilho, etiqueta, selo, tecla e código no cartão cinza; o `Alert` dentro de cartão, janela e gaveta; o selo de erro no
  cartão de erro; a caixa do `DependencyGraph` no escuro.
- **Com o mouse em cima, tudo se lê:** o dia escolhido do `Calendar`, o botão vermelho e o `Collapsible`.
- **Espaço estreito:** `MemoryLedger`, `InterAgentMessage`, `DataList`, `MediaPlayer` e `MultiCombobox` não se atropelam, e o número do `KPI`
  encolhe para caber.
- **Em pé:** as `Tabs`, a trilha de cor do `Slider` e os grupos da `Toolbar`.
- **Barras que se comparam** começam no mesmo ponto (`ModelUsage`, `TraceTimeline`).
- **`Chart`:** o primeiro e o último nome do eixo inteiros, e a legenda na ordem das séries.
- **`CodeBlock`** na IBM Plex Mono (no Windows saía na Consolas); **`Banner`** com o título na linha dele; o `LogStream` com cada nível legível.
- Alinhamentos no `Calendar`, no rótulo com dica, no `Alert` de uma linha, na `HealthMatrix`, na `Table` e no `Accordion`; a `Textarea` pequena,
  a amostra branca, o sol do `ThemeToggle`, o `Header` sem ações e o `EmptyState`.
- **A mola termina na hora certa** numa tela que desenha poucos quadros (também no nativo).
- **Leitor de tela:** `CostMeter`, `ModelUsage`, `ToolPermission` e `EventStream` são grupos (`<div role="group">`; eram `<section>`), e não
  regiões repetidas da página.
- **Um app que leva só o `Button` carrega um quarto:** 17 KB comprimidos, e não 67.

### Corrigido no nativo

- **`Stepper` deitado:** os nomes não se encostam; quando só cabe um, aparece o da etapa com erro, com a frase dela, ou o da atual.
- **Teclado aberto:** o primeiro toque já vale, e `Dialog`, `ConfirmDialog` e `Drawer` sobem com ele.
- **iPhone:** as janelas fecham pelo gesto do VoiceOver, e `Toast`, `Alert` e arquivo recusado são ditos.
- **Os detalhes que a web já tinha:** a etapa feita, o destaque do rádio, o asterisco, as listas a 16, os títulos na Sora, a `DataList` e a
  `Table` em coluna, a `Timeline`, o cartão rebaixado no escuro e o ponto do `BottomNav`.
- **Dois que ficavam invisíveis:** o número do `KPI countUp`, sempre, e o `Alert` que chega depois da primeira tela, às vezes.
- O `Radio` solto já escolhido não se desmarca; o `Button` ocupado fica no foco no navegador; nada some no cartão cinza.

### Muda para quem usa

- **O que vai no npm sai em inglês e sem comentários do processo;** as declarações trazem a descrição de cada prop no editor. O
  `@aurea-uds/tokens/json` sai sem o `$description` de cada token.

### Site

- Cada página diz o que instalar a mais, com a versão; os exemplos ensinam os nomes de hoje; as receitas só citam peça que existe; os guias
  aparecem inteiros; os contrastes da página de acessibilidade são medidos na montagem.
- A página de Tokens lista todos os nomes do CSS, com busca. O Roadmap diz o que falta para a 1.0.
- A página de licenças do que o site leva.

### Provas e publicação

- **Publicar só do `main`, com a CI daquele commit verde** (`scripts/conferir-publicacao.mjs`); a candidata `X.Y.Z-rc.N` vai no canal `next`.
- A varredura abre os exemplos fechados; o job `celular` monta o app de prova e confere o pacote Android; as provas de animação esperam a peça.
- **O `ws` e o `js-yaml` corrigidos por override** (GHSA-rx28-c24h-x234, GHSA-w7p6-25gg-jppr e GHSA-2xrw-5p2q-h55j, altos, de 30/12/2026).
  Só ferramenta: nenhum pacote publicado os contém.

## [0.119.0] — 2026-12-30

✅ **Publicada em 30/12/2026, entre 10:21 e 10:22 (Brasília, medido no npm: `native`, `react` e `contracts` às 10:21, depois `core`, `fonts`,
`icons` e `tokens` às 10:22), pela publicação em etapa, da junção do pedido #224** (`d9ceed2a9`).

**A terceira e última parte dos consertos da verificação de prontidão da 1.0** (27/12/2026): cinco nas peças e o resto no site. O que
muda na tela foi aprovado pelo Victor na mostra, em 30/12/2026.

### Adicionado

- **`keywords` nos itens da `CommandPalette`** (web): palavras a mais que a busca lê e não mostra ("modal" para uma janela). O item que as
  traz é procurado também pela descrição; sem elas, a busca continua só no nome.

### Corrigido

- **O código não aparece mais através do botão de copiar** (`@aurea-uds/core`, `CodeBlock`): o botão tem fundo opaco, da cor da caixa, e a
  linha comprida sai de trás dele quando se rola até o fim. No toque, ele não passa da caixa de uma linha só.
- **O foco do teclado não some atrás do topo preso nem da `BottomNav`** (`@aurea-uds/core`): a página deixa uma folga ao rolar, só com o foco
  do teclado à vista (WCAG 2.4.11).
- **O corpo que rola do `Dialog`, do `Drawer` e do `ConfirmDialog` entra no Tab** (web) quando não tem nada focável dentro. No Safari, quem só
  usa o teclado não alcançava o texto.
- **O `onToggle` do `AutomationCard` aceita o `set` do estado** (web, só o tipo): `onToggle={setEnabled}` não compilava.

### Muda para quem usa

- `@aurea-uds/contracts`: as descrições das fichas foram reescritas. Nenhum nome muda.

### Site

- **O código copiado funciona colado**: os 151 exemplos principais compilam e rodam num projeto novo do Vite, e o tipo importado sai com
  `type`.
- Exemplos: dez que estavam parados funcionam; em cinco o desenho voltou a ser o do código; um botão principal por exemplo; tabelas inteiras;
  os três planos de preço alinhados; os padrões do `AppShell` com a lateral, numa tela reduzida e com o botão de tamanho real; assunto neutro.
- A busca acha "modal", "login" e outras palavras que não estão no nome da peça.
- Cada página com descrição, endereço oficial e imagem de compartilhamento; mapa do site, ícone de celular e manifesto.
- Páginas menores e comprimidas; no celular, nomes, dicas e cores inteiros, e o Início com quatro peças soltas em vez de sete.
- O texto público sem crase crua, sem número de decisão e com uma grafia só.

### Travas novas na CI

- `scripts/copia-cola.mjs`: o exemplo que não compila colado, ou que fica parado, reprova.
- `scripts/texto-publico.mjs`: a página com cara de rascunho reprova.

## [0.118.0] — 2026-12-29

✅ **Publicada em 29/12/2026, entre 19:31 e 19:32 (Brasília, medido no npm: `native` às 19:31, depois `react`, `contracts`, `core`, `fonts`, `icons` e
`tokens` às 19:32), pela publicação em etapa, da junção do pedido #223** (`c2982f604`).

**A segunda parte dos consertos da verificação de prontidão da 1.0** (27/12/2026): seis nas peças e nove no site. As mudanças do site
foram aprovadas pelo Victor na bancada, em 29/12/2026. Cada conserto tem a prova que reprova na 0.117.0.

### Adicionado

- **`isRowSelectable` na `DataGrid`** (web): diz quais linhas a pessoa pode marcar. As outras aparecem desligadas e ficam fora da conta do
  "selecionar todos".

### Corrigido

- **A `DataGrid` no uso de um app** (web): marcar uma linha ou redesenhar não volta mais à página 1; o "selecionar todos" não fica preso no
  tracinho quando o app recusa uma linha; o cabeçalho preso à página não desce com um `Select` ou um `Dialog` aberto; o texto digitado no
  painel de uma linha não aparece no da outra; o anel de foco do cabeçalho sai inteiro.
- **`RadioGroup` e `CheckboxGroup` com a opção dentro de uma caixa** (web): num `Stack`, num `Fragment` ou num componente do app, nada vinha
  marcado e o app não era avisado.
- **A `ListBox` continua no Tab** (web) quando o item em foco sai da lista, e a explicação da opção não se perde quando o `id` do app tem espaço.
- **O Esc no `SearchField` dentro de uma janela** (web): o primeiro só limpa o texto; antes, fechava a janela junto.
- **O `Field` reconhece o controle em qualquer lugar** (web): numa página de servidor, embrulhado por um componente do app ou dentro de uma
  caixa de arranjo, o campo saía sem nome, sem dica e sem erro para o leitor de tela.
- **O `Form`** (web): o foco vai ao primeiro campo recusado também quando ele é grupo, data ou arquivo; o `requestSubmit` chamado ao
  escolher leva a escolha nova.
- **Peça de tabela dentro de um `Prose`** (`@aurea-uds/core`): a `DataGrid`, a `Table` e o `Calendar` encolhiam ao texto e deixavam um vazio à
  direita. A tabela pura do texto não muda.
- **O canto da caixa de exemplo do `CodeBlock`** (`@aurea-uds/core`, `previewLayout="stacked"`): a curva de fora e a de dentro são a mesma.

### Muda para quem usa

- `DataGrid`: a linha que não se marca não leva `aria-selected`; com a `page` controlada, o `onPageChange` avisa quando a busca, o filtro, a
  ordem ou o tamanho da lista mudam a página.
- `SearchField` só de leitura: o Esc não apaga mais o texto; segue para quem está em volta.

### Site

- O Início alinhado; o nome da peça inteiro no título; o exemplo do alto mostra a peça, na cor certa; os cartões do Quick Start; a caixa de
  exemplo com o título e o "Full width" no lugar; um número só de componentes, hooks e versões; a página de saúde em inglês, por assunto e com
  a rodada semanal; e, em Tokens, toda cor se vê e as frases dizem a verdade.

## [0.117.0] — 2026-12-28

✅ **Publicada em 29/12/2026, entre 08:11 e 08:12 (Brasília, medido no npm: `native`, `react`, `contracts` e `core` às 08:11, depois
`fonts`, `icons` e `tokens` às 08:12), pela publicação em etapa, da junção do pedido #222** (`7fc561440`).

**Os doze primeiros consertos da verificação de prontidão da 1.0** (27/12/2026): o que falhava no uso. Cada defeito foi reproduzido
na 0.116.1, e a prova de cada um reprova nela. Quase nada muda na tela: o que se vê está em "Site" e no `Card.Media`.

### ⚠ Pode quebrar a compilação

- **`DatePicker`** (web e nativo) aceita `null` em `value` e `defaultValue`. Quem lê o tipo dessas duas props pode ver TS18047,
  TS2322 ou TS2345.

### Corrigido

- **O formulário manda o que a pessoa escolheu** (`Form`, `Field`, web). Um `Field` com `name` em volta de uma caixa de marcar, um
  número, uma data, uma lista ou uma cor entrega o valor do controle; o controle desligado fica fora do envio; o foco vai ao
  primeiro campo com erro em toda recusa, e a frase que veio do servidor não segura o envio seguinte.
- **O `Combobox` e o `MultiCombobox` reconhecem a escolha pelo `value`** (web), e não pelo objeto: com a lista recriada ou vinda
  de uma busca nada aparecia marcado, e a mesma opção virava duas etiquetas. O campo mantém o nome com a lista aberta; o texto
  da etiqueta abre a lista dentro de `Tabs`, `Table` e `DataGrid`; o Esc com a lista fechada não apaga as escolhas.
- **A data e a hora se digitam no celular** (`DateField`, `TimeField` e `DatePicker mode="time"`, web): cada parte abre o teclado da
  tela. No iPhone e no iPad a parte é um campo de texto, para o VoiceOver alcançar.
- **O ano da data é o que está na tela** (web): "26" virava 1926, e a tela pulava enquanto se digitava. O `DatePicker` se limpa
  com `null`.
- **O botão de Parar da conversa não envia o rascunho** (`MessageComposer`, web): no toque duplo, o segundo caía no botão de
  enviar.
- **O tocador e as fotos seguem o endereço novo** (`MediaPlayer`, `Image`, `Card.Media`, `Avatar`, web e nativo): trocar o arquivo
  deixava o tocador travado, e a foto que falhou uma vez não voltava. No `Card.Media` com `srcDark`, o tema claro mostrava as
  duas fotos, uma embaixo da outra; agora só a do tema. E o desenho da foto que falhou volta ao meio do cartão.
- **O teclado na `DataGrid`** (web): o que se digita num campo dentro da célula fica no campo, o Enter vai ao controle da célula e
  as setas seguem a ordem que se vê.
- **O botão ocupado continua no foco** (`Button` e `IconButton` com `loading`, web): perdia o foco para a página. Ele não age
  enquanto está ocupado.
- **A fila do `FileInput` se guarda no estado do app** sem aviso do React, com um aviso por mudança (web).
- **O nome certo no leitor de tela** (`EventStream` e `Sidebar`, web): duas listas com o mesmo `id` de item trocavam os nomes.
- **O cabeçalho preso da `DataGrid` com colunas que se alargam** (web) fica inteiro: um pedaço dele subia com as linhas.
- **A gaveta com a letra do navegador aumentada** (`AppShell` e o `aurea.js`): abria só com ícones, e o Ctrl+B recolhia a lateral por
  trás. E as frases do `aurea.js` ("Dismiss notification", "More") saem na língua da página.

### Muda para quem usa

- `Button` e `IconButton` com `loading` usam `aria-disabled`, e não `disabled`: `toBeDisabled()` e `.btn:disabled` não os pegam mais,
  e o `onKeyDown` do app não recebe a tecla que acionaria o botão.
- `MessageComposer`: o `onStop` não recebe mais o evento. Depois de um aperto no botão, o seguinte só vale passado meio segundo.
- `Checkbox` com `value` dentro de um `Field` com `name` entrega `true` ou `false`.
- `EventStream` e `Sidebar`: o `id` do HTML é gerado; o do app continua em `data-event-id`.
- `aria-labelledby` no `Combobox` e no `MultiCombobox`.

### Site

- **Três páginas de padrão não abrem mais cobertas pela busca de comandos:** a busca abre por um botão, ou pelo Ctrl J.

## [0.116.1] — 2026-12-22

✅ **Publicada em 22/12/2026, entre 11:38 e 11:39 (Brasília, medido no npm: `native` às 11:38, depois `react`, `contracts`, `core`,
`fonts`, `icons` e `tokens` às 11:39), pela publicação em etapa, da junção do pedido #216** (`c4430453`).

**As seis correções da reauditoria independente da Codex da 0.116.0** (21/12/2026; o relatório e as provas ficam fora do
repositório, na pasta da auditoria), revalidadas por ela no candidato `7ffea18`, e a cor dos rótulos do gráfico com o Recharts
3.11. Só correção: nenhuma prop, token ou nome muda.

### Corrigido

- **A janela do DatePicker do nativo tem nome no navegador** (`@aurea-uds/native/system`, AUR-025). O elemento com o papel
  `dialog` é o que o `react-native-web` cria, e o rótulo ficava só no painel de dentro: a janela do calendário e a do relógio
  saíam sem nome. Agora ela leva o nome do campo. No Android e no iPhone nada muda.
- **O botão de segurar é lido uma vez no navegador** (`@aurea-uds/native`, AUR-026: o Button e o LinkButton com
  `onHoldConfirm`). O nome saía em dobro ("Hold to delete Hold to delete") e, na troca do texto, soletrado. As cópias que são
  só desenho saem da leitura. No Android e no iPhone nada muda.
- **O calendário do DatePicker da web cabe no espaço que há** (`@aurea-uds/core`, AUR-028). A janela dele era limitada à
  largura da tela menos 32, e numa área estreita a última coluna de dias ficava para fora. Agora o limite é o espaço que o
  motor mede como disponível (`--available-width`). Numa tela comum nada muda: ele já cabia.
- **A cor dos rótulos do Chart com o Recharts 3.11** (`@aurea-uds/core`, AUR-027). O Recharts 3.11 escreve a cor do rótulo do
  eixo em linha, e ela vencia a da Aurea: no escuro, o contraste caía de 7,76 para 3,47. A regra do core volta a valer. Para
  trocar a cor, o app muda `--muted-foreground` no contêiner do gráfico; uma regra com `!important` direto no texto do eixo
  não vence mais a do core.

### Site

- **O menu do celular no exemplo do Header abre na barra da pessoa** (AUR-024). A cópia parada do Playground tinha o mesmo
  `id` da peça viva, e o botão abria o painel da cópia.
- **A caixa de exemplo do calendário volta ao tamanho ao fechar**, também com menos movimento (AUR-029), e em 320 ela alarga
  alinhada enquanto o calendário está aberto (AUR-028).
- **O Playground do Chip mostra cada variante com a cor dela** (AUR-036), e o código copiado não leva mais o tom do exemplo.

## [0.116.0] — 2026-12-15

✅ **Publicada em 16/12/2026, entre 12:00 e 12:02 (Brasília, medido no npm: `native` às 12:00, depois `react`, `contracts`, `core`, `fonts`, `icons` e `tokens` às 12:02), pela publicação em etapa, da junção do
pedido #210** (`78ab75d5`).

**As correções da reauditoria independente da Codex da 0.115.1** (14/12/2026; o relatório e as provas ficam fora do
repositório, na pasta da auditoria). Cada falha foi reproduzida antes da mudança, com a prova que reprova na 0.115.1 e
passa aqui. As mudanças de tela foram aprovadas pelo Victor na bancada, em Gold e Ember, claro e escuro.

### Corrigido

- **No navegador, o `DatePicker` do nativo abre o calendário e o seletor de hora da Aurea** (`@aurea-uds/native/system`,
  AUR-017). Antes ele punha o campo de data ou de hora do navegador, invisível, por cima do gatilho: duas paradas de Tab no
  mesmo controle, e a do campo sem foco à vista, também nas cores forçadas. Agora o gatilho é uma parada de Tab só, com o
  foco à vista, e abre na janela presa a ele o calendário (as setas, Home e End, PageUp e PageDown, Enter, o Esc com o foco
  de volta, o mínimo e o máximo, a escrita da direita para a esquerda) ou as colunas da hora e do minuto (o minuto de 5 em
  5, AM e PM no relógio de 12 horas; escolher o minuto fecha). Cada coluna e a grade dos dias são uma parada de Tab. No
  Android e no iPhone continua o diálogo do sistema.
- **O `Slider` elástico estica no Firefox** (`@aurea-uds/react`, AUR-021). O arrasto se ouvia na raiz da peça, e no Firefox
  o mouse é o ponteiro 0, que o motor não prende ao controle: fora da peça nenhum movimento chegava, o trilho não esticava
  e soltar fora deixava a peça arrastando. Agora o arrasto se ouve no documento enquanto dura.
- **A `Toolbar` de marcação pura separa o que ela controla do que devolve ao app** (`@aurea-uds/core/js`). Durante o uso, o
  `aria-expanded` do "More" é do Core; ao soltar a barra, ele volta ao valor do HTML só se ainda tem o último valor do Core.
  A largura máxima que não é a última do Core (outro número ou `!important`) é do app, e a medida seguinte a respeita.
- **A declaração da `DataGrid` não depende de como o app instalou os pacotes** (`@aurea-uds/react`). O tipo dos recursos da
  grade saía com um `import()` por item, e o nome do módulo vinha das pastas instaladas — numa instalação, um pacote que o
  app não tem. O tipo agora é escrito com os nomes do `@tanstack/react-table`; os nomes de filtro aceitos não mudam.
- **O alvo de toque nas telas estreitas** (`@aurea-uds/core`, `@aurea-uds/react`; o axe em 320, 375 e 768). As setas de
  mudar o mês do `Calendar` passam de 24 ao tamanho da casa do dia (`--control-h-md`), como na referência; antes, coladas
  e com uma faixa coberta, ficavam abaixo de 24 × 24. O `DependencyGraph` ao abrir e no "caber na tela" não encolhe além de
  0,45, onde o nó tem 24 de altura (numa tela de 375 ele ia a 0,33, com o nó a 19); o que não cabe se arrasta, e os botões
  de zoom continuam indo até 0,1. Aprovado pelo Victor na bancada.
- **O `LogStream` recebe o foco do teclado** (`tabIndex={0}`), para o registro que rola se rolar sem mouse.
- **A barra estreita do `AppShell`** (sem `topbar`, abaixo de 1024) é um `<header>`, como o `Header` do outro ramo: a marca
  fica numa região da página para o leitor de tela.

### Mudado

- **A descrição do `@aurea-uds/tokens` diz o perfil de referências** (AUR-004): o arquivo de tokens segue o DTCG com o
  perfil de referências da Aurea (as referências se resolvem por tema, marca e densidade). Nenhum valor muda.

### Site

- **O site usa a Aurea no que faltava** (AUR-016): o rodapé, o "Back to top" e o "Expand code" com o `Button`; os códigos da
  página Hooks com o `CodeBlock`; e um endereço que não existe mostra uma página com o topo do site e dois caminhos de volta
  (antes, uma página em branco). A caixa "Try it" do `useSidebar` cabe no cartão.
- **A janelinha aberta dentro de uma caixa de exemplo cabe nela** (AUR-018): o calendário do `DatePicker`, a escolha de cor
  e o campo de data saíam pelo topo da caixa, e o clique caía na página. A caixa cresce enquanto a janelinha está aberta e
  volta ao fechar.
- **A frase de erro só é citada enquanto aparece** (AUR-020), nos exemplos do `DatePicker`, do `Combobox` e do
  `MultiCombobox`.
- **As páginas carregam menos** (AUR-008): o motor de arrumar do mapa só vai à página do `DependencyGraph`, e o editor de
  código só às páginas que o usam (a página da `DataGrid`: 2,40 MB → 1,98 MB).
- **Exemplos novos**: ligar e desligar (`pressed`) no `Button`, no `LinkButton` e no `ThemeToggle` do nativo; o botão de
  recolher em todos os jeitos na página do `AppShell`; a barra de ícones da `Toolbar` e três padrões vizinhos pelo
  `ToolbarButton`. No `Badge`, os exemplos "ring" e "A count that empties" no meio da caixa (no segundo, o sino sozinho em cima,
  e ele não anda quando o texto muda), e no do nativo, "Hidden while it loads", a carta que não anda ao tocar "Refresh".

---

## [0.115.1] — 2026-12-13

✅ **Publicada em 14/12/2026, às 08:24 (Brasília, medido no npm: `native`, `react`, `contracts`, `core`, `fonts`, `icons` e `tokens` às 08:24), pela publicação em etapa, da junção do
pedido #209** (`dcd79fe5`).

**As correções da revalidação independente da Codex da 0.115.0** (12 e 13/12/2026; o relatório, a matriz e a devolutiva
ficam fora do repositório, na pasta da auditoria). Cada falha foi reproduzida antes da mudança, com a prova que reprova na
0.115.0 e passa aqui.

### Corrigido

- **A `Toolbar` de marcação pura que entra DEPOIS de a página abrir ganha o "More"** (`@aurea-uds/core/js`). O `aurea.js`
  ligava o menu só nas barras que existiam ao abrir. O palco de testes do site troca a prévia a cada escolha, e a barra
  deitada que voltava depois da em pé ficava em duas linhas (88 de altura, a 320 e a 390), sem o botão; só a recarga
  consertava. Agora a barra que entra também se liga, e a que sai se desliga inteira (o ouvinte de `resize`, os
  observadores, o menu aberto). A prova (`toolbar-mais.spec.ts`) alterna três vezes e conta os ouvintes e os observadores
  vivos; reprova sem a limpeza (13 contra 12). A barra em pé e a do React não mudam.
- **A mesma `Toolbar` de marcação pura, tirada e recolocada, mede o lugar novo** (`@aurea-uds/core/js`; achado na
  revalidação da Codex do candidato 0.115.1). A barra que saía se desligava, mas ficava marcada com `data-overflow`: o mesmo
  nó, recolocado noutro lugar, parecia já ligado e ficava sem observador — as três ações que tinham ido ao "More" a 145
  continuavam lá a 500, mesmo redimensionando. Agora a barra que sai volta ao estado de antes de ligar (sem a marca, sem os
  botões escondidos, sem o "More" que o `aurea.js` criou e sem os ouvintes dele), e liga de novo quando volta — também
  quando é movida na mesma tarefa. A prova tira e recoloca o mesmo nó três vezes, com o menu aberto e fechado, e conta os
  ouvintes e os observadores.
- **A desmontagem da `Toolbar` de marcação pura respeita o que é do app** (`@aurea-uds/core/js`; achado na revalidação da
  Codex do candidato 0.115.1-b). O "More" escrito no HTML pelo app volta como estava — escondido ou não, sem o
  `aria-haspopup` e o `aria-expanded` que o Core pôs; antes, posta em pé, a barra deixava o botão à vista e sem ação. E a
  barra que sai solta só o `max-inline-size` que ela mesma pôs: o valor que o app escreveu depois de ligar fica. E só volta
  ao de antes o que ainda tem o valor do Core (a revalidação do candidato 0.115.1-c): o `aria-haspopup` que o app escreve
  no "More" depois de ligar fica, e o `max-inline-size` que o app regrava com `!important` fica, com a prioridade.

### Site

- **A página do `Chip` com os exemplos dela**: os 18 tons em três grupos e a contagem no canto de um botão, que some no zero,
  mostra o zero (`showZero`) e se esconde sem mover o botão (`invisible`). Antes, esses valores só apareciam na página do
  `Badge`. Aprovado pelo Victor na bancada (*"Só o Chip"*). As outras páginas mudam só na numeração dos exemplos.

### Ferramentas (não vão nos pacotes)

- **A montagem do site pelos pacotes e a trava do Copy numa pasta com espaço, no Windows** (`scripts/executar.mjs`): o pnpm
  e o npm rodavam com `shell: true`, que junta os argumentos sem aspas, e o caminho `C:\Problemas aurea\…` chegava partido.
  Medido numa cópia da 0.115.0 numa pasta com espaço, com os `dist` escondidos: pelos tarballs e pelo npm, 1.502 arquivos e
  os 17 comparados iguais aos da produção.
- **O teste no Android volta a rodar**: a conferência das props do app de prova (`apps/native-smoke/conferir-props.mjs`)
  reprovava desde a 0.62.0, porque `CheckboxProps` e `IconButtonProps` viraram `type` composto; o `rodar.mjs` parava no
  passo 2. E a tela de abertura ganha os blocos da barra de etapas e da data.

### Fica aberto

- **O foco do `DatePicker` do nativo no navegador** (o campo invisível por cima do gatilho). A borda de foco foi mostrada na
  bancada e não foi aprovada; o Victor pediu o calendário da própria Aurea no lugar do calendário do navegador. As cinco
  exceções continuam na lista do alto contraste.

---

## [0.115.0] — 2026-12-12

✅ **Publicada em 12/12/2026, entre 13:43 e 13:45 (Brasília, medido no npm: `native` e `react` às 13:43, depois `contracts`, `core`, `fonts` e `icons` às 13:44, `tokens` às 13:45), pela publicação em etapa, da junção do
pedido #208** (`6b15ae13`).

**A segunda leva das correções da auditoria independente da Codex** (10 a 12/12/2026; os relatórios e a devolutiva ficam
fora do repositório, na pasta da auditoria): o lote C (o que muda aparência — AUR-002, AUR-003, os três itens parados do lote
A e as lacunas de exemplo do catálogo, com o C2 na web e o C3 no nativo) e o lote D (o site montado do npm — AUR-016). Cada
mudança de aparência foi aprovada pelo Victor na bancada (Gold e Ember, claro e escuro); a barra de ferramentas, escolhida
olhando as propostas (*"O menu Mais"*).

### ⚠ Pode quebrar a compilação

- **`toolbarMore`**, frase nova no `AureaStrings` da web ("More" / "Mais"): quem monta o `AureaStrings` inteiro à mão
  precisa dela.
- **`Sidebar.Toggle` e `AppShell.SidebarToggle`** (web) deixam de aceitar `href`, `target`, `rel`, `download`, `fullWidth`,
  `grow`, `keepWidth` e `loading` (o Victor, 10/12/2026: *"Tirar do tipo nos dois"*). O botão de recolher não é link, não
  ocupa a largura e não fica ocupado; para um link ou um botão largo, `IconButton` ou `Button`.
- **`IconButton` e `CloseButton`** (web) deixam de aceitar `keepWidth`, e o **`ThemeToggle`** (web) deixa de aceitar
  `keepWidth` e `grow`: redondos e sem texto que troca, não faziam nada.
- **`IconButton` e `ThemeToggle`** (nativo) deixam de aceitar `onHoldConfirm`, `holdDuration` e `holdConfirmed`: segurar
  não enchia, e o toque agia na hora (*"Tirar do tipo"*, 11/12/2026). Como na web.
- **`Textarea`** (nativo) deixa de aceitar `multiline` e `secureTextEntry`. A caixa alta é sempre de várias linhas (o
  `multiline` já era ignorado); para uma linha, `Input`; para senha, `PasswordField`.

### Mudado

- **A `Toolbar` deitada fica sempre numa linha só** (web). O que não cabe sai do fim para o começo e vai para o botão de
  três pontinhos ("More"), que abre o menu da Aurea com o ícone e o nome de cada um; com mais espaço, os botões voltam. O
  botão só existe quando algo saiu. O item do menu aperta o botão de verdade; o desligado vem desligado; o botão de ligar
  vira item de marcar. As setas pulam o que saiu. A barra em pé não muda. Antes, a barra quebrava a linha dentro da
  cápsula (o mapa de rede com 2 linhas a 1280 e 3 a 390, a barra amarela de seleção). O `@aurea-uds/core/js` faz a mesma
  conta para a barra de HTML puro (`data-more-label` dá o nome do botão); sem o script, a barra quebra como antes.
- **O `Stepper variant="bar"`**: o toque de cada etapa passa a 44 de altura (a barra que se vê continua com 12), como o
  nativo já tinha; abaixo de 48em a barra desce para uma linha só dela, com o nome e a conta em cima — na web e no nativo
  (abaixo do `breakpointMd`). Em 390, o toque de cada etapa do Quick Start passa de 13,5 × 12 para 54 × 44.

### Corrigido

- **A barra amarela de seleção** (`Toolbar tone="brand"`, web) tinha os botões no branco dos controles com a letra feita
  para ficar sobre a cor da marca: na Ember clara, branco sobre branco; com o mouse em cima, a letra quase sumia (Ember
  escura e Gold escura); no alto contraste, nas duas marcas, tinta sobre tinta. Agora o fundo é o `--white` e a letra o
  `--brand-yellow-ink`; com o mouse em cima, o branco a 88% com a tinta. Na Gold clara, parado, nada muda. Aprovado pelo
  Victor na bancada, Gold e Ember, claro e escuro, normal e alto contraste (*"Pode levar"*, 12/12/2026).
- **O `IconButton` com `fullWidth`** (web) ficava com 36 de largura; agora enche a linha.
- **As `Tabs` com `loopFocus={false}`** param na primeira e na última aba, também nas páginas que carregam o
  `@aurea-uds/core/js`; o clique numa aba desligada não a marca mais como escolhida; no `CodeBlock` com prévia, a seta leva
  o foco e a escolha juntos. A lista de abas que uma peça cuida sai com `data-aurea-managed`, e o script do core a deixa
  em paz.
- **O `EventStream` com `follow`** rola só a caixa onde a lista está, nunca a página em volta.
- **O `Code` com `numeric`** (web) passa a classe, como o `Text` (o atributo ia para o HTML, com o aviso do React).

### Site

- **Toda variação de peça tem um exemplo que funciona** (as lacunas do catálogo da auditoria): o botão de recolher em cada
  aparência, tom e tamanho; os botões com link, largura, ocupado e acabamentos; os campos obrigatórios, desligados, só
  leitura e com erro; o leiaute e o texto; o mapa de rede, as listas que carregam e os avisos; e, no nativo, os campos de
  escolha, os botões, a navegação e a imagem. O `Chip` fecha pela página do `Badge` (é o mesmo componente).
- **O atalho Ctrl K** do topo na cor do texto (era 3,86:1 a 4,18:1; agora 8,89:1 a 12,85:1).
- O exemplo do `NavList` desenha o ponto verde que o código mostra; o Playground oferece `aria-invalid` no lugar do
  `invalid` só do nativo.
- **O site sai depois do npm, montado do npm** (AUR-016): o automático publica a versão `latest` do npm, no commit que a
  atestação do npm diz ter publicado; o manual (com o botão de sempre) publica o último verde do `main` só se os sete
  pacotes dele estão no npm. O site diz de que Aurea foi feito em `/aurea-pacotes.json` (origem, versão, sha256, commit).

## [0.114.0] — 2026-12-10

✅ **Publicada em 10/12/2026, entre 21:59 e 22:00 (Brasília, medido no npm: `native`, `react` e `contracts` às 21:59, depois `core`, `tokens`, `fonts` e `icons` às 22:00), pela publicação em etapa, da junção do
pedido #207** (`3e005df4`).

**A leva das correções da auditoria independente da Codex** (10/12/2026; os relatórios e a devolutiva ficam fora do
repositório, na pasta da auditoria): o lote A (o import que o site ensina existe, e o texto do botão Copy compila — AUR-001,
AUR-009, AUR-010 e AUR-013) e o lote B (os achados sem mudança de aparência — AUR-004 a AUR-008, AUR-011, AUR-012, AUR-014 e
AUR-015). Nenhuma peça muda na tela. O que muda aparência (AUR-002, AUR-003, as lacunas de exemplo) e o site montado do npm
(AUR-016) vêm depois, com bancada.

### Adicionado

- **`usePortalContainer` e `useReorder` saem pela porta raiz do `@aurea-uds/react`** (web). Os dois estavam no contrato
  publicado desde a 0.6.0, com ficha e página, e nunca tinham saído: o import do guia dava "não existe". O `useReorder` abre
  com os nomes em inglês (o Victor, 10/12/2026: *"Vira público, em inglês"*): `ref`, `grabbed`, `announcement`,
  `onHandleKeyDown`, `onHandlePointerDown`, `onPointerMove`, `onPointerUp`, e os tipos `ReorderState` e `ReorderOptions`.
- **A trava do Copy** (`scripts/copy-compila.mjs`, na CI): empacota os sete pacotes, instala num projeto fora do repositório
  e compila o texto EXATO de cada botão Copy, de cada forma do Playground e de cada "Copy Markdown" do site; importa cada
  peça pelo Node ESM; trechos plantados reprovam a cada rodada. Na 0.113.0, 988 textos falhavam; agora, nenhum.

### Corrigido

- **O import de cada exemplo sai pela porta que o pacote exporta** (o site): o `Chart` de `/chart`, a `DataGrid` de
  `/data-grid`, o `PhotoInput` do nativo de `/system`, as peças do motor de gráfico do `recharts`, o `View` do
  `react-native`, e a peça do app de `./your-app`, com uma linha que diz que é do app. O mapa é um só
  (`scripts/portas-dos-exemplos.mjs`), lido pelo gerador e pelas duas travas. O exemplo que começa por declaração, o texto
  com peça dentro, as páginas de guia, o "Copy Markdown" e a página Hooks saem como arquivo inteiro.
- **O código do Playground compila** (o site): escreve todas as props do exemplo (lista, objeto, peça, função), a escala na
  prop que a ficha diz (`surface` na `Section`, `orientation` no `ToggleGroup` e na `Toolbar`) e a prop que o ramo do tipo
  exige (`Card interactive`, `Card brand`, `AccessGate mode="disable"`); o estado `invalid`, que só existe no nativo, sai do
  Playground web do `Input`.
- **O `useDeslize` é interno** e perde a ficha e a página; o estado `sliding` passa às fichas do `SegmentedControl` e do
  `Tabs`.
- **Os tokens do nativo seguem a cascata do CSS** (o lote B): no tema claro e nas marcas sobre ele, `oracle-300` e
  `oracle-400` davam o `chart-1` e o `chart-2`; agora dão o `chart-4`, como o CSS. Nenhuma peça do nativo usa os dois.
- **A busca do site acha as 12 páginas que só existem no nativo** (`Screen`, `BottomSheet`, `PhotoInput`…), no modo Native.
- **O `ColorArea`** diz na ficha que `xChannel` e `yChannel` não aceitam `alpha`; a tabela do `Card` do nativo diz em que
  ramo cada prop é obrigatória; o Quick Start diz a versão mínima do React Native que o pacote pede (0.82), lida do
  `peerDependencies`; o link "Controls and density" da página de tokens aponta para a seção certa.
- **A superfície de API** (`@aurea-uds/contracts`) é projetada pelos pontos de entrada do `exports`: cada nome diz por qual
  porta sai, e o que é interno vem marcado (`internal`). O JSON de tokens documenta como as referências se resolvem.
- **O `STATE.md` conta por espécie** (componente, gancho, ficha do nativo, membro composto): nenhum número passa da população.

### Medido, sem mudança

- **A carga das páginas** (o lote B, AUR-008): Início 0,92 MB, Button 1,29 MB, DataGrid 2,10 MB de subrecursos
  comprimidos (10 rodadas a frio, Chromium 149). O orçamento fica para o Victor decidir.

## [0.113.0] — 2026-12-09

✅ **Publicada em 10/12/2026, entre 04:45 e 04:46 (Brasília, medido no npm: `tokens`, `react`, `native`, `fonts` e `icons` às 04:45, depois `contracts` e `core` às 04:46), pela publicação em etapa, da junção do
pedido #206** (`7ee66c46`). Leva a 0.112.0 junto.

**A leva de 09/12/2026, antes da auditoria da 1.0:** o padrão novo do `AppShell` (o lote 156, a B que o Victor escolheu na
bancada funcional — *"B aprovado"* —, [ADR-0097](decisions/0097-o-padrao-novo-do-appshell.md)), os consertos da lateral que
ele cobrou olhando (*"so aprovo depois de tudo esta consertado, o alinhamento dos icones do sidebar, o negocio do usuario la
de baixo deselinhado"*), os exemplos da `Sidebar` como app com o botão de recolher, a trava do site (o lote 154), as
pendências técnicas (o lote 155) e a página de acessibilidade que diz a WCAG 2.2.

### ⚠ Pode mudar a tela

- **O `AppShell` tem um padrão novo** (web): sem nenhuma prop do arranjo, a lateral de canto vai do alto até embaixo, com a
  marca no topo dela; a barra de cima fica só sobre o conteúdo, com o botão de recolher no começo (recolhida, a trilha de
  ícones) e a chave de claro e escuro no fim, sem linha embaixo. Sem nada para a lateral (nem `navItems`, nem `navigation`,
  nem `sidebarFooter`), continua o arranjo `app`, sem lateral. O `layout="docs"` não recolhe por padrão, e quem controla o
  `sidebarCollapsed` com o próprio botão não ganha um segundo. Para voltar: `layout="app" sidebarCollapsible={false}
  themeToggle={false}`; quem já usava `layout="sidebar"` com a flutuante passa `sidebarVariant="floating"`; quem já põe uma
  `ThemeToggle` no `topbarActions` passa `themeToggle={false}`. A página Migration diz tudo. O site passa os dois desligados
  e fica igual.
- **A moldura alinhada** (`AppShell layout="sidebar"`): a marca da lateral na mesma linha da barra de cima (o topo da lateral
  de canto com 56; o centro do logo estava a 38, o da barra a 28); a barra com o recuo do cartão do conteúdo (16, era 20); no
  celular, a trilha na mesma linha do botão da gaveta (ia para uma segunda linha, no meio).
- **A `Sidebar` alinhada** (web): recolhida, os ícones, o logo, a foto e o sair no centro da trilha (os ícones estavam 7,5 à
  esquerda — a barra de rolagem do meio ocupava 15 de largura); o meio que rola ganha a barra fina, e o topo e o pé recuam o
  que a barra ocupa (a lista e a caixa da pessoa acabam juntas, rolando ou não); a caixa da pessoa com 8 em cima e embaixo
  (eram 12 e 4) e a foto na linha do logo e dos ícones (20, era 16); recolhidos, o topo e o pé centram o que o app põe neles;
  com a barra sempre à vista, os ícones também no centro.
- **O botão de recolher da `Sidebar` fora do `AppShell`** não some mais abaixo de 1024 (só dentro do `AppShell`, onde a
  lateral vira gaveta).

### Adicionado

- **`AppShell themeToggle`** (web): a chave de claro e escuro na ponta da barra de cima, depois do `topbarActions`. Padrão
  ligado; `false` tira.

### Corrigido

- **A `Sidebar` dentro de outra lateral e a coluna da direita** (web): com o botão de recolher ligado, a `Sidebar` que o app
  põe na `navigation` do shell e a coluna da direita (`aside`) pegavam o `id` do shell (`aurea-shell-nav`, dois no documento)
  e recolhiam junto. Agora ficam fora do estado da lateral.
- **`QRCode` aceita a biblioteca do QR 0.7** (SOCK-01): o par opcional do `@aurea-uds/react` passa de `qr ^0.6.0` para
  `qr ^0.6.0 || ^0.7.0`, e as provas rodam na 0.7.2. Quem está na 0.6 não precisa mudar nada. A 0.7 não tem aviso de
  segurança, e o desenho do QR não muda: a matriz sai igual, bit a bit, nas duas versões.

### O site

- **A trava do site** (`scripts/trava_do_site.py`) passa a valer: é o check 52 do `validate.py`, e roda na CI. O CSS do site
  inteiro (o do gerador e as folhas do site B) não escreve cor nem medida fora dos tokens, não muda uma peça da Aurea por
  dentro e não faz controle à mão. O que o site já ajustava por cima das peças (o desenho do site B, aprovado) fica numa lista
  congelada, por grupo e com o motivo, que só encolhe (`scripts/trava_do_site.congeladas.json`). A trava lê o seletor com
  `:is()`/`:where()` por inteiro. As medidas do CSS do site passam aos tokens de mesmo valor, e os ícones do site ao
  `size="sm"` do `Icon`; nada muda na tela.
- **Os exemplos da `Sidebar` viram app**: cada um com a barra de cima, o `Sidebar.Toggle` e o título; a moldura cresce ao
  recolher. O exemplo "anchor" do `Badge` prende o selo do sino redondo ao círculo (`anchorShape="circle"`).
- **O `AppShell`**: o exemplo "Default", primeiro da página, com o padrão novo; os que ensinam o arranjo antigo dizem
  `layout="app"` (o antigo "The frame of a whole application" passa a se chamar "The bar across the window").
- **A acessibilidade diz a WCAG 2.2**: a página, a do caminho até a 1.0 e o contrato dizem que a varredura confere a 2.0, a
  2.1 e a 2.2, e que cinco dos seis critérios novos da 2.2 não têm regra automática.

## [0.112.0] — 2026-12-09

✅ **Não saiu sozinha: foi publicada dentro da 0.113.0**, em 10/12/2026, entre 04:45 e 04:46 (Brasília, medido no npm).

**O lote 153: os últimos efeitos do kit, depois da 0.111.0.** O que a conferência de 05/12/2026 achou pela metade (o
"Escrever" da lateral e a inclinação da abertura) e as três coisas que uma sessão tinha deixado de fora sem perguntar ao
Victor — o gasto em barras, a olhada rápida no celular e o anel do retrato. Tudo visto na bancada funcional, hoje ×
proposta, na Gold e na Ember, nos dois temas, com e sem "menos movimento" (o Victor, 09/12/2026: *"pode, aprovo os dois;
a, b e c sim"*). A regra de movimento é a da ADR-0096: tempo e curva só dos tokens, e com menos movimento nada se move.

### Adicionado

- **`CostMeter segmentsLayout="bars"`** (web): cada parte do gasto ganha uma barra — a maior enche a barra inteira, as
  outras na proporção dela — e as barras enchem uma depois da outra quando o medidor aparece, com a mola suave. O valor
  continua escrito ao lado. Sem a opção, a lista de antes (`"list"`, o padrão).
- **`Dialog origin`** (nativo, o mesmo nome da web): a janela nasce de uma `View` (a que envolve um `Card`) e volta para
  ela ao fechar, com a mola firme — a "olhada rápida". Medida à mão nas duas caixas (o aparelho não tem a passagem pronta).
  Sem `origin`, com menos movimento, ou aberta antes de o sistema responder, a janela de sempre. ⚠ Visto no navegador
  (`react-native-web`); falta o teste num aparelho Android.
- **O "Write" da `Sidebar`** (web, só exemplo): o botão do app no `header` da lateral e a `Dialog` com `origin` apontando
  para ele — a janela de escrever cresce do botão e volta para ele. Nenhuma opção nova na lateral.

### Mudou

- **`Section variant="hero"` com `reveal`** (web): a imagem ao lado do texto assenta de uma leve inclinação 3D (chega
  deitada para trás, presa pela borda de cima, e se endireita com a mola suave). Quem já usa `reveal` passa a ver isso.
- **`AvatarGroup`** (web): sob o mouse, o retrato que vem para a frente ganha um anel na cor da marca — uma exceção do
  Victor à regra "sem linha" ([ADR-0072](decisions/0072-sem-linha.md)), nomeada no `tests/unit/sem-linha.test.tsx`.

### As provas

- `tests/unit/lote153-ultimos-efeitos.test.tsx` e `tests/unit/native-lote153-janela.test.tsx`: com o pacote de antes (a
  0.111.0), 7 das 11 reprovam; as 4 que passam são as guardas (sem a opção, sem `origin`, menos movimento).

---

## [0.111.0] — 2026-12-05

✅ **Publicada em 05/12/2026, entre 12:41 e 12:42 (Brasília, medido no npm: `native`, `react` e `contracts` às 12:41, depois `core`, `fonts`, `icons` e `tokens` às 12:42), pela publicação em etapa, da junção do
pedido #204** (`55b46d64`).

**A leva 147 a 152: o resto dos efeitos do kit, tudo.** Os efeitos que faltavam nas peças que já existem, inclusive os que
pedem uma opção nova na peça (o Victor, 04/12/2026: *"vamos fazer tudo"* e *"sim, abra as seis com tudo"*), em seis lotes
por assunto — os campos de texto (147), os campos de escolha (148), os botões e a navegação (149), os avisos e as janelas
(150), os gráficos e as tabelas (151) e os agentes, a conversa e os blocos de página (152) — numa versão só. Cada lote visto
pelo Victor na sua bancada funcional, hoje × proposta, na Gold e na Ember, nos dois temas, com e sem "menos movimento"
(*"bancada aprovada"*, 04/12/2026). A regra de movimento é a da ADR-0096: tempo e curva só dos tokens, e com menos
movimento nada se move.

### ⚠ Pode quebrar a compilação

- **Frases novas no `AureaStrings`** (quem passa um objeto de frases inteiro precisa acrescentá-las): `fileDropActive`
  ("Drop to add", o lote 147, web), `chatStop`, `chatReactions`, `eventStreamNew` e `healthLatency` (o lote 152, web).

### Os campos de texto com vida (o lote 147)

- **`Field`** (web e nativo): na frase de ajuda e de erro que muda, a palavra com número ("8 caracteres" → "12 caracteres")
  rola algarismo por algarismo, em vez de subir.
- **`NumberField`** (web e nativo): segurar o + ou o − acelera — 400 ms de espera, depois de 150 ms em 150 ms, cada vez
  mais rápido, até 40 ms (na web, o motor repetia de 60 em 60; no nativo, segurar não repetia). O toque que passaria do
  limite empurra o número um `--space-1` para o lado do toque e ele volta com a mola firme (web: no botão do limite, na
  seta do teclado e no segurar; nativo: no segurar, porque o botão do limite continua desligado).
- **`OTPField`** (web e nativo): o anel do foco desliza de uma casa para a outra, com a mola firme.
- **`PasswordField`** (web e nativo): a cada troca no olho, o texto aparece de 0,35 (na web, com um borrão de `--space-05`).
- **`Checkbox`** (nativo): ao marcar, o fundo cresce de 0,6 com a mola firme, junto com o visto que se desenha.
- **`FileInput`**: na web, arrastando um arquivo por cima, o convite vira "Drop to add"; enviando, o % fica ao lado da
  barra e rola; no fim, o visto se desenha. No nativo, a linha tirada fecha a altura antes de sair (o `onChange` chega no
  fim do fechar; com menos movimento, na hora).
- **`FileInput`** (web): a linha do arquivo é uma cápsula, como no nativo (era o canto de cartão) — pedido do Victor na
  bancada. Os anexos de arquivo da `MessageList` e do `MessageComposer` usam a mesma linha e ficam em cápsula também.
- **`SearchField`** (web e nativo): o x de limpar entra crescendo de 0,5 com a mola firme (na web, saindo de um borrão, e
  sai encolhendo, mais rápido).

### Os campos de escolha com vida (o lote 148)

- **`RadioGroup`** em lista: a opção escolhida ganha o fundo suave, que desliza até a nova (web e nativo); no nativo, o
  ponto da opção que sai encolhe e o cartão de escolha escolhido sobe, como o da web.
- **`TagGroup`**: a escolhida ganha o visto (que se desenha) e a largura acompanha com mola; a nova chega do borrão e a
  tirada encolhe onde estava (web e nativo, as vizinhas deslizam).
- **`Combobox`** (nativo): a folha acompanha a altura do filtro.
- **`DatePicker`**: a data troca nas partes que mudam — sobe se fica depois, desce se fica antes (web e nativo, também a
  hora). No `DatePicker range` e no `ColorPicker`, a janela cresce do gatilho; no `Calendar` de intervalo, a faixa
  acompanha o mouse antes do segundo clique e as pontas deslizam.
- **`Slider`**: a bolha do valor sobre a alça, os números que rolam, a alça que força na ponta, o salto com mola no clique e
  o impulso ao soltar jogando (web e nativo; a trilha de cor ganha o salto).
- **`SegmentedControl`**: `badge`, `selectedBadge` e `rollingBadge` no item (web e nativo) — o selo do item, e o preço do
  selo que rola (o mesmo número que rola do `KPI`).

### Os botões e a navegação com vida (o lote 149)

- **`Button`**: `loadingText` (web e nativo) — o texto do ocupado ("Salvando…"), ou `false`: a cápsula vira um círculo só
  com a rodinha, e o leitor de tela continua ouvindo o nome. Quando o tom muda, a cor chega com a mola suave, junto com a
  largura. No nativo, a seta que sai para a frente e o visto que se desenha (a ADR-0096 já dizia; o código não fazia).
- **`Icon`**: o sino toca e o coração estoura quando passam à forma cheia (web e nativo).
- **`ThemeToggle`**: o ícone chega empurrado para o lado do tema escolhido (web e nativo); a chave de três posições desliza.
- **`DropdownMenu`**: `mobileSheet` (web e nativo) — na tela estreita, o menu sobe de baixo como folha, e puxar para baixo
  fecha.
- **`Breadcrumb`**: as migalhas vizinhas deslizam. **`CommandPalette`**: as linhas deslizam e o destaque anda; a casca
  (`CommandPaletteShell`) muda de altura com a mola. **`Pagination`**: os números andam como esteira.
- **`Sidebar`**: os grupos abrem e fecham pela altura; a contagem que é um número rola; os itens reordenados deslizam; o
  título do painel sobe para o nome da seção.
- **`Stepper`**: `children` (web e nativo) — o conteúdo da etapa atual, que entra de lado e muda de altura com a mola; a
  nota que muda sobe.
- **`AppShell`**: `topbarScrollEffect` (`"solid"` ou `"compact"`) — a barra de cima reage à rolagem; o traço da área da
  segunda linha anda.
- **`TableOfContents`**: `indicator="track"` — a linha da leitura, que dobra nos títulos de dentro e enche com a leitura.
- **`ScrollShadow`** (nativo): o fio esmaece no tempo dos tokens (era 200 escrito à mão).

### Os avisos e as janelas com vida (o lote 150)

- **`Alert`** (nativo): o aviso que chega depois da primeira tela abre a altura com a mola suave, como na web; o que nasce
  com a primeira tela fica parado.
- **`Dialog` e `ConfirmDialog`** (nativo): o título novo sobe quando a janela aberta troca de passo, como na web.
- **`Drawer`** (nativo): a gaveta se arrasta — para a borda segue o dedo e, solta além de um terço (ou jogada), fecha com a
  velocidade dele; para dentro, resiste. Com menos movimento, não se arrasta.
- **`Drawer`** (web): `snapPoints` e `defaultSnapPoint` — as alturas em que a gaveta de baixo (ou de cima) para; soltar
  escolhe pela distância e pela velocidade da mão. **`BottomSheet`** (nativo): as mesmas duas props.
- **`HoverCard`**: o cartão que abre logo depois de outro só esmaece, sem crescer de novo.
- **`NotificationCenter`**: a linha que o app tira com o painel aberto fecha a altura com a mola; "marcar todas como lidas"
  desce em cascata.
- **`Skeleton`** (web, com `isLoading`) e **`DataState`**: ao terminar de carregar, o conteúdo sobe 4 e aparece, e a altura
  vai da reserva ao conteúdo com a mola. No nativo, o mesmo no `Skeleton`, e o `SkeletonGroup` pulsa em onda.
- **`Toast`**: na pilha, os de trás espiam 14 (eram 12). No nativo, a pilha passa a ser a da web (um sobre o outro, 5%
  menor; tocar num de trás abre) e o da frente se joga para a direita.
- **`Tooltip`**: quando o texto da dica aberta muda, o balão vai ao tamanho novo com a mola.
- **`Banner`**: `progress` (o anel que conta, no lugar do ícone — a faixa de teste grátis), `messages`, `interval` e
  `controls` (a barra de anúncios que reveza, com o anel em volta da pausa contando o tempo; com menos movimento, não
  reveza sozinha) e `countdown` com `onCountdownEnd` (a contagem regressiva, os algarismos que mudam rolam).
- **`Banner variant="consent"`**: `preferences="inline"` — a faixa vira o painel de preferências no lugar, em vez de abrir
  a janela. O padrão continua a janela.
- **`ProgressCircle`**: enche ao aparecer; a troca de cor que o app faz no limite é suave.
- Já existiam, medidos e sem mudança: a borracha da gaveta da web ao puxar para dentro e a resistência acima do topo.

### Os gráficos e as tabelas com vida (o lote 151)

- **`Chart`** (web): a linha de referência anda com a mola suave quando os dados mudam; o cursor e o balão do
  `ChartTooltip` andam com a mola firme, e o número do balão rola; o `Sankey` ganha a pele da Aurea (as fitas no
  `--chart-2`, os nós no `--chart-4`), nasce do centro e muda de forma com a mola; `particles` põe partículas que correm
  nas fitas.
- **`Chart`** (nativo): as barras nascem em cascata; o eixo e a grade andam com a mola quando os dados mudam; o cursor da
  seleção desliza e arrastar o dedo de lado move a seleção; `endDot`, o ponto no fim da linha.
- **`Table`**: `highlightColumn`, a coluna em destaque que anda (web); os vistos entram em cascata quando a tabela aparece
  (web); a célula `data-roll` rola o número quando ele muda (web); no nativo, com `keyExtractor`, as linhas deslizam ao
  reordenar.
- **`DataGrid`**: a seleção salta de faixa em faixa com a mola firme. **`TreeView`**: o fundo do escolhido desliza.
- **`KPI`**: `countUp` (web e nativo) — conta do zero ao aparecer. **`Timeline`**: a linha se desenha e os pontos entram.
- **`Carousel`**: `autoplay` — a rotação automática, com a pílula que esvazia e o botão de pausa.
- **`Dialog`** (web): `origin` — a janela nasce do elemento de origem (a olhada rápida do `Card`) e volta para ele.

### Os agentes, a conversa e os blocos de página com vida (o lote 152)

- **`MessageList`**: a resposta que chega em pedaços (`streaming`, na mensagem), o "pensando" com o brilho (`thinking`), as
  reações (`reactions` e `onReact`: a nova cresce, a contagem rola); a parte que dobra (`<details>`) abre pela altura;
  quem está no fim vê as mensagens de cima subirem deslizando a altura nova.
- **`MessageComposer`**: `generating` e `onStop` — o mesmo botão vira o de parar.
- **`EventStream`**: `pendingCount` e `onShowPending` (os novos esperam atrás de um botão, numa linha que abre); `unread`
  no evento (o ponto no fim da linha; marcar como lidos passa a linha que apaga os pontos).
- **`AgentStatus`**: pensando ou rodando, o ponto vira o anel que gira (com menos movimento, devagar, como a rodinha).
- **`TraceTimeline`**: `active` no passo (a ponta reta que brilha; ao terminar, o canto arredonda) e `connectors`.
- **`InvocationPanel`**, **`MemoryLedger`**, **`InterAgentMessage`**: a seta dos detalhes gira com a mola.
- **`KPI`** (web e nativo): o rótulo novo entra do lado em que o número andou.
- **`HealthMatrix`**: `selectedId` e `onSelect` (o destaque desliza) e `latency` na entrada (a linha muda de forma).
- **`CostMeter`**: `history` (a linha do gasto; o trecho novo se desenha). **`MemoryLedger`**: `enterFrom` (a linha sai do
  campo).
- **`AvatarGroup`**: sob o mouse, o retrato vem para a frente e diz o nome. **`MediaPlayer`**: no pulo, a parte tocada
  desliza. **`CodeBlock`**: a seta do "Expandir" gira. **`Section variant="hero"`**: `reveal` (o texto sobe em ordem de
  leitura, por recorte). **`Button`**: `keepWidth` (a largura não diminui quando o texto troca).

### Em toda a leva

- Com menos movimento, nada disso se move. Em repouso, o HTML é o de antes (menos onde o lote diz o contrário).
- As provas de cada lote: `tests/unit/lote147-*`, `lote148-*`, `lote149-*`, `lote150-*`, `lote151-graficos`,
  `lote152-*` e os pares `native-*`, cada uma reprovando com o código de antes.

## [0.110.0] — 2026-12-04

✅ **Publicada em 04/12/2026, entre 17:49 e 17:50 (Brasília, medido no npm: `native`, `react`, `contracts` e `core` às 17:49, depois `fonts`, `icons` e `tokens` às 17:50), pela publicação em etapa, da junção do
pedido #203** (`92333d6b`).

**O lote 146: as últimas medidas antes da auditoria da 1.0.** O que faltava das 47 diferenças de medida de 24/11/2026
(decididas pelo Victor: *"Sim, antes da 1.0"*, pela maioria das referências, peça a peça), a versão mínima do React Native
no celular e a folha compactada (o item "CSS sem minificar" da distribuição, aprovado em 24/11/2026). Cada medida contada no
código publicado de hoje da nº 1, da 2ª e de sete grandes do mercado. Visto pelo Victor na bancada funcional, hoje ×
proposta, na Gold e na Ember, nos dois temas (*"Aprovado"*, com as três recomendadas, 04/12/2026).

### Mudado

- **A `Toolbar` é branca, com a sombra média** (era o cinza `--fill-2`, sem sombra): das referências que têm barra com
  caixa, 2 de 3 põem sombra — a 2ª, a barra "colada", branca com a sombra das janelas. A barra amarela (`tone="brand"`) não
  muda. O campo dentro da barra segue a regra do campo dentro do cartão. Só na web: o celular não tem a peça.
- **O título do grupo da lista do `Select` e do `Combobox` é o do menu**: 14 em peso médio, com o recheio do menu e
  alinhado ao texto dos itens (era 12 seminegrito, com 4 e 8 de recheio). É a decisão da 0.95.0 para "o menu e as listas
  que usam a pele dele", que tinha ficado de fora da lista. No celular, o título do grupo do menu já era 14.
- **O texto corrido com a entrelinha de 1,5** (`Text` e `Paragraph` em `body`, `body-sm` e `body-xs`, web e celular):
  24 no texto de 16, 21 no de 14 e 18 no de 12 (era 1,7: 27, 24 e 20), como 7 de 9 referências. A nº 1 e a 2ª usam 28; o
  Victor escolheu a maioria. O artigo (`Prose`) continua 1,7: ali não há maioria.
- **No claro, as sombras média e grande são leves** (a D22): eram as mesmas do escuro (preto a 28% e a 42%), bem mais
  escuras que as de todas as referências no claro. Agora são a sombra de janela da 2ª — três camadas a 3–8% —, a mesma
  família da sombra pequena, que já era a dela. No escuro nada muda. Valem para o menu, a janelinha, a janela, a gaveta, o
  aviso que some, a dica, a barra de baixo e as outras peças que flutuam, na web e no celular (`shadowLayers`).
- **Celular — as sombras média e grande com todas as camadas**: oito lugares liam só a primeira camada
  (`t.shadow.shadowMd`/`shadowLg`) — o `Card variant="raised"`, o `Dialog`, o `Drawer`, a `BottomSheet`, o `Toast`, a
  barra e o círculo do `BottomNav` e a moldura de celular da `Image` — e passam a `t.shadowLayers`, como o menu já fazia.
- ⚠ **O `@aurea-uds/native` pede o React Native 0.82 ou mais novo** (era 0.76). A 0.82 é a primeira que só roda na
  arquitetura nova; até a 0.81, com a antiga ligada, todas as sombras da Aurea sumiam sem aviso. Quem está numa versão mais
  velha recebe o aviso de dependência ao instalar.
- **O `@aurea-uds/core/css` entrega a folha compactada** (`dist/aurea.min.css`): a mesma folha, sem comentário e sem espaço
  entre as partes — 856 KB caem para 495 KB, e pela rede (gzip) de 206 KB para 62 KB. Nenhum seletor, valor ou `@` muda: as
  11.070 declarações são as mesmas, na mesma ordem (provado no postcss e no navegador). A folha legível continua no pacote,
  em `dist/aurea.css`.

### Não muda (a maioria já faz igual, ou o Victor decidiu)

- **O `Alert` fica com a sombra pequena.** 8 de 9 referências não põem sombra no aviso, mas elas o separam com uma linha
  ou com um fundo colorido; o aviso da Aurea é branco e sem linha, como o da 2ª, e sem a sombra ele some dentro de um
  cartão branco (o Victor, vendo a bancada: *"fica com a sombra"*).
- **A chave (`Switch`) desativada** apaga a peça inteira mantendo a cor, como 5 de 9 referências.
- **A janela do `ColorPicker`** fica com 248, a medida aprovada na 0.103.0 (lote 139).

### Provas

- `tests/unit/lote146-medidas.test.tsx`: a barra, o título do grupo, a entrelinha (web e celular), as sombras por tema, as
  camadas do celular e a versão mínima. Com o código de antes, 15 de 17 reprovam; os 2 do aviso guardam o de sempre.
- `tests/unit/css-compactado.test.tsx` e `tests/visual/css-compactado.spec.ts`: o pacote aponta para a folha compactada, e
  ela tem as mesmas declarações da legível (postcss) e as mesmas regras lidas pelo navegador. Sem a folha compactada, os
  três de unidade reprovam; com uma declaração apagada só dela, os dois reprovam.
- O validador (check 6) refaz a folha compactada chamando o mesmo `scripts/compactar-css.mjs`.

## [0.109.0] — 2026-12-04

✅ **Publicada em 04/12/2026, entre 12:36 e 12:37 (Brasília, medido no npm: `native`, `react`, `contracts` e `core` às 12:36, depois `fonts`, `icons` e `tokens` às 12:37), pela publicação em etapa, da junção do
pedido #202** (`74afe13e`).

**A leva 143 a 145: a paridade nos dois sentidos e a borda que não empurra.** O lote 143 (o que só a web tinha vai ao
nativo), o lote 144 (o que só o nativo tinha vai à web) e o lote 145 (a borda transparente do "sem linha" deixa de somar 1
ao recheio, nas peças que o lote 126 não alcançou, e as respostas às perguntas da bancada), numa versão só (o Victor:
*"Sim, uma só"*, 04/12/2026). Cada lote visto pelo Victor na sua bancada funcional, hoje × proposta, na Gold e na Ember, nos
dois temas (*"Bancada Aprovada"*, 04/12/2026).

### ⚠ Pode quebrar a compilação

- **`Card variant="brand"` (web) exige `action`** e não aceita `render` nem `onPress` (o lote 145, a regra do cartão amarelo
  do celular): quem usa o cartão amarelo sem `action` precisa passar o botão. O apelido `fill="brand"` continua como era.

### Mudado

- **A borda não empurra, nas outras peças** (o lote 145): o recheio do botão, do cartão, da janela, da gaveta, do aviso, da
  dica, da faixa de aviso, da área de conteúdo, da lateral, da barra de cima, da paginação, do QR, do código, do registro,
  das peças de lista, de arquivo e de agente e do mapa de rede desconta a borda transparente do "sem linha" — o conteúdo
  começa na distância do token (o botão a 16, era 17; a janela a 24, era 25), como o campo e o menu do lote 126. No
  nativo, o botão, o cartão, a linha da `Table`, o `Badge`, a janela, o `Toast`, o `Header` flutuante e em pílula e a
  moldura de celular. A borda fica (o foco, o erro e o alto contraste pintam nela). As peças de altura fixa não mudam de
  altura; as que crescem com o conteúdo ficam 2 menores. A barra de baixo (`BottomNav`) fica como está: a altura de 54 foi
  aprovada contando a borda (ADR-0084). Ficam fora a lateral do site (`.doc-nav a`, alinhada no lote 089) e o `Calendar`
  (abaixo, sem borda).
- **O toque de 44 no celular** (o lote 145): a opção do `SegmentedControl` deitado pega 44 (era 29) — o fundo cinza com 44
  e a cápsula escolhida com a altura do controle (36 no médio), como as abas em cápsula; as abas `secondary` do `Tabs`
  passam a 44 (eram 36), e o fio do escolhido desce 4.
- **O cartão amarelo da web segue a regra do celular** (o lote 145): `Card variant="brand"` tem sempre um botão (`action`,
  embaixo, a 12); o cartão inteiro não é clicável.
- **O `Calendar` solto sem cartão próprio** (o lote 144; a medida que o lote 134 deixou, pela maioria das referências, 5
  de 6): o calendário perde o fundo, o canto de 22, o recheio de 12 e a borda — quem dá a superfície é quem o recebe (o
  `Card`, o `Popover`, a página), como já era no `DatePicker`. A `skin.spec` passa a cobrar a regra nova.

### Corrigido

- **`MessageList`** (o lote 145, um achado do lote 141): a mensagem do alto não sai do lugar quando a caixa que rola anda na
  tela no mesmo instante em que chegam mensagens — a âncora se mede a partir do topo da caixa.
- **O site**: nas páginas do celular, as cores criadas na hora (a Ember e as outras marcas) não somem mais — a folha pronta
  entra numa camada antes da viva, e o `Avatar` sem foto voltou a ter fundo.

### Acrescentado

- **`SearchField` (web) com a busca do nativo** (o lote 144): `onSearchChange` com a espera `searchDelay` (250 ms, como no
  nativo e no `Combobox`), `clearable` (desligar o botão de limpar; o Esc continua limpando) e `onSubmit` (o Enter, com o
  texto; com ele, o Enter não envia o formulário em volta). Sem as props, nada muda.
- **Nativo — o `Accordion` ganha o que só a web tinha** (o lote 143), com os mesmos nomes e as mesmas medidas da web; sem
  as props, nada muda; a Ember recebe:
  - `indicator="plus"`: o "+" numa bolinha de 32, que gira 45° e vira o "×" no amarelo ao abrir (no `durationBase` e no
    `easeStandard`; com menos movimento, salta).
  - `size="lg"`: a linha de 60, o título seminegrito, 22 antes do título e 16 depois do desenho; a resposta 22 dos lados e
    20 embaixo.
  - `orientation="horizontal"`: o acordeão de lado — cartões em pé de 104, o aberto toma o resto da linha (a largura anda
    em duas vezes o `durationSlow`), sempre um aberto, o aberto não fecha; mais estreito que o `breakpointMd`, a pilha de
    cartões. A altura vem do `style`. Os tipos `AureaAccordionIndicator`, `AureaAccordionSize` e
    `AureaAccordionOrientation` são exportados.
- O resto das duas listas de paridade (24/11/2026) já estava feito (lotes 115 a 140). Ficam fora, com o motivo do lote
  136: o `Header` translúcido com largura máxima e o `href` das etapas, no nativo. O rodapé do `Card` continua quebrando a
  linha (a recomendação, aprovada na bancada do 144).
- O site: a página do `SearchField` ganha três exemplos vivos (a busca que espera, o Enter, sem o X); a página do
  `Accordion` do nativo, os exemplos "Indicators", "Sizes" e "On its side".

### Provas

- `tests/unit/native-lote143-accordion.test.tsx` (11 testes; 7 reprovam com o código de antes).
- `tests/unit/lote144-paridade.test.tsx` (9 testes; 7 reprovam com o código de antes).
- `tests/unit/borda-nao-empurra-pecas.test.tsx` (46 casos; os 46 reprovam com o código da 0.108.0). Os testes antigos que
  guardavam o recheio cru passaram a medir da beirada (recheio + borda), sem afrouxar.
- `tests/unit/native-toque-44-lote145.test.tsx`, `tests/unit/cartao-amarelo-web.test.tsx` e a sonda de tipo
  `tests/unit/tipos-web/cartao-amarelo.tsx`; no navegador, `tests/visual/nativo-folha-em-camada.spec.ts` e
  `tests/visual/lote145-ancora-da-caixa.spec.ts`. Os testes antigos que guardavam a aba de 36, a cor do escolhido no
  segmento e o cartão amarelo sem botão passaram à medida aprovada.

## [0.108.0] — 2026-12-03

✅ **Publicada em 03/12/2026, entre 21:01 e 21:03 (Brasília, medido no npm: `native`, `react`, `contracts` e `core` às 21:01, depois `fonts` às 21:02, `icons` e `tokens` às 21:03), pela publicação em etapa, da junção do
pedido #201** (`8db6e082`). Leva da 0.101.0 à 0.107.0 junto.

**O lote 140: as listas com vida** (o 1.0-G, a onda 3) **e o `Combobox` da web igual ao do nativo** (o C9 que faltava). O
`Select`, o `Combobox`, o `MultiCombobox` e a `ListBox` ganham o movimento dos tokens de mola (ADR-0096), na web e no
nativo, usando a vida do menu do lote 137 e a fila do lote 139. Visto pelo Victor na bancada funcional, hoje × proposta, na
Gold e na Ember, nos dois temas, com e sem "menos movimento" (*"Pode, aprovado"*, 03/12/2026); as etiquetas do
`MultiCombobox` e o x do nativo, feitas depois da junção com o lote 139, seguem o plano aprovado (o Victor: *"não falta eu
ver bancada nehuma"*).

### Mudado

- **Web, o movimento** (só se move a troca; parado, o HTML é o de antes; com menos movimento, nada se move):
  - `Select`, `Combobox` e `MultiCombobox`: a lista abre como o menu do lote 137 (cresce com a mola, as opções entram uma
    depois da outra, o fundo do item destacado desliza com o mouse e pula com o teclado), e o fundo tem a largura da linha
    também quando a lista ganha a largura do campo depois de montar.
  - `Select`: o nome novo chega no campo de BAIXO (a opção está mais abaixo na lista) ou de CIMA, saindo do borrão, com a
    mola suave.
  - `Combobox`: o escolhido sobe até o campo, saindo do borrão (uma cópia por cima do texto, só durante a troca); a altura
    da lista acompanha o filtro e a resposta da busca do app, com a mola suave; o x de limpar entra crescendo de 0,5 com a
    mola firme e sai no tempo curto.
  - `MultiCombobox`: a etiqueta nova cresce de 0,9 saindo do borrão, e as que ficam deslizam para o lugar (a fila do lote
    139, `useFilaQueAnda`, que ganha o terceiro parâmetro opcional `entrada`).
  - `Combobox`, `MultiCombobox`, `Select` e `ListBox`: ao marcar, o visto se desenha da esquerda para a direita e cresce com a
    mola firme.
- **Nativo, o movimento** (com menos movimento, nada se move):
  - `Select`: o nome novo chega no gatilho de baixo ou de cima, com a mola suave; as opções da folha entram uma depois da
    outra ao abrir (a cascata do menu do lote 137).
  - `Combobox`: o escolhido sobe no campo; as opções da folha entram em cascata; o x de limpar entra crescendo de 0,5 com a
    mola firme (a marca que entra, do lote 139).

### Acrescentado

- **`Combobox` da web com as props do nativo**, com os mesmos nomes: `onSearchChange` (o texto digitado, depois da espera;
  com ela, a Aurea não filtra — o app busca e a Aurea desenha o que chega), `searchDelay` (a espera, 250 ms; 0 chama a cada
  letra), `loading` (o "carregando" no lugar do vazio e, com a resposta de antes na tela, em cima da lista, como no nativo),
  `onEndReached` (a lista chegou perto do fim; a lista que não enche a altura também, como o `FlatList`; não avisa enquanto
  carrega), `searchPlaceholder` (o texto do campo com a lista aberta) e `clearable` (`false` tira o x).
- O site: a página do `Combobox` ganha os exemplos "Remote search" e "Without the clear button".

### Provas

- `tests/unit/lote140-listas.test.tsx`, `tests/unit/native-lote140-listas.test.tsx` e `tests/visual/lote140-listas.spec.ts`
  (no banco `apps/keyboard-probe/listas.html`), cada uma provada contra o código de antes; o teste do lote 137 que cobrava
  as listas SEM a marca da vida do menu passa a cobrar o contrário.

---

## [0.107.0] — 2026-12-03

✅ **Não saiu sozinha: foi publicada dentro da 0.108.0**, em 03/12/2026, entre 21:01 e 21:03 (Brasília, medido no npm).

**O lote 141: as provas que reprovavam às vezes na CI, consertadas na causa.** Quatro provas de navegador reprovavam de vez
em quando nos pedidos #187, #189, #190 e #191, e a causa de cada uma foi achada e medida no contêiner da CI (a mesma imagem
do `ci.yml`, em fila e em paralelo). Nenhuma prova antiga mudou: nenhuma espera a mais, nenhuma nova tentativa, nada tirado
da CI. Visto pelo Victor na bancada funcional, hoje × proposta, na Gold e na Ember, nos dois temas: *"pode, aprovado"*
(03/12/2026).

### Consertado

- **O site: a caixa de exemplo que acende com ela na tela** (`apps/catalog/live/vivo.tsx`). A parte viva troca o desenho
  pronto da caixa pelo exemplo de verdade quando ela chega perto da tela; quem chega de uma vez (o Tab, um link, a busca do
  navegador) está nela no instante da troca. Duas coisas erradas, medidas nos três navegadores:
  - a página pulava (143 px na página do `Button`): o navegador segura a rolagem por uma âncora no que está à vista, e a
    âncora era o desenho pronto que a troca tira. Agora a caixa que ainda vai acender não serve de âncora. Era a causa do
    clique no "Expand code" que se perdia no WebKit (a página pulava entre o apertar e o soltar do botão);
  - o foco caía no `<body>` e o Tab seguinte recomeçava do topo. Agora quem estava num controle do desenho pronto continua
    no mesmo controle do exemplo vivo, sem rolar. Era a causa da guarda "o Tab não entrou nas prévias" do Firefox.
- **`MessageList`: quem está no fim continua no fim.** Quando a lista crescia duas vezes seguidas (as fotos do fim
  terminando de carregar), o aviso de rolagem do primeiro crescimento chegava com a lista já maior, a conta decidia "saiu do
  fim", e a conversa ficava 360 px acima da última. Agora só sai do fim quem sobe.
- **`MessageList`: a rodinha de carregando não empurra a conversa.** Ao pedir as antigas, a faixa de cima ganha a rodinha e
  cresce de 24 para 48, em cima de todas as mensagens; a posição só voltava no quadro seguinte, e quem lesse a página nesse
  meio via a conversa 24 px abaixo. Agora a posição se segura na mesma troca em que as faixas das pontas mudam
  (`loadingBefore`, `loadingAfter`, `hasMoreBefore`, `hasMoreAfter`). As duas da `MessageList` eram a causa da AN-02.
- A quarta, o `Toggle` "Star" do alto contraste (pedido #191), já tinha a causa consertada na 0.100.0 (a altura do
  `Accordion` que ainda animava com menos movimento).

### Provas

- `tests/visual/site-caixa-acende.spec.ts` (a página não pula quando a caixa acende; o foco continua na mesma peça) e dois
  testes novos em `tests/visual/lote-h.spec.ts` (duas fotos que carregam seguidas; a rodinha de carregando, com o banco sem
  o `?rapido`, para ela entrar sempre sozinha). No contêiner da CI, com o código de antes, reprovam nos três navegadores
  (a da rodinha, 15 de 15, com 24); com o de agora, passam.
- Medido no contêiner da CI, antes × depois: o "Expand code" do WebKit, 3 de 40 → 0 de 40; a guarda do Tab do Firefox em
  paralelo, 1 de 6 → 0 de 6; as AN-02 inteiras, 125 em fila e 125 em paralelo, todas passando depois.

---

## [0.106.0] — 2026-12-03

✅ **Não saiu sozinha: foi publicada dentro da 0.108.0**, em 03/12/2026, entre 21:01 e 21:03 (Brasília, medido no npm).

**O lote 138c: os agentes com vida** (o 1.0-G, a onda 3, no grupo dos agentes e dos blocos de página). As dez peças de agente
que já existiam se mexem quando o dado muda depois de montado, com os tokens de mola (ADR-0096); a seta do botão inclina com o
mouse em cima; o código no meio do texto ganha folga; e o `Text` da web recebe as opções que o nativo já tinha. Visto pelo
Victor na bancada funcional, hoje × proposta, na Gold e na Ember, nos dois temas, com e sem "menos movimento" (*"Pode,
aprovado"*, 03/12/2026). A 0.105.0 é do lote 142 (pedido #200).

### Mudado

- **Web, os agentes com vida** (o painel de um agente recebe o dado sozinho, ao vivo: aqui não se espera a pessoa mexer na
  página, como na conversa; o que já está na tela ao montar fica parado; com menos movimento, nada se move; em repouso, o
  HTML é o de antes):
  - `TaskQueue`: a tarefa que chega abre a altura com a mola suave e o fundo dela acende uma vez, no tom do estado; as outras
    deslizam até o lugar novo com a mola firme.
  - `InvocationPanel`: o passo novo abre a altura; o passo com corpo (`<details>`) abre com a mola suave. Fechar é na hora.
  - `EventStream`, `TraceTimeline`, `ModelUsage` e `MemoryLedger`: o item novo sobe do borrão, e a lista que muda de ordem (ou
    o filtro que fecha os vãos) desliza com a mola firme. Até 200 itens; com mais, pula. O detalhe da memória abre com a mola.
  - `AgentStatus` e a célula da `HealthMatrix`: quando o estado troca, a palavra nova sobe do borrão e a largura acompanha com
    a mola suave.
  - `HumanApproval`: decidido o pedido, o resultado sobe do borrão no lugar dos botões; o título novo também.
  - As barras do `TraceTimeline`, do `CostMeter` e do `ModelUsage` andam até a largura nova com a mola suave (as do uso em
    cascata), e o total do uso e o gasto rolam como o número do `KPI`.
- **A seta do botão** (web): a seta reta do fim de um `Button` (`arrow-right`, `arrow-left`) inclina 45° para o alto com o mouse
  em cima, com a mola firme, e volta ao sair. Só onde há mouse; os outros ícones não mudam.
- **O código no meio do texto**: o `Code` (e o `code` do `Prose`) tem 6 de lado e 2 em cima e embaixo (eram 4 e 2), na web e
  no nativo.

### Acrescentado

- **`font`, `leading`, `italic`, `tracking` e o `align` com `auto`, `left` e `right` no `Text` da web** — os nomes e os valores
  do nativo. Cada opção passada vale por cima do papel. O itálico só existe na fonte do texto (a Inter); no título e no
  código não muda nada, e o navegador não inclina a letra por conta própria. Os tipos `TextFont`, `TextLeading`,
  `TextTracking` e `TextAlign` saem do pacote.

### Provas

- `tests/unit/lote138c-agentes.test.tsx` (o HTML em repouso, o `ref` de quem usa, as regras do `aurea.css` e o `Text`) e
  `tests/unit/native-tipografia.test.tsx` (o `Code` do nativo com 6 de lado); `tests/visual/lote138c-agentes.spec.ts`, no banco
  novo `apps/keyboard-probe/agentes.html` (o movimento de cada peça medido quadro a quadro, a seta com o mouse, e com menos
  movimento). Com o pacote de antes, reprovam.

---

## [0.105.0] — 2026-12-03

✅ **Não saiu sozinha: foi publicada dentro da 0.108.0**, em 03/12/2026, entre 21:01 e 21:03 (Brasília, medido no npm).

**O lote 142: o que o Victor decidiu na bancada das decisões paradas.** Quatro itens: o nome com descrição do rádio e da
chave igual ao da caixa de marcar; o brilho de "trabalhando" de volta, com a letra no texto de apoio; o `Accordion` com a
pergunta como título; e o número que rola sem o "0" no meio do giro. Visto pelo Victor na bancada funcional, hoje ×
proposta, na Gold e na Ember, nos dois temas, com e sem "menos movimento" (*"Pode, aprovado"*, 03/12/2026).

### Mudado

- **O nome com descrição, no `Radio` e no `Switch` (web)** (*"Rádio e chave iguais à caixa"*): com `description`, o nome
  fica no peso médio (500), como o da caixa de marcar, e não mais em negrito; a descrição fica em 12, com linha de 16, no
  peso normal (era 14, no peso médio). Vale também para o `RadioGroup variant="card"`, que usa o mesmo `Radio`. Prova:
  `tests/visual/nome-com-descricao.spec.ts` (Gold e Ember, claro e escuro).
- **O `Accordion` da web: a pergunta é um título** (decidido em 24/11/2026, *"Sim, antes da 1.0"*): ela mora num
  `<h3 class="accordion-title">` dentro do `<summary>`, nível 3, o mesmo do nativo (que já tinha o papel de título). O
  leitor de tela acha cada pergunta na lista de títulos. Na tela nada muda: o título herda a letra do gatilho, sem margem,
  também dentro do `Prose`. ⚠ Quem estilizava `span.accordion-title` pelo nome da etiqueta passa a ter um `h3`; a classe é
  a mesma. Prova: `tests/visual/accordion-titulo.spec.ts`.
- **O número que rola (web)** (achado na bancada das decisões): só os rolos que mudavam recebiam a posição, e a coluna que
  nasce (de 60 para 100, o "1") e a que fica igual (de 15 para 25, o "5") mostravam o "0" durante o giro. Agora toda fita
  começa no algarismo dela. Alcança o `KPI`, o `Progress` e quem usa o número que rola. Prova: `tests/visual/vida.spec.ts`.

### Acrescentado

- **`shimmer` no `Text`, web e nativo — o brilho de "trabalhando" de volta** (*"Volta com o texto de apoio"*): saiu da
  0.89.0 porque a letra fora da faixa era o texto a 42% (2,57 a 3,91:1). Agora ela é o texto de apoio
  (`--muted-foreground`; no nativo, `mutedForeground`, inteiro, sem opacidade; dentro da marca, a tinta dela), e uma faixa
  na cor do texto passa por cima. O conjunto diz "ocupado" (`aria-busy`; no nativo, `accessibilityState.busy`). Com menos
  movimento, e no alto contraste do Windows, o texto fica parado, inteiro, na cor dele. Medido nas 13 marcas e nos dois
  temas, sobre a página e sobre o cartão: 5,90 a 7,87:1 (`tests/visual/brilho-contraste.spec.ts`); no nativo,
  `tests/unit/native-brilho.test.tsx`. A ficha (`Text.json`), os exemplos do site e a tabela de movimento
  (`animation.md`) voltam com ele.

---

## [0.104.0] — 2026-12-03

✅ **Não saiu sozinha: foi publicada dentro da 0.108.0**, em 03/12/2026, entre 21:01 e 21:03 (Brasília, medido no npm).

**O lote 138b: os dados com vida** (o 1.0-G, a onda 3, no grupo Dados). As peças de dados que já existiam ganham o movimento
dos tokens de mola (ADR-0096), na web e no nativo; o nativo ganha a tabela listrada e a de fileiras, e o número com o cartão
amarelo e as barras, que a web já tinha. Visto pelo Victor na bancada funcional, hoje × proposta, na Gold e na Ember, nos dois
temas, com e sem "menos movimento": *"aprovo todas as bancadas"* (03/12/2026). A 0.103.0 é do lote 139 (pedido #198).

### Mudado

- **Web, o movimento** (só se move a troca, e só depois de a pessoa mexer na página; parado, o HTML é o de antes; com menos
  movimento, nada se move):
  - `Table`: quando as linhas mudam de lugar (outra ordem, ou o `differencesOnly` que esconde e mostra), cada linha que fica
    desliza do lugar de antes até o novo com a mola firme, e a que volta aparece suave. Até 200 linhas; com mais, pula.
  - `DataGrid`: o mesmo ao ordenar pelo cabeçalho.
  - `TreeView`: a pasta abre a altura com a mola suave e os filhos chegam um depois do outro (a cascata do menu, até o sexto);
    a seta gira com a mola firme. Fechar continua na hora.
  - `SortableList`: a linha pega cresce um pouco (1,02) com a mola firme, junto da sombra.
  - `Chart`: as marcas do motor (barra, linha, área, pizza, radar, dispersão, funil, mapa de árvore) que não dizem o próprio
    tempo nascem e mudam na duração e na curva da mola suave; a que diz o tempo fica com o dela.
  - `KPI`: a variação nova entra do lado para onde o número andou (de baixo, se subiu; de cima, se desceu), saindo do borrão,
    e a largura acompanha com a mola suave.
  - `Timeline`: a novidade que chega no topo sobe do borrão, e as de baixo descem até o lugar novo; a que chega no fim só sobe.
- **Nativo, o movimento** (com as molas do `t.spring`; com menos movimento, nada se move):
  - `Chart`: ao nascer, as barras sobem da base e a linha se desenha da esquerda para a direita; ao trocar os dados, cada ponto
    anda até o valor novo, com a mola suave.
  - `KPI`: a variação entra do lado do número, como na web.
  - `Timeline`: a novidade sobe aparecendo (sem o borrão, que o iPhone não desenha).

### Acrescentado

- **`Table variant="rows"` e `striped` no nativo** (os da web): `rows` tira o cartão de cada fileira e deixa 4 entre elas, e a
  tocável escurece ao apertar (o texto a 6%); `striped` dá fundo a uma fileira sim, outra não (no cartão, o texto a 6% misturado
  ao cartão; no `rows`, o texto a 6% com o canto de 16). É fundo, não linha.
- **`KPI variant="brand"`, `bars` e `defaultBar` no nativo** (os da web): o cartão amarelo, com a sombra média, o nome e a
  variação na tinta; e as barras, cada uma um botão de escolha (a última escolhida, se nada for dito), com a leitura da escolhida
  em cima. Os tipos `AureaKPIBar` e `AureaTableVariant` saem do pacote.

### Provas

- `tests/unit/lote138b-dados.test.tsx` (a curva da mola, o tempo do gráfico, as regras) e
  `tests/unit/native-lote138b-dados.test.tsx` (o gráfico, o número, a tabela e a linha do tempo do nativo, pelo dublê);
  `tests/visual/lote138b-dados.spec.ts`, no banco novo `apps/keyboard-probe/dados.html` (o movimento medido quadro a quadro, e
  com menos movimento). Com o pacote de antes, seis das sete provas do navegador reprovam.
- O dublê do `react-native-svg` ganhou `Defs` e `ClipPath`.
- As barras do `KPI` do nativo no alto contraste do Windows: a cor vem escrita no elemento, e o sistema a apagava. A barra
  ganha a marca `data-aurea-kpi-bar` (só do navegador) e a regra da web (as outras na cor do texto, a escolhida no destaque)
  passa a alcançá-la. Quem cobra: `tests/visual/cores-forcadas-e-movimento.spec.ts`.

---

## [0.103.0] — 2026-12-03

✅ **Não saiu sozinha: foi publicada dentro da 0.108.0**, em 03/12/2026, entre 21:01 e 21:03 (Brasília, medido no npm).

**O lote 139: os campos de escolha com vida** (o 1.0-G, a onda 3). A caixa de marcar, as opções, a chave, as etiquetas, o
calendário, a escolha de data, a cor, o arquivo e a foto ganham o movimento dos tokens de mola (ADR-0096), na web e no
nativo; o `DateField` e o `TimeField` chegam (aprovados em 19/10/2026, na D6); e o nativo ganha o que a web já tinha.
Visto pelo Victor na bancada funcional, hoje × proposta, na Gold e na Ember, nos dois temas, com e sem "menos movimento"
(*"No alto, nos dois"* e *"Pode, aprovado"*, 03/12/2026).

### Mudado

- **Web, o movimento** (só se move a troca; parado, o HTML é o de antes; com menos movimento, nada se move):
  - `Checkbox` (e o `CheckboxGroup`): ao marcar, o visto se desenha da esquerda para a direita e cresce com a mola firme; ao
    desmarcar, some mais rápido. O tracinho do meio-marcado e a cápsula (`variant="pill"`) também.
  - `Radio` e `RadioGroup`: o ponto da opção nova entra com a mola firme; o da velha encolhe, mais rápido. No cartão
    (`variant="card"`), o escolhido sobe um pouco.
  - `Switch`: a bolinha viaja com a mola firme (era a curva comum). A chave apertada não muda (22/11/2026).
  - `TagGroup`: a etiqueta nova entra crescendo; ao tirar uma, as outras deslizam até o lugar novo.
  - `Calendar`: o mês novo entra do lado para onde se andou, o nome do mês troca só nas letras que mudam, a marca do dia
    escolhido desliza até o dia novo, e o dia apertado afunda a 0,9 (era 0,95) e volta com a mola firme.
  - `Calendar mode="range"` (e o `DatePicker range`): os dias do meio ficam numa faixa suave e as duas pontas cheias a
    fecham; antes, os dias do meio saíam iguais às pontas.
  - `DatePicker`: ao escolher outro dia, o texto do campo troca só nas partes que mudam.
  - `ColorArea` e `ColorPicker`: o clique num ponto leva a bolinha até lá com a mola firme (o arrasto continua colado ao
    dedo); a janela de cor passa de 240 a 248, a medida de 24/11/2026 escrita com os tokens.
  - `FileInput`: com um arquivo por cima, o ícone da área sobe; as linhas da fila abrem e fecham a altura com a mola.
- **Nativo, o movimento** (com as molas de `t.spring`; com menos movimento, nada se move): a marca da `Checkbox`, do `Radio`
  e do `RadioGroup` entra com a mola firme; a bolinha do `Switch` viaja com a mola firme (era o tempo comum); a etiqueta
  nova do `TagGroup` e a miniatura nova do `PhotoInput` crescem com a mola firme; a linha nova do `FileInput` abre a altura.
  O que já estava ao abrir não anima.
- **Nativo, a marca no alto** (o Victor, olhando a bancada: *"No alto, nos dois"*): sem `align`, a `Checkbox`, o `Radio` e
  o `Switch` põem a marca no meio da PRIMEIRA linha do nome, como a web (era no meio do bloco). Com a marca mais alta que a
  linha, desce o texto. `align="center"` volta ao meio. A cápsula e o `RadioGroup.Item` não mudam. ⚠ Muda o desenho de quem
  tem nome ou descrição de mais de uma linha e não passava `align`.

### Acrescentado

- **`DateField` e `TimeField`** (web): a data e a hora digitadas por partes — dia, mês e ano; hora, minuto e o AM/PM —, na
  ordem da língua (`locale`). Cada parte é um `spinbutton`: as setas sobem e descem (e o número rola), o número digitado
  entra e pula para a próxima parte, o Backspace apaga, Home e End vão às pontas. `value`, `defaultValue`, `onChange`,
  `name`, `size`, `disabled`, `aria-invalid`; o `TimeField` com `hourCycle`. Dentro de um `Field`, o nome e o erro chegam
  sozinhos.
- **`DatePicker mode="time"`** (web): a hora, pelo `TimeField`, com o valor em `Date` — o nome do nativo.
- **`RadioGroup.Item icon`** (web): o desenho antes do nome, cheio na opção escolhida, como no nativo.
- **`FileInput` `value`, `onChange` e `max`** (web): os arquivos controlados por fora, e o máximo — o que passa é cortado, e
  com o máximo cheio a área some até um arquivo sair.
- **Nativo, a paridade com a web:** `Checkbox variant="pill"` e `tone="success"`; `RadioGroup indicatorPlacement="none"` no
  cartão; `SegmentedControl` com `size`, `icon` no item, `wrap` e `orientation="vertical"`.

### O que ficou de fora

- O `RadioGroup.Item` do nativo continua com a marca no meio: levar ao alto mudaria a altura das linhas da lista, e isso
  não estava na bancada.
- No cartão de opções, o fundo do escolhido que deslizaria até o novo (cada cartão tem o próprio fundo); ficou o cartão que
  sobe.
- **Achado, de antes do lote:** na web, o nome da `Checkbox` com descrição sai em letra normal e menor, e o do `Radio` e do
  `Switch`, em negrito. Pergunta à parte.

---

## [0.102.0] — 2026-12-03

✅ **Não saiu sozinha: foi publicada dentro da 0.108.0**, em 03/12/2026, entre 21:01 e 21:03 (Brasília, medido no npm).

**O lote 138a: o conteúdo com vida** (o 1.0-G, a onda 3, no grupo Conteúdo). As peças de conteúdo que já existiam ganham o
movimento dos tokens de mola (ADR-0096), na web e no nativo; o cartão ganha a sombra fina e o nome do nativo para o cartão
amarelo. Visto pelo Victor na bancada funcional, hoje × proposta, na Gold e na Ember, nos dois temas, com e sem "menos
movimento": o carrossel com as pontas que embaçam (*"nas partes que marquei não seja esse um corte seco"*) e a foto no meio
(*"a caixa nunca fica centralizada"*), *"Sim, pode"* e *"aprovo todo restante"* (03/12/2026); e as duas perguntas da
bancada, *"Sim, sombra em todos"* e *"Nome do celular na web"*.

### Mudado

- **Web, o movimento** (só se move a troca; parado, o HTML é o de antes; com menos movimento, nada se move):
  - `Badge` e `Chip`: o texto novo sobe (só as letras que mudam) e a largura acompanha com a mola suave; o número do
    contador rola até o novo; o selo preso (`anchor`) sai encolhendo e entra crescendo do canto.
  - `Avatar`: a foto que ainda estava chegando surge do borrão; a que já veio do cache aparece como sempre.
  - `AvatarGroup`: quem entra cresce; quem sai abre a vaga, e os outros andam até o lugar novo.
  - `Card variant="interactive"`: com o mouse em cima, sobe com a mola firme e a foto de dentro se aproxima (1,04); com
    menos movimento, a foto não cresce.
  - `Carousel`: a foto que entra e a que sai da vista encolhem um pouco (sem apagar: a legenda dela fica legível); o ponto da foto atual estica em pílula
    (`--space-5`).
  - `MediaPlayer`: o ícone de tocar troca saindo do borrão, e o vídeo novo esmaece.
  - `MessageList`: a mensagem nova sobe e cresce do canto de baixo do lado dela (só o balão se move).
  - `MessageComposer`: a faixa de "respondendo a" (e a dos anexos) abre a altura com a mola suave.
  - `CodeBlock` com `maxLines`: abre e recolhe a altura com a mola suave, e o texto do botão troca; o "copiado" desenha só
    o visto.
- **O `Carousel` para com a foto atual NO MEIO, inteira** (o encaixe pelo meio; o primeiro e o último com a sobra do lado
  de fora); o ponto aceso e as setas medem de centro a centro. Com a foto da largura inteira, nada muda na tela.
- **As pontas do `Carousel` embaçam em vez de cortar seco**, só do lado onde ainda há foto escondida: a borda se desfaz numa
  curva suave e uma faixa de até 40 (`--space-10`, nunca mais que o vizinho que aparece) desfoca com `--space-1`. Anda pela
  rolagem, sem script; sem o recurso no navegador, o corte de antes. Vale nos dois sentidos de escrita.
- **Todo cartão tem a sombra fina** (`--shadow-sm`, a mesma do campo), web e nativo, nos dois temas e em toda marca. Ficam
  sem ela o `inset`, o `outline` e o amarelo da marca; o `raised` do nativo continua com a grande. O traço do topo
  (`accent`) soma a sombra.
- **Nativo, o movimento:** o `Badge` (o texto, o contador e a largura; o selo preso sai encolhendo e entra crescendo) e o
  `Avatar` (a foto que demora aparece suave), com as molas e os tempos de `t`; com menos movimento, nada se move.

### Acrescentado

- **`Card variant="brand"` na web**: o cartão amarelo com o nome do nativo; o `fill="brand"` continua, como apelido. Nada
  muda na tela.
- **`Card lift` no nativo**: o cartão tocável que, com o dedo em cima, sobe 4 com a mola firme e ganha a sombra média, em
  vez de encolher (o par do `lift` da web); com menos movimento, só a sombra.
- **`Gallery minTileWidth` na web** (o nome do nativo): a largura mínima de cada foto, em número (pixels) ou medida de CSS;
  sem ela, o 8rem de sempre.

### Provas

- `tests/unit/lote138a-conteudo.test.tsx` e `tests/unit/native-lote138a-conteudo.test.tsx` (as regras, o `minTileWidth`, o
  `variant="brand"`, a sombra e o movimento do nativo pelo dublê); `tests/visual/lote138a-conteudo.spec.ts`, no banco novo
  `apps/keyboard-probe/conteudo.html` (o movimento medido quadro a quadro, a foto no meio, as pontas que embaçam, a sombra,
  a Gold no claro e a Ember no escuro, e com menos movimento). Com o pacote de antes, reprovam.
- O dublê do React Native ganhou `Animated.Image` e `createAnimatedComponent`; o `native-lote2` e o `native-selo-preso`
  acham o selo preso no `Animated.View`; o `skin.spec` espera o encaixe pelo meio e o ponto aceso em `--space-5`.

---

## [0.101.0] — 2026-12-03

✅ **Não saiu sozinha: foi publicada dentro da 0.108.0**, em 03/12/2026, entre 21:01 e 21:03 (Brasília, medido no npm).

**O lote 137: o que abre por cima, com vida** (o 1.0-G, a onda 3). Os menus, as janelas, as janelinhas, a dica, os avisos de
progresso e o estado vazio que já existiam ganham o movimento dos tokens de mola (ADR-0096), na web e no nativo; o ícone de
um botão se transforma quando troca; e o `Button` da web e o `EmptyState` do nativo ganham o que o outro alvo já tinha.
Visto pelo Victor na bancada funcional, hoje × proposta, na Gold e na Ember, nos dois temas, com e sem "menos movimento"
(*"Pode, aprovado"*, 03/12/2026).

### Mudado

- **Web, o movimento** (só se move a troca; parado, o HTML é o de antes; com menos movimento, nada se move):
  - `DropdownMenu`, `ContextMenu`, `Menubar` e os submenus (o mesmo painel): o menu cresce de perto do gatilho com a mola, os itens entram
    um depois do outro, de cima para baixo, e o fundo do item sob o mouse desliza de um item ao outro. Pelo teclado, ele pula,
    sem deslizar.
  - `Icon` dentro de um botão só de ícone: quando o nome do ícone muda (copiar → visto), o velho sai girando e encolhendo e o
    novo entra girando e crescendo (a mola firme). A troca só do peso (o item escolhido cheio) não anima; o `ThemeToggle` e
    o ícone do botão com texto continuam com o movimento que já tinham.
  - `Dialog` e `ConfirmDialog`: a janela sobe um pouco e cresce de 0,96 até o tamanho final (a mola suave); era crescer de
    1,05. Quando o título muda, o novo sobe do borrão.
  - `Drawer`: chega com a mola suave e assenta.
  - `Popover`, `HoverCard` e `Tooltip`: assentam com a mola, crescendo de perto do que os abriu.
  - `Progress` e `ProgressCircle`: andam até o valor novo com a mola firme, e o número do `Progress` rola junto. A barra sem
    total não muda.
  - `Skeleton`: o pulso dura 2 s, e cada caixa de um grupo pulsa um pouco depois da de cima.
  - `EmptyState`: quando o texto muda, o novo sobe e a altura anda até a nova.
  - `NotificationCenter`: ao abrir, o sino balança um pouco, e a lista cresce de perto dele.
- **Nativo, o movimento** (com as molas de `t.spring`; com menos movimento, nada se move):
  - `DropdownMenu` e `Popover`: entram com a mola (o menu, a suave; a janelinha, a firme), e os itens do menu entram um depois
    do outro. A saída continua rápida, no tempo de antes.
  - `IconButton`: o ícone se transforma como na web.
  - `Dialog` e `ConfirmDialog`: a janela sobe um pouco e cresce de 0,96 até o tamanho final.
  - `Drawer`: chega com a mola suave.
  - `BottomSheet`: solta depois do ponto, sai com a velocidade do dedo; antes do ponto, volta com a mola; o fundo escuro
    clareia conforme ela desce; e se o dedo desce e volta acima de onde começou, ela sobe só um pouco, com resistência.
  - `Progress`: anda até o valor novo com a mola firme.
  - `Skeleton`: o pulso dura 2 s, como na web.
  - `EmptyState`: quando o texto muda, o novo sobe e a altura acompanha.

### Acrescentado (a paridade web × nativo)

- **`leading` e `trailing` no `Button` da web**: o encaixe livre antes e depois do texto (um logo, uma imagem, um número),
  com o mesmo nome do nativo. A Aurea não tinge o que entra.
- **`framed` no `EmptyState` do nativo**: com `framed={false}`, o ícone fica solto, sem a moldura redonda, como o padrão da
  web. Sem a prop, nada muda (a moldura continua).

### O que ficou de fora

- O aviso de cookies que vira painel (muda a forma da peça): só com pergunta à parte.
- A barra que fica verde ao chegar a 100%: mostrada na bancada como pergunta, sem resposta; não construída.
- A gaveta do nativo arrastada com o dedo (seria um jeito novo de fechar), o esqueleto do nativo em onda (as caixas pulsam
  por um relógio só), o esqueleto da web que se revela ao terminar e o círculo que enche ao aparecer.
- **Achado, de antes do lote:** no navegador (`react-native-web`), um arrasto da `BottomSheet` cujo primeiro passo já passa
  de 6 trava a folha; com passos pequenos, como um dedo, ela segue. Igual na 0.100.0.

---

## [0.100.0] — 2026-12-02

✅ **Publicada em 03/12/2026, entre 06:43 e 06:45 (Brasília, medido no npm: `native` e `react` às 06:43, depois `tokens`, `icons` e `contracts` às 06:44, `core` e `fonts` às 06:45), pela publicação em etapa, da junção do
pedido #195** (`d6c166fc`). Leva a 0.99.0 junto.

**O lote 136: a navegação com vida e a paridade do nativo** (o 1.0-G, a onda 3, no grupo Navegação). As peças de navegação
que já existiam ganham o movimento dos tokens de mola (ADR-0096), na web e no nativo, e o nativo ganha o que a web já tinha
nas etapas e na lista de destinos. Visto pelo Victor na bancada funcional, hoje × proposta, na Gold e na Ember, nos dois
temas, com e sem "menos movimento" (*"Pode, aprovado"*, 02/12/2026).

### Mudado

- **Web, o movimento** (só se move a troca; parado, o HTML é o de antes; com menos movimento, nada se move):
  - `Tabs`: o painel novo entra um pouco do lado da aba escolhida, aparecendo, e a altura anda da antiga para a nova com a
    mola suave. O motor mostra o painel velho junto do novo por um instante; a altura conta só o novo.
  - `Pagination`: a marca da página atual anda até a nova (a mola firme), como o escolhido do `SegmentedControl`.
  - `TableOfContents`: o traço (`indicator="line"`) e a cápsula (`indicator="segment"`) andam até o título novo.
  - `Stepper`: quando uma etapa acende, a linha que chega a ela enche no sentido da leitura; se várias acendem, uma depois
    da outra; a bolinha atual cresce um pouco (a mola firme) e o visto se desenha.
  - `Breadcrumb`: a migalha nova entra um pouco de lado, saindo do borrão.
  - `Sidebar`: ao recolher e ao abrir, a largura anda (a mola suave).
  - `CommandPalette`: a altura da lista acompanha o que se digita, em vez de pular.
- **Nativo, o movimento:** o `Tabs` (o painel novo entra de lado, e a altura acompanha) e o `Stepper` (a linha enche, a
  bolinha atual cresce, o visto se desenha), com as molas de `t.spring`; com menos movimento, nada se move.
- **A bolinha da etapa atual do `Stepper` do nativo é opaca:** o amarelo a 14% era transparente, e a linha que passa por
  trás aparecia por baixo do número (o Victor achou na bancada; já era assim antes). A cor vista sobre a página é a mesma.

- **O canto do anel de foco do `Link` é 12** (era o 8, o `--radius-sm`), como o da referência principal. O Victor viu os
  dois na bancada: *"ok, link com 12"*. A escala de cantos não tem 12, então é um token só do link, **`--link-radius`**,
  como o da dica; onde o navegador desenha o canto contínuo, ele vai a 18, como os outros cantos. Só a web (o `Link` do
  nativo ainda não existe).

### Acrescentado (nativo, a paridade com a web)

- **`Stepper` com `variant="path"` e `variant="bar"`**, e `startContent` e `endContent`: o caminho que escolhe (a bolinha
  grande sobre o cartão, a atual invertida, as pontas que não se tocam, quatro por fila na tela estreita) e a barra em
  partes (a feita verde, o nome antes e a contagem depois, avisada quando muda). Os nomes ficam para o leitor de tela.
  Sem `href`: no celular quem leva a outra tela é o toque (`onPress`), como no `LinkButton`.
- **`NavList` com `size="lg"`** (o ícone num círculo de 40 com a cor da categoria do item, `tone`, e a letra maior) e a
  **linha atual** (`current`, o fundo cinza, ouvida como escolhida; com `currentLabel`, o selo no lugar da seta).

### Consertado

- **Com "menos movimento", a altura do `Accordion` (web) abre e fecha na hora.** Desde a 0.96.0 ela andava com a mola no
  Chrome e no Edge mesmo com a preferência ligada: a regra global de "menos movimento" (`*`, `::before`, `::after`) não
  alcança a parte de dentro do `<details>` (`::details-content`), onde a altura anda. A regra nova mora no mesmo
  `@supports` da mola (na lista da regra global, o navegador que não conhece essa parte jogaria fora a regra inteira). Sem
  "menos movimento", nada muda. Foi esta mola que fazia a prova do alto contraste reprovar no Linux da CI no "Star" do
  `iconbutton.html`: os exemplos do site moram numa sanfona, a altura dos de cima seguia crescendo durante as fotos, a página
  descia e a foto pegava o "Expand code" de baixo.

### Não muda

- A barra de cima do nativo (`Header`) não ganha o embaçado (pede uma biblioteca nova no aparelho) nem a largura máxima (é
  medida da página do site). O recheio da fila de abas do nativo continua 4 (a escala não tem 3; 14/10/2026).

### Provas

- `tests/unit/lote136-navegacao.test.tsx`: o `--link-radius` com 12, a regra do `.link` com ele e a folha montada com o
  canto contínuo. Com o CSS de antes, os três reprovam.
- `tests/unit/native-lote136-navegacao.test.tsx`: as abas e as etapas do nativo pedem a mola (e não pedem com menos
  movimento), a bolinha atual é opaca, o caminho, a barra e a lista grande com a linha atual. Com o código de antes,
  reprova 6 de 9 (os três que passam são os "nada se move").
- `tests/visual/lote136-navegacao.spec.ts`, no banco novo `apps/keyboard-probe/navegacao.html`, quadro a quadro, na Gold
  clara e na Ember escura: as abas, as páginas, as etapas, a trilha, a busca e a lateral andam, e parados deixam o HTML
  limpo; com menos movimento, nada anda. Com o pacote de antes, reprova 12 de 13.
- `native-lote119.test.tsx` e `native-lote-080.test.tsx` passam a achar a linha das etapas também como `Animated.View`
  (parada, é a mesma caixa).
- `tests/visual/cores-forcadas-e-movimento.spec.ts`: a prova de "menos movimento" olha também o `::details-content` do
  `<details>` (com o CSS de antes, reprova no `Accordion` e em toda página de peça, cujos exemplos moram numa sanfona), e a
  folha que para tudo para as fotos inclui essa parte, numa regra à parte.

---

## [0.99.0] — 2026-12-02

✅ **Não saiu sozinha: foi publicada dentro da 0.100.0**, em 03/12/2026, entre 06:43 e 06:45 (Brasília, medido no npm).

**O lote 135: os campos de texto com vida** (o 1.0-G, a onda 3, o grupo Campos; a regra de movimento da
[ADR-0096](decisions/0096-as-molas-e-a-regra-de-movimento-nova.md), sem exceção nova). Cinco peças da web e quatro do
nativo, e a paridade dos campos — aprovadas pelo Victor na bancada funcional, hoje × proposta, rodando, na Gold e na Ember,
nos dois temas e com "menos movimento" (02/12/2026: *"Pode"*), depois de um defeito que ele achou na mesma bancada (o número
do `NumberField` da web sumia durante o rolo). Tempo e curva só dos tokens (as molas `--spring-*` e `t.spring`); com menos
movimento, nada se move; em repouso, o HTML é o de antes.

### Mudado

- **A linha de ajuda e a de erro do `Field` (web e nativo) abrem e fecham a altura com mola.** O erro que aparece depois de a
  pessoa mexer abre a linha com a mola suave, e o campo de baixo desce junto, em vez de pular; o que sai fecha a altura antes
  de deixar a página. O erro que já está na tela ao carregar não se mexe. Quando a frase muda, só as palavras novas sobem.
- **`NumberField` (web e nativo): os algarismos rolam** para o lado em que o número andou, pelos botões, pelas setas, pela
  roda e pelo arrasto (o mesmo rolo do número do `KPI`, por cima do campo). Digitando, nunca rola; o leitor de tela ouve o
  campo, que não muda.
- **`OTPField` (web e nativo):** o caractere digitado sobe para a casa; o código colado sobe em onda, da esquerda para a
  direita; com `mask`, nada sobe. Quando o erro aparece, a fila balança uma vez.
- **`PasswordField` (web e nativo): o olho é um desenho só.** Ao mostrar a senha, o risco se desenha por cima do olho com a
  mola suave; ao esconder, se apaga no tempo rápido. Na web o risco tem o recorte do fundo; no nativo ele passa por cima. O
  glifo `eye-slash` deixa de ser usado: no nativo, o `icons` do app precisa só do `eye`.

### Acrescentado

- **`Field` (web) com `disabled` e `size`**, os nomes do nativo: chegam ao campo que o `Field` nomeia (o `size` não vai ao
  `Range`); o que o campo diz vence.
- **`InputGroup` (web) com `disabled` e `size`**: o campo do meio e os botões dos adornos se desligam (o elemento que é
  `<button>` ou tem `onClick`, `onPress` ou `href`); o texto e o ícone ficam. O `size` é o degrau do campo do meio.
- **`NumberField` (web) com `size`** (`sm`, `md`, `lg`): a altura e a letra do campo e dos dois botões. Dentro de um `Field`
  com `size`, chega sozinho.
- **`PasswordField` (web) com `leading` e `formatOnBlur`**, como o nativo. O `formatOnBlur` já funcionava (ia ao `Input`);
  faltava no tipo.

### Corrigido

- **O olho do `PasswordField` (web) continuava apertável com o campo desligado.** Agora se desliga junto.

---

## [0.98.0] — 2026-12-02

✅ **Publicada em 02/12/2026, entre 18:09 e 18:10 (Brasília, medido no npm: `native`, `react` e `contracts` às 18:09, depois `core`, `fonts`, `icons` e `tokens` às 18:10), pela publicação em etapa, da junção do
pedido #192** (`01a2e736`). Leva a 0.96.0 e a 0.97.0 junto.

**O lote 134: as lacunas da web de A a K** (a regra do Victor de 24/11/2026: os DEFEITOS antes da 1.0; e as 47 diferenças
de medida, também antes da 1.0, pela maioria das referências, na revisão peça a peça). Aprovado pelo Victor na bancada
funcional, hoje × proposta, na Gold e na Ember, nos dois temas, web e nativo (01/12/2026: *"Pode, aprovado"*).

### ⚠ Pode quebrar a compilação

- **`searchClear`**, frase nova no `AureaStrings` da web ("Clear search" / "Limpar busca", as do nativo): quem monta o
  `AureaStrings` inteiro à mão precisa dela.

### Corrigido

- **O selo preso no tamanho pedido** (`Badge`/`Chip` com `anchor` e `size`). O selo preso saía com 16 em todo tamanho: a
  regra do contador vinha depois de `.badge-sm`/`.badge-lg`, com a mesma força, e engolia os dois — contra a ficha. Agora,
  com `size` escolhido, `sm` é 16, `md` 28 e `lg` 32, as medidas do nativo e da referência principal (R-24), com a largura
  mínima igual à altura (um dígito é um círculo). Sem `size`, continua o contador de 16 de sempre: o React só escreve
  `badge-md` quando o app pede o `md`.
- **O "x" de limpar do `SearchField`** era o do navegador: o Firefox não desenhava nenhum, e o Chrome e o Safari cada um o
  seu. Agora é o da Aurea, o mesmo `IconButton` fantasma pequeno do `Combobox`, só com texto no campo (como o `clearable`
  do nativo). Fora do Tab, como na referência: pelo teclado, limpa o Esc. Limpar passa pelo `onChange` do app (o campo
  controlado também esvazia) e devolve o foco ao campo. O do navegador some só quando o da Aurea está lá (`:has`): a busca
  em HTML puro, sem o React, continua com o dele.
- **O símbolo de tecla com nome para o leitor de tela** (`Kbd`): "⌘K" é lido "Command K" (e ⇧ ⌥ ⌃ ↵ ⌫ ⎋ ⇥ e as setas,
  com os nomes da referência). O texto que se vê fica inteiro, escondido do leitor; o nome vai em texto escondido. Na tela
  nada muda — medido: as caixas iguais até 0,01. O `Button kbd` e os atalhos da `ListBox` e da `CommandPalette` ganham o
  mesmo.

### Mudado (pela maioria das referências)

A tabela, com a prova de cada célula, ficou com o Victor (fora do repositório): nove referências, lidas no código
publicado de hoje.

- **O botão desligado no token de desligado, 0,5** (era 0,45 escrito à mão; das que apagam pela transparência, 3 de 3
  usam 0,5). Na web, o `.btn` e a linha indisponível da `NavList`; no nativo, a reação inerte do `Button`, do `IconButton`,
  do `Card` tocável e do `PressableFeedback`.
- **O `AvatarGroup`**: cada foto entra 8 na outra (`--space-2`, era 9 cru; 4 de 7), e a letra do "+N" é a das iniciais do
  avatar (14 no médio, e cresce com ele; era 12 fixo; 3 de 3).
- **A janela de confirmação com a largura da janela comum** (7 de 8): na web, 448 (era 420); no nativo, 560 (era 420).
- **No celular, a janela e a gaveta guardam o recheio** (24; era 20 abaixo de 640 — 9 de 9 não mudam), **e a gaveta de lado
  não enche a tela** (4 de 6): vale o `min(20rem, 85vw)` que ela já tinha, com a página à vista do lado.
- Ficam como eram, pela mesma tabela: o selo preso sai 50% para fora (4 de 5), o ponto dele tem 8, a letra da trilha muda
  com o mouse (5 de 8) e a trilha quebra a linha (5 de 7).

### Interno (nada muda na tela)

- **D10**: saíram três declarações que nunca valiam — o `transparent` do `.btn-outline`, o fundo e a letra do
  `.badge-outline` e o xadrez, a sombra e o `content:none` do botão da trilha de cor —, todas sobrescritas mais abaixo, na
  seção "sem linha". **D12**: a regra de toque do `.btn-icon` e do `.media-control` não se repete mais. Medido na bancada,
  hoje × proposta: 15 peças iguais na Gold e na Ember, nos dois temas, e os mesmos 44 no toque.

### Provas

- `tests/unit/lote134-lacunas.test.tsx` (23): o selo preso no tamanho, o nome das teclas, o "x" da busca (vazio, com
  texto, clique no campo controlado, Esc, desligado) e as regras da folha. As regras da folha reprovam todas contra a
  folha da 0.93.0; o que o React desenha foi medido na bancada contra a montagem da 0.93.0.
- Testes antigos acertados para a medida nova: `components`, `lote-r-pecas`, `stable` (o nome da tecla),
  `consumidores-lote2` e `skin.spec` (a confirmação da largura da janela), `native-consumidores-lote4` e
  `native-lote-q-9b-exibicao` (o 0,5).

---

## [0.97.0] — 2026-12-02

✅ **Não saiu sozinha: foi publicada dentro da 0.98.0**, em 02/12/2026, entre 18:09 e 18:10 (Brasília, medido no npm).

**O lote 133: o item do menu do nativo em cápsula** (o AUD-1, a pergunta à parte "a cápsula nas linhas que nunca foram
cápsula"). As seis linhas que ficaram fora do "Aprovo a cápsula" de 27/11/2026 foram medidas e contadas nas referências, e
vistas pelo Victor na bancada funcional, hoje × proposta, na Gold e na Ember, nos dois temas (01/12/2026).

### Mudado

- **O item do `DropdownMenu` do nativo é uma cápsula**, como o item de uma linha do menu da web desde a 0.84.0 (era o canto
  de 16). O Victor: *"Cápsula, como na web"*. O texto continua a 16 da borda, como o da web. Só o item muda: a caixa do
  submenu continua com o canto de 16, porque é superfície.

### Não muda (a maioria já faz igual)

- As referências contadas (sete, no código publicado e nas páginas vivas) usam um canto FIXO no item, que não cresce com a
  altura da linha; nenhuma vira cápsula na linha alta. Por isso ficam como estão: a linha alta (com descrição) da `ListBox`
  e da `NavList`, a pessoa da lateral (`Sidebar.User`) e a linha da `NavList` do nativo, que já é igual à da web. O estilo
  `subtle` da barra de baixo também fica: em cápsula, ele ficaria igual ao `pill`.

### Provas

- `tests/unit/native-lote-q-9b-menu.test.tsx`: o item do menu do nativo cobra a cápsula (`radiusControl`, contínua) e o
  texto a 16. Com o canto de 16 de antes, reprova.

## [0.96.0] — 2026-12-01

✅ **Não saiu sozinha: foi publicada dentro da 0.98.0**, em 02/12/2026, entre 18:09 e 18:10 (Brasília, medido no npm).

**O lote 132: os efeitos com vida nas peças que já existem, a primeira leva** (o 1.0-G, a onda 3; a regra de movimento da
[ADR-0096](decisions/0096-as-molas-e-a-regra-de-movimento-nova.md), sem exceção nova). Oito peças da web e quatro do
nativo, aprovadas pelo Victor na bancada funcional — hoje × proposta, rodando, na Gold e na Ember, nos dois temas e com
"menos movimento" (01/12/2026: *"Pode, aprovado"*), depois de dois acertos pedidos por ele na mesma bancada. Tempo e curva
só dos tokens (as molas `--spring-*` e `t.spring`); com menos movimento, nada se move; em repouso, o HTML é o de antes.

### Mudado

- **`Alert` e `Banner` (web) abrem e fecham a altura com mola.** O aviso que aparece depois de a pessoa mexer na página abre
  a altura com a mola suave (o que já está na tela ao carregar não "aparece"); o dispensado no X fecha a altura, a
  transparência e o vão da pilha com a mola firme, e só então o `onDismiss` avisa o app — o que vem embaixo sobe junto, em
  vez de pular. Se o app não tirar o aviso, ele volta a ser como era. Ao trocar de tom (o "salvando" que vira "salvo"), o
  ícone novo cresce do borrão e o texto sobe. ⚠ O `onDismiss` agora chega depois da mola (cerca de 350 ms); com menos
  movimento, na hora, como antes.
- **O X da `Banner` é o `CloseButton`**, o círculo do `Alert` (pedido do Victor na bancada: *"quero que o x do fechar desse
  componente de baixo tenha borda como de cima"*). Era o `IconButton` fantasma pequeno.
- **`Alert` do nativo:** dispensado, fecha a altura com a mola firme antes do `onDismiss`; ao trocar de tom, o ícone cresce e
  o texto sobe (sem o borrão: o aparelho não tem desfoque).
- **`ToggleGroup` de um só (web):** o fundo do escolhido desliza do botão de antes ao novo com a mola firme (o mesmo
  `useDeslize` do `SegmentedControl`), também na Ember; durante a passagem, o cinza dos botões é um trilho do tamanho exato
  deles (o primeiro desenho pintava o grupo inteiro, que numa coluna esticada crescia até a borda — o Victor viu na
  bancada). Na escolha de vários, e com os botões soltos (`detached`), nada muda.
- **`ButtonGroup` (web):** num grupo sem fundo (os botões fantasmas), o fundo do botão sob o mouse desliza de um botão ao
  outro. Nos grupos colados (`ButtonGroup` e `ToggleGroup`), apertar afunda o conteúdo do botão (o grupo continua sem
  encolher) e o fio entre dois botões some ao lado do botão sob o mouse.
- **O aviso (`useToast`, web):** sobe de 0,96 com a mola suave, em vez de entrar de fora da tela; a pilha se abre em leque com
  a mesma mola; sai mais rápido do que entra. O visto do aviso de sucesso e o do "Link copiado" se desenham, da esquerda
  para a direita (da direita, na escrita da direita para a esquerda).
- **O aviso do nativo (`Toast`):** sobe com a mola suave, de 0,96; o visto do sucesso se revela por uma cortina que corre
  (só posição: roda no motor do aparelho).
- **O "Link copiado" do `Button share` fica 2 s** (era 1,5), na web, no `aurea.js` e no nativo — a mesma conta do "copiado"
  do `CodeBlock` (3 de 4 referências).
- **`Accordion` (web):** a altura abre com a mola suave, sem passar do ponto, e fecha com a firme, onde o navegador sabe
  animar até a altura do conteúdo (`interpolate-size`: hoje o Chrome e o Edge); nos outros, abre na hora, como antes. A
  resposta do item que a pessoa abre desce 6 saindo do borrão, em todos. O de lado (`horizontal`) não muda.
- **`Collapsible` (web):** a altura abre com a mola suave (a variável `--collapsible-panel-height` do motor) e fecha com a
  firme; a seção desce do borrão.
- **`Accordion` do nativo:** a resposta abre e fecha a altura (era só esmaecer em 200 ms), desce 6 e aparece; fechando, sai
  do leitor de tela na hora e da tela no fim da mola.

### Consertado

- **A entrada do `Toast` do nativo nunca tocava.** Enquanto o aparelho não respondia se a pessoa pediu menos movimento
  (`null`), o aviso aparecia inteiro e, quando a resposta chegava, não havia mais o que animar — medido no navegador: o
  aviso nascia com a transparência 1. Agora ele espera a resposta.

### Provas

- `tests/unit/lote132-efeitos.test.tsx` (a regra do `aurea.css` só com tokens, o trilho, o X da `Banner`, o `Alert` que espera
  a mola, a marca do item do `Accordion` e os 2 s) e `tests/unit/native-lote132-efeitos.test.tsx` (o `Alert` e o `Toast` do
  nativo). Dois testes antigos seguem a mudança: `native-lote-q-9b-exibicao` (o esmaecer de 200 ms virou a altura) e
  `native-lote5` (a moldura do aviso se acha pela região viva).

## [0.95.0] — 2026-12-01

✅ **Publicada em 02/12/2026, entre 17:32 e 17:33 (Brasília, medido no npm: `native`, `react` e `contracts` às 17:32, depois `core`, `fonts`, `icons` e `tokens` às 17:33), pela publicação em etapa, da junção do
pedido #189** (`33f460c5`).

**O lote 131: as medidas, a primeira leva** (a linha "Lacunas do nativo" do STATUS: as 47 diferenças de MEDIDA, decididas
pelo Victor em 24/11/2026 — *"Sim, antes da 1.0"*, pela maioria das referências, peça a peça). Catorze medidas de campos,
menus e janelinhas, cada uma contada nas referências (a fila inteira e as grandes do mercado, lidas no código publicado) e
escrita com os tokens que já existem. Aprovadas pelo Victor na bancada funcional, hoje × proposta, na Gold e na Ember, nos
dois temas (01/12/2026: *"Pode, aprovado"*). As outras 33 ficam para as próximas levas.

### Mudado

- **Do rótulo ao campo, 8** (era 7, um número sem token que nenhuma referência usa; 8 em 5 de 10, entre elas a nº 1) — o
  `Field`, na web e no nativo.
- **De um campo ao outro, 16** (era 20; 16 é o mais comum, 4 de 8) — o `Form`, na web e no nativo.
- **O campo de número ocupa a largura**, como os outros campos, e o número continua no centro (era 64 fixos; nenhuma
  referência fixa a largura, 8 de 9). Os 64 viram o mínimo. No nativo o padrão passa a esticar; o `fullWidth` continua
  aceito e não muda nada. ⚠ Quem punha o `NumberField` numa linha esperando que ele abraçasse o conteúdo vê o campo crescer:
  ponha-o numa caixa com a largura que quiser.
- **A área de texto (`Textarea`) começa com 64 de altura** (era 104, maior que a de todas as referências; 64 é o mais comum, 3 de 10,
  entre elas a nº 1). As duas linhas do navegador ficam (6 de 10 não mudam).
- **O menu** (`DropdownMenu`, `ContextMenu`, `Menubar` e as listas que usam a pele dele): o ícone do item a 8 do texto (era 10; 8 em 6 de 12, e o do nativo); a largura do tamanho do conteúdo, com 128
  de mínimo e a tela como limite (era de 200 a 320; só 2 de 13 têm máximo, e o mínimo mais comum é 128); o título de seção
  em 14 e peso médio (era 12 em seminegrito; 14 em 5 de 9; o peso não tem maioria — o médio é o mais comum e é o do título de
  grupo do menu do nativo). O recuo de 16 (o achado 1 do 2-D) fica.
- **O "nada encontrado"** da lista do `Combobox` com 6 em cima e embaixo e 8 dos lados (era 12 e 10).
- **O `Combobox` guarda o espaço de um botão** quando só a seta aparece (era sempre o de dois, 74; agora 40). O "x" de
  limpar continua aparecendo só com texto ou valor, e aí o espaço é o de dois, como antes.
- **A janelinha (`Popover`) tem o tamanho do que leva**, e a tela é o limite (era de 220 a 360; 5 de 10 não fixam largura).
  Do título ao conteúdo, 8 (era 10; não há maioria, e 8 é o que mais se repete). No nativo, do título ao corpo também 8
  (era 4).
- **A dica (`Tooltip`) com seta fica a 10 da peça** (era 8; 9 de 11 referências ficam a 9 ou mais, a mediana é 10). Sem seta continua 4.
- **No nativo, a dica do `Field` continua na tela com o erro** (era escondida), como na web, em 6 de 10 referências e na
  referência do celular; o leitor de tela ouve as duas, o erro primeiro.

### Não muda (a maioria já faz igual)

- Na web, a dica (`description`) e o erro juntos (6 de 10); as duas linhas da área de texto; a janela de escolher cor com
  240 (dentro da faixa de 4 de 7, 240 a 258); a dica sem seta a 4 (o mais comum, 3 de 8). A área de texto do nativo fica com
  128: só a referência do celular tem o dado.

### Provas

- `tests/unit/lote-131-medidas.test.tsx`: as onze regras do CSS, a distância da dica e o `Field` e o `NumberField` do
  nativo. Com o código de antes, os 13 reprovam. Sete testes antigos que guardavam as medidas velhas acompanham a mudança
  (`native-lote4`, `native-lote7`, `native-lote-f`, `native-lote-q-9b-menu` e a largura do número no `skin.spec.ts`).
- A trava dos números escritos à mão (`raw-px-baseline.json`) baixa de 30 para 25 no `aurea.css`.

## [0.94.0] — 2026-12-01

✅ **Publicada em 02/12/2026, entre 08:55 e 08:59 (Brasília, medido no npm: `native`, `react` e `contracts` às 08:55, depois `core` e `fonts` às 08:56, `icons` e `tokens` às 08:59), pela publicação em etapa, da junção do
pedido #190** (`aaa21976`).

**O lote 130: web e nativo iguais, a parte 3** (a regra do Victor de 24/11/2026, a linha "O que o nativo tem e a web não" do
STATUS e a seção 3 do inventário: o que só o nativo tem vai à web, com o nome do nativo, e o nome antigo da web fica como
apelido). Quinze itens num lote só, por assunto (a regra de 01/12/2026), numa bancada só. O nativo não muda: ele é o modelo.

### Acrescentado

- **`Tabs justify`** e **`SegmentedControl justify`** (`"start"`, o padrão; `"center"`; `"end"`): onde a fila fica quando cabe
  na linha, como o E3 do nativo. No `Tabs`, só na fila deitada da `primary` (a `secondary` enche a linha); no
  `SegmentedControl`, com `fullWidth` o `justify` não vale — como no nativo.
- **`SegmentedControl disabled`**: o controle inteiro indisponível — os segmentos apagados, nenhum se escolhe e o leitor de
  tela os ouve indisponíveis. Com `href`, todos viram `<button aria-disabled>`.
- **`Stepper doneIcon` e `errorIcon`**: o desenho da etapa feita e da com erro (um nome do sprite ou o desenho do app), ou
  `false` para o número. Os padrões continuam o `check` e o `x-circle`.
- **`NavList chevron`** e **`Select chevron`**: a seta trocada pelo desenho do app, ou `false` para nenhuma. Sem a prop, a seta
  de sempre (a da `NavList` continua virando na escrita da direita para a esquerda; a do app fica como veio, como no nativo).
  A do `Select` é um ícone de verdade na cor apagada; sem seta, o recheio do fim do gatilho volta a ser o do começo.
- **`Header inset`** (`"bar"`, o padrão, 20; `"page"`, 16, o recuo do conteúdo; `"none"`), só na `flush` — o R-02 do nativo.
- **`Dialog scroll` e `Drawer scroll`** (padrão `true`, o corpo rola como sempre): `false` é para o conteúdo que já rola por
  conta própria — o corpo não rola e dá a altura que sobra ao conteúdo, sem duas barras de rolagem.
- **`Skeleton width`, `height`, `radius` e `isLoading`**: a medida sem escrever `style`, e `isLoading={false}` põe o
  conteúdo (`children`) no lugar da caixa. Na web a medida é de CSS (`"60%"`, `"3rem"`, `"var(--space-12)"`) e o canto é
  um dos da Aurea (`"sm"`, `"control"`, `"card"`), e não número: a regra do check 23, dimensão não é número cru (a CI
  cobrou na primeira rodada do pedido). O nativo continua com número, o da plataforma. Tipo novo: `SkeletonProps`,
  `SkeletonRadius`. Na web o conteúdo entra sem o esmaecer do nativo.
- **`Image fallback` e `fallbackIcon`**: o que aparece no lugar da imagem que não carregou, ou o desenho do substituto
  (`false`, a caixa vazia). A caixa continua com o `alt` como nome.
- **`Icon color` e `label`**: a cor do desenho (sem ela, a do texto em volta) e o nome para o leitor de tela (sem ele, o
  ícone é decorativo, como sempre; com ele, é uma imagem com esse nome).
- **`Label trailing`**: o que vai na outra ponta do rótulo ("Opcional", a contagem de letras).
- **`align` no `Checkbox`, no `Radio` e no `Switch`** (`"start"` e `"center"`, o E5 do nativo): onde a marca fica na altura
  de um texto de várias linhas. Sem a prop, cada peça fica como sempre foi na web — a caixa e o rádio no `start`, a chave no
  `center` (no nativo, as três começam no `center`). Tipo novo: `ControlAlign`.
- **`Card disabled`**, só no `interactive`: apagado, o toque não age (o link não navega), o leitor de tela ouve
  "indisponível" e o cartão continua no Tab, como a linha indisponível da `NavList`.
- **`Grid minColumnWidth`**, o nome do nativo para o `min` (por nome, em unidade de CSS ou em número de pixels). O `min`
  continua valendo, como apelido; com os dois, vale o `minColumnWidth`.
- **`RadioGroup indicatorPlacement="end"`**, o valor do nativo: a bolinha no fim da linha e o nome no começo, na lista e no
  cartão.

### Consertado

- **A linha do `Stepper` que sumia no celular.** Abaixo de 640 de largura, uma regra apagava a linha que chega à TERCEIRA
  etapa de qualquer `Stepper` — sobra de quando as etapas quebravam em duas linhas. Hoje elas ficam sempre numa linha só, e
  a regra só tirava a linha. Achado pelo Victor na bancada do lote (*"ta certo sem linha?"*), e o conserto aprovado junto.
- **Dois alertas de segurança novos, só em ferramenta** (publicados em 01/12/2026, reprovaram a auditoria do `main` sem
  nenhuma dependência nossa mudar), consertados por `overrides` no `pnpm-workspace.yaml`, lidos na página de cada alerta:
  o `minimatch` de 11.0.0 a 11.0.6 (GHSA-cf2h-pxjq-68xw, o tempo quadrático com curingas longos; 11.0.4 → 11.0.10, pelo
  `glob` 14 do Expo) e o `ws` antes da 7.5.14 e da 8.23.0 (GHSA-37g9-w4hg-h9qr, a memória que se esgota com pings; 7.5.13 →
  7.5.14 e 8.21.3 → 8.23.1, pelo servidor de desenvolvimento do Expo e do React Native). Nenhum pacote publicado os contém;
  `pnpm audit --audit-level=high` sem nenhum.

### Provas

- `tests/unit/lote130-paridade-web.test.tsx` (34). Com o código de antes, 28 reprovam; os 6 que passam são os "sem a prop,
  como sempre".
- Um exemplo novo de cada item no site, na página da peça.

## [0.93.0] — 2026-12-01

✅ **Publicada em 01/12/2026, entre 17:24 e 17:25 (Brasília, medido no npm: `native` e `react` às 17:24, depois `contracts`, `core`, `fonts`, `icons` e `tokens` às 17:25), pela publicação em etapa, da junção do
pedido #187** (`db736d5e`).

**O lote 128: web e nativo iguais, a parte 2** (a regra do Victor de 24/11/2026, as linhas "As variações da 0.54.0 só na
web" e "O que o nativo tem e a web não" do STATUS: o que só um alvo tem vai ao outro, com o nome do nativo, antes da 1.0).
Três peças, aprovadas pelo Victor na bancada funcional, hoje × proposta × o outro alvo, na Gold e na Ember, nos dois temas
(01/12/2026: *"Pode, aprovo as três"*). O resto do inventário fica para os próximos lotes.

### Acrescentado

- **`Avatar` do nativo: `tone` e `emphasis="soft"`**, os da web (desde a 0.33.0), com os mesmos seis nomes (`neutral`,
  `brand`, `info`, `success`, `warning`, `danger`). O tom pinta as iniciais (o par `-400` do estado; na marca, o destaque);
  com tom, o fundo é o `surface3` (o `--surface-3` da web); o `soft` dá o fundo clarinho do tom (o `-bg` do estado; a marca a
  14%). O neutro não muda. O ícone que o app passa no `fallback` leva a cor que o app der — no nativo a cor não se herda.
  Medido no site contra a web: as mesmas cores nos cinco tons e nas duas ênfases, nas duas marcas e nos dois temas. Tipo
  novo: `AureaAvatarTone`.
- **`Accordion` da web: `value` e `onValueChange`**, os do nativo. Com `value`, quem abre e fecha é o app: o clique (ou o
  Enter) não mexe no item, só chama `onValueChange` com a lista nova, e o acordeão segue o `value`. Sem `value`, o
  `<details>` continua dono do estado (abre sem JavaScript), e o `onValueChange`, se vier, ouve a lista nova a cada clique,
  como no nativo. O item desligado não avisa; o de lado continua sem fechar o aberto.
- **`Separator` da web: `label`**, o do nativo — um texto no meio da linha ("ou entre com"). As duas metades esticam e ficam
  caladas para o leitor de tela, que lê só o texto; com `label`, a linha é sempre deitada. A mesma cor de texto, a mesma
  linha e o mesmo vão (`--space-3`) do nativo; o texto é o `--text-sm` (14 — o nativo usa 16, a regra da ADR-0050). No alto
  contraste do Windows a linha fica na cor do texto.

### Provas

- `tests/unit/native-lote128-avatar.test.tsx` (as cores do `Avatar` do nativo, na Gold e na Ember, nos dois temas) e
  `tests/unit/lote128-paridade-web.test.tsx` (o `Accordion` controlado e sem `value`, o `Separator` com `label` e o CSS
  dele). Com o código de antes, 18 dos 25 reprovam.
- Os exemplos novos no site: "Tones" e "Emphasis" no `Avatar` do nativo, "Controlled" no `Accordion` e "With a label" no
  `Separator` da web.

## [0.92.0] — 2026-12-01

✅ **Publicada em 01/12/2026, entre 14:10 e 14:14 (Brasília, medido no npm: `native` e `react` às 14:10, `contracts` e `core` às 14:12, `icons`, `tokens` e `fonts` entre 14:13 e 14:14), pela publicação em etapa, da junção do
pedido #186** (`a337e528`).

**O lote 127: os três defeitos de CSS que ficaram da separação de 24/11/2026** (o item "Os 28 defeitos de CSS", *"Sim,
antes da 1.0"*), depois do lote 120b. Aprovado pelo Victor na bancada funcional (01/12/2026): hoje e a proposta lado a
lado, as peças de verdade dos dois lados, na Gold e na Ember, nos dois temas.

### Consertado

- **D19 — o tema dentro do tema.** As regras de tema levavam uma guarda que via só dois níveis: num escuro → claro →
  escuro, o de dentro pegava a regra do claro, e o campo dentro de um cartão saía com a cor do cartão (sumia nele). E o
  `Card variant="contrast"`, que É o tema escuro, pegava a regra do claro da página: o campo dentro dele também sumia,
  numa página clara comum. A guarda nova olha o tema mais perto — o do próprio elemento ou o do ancestral —, até quatro
  temas um dentro do outro, nas 51 regras de tema do core; a cópia para a página sem tema (o D16) também não alcança mais
  o elemento que tem tema próprio. O claro → escuro → claro, que já estava certo, não muda. A Ember não muda: ela fica
  fora da regra do campo branco (ADR-0083). No nativo o defeito não existe: o tema vem do provedor mais perto, e o campo
  do cartão de contraste já era o do escuro.
- **As fotos sobrepostas do `AvatarGroup`.** Desde o "sem linha" ([ADR-0072](decisions/0072-sem-linha.md)) a borda entre
  os avatares é transparente, e fotos da mesma cor (ou as letras, todas no mesmo cinza) viravam um bloco só. Cada avatar
  que tem outro por cima ganha um recorte transparente de 2 em volta dele, por máscara — o padrão da referência —, que
  separa em qualquer fundo sem pintar linha; também na escrita da direita para a esquerda. O tamanho e a sobreposição não
  mudam. Só web: o `AvatarGroup` não existe no nativo.
- **D13 — os números escritos à mão que têm token do mesmo valor** passam a ser o token, no core: 104 trocas (os
  espaços de 2 a 20 viram `--space-*`, a borda e a linha de 1 viram `--border-width`, o raio de 999 vira
  `--radius-control` e o de 6, `--radius-xs`), e o espaço do botão na camada responsiva. **Nada muda na tela** — provado
  com a foto de cada uma das 652 páginas do site, de hoje e nova, na Gold escura e na Ember clara. Os números sem token do
  mesmo valor (7, 9, 10, 14, as larguras do menu e da janelinha, o desfoque do véu) continuam: criar escala nova é decisão
  à parte. Com a letra do navegador maior que o padrão, os espaços trocados acompanham a letra, como os outros tokens.

### Provas

- `tests/unit/tema-na-secao.test.tsx` (toda regra de tema, clara e escura, termina com a guarda nova, e a de dois níveis
  não sobrou) e `tests/unit/tema-do-sistema.test.tsx` (a cópia para a página sem tema não alcança quem tem tema; a guarda
  de antes reprova a montagem) — com o CSS de antes, reprovam.
- `tests/visual/tema-dentro-de-tema.spec.ts` (no navegador: o campo no escuro → claro → escuro e no cartão de contraste,
  na página clara, na de três níveis e na sem tema; o claro → escuro → claro de antes; e o fundo da página aparecendo entre
  duas fotos da mesma cor, nos dois temas e nas duas direções) — com a folha da 0.91.0, seis de sete reprovam (a sétima
  guarda o que já estava certo).
- A catraca dos números crus (`scripts/raw-px-baseline.json`) desce com o D13: de 64 para 30 no core, e o raio cru de 3 para 0.
- Quatro provas antigas liam o texto da guarda de dois níveis (a moldura de celular, o cartão e a lateral de contraste) ou a
  lista dos degradês do core (o recorte do grupo de avatares é máscara radial); passaram a ler a guarda nova e a lista com
  ele, sem mudar o que conferem.

### A CI

- Um alerta crítico novo (GHSA-ghv9-86vm-4v8m, publicado em 01/12/2026) reprovou a auditoria sem nenhuma dependência
  nossa mudar: o `cross-spawn` 7.0.6, só de ferramenta (sob o Expo e o React Native das dependências de desenvolvimento
  do nativo), deixava injetar comando no Windows. `overrides` para a 7.1.2, a correção, que cabe no `^7` de quem usa.
  Nenhum pacote publicado o contém.

## [0.91.0] — 2026-11-30

✅ **Publicada em 01/12/2026, entre 05:54 e 05:55 (Brasília, medido no npm: `native`, `react` e `contracts` às 05:54, depois `core`, `icons`, `fonts` e `tokens` às 05:55), pela publicação em etapa, da junção do
pedido #185** (`1e010bf0`).

**O lote 126: a borda que soma 1, no campo e no menu, na web e no nativo** (a linha "Lacunas do nativo" do STATUS, a
borda +1, *"Sim, antes da 1.0"*, 24/11/2026). Aprovado pelo Victor na bancada funcional (30/11/2026: *"Pode"*), hoje e a
proposta com o site de verdade dos dois lados, a beirada de cada peça ampliada, na Gold e na Ember, nos dois temas.

### Consertado

- **A borda não empurra mais o conteúdo.** Desde o "sem linha" ([ADR-0072](decisions/0072-sem-linha.md)) a borda das peças
  é transparente, mas a espessura dela continuava somando ao recheio: o texto do campo começava a 13 da beirada (o token
  manda 12, e a referência, que não tem borda no campo, mede 12), o item do menu a 21 (o comentário prometia 20) e a
  janelinha a 17 (16). A borda FICA — o foco ([ADR-0059](decisions/0059-uma-borda-so-no-foco-e-a-aba-escolhida-se-ve.md)) e o
  erro ([ADR-0094](decisions/0094-o-invalido-e-o-da-referencia.md)) pintam nela, e o alto contraste do Windows a desenha —,
  e o recheio desconta a espessura dela, a mesma conta que a `Toolbar`, o `SegmentedControl` e o `Badge` já faziam.
- **Na web:** o `Input`, o `Textarea`, o `Select` (e os gatilhos que usam a mesma caixa: `Combobox`, `DatePicker`), o
  `MultiCombobox`, o `InputGroup` (a `SearchField`, o `ColorField` — só o lado que encosta na borda do grupo; o texto
  continua a 12 do ícone, e na busca a 8 da lupa), o menu (`DropdownMenu`, `ContextMenu`, `Menubar` e as listas do
  `Select` e do `Combobox`), o `Popover`, a `CommandPalette` e as janelinhas da lateral solta, da cor e do calendário. O
  tamanho de fora dos campos não muda; o menu e as janelinhas, que abraçam o conteúdo, ficam 2 menores (1 de cada lado).
- **No nativo:** o `Input` e o `Textarea`, o grupo, o gatilho do `Select`, do `Combobox`, da `SearchField`, do
  `DatePicker` e do `FileInput`, o campo de busca e a lista das folhas, e o painel do `Popover` e do `DropdownMenu`
  (`dentroDaBorda`, no `estilos.ts`). Com foco, a borda de 2 desconta inteira (`bordaDeFoco`): o texto fica a 12 com e sem
  foco (antes, 13 nos dois).
- O `NumberField` não muda na tela: o número é centralizado.
- As outras peças com a mesma borda (o botão, o cartão, a janela, o aviso, a dica, as barras) ficam para um lote próprio,
  com bancada: a lista medida está no documento de achados.

### Provas

- `tests/unit/borda-nao-empurra.test.tsx` (o código: as regras da web descontam a borda; no nativo, recheio + borda = o
  token, com e sem foco) e `tests/visual/borda-nao-empurra.spec.ts` (no navegador: o campo a 12, a lupa a 12 e o texto a 8
  dela, o item do menu a 20, a janelinha a 16, o campo do nativo a 12 no site). As duas reprovam com a 0.88.0.
- Os testes que guardavam a medida antiga passam a medir o recheio mais a borda.

## [0.90.0] — 2026-11-30

✅ **Publicada em 01/12/2026, entre 04:58 e 04:59 (Brasília, medido no npm: `native` e `react` às 04:58, depois `contracts`, `fonts`, `core`, `tokens` e `icons` às 04:59), pela publicação em etapa, da junção do
pedido #184** (`5fbbf38b`).

**O lote 125: as três variações do `CodeBlock`** que a maioria das referências tem e a Aurea não tinha (a AUD-1, grupo 1,
27/11/2026: *"aprovo todos"* — entram na fila, cada uma com a sua bancada antes de construir). Aprovadas pelo Victor na bancada
funcional (30/11/2026, *"Aprovo as três"*): o bloco de hoje e a proposta lado a lado, rodando, na Gold e na Ember, nos dois
temas, com a página viva da referência nº 1 ao lado. Os nomes são os da maioria, lidos no código publicado. Só web: o
`CodeBlock` não existe no nativo.

### Acrescentado

- **`CodeBlock wrap`** — a linha longa desce em vez de rolar para o lado (4 de 5 referências deixam escolher). Com
  `lineNumbers`, a continuação começa embaixo do código, não embaixo do número. Sem `wrap`, o de sempre: o bloco com
  `filename` desce e o outro rola; `wrap={false}` faz o bloco com `filename` rolar. Passa também pela caixa de exemplo e
  pelas abas.
- **`CodeBlock highlightedLines` e `diff`** (`{added, removed}`, o tipo `CodeBlockDiff`) — a linha marcada vira uma faixa de
  ponta a ponta do bloco (3 de 5). O destaque: o fundo leve na cor da marca e o traço de 2 no começo. A diferença: o fundo
  verde com "+" e o vermelho com "−", num canal de 12 antes do código. O sinal é desenho: não entra no texto copiado, e o
  leitor de tela ouve "Added line" e "Removed line". O tingido é 8% no claro e 12% no escuro (os números da referência que
  tem o recurso), e o número da linha marcada fica na cor do texto: com o tingido de 14% do aviso suave e o número apagado,
  a leitura caía a 3,7:1 (o número) e a 4,09:1 (a cor do código, no claro da Ember); agora o pior é 4,53:1.
- **`CodeBlock maxLines`** — com mais linhas do que o número, o código vem recolhido nessas linhas, sumindo num degradê,
  com o "Expand code" no pé ("Collapse code" aberto) — o mesmo botão e o mesmo degradê da caixa empilhada (ADR-0089); 5 de 5
  referências recolhem. O botão diz o estado (`aria-expanded`) e aponta o código (`aria-controls`). Código mais curto
  aparece inteiro, sem o botão.
- A ficha do `CodeBlock` ganha as quatro props e os estados `collapsed` e `expanded`; a página da peça, três exemplos vivos.

### ⚠ Pode quebrar a compilação

- Duas frases novas no `AureaStrings`: **`codeBlockLineAdded`** e **`codeBlockLineRemoved`** (o nome da linha da
  diferença para o leitor de tela). Quem monta o `AureaStrings` inteiro, à mão, precisa passar as duas.

### Provas

- `tests/unit/codeblock-variacoes.test.tsx` (sem as props, nada novo na marcação; a classe do `wrap`; a linha certa
  marcada, com o nome da língua do app e o texto igual ao código; o recolher só quando passa do número, e o botão que abre e
  fecha) — com o código da 0.88.0, reprovam 6 de 7.
- `tests/visual/codigo-variacoes.spec.ts` (o bloco com `wrap` não rola, e a continuação começa no x do código; a linha marcada
  de ponta a ponta, também com copiar, com o nome do arquivo e da direita para a esquerda; tudo o que se lê nela a 4,5:1 ou
  mais nos dois temas, na Gold e na Ember; o sinal fora do texto selecionado; o recolhido na altura das linhas pedidas, com
  o botão dentro) — com o CSS da 0.88.0, reprovam as 7; com o tingido de 14%, a da leitura reprova no claro.

## [0.89.0] — 2026-11-29

✅ **Publicada em 30/11/2026, entre 17:33 e 17:34 (Brasília, medido no npm: `native` e `react` às 17:33, depois `contracts`, `core`, `fonts`, `icons` e `tokens` às 17:34), pela publicação em etapa, da junção do
pedido #183** (`e7efaa02`).

**O lote 124: a base dos efeitos com vida** (o 1.0-G, a onda 2 — [ADR-0096](decisions/0096-as-molas-e-a-regra-de-movimento-nova.md)).
Os cinco efeitos que o Victor viu em 23/11/2026 (*"sim, estão perfeitos"*) levados às peças da Aurea, a mola nova no escolhido
que desliza, na web e no nativo. Aprovado na bancada funcional (29/11/2026) — a peça de verdade
dos dois lados, hoje e proposta, na web e no celular, na Gold e na Ember, nos dois temas e com "menos movimento" —, com as três
exceções de movimento do item 8: *"Aprovo os 7, e o item 8 tambem"*. Na primeira olhada, ele achou o botão de tema da proposta
solto em cima do texto e o brilho de "trabalhando" sem versão no celular; os dois foram consertados antes do "pode". **O brilho
de "trabalhando" (`Text shimmer`) ficou FORA desta versão** (30/11/2026, com o Victor ausente): a varredura do axe da CI achou o
texto apagado do nativo abaixo de 4,5:1, e o da web tem o mesmo apagado (o axe só não mede o texto recortado); consertar
muda a aparência aprovada, então a pergunta vai a ele, com a bancada, e o brilho entra num lote seguinte.

### Adicionado

- **As molas são tokens** — `--spring-smooth` (753 ms, não passa do ponto), `--spring-roll` (932 ms, os rolos),
  `--spring-firm` (350 ms, passa 1,5% e assenta) e `--spring-elastic` (987 ms, a borracha). No CSS, a duração e a curva
  juntas (`transition: transform var(--spring-firm)`); no nativo, `t.spring.springSmooth` (nos nomes do `Animated.spring`) e
  `t.size.springSmooth`. No DTCG, cada uma é uma `duration` com a física em `$extensions["ui.aurea"].spring`; a montagem
  confere que o tempo escrito é o que a física dá (`scripts/mola.mjs`). A web lê a física do `molas.ts`, gerado da mesma
  fonte.
- **`Button`: segurar para confirmar** — `onHoldConfirm`, `holdDuration` (1200 por padrão) e `holdConfirmed`, na web e no
  nativo. O botão enche enquanto a pessoa segura (mouse, dedo, Espaço ou Enter), no ritmo do tempo; soltar antes volta com a
  mola firme e balança; no fim, chama a função (e o celular vibra). O clique sozinho não faz nada. A dica de uso fica fora do
  botão, ligada por `aria-describedby`.
- **`Slider elastic`**, na web e no nativo: puxar além da ponta estica o trilho como borracha, e ele volta com a força da mão;
  a alça incha na mão (1,28); a etiqueta do valor sobe sobre a alça e balança com a velocidade; Home e End na ponta dão um
  puxão que volta.
- **`ThemeToggle transition`** (só web): `"reveal"` (o padrão) — o tema novo nasce do botão e se abre em círculo pela página
  inteira; `"eclipse"` — atravessa a tela; `"none"` — de uma vez, como antes. Usa a transição de página do navegador.

### Mudado

- **O botão que se transforma** (web e nativo): quando o texto de uma palavra muda, só as letras que mudam sobem (do borrão,
  na web; o iPhone não tem borrão de texto), a largura acompanha com a mola suave, o ícone que sai vira um fantasma (a seta
  sai para a frente) e o que entra cresce; o visto (`check`) se desenha. O aperto vai com a mola firme.
- **Os números que rolam no `KPI`** (web e nativo): o valor de texto ou número rola quando muda — cada algarismo gira para o
  lado em que o número andou, e os rolos param da esquerda para a direita; a coluna que nasce abre a largura.
- **O sol e a lua do `ThemeToggle` trocam girando** (web e nativo), com a mola firme.
- **O escolhido que desliza** (`SegmentedControl` e `Tabs`, web e nativo) anda com a mola firme, no lugar da curva de quem
  abre: chega mais rápido, passa de leve e assenta.
- Em repouso nada muda: o texto e o número só se partem em pedaços durante a troca. Com menos movimento, nada se move — menos
  o cheio do "segurar", que é um relógio. Sem a folha da Aurea na página, não há animação.

### ⚠ Pode quebrar a compilação

- **A frase nova `holdToConfirm`** no `AureaStrings` da web ("Press and hold to confirm. With the keyboard, hold Space or
  Enter."). Quem monta o objeto inteiro de frases precisa dela.
- **`AureaTokens.spring`** no nativo: quem cria um `AureaTokens` à mão (em teste, por exemplo) precisa do campo.

### O processo

- A regra de movimento do `CLAUDE.md` §7 aceita, além de `transform`, `opacity` e cor, os sete da ADR-0096: a largura ou a
  altura (com mola), o desfoque curto da entrada, o traço que se desenha, o recorte, o canto que muda, o desenho a cada quadro
  e a perspectiva 3D.
- Provas: `tests/unit/vida.test.tsx` (as molas nos três lugares, o HTML parado igual, a dica fora do botão e a trava de que
  nenhuma classe nova repete uma pele de botão — ela reprova com o nome `btn-ghost` que a bancada achou) e
  `tests/visual/vida.spec.ts`, no banco novo `apps/keyboard-probe/vida.html`, com o clique do MOUSE de verdade (o `click()`
  por código não via o botão fantasma sem clique). O `s04-s05-movimento.test.tsx` passou a dar ao gancho a mola firme.

## [0.88.0] — 2026-11-29

✅ **Publicada em 30/11/2026, entre 07:43 e 07:44 (Brasília, medido no npm: `native`, `react` e `contracts` às 07:43, depois `core`, `fonts`, `icons` e `tokens` às 07:44), pela publicação em etapa, da junção do
pedido #182** (`c974e086`).

**O lote 120b: a segunda parte dos defeitos de CSS da separação de 24/11/2026** (o item "Os 28 defeitos de CSS", *"Sim,
antes da 1.0"*): o D5 e o D2, que o lote 120 deixou para depois. Aprovado pelo Victor na bancada funcional (29/11/2026), hoje
e a proposta lado a lado, com o site de verdade dos dois lados, o toque de celular ligado e a janela na largura quebrada; na
Gold e na Ember, nos dois temas. Ele achou na bancada a lupa do celular fora do meio, que já estava assim no site do ar, e
mandou levar junto (*"Pode, junto"*).

### Consertado

- **D5 — no celular, o toque não deixa a peça acesa.** Sem mouse, o navegador deixa a peça tocada em `:hover` até o próximo
  toque, e as regras de "mouse em cima" pintavam o botão, o item e a linha como se o ponteiro estivesse lá. Agora toda regra
  com `:hover` mora dentro de `@media (hover:hover)` — a guarda de mercado: 113
  regras no core e 24 no site. Onde a regra misturava o mouse com outro estado (o foco pelo teclado, o item que o motor do
  menu destaca, a aba ativa, o apertar, o foco de dentro), ela foi separada, e o outro estado continua valendo no toque (27
  regras). As seis guardas `(hover:hover) and (pointer:fine)` que já existiam não mudam. Com o mouse, tudo acende como antes.
- **D2 — nenhuma fresta entre os pontos de quebra.** O "abaixo de 768" era `max-width:47.9375em`, e o "de 768 em diante",
  `min-width:48em`: numa largura quebrada (767,5, com zoom ou numa tela de alta densidade), os dois diziam "não", e o topo do
  site misturava a chave de tema da tela larga com o menu do celular. Toda pergunta de "abaixo de" passa à faixa
  (`width < 48em`), que não deixa buraco: 92 consultas de `@media` e de `@container` no core e no site, e as perguntas que o
  JavaScript faz à tela (o `AppShell` da web e o tema do site). Em 640 (no core) e em 900 (no site), as duas regras valiam
  ao mesmo tempo; agora vale só a da tela maior. A escrita de faixa existe no Chrome 104, no Firefox 63 e no Safari 16.4, e
  a Aurea já pede mais que isso (o `popover`, Safari 17).

### O site

- **A lupa do celular é o círculo de 44**, do tamanho da paleta e do menu ao lado, com o ícone no meio. Era a cápsula de 38
  do desenho do site B, com 13 de um lado e 7 do outro: mais alta que larga com o mouse, e com o ícone 3 para a direita
  também no toque. Como a busca larga já era desde 06/11/2026.

### Provas

- `tests/unit/hover-e-faixas.test.tsx` (nenhuma regra de `:hover` sem a guarda e nenhuma consulta com `max-width`, no core,
  no topo do site e nas páginas; os pares de 640, 768, 1024 e 1280 sem buraco) — com os arquivos de antes, reprova 48 casos.
- `tests/visual/hover-e-faixas.spec.ts` (o toque de celular não pinta o botão sem fundo; com o mouse, pinta; nenhuma
  consulta carregada com `max-width`; 767 no arranjo do celular e 768 no da tela larga) e, no `site-celular.spec.ts`, a lupa
  de 44 com o ícone no meio, com o mouse e com o toque — com o site de antes, reprovam.
- Dez provas antigas liam o texto velho das regras (a regra junta, o `max-width`); passaram a ler o novo, sem mudar o que
  conferem.

### Fica para os lotes seguintes

- **D13** (os números escritos à mão), **D19** (o tema dentro do tema) e as fotos sobrepostas do `AvatarGroup`.
- Achados no caminho, sem mudança agora: o `aurea.js` e o `AppShell` ainda perguntam a largura em px em três lugares (a
  ADR-0092 pede `em`); a pasta antiga `apps/docs/`, que não é montada, ainda tem 5 regras de `:hover` sem guarda.

## [0.87.0] — 2026-11-28

✅ **Publicada em 29/11/2026, entre 12:42 e 12:43 (Brasília, medido no npm: `native`, `react` e `contracts` às 12:42,
depois `core`, `fonts`, `tokens` e `icons` às 12:43), pela publicação em etapa, da junção do pedido #181** (`5007b8b4`).
Leva a 0.86.0 junto.

**O lote 121: as lacunas do nativo que são defeito pela regra do projeto**, aprovado pelo Victor na bancada funcional
(28/11/2026, *"Aprovado"*): hoje e a proposta lado a lado, a peça de verdade dos dois lados, na Gold e na Ember, nos dois
temas. Só o nativo; a web não muda. **Leva a 0.86.0 junto** (decisão do Victor, 28/11/2026: ela não sai sozinha).

Os cinco itens da linha "Lacunas do nativo" foram conferidos no código antes: a folha e o teclado saíram na 0.84.0; o
`Select` só em folha é jeito a mais (depois da 1.0); o peso da fonte fechou em 24/11; a caixa recebe o erro desde a
0.66.0, e a chave fica sem ele (ADR-0094). A borda que soma 1 é igual na web (o campo dá 13 nos dois, o menu 21) e vira
um lote próprio, web e nativo juntos.

### Consertado

- **As abas do `Tabs` (a cápsula) têm 44 de toque** (nativo): o toque era só a cápsula, com 36, e a fila tinha 44 — o
  recheio de 4 em cima e embaixo era do trilho, fora da aba. Agora o recheio fica dentro do que se toca, e a cápsula
  pintada é um `View` de dentro: o desenho é o mesmo, e o dedo e o leitor de tela ganham a altura inteira. Não é
  `hitSlop` (o TalkBack não o enxerga). O indicador que desliza desconta o recheio (`useFilaQueDesliza(ativo,
  recuoVertical)`, interno); no alto contraste do Windows, o destaque vai na cápsula. As `Tabs` `secondary` não mudam.
- **A bolinha do `Switch` anda no tempo e na curva dos tokens** (nativo): era `duration: 160` escrito à mão, com a curva
  padrão do `Animated`; agora `durationBase` (180) e `easeStandard`, os mesmos da chave da web.

### Mudado

- **Doze números escritos à mão no nativo viraram o token de mesmo valor** — nada muda na tela: o recheio e o título da
  janela (20, 16, 16), a alça da folha de baixo e da busca (40 × 4, o canto 999), o lugar do ícone da barra de baixo
  (32 × 32), o ponto de estado (8 × 8), o vão do rótulo do campo (12) e a altura da barra de progresso (8).

Prova: `tests/unit/native-lote-121.test.tsx`, reprovada com o código de antes (3 de 4; a quarta é a secundária, que não
muda). O `native-aba-escolhida.test.tsx` passou a ler o amarelo na cápsula de dentro.

## [0.86.0] — 2026-11-28

✅ **Não saiu sozinha: foi publicada dentro da 0.87.0**, em 29/11/2026, entre 12:42 e 12:43 (Brasília, medido no npm).

**O lote 120: quatro defeitos de CSS da separação de 24/11/2026** (o item "Os 28 defeitos de CSS", *"Sim, antes da 1.0"*),
cada um conferido no código antes de mexer, e aprovado pelo Victor na bancada viva, com as peças de verdade (o `AppShell`, a
`Dialog` que abre a `Drawer`, a densidade e o texto grande trocados ao vivo; Gold e Ember, claro e escuro): *"Aprovo a
bancada"*. O resto da lista fica para os lotes seguintes (abaixo).

### Consertado

- **D1 — no celular, a densidade muda o recheio do cartão.** Abaixo de 40em, o core punha `--card-pad` e `--section-gap`
  no `:root`, com a mesma força da densidade escrita na raiz, e vinha depois: a compacta e a espaçosa saíam iguais (16). Agora
  a regra do celular vale só sem `data-density` na raiz, pelos tokens (`--space-4`): compacta 12, normal 16, espaçosa 20.
  Densidade num contêiner já funcionava e não muda.
- **D14 — as letras pequenas seguem a escala.** O nome pequeno da marca (`.brand small`), o título de grupo da lateral da
  documentação (`.doc-nav`), o nome do ícone (`.icon-tile`) e o tempo do vídeo no celular (`.media-time`) tinham 11 escritos
  à mão; o rótulo de cima (`.eyebrow`), o `CodeBlock` e o `LogStream` tinham 12. Todos passam ao `--text-xs` (12): os de
  11 crescem 1, e todos crescem com o texto grande (`data-text="lg"`, 14).
- **D27 — o esqueleto da tela mede a altura que se vê.** O `AppShell`, a `Sidebar` (as alturas presas ao topo) e o
  `TableOfContents` usavam `100vh`, que no celular é a tela sem a barra do navegador: o fim da lateral ficava escondido atrás
  dela. Agora `100dvh`, como a janela e a gaveta já faziam. No computador nada muda.
- **A gaveta aberta de dentro de uma janela fica na frente dela.** O `--z-drawer` era 60, abaixo do `--z-modal` (80): a
  gaveta aberta de dentro de um `Dialog` ficava escondida atrás dele. O token passa a 80, a camada das janelas, e quem abre
  depois fica na frente (a ordem do documento), como já era com o menu e o popover.

### Conferido e já feito

- **D8 — o círculo sem fim com menos movimento** saiu na 0.81.0 (gira a um terço da velocidade); nada a mudar.

### Fica para os lotes seguintes

- **D5** (113 regras de `:hover` sem a guarda do toque) e **D2** (as frestas entre os pontos de quebra) — o lote 120b.
- **D13** (os números escritos à mão), **D19** (o tema dentro do tema) e as fotos sobrepostas do `AvatarGroup` — depois.

### Provas

- `tests/visual/lote120-estilo.spec.ts` (D1, D14 e a gaveta, no navegador) e `tests/unit/lote120-estilo.test.tsx` (D27,
  na folha) — com o CSS de antes, cada caso de defeito reprova.

## [0.85.0] — 2026-11-28

✅ **Publicada em 28/11/2026, entre 17:13 e 17:14 (Brasília, medido no npm: `native`, `react`, `contracts`, `core`,
`icons` e `tokens` às 17:13, depois `fonts` às 17:14), pela publicação em etapa, da junção do pedido #177** (`b48c3fd1`).

**O lote 119: os nove itens da AUD-1 que o Victor aprovou em 27/11/2026**, olhando as bancadas dos grupos 2 a 7 (*"Aprovo
as quatro"*, *"Aprovo o esperando"*, *"Aprovo as duas"*, *"Aprovo"* e *"Aprovo"*). Cada um pela conta das referências,
nas tabelas da auditoria.

### Adicionado

- **`justify` na `Stack`** (web e nativo): onde a coluna põe a altura que sobra — `start` (o padrão de sempre), `center`,
  `end` ou `between`. Os mesmos nomes do `justify` do `Cluster`. Exemplo novo nas duas páginas.
- **O `gap` da `Stack`, do `Cluster` e da `Grid` aceita os passos da escala de espaço** (só web): além de `tight`,
  `normal` e `loose`, `"05"`, `"1"` a `"8"`, `"10"`, `"12"`, `"16"`, `"20"` e `"24"` — o nome do passo é o do token
  (`"4"` é o `--space-4`). Nenhuma medida nova. Exemplos novos nas três páginas.
- **`brand` no `AureaProvider` da web**: o mesmo nome e os mesmos doze valores do `brand` do nativo (sem marca, a Gold).
  O provedor escreve o `data-brand` no `<html>` e, ao sair ou trocar, devolve o que havia; sem `brand`, não toca no
  documento, e o `data-brand` escrito à mão continua valendo. Tipo novo: `AureaBrand`. Exemplo novo na página da peça.
- **O passo `pending` no `InvocationPanel`** (só web): o passo que ainda não começou, com a letra apagada
  (`--muted-foreground`). O padrão continua `done`. Exemplo novo na página da peça.
- **`disabled` no item da `TreeView`** (só web): apagado, com o cursor de proibido e sem fundo ao passar o mouse; não se
  escolhe nem abre ou fecha. As setas continuam chegando nele (`aria-disabled`), como na linha indisponível da `NavList`.
  Exemplo novo na página da peça.
- **`layout` na `DataList` da web** (`auto`, `stacked`, `inline`), os valores do `DataList` do nativo: `auto` é o de
  sempre (lado a lado, empilha abaixo de 40em); `stacked` empilha sempre; `inline` fica lado a lado sempre. Tipo novo:
  `DataListLayout`. Exemplo novo na página da peça.
- **`visible` e `onVisibleChange` no `PasswordField`** (web e nativo, o mesmo nome): mostrar a senha controlado de fora —
  uma caixa "mostrar as duas" abre a senha e a confirmação juntas, e o olho de cada uma avisa. O `defaultVisible`
  continua. Exemplo novo nas duas páginas.
- **`disabled` na etapa do `Stepper`** (web e nativo): apagada, com o cursor de proibido (web), e o toque não age. Na
  web, a etapa com toque ou destino vira `<button aria-disabled>` e continua no Tab; no nativo, o leitor de tela a ouve
  indisponível. Exemplo novo nas duas páginas.

### Consertado

- **O item `disabled` do `BottomNav`** (web e nativo): o tipo sempre aceitou, e a barra o ignorava. Na web o item ficava
  igual aos outros e navegava; agora é `<button aria-disabled>` (link desabilitado não existe em HTML), apagado, com o
  cursor de proibido, sem o toque, e continua no Tab, como a linha indisponível da `NavList`. No nativo o toque já não
  agia; agora ele fica apagado também. O disco do `circle-bold` (E15, na 0.84.0) não muda. Exemplo novo nas duas páginas.

### Mudado

Os dois que o Victor achou na bancada do lote (28/11/2026: *"item selecionado sem ser em capsula"* e *"sem as linhas"*),
aprovados olhando, ao lado do site de hoje (*"Pode, aprovado"*):

- **O passo `running` e o passo `error` do `InvocationPanel` são cápsula** (só web): o fundo do passo destacado tinha o
  canto de superfície e virava um retângulo numa linha só, como os itens de lista antes da 0.84.0. Agora é cápsula, com
  o recheio dentro do próprio passo (a margem negativa desconta), e as outras linhas não andam. Com os detalhes abertos
  (duas linhas ou mais), volta ao canto de superfície.
- **O `Stepper` deitado do nativo tem a linha entre as etapas**, como o da web: de cada etapa à seguinte, por trás das
  bolinhas, no meio delas, com 2 de espessura; no amarelo da marca até a etapa atual, no cinza depois; a linha que chega a
  uma etapa `disabled` se apaga com ela. Só o `Stepper` em pé tinha linha. Em pé, nada muda.

### Provas

- `tests/unit/lote119-web.test.tsx` (os nove e a cápsula, na web) e `tests/unit/native-lote119.test.tsx` (a barra de
  baixo, a `Stack`, o `PasswordField`, o `Stepper` e a linha deitada do nativo) — com o código de antes, cada bloco
  reprova, menos o que guarda o que já era certo (sem `brand`, o provedor não toca no documento; em pé, a linha deitada
  não entra).

## [0.84.0] — 2026-11-27

✅ **Publicada em 28/11/2026, entre 12:15 e 12:16 (Brasília, medido no npm: `native`, `react`, `contracts`, `core` e
`fonts` às 12:15, depois `icons` e `tokens` às 12:16), pela publicação em etapa, da junção do pedido #175** (`dcb9179a`).

**Dois lotes numa versão só** (o Victor, 27/11/2026: *"Sim, num pedido"*): o 117 e o 115, cada um aprovado por ele na
bancada viva.

**O lote 117: onze itens que o Victor aprovou em 27/11/2026**, seis das medições do lote 113 e da AUD-1 (*"Aprovo a
cápsula"*, *"Aprovo o desativado"*, *"O disco alarga"*, *"A folha sobe"*, *"Antes da 1.0"*, *"Sim, antes da 1.0"*) e cinco
da AUD-1, grupo 1 (*"Aprovo a barra"*, *"Aprovo a área"*, *"Aprovo 2 segundos"*, *"aprovo todos"*). Tudo aprovado na
bancada viva, a de hoje ao lado da nova, Gold e Ember, claro e escuro (*"Pode, aprovado"*).

### ⚠ Pode quebrar a compilação

- **Frase nova no `AureaStrings` da web: `chatJumpToLatest`** (o botão "ir para a última" da `MessageList`). Quem
  passa a tabela INTEIRA de frases com o tipo `AureaStrings` precisa acrescentar a frase; quem passa só parte
  (`Partial<AureaStrings>`, o que o `AureaProvider` da web aceita) não muda nada.

### Adicionado

- **`disabled` no item da `CommandPalette`** (`CommandItem`, só web): o item fica à vista, apagado, com o cursor de
  proibido (a aparência do item desativado de todo menu); nem o clique nem o Enter o executam, e o mouse não o acende. A
  seta do teclado para nele, como no item indisponível da `NavList` e na opção desativada do `Combobox`. Exemplo novo na
  página da peça.
- **O botão "ir para a última" na `MessageList`** (só web): redondo, na cor do cartão com a sombra das superfícies que
  flutuam, no meio do pé da caixa que rola; aparece só quando a última mensagem sai da caixa por baixo, e leva até ela (de
  uma vez, para quem pede menos movimento). Não ocupa lugar: aparecer e sumir não mexe nenhuma mensagem. Com a página
  inteira rolando, não aparece. Exemplo novo na página da peça.
- **O `AureaProvider` do nativo aceita só parte das frases** (`strings?: Partial<AureaStrings>`, UDS-A2b), como o da web:
  as que faltam vêm do padrão. Uma frase nova numa versão menor deixa de quebrar o app que passa as frases.

### Mudado

- **O item de uma linha das listas volta à cápsula**: `.menu-item` (menu, busca de comandos, `Combobox`), `.list-box-item`,
  `.sidebar-item` e `.nav-list-row`. Desde a 0.82.0 o canto contínuo lia o raio deles (`--radius-card` − `--space-1`) como
  canto de superfície (27, na forma do iPhone). A linha ALTA, com a explicação embaixo, fica como está; a lateral do site,
  que já pedia cápsula, deixa de herdar a forma do iPhone.
- **O `SegmentedControl` com `wrap` volta ao 22 redondo**: numa linha só (44 de altura) é a cápsula exata; desde a 0.82.0 o
  canto contínuo o fazia 33 com a ponta do iPhone, um retângulo (o seletor de tamanho da página do Button, o de densidade
  da página Density). O conversor do canto contínuo (`scripts/canto-continuo.mjs`) passa a deixar em paz a regra que já
  escreve `corner-shape`, e o `.segmented-wrap` escreve `corner-shape:round`. Em duas linhas, como até a 0.81.1.
- **O disco do `BottomNav` `circle-bold` alarga com o nome** (E15, web e nativo): no mínimo 56, com `space2` de cada lado,
  sem passar da aba. Com 56 fixos, "Relatórios" saía "Relat…". A barra continua parada ao trocar de aba.
- **A `BottomSheet` do nativo sobe com o teclado**: a folha fica dentro do `KeyboardAvoiding` da Aurea, como a folha do
  `Combobox`. O teste no aparelho é da sessão do app.
- **A barra de menus (`Menubar`)**: o gatilho aberto fica com o fundo do passar o mouse e a letra na cor do texto (era o
  `--secondary` com a letra no amarelo, ou no laranja da Ember, contra a ADR-0083); o desativado fica apagado, com o cursor
  de proibido e sem fundo ao passar o mouse (não mudava nada na tela).
- **A área de soltar do `FileInput`**: o ícone parado fica apagado (era o amarelo); arrastando um arquivo por cima, o fundo
  fica na cor da marca a 16%, sem traço, e o ícone na cor do texto. Só web.
- **O "copiado" do `CodeBlock` fica 2 segundos** (era 1,5), no React e no `aurea.js`. O "Link copiado" do `Button share`
  continua 1,5.
- **As setas do `Carousel` ficam nos lados da foto**, no meio da altura dela; os pontos continuam embaixo. Sem pontos, a
  seta fica no meio do carrossel.

### Consertado

- **D-01 — as regras da direita para a esquerda com qualquer idioma**: as seis regras com `:dir(rtl)` do `aurea.css` (o
  selo preso, a seta do `.select`, a chave ligada) levam a reserva `[dir="rtl"]`, como a da tabela. O Vite 8 reescreve
  `:dir(rtl)` como uma lista de idiomas, e numa página da direita para a esquerda marcada com outro idioma o selo entrava na
  caixa, a seta sumia atrás do texto e a bolinha da chave saía para fora. Nada muda onde já estava certo. Quem cobra:
  `tests/visual/rtl-reserva.spec.ts`, com o CSS passado pelo `vite build`.

### O lote 115 — a paridade web × nativo

**O lote 115, a paridade web × nativo, primeira parte** — a regra do Victor de 24/11/2026 (o que só um alvo tem vai ao outro,
antes da 1.0). O inventário tem uns 44 itens; este lote leva as três peças que mais aparecem nos apps. Aprovadas na bancada
viva, os dois alvos lado a lado, claro e escuro, Gold e Ember (*"Aprovo as três"*, 27/11/2026). Só acrescenta: sem as
props novas, cada peça sai igual a antes.

#### Adicionado

- **`Alert` do nativo: `appearance="soft"` e `action`**, os da web (a 0.54.0 e a 0.33.0). O `soft` pinta o fundo com a
  cor do estado a 14%, sem a sombra do cartão, o título em negrito (o tom com 25% da cor do texto) e o corpo a 16 na cor do
  texto. Na Ember, o cartão de sempre, como na web (o Victor, 02/11/2026: *"Ember no cartão"*). O `action` desce para
  baixo do texto, na coluna dele, e fica fora do grupo que o leitor de tela lê como um (no iPhone, coisa tocável dentro
  dele some).
- **`Combobox` e `MultiCombobox` da web: `description` e `disabled` na opção** (`ComboboxOption`), os do nativo (a R-14). A
  explicação é a segunda linha do item de menu com explicação (`.menu-item-description`); o nome vai por
  `aria-labelledby` e a explicação por `aria-describedby`. A busca continua olhando só o `label`.
- **`Timeline` da web: `icon`, `tone`, `trailing` e `between` no item**, os do nativo (a R-18): a moldura redonda de 40
  com o glifo de 20 no lugar do ponto, o tom com o vocabulário do `Badge` (`neutral`, `primary`, `info`, `success`,
  `warning`, `danger`), o que vai à direita do título e o que aconteceu entre um item e o próximo (no último não aparece).
  Com uma moldura na lista, a coluna do marcador tem 40 em todo item, e o trilho vai ao centro dela, também no `time`. O
  `icon` da web é NÓ (um `<Icon name="check"/>`), como o `leading` do `Badge`: a `Timeline` é marcação de servidor e não
  importa o `Icon`. Tipos novos: `TimelineItem`, `TimelineTone`.
- Os exemplos no site: "Appearance" e "With an action" na página do `Alert` do nativo; "Options with a description" na do
  `Combobox`; "Icons, value and the time between" e "Tones" na da `Timeline`.

### As provas

`tests/visual/lote117-listas.spec.ts`, `tests/visual/lote117-pecas.spec.ts`, `tests/visual/rtl-reserva.spec.ts`,
`tests/unit/lote117-paleta-desativado.test.tsx`, `tests/unit/lote117-copiado.test.tsx` e
`tests/unit/native-lote117.test.tsx` — cada uma reprovada contra o código de antes. O teste antigo do C-09
(`consumidores-lote1`) passa a cobrar a cápsula na linha de uma linha e a conta na linha alta.

## [0.83.1] — 2026-11-27

✅ **Publicada em 27/11/2026, entre 16:59 e 17:00 (Brasília, medido no npm: `native` às 16:59, depois `react`,
`contracts`, `core`, `fonts`, `icons` e `tokens` às 17:00), pela publicação em etapa, da junção do pedido #173** (`c4429989`).

**A distribuição** — o lote 112, três dos quatro itens que o Victor aprovou no bloco de decisões de 24/11/2026 ("A
distribuição" e o SOCK-03). Nenhuma peça muda na tela. O quarto, o CSS compactado, ficou para o lote seguinte (abaixo).

### Corrigido

- **O `Collapsible` desativado volta a ficar no Tab** (web). A ficha promete que o gatilho desativado continua alcançável
  pelo teclado e não abre. Até a Base UI 1.6.0 era assim; desde a 1.9.0 — a que os apps já recebiam pelo `^1.6.0` — o
  motor põe o `disabled` nativo no botão, que sai do Tab e não recebe foco. O gatilho agora diz `aria-disabled="true"`,
  recebe o foco e não abre. A aparência é a mesma (o `data-disabled` não mudou). Prova:
  `tests/unit/collapsible-desativado-no-tab.test.tsx`, que reprova sem o conserto.

### Mudado

- **As provas rodam na Base UI 1.9.0**, a que os apps recebem, e o `@aurea-uds/react` passa a pedir `^1.9.0` (era
  `^1.6.0`). Conferido em 27/11/2026: a 1.9.0 (09/10/2026) é a última, sem alerta de segurança na `@base-ui/react` nem na
  `@base-ui/utils`; as notas da 1.7.0, da 1.8.0 e da 1.9.0 não declaram quebra. O que mudou na marcação das páginas,
  medido nas 699 que mudaram: os números de identificação gerados; os gatilhos de menu ganham `aria-expanded="false"`; o
  campo do `Combobox` perde o `type="text"` (é o padrão do navegador); a entrada escondida do motor troca a margem de
  -1 para 0 (continua recortada, fora da tela). Só o `Collapsible` mudava de comportamento (acima).
- **O site sai comprimido.** O `no-transform` dos cabeçalhos do site impedia a Cloudflare de comprimir (a documentação
  dela diz isso), e tudo saía cheio: medido em aureauds.dev, a folha com 1,44 MB e o script das caixas vivas com 1,86 MB.
  Os arquivos de apoio (`/assets/*`: CSS, JS, desenhos) perdem o `no-transform`; as páginas ficam com ele, porque é o que
  barra a injeção do script de estatística da Cloudflare, que só acontece em HTML. Prova: `tests/unit/site-comprimido.test.tsx`.
- **SOCK-03, o tipo de módulo declarado:** `@aurea-uds/core` e `@aurea-uds/tokens` com `"type": "module"` (o
  `aurea.tokens.native.js` já era escrito com `export`, e sem o campo o Node o lia como CommonJS); `@aurea-uds/fonts` com
  `"type": "commonjs"` (o `fonts.native.js` é escrito com `require`, que só o empacotador do aparelho lê, e fica assim para
  não quebrar quem o carrega por `require`). E o `@aurea-uds/core/js` ganha tipos (`dist/aurea.js.d.ts`), como o `./css`.

### Fica para o lote seguinte

- **O CSS compactado.** Medido com a lightningcss 1.33.0 (a última, sem alerta): a folha do core cai de 748 KB para
  418 KB (comprimida, 181 → 54 KB), mas a ferramenta não deixa a folha igual — sem navegador-alvo, ela APAGA os 6
  `-webkit-backdrop-filter` (o desfoque do topo no Safari antigo); com o Safari como alvo, ela ACRESCENTA prefixos. Nenhum
  dos dois é "compactar sem mudar nada". O próximo lote escolhe um jeito que só tira espaço e comentário, com a prova.

## [0.83.0] — 2026-11-26

✅ **Publicada em 27/11/2026, entre 08:15 e 08:16 (Brasília, medido no npm: `native` às 08:15, depois `react`,
`contracts`, `core`, `fonts`, `icons` e `tokens` às 08:16), pela publicação em etapa, da junção do pedido #171**
(`69e8c6a6`).

**Quatro lotes numa versão só** (o Victor, 26/11/2026: *"sim, junte os quatro num pedido só"*): o 108 (a marca e a pessoa no
centro da trilha da lateral com painel), o 109 (o vão das abas, a data do site e a hora que se digita), o 110 (nada some no
alto contraste do Windows) e o 111 (a `DataGrid` na TanStack Table 9 e o Shift+clique na caixinha). Cada um aprovado pelo
Victor na bancada viva.

### ⚠ Pode quebrar a compilação

- **O `@tanstack/react-table` (dependência de par opcional, só do `@aurea-uds/react/data-grid`) passa a `^9.3.1`**; com
  a 8 instalada, a grade não monta (o motor 9 não tem `useReactTable` nem `getCoreRowModel`).
- **Os tipos escritos direto contra o motor levam o conjunto de recursos da grade primeiro**: `createColumnHelper<Linha>()`
  vira `createColumnHelper<DataGridFeatures, Linha>()`, `FilterFn<Linha>` vira `FilterFn<DataGridFeatures, Linha>`, e
  `SortingFn` vira `SortFn<DataGridFeatures, Linha>`. Na coluna, `sortingFn` vira `sortFn`. Quem importa o `ColumnDef`
  da grade (`@aurea-uds/react/data-grid`) continua escrevendo `ColumnDef<Linha>`.
- **`DataGrid<T extends RowData>`**: a linha tem de ser objeto ou lista (a regra da 9); grade de texto ou número solto
  não compila mais.
- **`table.getIsSomeRowsSelected()`**, para quem o lê numa célula ou cabeçalho próprio, passa a querer dizer "pelo menos
  uma" — também com todas marcadas.

### Adicionado

- **`DataGridFeatures`** (`@aurea-uds/react/data-grid`): o conjunto de recursos do motor que a grade registra, para tipar
  colunas com o `createColumnHelper` do motor.

### Mudado

**A `DataGrid` na TanStack Table 9** — o C-14, aprovado pelo Victor em 24/11/2026 (*"Sim, antes da 1.0"*): o `ColumnDef`
do motor é fronteira pública da grade, e depois da 1.0 a troca seria quebra. A grade fica igual na tela e no
comportamento — medida na bancada viva, a de hoje ao lado da nova, nos dois temas e com a Ember: a marcação das duas é
idêntica, e continua idêntica depois de ordenar, buscar e passar de página. O Victor olhou (*"não vi diferença alguma"*) e
escolheu o Shift+clique como hoje (*"vou aceitar sua sugestão de como hoje"*, 26/11/2026).

- **A `DataGrid` roda na TanStack Table 9.3.1** (`useTable` com `tableFeatures`: filtro de coluna, busca geral, facetas,
  ordem, paginação, seleção, colunas que se escondem e que mudam de largura, e os registros `filterFns` e `sortFns`).
  Conferido no npm em 26/11/2026: a 9.3.1 é a última, e não há alerta de segurança na `react-table` nem na `table-core`.
  Os três pontos em que a 9 mudaria a grade sem ninguém pedir ficam como na 8:
  - o "selecionar todos" com todas marcadas mostra o visto, sem o tracinho (na 9, `getIsSomeRowsSelected` é verdadeiro
    também com todas; o meio-marcado da 0.64.0 agora é `algumas && !todas`);
  - sem `pageSize`, todas as linhas aparecem (a paginação fica sempre registrada, e sem `pageSize` a grade diz ao motor
    `manualPagination`; sem isso, a 9 cortaria em 10);
  - o Shift+clique na caixa de uma linha marca só aquela linha (`enableRowRangeSelection: false`; a 9 marcaria a faixa
    desde a última clicada) — a escolha do Victor, como a referência nº 1.
- **O `VisibilityState` continua publicado**, agora como apelido do `ColumnVisibilityState` da 9 (a mesma forma).

**O vão das abas e a hora que se digita** — o lote 109, dois achados do Victor no site, em 26/11/2026: a fila de abas
encostada no cartão de baixo, e o exemplo de data e hora que abria o calendário do navegador. Aprovado na bancada viva, com
a página da referência ao lado, nas 13 marcas e nos dois temas, web e nativo (*"Aprovo as quatro"*, 26/11/2026).

- **As abas ficam a 8 do painel** (`--space-2`), como nas duas referências (a da web e a do celular põem `gap-2` na raiz das
  abas). Na web, deitada: o cartão, que é o painel padrão, encostava na fila (0) e ganha o vão; o painel sem caixa
  (`panel="plain"`) passa de 12 a 8. Em pé, de 16 a 8. No nativo, o painel (cartão e sem caixa) passa de 12 a 8. Vale para
  todas as marcas, a Ember junto.
- **O campo de hora só se digita**: `Input type="time"` não mostra mais o botão do relógio do navegador (só o Chromium o
  desenhava), e nenhuma janela do navegador abre; as setas sobem e descem cada parte, como na referência. A peça de hora
  da Aurea continua para depois da 1.0 (decisão de 24/11/2026).

### Consertado — a marca e a pessoa na trilha da lateral com painel (lote 108)

Aprovado pelo Victor na bancada viva (*"Pode construir"*, 26/11/2026), nas 13 marcas e nos dois temas.

- **`Sidebar` com `panel`** (aberta presa ou `overlay`): o `Sidebar.Brand` e o `Sidebar.User` ficam no centro da trilha de
  ícones, como na lateral recolhida. Faltava ali a regra de centro que a recolhida já tinha: o logo saía 8 à direita dos
  ícones, a foto 6, e o botão de sair da pessoa caía fora da trilha. As três regras novas são cópia das da recolhida.
  Sem mudança: o painel recolhido, a recolhida sem painel, a `offcanvas`, a marca `plain` e os `layout` `"docs"` e `"app"`.
  O nativo não tem lateral.

### Consertado — nada some no alto contraste do Windows (lote 110)

Consertadas as 63 reprovações que a conferência WEB-48 (lote 104) achou com
o `forced-colors: active`. O Windows troca toda cor pelas poucas que a pessoa escolheu, e o que a peça só mostrava com
fundo ou sombra sumia. A regra, nos dois alvos: o ligado e o escolhido no DESTAQUE do sistema (`Highlight`), o que fica em
cima dele na cor sobre o destaque (`HighlightText`) — o que fazem as três bibliotecas grandes que tratam esse modo, lidas
no código publicado (as duas primeiras da fila de referências não o tratam), e a forma "B" que o Victor já tinha aprovado
para a aba e o segmento (06/11/2026). Aprovado na bancada viva, com o alto contraste simulado pelo navegador, nos dois
temas do Windows, nas 13 marcas e com a Ember: o grupo 1 (*"entendi, aprovado"*), o grupo 2 (*"vou aceitar"*), os grupos
3 a 5 pela mesma regra (*"Sim, siga a regra"*) e a bancada final (*"Pode"*). **Fora do alto contraste, nada muda**: toda
regra nova mora dentro do `@media (forced-colors: active)`.

- **A chave e o rádio** (`Switch`, `Radio`, `RadioGroup`, e a chave do `AutomationCard`), web e nativo: ligado e desligado
  ficavam iguais. O recheio ligado vai ao destaque; a bolinha da chave e o ponto do rádio, à cor do texto (desligada) e à
  cor sobre o destaque (ligada). A caixa de marcar do nativo fica como a da web: o visto na cor do texto.
- **O cartão escolhido** do `RadioGroup variant="card"`: era só o fundo e a sombra; vai inteiro ao destaque.
- **O nome do escolhido se lê.** No alto contraste o navegador põe uma placa na cor da tela atrás de todo texto; com o
  fundo no destaque, a letra ficava clara sobre a placa clara — o segmento, a aba, a etiqueta, o item da `ListBox` e os
  outros da forma "B" viravam cápsulas vazias (o "Components" do topo do site). Essas peças saem da troca do sistema
  (`forced-color-adjust: none`) com as mesmas cores do sistema, pelo nome; dentro delas, toda letra na cor sobre o
  destaque; o selo, a ficha, a foto de pessoa e a tecla voltam à troca.
- **Os sete estilos do segmento** (`selectedStyle`): só o padrão mostrava alguma coisa; os outros seis pintavam por cima da
  regra do alto contraste. Agora os sete mostram o escolhido igual, com o fio e o ponto na cor sobre o destaque.
- **A foto escolhida da `Gallery`**: ganha a moldura no destaque.
- **As barras do `KPI`**: sumiam inteiras. Ficam na cor do texto; a escolhida e a do mouse, no destaque.
- **O foco que a caixa cortava** — o `Accordion` lateral, o `CodeBlock` e a capa do `MediaEmbed`: o anel do alto contraste
  ia para fora da peça, e a caixa em volta o cortava. Vai para dentro, como o da tabela; o botão de tocar da capa vai ao
  destaque com o foco.
- **O foco na cor do escolhido** — a etiqueta escolhida do `TagGroup` e o cartão escolhido do `RadioGroup`: o anel pegava a
  cor da letra (clara) e sumia na tela clara. Na cor do texto, pelo nome.
- **A chave de tema** (`ThemeToggle`): a escolhida e o foco eram o mesmo anel, e o foco na escolhida não se via. A
  escolhida vai ao destaque, como a aba; o foco fica o anel na cor do texto.
- **O nativo no navegador** (`Checkbox`, `Radio`, `RadioGroup`, `Switch`, `Tabs`, `TagGroup`): o React Native não conhece
  as cores do sistema, então a peça leva uma marca só do navegador (`data-aurea-hc`, pelo `dataSet`, que o aparelho
  ignora) e a regra mora numa folha pequena que entra no `<head>` uma vez (`altocontraste.tsx`). No celular, nada muda.

### Consertado — o clique com Shift na caixinha, no rádio e na chave (lote 111)

Um defeito antigo, achado na bancada da `DataGrid`: segurar Shift e clicar na marca desenhada não marcava nada no
Chromium e no Firefox — o navegador só selecionava o texto. Aprovado pelo Victor na bancada viva, o de hoje ao lado do
consertado (*"Pode"*, 26/11/2026). A aparência não muda: medida pixel a pixel nos dois temas, com a Gold e com a Ember.

- **`Checkbox`, `CheckboxGroup`, `Radio`, `RadioGroup`, `Switch` e a coluna de seleção da `DataGrid` marcam com
  Shift+clique** (web, e o HTML puro com `.checkbox`, `.radio` e `.switch`). O campo de verdade, invisível, passa a cobrir
  o rótulo inteiro e recebe o clique — o mesmo jeito da chave de tema e da amostra de cor. Antes ele não recebia clique
  (`pointer-events:none`), e o clique chegava pelo `<label>`: com Shift, o Chromium e o Firefox estendem a seleção de texto
  em vez de ativar o rótulo. Medido com clique de verdade, em 12 peças: antes, 0 marcavam no Chromium e no Firefox (12 no
  WebKit); agora, 12 nos três. As referências nº 1 e nº 2 marcam com Shift.
- **Link ou botão dentro do nome** (*"I accept the terms"*) fica por cima do campo e continua sendo clicado, sem marcar a
  caixa.
- Um efeito: o texto do nome não se seleciona mais com o mouse.
- **A barra do `KPI` (`bars`) escolhe com Shift+clique no Chromium e no WebKit** — o conserto parcial (o Victor:
  *"Conserto parcial"*): a barra deixa de selecionar texto (`user-select:none`). O campo dela não pode cobrir a barra
  como o da caixinha: o número de cima se posiciona pelo gráfico inteiro, e sairia do lugar. No Firefox a barra continua
  sem marcar com Shift.
- O nativo não muda: no celular não há Shift. Rodando no navegador, a caixa do nativo marca com Shift no Chromium e não
  no Firefox (medido em 26/11/2026; o clique comum funciona) — fica anotado, sem lote.
- Quem cobra: `tests/visual/shift-na-caixinha.spec.ts` — o Shift+clique na caixinha, na cápsula, na caixa da grade, no
  rádio e na chave; a barra do `KPI` (fora do Firefox); o clique comum no desenho e no nome; o link dentro do nome; o campo que ocupa o rótulo e o anel do
  foco pelo teclado. Nos três navegadores. Provado contra o defeito: com o CSS de antes, o do Shift reprova no Chromium e
  no Firefox. E `tests/visual/parte-viva.spec.ts` passa a clicar no ponto da marca pelo mouse (o campo fica por cima dela);
  `tests/visual/aviso-de-cookies.spec.ts` também, no nome "Analytics" da chave (achado pela CI do conjunto).

### Site

- **A página Migration** ganha a seção "DataGrid on TanStack Table 9 (0.83.0)": o que o app muda, em cinco passos e numa
  tabela de nomes da 8 e da 9.
- **O site deixa de abrir o calendário do navegador** (lote 109): a data do exemplo "Date and time" do `Input`, do padrão do
  período (agora "Date range in one field", um `DatePicker range`) e do padrão da data única do `Calendar` (agora "One date
  in a field") é o `DatePicker`. Os textos que mandavam preferir o calendário do navegador mudam, e o padrão do `Calendar`
  deixa de dizer que a Aurea não tem `DatePicker` (ela tem desde a 0.32.0). A ficha do `Input` (a prop `type`) diz o mesmo.

### Fora dos pacotes

- **A conferência WEB-48 mede o foco do campo invisível pelo rótulo inteiro**: o foco do `RadioGroup` em cartão aparecia,
  e a foto pegava só o texto ao lado do campo (medido na foto grande).
- **A montagem do site apaga o `.md` de uma página que não existe mais** (lote 109): ela apagava só o `.html`, e sobravam o
  texto dos dois padrões renomeados e o de uma página da 0.52.1 que nunca existiu.
- O `pnpm-lock.yaml` troca a 8.21.3 pela 9.3.1 (e entram a `@tanstack/react-store` e a `@tanstack/store`, de que a 9
  depende); na mesma instalação, o pnpm juntou o `@babel/*` 7.29.8 nas versões 7.29.13 e 7.29.11, que já estavam no
  arquivo.

### Quem cobra

- `tests/visual/marca-na-trilha.spec.ts` (lote 108) — o logo, a foto, o sair e a ação da marca no centro da trilha, na
  lateral com painel aberta e `overlay`. Provado contra o defeito: com o CSS de antes, reprova.
- `tests/unit/lote-109-abas-data-hora.test.tsx` — as regras do vão na web, o vão do painel no nativo, nenhum exemplo do site
  com `type="date"`, nenhum texto mandando preferir o do navegador, nenhum `.md` órfão e a regra do relógio. Provado contra o
  defeito: com o código de antes, 8 dos 9 primeiros reprovam.
- `tests/visual/abas-vao.spec.ts` — o vão MEDIDO nas páginas do site (o cartão e o sem caixa, em pé, o celular), no claro
  com a Gold e no escuro com a Ember; e a imagem do campo de hora igual à do mesmo campo com o relógio escondido à força.
  Provado contra o defeito: com o site de antes, as sete reprovam (0, 12, 16, 12 e o relógio desenhado).
- `tests/unit/lote-i-web.test.tsx` e `tests/unit/native-c9-painel.test.tsx` guardavam o 12; passam a cobrar o 8.
- `tests/visual/cores-forcadas-e-movimento.spec.ts` — a lista de reprovações conhecidas caiu de 63 para 7, e a das que
  apareciam às vezes ficou vazia. A varredura reprova a reprovação nova e a conhecida que deixou de reprovar; com o CSS e
  o nativo de antes, as 56 voltam como reprovação nova.
- `tests/unit/datagrid-tanstack9.test.tsx` — 9 testes: o "selecionar todos" sem o tracinho com todas marcadas (pelo
  clique e pelo estado de fora), todas as linhas sem `pageSize`, o corte com `pageSize`, a ordem de número, a busca, o
  filtro de texto da coluna, o Shift+clique e o `VisibilityState`. Provados contra o defeito em 26/11/2026, desfazendo
  uma linha por vez: sem o `&&!getIsAllRowsSelected()` reprovam os dois do tracinho; sem o `manualPagination` das linhas
  sem página, o das linhas; sem o registro `filterFns`, o do filtro da coluna; com a faixa ligada, o do Shift. (A ordem e
  a busca passaram sem os registros: na 9 elas acham a função sozinhas; os dois testes ficam como guarda.)
- Os testes da `DataGrid` que já existiam passam sem mudança (`components`, `composition`, `consumidores-lote1`,
  `lote3`, `saude-rodadas`, `seguranca-tabelas-e-cor`, `setas-rtl`, `tabela-mnt38-s10`, `meio-marcado`, `lote-q-dados`,
  `lote-102`, `sem-linha`).

### Ainda não consertado

- **O foco de três peças do nativo no navegador** — o `DatePicker`, o `OTPField` e o `Screen` (as 7 que ficam na lista):
  não aparece nem fora do alto contraste. Consertar muda o modo normal; vai ao Victor com imagem, num lote à parte.

## [0.82.0] — 2026-11-26

✅ **Publicada em 26/11/2026, entre 18:15 e 18:16 (Brasília, medido no npm: `native` às 18:15, depois `react`,
`contracts`, `core`, `fonts`, `icons` e `tokens` às 18:16), pela publicação em etapa — o `release.yml` mandou os sete para a área
de espera do npm e o Victor os aprovou em npmjs.com, com o segundo fator —, da junção do pedido #170** (`189bc36a`).

**O lote 106: cinco decisões das bancadas de 24/11/2026, construídas** — cada uma decidida pelo Victor na bancada viva, com
a conta das referências, e o lote aprovado na bancada com o código de antes ao lado do novo (*"Aprovo os cinco"*,
26/11/2026), na Gold e na Ember.

### Mudado

- **O canto contínuo na web** (o HER-01 na web, *"Entra mesmo assim"*, 24/11/2026). Onde o navegador desenha o
  `corner-shape` (o Chromium), o cartão, a janela, a folha de baixo, o menu e toda peça de canto arredondado ganham o canto
  do iPhone — o que o nativo tem desde a `0.20.0`. A forma é a "do tamanho do iPhone", escolhida na bancada: a curva
  `superellipse(1.65)` com o raio 1,5 × o token (o cartão vai de 22 a 33), que passa nos mesmos pontos do canto contínuo
  do iPhone de raio 22. Com o mesmo raio, o canto contínuo parecia menor. **A cápsula e o círculo ficam redondos**
  (`corner-shape: round`): com o canto contínuo a cápsula fica quadrada nas pontas, e no iPhone ela é redonda. Onde o
  navegador não desenha (hoje, o Firefox e o Safari), nada muda. É feito na montagem (`scripts/canto-continuo.mjs`): cada
  regra de canto do `aurea.css` ganha, logo depois dela, a cópia dentro de `@supports (corner-shape: superellipse(2))`. Os
  tokens não mudam — o CSS do app que usa `--radius-card` nas próprias caixas fica como está.
- **`AppShell`: o botão de recolher fica na barra de cima, antes da marca** (a troca da
  [ADR-0056](decisions/0056-a-lateral-recolhe-pelo-botao-na-juncao.md), *"Na barra de cima"* — 7 de 8 referências o põem
  ali, nenhuma na junção). Com `sidebarCollapsible`, a bolinha de seta da junção da lateral com o conteúdo sai; no lugar
  dela, o `Sidebar.Toggle` (o desenho de lateral, sem fundo) que o `layout="sidebar"` já usava. Abaixo de 1024 ele some, e
  quem abre a gaveta é o botão da gaveta. Saem do `aurea.css` as classes `.sidebar-toggle-slot` e `.sidebar-toggle`.
- **`AppShell`: sem itens, sem lateral** (o SYL-01, *"Sem itens, sem lateral"* — 0 de 8 referências desenham lateral
  vazia). Sem `navItems` (ou com a lista vazia), sem `navigation` e sem `sidebarFooter`, o shell não desenha a lateral, nem
  o botão da gaveta nem o de recolher, e o conteúdo ocupa a largura (`.app-shell-no-sidebar`). No `layout="sidebar"` a
  lateral leva a marca, e continua.
- **`CodeBlock`: o nome do comando no bash em destaque** (o item 98, *"Em destaque"* — 3 de 4 referências destacam). O
  `highlightCode` dá à primeira palavra de cada comando do bash (no começo da linha e depois de `|`, `&&`, `||`, `;`, `&` e
  `(`) a classe `tok-function`: o negrito na cor do texto. Não é comando: a atribuição antes dele (`FOO=1 node`), o `$` do
  prompt e a linha que continua a de cima.

### Documentado

- **`KPI`: a moeda que não se separa do número** (*"A ficha ensina o espaço"* — 0 de 4 referências impedem a quebra). O
  `KPI` não muda; a ficha do `value` e um exemplo novo do site ensinam o espaço que não quebra (U+00A0) entre a moeda e o
  número, e que o `Intl.NumberFormat` com `style: "currency"` já o põe.

### Quem cobra

- `tests/unit/canto-continuo.test.tsx` (a transformação e a folha publicada) e `tests/visual/canto-continuo.spec.ts` (no
  navegador: o cartão com a curva e 33, a cápsula redonda com 999). A folha de antes reprova os dois.
- `tests/unit/appshell-an01.test.tsx` (o botão na barra, antes da marca; o SYL-01) e `tests/visual/appshell-an01.spec.ts`
  (o lugar do botão nas três variantes, rolada e da direita para a esquerda). O código de antes reprova.
- `tests/unit/codigo-com-cores.test.tsx` (o comando do bash). O código de antes reprova.
- O `validate.py` (check 6) refaz a folha montada chamando o mesmo `canto-continuo.mjs`.

## [0.81.1] — 2026-11-25

✅ **Publicada em 25/11/2026, entre 19:21 e 19:22 (Brasília, medido no npm: `native`, `react`, `contracts`, `icons` e
`tokens` às 19:21, depois `core` e `fonts` às 19:22), pela publicação em etapa — o `release.yml` mandou os sete para a área
de espera do npm e o Victor os aprovou em npmjs.com, com o segundo fator —, da junção do pedido #164** (`ffc55433`).

**As promessas públicas dizem a verdade** — o UDS-A1, as contradições que o relatório "a Aurea como UDS completo" achou
entre o que a Aurea promete em público e o que ela prova (decidido pelo Victor em 24/11/2026, *"Sim, os 5"*; o texto
aprovado em 25/11/2026, *"Pode, como recomendado"*). Nenhuma peça, valor de token ou estilo muda.

### Mudado

- **O contrato publicado (`@aurea-uds/contracts`) em inglês**: `"language": "en"` (era `pt-BR`) e as 27 frases que
  estavam em português (as regras duras, as de mídia, as de distribuição e de ícone) — tudo que é público é em inglês
  (07/11/2026). O sentido das regras não muda.
- **A promessa de acessibilidade diz o que se mede**: a meta continua a WCAG 2.2 AA (o UDS-A3); a regra que a chamava de
  trava de versão passa a dizer que hoje a varredura automática confere as regras da 2.0 e da 2.1 (A e AA), que conferir
  as da 2.2 vem antes da 1.0, e onde estão as lacunas declaradas. Dois campos novos em
  `universalCapabilities.accessibility`: `measuredToday` e `knownGaps`.
- **O degradê é permitido também no arquivo de tokens**: o princípio `no-gradients` sai de `$extensions.ui.aurea.principles`
  (o ADR-0091 o revogou em 05/11/2026, e ele tinha ficado lá).
- **As descrições dos sete pacotes em inglês** (o texto da página de cada um no npm).

### Fora dos pacotes

- **O site**: o Roadmap com o que é verdade hoje — as 13 marcas em "já pronto", o degradê fora da lista do que não se faz,
  e a lista "antes da 1.0" com o que o `STATUS-1.0.md` diz que falta, sem data; o Roadmap, a Introduction e a Versioning
  levam à página de versões em inglês, e não ao histórico em português do GitHub.
- **O `AGENTS.md` da raiz em inglês**, com duas portas: quem usa a Aurea vai às regras públicas do site; quem trabalha na
  Aurea, ao `CLAUDE.md` e ao `docs/BUILDING.md`.
- **A página AGENTS.md do site vigiava o arquivo errado** (o `AGENTS.md` da raiz); ela descreve o `aurea-agents.md`, que
  sai da skill, e passa a vigiar o `skills/aurea-uds/SKILL.md`.
- **O `CLAUDE.md` deixa de dizer que a CI roda tudo**: ela roda 6 dos 104 arquivos de teste do navegador.

### Quem cobra

- `tests/unit/lote-103.test.tsx` — o `no-gradients` fora; o contrato e as descrições sem português; a meta 2.2 AA com o
  que se mede hoje, lido da própria varredura (quando ela passar a rodar as regras da 2.2, o teste cobra que o contrato
  diga); a vigia da página AGENTS.md lida da montagem; o `AGENTS.md` da raiz; o Roadmap e os links do histórico. Com os
  arquivos da 0.81.0, os 10 reprovam.

## [0.81.0] — 2026-11-24

✅ **Publicada em 24/11/2026, entre 21:57 e 21:58 (Brasília, medido no npm: `native`, `react` e `contracts` às 21:57,
depois `core`, `fonts`, `icons` e `tokens` às 21:58), pela publicação em etapa — o `release.yml` mandou os sete para a área
de espera do npm e o Victor os aprovou em npmjs.com, com o segundo fator —, da junção do pedido #162** (`fd61f606`).

**O formulário, o interruptor, o nome em inglês, a rodinha com menos movimento e as ferramentas da CI** — o que o Victor
decidiu em 24/11/2026 (o bloco de sim ou não e a separação dos defeitos) e aprovou antes do pedido (*"Pode seguir"*). Só a
rodinha muda na tela, e só para quem pediu menos movimento ao sistema.

### Adicionado

- **`onCheckedChange` no `Switch`, na web e no nativo** (DOC-11, *"Sim, os dois jeitos"*): avisa o app com verdadeiro ou
  falso — o nome do item de marcar do menu, nos dois alvos. Na web o `onChange` de sempre continua recebendo o evento do
  campo; com os dois, os dois rodam, o `onCheckedChange` primeiro. No nativo o `onChange` continua recebendo o valor.
- **`name`, `required` e `defaultValue` no `Combobox` e no `MultiCombobox` da web** (um defeito da separação de 24/11):
  num `<form>` comum o que a pessoa escolheu não ia junto. Com `name`, o motor cria o campo escondido com o `value` da
  opção (um por opção no `MultiCombobox`); `required` não deixa enviar vazio e o campo diz "obrigatório" ao leitor de tela;
  `defaultValue` começa com a opção escolhida. O `required` do `Field` passa a chegar ao `Combobox` (o `Field` já mandava; a
  peça jogava fora). No nativo não há formulário.
- **`useResponsiveValue`**, o nome em inglês do resolvedor do `Responsive<T>`, como os outros hooks públicos (*"Sim, com o
  antigo"*). O `useValorResponsivo` continua, como apelido do mesmo hook (a ficha dele vira "Deprecated", como a do
  `Topbar`); a página Migration o lista entre os nomes antigos que ficam.
- **O robô de atualização, só para as Actions da CI** (`.github/dependabot.yml`, *"Atualizar e ligar o robô"*): uma vez
  por semana, num pedido só, e só com versão publicada há 7 dias ou mais. Os pacotes ficam de fora — o Dependabot não lê o
  `pnpm-lock.yaml` de dois documentos do pnpm 12 —, e para eles vale a auditoria da CI.

### Mudado

- **Com menos movimento, a rodinha e o círculo sem fim giram devagar, em vez de parar** (um defeito da separação de 24/11;
  a regra de movimento do projeto: os laços continuam). O `Spinner` (web e nativo) a 2,1 s a volta (era 0,7 s) e o
  `ProgressCircle` sem `value` a 3 s (era 1 s) — a regra global de `prefers-reduced-motion` dava uma volta de 0,01 ms e
  parava, e a do círculo (3 s) nunca valia. O resto continua parado: a barra sem fim vira a trilha inteira apagada e o
  esqueleto não pulsa.
- **As Actions da CI nas versões novas**, presas por SHA com a versão no comentário: `actions/checkout` 7.0.1,
  `actions/setup-node` 7.1.0, `actions/setup-python` 7.1.0 e `actions/upload-artifact` 7.0.2 — o `setup-python` 5 e o
  `upload-artifact` 4 rodavam no Node 20, que o GitHub desligou em 23/09/2026. Lidas as notas de cada versão principal: o
  `checkout` 7 recusa a cópia de um fork em `pull_request_target`/`workflow_run` (o `site.yml` só roda no `push` do
  `main`), o `setup-python` 7 tira o `pip-install` (não usado). O `download-artifact` não é usado em nenhum fluxo.

### Quem cobra

- `tests/unit/lote-102.test.tsx` — as Actions presas e nas versões novas e o robô só para elas; o nome novo e o apelido;
  o `Switch` nos dois alvos (o valor, o evento que continua, o controlado sem aviso do React); o formulário do `Combobox` e
  do `MultiCombobox` (o valor enviado, o obrigatório, o `required` do `Field`); a regra da rodinha e do círculo; a volta
  do `Spinner` do nativo. Com o código da 0.80.0, 15 de 18 reprovam; os 3 que passam dizem o que não muda.
- `tests/visual/giro-com-menos-movimento.spec.ts` — no navegador, com "menos movimento" emulado: a rodinha e o círculo
  girando (2,1 s e 3 s, sem fim), o tempo de sempre sem a preferência e a barra sem fim parada.

## [0.80.0] — 2026-11-24

✅ **Publicada em 24/11/2026, entre 18:02 e 18:03 (Brasília, medido no npm: `native` às 18:02, depois `react`,
`contracts`, `core`, `fonts`, `icons` e `tokens` às 18:03), pela publicação em etapa — o `release.yml` mandou os sete para
a área de espera do npm e o Victor os aprovou em npmjs.com, com o segundo fator —, da junção do pedido #161** (`5bbb3eb2`).

**Os detalhes do menu, o botão ocupado do nativo e a área de arquivo desativada** — o Victor decidiu olhando as bancadas
vivas de 24/11/2026, cada ponto com a conta das referências: os detalhes do menu (*"Ganha o vermelho"*, *"Se apaga
rápido"*, *"Fecha, nos dois"*, *"Ponta fina"*), o `Button` do nativo com `loading` (*"Igual à web"*) e o `FileInput` da
web com `disabled` (*"Ganha o desativado"*). Ficam como estão: o menu do nativo vira de lado quando não cabe e o submenu
do nativo abre no lugar.

### Adicionado

- **O item de perigo no menu da web** — `destructive` no item de ação do `DropdownMenu`, do `ContextMenu` e do `Menubar`
  (o mesmo renderizador), com o nome e o desenho do nativo: o texto e os ícones no vermelho da frase de erro
  (`--danger-400`) e, em destaque, o fundo suave do perigo (`--danger-bg`), o mesmo do toque no nativo. A classe
  `menu-item-destructive`. 7 de 15 referências da web têm o item; no celular, 5 de 8.
- **`loading` no `Button` do nativo**, como o da web: a rodinha do `Spinner` toma o lugar do ícone da frente, na cor do
  texto e no tamanho do ícone do botão; o texto fica; o toque trava (`disabled`) e o leitor de tela ouve "ocupado"
  (`busy`). Não entra no `IconButton` nem no `LinkButton` do nativo. O desenho do anel saiu do `Spinner` para um arquivo
  só dele (`giro.tsx`), usado pelos dois — o `Spinner` não muda.
- **`disabled` no `FileInput` da web** (o DS-370; o nativo já tinha, e a ficha já prometia): a área de soltar fica meio
  apagada (`--opacity-disabled`) com o cursor de proibido, não abre a janela de escolher e recusa o arquivo solto nela; o
  campo de arquivo leva o `disabled` do HTML.

### Mudado

- **Escolher uma opção de "uma só" fecha o menu na web** (o `radiogroup` do `DropdownMenu`, do `ContextMenu` e do
  `Menubar`): a escolha está feita, como em 10 de 13 referências da web e no nativo, que já fechava. O motor deixava aberto.
  A caixa de marcar continua deixando aberto.
- **O menu e o `Popover` do nativo se apagam ao fechar**, como na web: o painel volta a 0 de opacidade no `durationFast`, e
  só então a janela some — antes, sumia na hora. Durante a saída nada nela recebe toque; a janela sai no fim da animação ou
  no relógio de garantia (`durationBase`), o que vier primeiro; com "reduzir movimento", some na hora, como antes; reabrir
  no meio da saída cancela a saída.
- **A seta do `Popover` e da `Tooltip` tem a ponta fina**, na web e no nativo: dois lados retos que se encontram num bico
  (12 × 6 na web, 20 × 12 no nativo, as mesmas medidas) — era uma curva de ponta redonda. Na web, 8 de 14 referências com
  seta têm a ponta fina e 3 quase fina; no celular, 2 de 3.

### Quem cobra

- `tests/unit/lote-101.test.tsx` — o item de perigo, o rádio que fecha e a caixa que não fecha, a seta nos dois alvos, a
  área de arquivo desativada, a saída do menu do nativo (o relógio de garantia, o fim da animação, o "reduzir movimento" e
  o reabrir no meio, e a janela que não pisca entre o fechar e o apagar) e o botão ocupado. Com o código da 0.79.0, 10 de 15
  reprovam; os 5 que passam são os que dizem "o que não muda" (a caixa de marcar, o soltar sem `disabled`, o botão sem
  `loading`, o "reduzir movimento" e o reabrir).
- `tests/unit/native-lote-q-9b-menu.test.tsx` — os testes de fechar esperam a saída terminar.
- `tests/unit/native-canto-continuo.test.tsx` — o único canto `circular` continua sendo o anel, agora no `giro.tsx`.

---

## [0.79.0] — 2026-11-23

✅ **Publicada em 24/11/2026, entre 10:12 e 10:13 (Brasília, medido no npm: `native` às 10:12, depois `react`,
`contracts`, `core` e `fonts`, e `icons` e `tokens` às 10:13), pela publicação em etapa — o `release.yml` mandou os sete
para a área de espera do npm e o Victor os aprovou em npmjs.com, com o segundo fator —, da junção do pedido #160**
(`2201ef9a`).

**A Rodada 1 das decisões em bloco** — para acelerar o caminho até a 1.0, as 50 perguntas que esperavam o Victor foram
separadas em rodadas. Na primeira, ele viu na bancada viva, ao lado da referência nº 1, em Gold e Ember, claro e escuro,
dez itens de uma vez e decidiu os dez (23/11/2026): seis mudam aqui; três fecharam sem mudança (o `Select` e o `Combobox`
vazios já eram iguais, medido; o `Combobox` continua sem largura mínima, como 9 de 10 referências; o vão do `Button`
fica 6 · 8 · 8 · 8 · 10 — a anotação antiga dizia "fixo em 8", e não era).

### Adicionado

- **`--tooltip-radius`** (12): o canto da dica, um token só dela (o Victor: *"Um token só da dica"*). Não é degrau da
  escala `--radius-*`, que continua 6 · 8 · 10 · 16 · 22 · 32.

### Mudado

- **O canto da dica (`Tooltip`) é 12** (era 10, o `--radius-md`) — o 12 da referência nº 2, escolhido olhando a bancada; as referências não têm
  maioria (8 em 4 de 11, 4 em outras 4; a nº 1, 8). O balão do gráfico (`.chart-tooltip`) continua com o canto de antes,
  como continua com a cor.
- **O dígito do `OTPField` da web usa a letra do texto** (`--font-ui`; era a de código, `--font-code`) — *"A letra do
  texto"*: 8 de 8 referências usam a letra do texto, e o nativo já usava. O tamanho (18) e o peso continuam.
- **A capa em pé do `MediaEmbed` aparece inteira**, com uma cópia dela desfocada preenchendo a caixa por trás — *"Inteira,
  capa desfocada atrás"*. Vale para a capa mais alta que larga (um vídeo gravado em pé); a capa deitada continua
  preenchendo a caixa. O desfoque é o do topo desfocado (`--space-4`).
- **No alto contraste, o contorno dos campos da Ember é o laranja dela** (`--primary`; era o cinza do `--input-strong`) —
  *"No laranja da Ember"*, na web (`data-contrast="high"`) e no nativo (`highContrast`). Só os campos: o cartão e o botão
  continuam no cinza. No escuro, o laranja mede 5,0:1 sobre o fundo do campo (o cinza media 2,3); no claro, 3,08:1 sobre o
  campo e 2,94:1 sobre a página da Ember.
- **A descrição do `Toast` do nativo é 14** (era 16) — *"Igual à web (14)"*: 2 de 3 referências do celular, e a web já
  era 14. O título continua 16.

### Removido

- **As cores velhas do painel de saúde** (`.health-cell.warn`, `.bad` e `.off`) — *"Apagar as cores velhas"*. O
  `HealthMatrix` nunca produziu essas classes (ele desenha o cartão neutro com o `Status`); a regra só servia a quem as
  escrevia à mão, e a letra sobre o amarelo media 2,41:1 no escuro. A peça não muda.

### Quem cobra

- `tests/unit/rodada1-decisoes.test.tsx` — os seis, cada um reprovando com o código da 0.78.0 (medido: 9 de 10 reprovam;
  o que passa é "a capa deitada não muda", que tem de passar nos dois).
- `tests/visual/paleta-passo-a.spec.ts` — a célula escrita com a classe velha é o cartão de sempre, nos dois temas.
- `tests/visual/ember-congelada.spec.ts` — a quarta mudança permitida da Ember: só a célula velha do painel, só no fundo.

---

## [0.78.0] — 2026-11-23

✅ **Publicada em 23/11/2026, entre 16:37 e 16:38 (Brasília, medido no npm: `native` às 16:37, depois `react`, `core`,
`contracts`, `tokens` e `fonts`, e `icons` às 16:38), pela publicação em etapa — o `release.yml` mandou os sete para a
área de espera do npm e o Victor os aprovou em npmjs.com, com o segundo fator —, da junção do pedido #158**
(`5ef4702c`).

**O AUD-1, parte 5: a dica como a maioria das referências** — a auditoria peça a peça comparou a janela, o popover e a
dica com 11 referências. O popover batia em tudo; na janela e na dica, a Aurea ficava com a minoria em três pontos. O
Victor viu a bancada viva, em Gold e Ember, claro e escuro, e decidiu: *"1 invertida, 2 a da maioria, 3 como é hoje, 4
com X"* (23/11/2026) — a dica muda; a janela fica como está (o fundo que escurece e embaça, e o X). Junto, o empate que a
parte 4 deixou (apertar o item da lateral), decidido no mesmo dia: *"Escurece ao apertar"*, e *"Sim, junto"*.

### Mudado

- **A dica (`Tooltip`) é invertida**: a cor do texto vira o fundo (`--foreground`) e a cor da página vira a letra
  (`--background`) — no claro, o balão escuro; no escuro, o claro. A seta vai inteira na cor do balão. Vale também para a
  dica da lateral recolhida. 9 de 11 referências invertem, a nº 1 inclusive. Na Ember também. O balão do gráfico
  (`Chart`, a classe `.chart-tooltip`) NÃO muda: é um cartão de dados, e a nº 1 também não o inverte.
- **A dica espera 0,1 s para abrir e 0,1 s para fechar** (os padrões de `delay` e `closeDelay`; eram 1,5 s e 0,5 s, o da
  referência nº 2). 9 de 11 abrem em 0,3 s ou menos; a mediana é 0,1 s nas duas pontas. Pelo teclado continua abrindo na
  hora. Quem passa `delay` ou `closeDelay` não muda nada.
- **O item da `Sidebar` escurece ao apertar** — o empate da parte 4 (4 referências mudam o item apertado, 4 não),
  decidido pelo Victor na bancada viva: *"Escurece ao apertar"* (23/11/2026). Ao apertar (mouse, toque ou caneta), o fundo
  é o da lateral misturado com 10% do texto dela, um pouco mais escuro que o do passar o mouse; no toque, onde não há
  "passar o mouse", é o que mostra o item respondendo. O item atual e o indisponível não mudam. Na Ember também.

### Quem cobra

- `tests/unit/lote-q-janelas.test.tsx` — a espera de 0,1 s nas duas pontas; reprova com 1,5 s e 0,5 s, e também só com o
  0,5 s de fechar (medido).
- `tests/visual/aud1-dica-invertida.spec.ts` — no navegador, nos dois temas e na Ember: o fundo, a letra e a seta da
  dica invertidos, e o balão do gráfico na cor da superfície; reprova no CSS da 0.77.0 (medido).
- `tests/visual/aud1-lateral-apertar.spec.ts` — no navegador, apertando o botão do mouse, nos dois temas e na Ember: o
  item escurece; o atual e o indisponível não mudam; reprova no CSS da 0.77.0 (medido).

---

## [0.77.0] — 2026-11-22

✅ **Publicada em 23/11/2026, entre 05:30 e 05:31 (Brasília, medido no npm: `native` às 05:30, depois `react`,
`contracts`, `core`, `fonts`, `icons` e `tokens` até as 05:31), pela publicação em etapa — o `release.yml` mandou os sete
para a área de espera do npm e o Victor os aprovou em npmjs.com, com o segundo fator —, da junção do pedido #155**
(`c1fc389b`).

**O AUD-1, parte 4: a navegação como a maioria das referências** — a auditoria peça a peça (aprovada em 08–09/10/2026)
comparou as abas, o segmento e a lateral com 11 referências, e a Aurea ficava com a minoria em dois pontos. O Victor viu
as duas propostas na bancada viva, em Gold e Ember, claro e escuro: *"Aprovo as duas"*; e o nativo junto: *"Pode, com o
nativo"* (22/11/2026).

### Adicionado

- **`disabled` no item do `Tabs`** (web): a aba indisponível fica apagada (`--opacity-disabled`, o cursor de proibido) e
  não escolhe; as setas continuam chegando nela (o motor a mantém focável). O mesmo nome do `AureaTabItem` do nativo,
  que já tinha.
- **`disabled` no item do `SegmentedControl`** (web e nativo): só aquele segmento fica indisponível. Na web as setas o
  pulam, como em todo grupo de rádio; com `href`, ele vira `<button aria-disabled>`, como a linha indisponível do
  `NavList`. No nativo, o leitor de tela o ouve indisponível; o `disabled` do controle continua apagando todos.
- **`disabled` no item da `Sidebar`** (web): vira `<button aria-disabled>` — não navega nem chama o toque, e continua no
  Tab, para quem usa teclado saber que ele existe (a regra do `NavList`, medida em 13/08/2026).

### Mudado

- **Com o mouse em cima, a letra da aba e do segmento que não estão escolhidos vai à cor do texto** (`--foreground`) —
  o jeito da referência nº 1, e o mesmo que a lateral da Aurea já fazia. Só com mouse (`hover:hover` e `pointer:fine`),
  como a lateral. Na Ember também. 9 de 11 referências mudam a aba com o mouse em cima, e 8 de 10 o segmento.

### Quem cobra

- `tests/unit/aud1-navegacao.test.tsx` — a aba, o segmento (com e sem `href`) e o item da lateral indisponíveis; reprova
  os quatro no código da 0.76.0 (medido).
- `tests/unit/native-aud1-segmento.test.tsx` — o segmento do nativo indisponível; reprova no código da 0.76.0 (medido).
- `tests/visual/aud1-navegacao.spec.ts` — no navegador, nos dois temas e na Ember: a letra com o mouse em cima e o
  apagado do indisponível, que não muda com o mouse; reprova com o `aurea.css` da 0.76.0 (medido).

### Site

- Um exemplo novo em cada peça: a aba, o segmento (web e nativo) e o item da lateral indisponíveis.

## [0.76.0] — 2026-11-20

✅ **Publicada em 22/11/2026, entre 09:00 e 09:37 (Brasília, medido no npm: `tokens`, `core`, `fonts` e `icons` às 09:00,
depois `native` às 09:31 e `react` e `contracts` às 09:36 e 09:37), pela publicação em etapa — o `release.yml` mandou os
sete para a área de espera do npm e o Victor os aprovou em npmjs.com, com o segundo fator —, da junção do pedido #153**
(`fde7ec37`, que leva a #152).

**O 1.0-A: os nomes marcados para sair saem** — o *"pode, faça o 1.0-A"* do Victor (20/11/2026), com a lista do
levantamento de 19/11/2026 e o `pressed` decidido: *"Sai na 1.0, usar o Toggle"*. Saem na 0.76.0, antes da 1.0, como o
plano manda (Fase 3). A página Migration diz o que fica no lugar de cada um.

### ⚠ Pode quebrar a compilação

- **`pressed` sai do `Button` e do `IconButton` (web)** — e, com eles, do `ThemeToggle`, que o herdava. O botão que fica
  ligado é o `Toggle`. O `ToolbarButton` continua com o `pressed` dele, igual (agora é dele, e não do `Button`).
- **`--text-md`** (CSS) e **`textMd`** (nativo) saem; o `--text-sm` e o `textSm` são os mesmos 14.
- **`--font-editorial`** (CSS) e o papel **`editorial`** do nativo saem: `font.editorial` nos tokens, `font="editorial"` no
  `Text` (o `AureaTextFont`) e `fontFamilies.editorial` no `AureaProvider` (o `AureaFontFamilies`). O `ui` é a mesma Inter.
- **`FONT_FAMILIES.editorial`** sai do `@aurea-uds/fonts/native` (e o `"editorial"` do `AureaFontRole`).
- **`--brand-yellow-foreground`** e **`--brand-yellow-text`** saem. No lugar: `--brand-yellow-ink` e `--foreground`.

### Site

- **Os cinco exemplos que usavam o `pressed`** (o filtro do `Button`, os filtros do `ButtonGroup`, a estrela do
  `IconButton` nas Patterns e o "Toggle" da página do `IconButton`) passam ao `Toggle` e ao `ToggleGroup`. Medidos
  antes e depois, pixel a pixel, no escuro e no claro: iguais (os só de ícone com `variant="ghost"`, o fundo de antes).
- **A página Migration** fala da 0.76.0 (*"saem na 1.0"* e *"ainda funcionam na 0.x"* eram do lote 091, de antes do
  1.0-A), e a tabela ganha o `Text`, o `fontFamilies` e o `FONT_FAMILIES` do nativo.
- **A página de cores** e a de tokens deixam de listar o que saiu; a do `Text` do nativo também.

### Quem cobra

- `tests/unit/lote-092-nomes-que-saem.test.tsx` — reprova 8 de 9 no código da 0.75.0 (medido); o nono prova que o
  `ToolbarButton` continua ligando.

## [0.75.0] — 2026-11-19

✅ **Publicada em 20/11/2026, entre 06:40 e 07:01 (Brasília, medido no npm: seis pacotes entre 06:40 e 06:53 e o `native`
às 07:01), pelo terminal do Victor, da junção do pedido #149** (`7a311b09`).

**O traço do escolhido e as divisões de dentro** — o achado 2 do 2-D e o resto da ADR-0072, aprovados na bancada
(*"Aprovo as três"*, 19/11/2026), decididos pela maioria das referências lidas no código publicado.

### Mudou

- **O traço de baixo do escolhido começa a 16 (`--space-4`), junto com o texto** — era um 15 escrito à mão. Vale no
  `SegmentedControl`, nas abas do `CodeBlock`, no ladrilho da `Gallery`, no botão ligado da Ember e na lateral do site.
  Nenhuma das 12 referências desenha o traço dentro de uma cápsula; dentro da cápsula da Aurea, ele começa no fim da
  curva, que coincide com o texto.
- **Nas `Tabs` `secondary` deitadas, o traço vai de ponta a ponta da aba**, como em 9 de 12 referências — a aba é
  quadrada. Também no nativo.
- **As seis divisões de dentro que faltavam ganham a linha clara** (o texto a 10%, a mesma das abas e dos grupos da
  0.70.0): a linha do `hr`, as fileiras da tabela e a barra da citação do `Prose`; embaixo do cabeçalho da
  `NotificationCenter`; acima da parte legal do rodapé (`Section variant="footer"`); e acima das ações do menu do
  celular do `Header`. É a ordem de 05/11/2026: o "sem linha" tira a borda em volta, e as divisões de dentro ficam.
- Vale também para a Ember.

### O site

- **Na lateral, o texto do item atual fica alinhado com os vizinhos** (o achado 3 do 2-D, *"Fundo cresce p/
  esquerda"*): o fundo do item atual começa 14 antes, e o ponto amarelo cabe dentro dele. Antes, o ponto empurrava o
  texto 14 para a direita. O item atual sem ponto (o mês, em Releases) volta ao recuo dos outros.
- **Na página de tokens, numa tela estreita, o seletor de densidade vira um `Select`** (*"Vira um Select"*): os três
  botões pediam 308 e, em 320, o "Spacious" saía cortado. A troca mede a seção (`@container`, em `em`).

### Quem cobra

- `tests/visual/lote-089.spec.ts` — onde começa o traço (na cápsula, com o texto; na aba quadrada, de ponta a ponta) e
  as seis linhas claras, no Gold e na Ember; e as duas do site (o texto do atual alinhado; o `Select` em 320); reprova
  com o CSS e o site da 0.74.0.
- `tests/unit/native-lote-089.test.tsx` — o fio da aba `secondary` do nativo vai de ponta a ponta; reprova com o
  `estilos.ts` da 0.74.0.
- As duas travas do "sem linha" (`tests/unit/sem-linha.test.tsx` e a varredura do catálogo) conhecem as seis linhas,
  cada uma só no seletor e no lado dela.

---

## [0.74.0] — 2026-11-19

✅ **Publicada em 19/11/2026, entre 21:29 e 21:39 (Brasília, medido no npm: seis pacotes entre 21:29 e 21:30 e o `native`
às 21:39), pelo terminal do Victor, da junção do pedido #148** (`bc24240c`).

**Onde os itens de lista começam** — o achado 1 do 2-D, a varredura de alinhamento de 19/11/2026: os itens de lista
começavam em quatro lugares (ListBox 8, menu 10 escrito à mão, NavList 12, Sidebar 16), todos com o canto de 18, e só a
Sidebar começava no fim da curva. Aprovado na bancada (*"Pode, proposta A"*, 19/11/2026), decidido pela maioria das
referências lidas no código publicado (8 de 12 começam o conteúdo no fim da curva ou depois).

### Mudou

- **`ListBox`, o menu e a `NavList` começam a 16 da borda, como a `Sidebar`**, nos dois lados (`--space-4`). O menu vale
  para `DropdownMenu`, `ContextMenu`, `Menubar`, `Select`, `Combobox`, `MultiCombobox` e a lista da `CommandPalette`; o 10
  dele era um número escrito à mão. O título da seção da `ListBox` e o rótulo de grupo do menu continuam alinhados ao
  texto dos itens; a marca do escolhido da `ListBox` fica a 16 do fim.
- Vale também para a Ember. Só a distância muda; as cores não.
- A `NavList` grande (`size="lg"`, a cápsula com o ladrilho) não muda.
- **No nativo, o item do `DropdownMenu` começa a 16** (era 12, dentro da curva de 16 do item), e o rótulo de grupo
  acompanha (*"Aprovo as três"*, 19/11/2026). A `NavList` do nativo já começava a 16.

### Quem cobra

- `tests/visual/lote-088-listas.spec.ts` — onde começa o conteúdo de cada lista, nos dois lados, no Gold e na Ember;
  reprova com o CSS da 0.73.0 (8, 10 e 12).
- `tests/unit/native-lote-q-9b-menu.test.tsx` — o recheio do item do menu do nativo é 16 e não começa dentro da
  curva; reprova com o `menu.tsx` da 0.73.0.

---

## [0.73.0] — 2026-11-18

✅ **Publicada em 18/11/2026, entre 17:41 e 17:51 (Brasília, medido no npm: seis pacotes entre 17:41 e 17:43 e o `native`
às 17:51), pelo terminal do Victor, da junção do pedido #146** (`fc87440f`).

**O `onPress` na web e as peças independentes** — o DOC-11 (*"onPress nos dois"*, 06/10/2026) e o PV-14 (*"componentes
independentes em conjuntos de toda forma"*, 20/10/2026), aprovados na bancada (*"Pode construir"*, 16/11/2026), decididos
pela maioria das referências lidas no código publicado.

### Mudou

- **`onPress` na web**, com o mesmo nome do nativo: `Button`, `IconButton`, `CloseButton`, `ToolbarButton`, `Card` e os
  itens da `Sidebar`, da `NavList`, do `Stepper`, da `BottomNav`, do `Header`, do menu e da central de avisos. O `onClick`
  continua valendo, como apelido; com os dois, rodam os dois, o `onPress` primeiro.
- **A `Sidebar` fora do `AppShell` tem a largura dela** (`--sidebar-width`; recolhida, `--sidebar-rail`), sozinha, numa
  coluna, numa fila ou numa grade; nunca maior que o espaço que recebe. Dentro do `AppShell`, nada muda.
- **O `SegmentedControl` fica do tamanho do conteúdo em todo lugar** — numa coluna ele esticava até a borda. Ocupar a
  linha continua sendo o `fullWidth`.
- **O `TableOfContents` ocupa a caixa onde está** — numa coluna ele encolhia até o texto. Continua grudando ao rolar.

### Quem cobra

- `tests/unit/onpress-web.test.tsx` (reprova no código da 0.72.0) e `tests/visual/independentes.spec.ts` (cada peça de
  leiaute sozinha e em `Stack`, `Cluster` e `Grid`, em três larguras; reprova com o CSS da 0.72.0).

---

## [0.72.0] — 2026-11-16

✅ **Publicada em 16/11/2026, entre 15:35 e 15:47 (Brasília, medido no npm: seis pacotes entre 15:35 e 15:36 e o `native`
às 15:47), pelo terminal do Victor, da junção do pedido #144** (`f7158de8`).

**O tema do sistema** — o D16 (*"Aceito todas as recomendações do plano, de D1 a D20"*, 19/10/2026: *"o tema do sistema;
claro quando ele não diz"*), a parte que faltava depois do `color-scheme` da 0.70.0. Aprovado na bancada, com a página sem
tema da Aurea de hoje, a proposta e a da referência lado a lado, no sistema claro e no escuro (*"Pode"*, 16/11/2026). A
referência fica sempre no claro; a Aurea segue o sistema, que é o que o D16 decidiu.

### ⚠ Pode quebrar

- **No nativo, quando o aparelho não diz o tema, o `AureaProvider` sem `theme` fica no claro.** Era o escuro. Com o
  aparelho dizendo, nada muda: ele continua seguindo o aparelho.
- **O `useAureaTheme` da web, no navegador, numa página sem `data-theme`, devolve o tema do sistema** (`"light"` ou
  `"dark"`), e não mais `null`. No servidor continua `null`. Quem desenhava algo só quando o tema não era `null` passa a
  desenhar já no primeiro quadro do navegador.

### Mudou

- **A página sem `data-theme` no `<html>` segue o sistema** (`prefers-color-scheme`), e fica no claro quando ele não diz
  escuro — na web, no CSS, sem JavaScript. Antes ela não tinha cor nenhuma (o fundo vazio e o texto preto do navegador).
  Vale nos tokens, nas regras do core e nas treze marcas, também na Ember. Uma região com `data-theme` próprio continua com
  o dela. Com `data-theme` escrito, nada muda.
- Como: na MONTAGEM, cada regra presa a um tema ganha uma cópia para a raiz sem atributo, dentro da pergunta ao sistema,
  com o mesmo peso e logo depois da original (`scripts/tema-implicito.mjs`, no `build-tokens.mjs` e no `build-core.mjs`).
  A fonte continua escrita só com `data-theme`. Uma regra de tema sem a guarda de região para a montagem.
- **Alternar o tema numa página que segue o sistema escuro leva ao claro no primeiro clique** — no `ThemeToggle`, no
  `useAureaTheme`, no `toggleTheme` do `AureaProvider` e no `window.Aurea.toggleTheme`. Antes, sem atributo, o primeiro
  clique ia ao escuro, e nada mudava na tela.
- As fichas do `AureaProvider` e do `useAureaTheme` e as páginas Dark Mode, Colors e Theming dizem o comportamento novo
  (antes diziam que sem `data-theme` não havia cor).

### Quem cobra

- `tests/visual/tema-do-sistema.spec.ts` — a página sem atributo, no sistema claro e no escuro, sai igual à com o tema
  escrito, elemento por elemento, na Aurea Gold, na Ember e na `cobalt`. Com a folha da 0.71.0 reprova (mais de 1.100
  diferenças em cada caso).
- `tests/unit/tema-do-sistema.test.tsx` (a cópia de cada regra, o hook, o provedor e o `aurea.js`) e
  `tests/unit/native-tema-do-sistema.test.tsx` (o aparelho que não diz dá o claro) — os de comportamento reprovam com o
  código da 0.71.0 (5 de 5).
- O dublê do React Native nos testes passou a dizer "aparelho no escuro" (`useColorScheme`), que é o tema que os testes
  do nativo já mediam; o "não diz" é simulado no teste do D16.

## [0.71.0] — 2026-11-15

✅ **Publicada em 16/11/2026, entre 07:09 e 07:20 (Brasília, medido no npm: seis pacotes entre 07:09 e 07:12 e o `native`
às 07:20), pelo terminal do Victor, da junção do pedido #142** (`dc5216f3`).

**Os padrões da referência** — o primeiro lote dos aprovados que faltava construir: o D3 (*"Aceito todas as recomendações do
plano, de D1 a D20"*, 19/10/2026: *"padrões iguais à referência, com aviso na nota"*) e o 2-C b (*"Aprovo"*, 04/11/2026).
Cada padrão foi lido no código publicado da referência (3.2.7 na web, 1.0.11 no nativo). Aprovado na bancada, com a Ember
e as peças da referência abertas ao lado (*"Pode, aprovado"*, 15/11/2026).

### ⚠ Pode quebrar

- **O `Button` sem `variant`, `appearance` nem `tone` passa a ser o principal** (o amarelo), na web e no nativo. Era o
  `tertiary` (na web) e o cheio neutro (no nativo). Quem queria o cinza escreve `variant="tertiary"` (web) ou
  `tone="neutral"` (nativo). Quem pede só um eixo continua com o outro no de antes: `appearance="ghost"` sozinho não vira
  amarelo. O `ButtonGroup` sem `variant` segue o botão. O botão de ligar (`pressed`) sem eixo continua o cinza: desligado amarelo ficaria igual ao ligado (achado da suíte do fim). O `IconButton` e o `ToolbarButton` não mudam (o fantasma).
- **O `Alert` sem `variant` nem `state` passa a ser o neutro** — o ícone e o título na cor do texto. Era o `info` (o
  azul), que continua com `variant="info"`. Valor novo `neutral`, na web e no nativo. Quem tem um
  `Record<AlertVariant, …>` (ou `AureaAlertVariant`) escrito à mão precisa da chave nova. O tipo do `Toast` do nativo
  (`AureaToastType`) não ganha o `neutral`.
- **A `Drawer` da web sem `side` passa a subir de baixo** (`bottom`). Era a da direita. A do nativo fica na direita: ela só
  desliza de lado, e a folha de baixo do nativo é a `BottomSheet`.
- **O `ConfirmDialog` da web não fecha mais com o Esc** — a decisão sai só pelos dois botões (clicar fora já não fechava).
  O do nativo continua fechando com o Voltar do Android: o React Native exige o `onRequestClose`, ou a tela fica presa.

### Mudou

- **`Tabs variant="secondary"` deitada: as abas enchem a fila**, em partes iguais, como na referência (medido na página
  dela: 3 × 149 numa fila de 448). Nunca ficam menores que o rótulo; quando não cabem, a fila rola. No nativo, cada aba
  cresce a partir do rótulo (o Yoga não tem o "mínimo do conteúdo" da web). A em pé não muda; a primária não muda.
- O botão "Tentar de novo" do `DataState` (web e nativo) ganhou o `tertiary`/`neutral` escrito e não muda de cara.
- As fichas do `Button`, do `Alert`, da `Drawer`, do `ConfirmDialog` e do `Tabs` dizem o padrão novo.

### Quem cobra

- `tests/unit/lote-082-d3.test.tsx` (o `Alert` neutro e a regra do CSS) e `tests/unit/native-lote-082.test.tsx` (o botão
  principal, o aviso neutro e as abas que crescem, no nativo) — reprovam com o código da 0.70.0 (5 de 9).
- Os testes de sempre passaram a cobrar o padrão novo: o `lote-q-acoes` (o `primary`, e um eixo só mantém o outro), o
  `lote-q-janelas` (a gaveta de baixo), o `overlays` (o Esc não fecha — provado contra o código antigo), o `components`, o
  `acabamentos` e o `native-lote-080` (estes dois passaram a pedir o neutro por escrito, que é o que eles mediam).

## [0.70.0] — 2026-11-14

✅ **Publicada em 15/11/2026, entre 13:41 e 13:51 (Brasília, medido no npm: seis pacotes entre 13:41 e 13:42 e o `native`
às 13:51), pelo terminal do Victor, da junção do pedido #140** (`b9e17cf1`).

**O lote maior** (o Victor, 14/11/2026: *"eu quero mais, lote maior"*): o que ele aprovou olhando nas imagens de 14/11 e
o que já estava aprovado e faltava construir, na web e no nativo. Cada item reprova no código da 0.69.0 e passa no novo.

### Acrescentou

- **`Stepper` com `orientation`** (`"horizontal"`, o padrão, ou `"vertical"`), na web e no nativo — PV-08, *"Pode, os
  dois"*. Em pé, uma etapa embaixo da outra, para a coluna estreita (numa de 150, o deitado pedia 295): a bolinha no
  começo, o nome ao lado, a linha descendo entre as bolinhas, amarela até a etapa atual. Só no `variant="default"`.
- **No nativo, os modos de leitura no `AureaProvider`** — 0-D e 0-E, as formas que o Victor aprovou na web em 04/11/2026
  (ADR-0090): `highContrast` (tudo o que o "aumentar contraste" do sistema faz, e mais o texto de apoio a 80% do texto,
  o contorno no cartão, o aro por dentro no botão e o link sempre sublinhado) e `textSize` (`"md"` ou `"lg"`: cada degrau
  da letra sobe 2, do `xs` ao `2xl`; a altura dos controles fica, porque no nativo o controle médio já tem o alvo de
  toque). Um provedor de dentro sem elas herda as de fora.
- **No nativo, o `Input` e o `Field` como os da web** (aprovados em 12/10/2026): `variant` no `Input` e no `Textarea`
  (`"secondary"`, o campo cinza), `required` no `Field` (o asterisco na cor do erro — só desenho: o React Native não tem
  o estado "obrigatório" para o leitor de tela), `invalid` no próprio `Input` (desmente o `Field` com erro, ou marca sem
  ele) e a cor do texto escolhido (a do `::selection` da web).

### Mudou

- **S-12** (*"D, pode"*): com a barra de cima rente, o painel do `AppShell` passava por baixo dela ao rolar e era cortado
  numa linha reta. Agora uma faixa presa ao topo do painel para logo abaixo da barra e desenha o vão e os cantos de 22 no
  fundo da página: o painel sempre aparece arredondado. A página continua rolando. A `DataGrid` com
  `stickyHeader="page"` para abaixo do vão.
- **PV-12** (*"A, nativo igual à web"*): o traço do `Card` com `accent` no nativo é o arco da web — desce pela curva do
  canto e afina —, e não mais uma faixa reta cortada no canto.
- **A tabela do `Prose`** (*"Pode, como a proposta"*): a tabela larga rola por dentro e não empurra mais a página (no
  celular, a página ficava com 598 numa tela de 375). A tabela estreita fica do tamanho do conteúdo.
- **A busca com a altura do campo** (*"Pode, os três"*): o `SearchField`, o `InputGroup` e o `ColorField` têm a altura do
  `Input` ao lado (eram 2 mais altos, pela borda do grupo), nos três tamanhos.
- **O separador da `Toolbar`** (*"Pode (Recomendado)"*): metade da altura do botão, no meio, só com o vão da barra.
- **O canto do item da `ListBox`** (*"B (igual à referência)"*): o do item do menu, 18 (a cápsula virava 24,5 no item de
  duas linhas).
- **O "sem linha" não é 100%** (a ordem de 05/11/2026): a linha clara (o texto a 10%) volta embaixo da fila das `Tabs`
  `secondary`, de ponta a ponta (*"B, ponta a ponta"*; a fila ocupa a linha inteira, as abas continuam no começo), na
  web e no nativo, e entre os grupos da `ListBox` — e, por ela, do `Select` e do `Combobox` (*"Sim, volta"*). Também na
  Ember (a regra do Victor de 14/11/2026: a Ember sempre recebe, e ele aprova olhando a dela).
- **D4** (aprovado no plano de 19/10/2026; visto na imagem em 14/11/2026, *"pode"*): a marca do escolhido vai para o FIM
  da linha e fica cinza no `Select`, no `Combobox` e nos menus (`DropdownMenu`, `ContextMenu`, `Menubar`), como a da
  `ListBox` — na web e no nativo, também na Ember. A coluna da marca continua sempre lá: só troca de lado.
- **2-B**: o item que é link no `BottomNav` não pega mais a cor de link ao passar o mouse; os +/− do `NumberField`
  somente leitura não acendem mais.
- **D16, a primeira parte**: cada tema declara o `color-scheme` (a barra de rolagem e os controles do navegador na cor
  do tema, também num pedaço com tema próprio).

### O site

- Os exemplos novos: o `Stepper` em pé (web e nativo), o `Input` com `variant` e `invalid`, o `Field` com `required` e os
  modos de leitura na página do `AureaProvider` do nativo.

Quem cobra: `tests/visual/s12-faixa-do-painel.spec.ts`, `tests/visual/lote-080-pecas.spec.ts` e
`tests/unit/native-lote-080.test.tsx` (cada um provado contra a 0.69.0); `tests/visual/tabela-mnt38-s10.spec.ts` (a
`DataGrid` presa abaixo do vão), `tests/unit/native-lote-n.test.tsx` (o arco) e `tests/unit/sem-linha.test.tsx` (as
linhas novas, cada uma só no seletor e na cor dela).

---

## [0.69.0] — 2026-11-14

✅ **Publicada em 14/11/2026, entre 13:49 e 13:58 (Brasília, medido no npm: seis pacotes entre 13:49 e 13:52 e o `native`
às 13:58), pelo terminal do Victor, da junção do pedido #138** (`148bad61`).

**As setas apontam para onde se lê, na escrita da direita para a esquerda** — a Fase 1 do caminho até a 1.0. O
`Breadcrumb` desenhava a seta sempre para a direita, contra a leitura; a pergunta "quem mais?" achou mais seis na web
(`Pagination`, `Carousel`, `NavList`, o submenu do `DropdownMenu`, do `ContextMenu` e do `Menubar`, `InterAgentMessage` e
`DataGrid`) e duas no nativo (`NavList` e o submenu do `DropdownMenu`). A referência gira o separador da trilha e as setas da
paginação; a do celular espelha a seta da lista e a do submenu, e decide a direção pelo provedor ou pelo aparelho. O Victor
viu cada uma, hoje ao lado da proposta, e disse *"Pode"*, *"As seis"* e, para o nativo, *"Pode"*. Da esquerda para a
direita nada muda.

### Acrescentou

- **`direction` no `AureaProvider` do nativo** (`"ltr"` ou `"rtl"`, o mesmo nome e os mesmos valores da web). Sem ele, vale o
  do aparelho (`I18nManager.isRTL`), como na referência do celular. Mora num contexto próprio: um provedor de dentro sem
  `direction` herda o de fora.

### Mudou

- **Web:** com `direction="rtl"` no provedor, a seta vira no `Breadcrumb`, na `Pagination` (anterior e próxima), no
  `Carousel` (anterior e próxima), na `NavList`, no submenu do `DropdownMenu`, do `ContextMenu` e do `Menubar`, na
  `InterAgentMessage` e no botão de detalhe da `DataGrid`. O ícone sai pela direção do provedor, como no grupo que dobra da
  `Sidebar` — não por `:dir()`, que o empacotador do app reescreve.
- **Nativo:** a seta padrão da `NavList` e a do submenu do `DropdownMenu` se espelham (o giro de abrir continua o mesmo). O
  desenho que o app passa em `chevron` fica como veio, como na referência do celular.

### O site

- A ficha do `AureaProvider` diz como o `direction` funciona nos dois alvos.
- A página nativa do `AureaProvider` ganha o exemplo "Direction" (aprovado pela imagem, *"Pode"*), e as fichas das sete
  peças da web listam a seta da esquerda.
- A página RTL diz quais setas viram, que o nativo tem o `direction` e que as regras com `:dir(rtl)` que sobram são oito
  (a página dizia seis; as duas da `Table` tinham ficado de fora).

Quem cobra: `tests/unit/setas-rtl.test.tsx` (web, as sete peças: da direita para a esquerda reprova no código de antes; da
esquerda para a direita é a guarda) e `tests/unit/native-setas-rtl.test.tsx` (nativo: `direction`, o aparelho e o `chevron`
do app).

---

## [0.68.0] — 2026-11-13

✅ **Publicada em 13/11/2026, entre 17:58 e 18:09 (Brasília, medido no npm: seis pacotes entre 17:58 e 18:02 e o `native`
às 18:09), pelo terminal do Victor, da junção do pedido #135** (`f1d92e4b`).

**O `Field` dá o nome e a frase de erro ao campo das quatro peças** (o que a 0.67.0 deixou: o erro já pintava, mas o campo
onde se digita não tinha nome). Medido em 13/11/2026 na árvore de acessibilidade do Chromium, com o foco no campo: o
`NumberField` e o `InputGroup` dentro de um `Field` ficavam sem nome; o `OTPField` dizia só "Digit 1" e o `FileInput` só o
texto da área; e nenhum dos quatro lia a frase de erro — o `Field` virava grupo e punha o rótulo e a frase no grupo. Na
referência, o rótulo nomeia o campo sozinho. O Victor viu o que o leitor de tela diz hoje e com a proposta, peça por peça, e
disse *"Pode"*. Nada muda na tela. Só na web: no nativo as quatro já recebiam o rótulo e a frase do `Field`.

### Acrescentou

- **`aria-labelledby` e `aria-describedby` no `NumberField`, no `OTPField`, no `InputGroup` e no `FileInput`**, e o `Field`
  os manda sozinho: o campo passa a se chamar pelo rótulo do `Field` e lê, depois, a dica e a frase de erro. No
  `NumberField` e no `InputGroup`, o nome é o rótulo ("Seats"); no `OTPField`, o rótulo SOMA ao nome de cada casa
  ("Verification code Digit 1"); no `FileInput`, ao texto da área ("Proof of address Drag files here or click to select").
  No `InputGroup` vai para o campo do meio, e o nome que o campo já diz vence; a frase soma à que ele já tem.

### Mudou

- **O `Field` com uma dessas quatro peças deixa de ser grupo** quando ele mesmo dá o nome: o rótulo e a frase passam do
  grupo para o campo (nos dois lugares, o leitor de tela anunciaria duas vezes). Com a peça já nomeada pelo app (`label`,
  `aria-label` ou `aria-labelledby`), o `Field` continua grupo, como antes, e a frase vai para o campo.

### O site

- Os exemplos com erro do `NumberField` e do `InputGroup` voltam à forma simples — sem repetir o nome na peça —, e a
  varredura do axe passa neles.

Quem cobra: `tests/unit/nome-no-field.test.tsx` (contra o código de antes, reprova) e `tests/visual/nome-no-field.spec.ts`
(no navegador, o nome e a descrição que o leitor de tela recebe, nos três navegadores).

---

## [0.67.0] — 2026-11-12

✅ **Publicada em 12/11/2026, entre 15:08 e 15:21 (Brasília, medido no npm: seis pacotes entre 15:08 e 15:10 e o `native`
às 15:21), pelo terminal do Victor, da junção do pedido #133** (`977e306a`).

**O erro do `Field` chega às quatro peças que faltavam** (o que a [ADR-0094](decisions/0094-o-invalido-e-o-da-referencia.md)
deixou de fora). O app escrevia `<Field error="…"><NumberField/></Field>` e a frase aparecia embaixo, mas a peça ficava
como se estivesse certa: sem a borda vermelha e sem o "inválido" para o leitor de tela. E passado direto, o `aria-invalid`
era jogado fora. O Victor viu as quatro lado a lado — hoje e a proposta, nos dois temas — e disse *"Pode"*. Só na web: no
nativo as quatro já recebiam o erro do `Field`.

### Acrescentou

- **`aria-invalid` no `NumberField`, no `OTPField`, no `InputGroup` e no `FileInput`**, e o `Field` com `error` o manda
  sozinho a eles. Cada um fica como os outros campos com erro (a 0.66.0): o fundo não muda, a borda fica no `--danger-400`
  e o rótulo do `Field` fica vermelho. No `NumberField`, a marca vai para o campo do meio e o grupo fica vermelho; no
  `OTPField`, para cada casa (como na referência); no `InputGroup`, para o campo do meio, e não para a caixa — o campo que
  diz o seu `aria-invalid` vence; no `FileInput`, para a entrada de arquivo, e o arquivo recusado continua deixando a área
  vermelha com ou sem ela. O rótulo continua o de antes: o `Field` não pendura `<label for>` nessas peças (elas têm o
  próprio rótulo, ou são caixa). Nenhuma regra de cor nova: o CSS da 0.66.0 já pintava as quatro quando o controle tinha
  a marca. A Ember recebe igual.

### O site

- Um exemplo "com erro" em cada uma das quatro: *A quantity the form refused*, *A code that did not match*, *An address
  the form refused* e *With an error* (no `FileInput`).

Quem cobra: `tests/unit/invalido-quatro.test.tsx` (contra o código de antes, 9 de 14 reprovam) e
`tests/visual/invalido-quatro.spec.ts` (no navegador, nos dois temas: a borda e o rótulo no vermelho do erro, o fundo igual
ao do campo sem erro).

---

## [0.66.0] — 2026-11-11

✅ **Publicada em 12/11/2026, entre 07:57 e 08:08 (Brasília, medido no npm: seis pacotes entre 07:57 e 08:00 e o `native`
às 08:08), pelo terminal do Victor, da junção do pedido #131** (`bfb67b24`).

**O campo com erro é o da referência** ([ADR-0094](decisions/0094-o-invalido-e-o-da-referencia.md)). O Victor viu as 21
formas de campo com erro lado a lado — como estavam (o fundo vermelho claro) e como a referência faz, com a cara da Aurea —,
nos dois temas, e escolheu: *"B como a referencia e Ember entra"*. Web e nativo.

### Mudou

- **O fundo do campo com erro não muda mais**: é o mesmo do campo sem erro. A borda que já existe (transparente) fica na cor
  da frase de erro (`--danger-400`; no nativo, `danger400`). Nenhuma medida muda. Vale para todo campo: `Input`,
  `Textarea`, `Select`, `Combobox`, `MultiCombobox`, `SearchField`, `PasswordField`, `NumberField`, `ColorField`,
  `OTPField`, `InputGroup`, `DatePicker`, `FileInput`, `Checkbox`, `Radio` e os grupos.
- **No foco, o vermelho fica**: na web o anel é vermelho e cola na borda; no nativo a borda engrossa para a do foco, na cor
  do erro.
- **O rótulo do campo e do grupo fica vermelho**, na cor da frase de erro. O nome de cada opção continua na cor do texto (no
  nativo, o nome da opção do `RadioGroup` deixa de ficar vermelho, como na web).
- **A caixa de marcar com erro**: vazia, o contorno; marcada, vermelha cheia com o visto branco. O rádio marcado guarda o
  amarelo, com o contorno. A área de soltar arquivo fica com a linha cheia no erro; o cartão de escolha, com o contorno por
  dentro.
- **A chave (`Switch`) não muda com erro**, como na referência: o erro dela é a frase embaixo e o `aria-invalid` para o
  leitor de tela. A ficha deixa de declarar `invalid`.
- **No nativo, a caixa e o rádio soltos recebem o erro do `Field`** (antes não recebiam nada).
- **No alto contraste** (`data-contrast="high"`), o campo com erro continua vermelho.
- **A Ember recebe.**

### Corrigido

- **A caixa do `Checkbox` do nativo com o canto de 8** (`radiusSm`), o da caixa do celular da referência (24 com canto de
  8). Era o canto de 6 da web desde a 0.32.0: lá a caixa tem 16, e o mesmo 6 numa caixa de 24 a deixava quadrada. O
  Victor achou comparando com a web (*"o web ta correto nativo não"*) e escolheu olhando as três lado a lado (*"Canto de
  8, como a referência"*). O tamanho (24) não muda. Quem cobra: `native-lote-q-escala-b.test.tsx` e `native-lote4.test.tsx`
  (com o canto de 6, os dois reprovam).

### Documentação

- **A ADR-0094** e a quarta linha nomeada da ADR-0072: o contorno do erro, cobrado pelo `sem-linha.test.tsx` nos dois lados
  (só em regra de erro, só na cor dele).

Quem cobra: `tests/visual/invalido-referencia.spec.ts` (no navegador, nos dois temas e na Ember; contra o CSS de antes,
reprova no fundo) e `tests/unit/native-invalido-referencia.test.tsx` (contra o código de antes, 3 de 4 reprovam). As
duas varreduras do catálogo (`catalog-sweep.spec.ts`: a das linhas e a do foco) e a pele (`skin.spec.ts`) aprenderam a
exceção: a borda vermelha passa só na peça em erro, pelos seletores do `aurea.css`, e só no `--danger-400` medido ali; nas
páginas do nativo (onde só o `Input` diz `aria-invalid`), só se o campo em volta mostra a frase de erro no mesmo vermelho, ou
se o item do `RadioGroup` leva a marca `data-aurea-invalid` (só no navegador; no aparelho é ignorada, como a do cartão de
contorno — o `invalid` do grupo não tem frase); e
a pele compara o erro com o rótulo de um campo SEM erro (com erro, o rótulo é do vermelho da frase). ⚠ **A lição:** no
exemplo recolhido do site (`<details>` fechado) a peça não é desenhada e a transição da borda não anda — na troca para o
claro, a varredura lia o vermelho do escuro. Medido: aberto o exemplo, o vermelho é o do claro; a varredura termina a
transição antes de ler.

### O registro da 0.65.0 (11/11/2026)

- **A 0.65.0 publicada em 11/11/2026, entre 17:08 e 17:14** (Brasília, medido no npm), da junção do pedido #130
  (`953be30b`): o `released-surface.json` desse commit — nenhum nome novo e nenhuma frase nova, nem na web nem no nativo.
  O CHANGELOG ([0.65.0] publicada), o CLAUDE.md (a linha na tabela e o item 62) e a release `v0.65.0` no GitHub.

## [0.65.0] — 2026-11-11

✅ **Publicada em 11/11/2026, entre 17:08 e 17:14 (Brasília, medido no npm: seis pacotes entre 17:08 e 17:11 e o `native`
às 17:14), pelo terminal do Victor, da junção do pedido #130** (`953be30b`).

**O `DatePicker` da web fica vermelho no erro e prende o foco** (a Fase 1 do caminho até a 1.0). As duas mudanças foram
aprovadas pelo Victor olhando a bancada em 14/10/2026 (*"aprovaod"* e *"ok pode seguir"*) e não tinham sido construídas.

### Novo

- **`DatePicker` `aria-invalid`** (web): o gatilho fica vermelho como os outros campos, e o leitor de tela ouve
  "inválido". Dentro de um `Field` com `error`, chega sozinho — o `Field` já mandava o `aria-invalid` ao controle, e o
  `DatePicker` jogava fora: a mensagem aparecia e a caixa ficava cinza. O nativo não muda (pergunta à parte ao Victor).

### Corrigido

- **O calendário prende o foco**: o Tab e o Shift+Tab dão a volta DENTRO da janela aberta, e ela não fecha sozinha —
  como a janela de cor (`ColorPicker`) e a referência. Antes, o primeiro Tab saía do dia, voltava ao gatilho e a janela
  fechava. O Esc continua fechando e devolvendo o foco ao gatilho. ⚠ **O que custou:** o `modal="trap-focus"` sozinho
  não faz nada — o motor (`@base-ui/react` 1.6.0) só prende o foco com um `Popover.Close` DENTRO da janela
  (`modal !== false && hasClosePart`, no `PopoverPopup`; a documentação do `modal` diz o mesmo). Ele entra invisível e
  fora do Tab, como o da janela de cor.

### Documentação

- **`DatePicker`**: a ficha declara o estado `invalid`, a prop `aria-invalid` e o Tab que fica dentro do calendário; o
  `invalido.spec.ts` passa a medi-lo (na página da moldura, onde mora o exemplo), e ele sai da lista dos campos sem
  inválido.

Quem cobra: `tests/unit/datepicker-invalido.test.tsx` (o `Field` com erro deixa o gatilho inválido; no código de antes,
3 de 4 reprovam) e `tests/visual/datepicker-foco-preso.spec.ts` (o Tab e o Shift+Tab ficam dentro, nos três navegadores;
no código de antes, reprova no primeiro Tab).

### O registro da 0.64.0 (10/11/2026)

- **A 0.64.0 publicada em 10/11/2026, entre 18:43 e 18:48** (Brasília, medido no npm), da junção do pedido #128
  (`98b11603`): o `released-surface.json` desse commit — nenhum nome novo e nenhuma frase nova, nem na web nem no nativo.
  O CHANGELOG ([0.64.0] publicada) e o CLAUDE.md (a linha na tabela e o item 61).
- Não muda nenhum pacote publicado.

---

## [0.64.0] — 2026-11-10

✅ **Publicada em 10/11/2026, entre 18:43 e 18:48 (Brasília, medido no npm: seis pacotes entre 18:43 e 18:45 e o `native`
às 18:48), pelo terminal do Victor, da junção do pedido #128** (`98b11603`).

**O meio-marcado do `Checkbox`** (D-00, a Fase 1 do caminho até a 1.0). O "selecionar todos" da `DataGrid` com só parte
das linhas escolhida aparecia VAZIO, igual a "nada escolhido" — o leitor de tela já ouvia "misto", mas quem enxerga não
via. O desenho é o do Victor (a parte 3, Checkbox nº 1) com a medida da referência: a forma "B" da bancada, aprovada
olhando (*"Sim, B e as três"*, 10/11/2026).

### Novo

- **`Checkbox indeterminate`**: o meio-marcado no `Checkbox` solto, como a prop da referência. A peça liga a propriedade
  `indeterminate` do campo (é ela que faz o leitor de tela dizer "misto"), sem hook — a marcação continua pura — e
  repassa o `ref` do app. O app controla: o clique marca ou desmarca, e o app diz se continua meio-marcado. Vale também
  na cápsula (`variant="pill"`). Só na web: a referência do celular não tem o estado, e o nativo fica para depois (decisão
  do Victor).

### Corrigido

- **O meio-marcado se desenha**: o fundo é o do marcado (`--control-selected`) e, no lugar do visto, um tracinho
  desenhado DO MESMO JEITO do visto — a máscara de 16, traço 2, pontas redondas, de 4 a 12 (o comprimento da referência).
  A caixa não muda de tamanho: um tracinho em caixa própria (a forma "A" da bancada) mudava a linha de base, e a linha
  pulava 2 ao trocar de estado. Vale onde o meio-marcado já existia — o "selecionar todos" da `DataGrid` — e no modo de
  cores forçadas do Windows (o tracinho na cor do texto, como o visto). A Ember recebe (o Victor: a mesma cor do
  marcado, que ela já tem).

### Documentação

- **`SegmentedControl`**: a ficha do `fullWidth` dizia que o controle ROLA quando as opções não cabem — e ele não rola
  (o `.segmented` não tem regra de `overflow`; medido em 10/11/2026, o trilho de 291 num lugar de 200). Agora diz que
  ele passa do lugar, e que o `wrap` o quebra em mais linhas. Nada muda na tela.
- **`DataGrid`**: a ficha volta a dizer que o "selecionar todos" mostra o tracinho com parte das linhas escolhida (a
  0.37.0 tinha tirado a promessa, porque o desenho faltava).
- **`Checkbox`**: o estado `indeterminate` na ficha, e o exemplo "Indeterminate" no site, com o "selecionar todos" que
  funciona.

Quem cobra: `tests/unit/meio-marcado.test.tsx` e `tests/visual/meio-marcado.spec.ts` (o fundo do marcado, o tracinho, a
linha que não pula e o "selecionar todos"), provados contra o código de antes.

### O registro da 0.63.0 (09/11/2026)

- **A 0.63.0 publicada em 09/11/2026, entre 19:30 e 19:36** (Brasília, medido no npm), da junção do pedido #126
  (`26063e24`): o `released-surface.json` desse commit — nenhum nome novo e nenhuma frase nova, nem na web nem no nativo.
  O CHANGELOG ([0.63.0] publicada) e o CLAUDE.md (a linha na tabela, o item 60 e a regra nova de juntar, na seção 4).
- Não muda nenhum pacote publicado.

---

## [0.63.0] — 2026-11-09

✅ **Publicada em 09/11/2026, entre 19:30 e 19:36 (Brasília, medido no npm: seis pacotes entre 19:30 e 19:31 e o `native`
às 19:36), pelo terminal do Victor, da junção do pedido #126** (`26063e24`).

**A Fase 1 do caminho até a 1.0, o primeiro lote** (09/11/2026, *"Pode montar"*): os defeitos que não mudam a aparência da
tela comum, cada um conferido no código antes (a conferência inteira da Fase 1 está no documento de achados).

### Corrigido

- **`Link external` diz ao leitor de tela que abre noutra aba** (S-13): depois da seta, um texto escondido, "(opens in a
  new tab)". A seta continua só para quem vê, e nada muda na tela. A prop nova `externalLabel` troca a frase — a peça não
  lê o `AureaStrings` (ela não usa hook), como o `directionLabel` do `KPI`.
- **Um `AureaProvider` dentro de outro não monta uma segunda região de avisos** (2-C a): eram duas regiões
  "Notifications" na página. O provedor de dentro usa a de fora: o `useToast()` dele mostra o aviso na pilha de fora (o
  `toastPlacement` do de dentro não vale). Só na web: no nativo, os avisos vivem no `ToastHost`, que o provedor não monta.
- **`SegmentedControl` aceita `className`** (era descartado), no grupo de escolha e na navegação. Só na web: o do nativo
  tem `style`.

### Documentação

- As fichas de `Button`, `IconButton` e `ToolbarButton` diziam que o `secondary` tem a letra na cor da marca; desde a
  0.45.0 é o destaque — a cor da marca no escuro, a do texto no claro.
- A ficha do `ColorField` diz o que o `colorSpace` faz: com `channel`, escolhe entre hsb e hsl; "rgb" não tem matiz nem
  saturação e cai em hsb; sem `channel`, nada.
- A ficha do `AureaProvider` diz que o provedor de dentro não tem região de avisos própria.
- O `docs/REFERENCES.md` lista as dependências opcionais que faltavam: React Flow, elkjs, react-flow-smart-edge,
  modern-screenshot, TanStack Table, CodeMirror e Lezer, e qr — cada uma com a licença lida no `package.json` dela.

Quem cobra: `tests/unit/lote-067-fase1.test.tsx` (provado contra o código de antes: 6 dos 8 reprovam; os 2 que passam são
os de controle) e `tests/visual/link-external-nome.spec.ts` (o nome do link nos três navegadores, e que a medida não muda).

### O registro da 0.62.1 (09/11/2026)

- **A 0.62.1 publicada em 08/11/2026, entre 09:08 e 09:16** (Brasília, medido no npm), da junção do pedido #124
  (`d91c27df`): o `released-surface.json` desse commit — nenhum nome novo e nenhuma frase nova, nem na web nem no nativo.
  O CHANGELOG ([0.62.1] publicada) e o CLAUDE.md (a linha na tabela e o item 59).
- Não muda nenhum pacote publicado.

---

## [0.62.1] — 2026-11-07

✅ **Publicada em 08/11/2026, entre 09:08 e 09:16 (Brasília, medido no npm: cinco pacotes entre 09:08 e 09:09, o `fonts` às
09:11 e o `native` às 09:16), pelo terminal do Victor, da junção do pedido #124** (`d91c27df`).

**Os READMEs dos sete pacotes em inglês** (07/11/2026), o passo que faltava do *"tudo deve ser em inglês"*: o texto que
aparece na página de cada pacote no npm. Nenhum código muda — só o README de cada pacote, e a versão.

### Mudou

- **O README de cada pacote está em inglês**: `@aurea-uds/tokens`, `@aurea-uds/core`, `@aurea-uds/icons`, `@aurea-uds/fonts`,
  `@aurea-uds/react`, `@aurea-uds/contracts` e `@aurea-uds/native`. Saiu o que só dizia respeito ao processo interno (os
  números de ADR, os códigos dos achados, o validador); a regra que cada trecho descrevia ficou. Os links para arquivos do
  repositório passam a ser endereços completos do GitHub, que funcionam também na página do npm.

### O site

- A nota desta versão (`v0-62-1.md`) conta também o que o pedido #123 levou ao site e ao repositório — a porta em inglês e a
  promessa que se prova —, descrito no [Unreleased].

### O registro da 0.62.0 (07/11/2026)

- **A 0.62.0 publicada entre 19:45 e 19:46 de 07/11/2026** (Brasília, medido no npm), da junção do pedido #123
  (`a2195a85`; a 0.62.0 veio do pedido #122): o `released-surface.json` desse commit — nenhum nome novo e nenhuma frase
  nova, nem na web nem no nativo. O CHANGELOG ([0.62.0] publicada) e o CLAUDE.md (a linha na tabela e o item 58).

---

## [0.62.0] — 2026-11-06

✅ **Publicada em 07/11/2026, entre 19:45 e 19:46 (Brasília, medido no npm; o `tokens` às 19:45 e o `contracts` às 19:46),
pelo terminal do Victor, da junção do pedido #123** (`a2195a85`; a 0.62.0 veio do pedido #122, e o #123 não mexeu em pacote).

**A logo e as decisões da auditoria externa** (06/11/2026). A logo e a D1 desenhadas no FigCraft e decididas pelo Victor
olhando: o nome *"B · Sora ExtraBold"*, nos quatro lugares; e as respostas às decisões D1 a D8.

### ⚠ Pode quebrar a compilação

- **`IconButtonProps` do nativo virou um tipo de união** (o ícone por `name` OU por `icon`): quem escreve
  `interface X extends IconButtonProps` passa a escrever `type X = IconButtonProps & {…}`. Quem só usa a peça não muda nada.

### Acrescentado

- **`icon` no `IconButton` do nativo** (D2), o mesmo nome da web; o `name` continua.

### Mudou

- **O `Accordion` de lado (`orientation="horizontal"`) abre o primeiro item** que não está desativado, quando o app não diz
  qual (`defaultValue`) — fechado, ele era uma fileira de títulos sem conteúdo (D4). O de cima para baixo continua fechado.
- **O `MediaEmbed` só monta endereço `https:`** (D5): o `src` e o `href` com outro começo não aparecem. **O menu do
  nativo** (`DropdownMenu`) só abre link `https:`, `mailto:` e `tel:`.
- **As fichas não citam ADR** (D6): o texto que vai ao site e ao pacote diz a regra, não o número da decisão. Quem cobra é
  a trava 22b do `validate.py`.

### O site

- **A logo nova**: a estrela 2E completa (com a boca e as bochechas) no topo, no lugar da de quatro pétalas, perto do nome
  em Sora ExtraBold (*"B, com boca"* e *"2, mais perto"*, 07/11/2026, olhando as formas no topo); a estrela pequena
  como ícone da aba. Os arquivos da logo moram em `apps/catalog/assets/logo/` (gerados por `scripts/gerar-logo.py`, o
  nome tirado da própria Sora).
- **A página de acessibilidade declara o botão primário da Ember no claro** (D1): a letra branca no laranja dá 3,08:1, e
  fica, porque são as cores do sistema onde a Ember nasceu.
- O README abre com a logo de festa e o nome, no claro e no escuro.

Quem cobra: `tests/unit/native-iconbutton-icon.test.tsx`, `tests/unit/accordion-horizontal-abre.test.tsx`,
`tests/unit/mediaembed-https.test.tsx` e o caso novo de `tests/unit/native-lote-q-9b-menu.test.tsx` — todos provados contra
o código de antes.

### O registro da 0.61.0 (07/11/2026)

- **A 0.61.0 publicada entre 08:45 e 08:49 de 07/11/2026** (Brasília, medido no npm; o `tokens` às 08:45 e o `native`, o
  último, às 08:49), da junção do pedido #121, com a 0.60.0 e a 0.59.1 dentro (pedido #120): o `released-surface.json` do
  commit do publish (`9c61f428`) — nenhum nome novo e nenhuma frase nova, nem na web nem no nativo. O CHANGELOG ([0.61.0]
  publicada, a [0.60.0] e a [0.59.1] dentro dela) e o CLAUDE.md (as linhas na tabela e o item 57).

---

## [0.61.0] — 2026-11-06

✅ **Publicada em 07/11/2026, entre 08:45 e 08:49 (Brasília, medido no npm; o `tokens` às 08:45 e o `native`, o último, às
08:49), pelo terminal do Victor, da junção do pedido #121.** Leva a 0.60.0 e a 0.59.1 junto.

**As pendências antes da 1.0** (06/11/2026, o Victor: *"vamos fazer logo todas agora, para não atrapalhar a 1.0"*). O que
já tinha desenho aprovado ou decisão tomada; a logo e as decisões D1 a D8 da auditoria vão ao Victor à parte.

### Mudou

- **Os pontos de quebra seguem a fonte** ([ADR-0092](decisions/0092-os-pontos-de-quebra-seguem-a-fonte.md)): todo ponto de
  quebra de tela é em `em` — no CSS do core, na camada responsiva gerada, no `matchMedia` do `AppShell` e das props
  responsivas. Com a fonte padrão do navegador aumentada (quem tem baixa visão faz isso em vez do zoom), o app se arruma
  como no zoom: com a fonte em dobro, a tela de 1280 se comporta como a de 640. Com a fonte normal, nada muda. O
  `@container` continua em px (mede a caixa, não a tela). O `aurea.js` (a gaveta sem React) também: em px, com a fonte
  aumentada, ele fechava a gaveta enquanto o CSS ainda a mostrava.
- **No alto contraste do sistema, mais sete escolhidos se veem** (a forma "B", a mesma da 0.60.0): o botão ligado
  (`Toggle`, `ToggleGroup`, `Button pressed`), a etiqueta escolhida do `TagGroup`, o item escolhido da `ListBox`, o dia
  escolhido do `Calendar` e do `DatePicker`, a linha escolhida da `Table`/`DataGrid`; e o ponto do `Carousel`, que é fundo
  e sumia INTEIRO — os pontos na cor do texto, o atual no destaque. Todas as marcas. Só na web.
- **`Header`: o `onClick` do item chega ao app**, como na `Sidebar` (o mesmo `SidebarItem`; a ficha dizia que era
  ignorado). O `Header` do nativo não tem itens.

### O site

- Os pontos de quebra do site em `em`, como os do core: com a fonte do navegador a 200% numa tela de 1280, a página do
  componente vira uma coluna (o título numa linha, o topo baixo), e não três colunas espremidas.
- **As molduras** ([ADR-0093](decisions/0093-a-moldura-cresce-com-o-conteudo.md)), o que o Victor achou na `Sidebar` e a
  varredura do site achou em 25 páginas (o Victor viu a proposta rodando no site publicado: *"Pode"*):
  - **Todo exemplo em moldura tem o "Full width"** — 87 caixas não tinham (a `Sidebar`, o `BottomNav`, o `AppShell`, o
    `Slider`, as peças de cor, o `DatePicker` e 15 padrões).
  - **A moldura cresce até o conteúdo caber**, nunca abaixo da altura de antes. Ela cortava 24: o `AppShell` (366 numa de
    270), o `BottomNav` (405), a abertura de página (668), a lista da `Sidebar` que rolava por dentro ("Shells" escondido).
    Fica na altura de antes só a moldura que mostra a rolagem (a `Sidebar` com `scrollbar="visible"`).
  - O exemplo "The current item, five ways" da `Sidebar` mostra os três itens de cada lateral (cortava o terceiro: o
    exemplo tirava a margem e a lateral continuava descontando os 32 dela da altura). Só o exemplo; a peça não mudou.

### Registro

- A `0.59.0` foi publicada em 06/11/2026 (com a `0.57.0` e a `0.58.0` dentro): o `released-surface.json`, o CLAUDE.md e
  a nota dela.

Quem cobra: `tests/visual/texto-200.spec.ts` (a fonte padrão do Chromium em 32), `tests/visual/alto-contraste-escolhido.spec.ts`
(as sete, nas páginas do site), `tests/unit/header-onclick.test.tsx` e `tests/visual/site-full-width.spec.ts` (as 25
páginas com moldura) — todos provados contra o código de antes.

---

## [0.60.0] — 2026-11-06

**Não saiu sozinha**: foi publicada dentro da 0.61.0, em 07/11/2026.

**A auditoria externa, o que muda aparência** (06/11/2026). Desenhado no FigCraft (o antes e a proposta, com os tokens
como variáveis e as peças como componentes) e aprovado pelo Victor: *"Pode, o alto contraste aprovo a B"*.

### Mudou

- **No alto contraste do sistema, o escolhido se vê** (A-015, a forma "B"): o segmento do `SegmentedControl` e a aba do
  `Tabs` escolhidos pintam o fundo no destaque do sistema (`Highlight`) com a letra sobre ele (`HighlightText`) — antes,
  o fundo era apagado pela troca de cores e o escolhido ficava igual aos outros. O ponto do `Badge` (`dot`) sai da troca
  na cor do texto (sumia). Em todas as marcas, a Ember também (*"Ember entra"*). Só na web: o nativo não tem esse modo.
- **O código fica da esquerda para a direita numa página da direita para a esquerda** (A-014): o `CodeBlock` não espelha
  mais o código (a pontuação pulava, `;"import …`, e o número de linha ia para a direita); a moldura continua espelhada —
  o botão de copiar no fim da linha dela — e o código reserva o lugar dele desse lado. Só na web: o `CodeBlock` do nativo
  é planejado.

### O site

- **O "Full width" faz a peça crescer**: os exemplos davam à peça no máximo 30rem (480) e, no modo largo, a caixa crescia
  e a peça não. O limite é a variável `--demo-limite`, que o modo largo põe em 100%. Na largura normal, nada muda.
- **A busca do topo**, só com a lupa (abaixo de 1335 de largura), é o círculo de 44 dos vizinhos com a lupa no centro (era
  38 × 44, a lupa a 14 de um lado e 8 do outro).
- No alto contraste, o logo do GitHub pinta na cor do texto do sistema (no tema claro, era preto sobre o preto da tela).
- O selo do pacote fica da esquerda para a direita numa página da direita para a esquerda (`aurea-uds/react@`).
- **Os exemplos que mostram uma escolha deixam trocar** (o pedido do Victor, *"ainda estou encontrando componentes no site
  que não interage"*, e o desenho do FigCraft aprovado com *"Pode"*). A varredura de 578 páginas e 87 molduras achou 41
  exemplos com um atual que o clique não movia — e, nas molduras da `Sidebar`, o link do item levava a MOLDURA para outra
  página do site. Agora o exemplo guarda a escolha como o app guardaria (`apps/catalog/content/_estado.mjs`: `ComAtual`,
  `ComLigado`, `ComPassos`, `ComIndice`, `ComTrilha`, `NavComAtual`): `Sidebar` e `AppShell` (o item atual), `Header`,
  `Pagination` (a página), o filtro fixo e a estrela (`pressed`, com o estado também no código mostrado), o `Stepper` de
  voltar a um passo, o índice da página, a trilha e a biblioteca de mídia. Os botões de ação sem efeito ("Save",
  "Publish") ficam como são — é o normal de catálogo. Quem cobra: `tests/visual/site-exemplos-escolha.spec.ts`, provado
  contra o site de antes.

Quem cobra: `tests/visual/alto-contraste-escolhido.spec.ts`, `tests/visual/rtl-codigo.spec.ts` e
`tests/visual/site-full-width.spec.ts`, provados contra o CSS de antes.

---

## [0.59.1] — 2026-11-06

**Não saiu sozinha**: foi publicada dentro da 0.61.0, em 07/11/2026.

**A auditoria externa, as travas e o processo** (06/11/2026). A segunda parte dos consertos da auditoria externa (*"Pode
corrigir tudo"*): o que não muda aparência e não é código de peça — dependências, o site, a publicação e as travas. O
que muda aparência (o alto contraste, o código numa página da direita para a esquerda, o texto a 200%) está desenhado no
FigCraft e espera o "pode".

### Consertado

- O foco do `CodeEditor` sai dos tokens (`--focus-width`, e o afastamento de dentro), como o de toda peça; antes era
  `2px` e `-2px` escritos à mão. Na tela, o mesmo de antes.

### O site

- **Os cabeçalhos de segurança** (A-011): a política de conteúdo (só o próprio domínio; os dois scripts embutidos das
  páginas pelo resumo, calculado na montagem), HSTS, `nosniff`, `X-Frame-Options`, `Referrer-Policy` e a política de
  permissões (tela cheia, compartilhar e copiar; câmera, microfone, localização, pagamento e USB, não). Quem cobra:
  `tests/visual/site-cabecalhos.spec.ts`, que aplica a política e reprova violação na página inicial, numa com a parte
  viva, numa com os motores, na do nativo, na da cor, numa receita e numa moldura — e prova que, sem os resumos, o
  navegador bloqueia.

### Publicação

- O `release.yml` instala o `npm` 11.21.2, fixo (era `npm@latest`).
- O disparo à mão do `site.yml` publica o último commit do `main` que a CI aprovou (antes publicava o `main` do
  momento, sem olhar a CI); sem commit verde, não publica nada.

### Dependências

- `vitest` 4.1.12 (GHSA-qxg6-89mg-rqv8 e GHSA-xp26-3454-mjgp); `glob` 14 e `minimatch` 11 por `overrides`, só na faixa
  vulnerável (GHSA-3g3m-2fjr-6pw4 e GHSA-g3hv-75wg-m249) — lido no código do Expo, que é quem os usa, que as funções
  que ele chama continuam; o `metro` 0.87.3, dentro da faixa, que já não usa o `image-size`.
- **Nenhum aceite de alerta sobra**: os dois do `image-size` morreram com o `metro` novo, e o do `braces` foi retirado
  pelo GitHub em 23/10/2026. O `pnpm audit` acha só um aviso baixo, sem correção, de ferramenta (`deepmerge`).

### Travas

- **21b, nova:** todo componente exportado está no `built-components.json` — eram 11 fora, e por isso fora das travas
  22, 24 e 30. As 11 entraram, com a pele medida no `skin.spec.ts`; o `AspectRatio` e o `ContainerScope`, que não usam
  token nenhum, ganham uma exceção MEDIDA na 22 (o vazio só passa enquanto o CSS delas não tiver `var(--…)`).
- **4b** lê `rem`, `em` e decimal: o `47.5rem` (760) do `Accordion` horizontal escapava. Ele fica nomeado como pendente
  da decisão D4, e o fecho a 0,02 (`639.98px`) passa a valer como a mesma escala.
- **12** conta o tamanho de letra em `em`, `rem` e `%` (o `0.9em` do código na prosa passava); a baseline sobe de 4
  para 5 porque ele passou a ser CONTADO, não porque entrou.
- **19** pega o subcaminho (`elkjs/lib/…`), o `import()` e o `export … from`.
- **44** lê o foco escrito no código da web (o tema do `CodeEditor`), não só no CSS.
- **31 e 31b** leem todas as versões datadas que ainda não saíram.

---

## [0.59.0] — 2026-11-05

✅ **Publicada em 06/11/2026, por volta das 13:52 (Brasília, medido no npm), pelo terminal do Victor, da junção do pedido #119.**
Leva a 0.58.0 e a 0.57.0 junto.

**A auditoria externa, os consertos de código** (05/11/2026). Uma auditoria externa da 0.56.0 trouxe 21 achados; cada um
foi conferido no código de hoje antes de virar trabalho (muito do que ela citava não existia), e o Victor mandou corrigir
os reais (*"Pode corrigir tudo"*). Este lote é a parte que não muda aparência; o que muda aparência vem depois, com
imagem antes.

### Consertado

- **`KPI` com barras: dois na mesma página não dividem mais o grupo de rádios.** O nome do grupo vinha só do título, e
  dois `KPI` com o mesmo título (ou com o título em JSX) caíam no mesmo grupo — no navegador, o primeiro perdia a barra
  escolhida ao carregar. O nome agora junta o `id` do `KPI` (quando o app passa um), o título e uma assinatura das
  barras; dois `KPI` idênticos se separam pelo `id`. Continua marcação pura, sem hook.
- **`Toast` do nativo: o X e a ação voltam ao VoiceOver.** A moldura era um grupo lido (`accessible`) com a ação e o
  `CloseButton` dentro, e no iPhone o que fica dentro de um grupo lido some para o leitor de tela: o aviso persistente
  não se fechava. Agora é a forma do `Alert`: o ícone e o texto são o grupo lido; a ação e o X, irmãos dele. Nada muda
  de lugar na tela.
- **`ToastHost` e `BottomNav` do nativo não quebram sem `SafeAreaProvider`.** Os dois chamavam o gancho da área segura,
  que levanta erro sem o provedor em cima — e o exemplo de uso do `ToastHost` não pedia o provedor. Agora leem o recuo
  pelo contexto, com a medida da abertura e o zero como reserva, como os menus já faziam.
- **`CodeBlock` e `Banner`: os hooks vêm antes de todo `return`.** Trocar o `copyable` (ou a variante `consent`) entre
  renderizações mudava a ordem dos hooks: o React avisava e o "copiado" se perdia.
- O `Menubar` passa o portal do app também aos submenus, como o `DropdownMenu` e o `ContextMenu` (hoje o motor já os
  punha no lugar certo; a diferença quebraria se ele mudar).
- As fichas: o `tone` do `Code`, do `Heading` e do `Paragraph` dizia que o nativo tem a mesma prop — lá esses três usam
  `color`; e o `glow` do `ToolbarButton` dizia "Web and native", e a peça ainda não existe no nativo.
- A licença do `@aurea-uds/native` e do `@aurea-uds/icons` ainda era a cópia do Carbon, com `Copyright 2015 IBM Corp.`
  no apêndice; agora é a mesma dos outros cinco pacotes.

### Travas

- **O check 43 enxerga `Animated.View` e `CloseButton`** (e o `LinkButton`). Era por isso que o `Toast` passava. Provado
  contra o `toast.tsx` de antes.
- **O dublê de teste da área segura é honesto:** o gancho levanta o mesmo erro da biblioteca real quando falta o
  provedor. Com o dublê de antes, que devolvia o recuo sempre, nenhum teste via a quebra.
- Quem cobra: `tests/unit/auditoria-externa-0-59.test.tsx` e `tests/unit/native-auditoria-externa-0-59.test.tsx`, os
  dois provados contra o código de antes. Limite declarado: o `Banner` foi consertado junto, mas lá o hook pulado só lê
  contexto, e o React não avisa — a trava que pegaria a classe inteira (hook depois de `return`) fica pendente.
- **Os checks 31 e 31b leem TODAS as versões datadas que ainda não saíram**, não só a dos pacotes. Com a 0.57.0 e a
  0.58.0 esperando a publicação, o `useDeslize` (citado na seção da 0.58.0) saiu do recorte e o validador reprovou.

### Documentos

- `docs/PLANO-1.0.md` perde a tabela velha colada embaixo do TOTAL; `docs/QUALITY.md`, a linha repetida da trava 19
  ("30 checks"); e o `docs/MAP.md` deixa de dizer que o nativo não tem componente.

---

## [0.58.0] — 2026-11-05

**Não saiu sozinha**: foi publicada dentro da 0.59.0, em 06/11/2026.

**O movimento, as tabelas do site e as receitas** (05/11/2026). O primeiro lote da fase 0 do caminho até a 1.0 (*"Sim,
nessa ordem"*): juntar o que estava construído e aprovado fora do `main` — o movimento (S-04 e S-05, branch
`claude/movimento-77dec7`), as tabelas do site (S-02, branch `claude/tabelas-d60668`) e as receitas (S-11, branch
`claude/quirky-jones-b81ce3`; *"Junta as receitas"*).

### Mudado

- **O escolhido DESLIZA, em vez de pular** (S-04): no `SegmentedControl` e no `Tabs` (as duas formas — na secundária,
  quem anda é o fio de baixo), na web e no nativo. Em repouso o escolhido continua IDÊNTICO (as sete cores do segmento,
  as treze marcas e os dois temas): na troca, uma peça de passagem copia a pintura do novo escolhido e anda da posição de
  antes até a nova (`--duration-slow`, `--ease-emphasized`). A letra troca de cor no mesmo passo. Na web, o gancho é o
  `useDeslize` (interno) e a classe `.selection-indicator`; no nativo, o `IndicadorQueDesliza` (`deslize.tsx`, interno),
  que anda pelo relógio da tela. Aprovado na bancada rodando (*"Pode, Ember também"*).
- **Os menus e a paleta ENTRAM e SAEM** (S-04, web): toda lista `.menu` que o motor abre (`DropdownMenu`,
  `ContextMenu`, `Menubar`, o submenu, `Select`, `Combobox`) esmaece e cresce um pouco a partir do gatilho
  (`--duration-base`; fechar em `--duration-fast`); a `CommandPalette` e a `CommandPaletteShell` entram como o `Dialog`.
  No nativo, os menus já entravam com movimento.
- **O arrasto ANDA** (S-05, web): no `SortableList` e no `BlockEditor` (o `useReorder`), a linha pega segue o ponteiro,
  fica por cima das outras e, ao soltar, desliza até o lugar; os vizinhos deslizam para abrir espaço (também pelo
  teclado). A troca de lugar mede o lugar da linha (`offsetTop`), e não a caixa na tela, para o alvo não tremer.
- **"Reduzir movimento"** desliga tudo: a regra global do CSS para o que é CSS, e o código pergunta ao sistema para o que
  é animação feita por código (a linha arrastada continua seguindo o ponteiro: é manipulação direta). A Ember recebe o
  movimento, como as outras marcas.
- Sem dependência nova (*"Construir nós"*): CSS e `Element.animate` na web, o relógio da tela no nativo; só os tokens
  de duração e de curva que já existem. Quem cobra: `tests/unit/s04-s05-movimento.test.tsx` e
  `tests/unit/native-s04-deslize.test.tsx`, os dois provados contra o código de antes.

### Acrescentado

- **`fit` na `DataGrid`** (S-02, *"Pode, com fit"*) — sem o mínimo de 720, como a `Table`: numa coluna de texto de ~680,
  a grade cabia só rolando de lado. Quem cobra: `tabela-mnt38-s10.spec.ts`.
- A bancada `apps/keyboard-probe/movimento.html` (hoje × proposta, com `?tema=dark&marca=ember&reduzir=1`).

### Site

- **As tabelas do site são `DataGrid`** (S-02, o Victor: *"tudo que existe no site de table vira datagrid"*): as das
  páginas de documentação, as props das páginas do nativo e as duas da página de status, com `fit`, a linha entre as
  fileiras (`dividers`, *"Com a linha"*) e ordenar por coluna. O título não aparece; o nome continua para o leitor de
  tela. A montagem desenha cada uma (`site-b/comum/grade-montagem.mjs`) e a parte viva acende por cima
  (`live/site.tsx`). Ficam como `Table`: os exemplos e os padrões da própria `Table`. Quem cobra:
  `tests/visual/site-tabelas-datagrid.spec.ts` e `tests/unit/saude-rodadas.test.tsx`. Aprovado pelo Victor olhando a página Styling, o antes e o
  depois (*"Aprovado"*, 05/11/2026).
- **As 23 receitas são telas de produto** (S-11). Cada uma mora em `apps/catalog/content/recipes/<id>.mjs`, na linguagem
  dos blocos v2 do Victor (`recipes/_tela.mjs`: o cabeçalho com a trilha, o id, o título e o estado; o corpo; a coluna de
  propriedades; o rodapé; a divisão entre eles, com o `Separator`), com as peças especializadas da Aurea e interação de
  verdade (aprovar, convidar, pagar e devolver, marcar horário, responder, calibrar, enviar arquivo, publicar…). Antes, as
  23 eram cortadas para caber na caixa de 354 (ADR-0002) e não reagiam a nada. Toda tabela é a `DataGrid` (S-02). Cada
  grupo aprovado pelo Victor pela imagem.
- **A página de cada receita no desenho do site B** (`site-b/paginas/recipe.mjs`): o palco largo, as seções numeradas
  (Usage, Composition, Capabilities, Invariants, States, Built with), a prévia de cada peça e o anterior/próximo.
- **A página Recipes no molde de Blocks** (`site-b/paginas/recipes.mjs`): a busca (acha também pelo nome da peça) e as
  receitas em quatro grupos, cada uma num cartão com a miniatura da tela de verdade. Saem a coluna da lista e a grade dos
  padrões (o Victor: *"eu fico confuso com esse monte de sidebar"*).
- **O "Full width"** em toda caixa de exemplo das páginas que não são largas (`site-b/js/_tela-cheia.js`): alarga a
  própria página (sem o índice da direita) e volta com "Normal width". Sem JavaScript, nada muda.
- As receitas acendem só pelo `live-motores.js`: o `live.js` leve não leva o motor da grade para toda página.
- Achados no caminho, consertados nas receitas (as peças não mudaram): o `KPI` e o botão secundário somem dentro do cartão
  e da caixa cinza da mesma cor (o número vai numa `Card variant="inset"` com `KPI variant="plain"`; o botão usa
  `appearance="soft" tone="brand"`); três peças translúcidas sobre a caixa cinza reprovavam no contraste (foram para o
  `Card variant="outline"`); o "hoje" do `Calendar` do exemplo é fixo, para a montagem não mudar a cada dia.

---

## [0.57.0] — 2026-11-05

**Não saiu sozinha**: foi publicada dentro da 0.59.0, em 06/11/2026.

**As tabelas com linha, o cabeçalho preso à página, o degradê permitido e cinco consertos do site** (05/11/2026). O primeiro
lote feito em sessões paralelas — a navegação do site e as tabelas —, juntado na branch `claude/lote-paralelo`; cada
mudança aprovada pelo Victor olhando a imagem.

### Acrescentado

- **A linha entre as fileiras (MNT-38): `dividers` na `Table` e na `DataGrid`** (web) — a moldura de sempre e uma linha
  clara entre as fileiras do corpo, menos depois da última (a forma "A" da bancada, *"Pode, sem a Ember"*). A linha é o
  texto a 10%, a mesma do cartão de contorno; a borda de baixo da célula já existia, transparente, e só ganha cor — nenhuma
  medida muda. Exceção nomeada ao sem linha (ADR-0072), só quando o app escolhe; a Ember fica sem ela; sem efeito no
  arranjo `rows`.
- **`dividers` na `Table` do nativo** — as fileiras ficam juntas num cartão só, com a faixa clara entre elas (*"Pode, um
  cartão só"*). Na Ember, nada muda.
- **O cabeçalho preso à página (S-10, o MNT-40): `stickyHeader="page"` na `DataGrid`** — o cabeçalho anda com a página e
  encosta embaixo do que fica parado no topo dela (a barra do `AppShell`, o cabeçalho do site), sem caixa de rolagem
  própria: uma rolagem só. Valor novo (*"Pode, valor novo"*): o `stickyHeader` de sempre continua a caixa com teto.

### Mudado

- **O degradê é permitido** ([ADR-0091](decisions/0091-o-degrade-e-permitido.md), ordem do Victor: *"faça como se ela nem
  existisse ... como vamos virar UDS se não aceitamos?"*). A regra "sem gradientes" (ADR-0007) saiu de tudo: o `CLAUDE.md`,
  o contrato, o guia para assistentes, as páginas do site (a Design principles passa de dez a nove regras) e a trava do
  check 4 do `validate.py`. As três "exceções" (a escolha de cor, o `brand-gradient`, a caixa empilhada) continuam como
  peças, sem o rótulo.

### Site

- **O filtro da lateral filtra (S-01).** Em Patterns, Releases e Tokens, o item ficava marcado e a lista não mudava; agora
  a lista mostra só o escolhido.
- **O "View as Markdown" abre o texto da página (S-03).** O endereço publicado não tem `.html`, e o menu reabria a própria
  página; agora o `.md` sai do caminho. As 82 páginas que tinham o menu sem o arquivo ganharam o `.md`, e o "Copy Markdown"
  da Health passou a copiar.
- **A lateral abre no item atual (S-07)** e guarda a rolagem entre as páginas da mesma área.
- **Os links para fora do site abrem em página nova (S-08)** — o GitHub do topo, o "Open source on GitHub" do Início, o
  rodapé e os cartões de ajuda —, e o leitor de tela ouve "Opens in a new tab".
- **O topo único (S-09).** O Início usa o mesmo topo das outras páginas.
- As tabelas dos exemplos ganharam a bancada `apps/keyboard-probe/tabelas.html`.

### Ferramentas

- **`AUREA_PORTA`** no `playwright.config.ts` — cada cópia de trabalho escolhe a sua porta (padrão 8123, a da CI). Com
  sessões em paralelo, os testes de uma pasta mediam o site de OUTRA (`reuseExistingServer` na mesma porta).

---

## [0.56.0] — 2026-11-04

✅ **Publicada em 05/11/2026, por volta das 12:43 (Brasília, medido no npm), pelo terminal do Victor, da junção do pedido #116.**
Leva a 0.55.0 junto.

**O alto contraste e o texto grande no app inteiro** (04/11/2026, o MNT-30 — o 0-D e o 0-E do bloco 3,
[ADR-0090](decisions/0090-o-alto-contraste-e-o-texto-grande-no-app.md)). Até aqui, os dois modos só existiam dentro do
`DependencyGraph`. A referência não tem nenhum dos dois: são peça nossa. O Victor escolheu no esboço do FigCraft (o
contraste "C", o texto "B"), aprovou na bancada com as peças de verdade (*"Aprovo"*) e decidiu que a Ember recebe os dois
(*"Sim, recebe"*). Na web; o nativo vem no lote seguinte.

### Acrescentado

- **`AppShell highContrast`** e **`AppShell textSize="lg"`** — os nomes que o `DependencyGraph` já usava. Marcam a caixa do
  shell e a raiz da página (`data-contrast="high"`, `data-text="lg"`), porque menus, janelas e avisos abrem fora dele; ao
  sair, a raiz volta ao que era.
- **`data-contrast="high"`** em qualquer contêiner: o contorno de 3:1 nos campos, as marcas dos controles na tinta e o foco
  do campo no `--focus-strong` (o mesmo do "aumentar contraste" do sistema), e mais: o texto de apoio a 80% do texto, o
  contorno no cartão, o link sempre sublinhado e o contorno do botão, por dentro. As linhas que só ele acende são exceção
  nomeada à ADR-0072.
- **`data-text="lg"`** em qualquer contêiner, e o grupo de tokens **`textSize.lg`**: cada degrau da letra sobe 2 (do
  `--text-xs` ao `--text-2xl`; o corpo vai de 14 a 16) e o `--control-h-md` vai ao `--target-min` (44 em toda densidade).
- Sem os atributos, nada muda, em nenhuma marca.

### Site

- A página Accessibility diz os dois modos e como ligar.

---

## [0.55.0] — 2026-11-04

**Não saiu sozinha**: foi publicada dentro da 0.56.0, em 05/11/2026.

**O botão dividido com o menu aberto e o menu da referência** (04/11/2026). O Victor achou no site: ao abrir o menu do "Copy
Markdown", a ponta da setinha ficava reta (*"quando clico botão fica quadrado"*), e mandou pegar o código da referência
(*"vá até eles e pegue o código"*). Aprovado olhando a peça rodando (*"Pode"*). Na web.

### Corrigido

- **`ButtonGroup`** — arredonda o primeiro e o último BOTÃO, e não o primeiro e o último filho: com um menu aberto, o motor do
  menu põe marcadores de foco invisíveis ao lado do gatilho, e a setinha de um botão dividido perdia a ponta redonda e a linha
  do meio. Vale também para o `ToggleGroup`.
- **O anel de foco da Aurea Ember no escuro** — era um âmbar claro (`oklch(0.85 0.14 60)`), só dela, e destoava do laranja da
  marca no botão, no visto e na alça; agora é o laranja dela (`oklch(0.72 0.19 48)`, o mesmo do `--primary`), como nas outras
  marcas, em toda peça com foco, na web e no nativo. O Victor achou no campo do Início e aprovou na bancada (*"Pode"*). No
  claro, nada muda.
- **O link da Aurea Ember** — a varredura das 13 marcas achou que ele herdava o amarelo da Gold: no escuro, o próprio
  amarelo; no claro, um amarelo escurecido de antes de 18/10/2026. Agora é o laranja do botão nos dois temas
  (`oklch(0.72 0.19 48)` no escuro; `#f76500` no claro), como no sistema de origem da Ember — conferido na base dele, sem a
  preferência de aparência por cima. E o anel de foco da Ember CLARA passa a ser o `#ff6600` da origem (era o laranja escuro
  `oklch(0.52 0.17 45)`). No claro, o link mede 3,08:1 e o anel 2,94:1 no cartão branco: a exceção consciente do Victor,
  como o foco amarelo dos campos da Gold. Escolhido olhando a imagem (a "A" no escuro, *"Como na origem"* no claro). Web e
  nativo.
- **O foco dos campos do nativo** (`Input`, `InputGroup`, `SearchField`, `NumberField`) — a borda de foco tinha 1, e no
  navegador (`react-native-web`, o site inclusive) o anel da web saía por fora dela: duas linhas. Agora a borda tem a
  largura do anel da web (`focusWidth`, 2), o recheio desconta o que ela engrossou (o texto não anda), e no navegador o anel
  da web sai (`semAnelDaWeb`). Na Ember, a cor é o `focusStrong` dela, como na web (antes, o primário: na Ember clara saía o
  laranja do botão onde a web tinha o escuro). Medido nas 13 marcas e nos dois temas: o campo com foco sai igual na web e no
  nativo. Escolhido pelo Victor olhando a imagem (*"B, 2 pixels"*, *"Sim, segue a web"*).
- **O teste do `DatePicker` no Firefox** (só teste) — rolava até o exemplo com a rolagem suave do site e clicava no meio do
  caminho; reprovava 2 de 3 vezes aqui, e reprovou na CI do pedido #114. Agora rola de uma vez e espera a peça acender.

### Acrescentado

- **`DropdownMenu align`** (`"start"`, `"center"` — o padrão — ou `"end"`): por onde o menu se alinha ao gatilho; `"end"`
  encosta a ponta do menu na ponta do botão, como no botão dividido.
- **`description` e `trailingIcon` no item do menu** (`DropdownMenu`, `ContextMenu` e os itens de link): a explicação numa
  linha embaixo do nome, na letra pequena e na cor de apoio, e um ícone na ponta (o `arrow-square-out` diz que o link abre
  outro site) — a anatomia do item da referência. Sem os dois, o item sai igual a antes. O leitor de tela ouve o NOME só com
  o rótulo e a explicação à parte (`aria-labelledby` e `aria-describedby`), como na referência; a primeira versão lia os dois
  colados, e a suíte do fim do lote pegou.

### Site

- O menu do "Copy Markdown" no jeito da referência: alinhado à ponta, cada item com a explicação, o "abre fora" na ponta dos
  que abrem outro site; e a sombra do grupo com o canto da cápsula (ela desenhava um retângulo atrás do botão).

---

## [0.54.1] — 2026-11-03

✅ **Publicada em 03/11/2026, por volta das 21:13 (Brasília, medido no npm), pelo terminal do Victor, da junção do pedido #113.**

**Os consertos do site B que o Victor achou no ar** (03/11/2026), cada um aprovado olhando a imagem — o de hoje e a proposta,
na página de verdade. Só a busca grande muda numa peça; o resto é do site.

### Mudado

- **`CommandPalette size="lg"`** — o campo da busca grande passa de 64 para **52** de altura, como o da referência (o Victor:
  *"o campo do buscar está muito alto"*). A janela, os filtros, os itens e a prévia não mudam.

### Site

- **A setinha do "Copy Markdown"** sai do mesmo tamanho do botão ao lado: a parte viva punha o tamanho pequeno fixo (32 ao
  lado de 36).
- **A lateral não sobe no fim da página**: ela gruda no topo, mas o `AppShell` acaba antes do rodapé, e no fim ela era
  empurrada para trás da barra de cima. Agora o topo fica parado e ela encolhe por baixo até a linha do conteúdo, com a
  lista rolando por dentro (`site-b/js/_lateral.js`; a peça não muda).
- **A busca do site**: no "All", sem nada escrito, saem só as sugestões — as 6 páginas das áreas e as 5 primeiras de
  Getting Started (eram as 520); o resto aparece ao digitar ou ao escolher a aba.
- **As laterais de Recipes e Hooks** no padrão de Components: "All Recipes" e "All Hooks" sozinhos no alto, e um grupo
  numerado com o ícone, que abre e fecha; sai o "On this page" repetido; os nomes do Hooks na letra do texto.

---

✅ **Publicada em 03/11/2026, por volta das 12:35 (Brasília), pelo terminal do Victor, da junção do pedido #112** (*"publicar:
os 7 em 0.54.0"*). Leva a 0.53.0 e a 0.52.1, que não saíram sozinhas.

## [0.54.0] — 2026-11-02

**As peças que as páginas do site B pediram**, cada uma aprovada pelo Victor olhando a imagem (01/11/2026, os itens 1 a 10 e
os grupos D-1 a D-7.7), construídas em 02/11/2026 (*"pode começar a fazer todas agora"*). Todas são VARIAÇÃO: sem a prop
nova, a peça sai igual a antes. Valem em todas as marcas, a Aurea Ember inclusive, quando o app as escolhe (*"Sim, como as
outras"*, 02/11/2026). Só na web.

### ⚠ Pode quebrar a compilação

- **A frase nova `copy` no `AureaStrings`** ("Copy"; em português, "Copiar"): o "Copy" escrito da cabeça do `CodeBlock`.
  Quem monta a tabela de frases inteira à mão (sem partir do `defaultStrings` ou do `ptBR`) precisa acrescentá-la.
- **As frases novas `codeBlockExpand` e `codeBlockCollapse` no `AureaStrings`** ("Expand code" e "Collapse code"; em
  português, "Expandir código" e "Recolher código"): o botão da caixa empilhada do `CodeBlock`. Mesma observação.

### Acrescentado

- **`RadioGroup variant="card"`** — o cartão de escolha (o mesmo nome do nativo): cada opção é um cartão inteiro; o
  escolhido SOBE 4 com a `--shadow-lg` e a cor da aba escolhida; o foco é o do cartão. **`indicatorPlacement="none"`** tira
  a bolinha, só no cartão. (Item 1.)
- **`Checkbox variant="pill"`** — a cápsula em volta (o alvo inteiro), de 44 ou, com `size` sm/md, de 36; **`tone="success"`**
  pinta a marcada de "feito" (o verde a 18%, a letra e a caixa no `--success-400`). (Item 4.)
- **`Stepper variant="path"`** — o caminho que escolhe: bolinhas de 50 num trilho de 8, a escolhida invertida e de 56, as
  pontas que não clicam (`startContent`, `endContent`); estreito, 4 por linha. **`variant="bar"`** — a barra em partes: cada
  etapa é uma parte de 12, o link (`items[].href`) ou o botão dela, verde quando feita; `startContent` antes e
  `endContent` depois (a contagem, anunciada). (Item 5 e D-1.)
- **`SegmentedControl`**: **`items[].icon`** (o escolhido troca sozinho para a forma cheia), **`size="2xl"`** (segmento de
  48, ícone 20, letra 16), **`wrap`** (quebra linha, o trilho com canto 22) e **`orientation="vertical"`**. (Itens 3 e 8.)
- **`CodeBlock previewLayout="stacked"`**, web — a caixa de exemplo com a peça em cima e o código embaixo, sem as abas,
  nas medidas da referência (a peça em 350, recolhido em 150); mais de 5 linhas, o código vem recolhido num degradê com o
  "Expand code" (o `aurea.js` abre no HTML puro, por `data-aurea-code-expand`). O degradê é a 3ª exceção à regra sem
  gradiente, só nessa regra ([ADR-0089](decisions/0089-a-caixa-de-exemplo-empilhada.md)). O padrão (`"tabs"`) não muda.
  Aprovado na bancada funcional (*"preciso que seja fiel a referencia"*, *"Com degradê"*, 02/11/2026). Todos os exemplos
  do site passam a usá-la, com o código como arquivo inteiro (o `import` e a função).
- **`Table striped`**, web — as linhas ímpares do corpo com fundo (o texto a 6%), nos dois arranjos; no `rows`, a linha
  com fundo leva o canto de 16. É fundo, não linha. Aprovado pela imagem (*"B, como o desenho"*, 02/11/2026). As tabelas
  do site passam a usá-lo.
- **`Card fill="brand"`**, web — o cartão pintado no amarelo da marca, com a tinta por cima (o título, o texto de apoio e o
  que lê a cor do cartão passam a ser a tinta); o traço do `accent` some e, no clicável, o amarelo fica ao passar o mouse.
  Na Aurea Ember, o cartão fica comum (*"Ember no cartão comum"*: no claro, o branco no laranja media 3,08:1).
  Aprovado pela imagem (*"B, como o desenho"*, 02/11/2026). A Styling do site usa no "1 Props" e no "your CSS… wins".
- **`Alert appearance="soft"`**, web — o fundo da cor do estado a 14%, sem a sombra do cartão, o corpo a 16 na cor do
  texto e o título em negrito na cor do estado. O padrão (`"card"`) não muda. Na Aurea Ember, o `soft` continua o cartão (*"Ember no
  cartão"*: no claro, o título de atenção dela no fundo do tom media 4,23:1). Aprovado pela imagem (*"B, como o
  desenho"*, 02/11/2026). Os avisos do site passam a usá-lo.
- **`SegmentedControl selectedStyle="emphasis"`**, web e nativo — o sétimo estilo do segmento aceso: a cápsula erguida
  com a letra do destaque (o amarelo no escuro, a cor do texto no claro) e sem o fio de baixo. Aprovado pela imagem
  (*"C"*, 02/11/2026). As chaves do site passam a usá-lo.
- **`CodeBlock filename`** — a cabeça do arquivo, de 52: o nome em mono e, com `copyable`, o "Copy" escrito (o botão
  secundário, com o ícone antes); o bloco vira o cartão e a linha longa desce. (Item 6.)
- **`CommandPalette size="lg"`** — a busca grande: a janela de 1024, o campo de 64 com o "Esc" dentro, **`filters`**, o
  título do grupo com a contagem, o item de 50 com o ícone num círculo tingido (**`items[].tone`**) e a
  **`items[].description`**, o "↵" na linha ativa, **`preview`** (some abaixo de 1240) e **`footer`**. A busca do site passa
  a usá-la. (Item 2 e D-2.)
- **`NavList size="lg"`** — a lista do menu do celular: linha de 56, o ícone num círculo tingido (**`items[].tone`**);
  **`items[].current`** marca a linha atual e **`currentLabel`** é o selo dela no lugar da seta. (Item 10.)
- **`Toggle` e `ToggleGroup` `size="xl"`** — o botão de 50. (Item 10.)
- **`Toggle area`** (`true` ou `"pill"`) — o toggle que é uma ÁREA em volta de um bloco: sem fundo (`variant="ghost"`; o
  amarelo a 18% com o mouse, 42% ligado) ou com o fundo cinza (o amarelo cheio ligado). (D-3, D-5, D-6.)
- **O atributo `data-contained`** num contêiner: a janela, a gaveta e o aviso de dentro se prendem a ele, em vez da janela do
  navegador (no React, com o `portalContainer` do `AureaProvider`). (D-4.)
- **`Accordion orientation="horizontal"`** — o acordeão de lado: os itens em pé, o aberto toma a linha; um sempre aberto;
  estreito, vira o de pé. (D-7.1.)
- **`KPI variant="brand"`** (o cartão amarelo) e **`bars`** / **`defaultBar`** — as barras embaixo do número, cada uma um
  botão; a escolhida diz o nome e o valor (no amarelo, branca). Na página sem React, o `aurea.js` escolhe. (D-7.3.)
- **`Table variant="rows"`** — as linhas em cápsula, a marcada (`data-selected`) no amarelo a 14%. (D-7.6.)
- **`Toolbar tone="brand"`** — a barra amarela da seleção em lote, com os botões brancos. (D-7.7.)

### Corrigido

- **`Chart` do nativo** — o desenho com nome se anuncia como imagem (`accessibilityRole="image"`): no navegador ele era
  uma caixa genérica com nome, que o leitor de tela podia calar. Na tela, nada muda.

### Site

- As páginas do site B passam a morar em `apps/catalog/site-b/` (o desenho, o arranjo e o comportamento de cada uma), para
  serem construídas em paralelo; a busca grande, com a descrição e o ícone de cada página no índice.

## [0.53.0] — 2026-11-01

**Não saiu sozinha**: foi publicada dentro da 0.54.0, em 03/11/2026.

**O que a página All Components do site B pediu às peças e aos tokens**, cada mudança aprovada pelo Victor olhando a imagem
(01/11/2026). Tudo só acrescenta, menos a sombra pequena no escuro, que muda a aparência de quem a usa. Leva junto a 0.52.1,
que não saiu sozinha.

### Adicionado

- **`Card lift`** — variação nova do cartão clicável (`variant="interactive"`): ao passar o mouse ele SOBE 4 (`--space-1`),
  fica na cor do cartão e ganha a `--shadow-md`, em vez de trocar o fundo; parado para quem pede menos movimento. Nos outros
  cartões, não faz nada. Só na web (é o passar do mouse). O item 7 da bancada (a sombra "A", a da Aurea).
- **`EmptyState framed`** — variação nova na web: o ícone dentro da moldura redonda de 64 (`--space-16`), a mesma do
  `EmptyState` do nativo (R-15), com o fundo e a cor dele (`muted`). Sem ela, o ícone continua solto. O item 9 da bancada.

### Mudado

- **A sombra pequena (`--shadow-sm`) aparece no escuro** (*"B, em toda peça"*): no escuro ela passa a ser uma camada, 1px
  para baixo, 3 de desfoque, preto a 45% — a do desenho aprovado; no claro continua a de antes (três camadas a 4–6%). Muda
  toda peça que a usa no escuro: a cápsula escolhida das abas e dos segmentos, o item atual da lateral, o campo e o acordeão
  de superfície. Web e nativo. **Na Aurea Ember também** (o Victor: *"adicione sombra na ember também"*): é a terceira
  exceção ao congelamento dela, e a única mudança — 3 peças, só no escuro, contadas no `ember-congelada.spec.ts`. A descrição da `shadow-sm` deixa de dizer que no escuro ela "quase não aparece, de
  propósito" (ADR-0059).
- **O nativo lê sombra por tema**: o gerador de tokens recusava sombra que muda com o tema; agora ele emite
  `themeShadowLayers` (de `@aurea-uds/tokens/native`), e o `resolverTokens` põe as camadas do tema por cima das do `base`
  (`t.shadowLayers.shadowSm` e `t.shadow.shadowSm` no escuro são as do escuro).

### ⚠ Pode quebrar a compilação

- **`themes` de `@aurea-uds/tokens/native`**: o tipo de cada valor passa a incluir `AureaShadow` (o escuro tem a
  `shadowSm`). Código que lia os valores do tema como só cor ou número precisa tratar a sombra.

Quem cobra: `tests/unit/site-b-componentes.test.tsx` — a classe e a regra do `lift`, a moldura do `framed` e a sombra do escuro
no DTCG e no `resolverTokens` (sem cada mudança, reprovam seis dos sete).

---

## [0.52.1] — 2026-11-01

✅ **Não sai sozinha: vai dentro da `0.53.0`.**

**O que a moldura do site B pediu às peças**, cada mudança aprovada pelo Victor olhando a imagem do antes e do depois
(01/11/2026). Só na web.

### Consertado

- **O arranjo de documentação com a pílula, de 768 a 1023**: a lateral é coluna nessa faixa e encostava na borda da tela,
  com a cápsula a 16. Agora as colunas ficam a 16 das bordas de 768 para cima (era de 1024), e o texto começa a 28 da
  lateral.
- **`DataList`**: a palavra que não cabe (um nome de código longo, como `window.Aurea.setTheme`) saía da célula, e numa
  coluna estreita a página rolava de lado. Agora ela quebra dentro da célula (`overflow-wrap:anywhere`).

### Adicionado

- **`SegmentedControl size="lg"` e `size="xl"`** — variação nova: a cápsula de 44, com os segmentos de 36 (o
  `--control-h-md`), e a de 48, com os de 40 (o `--control-h-lg`) — as duas chaves do site B, que o site esticava à força.
  O `sm` (34) e o `md` (40) não mudam. A referência não tem tamanho nessa peça.

Quem cobra: `tests/visual/site-b-pecas.spec.ts` — os quatro tamanhos (sem as classes `segmented-lg` e `segmented-xl`, os
dois saem com 40), a lateral a 16 a 768 (com a regra só de 1024, ela fica em 0) e a `DataList` numa coluna de 220 (sem o
`overflow-wrap`, a célula transborda); e a trava de geometria (`geometry.spec.ts`), que conta o `lg` e o `xl` como grupos à
parte.

---

## [0.52.0] — 2026-10-31

✅ **Publicada em 31/10/2026, por volta das 21:53 (Brasília, medido no npm), pelo terminal do Victor, da junção do pedido
#110** (o #109, as peças, foi juntado antes). **As peças do site B** ([ADR-0088](decisions/0088-o-site-b.md)): o que a página Introduction do desenho aprovado pediu às
peças, aprovado pelo Victor na bancada da página inteira (*"pode"*, 31/10/2026). Tudo só acrescenta; sem as props novas,
nada muda. Só na web. Junto, os consertos da auditoria de segurança de 31/10/2026 (*"Junto da 0.52.0"*).

### Adicionado

- **`AppShell topbarVariant="pill"`** (o tipo recusava a `pill`) e **`AppShell topbarBlurred`**: a barra de cima é a
  cápsula de 64 a 14 do alto, da largura do bloco; no `layout="docs"` as colunas encostam no bloco com 28 de vão, a
  lateral, o texto e o índice começam a 96 (14 + 64 + 18), o índice tem 236 e a altura do que mostra, e a lateral vai até
  16 do pé da tela. Fora do arranjo de documentação, a cápsula vai de ponta a ponta. O `topbarBlurred` é o `blurred` do
  `Header`.
- **`Header blurred` na `pill`** (era só na `flush`), e o `maxWidth` da `pill` faz a própria cápsula ter a largura do
  `Container`, em vez de abraçar o conteúdo.
- **`TableOfContents progress`** — o anel de leitura no lugar do ícone do nome: quanto da página já rolou, no anel e em
  número na ponta da linha (fora do leitor de tela, que já ouve a seção atual pelo `aria-current`); no HTML puro quem
  escreve é o `aurea.js`. E **`indicator="segment"`**, o item atual na cápsula levantada, como o da `Sidebar` (o padrão,
  `"line"`, é o traço de sempre).
- **`Accordion indicator="plus"`** — o "+" numa bolinha de 32, que gira e vira o "×" amarelo quando abre — e
  **`size="lg"`**, a linha de 60 com a letra do texto (16), a 22 da borda: as perguntas do site.

### Mudado

- **O grupo que dobra da `Sidebar`**: a seta vai para a ponta do nome, e os itens ficam um passo (28) para dentro; a lista
  leva a classe `sidebar-group-list`. Na página sem React, o `aurea.js` abre e fecha o grupo e vira a seta.

### Consertado — a auditoria de segurança de 31/10/2026

- **`CodeBlock`**: a língua `"constructor"` ou `"__proto__"` (a que vem da cerca de um texto em markdown) achava a função
  do `Object.prototype` na tabela das línguas, e o realce lançava no meio da renderização — a tela caía, no servidor e no
  cliente. Agora só vale a língua que é chave da tabela; a outra mostra o texto puro, como qualquer língua desconhecida.
- **`ColorSwatch`** (e o `ColorPicker`, que passa as amostras por ele): o texto da cor ia cru para a variável do estilo, e
  no HTML do servidor um `;` abria regras novas (cobrir a tela, buscar imagem de outro endereço). Agora só entra cor —
  hex, nome, as funções de cor do CSS e `var(--token)`, tudo o que a ficha promete; com `;`, chaves, barra invertida,
  aspas, comentário ou outra função (`url(`), a variável não se escreve, e a amostra fica sem cor, com o nome.
- **`DataGrid`**: um link com `?sort=constructor` ou `f.constructor=x` (pelo `gridStateFromParams`) derrubava o motor da
  tabela. Agora o nome que é do `Object.prototype` e não é coluna declarada sai do estado que o motor recebe; a coluna
  que se chama mesmo assim continua valendo.
- **O reforço da mesma causa**: as outras tabelas de nomes das peças (os estados dos agentes, as frases dos estados, o
  ícone do aviso e do `Alert`, o traço do `.drawio` do `DependencyGraph`) só leem a chave que é delas.

Quem cobra: `tests/unit/site-b-pecas.test.tsx` e `tests/visual/site-b-pecas.spec.ts` (com as peças e a folha da 0.51.0,
reprovam 9 dos 11 e os 2); e `tests/unit/seguranca-tabelas-e-cor.test.tsx` (com o código de antes, reprovam 15 dos 28).

---

## [0.51.0] — 2026-10-30

✅ **Publicada em 30/10/2026, entre 18:20 e 18:23 (Brasília, medido no npm), pelo terminal do Victor, da junção do pedido
#108.** **A ponta da barra de cima** (MNT-37, de um app da web): o `AppShell` passa a ter o encaixe da outra ponta da barra, longe
da marca e do título — onde fica a chave de tema, o sino, a conta. Só na web.

### Adicionado

- **`AppShell topbarActions`** — o `actions` do `Header`, repassado. No `layout="sidebar"` (a lateral até o topo), o que o
  app passava em `topbar` ficava todo à esquerda, colado no botão de recolher (a barra do conteúdo alinha pelo começo, desde
  a 0.42.0), e a chave de tema não tinha como ir para o canto: o shell não repassava o encaixe da ponta. Agora ela vai no
  `topbarActions` e encosta no fim da barra (a 20 da borda, na linha do título; da direita para a esquerda, no começo). Só
  com o `topbarActions`, a barra do conteúdo também aparece. No arranjo de sempre e no `"docs"`, a ponta vem depois do
  `topbar` (no `"docs"`, o botão da gaveta continua o último). A [ADR-0080](decisions/0080-a-lateral-ate-o-topo.md) já
  dizia "as ações podem ir para a direita"; faltava o encaixe. Quem cobra: `tests/unit/appshell-ponta-da-barra.test.tsx`
  e `tests/visual/appshell-ponta-da-barra.spec.ts`.

### Corrigido

- **O exemplo "A bar over the content alone" do site** mostrava a busca no `topbar`, e só a desenhava na ponta com um
  empurrão escrito no exemplo; quem copiasse o código teria a busca colada no título. Agora ela vai no `topbarActions`.

---

## [0.50.0] — 2026-10-29

✅ **Publicada em 30/10/2026, entre 10:02 e 10:09 (Brasília, medido no npm), pelo terminal do Victor, da junção do pedido
#106.** **A lateral de contraste** (MNT-36, de um app da web): uma lateral escura nas duas telas —
escura na página clara e mais escura que a página na escura —, a forma "A, escura neutra" que o Victor escolheu na bancada
das 13 marcas ([ADR-0087](decisions/0087-a-lateral-de-contraste.md)). Só na web.

### Adicionado

- **`Sidebar contrast`** e **`AppShell sidebarContrast`** (que repassa à lateral de navegação). A lateral traz o tema escuro
  por dentro, como o `Card variant="contrast"`: a letra, os ícones e o item atual saem do escuro da marca. Só o fundo segue
  a página: na clara, o cartão do escuro; na escura, a página do escuro misturada com preto. A página que conta é a do
  ancestral — uma faixa escura numa página clara conta como escura. Vale em todo arranjo: a flutuante, a de canto reto
  (`variant="flush"`), a trilha e o painel; a sem caixa (`plain`) pinta o fundo quando é de contraste.
- **Os tokens `sidebar-contrast`, `sidebar-contrast-accent`, `sidebar-contrast-foreground` e `sidebar-contrast-muted`, só
  na marca Ember**, nos dois temas: as cores medidas do app onde a Ember nasceu (a paleta dela é a única fechada a mudança
  de cor). Nas outras marcas o token não existe, e a lateral faz a conta.

---

## [0.49.1] — 2026-10-29

✅ **Publicada em 29/10/2026, entre 22:28 e 22:35 (Brasília, medido no npm), pelo terminal do Victor, da junção do pedido
#105.** **Dois encaixes do nativo e uma ficha** (achados do app, E17, E18 e E19): o botão de largura
inteira com a altura do tamanho, o título do `Header` que encolhe, e a ficha que diz para que serve o tom `link`. O
conserto dos dois encaixes é o que a referência do celular faz.

### ⚠ Muda a aparência

- **O `Button` do nativo com `fullWidth` muda de altura** (E18): passa a ter a do tamanho — `sm` 40, `md` 48, `lg` 56
  (`xs` 32, `xl` 64) —, e não mais 44 em todos. As telas com botão de largura inteira mudam de altura; o alvo de toque
  continua com o mínimo de 44.

### Corrigido

- **`Button` do nativo, `fullWidth`: a altura do tamanho valia só no botão comum** (E18). A caixa ganhava `flex: 1` dentro
  do alvo de toque, e numa coluna isso zera a base: ela ficava com a altura do alvo. Agora só a largura muda, como diz a
  ficha.
- **`Header` do nativo: o `brand` encolhe, e as ações não** (E17). Com um título comprido numa tela estreita, a ação da
  direita saía da tela (medido no navegador: de 41 a 97 além da borda). Agora o título de uma linha termina em reticências e as ações
  ficam do tamanho delas; com espaço sobrando, nada muda. Na web, a barra quebra em duas linhas abaixo de 1024, e não tinha
  o defeito.
- **A ficha do tom `link` dizia o contrário da paleta da 1.0** (E19) — no `Text`, no `Heading`, no `Paragraph` e no
  `Code`: ainda dizia que o `link` era "o amarelo feito para texto" e que o `primary` quase sumia no claro. Desde a 0.45.0,
  o `link` é só para link de verdade (o marca-texto no claro, o amarelo sublinhado no escuro), e o destaque que não é link
  é o `primary`.

## [0.49.0] — 2026-10-29

✅ **Publicada em 29/10/2026, entre 14:40 e 14:50 (Brasília, medido no npm), pelo terminal do Victor, da junção do pedido
#104.** **O mapa desmarca** (MNT-35, o app de rede): com um nó escolhido, clicar na área vazia do
desenho ou apertar Esc dentro do mapa desmarca, no modo de leitura e no de arrumar — como a referência faz numa lista. O
"nada escolhido" chega pelo MESMO `onSelect`, com `null` (a escolha do Victor, 29/10/2026: *"A: onSelect(null)"*).

### ⚠ Pode quebrar a compilação

- **O `onSelect` do `DependencyGraph` passa a receber `string | null`**: `null` quando a pessoa desmarca. Quem passa uma
  função que só aceita texto (`(id: string) => …`, ou o `set` de um `useState<string>()`) compila com erro — é aceitar o
  `null`, como o `selectedId` já aceita.
- **`graphSelectionCleared`**, frase nova no `AureaStrings` ("No node selected" / "Nenhum nó escolhido"): o que o leitor
  de tela ouve quando o mapa desmarca. Quem monta o dicionário inteiro precisa acrescentá-la.

### Corrigido

- **`DependencyGraph`: o clique na área vazia e o Esc desmarcam o nó escolhido** (MNT-35). Antes, só escolher outro nó
  tirava a escolha, e o app não tinha como saber que a pessoa clicou fora. Arrastar para andar pelo mapa não desmarca. O
  Esc que desmarcou para ali (a janela em volta não fecha); sem nada escolhido, ele segue como antes, e o Esc dentro de
  um campo é do campo. No modo de arrumar, a escolha do motor também se apaga, e o `onSelectionChange` recebe a lista
  vazia. O leitor de tela ouve "Nenhum nó escolhido".

## [0.48.0] — 2026-10-28

✅ **Publicada em 29/10/2026, entre 10:42 e 10:48 (Brasília, medido no npm), pelo terminal do Victor, da junção do pedido
#103.** **Os acabamentos** ([ADR-0086](decisions/0086-os-acabamentos.md)): os três que a proposta
de cores deixou de fora, vistos na bancada, nos dois temas e nas treze marcas, e aprovados pelo Victor (*"Pode os três"*,
28/10/2026) — o brilho e o fio como variações que o app escolhe, na web e no nativo, e o menu translúcido como correção do
`blurred`, que não lia.

### Novo

- **`glow`, o brilho** (`Button` e `IconButton`, web e nativo; `ToolbarButton`, só web): embaixo do botão principal, uma sombra difusa na cor dele
  a 40%. O foco continua o anel. Nos outros botões, não desenha nada.
- **`ring`, o fio** (`Button`, `IconButton`, `Badge` e `Chip`, web e nativo; `ToolbarButton`, só web): em volta do fundo suave — o selo que não é
  cheio e o botão `soft` ou de contorno (no nativo, o `outline`) —, o tom a 30%, por dentro; a medida não muda. É linha:
  exceção nomeada à ADR-0072, só quando o app escolhe.
- **`data-glow` e `data-ring` num contêiner** (ou no `<html>`) ligam o acabamento para tudo o que está dentro; a peça com
  a sua prop ganha (`glow={false}`, `ring={false}`).

### ⚠ Muda a aparência

- **O `Header` com `blurred`** passa de transparente à cor do cartão a 72%, com a cor de trás mais viva. Transparente, a
  letra da barra ficava direto sobre o conteúdo que passa por baixo e caía a 1,83:1 (sobre o amarelo, no escuro); agora,
  nunca menos de 9:1. Sem desfoque no navegador, ou com "reduzir transparência" no sistema, o cartão cheio (era a cor
  da página). A página inicial do site usa o `blurred`.

## [0.47.0] — 2026-10-28

✅ **Publicada em 28/10/2026, entre 19:35 e 19:41 (Brasília, medido no npm), pelo terminal do Victor, da junção do pedido
#102.** As cores, passo C — **as treze marcas** ([ADR-0085](decisions/0085-as-treze-marcas.md)): a
`lory` passa a se chamar **Aurea Ember**, e as 11 marcas da paleta da 1.0 entram, oficiais com o sim do Victor (*"As 11"*);
junto, o que a bancada achou e ele decidiu olhando: a `Toolbar` nas medidas da referência, o contador e o ponto da barra de
baixo vermelhos como no nativo, e a Ember com os estilos novos e as marcas dos controles brancas no escuro. Aprovado na
bancada (28/10/2026): *"Aprovo"*. Web e nativo: o nativo recebe as marcas pelo `AureaProvider` (o Victor: *"ele precisa
atualizar e receber também"*).

### ⚠ Muda a aparência

- **A `Toolbar`** tem 4 por dentro e 8 entre os botões, como a barra "colada" da referência (eram 7 e 6, escritos à mão): a
  caixa passa de 50 a 44 de altura.
- **A barra de baixo** (`BottomNav`): o ponto vazio ("tem novidade") é vermelho (`--destructive`), como no nativo — na barra
  inteira da marca (`currentStyle="bar-*"`) ele continua a tinta. E no item atual (`capsule`, `expand`, `circle-bold`) a
  peça só inverte o selo da cor da MARCA (`.badge-primary`): um contador vermelho fica vermelho. Os exemplos do site passam
  o contador vermelho (`variant="danger"`).
- **Na Aurea Ember, no escuro**, a bolinha do `Switch`, a alça do `Slider`, o visto do `Checkbox` e o ponto do `Radio` são
  brancos, como nas outras marcas (eram o quase preto do fundo dela).
- **No escuro, nas marcas**, a letra do escolhido (o segmento aceso, a aba, o item de navegação atual) e o `.eyebrow` são o
  `--primary-emphasis`. Na Aurea Gold ele é o próprio amarelo, e nada muda.

### ⚠ Pode quebrar

- **`data-brand="lory"` deixa de existir: troque por `data-brand="ember"`.** Sem apelido — a ordem do Victor (28/10/2026):
  *"mude 100% lory para ember"*. Um app que continuar com `lory` sai com a Aurea Gold.
- **No nativo, o tipo `AureaTokens` ganhou o campo `brand`** (`AureaBrand | null`). Quem monta um `AureaTokens` à mão (num
  teste, por exemplo) precisa do campo; quem só lê os tokens do provedor não muda nada.

### Acrescentado

- **As 11 marcas da paleta da 1.0:** `data-brand="sun"`, `honey`, `orange`, `magenta`, `violet`, `indigo`, `cobalt`,
  `cyan`, `turquoise`, `emerald` e `lime`, com os valores da proposta de cores do Victor. Os neutros são os da Aurea; cada
  marca redefine o primário e o que nasce dele (o link, o foco, o controle escolhido, a lateral, a seleção, o acento e a
  ponta do degradê do `brand-gradient`). A Aurea Orange troca o aviso pela cor do mel.
- **A Aurea Ember recebe os estilos novos** (`pressedStyle`, `selectedStyle`, a `variant` da `Timeline` e o `currentStyle`),
  como as outras marcas — muda o item 7 da [ADR-0084](decisions/0084-os-estilos-novos-e-as-duas-excecoes.md). O padrão
  dela, sem estilo escolhido, continua o de antes.
- **O site:** o botão "Theme" lista as 13 marcas (Gold, Ember, Sun…), e a página de marcas (Theming) mostra a tabela delas.
  As páginas do nativo seguem a marca escolhida.
- **No nativo, as marcas:** `brand` no `AureaProvider` (`"ember"` ou uma das 11), o tipo `AureaBrand`, e o quarto argumento
  do `resolverTokens(theme, density, fontFamilies?, brand?)`. Os tokens saem do mesmo arquivo DTCG: o gerador emite o que
  cada marca muda sobre cada tema — inclusive os tokens do tema que dependem do primário, que no CSS o `var()` resolve
  sozinho. O cartão de contraste mantém a marca; a folha de estilo memoizada passou a ter a marca na chave.

### Corrigido

- **O selo cheio da marca** (`Badge` primário sólido) nas marcas: saía no acento (a letra escura no grafite, 1,12:1 na Sun
  do claro). É o botão cheio em toda marca; a letra do selo de contorno da marca também segue a da Gold.

### Para quem cuida do repositório

- **O nome `lory` saiu de todo o código** (tokens, core, site, bancos e testes); a prova e a referência dela passaram a
  `tests/visual/ember-congelada.spec.ts` e `ember-0.44.0.json`. O `tests/unit/marcas-passo-c.test.tsx` reprova se o nome
  voltar aos tokens ou ao core.
- **Provas novas:** `tests/visual/marcas-passo-c.spec.ts` (o axe nos dois bancos das cores, nas 13 marcas e nos dois
  temas — achou os três defeitos de contraste desta versão), `tests/unit/marcas-passo-c.test.tsx` (os nomes, o primário,
  o apelido, e que o core não escreve regra nova para "qualquer marca"), `tests/visual/toolbar-medidas.spec.ts` e
  `tests/visual/contador-vermelho.spec.ts`. O `ember-congelada.spec.ts` prova a Ember contra a 0.44.0, e aceita só as
  marcas brancas do escuro.
- **Achado e deixado para um lote próprio** (decisão do Victor): no escuro, o nome dentro da célula "atenção" do painel de
  saúde mede 2,41:1 — já na 0.46.0, igual em todas as marcas.

---

## [0.46.0] — 2026-10-27

✅ **Publicada em 28/10/2026, entre 09:55 e 10:02 (Brasília, medido no npm), pelo terminal do Victor, da junção do pedido
#101.** As cores, passo B — **os estilos novos** ([ADR-0084](decisions/0084-os-estilos-novos-e-as-duas-excecoes.md)):
as variações que o Victor aprovou em 26/10/2026, todas para construir — o botão ligado, o segmento aceso, a linha do tempo e
o item atual da barra de baixo —, e a barra de baixo na mesma altura em todos os formatos. Aprovado na bancada (27/10/2026):
*"Aprovo o passo B e os cinco pontos como estão"*. Web e nativo. O padrão de cada peça não muda; a `lory` fica de fora.

### ⚠ Muda a aparência

- **A barra de baixo** (`BottomNav`) **tem a mesma altura nos nove formatos**: no `circle`, no `circle-raised`, no
  `circle-outline` e no `capsule`, o círculo e a cápsula passam de 32 a 28 de altura e saem 2 da caixa em cima e embaixo; no
  `circle-bold`, o disco perde a altura mínima (56 × 44). As barras medem 54 na web (eram 62 e 58) — o pedido do Victor na
  bancada: *"quero todos da mesma altura do none, subtle, pill, expand"*, e a forma *"B: o círculo e a cápsula com 28"*.
- **A linha do tempo do nativo** (`Timeline`): o trilho passa de `border` a `input`, como a web desde a 0.45.0 — o
  `border` quase não aparecia.

### Acrescentado

- **O botão ligado em três cores:** `pressedStyle` (`brand`, o padrão; `neutral`, o cinza; `contrast`, o grafite) no
  `Toggle`, no `ToggleGroup`, no `Toolbar` e no `ToolbarButton`. Só a web. O cinza ganha o contorno de 3:1 com "aumentar
  contraste".
- **O segmento aceso em seis:** `selectedStyle` no `SegmentedControl` (`current`, o padrão; `neutral`, `contrast`, `brand`,
  `ring` e `dot`). Web e nativo; no nativo, o `current` continua a cápsula amarela.
- **A linha do tempo em cinco:** `variant` na `Timeline` (`default`, o padrão; `ring`, `latest`, `time` e `contrast`). Web e
  nativo.
- **O item atual da barra de baixo em treze:** `currentStyle` no `BottomNav` — `current` (o padrão), `neutral`, `contrast`,
  `brand`, `ring`, `plain`; `brand-white` (reprova a WCAG: o branco no amarelo mede 1,91:1 — aprovado sabendo disso),
  `white-ring` e `brand-gradient` (o degradê); e a barra inteira amarela, `bar-ink`, `bar-ring`, `bar-plain` e `bar-light`.
  Na barra flutuante e na fixa, em todos os formatos. Web e nativo.
- **O atributo de cada estilo** (`data-pressed-style`, `data-segment-style`, `data-timeline-style`, `data-current-style`)
  vale também num contêiner ou no `<html>`, para todos os de dentro; a peça com o seu ganha do contêiner.

### As duas exceções (ADR-0084)

- **O degradê do `brand-gradient`**, a segunda exceção à ADR-0007 (a primeira é a escolha de cor, ADR-0069): só o item atual da
  barra de baixo, só quando o app escolhe. No nativo sem degradê, o amarelo cheio.
- **Os aros dos estilos de aro** (o segmento `ring`, o item `ring`, `white-ring` e `bar-ring`, o ponto `ring`), exceção à
  ADR-0072: sempre uma sombra por dentro, que não muda a medida da peça, e só quando o app escolhe o estilo.

### Para quem cuida do repositório

- **As travas ficaram mais fortes:** o `sem-linha.test` passou a ler também a VARIÁVEL que guarda um anel (o aro escrito
  por variável passava calado) e a sombra por dentro do nativo (só no `aroDoEstilo`); a varredura do navegador descarta só o
  anel, e só dentro de um estilo de aro; o check 4 aceita `gradient(` só na regra do `brand-gradient`.
- **O banco dos estilos** (`apps/keyboard-probe/estilos.html`): as peças em todos os estilos, com a forma e o lugar da barra
  de baixo nos botões de cima. Quem mede: `tests/visual/paleta-passo-b.spec.ts` (com o CSS da 0.45.0, reprovam todos menos o
  da `lory`), `tests/unit/paleta-passo-b.test.tsx` e `tests/unit/native-passo-b.test.tsx`; o `geometry.spec` passou a exigir as
  nove alturas da barra IGUAIS (era um teto por formato).
- **O que a bancada achou, medido antes de mexer:** a linha do tempo `time` descia 20 — era o banco (a caixa esticada), não
  a peça; o "3" solto do selo sumia no `contrast` — era o banco (o contrato é o `<Badge>`, e com ele o selo se lê nos treze).

---

## [0.45.0] — 2026-10-27

✅ **Publicada em 27/10/2026, entre 16:20 e 16:28 (Brasília, medido no npm), pelo terminal do Victor, da junção do pedido
#100.** As cores, passo A — **a paleta da 1.0** ([ADR-0083](decisions/0083-a-paleta-da-1-0.md)): a
proposta de cores que o Victor preparou componente a componente e aprovou família por família (25 e 26/10/2026), e as
quatro decisões da bancada do passo A (27/10/2026): o foco dos campos no amarelo (*"1 C Amarelo"*), o texto de apoio
`#5E5E65` (*"Aprovo o #5E5E65 no texto de apoio."*), o conserto da linha do tempo em todas as marcas e o cartão do escuro
sem borda. Web e nativo. A marca `lory` fica como era.

### ⚠ Muda a aparência

- **Os dois temas mudam de cor** — os neutros, o destaque do claro, o link, as marcas dos controles, o botão ligado, os
  gráficos. Nada muda de medida nem de nome; quem pinta com os tokens recebe as cores novas sozinho.
- **Mudam os valores de tokens publicados**: no claro, `--primary-emphasis`, `--link` e `--link-hover` passam a ser a cor
  do texto (eram o azul `--brand-blue`), e o `--focus` passa ao bronze `#BD7000`; nos dois temas, a tinta
  `--brand-yellow-ink` passa a `#18181B` (era `#242424`), o `--primary-mark` passa à tinta (era o marrom), o
  `--control-selected-foreground` passa ao branco, o `--warning-foreground` passa à tinta, e os `--chart-1` a `--chart-5`
  ganham cinco degraus azuis novos. Os neutros: ver "Mudado".

### Acrescentado

- **Quatro tokens:** `--input-strong` (o contorno de 3:1 dos campos, só com "aumentar contraste"), `--link-mark` (a faixa do
  marca-texto), `--link-underline` (o sublinhado do link) e `--control-thumb` (a bolinha do `Switch` e a alça do `Slider`).
- **"Aumentar contraste" do sistema** (`prefers-contrast: more` na web; "Aumentar contraste" no iOS e "Texto de alto
  contraste" no Android, no nativo): o campo ganha o contorno de 3:1, as marcas dentro dos controles voltam à tinta e o
  foco do campo volta ao grafite. É a única linha que essa preferência acende (a segunda exceção à ADR-0072).
- **O link com marca-texto:** no claro, o link é a cor do texto com a faixa amarela atrás da metade de baixo das letras,
  que cobre a palavra inteira no ponteiro; a variação, o sublinhado amarelo, se pede com `data-link="underline"` no próprio
  link, num contêiner ou no `<html>`. No escuro, o link é o amarelo sublinhado. Vale para o link sem classe, para o
  `Link` e para o texto no tom `link` (no nativo, `Text tone="link"`). A navegação fica de fora: a trilha, os links dentro
  de `<nav>` e o segmento que é link.

### Mudado

- **A base Zinco profundo** (substitui os neutros da ADR-0061): claro — página `#F5F5F5`, cartão branco, texto
  `#09090B`, secundário `#EBEBED`, texto de apoio `#5E5E65`; escuro — página `#09090B`, cartão `#18181B` sem borda, texto
  `#FAFAFA`, secundário `#27272A`, texto de apoio `#A1A1AA`.
- **No claro, o amarelo nunca é letra:** o destaque e o link são a cor do texto; o escolhido (a aba, o segmento aceso, o
  item de navegação atual, o `.eyebrow`) tem a letra do texto, com o fio amarelo de baixo; no nativo, o mesmo no
  escolhido e no `Text tone="primary"`. Era a mistura do amarelo com o texto (um marrom) ou o azul.
- **Sobre o amarelo, a tinta `#18181B`**, e nada de marrom: a letra do botão primário, o ícone da barra de baixo cheia, o
  play do `MediaEmbed`. **Dentro dos controles, as marcas são brancas**: a bolinha do `Switch`, a alça do `Slider`, o visto
  do `Checkbox` e o ponto do rádio.
- **O foco:** o `--focus` do claro é o bronze `#BD7000` (3,83:1 no branco); o grafite continua o foco da maioria das peças;
  **o foco dos campos é o amarelo**, uma linha só, nos dois temas — no claro, 1,75:1 na página, uma exceção consciente.
- **O campo do claro é branco com a sombra fina em todo lugar**, também dentro do cartão, da janela e do menu (era o cinza
  ali — ADR-0078, item 2). No escuro, nada muda. No nativo, o mesmo.
- **O botão ligado** (`Toggle`, `ToggleGroup`, `ToolbarButton`) é amarelo cheio com a letra do botão primário, sem o fio de
  baixo e sem o fundo "clarinho".
- **A linha do tempo** (`Timeline`): o trilho passa por baixo dos pontos e para no último — antes passava por cima da
  bolinha e sobrava depois do último ponto. Em todas as marcas. Fora da `lory`, o trilho é o `--input`.
- **O `Link` é sublinhado parado.**
- **A letra do aviso cheio** é a tinta (4,67:1 no ponteiro; era 4,09:1); **os gráficos** passam a 3:1 ou mais nos dois temas;
  **a célula de "atenção"** do painel de saúde, no claro, é `#D07612` (o `--warning-500` do claro).
- **`--brand-yellow-foreground` e `--brand-yellow-text` ficam obsoletos** (sem uso); saem na 1.0.

### A marca `lory`

- **Fica como era**, por decisão do Victor: os tokens dela foram congelados, e nenhuma regra nova a alcança. A única mudança
  nela é o conserto da linha do tempo, que era defeito em todas as marcas.

### O site

- **O site inteiro com a paleta nova**, nos dois temas: os links no meio do texto com marca-texto, a navegação sem.

### Para quem cuida do repositório

- **O gerador de tokens** escreve o hex de oito dígitos para cor sRGB com transparência no nativo (era `rgba()`, que o
  pacote não aceita — o `native-lote0.test.tsx` cobra).
- **O banco da paleta** (`apps/keyboard-probe/paleta.html`): as peças que a paleta toca, família por família, no claro, no
  escuro e na `lory`. Quem mede: `tests/visual/paleta-passo-a.spec.ts` (com o CSS da 0.44.0, reprovam todos menos o
  primeiro) e `tests/visual/lory-congelada.spec.ts` (a cor de cada elemento da `lory`, contra a 0.44.0; sem o congelamento
  ou sem a exclusão nas regras, reprova); o que o código promete, `tests/unit/paleta-passo-a.test.tsx` (com a fonte, o
  core e o nativo da 0.44.0, reprovam os 14).
- **O "sem linha" ganhou a exceção do "aumentar contraste"**, provada nos dois sentidos (`tests/unit/sem-linha.test.tsx`).
- **O que a suíte inteira achou, antes de sair:** o texto de apoio da proposta (`#686871`) dava 3,88:1 sobre os fundos de
  10% dos blocos — o axe achou mais de vinte lugares; o `--sidebar-primary` no amarelo daria 1,60:1 como letra; e, na
  bancada da proposta, o botão ligado saía com a letra marrom e o fio, porque as regras de antes eram mais fortes.

---

## [0.44.0] — 2026-10-26

✅ **Publicada em 26/10/2026, entre 19:50 e 19:55 (Brasília, medido no npm), pelo terminal do Victor, da
junção do pedido #99.** O bloco 2 do plano único, **a lateral inteira**
([ADR-0082](decisions/0082-a-lateral-inteira.md)): o que faltava das quinze laterais aprovadas pelo Victor em 21/10/2026, as
alternativas do item atual e o 2-A. Na bancada, com as quinze rodando: *"Aprovo as quinze e as quatro decisões como
propostas."* Só a web — o nativo não tem `Sidebar`.

### ⚠ Pode quebrar a compilação

- **O tipo do `items` do `SidebarItem` passa a ser `SidebarEntry[]`**, que inclui a palavra `"separator"`. Quem lê
  `item.items` e trata toda entrada como item precisa olhar a divisória antes. Passar listas não muda: lista sem divisória
  continua válida.

### Acrescentado

- **`Sidebar` `collapsible`** (`icon`, `capsule`, `offcanvas`): o jeito de recolher — a trilha de sempre, a trilha em
  cápsula, ou fora da tela. No `AppShell`, o `sidebarCollapsible` aceita os mesmos nomes, além do `true`.
- **`Sidebar.Provider`, `Sidebar.Toggle` e `useSidebar`**: o estado da lateral fora do `AppShell` (controlado ou não) e o
  botão de recolher em qualquer lugar — ao lado do título, dentro da lateral, ou no pé como linha (`variant="item"`). O
  `AppShell` usa o mesmo provedor por dentro. O `useSidebar` devolve `null` fora de um provedor.
- **O Ctrl+B (Cmd+B no Mac)** recolhe e abre a lateral, sob um `Sidebar.Provider` e no `AppShell` com `sidebarCollapsible`;
  abaixo de 1024, abre e fecha a gaveta. Não age onde se digita (a divergência da referência, decidida pelo Victor).
  Desliga com `shortcut={false}` ou `sidebarShortcut={false}`.
- **`AppShell` `sidebarToggle`** (`edge`, `none`) e **`sidebarPanel`**, **`sidebarIndicator`**, que repassam à lateral.
- **`Sidebar.Brand` `action`**: o botão de recolher ao lado da marca; recolhida, ele desce para baixo do logo.
- **No item da `Sidebar`:** `avatar` (a foto no lugar do ícone, que fica na trilha), `action` (o botão pequeno ao lado do
  item ou do grupo, fora do link; some na trilha) e, no grupo, `collapsible` e `defaultOpen` (o nome vira o botão que
  dobra a lista, com `aria-expanded`).
- **`"separator"` na lista da `Sidebar`**: parte a lista em duas, com um vão de 16 — sem linha (ADR-0072).
- **`Sidebar` `panel`** (`docked`, `overlay`): a trilha das seções com a lista da seção escolhida num painel, ao lado ou
  por cima (numa janelinha que segura o foco e fecha com o Esc). A seção da página atual leva `aria-current="true"`.
- **`Sidebar` `indicator`** (`brand`, `segment`, `segment-dot`, `segment-line`, `subtle`): o desenho do item atual. O
  `brand`, o de hoje, continua o padrão.

### Mudado

- **O texto do item da `Sidebar` começa a 16 da borda dele, onde começa o fio do escolhido** (era 12, e o fio a 15). O
  título do grupo e a marca acompanham (`--sidebar-item-x`). No arranjo de documentação do `AppShell`, o texto fica onde
  estava, e o fio passa de 15 a 16.
- **A `Sidebar` fora do `AppShell` vai do topo da janela até embaixo**, com a margem dela. Ela reservava a altura de uma
  barra de cima que não existia. O app com uma barra própria em cima dela diz a altura em `--sidebar-offset`.
- **Recolhida, a `Sidebar` esconde a sublista** (o achado 13 do item 106): o subitem sem ícone virava um botão vazio na
  trilha. O item pai continua, com o nome na dica.
- **A `BottomNav` aceita a lista da lateral com `"separator"`** e ignora a divisória.

### O site

- **A página da lateral** mostra toda opção nova viva: o item atual nos cinco jeitos, a cápsula, a lateral que sai da tela
  com o estado próprio, as seções com o painel ao lado e por cima, o grupo que dobra com as ações, a divisória e o avatar.
- **Seis padrões novos do `AppShell`**: a lateral que vira cápsula, a que sai da tela, o botão dentro da lateral, as
  seções com a lista ao lado ou por cima, e o item atual nos cinco jeitos, com uma chave que troca ao vivo.
- **A página do `useSidebar`**, entre os ganchos.

### Para quem cuida do repositório

- **O banco da lateral** (`apps/keyboard-probe/lateral.html`): as quinze laterais, o item atual, o fio e a lateral solta,
  com as peças de verdade — `?v=1` a `?v=15`, `indicador`, `fio`, `solta`. Quem mede é o
  `tests/visual/lateral-bloco-2.spec.ts` (com o CSS da 0.43.0, reprovam 6 de 9); o que o React desenha, o
  `tests/unit/lateral-bloco-2.test.tsx` (com o código da 0.43.0, reprovam 16 de 17).
- **O teste achou, antes de sair:** na lateral rente que sai da tela, a regra da trilha da rente recolhida vinha depois na
  folha e deixava a coluna em 68. A regra nova repete o `.sidebar` para ganhar.

---

## [0.43.0] — 2026-10-25

✅ **Publicada em 25/10/2026, entre 17:23 e 17:29 (Brasília, medido no npm)**, pelo terminal do Victor, da junção do pedido
#97. O bloco 1 do plano único, **o catálogo fiel** (aprovado pelo Victor em 23/10/2026: *"Aprovo o
plano dos cinco blocos"*): o site mostra o que o pacote é — toda peça com página, toda variação num exemplo vivo, o nativo ao lado
da web —, e travas na CI para continuar assim.

### ⚠ Pode quebrar a compilação

- **`comboboxOpen`**, frase nova no `AureaStrings` do nativo (a mesma da web: "Open list" / "Abrir lista"): quem monta o
  dicionário inteiro com esse tipo precisa acrescentá-la. É o nome da setinha do Combobox nativo no navegador.
- **`timePlaceholder`**, frase nova no `AureaStrings` do nativo ("Pick a time" / "Escolher horário"): o que o
  DatePicker do nativo diz vazio, com `mode="time"`. Quem monta o dicionário inteiro precisa acrescentá-la.
- **`leading` e `trailing` saem do tipo do IconButton e do ThemeToggle do nativo**: chegavam pelo tipo do Button e
  não desenhavam nada. Quem passava uma das duas compila com erro — é só tirar; o desenho próprio do app vai no `name`.

### Acrescentado

- **`ColorSpace` e `ColorChannel`**, os tipos das props `colorSpace` e `channel` das peças de cor, saem pela porta
  `@aurea-uds/react/inputs` (e pela raiz).
- **`CodeBlock tabs`**: as alternativas do mesmo passo em abas, dentro da caixa do código (o comando de instalar em npm,
  pnpm, yarn e bun), nas medidas da documentação da referência.
- **`SegmentedControl`** com `size` (`md`, `sm`) e itens com `href` (vira uma navegação de links — a chave Web | Native do
  site); o `onChange` passa a ser opcional.
- **`Header tabsEnd`** e **`AppShell topbarTabsEnd`**: o que fica na ponta direita da linha das áreas.
- **Fichas das peças só do nativo**, com página no site: BottomNavProvider, IconRegistryProvider, Screen, LinkButton,
  KeyboardAvoiding, BottomSheet, ToastHost, Toast, ScrollShadow, SkeletonGroup, PressableFeedback e PhotoInput
  (`platforms.web: "n-a"`).
- **`api-surface-native.json`** no `@aurea-uds/contracts`: a API do nativo lida dos tipos pelo compilador, ao lado da da
  web (`api-surface.json`, que já saía). É de onde as páginas do nativo no site tiram a tabela de props.

### Mudado

As decisões da bancada do bloco 1 ([ADR-0081](decisions/0081-a-bancada-do-bloco-1.md), 24/10/2026):

- **A letra do `tone="primary"` é a de destaque** no `Text`, no `Paragraph`, no `Heading` e no `Code` (o azul no claro, o
  amarelo no escuro), na web. Era o amarelo de preencher — 1,75:1 no claro.
- **No nativo, a letra do `tone="primary"`, no tema claro, é o amarelo da marca misturado com a cor do texto** — como a
  referência faz com a letra do amarelo dela — e passa na leitura no branco e no fundo da página. No escuro, o amarelo.
  Era o amarelo de preencher puro.
- **Os botões da marca de contorno, fantasma e link, no claro, levam a letra azul** (`Button`, `IconButton`,
  `ToolbarButton`: `primary-outline`, `primary-ghost`, `link-primary` e o `tone="brand"` sem caixa) — a ADR-0076 aplicada a
  eles. A mistura marrom caía para 4,22 dentro da barra de ferramentas; o azul dá 4,69.
- **O `Avatar` suave com tom de estado** usa o fundo do selo suave (o info media 4,12 no claro).
- **Os tons `running`, `paused`, `offline` e `review` do `Badge`** têm cor própria: azul, âmbar, cinza apagado e violeta.
  Antes paused, offline e review saíam iguais ao neutral, e uma regra solta pintava o running de verde.
- **O `align` do `Text` e do `Code`** vira bloco e alinha de verdade.
- **O botão de copiar não cobre mais o fim da linha** em nenhum `CodeBlock`: o código reserva no fim o lugar do botão, e a
  linha mais longa rola antes de chegar nele (no Quick Start, o `pnpm add` terminava embaixo do botão).
- **No nativo, a cor do escolhido é a da web**: o visto da opção do Select e do Combobox, o ponto e o visto do menu, o
  passo atual do Stepper.
- **No nativo, a aba escolhida do SegmentedControl e a do Tabs em cápsula são o amarelo da marca, como o botão
  primário**: a cápsula escolhida é amarela e o nome vai na tinta do botão; saem a sombra e, no SegmentedControl, o traço
  amarelo de baixo. Nos dois temas. O Tabs sublinhado (`variant="secondary"`) continua com o traço amarelo.
- **No nativo, a barra de baixo marca a aba escolhida com o amarelo por trás, por padrão**: o `indicator` padrão passa de
  `none` (só a cor no ícone e no nome — no claro, o azul) a `capsule`. Quem passa `indicator="none"` continua como era.
- **No nativo rodando no navegador** (`react-native-web`): o título leva o nível (o Heading pelo `type`, o item do
  Accordion com 3) — sem ele, todo título virava `<h1>`; e o cartão de contorno leva a marca `data-aurea-card="outline"`,
  a única linha que a ADR-0072 deixa. No aparelho, nada muda.
- **No nativo, o Checkbox e o Radio ganham o toque a mais da referência**: 6 em volta, invisível (`hitSlop`), como a
  caixa e o rádio do nativo dela. O desenho e a medida da linha não mudam. O Switch fica sem, como o dela.

### Consertado

- **O tipo do `DataState`** proibia o `children` em função que o componente aceita: o `children` do HTML saía do
  cruzamento e a função virava `ReactNode`. Agora compila.
- **A `Screen` do nativo no navegador** não exige mais um `SafeAreaProvider` acima: sem ele, a versão web da biblioteca
  levantava erro e a tela não abria. Sem um provedor acima, no navegador ela usa a folga zerada — o app que precisa se
  afastar do entalhe na web põe o `SafeAreaProvider` na raiz. No aparelho, nada muda.
- **O DatePicker do nativo, com `mode="time"`,** escreve a hora e os minutos no formato do aparelho, e o vazio pede um horário.
  Sem `format`, ele escrevia a data do dia e dizia "Pick a date".
- **O Switch do nativo lê o `align`**: com `start`, o trilho fica na primeira linha do rótulo longo. O tipo aceitava, e
  o trilho ficava sempre no meio.
- **O BottomNav do nativo com `variant="edge"`, no navegador,** saía com a sombra e a camada da barra flutuante.
- **O SearchField do nativo sem `value`**: o X sumia e o texto escrito ficava. Agora o X apaga o campo.

### O site

- **O nativo no site**: a chave Web | Native na ponta da linha das áreas, e uma página por peça do nativo (79), com a peça
  de verdade rodando pelo `react-native-web` nos dois temas, os exemplos de todo valor e a API lida dos tipos. A caixinha
  de exemplo das páginas do nativo pinta o fundo do próprio app em cada tema.
- **A caixa do exemplo cresce com ele** (substitui a ADR-0002): a altura de antes vira a mínima, e nenhuma caixa rola por
  dentro; a varredura mede na tela 1280 × 663.
- **Toda variação num exemplo**: as fichas da web somavam 473 valores sem exemplo em 70 peças; agora nenhum.
- **A página de saúde** (`saude.html`, área Releases): os números do catálogo e das rodadas da CI.
- **As abas de instalar** (npm, pnpm, yarn, bun) no Quick Start, no Frameworks, no Dark Mode e nas notas de versão.

### Para quem cuida do repositório

- **Quatro travas novas na CI:** o catálogo fiel (todo nome exportado com página; todo valor de variação da ficha num
  exemplo — web e nativo); o check 50 do `validate.py` (todo nome citado entre crases na Getting Started, no README e na
  skill existe — 412 nomes, nenhum errado); `scripts/exemplos-compilam.mjs` (`pnpm check:exemplos`: os 1.079 trechos
  TypeScript do site, da skill e do README compilam contra o pacote montado — antes, 120 erros); e o check 51, a página
  vigiada (cada página da Getting Started declara no cabeçalho o trecho de código que descreve, `sources:`; o trecho
  mudou e a página não foi relida, reprova — `python scripts/validate.py --vigia-revisar <página>`). As quatro se provam
  sozinhas contra o defeito plantado a cada execução.
- **O check 31b** (frase nova no `AureaStrings` sai com o aviso de compilação) lê as duas seções do que ainda não saiu —
  a da versão datada que espera a publicação e a da versão em construção —, como o check 31 já fazia. Lia só a primeira,
  e pedia na [0.42.0] as frases da 0.43.0.
- **O registro da 0.42.0** (publicada entre 08:32 e 08:39 de 25/10/2026): o `released-surface.json` do commit do
  publish (`6872bf3b`, sem peça nem frase nova), o CHANGELOG e o CLAUDE.md.
- **A lista do que cada pacote publica** (`scripts/package-files.json`) ganhou o `api-surface-native.json` do
  `@aurea-uds/contracts`: o `check-pack` reprovou no fechamento da versão, porque nenhuma conferência do bloco o rodava.
- **O idioma da montagem das páginas do nativo** (`apps/catalog/nativo/idioma-da-montagem.mjs`): o nativo escreve data e
  número no idioma do aparelho, e na montagem o aparelho era o computador — o Windows desenhava "23/10/2026" e "2.026", a
  CI "10/23/2026" e "2,026", e a trava "dist desatualizado" reprovou o DatePicker e o NumberField. Na montagem, quem não
  diz o idioma recebe o "en-US" (o do site); a parte viva continua com o do navegador. Quem cobra:
  `tests/unit/site-nativo-idioma.test.tsx` (sem o conserto, reprova com "23/10/2026").

---

## [0.42.0] — 2026-10-23

✅ **Publicada em 25/10/2026, entre 08:32 e 08:39 (Brasília, medido no npm)**, pelo terminal do Victor, da junção do pedido
#96 (o #95, com a 0.42.0, foi juntado antes; o #96 pôs a auditoria de volta ao verde).
A lateral até o topo ([ADR-0080](decisions/0080-a-lateral-ate-o-topo.md)) — o MNT-34 de um app
de rede e o pedido de um segundo app: a lateral do alto até embaixo, com a marca nela, e sem a barra que atravessa a tela.
O Victor, na bancada com a peça de verdade: *"mantenha o atual e faça também os outros 4"*, *"quero o botão de recolher
conforme eu tinha aprovado"* e *"Aprovado o MNT-34"*. Só a web.

### Acrescentado

- **`AppShell layout="sidebar"`**: a lateral vai do topo ao fim da janela (a de canto encostada; a flutuante com a margem
  dela) e a marca (`brand`) mora no topo dela. A barra de cima só existe se o app passar `topbar`, e fica só em cima do
  conteúdo — a pequena (56), rente, com os itens a partir da esquerda. Sem `layout`, o arranjo de sempre, igual.
- **`AppShell.SidebarToggle`**: o botão de recolher das quinze laterais — o de ícone, sem fundo, com o desenho de
  lateral, a 12 do título. Com a barra, o shell o põe no começo dela; sem barra, o app o põe ao lado do próprio título. A
  bolinha da junção continua só no arranjo de sempre.
- **`sidebarFooter`** no `AppShell`: o pé fixo da lateral (a pessoa e o sair, a lista curta), em qualquer arranjo.
- **O respiro:** com a lateral de canto, o conteúdo fica a 16 dela. Abaixo de 1024, sem barra, uma faixa de 56 com o
  botão da gaveta e a marca.

### Para quem cuida do repositório

- **O registro da 0.41.0** (publicada entre 14:44 e 14:50 de 23/10/2026): o `released-surface.json` do commit do
  publish (`fb969c54`, sem peça nem frase nova), o CHANGELOG e o CLAUDE.md.
- **Quem cobra:** `tests/unit/appshell-lateral-ate-o-topo.test.tsx` (com o `AppShell` da 0.41.0, reprovam 5 de 6) e
  `tests/visual/appshell-lateral-ate-o-topo.spec.ts` (as medidas da bancada aprovada; com o CSS da 0.41.0, reprovam 4 de 5).
  O teste de navegador achou um defeito antes de sair: na barra do conteúdo, um título sozinho ia para a ponta direita.
- **A ficha do `AppShell`** ganhou o `layout` "sidebar", o `sidebarFooter`, o `AppShell.SidebarToggle` e o ícone
  `sidebar-simple` na lista dos que ele desenha (check 46); a página dele no site, dois exemplos.

---

## [0.41.0] — 2026-10-23

✅ **Publicada em 23/10/2026, entre 14:44 e 14:50 (Brasília, medido no npm)**, pelo terminal do Victor, da junção do pedido #94.
A lateral com o topo e o pé fixos ([ADR-0079](decisions/0079-a-lateral-com-topo-e-pe-fixos.md)) —
o pedaço 4-C das quinze laterais aprovadas pelo Victor em 21/10/2026, e o pedido de um segundo app (o topo e o pé presos,
só a lista rola). Visto na bancada com o código real, em tela cheia: *"Aprovado o 4-C"*. Só a web.

### Acrescentado

- **`header` e `footer` na `Sidebar`**: o topo e o pé fixos. Com qualquer um deles, só o meio (a lista e o que vier em
  `children`) rola; o topo e o pé ficam no lugar. Sem eles, a lateral é a de sempre, com o mesmo HTML.
- **Quatro partes da `Sidebar`**, para o topo e o pé:
  - `Sidebar.Brand` — a marca do app: `logo`, `name`, `description`. `variant="tile"` (o padrão) põe o logo num
    quadrinho de 36 na cor primária; `plain`, o desenho solto e o nome no tamanho de título.
  - `Sidebar.User` — a pessoa numa caixinha (o texto a 6%): `avatar`, `name`, `description`, `action` (o sair).
  - `Sidebar.Nav` — uma segunda lista com a pele da lateral (Suporte, Ajustes); `label` obrigatório.
  - `Sidebar.Show` — o que só aparece aberta (`when="expanded"`) ou só recolhida (`when="collapsed"`).
- **Recolhida**, a marca fica só com o logo, e a pessoa vira a foto e a ação empilhadas, sem a caixinha, centradas; os
  nomes continuam para o leitor de tela.
- Na lateral de canto (`variant="flush"`) com topo ou pé, 12 de folga em cima e embaixo. A barra de rolagem que aparece
  com o ponteiro vale para o meio.

### Para quem cuida do repositório

- **O registro da 0.40.1** (publicada entre 10:44 e 10:54 de 23/10/2026): o `released-surface.json` do commit do
  publish (`e6c9e93b`, sem peça nem frase nova), o CHANGELOG e o CLAUDE.md.
- **Um teste antigo atualizado:** `tests/unit/engine-batch.test.tsx` conferia o texto da regra da barra de rolagem só da
  caixa; agora confere a da caixa e a do meio.
- **Quem cobra:** `tests/unit/sidebar-topo-pe.test.tsx` (com a `Sidebar` da 0.40.1, reprovam 7 de 8) e
  `tests/visual/sidebar-topo-pe.spec.ts` (as medidas da variação 11 das quinze, só o meio rola, o recolhido no centro; com
  o CSS da 0.40.1, reprovam 3 de 4).
- **A ficha da `Sidebar`** ganhou `header`, `footer` e as quatro partes; a página dela no site, dois exemplos (aberta e
  recolhida).
- **Na série da lateral, o próximo é o MNT-34** (a lateral até o topo no `AppShell`), e depois o 4-A e o 4-B.

---

## [0.40.1] — 2026-10-22

✅ **Publicada em 23/10/2026, entre 10:44 e 10:54 (Brasília, medido no npm)**, pelo terminal do Victor, da junção do
pedido #93. A fonte nova e os campos brancos no **React Native**
([ADR-0077](decisions/0077-a-fonte-e-a-inter-a-sora-e-a-ibm-plex-mono.md), seção "O nativo";
[ADR-0078](decisions/0078-no-claro-o-campo-e-branco-com-sombra.md), seção "O nativo"). O Victor: *"não esqueça de alterar
fontes do nativo"*, *"pode fazer juntos"*; e, sobre o peso dos arquivos, *"Completas"*. Na web, só as superfícies brancas
que a 0.40.0 esqueceu (*"Na 0.40.1"*, o Victor).

### ⚠ Pode quebrar a aparência ou o tamanho do app

- **O `@aurea-uds/fonts/native` traz a Inter, a Sora e a IBM Plex Mono**, em `.ttf` estático, um por peso: a Inter 400,
  o itálico 400, 500, 600, 700 e 800; a Sora 400 a 800; a IBM Plex Mono 400, 500 e 600. São **14 arquivos completos,
  3,17 MB** no app que carrega o `AUREA_FONTS` — eram 9 da Atkinson, 0,40 MB. Quem usa o `AUREA_FONTS` e passa o
  `FONT_FAMILIES` ao `AureaProvider` não muda nada no código.
- **Os nomes do `FONT_FAMILIES` mudam**: o texto vai para `Inter-Regular`, `Inter-Medium`, `Inter-SemiBold`, `Inter-Bold`,
  `Inter-ExtraBold` e `Inter-Italic`; o código para `IBMPlexMono`, `IBMPlexMono-Medm` e `IBMPlexMono-SmBld`. **O título
  ganha fonte própria**: o papel `heading` aponta para `Sora-Regular` a `Sora-ExtraBold` (antes, a fonte do texto).
- **Os arquivos da Atkinson saem do pacote** (os 9 `.ttf` e os 9 `.woff2` que só a vitrine do nativo usava). Quem
  carrega um deles pelo caminho, ou escreve um nome `AtkinsonHyperlegible…` no próprio estilo, deixa de achar a fonte.
- **O `numeric` (`Text`) e o número do `KPI` saem na IBM Plex Mono**, como na web desde a 0.39.0. O `font` pedido pelo
  app continua mandando. Os números de dentro das peças — a célula da `Table` e o valor do `Slider` — ficam na Inter,
  com algarismos de mesma largura, como na web.
- **No tema claro, o campo solto na tela fica branco (a cor do cartão) com a sombra leve** — as três camadas do
  `--shadow-sm`, como na web desde a 0.40.0: o `Input`, o `InputGroup` (e o `PasswordField`), o `Select`, o `Combobox`, o
  `SearchField`, o `NumberField`, as casas do `OTPField` e o gatilho do `DatePicker`. Era o cinza translúcido da cor do
  texto (ADR-0072).
- **Dentro de uma superfície branca, o campo continua o cinza de antes, sem sombra**: o `Card` (o de contorno e o
  `inset` herdam de quem está em volta), o `Card variant="contrast"`, o `Dialog`, o `Drawer`, a `BottomSheet`, o
  conteúdo do `Popover`, o `Accordion` com `surface`, o `Header` flutuante e o de pílula e o `ScrollShadow` de
  superfície (o padrão). **A superfície escolhe sozinha**; o app não faz nada.
- **No tema escuro, nada muda.**

### ⚠ Pode quebrar a aparência — na web

- **O campo dentro do `Header` flutuante e do de pílula, da lateral da documentação aberta (o popover do celular e do
  tablet) e do item da `SortableList` volta ao cinza, sem sombra.** As quatro pintam a cor do cartão, e a 0.40.0 as
  deixou fora da lista: o campo saía branco no branco, separado só pela sombra.

### Para quem cuida do repositório

- **O registro da 0.40.0** (publicada entre 23:41 e 23:45 de 22/10/2026): o `released-surface.json` do commit do
  publish (`27157bd6`, sem peça nem frase nova), o CHANGELOG e o CLAUDE.md.
- **`packages/fonts/fontes-nativas.py`** faz os 14 `.ttf` dos arquivos oficiais e sai igual a cada rodada (o resumo de
  cada um está no README do pacote). A Inter e a IBM Plex Mono vão sem mudança; a Sora é fixada num peso por arquivo.
- **O check 37 do `validate.py`** compara a web e o nativo por família e estilo (a web tem a Inter e a Sora variáveis, o
  nativo um arquivo por peso), e cada peso fixo da web (a IBM Plex Mono) tem de existir no nativo. O `LICENSE` das fontes
  reprova se ainda falar da Atkinson.
- **Quem cobra:** `tests/unit/native-campos-brancos.test.tsx` (32 casos: os seis campos de texto e escolha soltos, no
  cartão, no cartão de contorno e no escuro; o `Header` e o `ScrollShadow`; o `numeric`, o `KPI`, a `Table` e o
  `Slider` — com o nativo da
  0.40.0, reprovavam 14 dos 26 primeiros; sem o contexto no `Header` e no `ScrollShadow`, reprovam os 3 de cinza deles),
  `tests/unit/native-lote0.test.tsx` (os 14 `.ttf`, nenhum da Atkinson, e o mapa de nomes) e, na web,
  `tests/visual/campos-brancos.spec.ts` e `tests/unit/campos-brancos.test.tsx` (as quatro superfícies novas).
- **A pergunta "quem mais pinta a cor do cartão?"**, respondida por medição: das 40 regras da web que pintam `--card` ou
  `--popover`, as que recebem campo do app estão na lista; as outras (a barra de baixo, a dica, o selo, a moldura de
  celular, as peças do mapa…) não recebem. No nativo, o `Alert`, o `Toast` e a célula da `Table` são um elemento só
  para o leitor de tela (o check 43 proíbe campo dentro), e ficam de fora.
- **O aparelho:** o bloco `0.40.1`, no topo do `apps/native-smoke` (`node apps/native-smoke/rodar.mjs`).

---

## [0.40.0] — 2026-10-22

✅ **Publicada em 22/10/2026, entre 23:41 e 23:45 (Brasília, medido no npm)**, pelo terminal do Victor, da junção do
pedido #92. Os campos brancos no tema claro ([ADR-0078](decisions/0078-no-claro-o-campo-e-branco-com-sombra.md)).
O Victor comparou a página inicial com a da referência e viu a bancada nos temas da Aurea, no notebook e no monitor de baixa
visão: *"gostei Branco + sombra ... dá pra ver também por conta da sombra"*; e *"Pode seguir com a sugestão dos campos: branco
com sombra no claro, escuro como hoje, cinza dentro de cartão"*. O React Native segue na `0.40.1`, junto com a fonte do nativo.

### ⚠ Pode quebrar a aparência

- **No tema claro, o campo solto na página fica BRANCO** (a cor do cartão), **com a sombra leve `--shadow-sm`** — a mesma do
  campo da referência, número por número. Vale para o `Input`, o `Textarea`, o `Select` (e o gatilho do `DatePicker`), o
  `InputGroup` (e o `SearchField`), o `NumberField`, o `Combobox`, o `ColorField` e as casas do `OTPField`. Era o cinza
  translúcido da cor do texto (ADR-0072). O campo de dentro de um grupo fica transparente e sem sombra.
- **Dentro de uma superfície que pinta a cor do cartão, o campo continua o cinza de antes, sem sombra**: o cartão (menos o
  de contorno, que é transparente, e o inset, que é cinza), a janela, a gaveta, o popover, o menu, a paleta de comandos, o
  painel do app (menos o plain), a faixa de superfície cartão, o aviso, o aviso de cookies, o toast, a superfície do
  acordeão, o detalhe da grade de dados e a célula da tabela. **A superfície escolhe sozinha**; o app não faz nada.
- **No tema escuro, nada muda.**
- O `variant="secondary"` do campo continua como era.

### Acrescentado

- **Duas variáveis no core, `--field-fill` e `--field-lift`**: o fundo e a sombra do campo onde ele está. Um app com uma
  superfície branca própria devolve o cinza com `--field-fill: var(--fill-2); --field-lift: none`. O valor "de página"
  (`--field-fill-page`, `--field-lift-page`) mora em cada elemento de tema e segue a faixa de outro tema.

### Não muda

- **Os campos do React Native continuam como eram até a `0.40.1`**, que leva junto a fonte do nativo (o nativo pinta o
  campo em oito peças e não sabe hoje se está dentro de um cartão).

### Para quem cuida do repositório

- **O registro da 0.39.0** (publicada entre 17:23 e 17:29 de 22/10/2026): o `released-surface.json` do commit do publish
  (`64097eec`, sem peça nem frase nova), o CHANGELOG e o CLAUDE.md. E os textos que prometiam a fonte do nativo na
  `0.39.1` passam a dizer `0.40.1` (na seção da 0.39.0, riscado, com a correção ao lado).
- **Quem cobra:** `tests/visual/campos-brancos.spec.ts` (na máquina local; a CI não o roda) — 12 casos no navegador, o
  fundo e a sombra calculados; com o CSS da 0.39.0 reprova 7 — e `tests/unit/campos-brancos.test.tsx` (na CI). E as fotos
  do catálogo.

---

## [0.39.0] — 2026-10-22

✅ **Publicada em 22/10/2026, entre 17:23 e 17:29 (Brasília, medido no npm)**, pelo terminal do Victor, da junção do
pedido #91. A fonte nova da Aurea na WEB ([ADR-0077](decisions/0077-a-fonte-e-a-inter-a-sora-e-a-ibm-plex-mono.md)):
o texto em **Inter**, os títulos em **Sora** e o código em **IBM Plex Mono**. Decisão do Victor, depois de ver as duas fontes na
mesma tela e de ouvir quem passou pela mesa dele (*"todos votaram em Sora + Inter + Plex Mono"*); e *"a fonte não irá ser mudada
de novo, essa é a última vez"*. O React Native troca na ~~`0.39.1`~~ `0.40.1` (a `0.40.0` foram os campos brancos, ADR-0078).

### ⚠ Pode quebrar a compilação ou a aparência

- **A web não carrega mais a Atkinson Hyperlegible.** O `@aurea-uds/fonts/css` declara a `Inter`, a `Sora` e a `IBM Plex Mono`.
  Quem escreveu `"Atkinson Hyperlegible Next"` ou `"Atkinson Hyperlegible Mono"` no próprio CSS cai na fonte do sistema:
  troque pelos tokens (`var(--font-ui)`, `var(--font-heading)`, `var(--font-code)`).
- **Todo título, do `h1` ao `h6`, passa a usar a Sora** — os da Aurea e os do app —, por uma regra de força zero
  (`:where(h1,h2,h3,h4,h5,h6)`). Quem fixa outra fonte NO PRÓPRIO título (uma classe, uma regra `h1{…}`) ganha dela; a fonte
  que o título só HERDA do pai (`body{font-family:…}`) perde — para manter a fonte do app nos títulos, escreva-a neles.
- **O `numeric` (do `Text`, do `Heading`, do `Paragraph` e do `Code`) e o número do `KPI` passam para a IBM Plex
  Mono**, com os algarismos da mesma largura — como os valores e os números de identificação no sistema que serviu de
  modelo. Os outros números (a tabela, o contador, a paginação, o calendário) continuam na Inter, também com os
  algarismos da mesma largura: na tabela, a célula de valor que deve sair na Plex Mono leva `numeric`
  (`<Text numeric>`). Os pesos da Plex Mono são 400, 500 e 600; o negrito usa o 600.
- **No React Native, os nomes de fonte dos tokens já são os novos** (`fontUi` Inter, `fontHeading` Sora, `fontCode`
  IBM Plex Mono), mas os arquivos ainda não: os `.ttf` e o `@aurea-uds/fonts/native` continuam os da Atkinson até a
  ~~`0.39.1`~~ `0.40.1`. O app que passa o mapa `fontFamilies` ao `AureaProvider` (o `FONT_FAMILIES` do pacote, como manda o
  exemplo) não muda nada — o título também usa o mapa do texto. O que não passa pede ao aparelho famílias que ainda
  não estão nele, e cai na fonte do sistema até a ~~`0.39.1`~~ `0.40.1`.
- **As medidas de texto mudam**: no tamanho do texto (14 px), a Inter é MAIS LARGA que a Atkinson — de 7 a 9% numa frase
  no peso normal, de 4 a 5% no seminegrito (medido nas larguras das letras dos arquivos) —, e rótulos, abas e células ficam
  um pouco mais largos. De 30 px para cima, nos títulos grandes, ela fica mais estreita. O número do `KPI` não entra nesta
  conta: ele agora é IBM Plex Mono (acima). Os tamanhos de letra e as entrelinhas não mudam.
- **No `DependencyGraph`, o tipo do nó (a linha em maiúsculas, como "SWITCH DE ACESSO") pode quebrar em duas linhas**
  onde cabia em uma: na Inter, as maiúsculas são mais largas. O nó fica mais alto (no banco de testes, 59 → 77) e o mapa,
  um pouco maior. Decisão do Victor: aceitar — nada do texto some.

### Mudado

- **`--font-ui`: Inter** (a 4.1 do autor, variável, com o tamanho óptico de 14 a 32, sem o `ss02` — igual ao sistema que
  serviu de modelo). **`--font-heading`: Sora** (variável, 100 a 800). **`--font-code`: IBM Plex Mono** (400, 500 e 600).
  O `--font-editorial` continua apelido do texto, até a `1.0`.
- **O pacote `@aurea-uds/fonts`**: seis arquivos novos na web. A Inter e a Sora são variáveis (um arquivo cobre todos os pesos,
  inclusive o 800 do `--weight-extrabold`), cortadas dos arquivos oficiais para o recorte latino que a web servia, de 218
  caracteres (por `packages/fonts/cortar-fontes.py`, que qualquer um refaz e confere pelo resumo), com todos os recursos de
  desenho, como os números de largura igual. A Inter tem 217 deles (a original não tem a barra de divisão `∕`) e a Sora
  217 (não tem o espaço fino, que cai na Inter). A IBM Plex Mono são os arquivos da própria IBM sem mudança nenhuma — a
  licença dela reserva o nome "Plex" —, e o recorte `Latin1` dela cobre 214 dos 218 (faltam os dois acentos soltos, o
  espaço fino e a barra de divisão). As três sob a SIL OFL 1.1; o `LICENSE` do pacote leva o copyright de cada uma.
- **O contrato** (`aurea.contract.json`) declara as fontes novas, com o papel `heading`.
- **O site** deixa de dizer que a fonte foi feita para baixa visão; o que segue valendo é o resto (contraste medido nos dois
  temas, foco visível, toque de 44, texto a 200% sem rolar de lado).

### Não muda

- **Os arquivos de fonte do React Native continuam os da Atkinson Hyperlegible até a ~~`0.39.1`~~ `0.40.1`** (os `.ttf` e o
  `@aurea-uds/fonts/native` são os de hoje; só os nomes dos tokens trocaram, acima). Os `.woff2` da Atkinson ficam no
  pacote só para a vitrine do nativo, e saem com ele.

### Para quem cuida do repositório

- **O bloco analytics-workbench do site**: o "Refresh" da faixa de cima vira botão só de ícone, com o mesmo nome para o
  leitor de tela. Com a Inter, a faixa pedia 761 num vão de 766, e no Linux da CI o Export descia uma linha (a varredura
  pegou: a prévia rolava dentro da caixa). Medido, a folga volta a 51.
- **O `next` do app de prova** (`apps/proof-server`, que não é publicado) sobe de 16.3.8 para 16.4.2: três avisos de
  segurança novos de 22/10/2026 (dois críticos e um alto, corrigidos a partir da 16.4.1) reprovavam a auditoria da CI.
- **O teste do arraste do mapa** (`rede2.spec.ts`) procura onde soltar longe das guias dos vizinhos: com o nó mais alto, o
  arraste fixo de antes caía na guia, e o teste deixava de medir a grade.
- **O registro da 0.38.0** (publicada entre 11:08 e 11:22 de 22/10/2026): o `released-surface.json` do commit do publish
  (`0a91ce37`, sem peça nem frase nova), o CHANGELOG e o CLAUDE.md.
- **Quem cobra:** `tests/unit/fonte-adr0077.test.tsx` (lê os `.woff2` por dentro: a cobertura, os eixos, o `tnum`; o resumo
  dos arquivos da IBM; os tokens e a regra dos títulos — reprova com o pacote da 0.38.0), o `skin.spec.ts` (na máquina local; a CI não o roda) e o `validate.py`
  (o `LICENSE` das fontes).

---

## [0.38.0] — 2026-10-22

✅ **Publicada em 22/10/2026, entre 11:08 e 11:22 (Brasília, medido no npm)**, pelo terminal do Victor, da junção do pedido
#90. O lote 0-B da fila nova: o pedido do app de rede MNT-31 — o app usa a marca `lory`.

### Acrescentado

- **A legenda e o minimapa do `DependencyGraph` saem da frente** (MNT-31). Num mapa grande, a legenda (canto de baixo à
  esquerda) e o minimapa (canto de baixo à direita) cobriam os nós daqueles cantos, e nada os recolhia. Escolha do
  Victor na bancada, entre quatro formas rodando:
  - `legendCollapsible` — a legenda ganha o botão "Legenda", parado no canto: aberta, a lista sobe acima dele; fechada,
    sobra só o botão. `defaultLegendOpen={false}` começa fechada.
  - `minimapToggle` — o minimapa ganha o botão "Visão geral", junto dos botões de zoom, em cima; ele continua no canto
    de sempre e só aparece e some. `defaultMinimapOpen={false}` começa escondido. Sem o `controls`, o botão aparece
    sozinho no canto de cima.

  Os dois botões dizem o estado ao leitor de tela (`aria-expanded`) e apontam para o que abrem (`aria-controls`). Sem as
  props novas, nada muda. Nenhuma frase nova: os botões usam "Legenda" e "Visão geral", que já existiam. Quem cobra:
  `tests/unit/rede-mnt31.test.tsx` e `tests/visual/rede-mnt31.spec.ts` — este mede, no caso de antes, que a legenda e o
  minimapa cobrem nós (a medida enxerga o defeito) e, fechados, que não cobrem nenhum.

### Para quem cuida do repositório

- **O banco `apps/keyboard-probe/rede5.html`**, com os casos da escolha, o tema e a marca por botão. A rede de exemplo
  dos bancos foi para `src/rede-dados.ts`, que o `rede.tsx` também usa.
- **O teste velho da lateral no `skin.spec.ts`**: ele ainda cobrava o acento da lateral AMARELO no claro (a ADR-0073).
  Desde a ADR-0076 é o azul, e o 4,5:1 vale nos dois temas, sem exceção. A CI não roda o `skin.spec`, por isso passou.
- **O exemplo do catálogo** "The legend and the overview step aside", nos padrões do mapa.
- **O registro da 0.37.1** (publicada entre 08:41 e 08:50 de 22/10/2026): o `released-surface.json` do commit do publish
  (`c150e13e`, sem peça nem frase nova), o CHANGELOG, a data da nota `v0-37-1` (22/10, o dia do publish) e o CLAUDE.md.

---

## [0.37.1] — 2026-10-22

✅ **Publicada em 22/10/2026, entre 08:41 e 08:50 (Brasília, medido no npm)**, pelo terminal do Victor, da junção do
pedido #89. O lote 0-A da fila nova (lotes de até 3 horas, decisão do Victor de 21/10/2026): os pedidos do app de rede
MNT-33 e MNT-29, medidos na 0.36.0 — o app usa a marca `lory`.

### Consertado

- **O conteúdo largo não alarga mais a página dentro do `DataState`, do `Form` e do corpo do `Dialog`** (MNT-33). As três
  são grades sem coluna definida: a coluna implícita não ficava menor que o conteúdo, e uma tabela larga, dentro de um
  invólucro do app, empurrava a página em vez de rolar na caixa dela (a 640 px, 104 px para o lado). Agora
  `grid-template-columns: minmax(0, 1fr)`. O `Collapsible` não tinha o defeito (o painel dele já segura a largura).
  Quem cobra: `tests/visual/conteudo-largo-nao-alarga.spec.ts`, que reprova o CSS de antes nas três.
- **O texto de exemplo dos campos passa de 4,5:1 na marca `lory`** (MNT-29). O defeito era da marca, e não do campo: na
  `lory`, a cor fraca (`--subtle-foreground`, a do `::placeholder` e de mais 15 textos do core) dava 2,51 a 2,62 no claro
  e 3,15 a 3,58 no escuro, e até a média (`--muted-foreground`) dava 4,27 no claro. Agora, na `lory`, a fraca é igual à
  média (como já é na Aurea sem marca), e a média do claro passou de 0,52 para 0,49 de luminosidade (o tom e a
  saturação ficam): 4,87 a 5,10 no claro e 5,50 a 6,22 no escuro, sobre o campo, o cartão e a página. A referência mede
  4,83 e 6,75. A Aurea sem marca não muda. Quem cobra: `tests/visual/texto-de-exemplo-contraste.spec.ts`.

### Para quem cuida do repositório

- **O registro da 0.37.0** (publicada às 16:45): o `released-surface.json` do commit do publish (`acb59b59`), o CHANGELOG
  e o CLAUDE.md. O conserto do `CodeEditor`, anotado como 0.38.0, saiu na 0.37.0 e passou para ela (e para a nota).
- **Lotes de até 3 horas** (ordem do Victor, 21/10/2026): o CLAUDE.md §11 troca a regra "rodadas maiores".
- **`vitest` 4.1.11** (o aviso moderado do `@vitest/mocker`) e **`uuid` 11.1.1** por `overrides` (o aviso moderado do
  `uuid` 7, sob o `xcode` do Expo; o `xcode` só chama `v4()`, que o 11 tem). O `pnpm audit` volta a mostrar só os 4
  aceitos.

---

## [0.37.0] — 2026-10-21

✅ **Publicada em 21/10/2026, por volta das 16:45 (Brasília, medido no npm)**, pelo terminal do Victor, da junção do
pedido #88 (que levou o #87, o fechamento da versão, e o conserto do `CodeEditor`, abaixo). O lote V (o código com
cores e número de linha, ADR-0075, pedido #84), o lote 1, as travas,
passo 1 (os checks 48 e 49, as fichas que dizem a verdade e o desativado de sete peças, pedido #85) e o azul da marca como
letra de destaque do tema claro (ADR-0076, pedido #86), cada um aprovado na bancada pelo Victor e juntado no `main`.
Fechada em 21/10/2026, a pedido do Victor: o app que adotou a 0.36.0 mediu a letra amarela do claro a 1,75:1, e a
correção só chega a ele pelo npm.

### Novo

- **`CodeBlock` com número de linha e cores** ([ADR-0075](decisions/0075-o-codigo-com-cores-e-numero-de-linha.md)). O
  Victor, comparando as caixas de código do site com as da referência: *"não são como dos outros, com numero de linhas
  laterais e cores"*. Duas props novas:
  - `lineNumbers`: o número de cada linha à esquerda, numa coluna de 16 a 24 do código (as medidas da referência), que
    cresce com os algarismos da última linha. O número é desenho do CSS: não entra no texto copiado nem é lido pelo
    leitor de tela;
  - `highlight`: as cores. Passe o `highlightCode` do módulo novo **`@aurea-uds/react/code-highlight`**, que colore com
    o motor do CodeEditor (o `@lezer/highlight`) e as gramáticas do Lezer — tsx, ts, jsx, js, css, html, json e bash.
    As gramáticas são peer OPCIONAL (`@lezer/javascript`, `@lezer/css`, `@lezer/html`, `@lezer/json`,
    `@codemirror/legacy-modes`); quem não usa as cores não as instala. As cores são as do CodeEditor, misturadas 20%
    com o texto, como o nível do registro, que mora no mesmo fundo: puras, o azul caía a 4,08:1 no claro e o verde a
    4,44:1 no escuro. O trecho de JSX solto (várias linhas, uma embaixo da outra) é lido dentro de um fragmento quando a
    leitura direta erra.

  Sem as duas props, a marcação é a de antes, byte a byte. Quem cobra: `tests/unit/codigo-com-cores.test.tsx` e
  `tests/visual/codigo-com-cores.spec.ts`.

### Mudou

- **No tema claro, a letra de destaque é o azul da marca** ([ADR-0076](decisions/0076-no-claro-a-letra-de-destaque-e-o-azul-da-marca.md)).
  O amarelo como letra no claro (ADR-0073) media de 1,60 a 1,91:1, e a WCAG pede 4,5:1 para texto; um app que adotou a
  0.36.0 mediu os links a 1,75:1. O Victor escolheu, entre seis caminhos rodando: o amarelo continua a marca (o fundo
  cheio, o controle marcado e o destaque do escuro), e no claro a letra de destaque passa ao token novo `brand-blue`
  (`#0246f1`): 6,12:1 no fundo, 6,67 no cartão, 5,59 no campo. Mudam no claro `--link`, `--link-hover`,
  `--primary-emphasis`, `--primary-outline` e, por eles, `--sidebar-primary` — os links, o item atual da lateral, o selo
  primário suave e de contorno, a página atual da paginação, o rótulo do botão secundário e o resto da lista da ADR-0073.
  Web e nativo. As marcas (`data-brand`) não mudam.
- **O selo primário cheio do `Badge` enche com o amarelo** (o primário), e não com o acento — com o acento azul, a letra
  cinza mediria 1,99:1. Na web, só sem `data-brand`; no nativo, sempre. Na tela, o selo cheio fica como estava.
- **O item atual da `Sidebar` é o botão primário no claro**: o fundo amarelo e a letra cinza-escura (8,13:1), sem o fio
  de baixo, em vez da letra azul num fundo cinza (o Victor, na bancada: *"não pode ser na cor do botão?"*). O selo de
  contagem dentro dele também escreve com a tinta (em azul, sobre o amarelo, media 3,49:1 — o axe achou). Só na Aurea
  padrão; no escuro e na `lory`, como era. Quem cobra: `tests/visual/item-atual-lateral.spec.ts`.

### Consertado

- **A ficha do `CodeBlock` prometia código colorido e o código desenhava texto puro**; a própria ficha se contradizia
  (o resumo dizia "syntax-highlighted", e a descrição de `language` dizia que ele não colore). Agora as duas dizem o que
  o componente faz.
- **56 fichas diziam que a peça não existia no nativo** (`platforms.native: "planned"`), e o pacote nativo já a
  exportava — o site publicava "native: planned" no botão, no cartão, na janela, na caixa e em mais 52 peças, e em três
  ganchos. Agora dizem `stable`, o valor de toda peça nova do nativo desde 25/09/2026. Achado da dissecação do site
  (19/10/2026); o check 48, abaixo, reprova a volta.
- **A ficha do Prose dizia que a IBM Plex Serif vem no pacote de fontes.** Ela saiu na 0.13.0; o
  `--font-editorial` é apelido da fonte do texto, e a descrição agora diz isso.
- **O desativado não aparecia em sete peças.** O `disabled` chegava ao campo e nada mudava na tela: no `Checkbox`, no
  `Radio` e no `Switch` (o campo é invisível e quem desenha é a marca) e, por eles, nas opções do `CheckboxGroup` e do
  `RadioGroup`; no gatilho do `Collapsible` (que ainda acendia no hover); e no `InputGroup`, em que só o texto recuava e
  o fundo e o ícone ficavam iguais. Agora a peça inteira recua para `--opacity-disabled` (0,5), com o cursor de
  proibido — como na referência, que desenha o desativado na raiz do controle. No grupo de campo, quem recua é a
  moldura, e só o CAMPO desativado conta (um botão de limpar desativado não desativa o grupo). Quem cobra:
  `tests/visual/desativado.spec.ts`.
- **`AutomationCard` com `enabled={false}` não recuava.** O atributo saía `data-enabled="false"` e escapava da regra do
  recuo, que só pegava a prop omitida. Agora `data-enabled` só sai quando a regra está ligada. Quem cobra:
  `tests/unit/components.test.tsx`.
- **Seis estados que as fichas prometiam e o código não tem saíram das fichas:** o estado misto da caixa (o "marcar
  todos" da tabela de dados também não o desenha), a aba e o segmento desativados da web (no nativo existem), o
  "carregando" do player de vídeo, o hover do Slider (a referência também não tem) e o desativado do Field (o estado é
  do controle de dentro, como a documentação dele já dizia). Voltam às fichas quando forem construídos.

- **`CodeEditor`: o conteúdo declara que recebe o teclado** (`tabindex="0"`, nos dois modos, editável e só de
  leitura). O CodeMirror põe `tabindex="-1"` na área de rolagem; com o código mais alto que o editor, o axe reprovava
  `scrollable-region-focusable` — a área rolava e, para ele, nada dentro recebia o teclado. Achado pela varredura do
  site, quando o editor passou a montar de verdade na página dele; provado no navegador (sem rolar, nenhuma violação;
  rolando, uma; com o atributo, nenhuma). Na tecla Tab nada muda: o conteúdo já era parada de foco. No modo só de
  leitura, é o que deixa o teclado chegar ao código para rolar. Quem cobra: `tests/unit/components.test.tsx`.
  Saiu nesta versão porque foi juntado (pedido #88) antes do publish; estava anotado como 0.38.0.

### O site

- **As caixas de código têm cores e número de linha**, como a documentação da referência (medida na página dela,
  20/10/2026): o código dos exemplos, sempre com número; o do meio do texto, com número só a partir de 20 linhas (lá,
  as de 22 e 24 linhas tinham, e a de 19 não); a linha de `import` e a assinatura dos hooks, só com cor.

### Para quem cuida do repositório

- **O `@codemirror/language` de desenvolvimento sobe para a 6.13.1** (a faixa aceita, `^6.12.4`, não muda): o modo
  de bash 6.5.5 usa o pacote novo `@codemirror/streamparser`, que só a 6.13 entende.
- **O check 19 do `validate.py` aceita dois donos** para o `@lezer/` e o `@codemirror/`: o `code-editor` e o
  `code-highlight`, cada um no seu módulo, nenhum no barril principal.
- **O check 31 lê a seção em construção E a da versão datada que ainda não foi registrada**, juntas: o lote seguinte pode
  começar antes de o registro da anterior chegar ao `main` (foi o caso deste: a 0.36.0 publicada, o registro no pedido
  #83, e esta branch saída antes dele).
- **As travas de contraste perdem a exceção do amarelo no claro** (ADR-0076): o `amarelo-no-claro.test.tsx` cobra o azul
  em TODO fundo do claro; o axe da varredura do catálogo, o `marca.spec` e o `tone-contrast.spec` (três pontos) cobram
  4,5:1 nos dois temas, sem exceção.
- **O `vite` de desenvolvimento sobe de 8.1.5 para 8.1.6** (catálogo, `keyboard-probe` e `proof-client`). Um alerta grave
  novo (GHSA-587h-7wmj-h5pm, no `launch-editor`, faixa 8.0.0 a 8.1.5) reprovou a auditoria da CI do pedido #85 sem
  nenhuma dependência nossa mudar; a 8.1.6 é a versão corrigida (publicada em 06/10/2026). Só ferramenta de
  desenvolvimento: nenhum pacote publicado usa o `vite`, e a montagem sai igual, byte a byte.
- **Check 48 do `validate.py`: a plataforma da ficha é o que o pacote exporta, nos dois sentidos** (lote 1, as
  travas). A web lê a superfície que o compilador emite (`api-surface.json`); o nativo, a mesma leitura do check 39,
  que virou a função `_exportados_nativos`. Provado contra o `main` de 20/10/2026: reprova as 56.
- **Check 49 do `validate.py`: o estado que a ficha promete existe no código** (lote 1, as travas). Cada palavra de
  `states` (fora `default` e os universais, que são o check 30) precisa de prova na peça: o estado que se vê, uma regra
  do core com a classe da peça e o seletor do estado; os outros, a palavra no código, nos seletores ou nos tipos da
  assinatura (inclusive a união de textos fixos um degrau abaixo, onde mora o valor de dado). A prova que a leitura não
  acha mora em `PROVA_DO_ESTADO49`, com o motivo (55 linhas, cada uma lida no código); o estado ainda sem código, em
  `EM_DIVIDA49`, com o lote que o constrói (uma: o hover da barra de baixo, lote 2). As duas listas se cobram: reprovam
  a dívida paga e a linha que sobra. Só a web: o nativo não tem CSS. Provado contra o `main` de 20/10/2026: reprova 11.

## [0.36.0] — 2026-10-20

✅ **Publicada em 20/10/2026, por volta das 12:12 (Brasília, medido no npm)**, pelo terminal do Victor, da junção do
pedido #82. O lote U, feito de 17 a 19/10/2026 em oito passos, cada um aprovado na bancada pelo Victor e
juntado no `main` (pedidos #75 a #81): as cores do amarelo (ADR-0073), a bolinha do `Radio`, as faixas do mapa de rede
(MNT-27) e o clique no nó (o pedido 16 do app de topologia); a abertura de página, o aviso de cookies e o `Chip`
(GAR-19 a 22, ADR-0074); e o site com as áreas Getting Started e Releases, os textos para assistentes de IA e o arranjo
de celular e tablet. Fechada em 20/10/2026, a pedido do Victor (os apps consomem pelo npm).

### Novo

- **`Section variant="hero"`, a abertura de página (GAR-21, [ADR-0074](decisions/0074-a-abertura-o-aviso-de-cookies-e-o-chip.md)).**
  A sobrelinha (`eyebrow`), o título (`title`, o `<h1>`; `titleAs="h2"` fora da primeira faixa), o texto
  (`description`), os botões ou o campo de e-mail (`actions`) e a imagem (`media`). `align="start"` (o padrão) põe a
  imagem ao lado do texto a partir de 1024; `align="center"` centra tudo, com a imagem embaixo. No celular, tudo empilha.
  O título cresce 36, 60 (a partir de 768) e 72 (a partir de 1024) com a largura da FAIXA, e não da janela. Os vãos são
  os do início da referência. Quem cobra: `tests/visual/skin.spec.ts`.
- **Os tokens `--text-6xl` (60) e `--text-7xl` (72)** (GAR-22), o degrau seguinte da escala de letras depois do
  `--text-5xl`, com `--leading-none`. Web e nativo (`t.size.text6xl`, `t.size.text7xl`).
- **`Banner variant="consent"`, o aviso de cookies (GAR-19).** Três botões de mesmo peso — "Reject non-essential
  cookies", "Accept all cookies" e "Choose cookies" (em português, os do guia da ANPD) —, a janela de preferências com
  uma chave por categoria (`categories`; as não necessárias começam desligadas, as necessárias ficam "Always on") e a
  confirmação, que recebe o foco. A escolha chega pelo `onConsent(choice, action)`; para mudar depois, o app mostra o
  aviso de novo com `value`. Mora no alto da página e não fica preso à tela. Só na web. Quem cobra:
  `tests/visual/aviso-de-cookies.spec.ts`, no banco novo `apps/keyboard-probe/lote-u.html`.
- **`Chip`, outro nome do Badge** (GAR-20), como o Topbar é do Header: o mesmo componente, na web e no nativo.
  Quem cobra: `tests/visual/skin.spec.ts` (a mesma marcação).

### Mudou

- **As cores do amarelo ([ADR-0073](decisions/0073-no-claro-a-letra-de-destaque-e-o-amarelo-da-marca.md), substitui a
  ADR-0054).** O Victor, olhando o site no tema claro: *"eu odeio esse marrom do modo claro, não conseguimos usar mesmo
  amarelo?"* — e escolheu peça a peça, olhando a bancada:
  - **no tema claro, a letra e o ícone de destaque são o amarelo da marca**, o mesmo do escuro (`primary-emphasis`,
    `primary-outline`, `link`, `link-hover`): o item atual da lateral, os links, o selo primário, a página atual, a
    etiqueta escolhida, o calendário, o link atual do cabeçalho, o botão secundário. Mede 1,75:1 no fundo da página, e
    foi escolhido sabendo disso; antes, o ouro escurecido `#826202`;
  - **o anel de foco do claro é a cor do texto** (14,24:1; 8,13:1 em volta do botão amarelo); antes, o marrom;
  - **o controle marcado é o amarelo nos dois temas** (rádio, checkbox, chave); antes, o marrom no claro;
  - **sobre o amarelo, a letra é o cinza-escuro**, nos dois temas (o token novo `brand-yellow-ink`, 8,13:1): o botão
    principal, o visto, o dia escolhido, o número do aviso e o selo primário cheio; antes, o marrom;
  - **o marrom fica** no bichinho da chave ligada, no centro do pino do `Slider`, no play do `MediaEmbed` e no item
    escolhido do `BottomNav` cheio (`circle-bold`, `capsule`, `expand`) — o token novo `primary-mark`;
  - **a bolinha do rádio é branca** (o token novo `control-selected-dot`);
  - **o play do `MediaEmbed` sem o anel escuro**, e a caixa do vídeo sem o aro escuro de 1 em volta da capa;
  - **o selo primário de contorno escreve com o amarelo puro**, o mesmo do suave; misturado ao texto, ele virava
    mostarda só nesta peça. Na web, só sem `data-brand` (a `lory` não muda).

  Web e nativo. As marcas (`data-brand`) não mudam. Quem cobra: `tests/unit/amarelo-no-claro.test.tsx` (reescrito), o
  axe da varredura, o `marca.spec.ts`, o `tone-contrast.spec.ts` e o `skin.spec.ts`, que aceitam SÓ o `--primary` como
  letra no claro.

### Consertado

- **`DependencyGraph`: o clique de mouse no nó chega ao `onSelect` fora do modo de arrumar** (o pedido 16 do app de
  topologia). O app passava só o `onSelect`, sem `editable` nem `onNodeHover`: o motor tirava o ponteiro do invólucro do
  nó, e o clique no corpo não chegava (pelo teclado chegava); o botão de recolher também não recebia o clique. Os botões
  do nó pegam o ponteiro de volta; sem `onSelect`, o corpo continua sem ponteiro, como a trava pede. Quem cobra:
  `tests/visual/rede-clique.spec.ts` (sem a regra, reprova).

- **`DependencyGraph`: o `layer` passa a valer na arrumação `layered` (MNT-27).** O app de topologia mediu na 0.32.0:
  os dois firewalls da mesma faixa saíam em alturas diferentes, e o secundário caía ABAIXO do núcleo. A opção que ia ao
  motor (`layerChoiceConstraint`) só é lida pelo arrumador interativo do ELK, que o `elkjs` não tem — medido no 0.12.0,
  o mapa saía igual com e sem ela. Agora vai a PARTIÇÃO do motor: nós com o mesmo `layer` saem na mesma altura, e as
  faixas na ordem pedida. O `layer` é ORDEM, não número (0, 5 e 10 viram a 1ª, a 2ª e a 3ª faixa), e vale quando todo
  nó fora de contêiner tem um; o contêiner entra na faixa dele, ou na menor dos nós de dentro, e DENTRO dele o motor
  arruma sozinho (mandar a faixa lá dentro quebrava o mapa inteiro, medido). Com `layer` em só alguns nós, o mapa sai
  como sem faixas e avisa uma vez no console. Quem cobra: `tests/visual/rede-mnt27.spec.ts`, no banco novo
  `apps/keyboard-probe/rede4.html`.

- **`Radio`: a bolinha do marcado fica no centro.** Ela tinha 7 dentro de um miolo de 14 (a metade): a folga de 3,5
  virava 3 de um lado e 4 do outro, e a bolinha ficava meio ponto acima e à esquerda do centro em todo zoom (o Victor
  viu: *"é torta dentro"*). Agora ela tem 6 de 14, como a da referência, encolhida POR ESCALA a partir do miolo
  inteiro. Medido na imagem: no centro no Chrome e no Safari em todo zoom, e no Firefox a 100% (com zoom, ele a põe
  meio ponto de tela fora). Quem cobra: `tests/visual/radio-ponto.spec.ts`.

### ⚠ Pode quebrar

- **A arrumação de quem já manda `layer` em todos os nós muda**: até a 0.35.0 ele era ignorado, e agora as faixas
  valem.
- **Os valores de nove tokens de cor mudam** (ADR-0073): no claro, `primary-emphasis`, `primary-outline`, `link`,
  `link-hover`, `focus-strong` e `control-selected`; nos dois temas, `primary-foreground`, `sidebar-primary-foreground`
  e `control-selected-foreground` (do marrom para o cinza-escuro). Quem usa esses tokens na própria tela recebe a cor
  nova; quem conta com 4,5:1 da letra de destaque no claro deixa de ter. O `brand-yellow-text` continua existindo,
  sem uso nos temas.

### ⚠ Pode quebrar a compilação

- O `AureaStrings` (web) ganhou onze frases, as do aviso de cookies: `consentTitle`, `consentReject`, `consentAccept`,
  `consentChoose`, `consentPreferences`, `consentSave`, `consentRequired`, `consentAccepted`, `consentRejected`,
  `consentSaved` e `consentHide`. Quem monta o objeto INTEIRO com esse tipo (uma tradução própria) precisa delas.

### O site

- **A área "Getting Started" (SITE-03).** A área "Docs" do site tinha uma página. Agora tem 16, na ordem da área da
  referência e com o ícone de cada uma na lateral: **Overview** — Introduction, Quick Start, Design Principles,
  Frameworks, Showcase, Roadmap; **Handbook** — Colors, Theming, Dark Mode, Styling, Animation, Composition, e quatro
  só da Aurea: Density, Icons, RTL e Accessibility. Escolhas do Victor (18/10/2026): ficam fora o que a Aurea não tem
  (CLI, MCP, Figma); Showcase e Roadmap entram. Cada página é um arquivo de texto em `apps/catalog/content/docs/`, lido
  por `scripts/docs-markdown.mjs` (vocabulário fechado: marca desconhecida derruba a montagem) e desenhado com as
  peças da Aurea (o Prose, o CodeBlock, o Table e o Link; nenhuma muda, fora a correção do Prose abaixo). A montagem também derruba link interno que aponta para página
  ou âncora que não existe. A aba do topo passa a se chamar "Getting Started"; no Início continua "Docs", como no
  Início da referência (com o nome longo, o topo do Início quebrava de 776 a 800). Quem cobra:
  `tests/unit/docs-markdown.test.tsx` e `tests/visual/site-getting-started.spec.ts`.

- **Para assistentes de IA (SITE-06).** O topo de cada página ganha o "Copy Prompt" e a setinha do "Copy Markdown",
  como na documentação da referência. A setinha abre "View as Markdown", "Open in ChatGPT" e "Open in Claude"; os dois
  itens que instalam o servidor MCP ficam para quando ele existir (decisão do Victor, 18/10/2026). O "Copy Prompt" copia
  o texto da Aurea — instalar a skill e ler o `llms.txt` —, com um ícone do Phosphor no lugar dos logos de terceiros.
  Ao lado de cada página sai o `.md` dela; e o site publica o `llms.txt` (o índice), o `llms-full.txt` (tudo: a área
  Getting Started, os componentes, os hooks, os padrões, os blocos e as receitas) e o `aurea-agents.md`. A skill mora no
  repositório, em `skills/aurea-uds/SKILL.md` (`npx skills add victor1mor/aurea-uds`), e o `aurea-agents.md` é o corpo
  dela. Três páginas novas, no grupo "UI for Agents": LLMs.txt, Agent Skills e AGENTS.md. O site manda `.md` e `.txt`
  com `charset=utf-8`. Quem cobra: `tests/unit/site-llms.test.tsx` e `tests/visual/site-getting-started.spec.ts`.

- **A área Releases (as notas de versão).** Uma área nova no topo do site, com o foguete, depois de Components, como a
  da referência: "All Releases" (a última no alto, um resumo de cada versão) e uma página por versão, com a data, o
  comando de atualizar (os pacotes da web e, desde a 0.7.0, o do React Native), o que entrou, o que mudou, o que foi
  consertado e o que pode quebrar. Decisões do Victor (19/10/2026): **todas as versões**, em inglês, escritas a partir
  deste CHANGELOG (só o que muda para quem usa), numa área própria; no Início ela não entra, como no da referência. As
  51 versões publicadas têm a sua página; as 8 que saíram dentro de outra são uma seção da nota de quem as publicou. O
  texto mora em `apps/catalog/content/releases/`, e a montagem para se uma versão com data neste arquivo ficar sem
  nota, ou com outra data. As notas entram no `llms.txt` e no `llms-full.txt`. Quem cobra:
  `tests/visual/site-releases.spec.ts`.

- **O site no celular e no tablet, como a documentação da referência** (o Victor, 19/10/2026: *"tudo como ela"*). Medido
  na página dela a 375, 768 e 1100. Mudam o `AppShell layout="docs"` (só esta variação) e o topo do site:
  - **celular:** o topo em duas linhas — a logo e os botões só de ícone (tema, GitHub, a lupa no lugar da busca larga) e
    o botão da gaveta **por último, à direita**; a gaveta abre pela direita, com fundo, e a chave claro/escuro no alto
    dela; o título a 32 da barra do índice;
  - **a barra do índice** (abaixo de 1280): 40 de altura, presa logo abaixo do topo, com o nome da seção em vista; tocar
    desce a lista, e escolher uma seção leva a ela e fecha a lista. O índice deixa de ir para o fim da página;
  - **tablet:** a lateral é coluna desde 768 (era desde 1024);
  - o botão da gaveta do arranjo é o `sm`, como o resto do topo (era 4 maior, fora da linha). Com o dedo, todos sobem
    para 44.
  - **O "Copy Prompt" só nas páginas de começar** (Introduction e Quick Start), como na referência — corrige o SITE-06.
    O Victor perguntou o padrão do mercado: o menu de copiar a página fica em toda página; o texto de configuração, onde
    se configura.

  Quem cobra: `tests/visual/site-celular.spec.ts` (reprova contra o site de antes) e o `site-docs-arranjo.spec.ts`
  (a 768 o texto fica depois da lateral, como lá).

### Consertado no site e no core

- **O Início usa a abertura nova** (`Section variant="hero"`, centrada): o título passa do 30/36/48 da referência ao
  36/60/72 da Aurea (decisão do Victor, GAR-22); os vãos e o texto ficam os mesmos. Quem cobra: o `catalog-sweep.spec.ts`.
- **O comentário do `aurea.css` que citava "o .chip do catálogo"** (GAR-20) passa a dizer que aquela é a classe do site,
  e não peça da Aurea.
- **As travas do CHANGELOG leem a seção em construção.** Enquanto os pacotes não sobem de número, o `validate.py` cobrava
  o nome do componente novo só no `[Unreleased]`, e o aviso de frase nova dentro da `0.35.0`, já publicada. Agora as duas
  leem também a seção `## [x] — em construção` e, depois que os pacotes sobem de número, a da versão datada que ainda
  não foi registrada como publicada.
- **`Prose`: código no meio do texto quebra a linha.** Um `window.Aurea.setDensity("compact")` num parágrafo empurrava
  a página para o lado a 320 (+25, medido na página Density). O `.prose code` ganha `overflow-wrap:anywhere`; dentro do
  `pre` nada muda. Quem cobra: a varredura "nenhuma página rola de lado" (sem a correção, reprova).
- **README:** a frase sobre o que fica no servidor citava o Accordion como "só marcação"; o arquivo dele começa com
  `"use client"` desde a primeira versão pública. Agora cita as peças do `markup.tsx` (ADR-0026).

---

## [0.35.0] — 2026-10-17

✅ **Publicada em 17/10/2026, entre 17:58 e 18:04 (Brasília, medido no npm)**, pelo terminal do Victor, da junção do
pedido #72. O lote T, feito em 17/10/2026 na branch `claude/lote-t`: o mapa de rede (MNT-28) e o site no
arranjo da documentação da referência, medido na página dela (SITE-01, 02, 04, 05, 08 e 09, e os acertos da tarde) —
[ADR-0067](decisions/0067-o-site-segue-a-documentacao-da-referencia.md), seção "Lote T", e a segunda exceção da
[ADR-0072](decisions/0072-sem-linha.md). Aprovado pelo Victor na bancada (*"aprovado, pode seguir"*). Nenhum componente
novo: as peças novas entram como variações.

### Novo

- **`AppShell layout="docs"`** — o arranjo da documentação da referência: um bloco de 1400 no centro da tela, com a
  lateral (220), o texto (912; cada bloco até 900) e, de 1280 para cima, o índice (240 no começo de uma coluna de 268,
  alinhado com a ponta direita da barra). As colunas começam 16 abaixo da barra e param 32 acima da borda de baixo; na
  lateral, 16 dos dois lados e 8 dentro do item (a cápsula a 16, o texto a 24); o índice não mostra barra de rolagem —
  a única região da Aurea sem barra, por decisão do Victor (o teste da barra visível aceita essa e nenhuma outra).
  Abaixo de 1024 a lateral é a gaveta, e o texto fica a 24 da borda. Junto, `topbarTabs`, `topbarCurrentTab` e
  `topbarTabsLabel`, que passam a segunda linha ao `Header`.
- **`Header` com `tabs`, `currentTab` e `tabsLabel`** — a segunda linha da barra: as áreas do site, cada uma com o ícone,
  40 de altura, a atual com `aria-current="page"` e o traço de 2 na cor de destaque. Fica por último na ordem do Tab. No
  celular ela rola de lado, como a da referência (a página não rola), e o anel do foco fica por dentro de cada área.
  Com `tabs`, a barra tem a altura exata, e a linha do `divider` fica pendurada logo abaixo.
- **`Container size="docs"`** (e `maxWidth="docs"` no `Header` e na `Section`): o bloco de 1400, com 24 de recheio de
  768 para cima.
- **Cinco tokens de largura**, medidos na referência: `--docs-width` (1400), `--docs-sidebar-width` (220),
  `--docs-aside-width` (268), `--docs-toc-width` (240) e `--docs-text-width` (900).

### Mudou

- **A linha de ponta a ponta embaixo das áreas do site** é a segunda linha que a Aurea desenha (ADR-0072, item 9), por
  decisão do Victor.
- **O site** (`aureauds.dev`): a lateral sem caixa; tudo num bloco no centro; as áreas com ícone; a caixa do Usage é o
  `CodeBlock` padrão; o anterior e o próximo lado a lado, com a descrição numa linha que termina em "…"; cada área com a
  sua lateral (Docs, Hooks e Tokens usavam a de Components; as páginas de hook marcam "Hooks"); e o anterior/próximo são
  os vizinhos na lateral da área, como na referência (eram por categoria). A 768, a barra numa linha só.
- **`DependencyGraph`, no modo de arrumar (MNT-28): o nó movido volta a ficar alinhado.** Com a grade ligada, o arranjo
  automático já sai na grade de 16, e as linhas do arrumador acompanham o nó. Ao arrastar, o nó encaixa na borda ou no
  centro do vizinho que estiver a até 8, e também onde a linha ligada a ele fica reta; aparece a guia, na cor e na
  espessura do foco (`.graph-guide`). Antes, o nó saía do arranjo fora da grade (0, 270, 540) e só voltava a 528 ou
  544, com um degrau na linha — e a linha que sai de uma porta fora do centro nunca ficava reta.

---

## [0.34.0] — 2026-10-17

✅ **Publicada em 17/10/2026, entre 08:16 e 08:24 (Brasília, medido no npm)**, pelo terminal do Victor, da junção do
pedido #70 (que levou junto o #69, o registro da 0.33.0, juntado antes). O lote S, feito de 16 a 17/10/2026 na branch
`claude/lote-s`: **sem linha** ([ADR-0072](decisions/0072-sem-linha.md)). Nenhum componente novo. O Victor marcou na vitrine o segmentado, as abas e o aviso — *"não tem borda,
não tem linha ao redor, e isso acho bonito"* —, viu a proposta em todas as páginas do site lado a lado com a de hoje, e
depois cada peça que sumiu ao lado da sugestão de fundo: *"caixa B, o resto tudo B"*.

### Mudou

- **Nenhuma peça desenha borda**, na web, no site e no nativo: a cor de toda borda é transparente (a espessura fica — nenhuma
  medida muda) e o anel fino de `box-shadow` sai. O foco continua (o anel; no nativo, a borda da cor do foco).
- **O que sumia junto com o fundo ganha fundo** — medido nas 149 páginas: 81 casos. Fundos translúcidos da cor do texto, que
  se separam de qualquer fundo atrás: `--fill-1` (6%), `--fill-2` (10%: `Input`, `Textarea`, `Select`, `SearchField`,
  `NumberField`, `OTPField`, `InputGroup`, `MultiCombobox`, o `Button` de contorno, `Toolbar`, `CodeBlock`, `LogStream`,
  `FileInput`), `--fill-3` (20%: a marca do `Checkbox` e do `Radio`, o trilho do `Switch`); o tom a 16% no `Button` de
  contorno com tom (22% com o mouse) e no `Badge` de contorno; opacos (`--fill-2-solid`, `--fill-3-solid`) na bolinha do `Stepper`, no
  `Avatar` e no nó do `DependencyGraph`. No nativo, `preenchimento()` e `misturaOpaca()`; o campo dentro do `Card
  variant="brand"` é a tinta dele a 14%, e o `Button`/`IconButton` de contorno ali também.
- **No tema claro, a letra do `Button` e do `IconButton` de contorno com tom de estado** (`info`, `success`, `warning`,
  `danger`) vai 20% para a cor do texto: sobre o tom a 16%, o azul caía a 4,02:1. Medido, o pior caso é o azul com o
  mouse, a 4,64:1 (web e nativo; `tone-contrast.spec.ts` e `native-contorno-tom.test.tsx`).
- **A letra do `Badge` de contorno vai 20% para a cor do texto, nos dois temas**: sobre o acento a 16%, o verde do claro
  caía a 3,79:1 e o `success` do escuro a 4,15:1 dentro do cartão; o pior caso passa a 4,79:1. O suave e o plano têm
  fundo próprio e ficam como eram. No `LogStream`, o nível `info` também (4,08:1 no claro, sobre o fundo novo).
- **O aviso que era linha é fundo**: o campo inválido (`--danger-bg`), o `Card` escolhido (a marca a 12%), o passo com erro, a
  execução rodando ou com erro, a mensagem de erro, o item ativo da mídia, o nó e o contêiner escolhidos do mapa.
- **O que era desenhado com linha virou desenho cheio**: o visto do `Checkbox`, o `Spinner` (o mesmo arco), os pinos do
  `Slider` de cor e da `ColorArea` (branco por baixo, a cor numa bolinha por cima), a amostra do `ColorSwatch` (com sombra), o
  "fora do ar" do `Status`, o traço do `Card accent`, o cursor do `CodeEditor`. No alto contraste do Windows, a rodinha
  do `Spinner` e o visto do `Checkbox` saem da troca de cores e pintam na cor do texto (desenho por máscara é fundo, e a
  troca apagava os dois).
- **O marcador do item atual continua**: a barra do item atual do `TableOfContents` era borda de um lado; volta como
  desenho cheio, no mesmo lugar e com a mesma medida (`tests/visual/indicador-atual.spec.ts`).
- **A única linha**: o `Card variant="outline"` (a caixa da vitrine do Início), clara — o texto a 10%.

### Consertado

- **O passo concluído do `Stepper` nunca ficava amarelo na web**: o componente escreve `step-done`/`step-active` e o core só
  lia `.step.done`/`.step.active`. As duas formas valem (`tests/unit/stepper-estado.test.tsx`).

### ⚠ Pode quebrar

- **Aparência, em todas as peças.** Quem identificava estado pela linha (o inválido vermelho, o escolhido) passa a ver o
  fundo. Variantes que eram a própria linha ficam parecidas com outras: o `Badge` e o `Button` de contorno ganham fundo, o
  `Card variant="contrast"` no escuro perde o contorno amarelo, as `Tabs` `secondary` perdem o fio de baixo, a `Table` perde
  as linhas entre as linhas, o `Card` tocável do nativo fica igual ao comum.
- **Nativo:** `usePeleSobreAMarca()` devolve `backgroundColor` com a tinta a 14% (era `transparent`).

## [0.33.0] — 2026-10-16

✅ **Publicada em 16/10/2026, entre 12:29 e 12:45 (Brasília, medido no npm)**, pelo terminal do Victor, da junção do
pedido #68 (que trouxe junto o #67, o registro da 0.32.0). Seis pacotes entre 12:29 e 12:32; o `native`, o último
da ordem, o npm registra às 12:45. O lote da página inicial contra a referência (o Victor,
15/10/2026: *"analise cada milímetro"* e *"A, B, C, pode"*), feito de 14 a 16/10/2026 na branch `claude/lote-r`, em
passos mostrados na bancada antes do git — [ADR-0071](decisions/0071-a-pagina-inicial-e-a-vitrine-da-referencia.md).
O componente novo: `RadioGroup` na web (o nativo já tinha).

### Novo

- **`RadioGroup` na web** — o grupo de opções da referência, com os nomes do nativo (`value`, `onValueChange`,
  `orientation`, `disabled`, `invalid`) e `RadioGroup.Item` (o `Radio`). As opções são botões de opção nativos com o
  mesmo nome: o Tab entra na escolhida e as setas andam e escolhem. 16 antes de cada opção; na horizontal, 16 entre elas.
- **`Radio` e `Switch` com `description`**: a linha apagada embaixo do nome, como o `Checkbox`.
- **`OTPField` com `groupSize`** (o tracinho a cada N caixas, o 3 + 3 da referência) **e `variant="secondary"`**.
- **`Button` com `appearance="soft"`** (o fundo clarinho do tom e a letra do tom, em todos os tons) e o atalho
  **`variant="danger-soft"`** da referência; **`quiet`** (a letra apagada, um degrau menor).
- **As partes do `Card`**: `Card.Header`, `Card.Title` (`h3`), `Card.Description`, `Card.Content` e `Card.Footer`,
  com as medidas da referência e 12 entre elas.
- **`Alert` com `action`**: o botão do aviso, antes do X; no celular, embaixo do texto.
- **`ListBox`: o `kbd` do item** (o atalho na ponta da linha).
- **`Avatar` com `tone` e `emphasis="soft"`**: a cor da letra ou do ícone de reserva, e o fundo clarinho do tom.
- **`Badge` com `emphasis="flat"`**: o tom de sempre sem a linha em volta.
- **`Header` com `size="sm"`** (56, 6 entre as ações), **`blurred`** (o fundo que embaça; cheio para quem pede menos
  transparência ao sistema) **e `menuActions`** (o que só o menu do celular leva).
- **`ThemeToggle mode="light-dark-system"`** — a chave de três posições da referência — e o **`AureaProvider` com a
  preferência `"system"`** (segue o `prefers-color-scheme` e muda junto), com `onThemePreferenceChange` e o tipo
  `AureaThemePreference`.
- **`Section variant="footer" layout="inline"`**: o rodapé de uma linha.
- **`labelHidden` no `Switch`, no `Radio` e no `RadioGroup`**, o mesmo do `Checkbox`: o nome sai da tela e fica para o
  leitor de tela (a fileira de controles sem nome da vitrine da referência).
- **`Switch` com `indicatorPlacement="end"`**: a chave depois do nome, como o "Allow notifications" da referência — o
  mesmo nome do `RadioGroup` do nativo. O padrão continua `"start"`.
- **O `kbd` do `Button` aceita uma lista** (`["Ctrl", "K"]`): uma caixinha por tecla, como a busca da referência, e o
  leitor de tela recebe a combinação (`Control+K`). Com texto, uma caixinha só, como antes.
- **`leadingIcon` e `trailingIcon` do `Button` aceitam o desenho do app** (`AureaIcon`), como o `Icon` e o
  `IconButton` já aceitavam — o botão "Theme" do site mostra a amostra da marca escolhida no lugar do balde.
- **`CommandPaletteShell` com `onClose` e `label`**: a casca é a mesma janela do motor da `CommandPalette` — o Esc e
  o clique fora avisam, o Tab fica preso e o foco volta a quem abriu. Sem `onClose`, fica aberta até o `open` mudar.
- **A linha entre as seções** da `ListBox`, do `Select` com grupos e dos dois `Combobox`, como em todos os exemplos de
  seções da referência (1 de borda, 8 para dentro de cada lado, 4 em cima e embaixo).

### Consertado

- **O texto do campo com ícone na frente ficava a 24 do ícone** (28 no `lg`), com 13 do outro lado: o campo somava o
  recuo dele aos 12 do adorno. O Victor viu a busca ao lado do campo da referência (*"de um lado é curto, do outro é
  largo"*). Agora, como a referência: 12, o ícone, 12 — e na busca, 12, a lupa, 8. Vale para todo `InputGroup` com
  adorno em linha no início (o `SearchField`, a `CommandPaletteShell`, a busca da `DataGrid`…), na camada responsiva
  também; com o adorno em faixa, o recuo continua.
- **O título e a descrição do `Card.Header` colados**: uma regra `.card-header` da primeira versão pública (cabeçalho
  em linha, 16 de vão e 16 embaixo, que nenhuma peça usava) vinha depois das partes do cartão e os separava em 16.
- **A ficha do `Button`** dizia que o padrão era `secondary` e não listava `tertiary`; o padrão é `tertiary`.
- **As janelinhas ficavam por baixo de um topo fixo** (o Victor: *"a caixa dos temas continua cortando"*): a camada
  delas (`--z-modal`) estava na caixa de dentro (`.popover`, `.menu`, `.tooltip`…), que é estática — e camada em caixa
  estática não vale. Quem flutua é o posicionador do motor. Agora as 13 janelinhas (popover, menus, listas do `Select` e
  do `Combobox`, dica, cartão de passar o mouse, calendário) levam a classe `positioner`, com a camada nela. Quem cobra:
  `lote-r-respostas.test.tsx` (todo posicionador tem classe) e `catalog-sweep.spec.ts` (a borda de cima da escolha de
  tema é da caixa, de ponta a ponta).
- **A chave de três posições pintada, como a de duas era** (o Victor: *"o sol deve ficar amarelo quando clicado e a lua
  quero um preto absoluto"*): a escolhida é branca nos dois temas (como a da referência); a lua e o monitor no preto
  absoluto (21:1); o sol escolhido no amarelo da marca, puro — o amarelo de ícone do tema claro saiu marrom (*"não
  existe sol marrom"*), e das três formas de sol amarelo mostradas rodando o Victor escolheu esta, com o contraste
  medido de 1,91:1 no branco. Tokens novos de base, iguais nos dois temas: `--white` e `--black`.
- **O botão suave no fundo clarinho do próprio tom**: o vermelho, o verde, o amarelo de aviso e o azul de `info` passam
  a usar o fundo dos avisos (`--danger-bg`, `--success-bg`, `--warning-bg`, `--info-bg`) e 8% do tom com o mouse em cima.
  Com o tom a 14% por cima da página, o rótulo `info` caía a 4,10:1 no claro — a conta do teste jogava a transparência
  fora e não via. E as regras gerais de mouse dos tons pintavam o suave por cima da dele (agora `:not(.btn-soft)`).
  Medido: o pior é o `info` do claro, 5,08:1 parado e 4,61:1 com o mouse. Quem cobra: `tone-contrast.spec.ts` (o fundo
  pintado sobre a página, e o mouse de verdade em cima de cada suave).
- **O site — a chave de tema ficava vazia** ao escolher claro ou sistema: a escolhida desenha a forma cheia do ícone,
  e o sprite das páginas só levava a da lua (a página sai pronta no escuro). O gerador agora mede também os três estados
  da chave. **E o topo do Início cortava** de 768 a 949 (duas linhas, passando da borda): como a referência nessa
  faixa, a chave de tema e o GitHub ficam na setinha (a `Popover` da Aurea), o "Theme" fica só de ícone abaixo de 1024
  e o primeiro link passa a se chamar "Docs", o nome do da referência. O Victor viu os dois na bancada.
- **O `AureaProvider` só pergunta o esquema de cor ao sistema quando a preferência é `"system"`** — a primeira versão
  da 0.33.0 perguntava sempre, e os testes de custo pegaram.

### ⚠ Pode quebrar a compilação

- O `AureaStrings` (web) ganhou quatro frases — `themeChoice`, `themeLight`, `themeDark` e `themeSystem` (o nome da
  chave de tema e das três opções). Quem monta o objeto INTEIRO com esse tipo (uma tradução própria) precisa delas.
- Os grupos das fichas (`category`) passaram aos da referência (ADR-0070): quem filtra componentes pelo nome do grupo
  antigo precisa dos nomes novos.
- A caixa da `CommandPalette` e a da `CommandPaletteShell` passaram a ir para o portal, como a do `Dialog`: teste que
  a procurava dentro do contêiner do próprio componente passa a procurar no documento.
- O tipo do `kbd` do `Button` passou a `string | readonly string[]`, e o do `leadingIcon`/`trailingIcon` a
  `AureaIcon`: código que lê essas props de um `ButtonProps` esperando `string`/`IconName` precisa aceitar o resto.
- A classe `.card-header` do CSS deixou de ser o cabeçalho em LINHA (com 16 de vão e 16 embaixo): agora é a coluna do
  `Card.Header`. Quem a usava à mão como linha com ação à direita usa o `Cluster`.

### A busca que fecha, e o Início como o da referência (14/10/2026) — passos da 0.33.0

- **A `CommandPalette` fecha clicando fora, e com o Esc de onde o foco estiver.** O Victor achou no site
  publicado: depois de abrir a busca, nem o Esc nem o clique fora fechavam. A moldura era uma `div` feita à
  mão; o clique no fundo não tinha quem o ouvisse, e depois dele o foco ia para a página, onde o Esc (ouvido só
  no campo) não chegava. Agora a paleta mora na janela do motor (`Dialog`, como a paleta de exemplo dele, 1.6.0):
  fecha pelos dois caminhos, prende o Tab dentro, trava a rolagem de trás e devolve o foco a quem abriu. O
  campo recebe o foco pelo `initialFocus` da janela — com o `autoFocus`, o foco não voltava ao botão. Os nomes
  de classe ficaram (`.command-overlay` é a moldura, `.command-palette` a caixa). ⚠ A caixa agora vai para o
  portal, como a do `Dialog`: teste que a procurava dentro do próprio contêiner passa a procurar no documento.
  Quem cobra: `stable.test.tsx` (clicar fora; Esc com o foco fora do campo) e `catalog-sweep.spec.ts` (os
  dois, o Tab preso e o foco de volta, nos três navegadores) — provados contra a peça velha.
- **`Header` ganha `itemsJustify`** (`"end"`, o padrão de sempre, ou `"start"`): com `"start"` os links ficam
  colados na marca e as ações na outra ponta — a página inicial da referência. Sem a prop, nada muda.
- **`ColorSwatch` com opções ganha `showLabels`**: o nome de cada cor embaixo dela, como a escolha de tema da
  referência. O rótulo inteiro escolhe; o nome é só para os olhos (o botão de opção já o tem). Sem a prop,
  nada muda.
- **O site:** no Início, os links na linha da logo (o `Header` com `items` e `itemsJustify="start"`; no celular
  eles vão para o menu do próprio `Header`); o texto embaixo do título com 18 de letra em 28 de linha, colado
  no título, e 16 entre as outras peças (eram 30,6 e 20); as abas da vitrine no canto. Em todas as páginas, a
  caixa de marca "Aurea ▾" virou o botão **"Theme"** da referência: o balde de tinta, que abre as amostras das
  marcas com o nome embaixo (a `Popover`, o `Button` e a `ColorSwatch` da Aurea). No celular o "Theme" fica só o
  ícone, para a barra caber numa linha (medido: 400 em 375). Depois, com o Victor comparando no monitor de 24" e no
  notebook (15/10/2026): a versão saiu do topo; as letras da referência — o nome 16 em 600, a nota 12; o título com
  48 de linha; a nota virou o link "Open source on GitHub" (sem o número de estrelas, que mudaria a página gerada
  sozinho); e o topo do Início no centro, no `Container` `2xl` (no 24" ia para os cantos). Os botões da direita do
  topo, todos no `sm` (32) e com fundo, como os da referência (32 a 34): eram 36, 26 e um sem fundo. O "Theme" fica
  com a letra do `sm` (14); a 12 da referência nesse botão é mudança de peça.
- **O `IconButton` aceita o desenho do app** (`icon` é `AureaIcon`, 15/10/2026), como o `Icon` (MNT-02) e o
  `IconButton` do nativo (R-11). Quem passa nome de ícone não muda nada.
- **O Início, ponto por ponto contra a referência** (o Victor, 15/10/2026: *"analise cada milímetro"*; medido nas duas
  páginas rodando em 1902, 1440 e 375, e lido no código dela): o logo oficial do GitHub no topo e na nota (só no
  site — [`docs/REFERENCES.md`](docs/REFERENCES.md)); o selo virou link para o que mudou, com o foguete, no `Badge`
  suave; o título 30/36 no celular, 36/40 a partir de 640 e 48/48 a partir de 1024, com o `--tracking-tight`; o texto
  16/24 no celular e 18/28 a partir de 768, em 672; os vãos de 8 abaixo de 1024; as abas da vitrine só a partir de
  1024; a vitrine com 1200 e o conteúdo centrado; da logo ao primeiro link, 32 (o `itemsJustify="start"` do
  `Header`). O que precisa mudar peça ficou na lista da bancada ("Pergunta 7").
- A conta de cor do oklch para o hex saiu do `build-tokens.mjs` para `scripts/cor-oklch.mjs`, que o gerador do
  site também usa (as cores das marcas no "Theme" vêm dos tokens). Os tokens gerados saem idênticos.

### Os grupos da página "All Components" são os da referência (14/10/2026) — aprovado pela bancada

- **Os 15 grupos da referência, em ordem alfabética, e no fim os 3 nossos** (AI & Agents, Code, Communication) —
  [ADR-0070](decisions/0070-os-grupos-sao-os-da-referencia.md). O Victor: *"bancada do lote parte do site da aurea
  aprovado"*. 71 fichas mudaram de grupo: o componente que a referência tem vai para o grupo dela; o que ela não
  tem, para o da peça mais parecida. O menu da lateral continua uma lista alfabética, como o dela. ⚠ O `category`
  da ficha muda — quem filtra componentes pelo grupo antigo precisa dos nomes novos.

## [0.32.0] — 2026-10-14

✅ **Publicada em 14/10/2026, entre 17:56 e 18:07 (Brasília, medido no npm)**, pelo terminal do Victor, da junção
do pedido #66 (o `native` falhou na primeira tentativa e saiu na segunda; o npm o registra às 18:06). O lote único: as peças quase idênticas às da referência. Os componentes novos:
`CloseButton`, `Slider`, `CheckboxGroup`, `ListBox`, `Link`, `ColorSwatch`, `ProgressCircle`, `TagGroup`,
`DatePicker` (na web; o nativo já o tinha), `ColorArea`, `ColorField` e `ColorPicker`.

A regra nova do Victor (11/10/2026): a peça da Aurea é a da referência principal — anatomia,
medidas, estados, comportamento, teclado —, e por cima só entra o que é da Aurea (as cores e os
temas, os cantos 22/32/cápsula, a fonte, os ícones, as densidades, sem degradê, a baixa visão).
O lote junta a rodada 1 do site, a auditoria peça a peça (web e nativo), os pedidos do app de rede
e a escala de toque do nativo.

### Novo

- **`CloseButton`, na web e no nativo** — o botão de fechar da referência: um círculo no cinza
  neutro com o X esmaecido, que já se chama "Close" ("Fechar" em `ptBR`); `label` diz o que fecha,
  `children` troca o X. Web: 24, X de 16, a área de toque de 44 em volta sem o círculo crescer.
  Nativo: 40 (a escala de toque, abaixo), X de 20, toque estendido em 12.
- **O peso `bold` no `Icon`**, só para os nomes desenhados nele — hoje, o `x` (o traço do
  `CloseButton`). Os outros nomes pedidos em `bold` desenham o regular. No sprite, `i-x-bold`; no
  nativo, `@aurea-uds/native/icons/x-bold` (registre como `"x-bold"`).
- **A escala de toque do nativo** (`touch-control-h-sm/md/lg`, [ADR-0066](decisions/0066-a-peca-e-a-da-referencia-e-o-nativo-tem-escala-de-toque.md)): 40 · 48 · 56 no
  confortável, como o pacote nativo da referência; 36 · 44 · 52 no compacto e 44 · 52 · 60 no
  espaçoso. A web continua na escala dela.
- **A entrelinha de cada título** (`text-4xl-leading` … `text-lg-leading`): 40 · 36 · 32 · 28 · 28 ·
  24 para os títulos de 36 · 30 · 24 · 20 · 18 · 16, como na escala publicada da referência — no
  `Heading`/`Text type="h*"` (web e nativo) e nos títulos do `.prose`.

- **`Button variant="tertiary"`**, o fundo neutro com a letra normal — o `secondary` de até a 0.31.0.
- **`ButtonGroup`**: `variant`, `size` e `disabled` valem para todos os botões de dentro (cada um
  pode trocar o seu), `fullWidth` e `detached`. **`ToggleGroup`**: `size`, `fullWidth` e `detached`.
- **`Toggle variant`**: `default` (fundo neutro, o padrão) ou `ghost` (sem fundo, o de antes).
- **`Slider`** — o controle deslizante DESENHADO da referência (decisão do Victor: "Slider novo"):
  rótulo e valor em cima, trilho de 20 com o preenchimento, alça em cápsula de 28 × 20 com o miolo
  de 24 × 16 na cor de letra sobre o amarelo; um valor ou dois (`defaultValue={[20, 80]}`, `thumbLabels`), vertical, valor formatado pelo
  `Intl` (`format`, `locale`), `onValueChange` e `onValueCommitted` com o NÚMERO. O motor é o que a
  Aurea já usa. O `Range` (o do navegador) continua igual.
- **`CheckboxGroup`** — o grupo de caixas da referência: rótulo, descrição, as caixas e o erro; guarda
  a lista do que está marcado (`value`, `onValueChange`); cada `Checkbox` de dentro diz o seu `value`.
- **`ListBox`** — a lista de opções solta da referência: ícone, descrição, seções, escolha de nenhum
  (lista de ações, `onAction`), um ou vários; o teclado do padrão do APG (setas, Home, End, Espaço,
  Enter, a primeira letra).
- **`Field required`**: o asterisco vermelho depois do rótulo (escondido do leitor de tela) e o
  `required` no controle.
- **`Input` e `Textarea` `variant="secondary"`**: o fundo neutro, sem borda à vista, para dentro de
  cartão.
- **`Tabs variant="secondary"`** — a aba secundária da referência: sem trilho, um fio embaixo da
  lista e a escolhida com o fio da casa (o nativo já tinha, R-12).
- **`Pagination`**: `variant` (`numbers`, o novo padrão; `simple`, só anterior e próxima; `compact`,
  o desenho de até a 0.31.0), `summary` (o resumo à esquerda), `href` (cada página vira um link de
  verdade, que o buscador segue — GAR-18), `siblings` e `label` (o nome do marco).
- **`Accordion`**: `variant="surface"` (num cartão), `multiple` (vários abertos), `defaultValue` e o
  item `disabled`.
- **`Sidebar placement="right"`** e a coluna da direita do **`AppShell`** (`aside`, `asideLabel`) — o
  "Nesta página" de uma documentação, de 1280 para cima; abaixo, depois do conteúdo (DOC-01).
- **`Sidebar variant="plain"`** — a lateral SEM CAIXA (sem fundo, sem linha, sem sombra), com o lugar e a
  altura da flutuante: os itens soltos na página, como o "On this page" da documentação da referência. E
  **`AppShell asideVariant`**, a variante da coluna da direita (padrão: a mesma da esquerda) — o site usa
  `asideVariant="plain"`. "plain" é o nome que a Aurea já dá ao "sem caixa" (`contentVariant`, o painel do
  `Tabs`, o `KPI`).
- **`Sidebar scrollbar`** (`hover`, o padrão novo, ou `visible`) e **`AppShell sidebarScrollbar`**, que o
  repassa — ver "Mudou".
- **`Card variant="outline"`**, na web e no nativo — o cartão da cor de onde ele está, só com a linha em
  volta (a caixa grande do Início da referência; o site usa na vitrine). O nome é o da referência para "sem
  fundo, com contorno"; o `transparent` do cartão dela tira também a linha.
- **`DatePicker` na web** ([ADR-0068](decisions/0068-o-datepicker-da-web-e-componente.md), escolha do Victor:
  *"data B"*), em `@aurea-uds/react/calendar` — o mesmo nome e as mesmas props do nativo (`value`,
  `onChange`, `minimumDate`, `maximumDate`, `disabled`, `size`, `format`, `placeholder`, `icon`), mais
  `defaultValue`, `name`, **`range`** (o intervalo, como variação) e **`locale`**. O gatilho é o campo do
  `Select` com o calendário no lugar da seta; a janela é o `Calendar` num popover, com nome. A data única fecha
  ao escolher; o intervalo, no segundo clique, e cada abertura começa um intervalo novo. O formulário recebe a
  data LOCAL (`aaaa-mm-dd`; o intervalo, `aaaa-mm-dd/aaaa-mm-dd`). Dentro de um `Field`, o rótulo nomeia o
  gatilho, e a janela do calendário APONTA para ele (`aria-labelledby`).
  - **A língua é o `locale`** (escolha do Victor, 13/10/2026): o mesmo objeto que o `Calendar` recebe
    (`import {ptBR} from "react-day-picker/locale"`), e o campo e o calendário mudam JUNTOS. Sem ele, inglês, o
    padrão do motor. Nunca a língua do ambiente: com ela, o servidor e o navegador escreviam textos diferentes
    e a página perdia a hidratação (medido no catálogo). O texto da data leva `lang` com a língua dela.
- **`ColorArea`** ([ADR-0069](decisions/0069-escolher-cor-a-excecao-ao-gradiente-e-o-motor-nosso.md), escolhas
  do Victor: *"cor A"*, *"área de cor como peça nova"*, motor *"como o calendário"*) — o quadrado em que se escolhe
  a saturação e o brilho de um matiz, pelo ponteiro, pelo toque e pelo teclado (as teclas da referência). Ou
  qualquer par de canais de HSB, HSL ou RGB, com o terceiro parado (`colorSpace`, `xChannel`, `yChannel`, o Victor:
  *"todos, com transparência"*), e a grade de pontinhos da referência (`showDots`). O
  valor é hex, com `value`, `defaultValue`, `onValueChange` e `onValueCommitted`, o idioma das peças de entrada
  da web. Por dentro, dois `range` escondidos, um por eixo, anunciados como controle 2D, com o NOME da cor na
  língua do app ("vivid blue", "azul vivo"). Puxar até o cinza não troca o matiz. Sem dependência nova.
- **`Slider channel`, as trilhas de cor** (ADR-0069, escolhas do Victor: *"a trilha de cor segue como variação
  do Slider"* e *"todos, com transparência"*) — um canal da cor: `hue`, `saturation`, `brightness`, `lightness`,
  `red`, `green`, `blue` ou `alpha` (`colorSpace` diz o espaço do matiz e da saturação). A trilha pintada com o
  canal, sem o preenchimento; a do alfa sobre o xadrez; o pino redondo de 16 na cor do valor (o da referência), o
  valor escrito ("210°", "80%") e o nome da cor para o leitor de tela ("Hue 210°, vivid blue"). Como na
  referência, o VALOR da trilha de cor é a COR (hex, `rgb()`, `hsl()`, `hsb()`), e o `onValueChange` devolve o
  hex: várias trilhas repartem a mesma cor. O número é escrito pela Aurea, e não pelo `Intl` do motor: ele
  formata na língua do ambiente, e o servidor e o navegador escreveriam "210 °" e "210°".
- **`ColorSwatch options`, as amostras para escolher** (ADR-0069, a "C" do Victor, *"como variação do
  ColorSwatch"*) — com `options` (hex ou `{color, label}`), `name` e `label`, a amostra vira um grupo de escolha: a
  paleta fechada. São botões de opção NATIVOS, então a escolha única e as setas são do navegador, sem
  JavaScript, e ela continua marcação pura (sai pronta do servidor). O desenho é o da referência: opção de 32,
  borda de 2, vão de 8; a escolhida com a borda na cor dela, encolhida a 77%, e o "visto" na tinta que contrasta
  MAIS com a cor — a conta da WCAG (no amarelo da Aurea, preto). Avisa pelo `onChange` do navegador, como o
  `Radio`. Os exemplos da referência entram todos: os cinco tamanhos, uma cor que não se escolhe (`disabled` na
  opção), em coluna (`layout="stack"`) e outra marca no lugar do "visto" (`indicator`). O foco é uma linha só
  (ADR-0059): na escolhida, a borda da cor vira a cor do foco e o anel encosta nela — a referência mostra borda +
  vão + anel, e a varredura do catálogo reprovou.
- **`ColorSwatch`: a cor transparente mostra o xadrez** (o Victor: *"xadrez sim, quadrado não"*) — hex de 4 ou 8
  dígitos, `rgba()`, `hsla()`. A amostra continua só redonda.
- **`ColorPicker`** (ADR-0069, escolhas do Victor: *"ColorPicker componente"*, *"cor A com C como variação"*) — o
  gatilho é a amostra com o nome; a janela traz a área, a trilha do matiz e o CAMPO DO CÓDIGO, sempre (o Victor:
  *"sempre com campo do código e teclado"*). `swatches` acrescenta amostras prontas, com o nome de cada cor na
  língua do app; `variant="swatches"` é a paleta fechada (a "C"): só as amostras e o código. O código vale ao
  confirmar (Enter ou sair do campo); texto que não é cor volta. No cinza, a trilha do matiz continua mexendo o
  fundo da área (o hex não muda, o matiz sim — o teste pegou o defeito na primeira versão). A janela também se
  MONTA, como na referência (`children`): a `ColorArea`, o `Slider` com `channel` e o `ColorField` de dentro, sem
  valor próprio, repartem a cor do seletor — o catálogo traz os dois exemplos dela, "com campos" e "com trilhas".
- **`ColorField`** (ADR-0069, escolha do Victor: *"Pode, componente novo"*) — o campo de cor da referência: a
  amostra na frente e o código (hex, `rgb()`, `hsl()` ou `hsb()`), que vale no Enter ou ao sair do campo; texto
  que não é cor volta, e o vazio limpa (avisa com `""`). Com `channel`, um canal só, como número, com as setas,
  Page Up/Down e Home/End. É o `Input` da Aurea, com as mesmas peles (`size`, `variant`); dentro do `Field`, o
  rótulo, a descrição e o erro são os dele, e `name` manda o hex no formulário.
- **`CommandPalette`**: os grupos com título (`group` no item, DOC-06) e a linha de atalhos embaixo
  (`shortcuts`, ligada; DOC-07).
- **`Dialog` e `ConfirmDialog`**: `icon` (num círculo de 40 em cima do título, como o da referência),
  `iconTone` (`neutral`, `brand`, `info`, `success`, `warning`, `danger`; no `ConfirmDialog`, segue o
  `destructive`) e `placement` (`auto`, `center`, `top`, `bottom`).
- **`Drawer`**: os quatro lados (`side="top"` e `side="bottom"` — o painel que sobe de baixo no celular,
  WEB-06), `footer`, e arrastar para fechar no sentido do lado (o motor de gaveta do Base UI). A de cima
  e a de baixo têm a alça.
- **`Tooltip`**: `arrow`, `delay` e `closeDelay`. **`Popover`**: `arrow`. A seta é opcional, como a da
  referência; o desenho é nosso.
- **`Link`** — o link de texto da referência: peso médio, a cor de link, sem sublinhado (aparece com o
  mouse); `external` abre noutra aba com a seta; `disabled` não navega.
- **`ColorSwatch`** — a amostra de cor da referência, só redonda e sem o xadrez (decisão do Victor):
  `color`, `size` (xs 16 a xl 40) e `label` (o nome para o leitor de tela).
- **`ProgressCircle`** — o progresso em círculo da referência (20 · 28 · 36), com as cores do `Progress`;
  sem `value`, gira.
- **`TagGroup`** — o grupo de etiquetas da referência: escolha de nenhuma, uma ou várias, o X de tirar
  (`onRemove`), descrição e erro; um ponto de Tab só, setas entre as etiquetas, Delete tira.
- **`Badge tone`** — o nome do nativo para a cor (DOC-11: os mesmos nomes na web e no nativo).
- **`Alert variant="accent"`** — o acento da referência, na cor de link da Aurea (o `info` continua).
- **`Text`, `Heading`, `Paragraph` e `Code` com `tone`** — o nome do nativo para a cor do texto (DOC-11):
  `default`, `muted`, `subtle`, `primary`, `link`, `danger`, `success`, `warning`, `info`. Vence o `color`.
- **`CodeBlock preview`** (DOC-02) — a caixa de exemplo do site da Aurea, agora no pacote: as abas Prévia |
  Código, a prévia no fundo afundado e o código sem moldura.
- **As fichas sem número de pedido nem versão** (DOC-15): os 72 textos públicos (o resumo e as descrições
  das props, que o site mostra) dizem o que a peça faz hoje; o histórico fica aqui. O check 47 do
  validador reprova a volta.
- **`Spinner size="xl"`** (40). **`Progress`**: `showLabel` (o rótulo à mostra, no alto à esquerda),
  `showValue` (o "60%" à direita) e `size` (o trilho de 4, 8 ou 12). **`Skeleton animation`**: `pulse`
  (o padrão) ou `none`; o "shimmer" da referência é degradê e não entra.
- **`AureaProvider toastPlacement`**: onde a pilha de avisos mora (`bottom`, o padrão; `bottom-start`,
  `bottom-end`, `top`, `top-start`, `top-end`). E o aviso aceita `actionProps` (a ação, um botão pequeno
  terciário) e mostra o `loading` do `promise()` do motor girando.

- **Nove peças novas no nativo** (passo 9b), com a API da web e o desenho do pacote nativo da referência:
  - **`Accordion`** — `items`, `variant` (`default`, `surface`), `multiple`, `defaultValue`, e `value` com
    `onValueChange` (o controlado da referência, que a web não tem). A seta gira numa mola; a resposta entra
    esmaecendo; o realce do dedo é em cápsula, como na web.
  - **`ScrollShadow`** — "tem mais para lá": um FIO de 1 na ponta onde há conteúdo escondido, e só lá (a
    referência usa um degradê; a Aurea não tem degradê — decisão do Victor). E a lista mora numa superfície
    da Aurea, como o `Accordion` no cartão: fundo do cartão, canto 22, a sombra de superfície (a referência
    não tem caixa; pedido do Victor). `variant="plain"` tira a caixa, para dentro de um cartão — aí o fio
    recua 22 dos lados, para não fazer quina. `orientation`, `visibility`, `isEnabled`; respeita a lista
    invertida.
  - **`SkeletonGroup`** (e `SkeletonGroup.Item`) — um comando para vários esqueletos: `isLoading`,
    `isSkeletonOnly` e `animation`, com UM pulso para o grupo inteiro. O **`Skeleton`** ganhou `isLoading`,
    `children` e `animation`: com `isLoading={false}` a caixa sai e o conteúdo entra esmaecendo.
  - **`PressableFeedback`** — o alvo de toque que responde: encolhe um pouco com o dedo (0,985 numa peça de
    300, proporcional), e três partes que se combinam: `.Highlight` (a camada que acende), `.Ripple` (a onda
    que nasce no dedo, de uma cor só) e `.Scale` (a escala num filho).
  - **`Slider`**, **`OTPField`** e **`TagGroup`** — os mesmos da web, no toque: um valor ou dois, vertical e
    valor formatado; o código em casas; as etiquetas com escolha e o X de tirar (o X é irmão da etiqueta, e
    não filho, para o VoiceOver não esconder nenhum dos dois).
  - **`Popover`** e **`DropdownMenu`** — o painel com título e seta, e o menu com o MESMO `MenuEntry` da web
    (ação, link, alternável, escolha única, submenu que abre no lugar, seção). Só no nativo, por enquanto: o
    `destructive` do item de ação. A janela pinta o fundo pelo tema do app.

- **O mapa de rede, os pedidos do app (passo 10):**
  - **`GraphEdgeItem.status`** (MNT-26) — o ESTADO da linha, como o selo do nó: `label`, `tone`
    (`neutral`, `info`, `success`, `warning`, `danger`) e um `mark` opcional, o sinal no meio da linha (o ×
    do "Caído"), ao lado da marca do tipo. O tom pinta o traço na cor de letra e borda sobre a tela (o par
    `-400`); no alto contraste, a linha de cor continua de cor. A linha com cor tem o DOBRO da espessura
    (ordem do Victor): medido com o mapa no "caber na tela", a linha de 1 não chegava à cor de verdade em
    ponto nenhum e a verde parecia cinza; com 2, a cor aparece. As três espessuras dobram juntas, para a
    velocidade continuar legível entre as linhas com cor.
  - **A legenda do mapa em duas partes** (escolha do Victor, depois de pesquisar as ferramentas de mapa de
    rede que ele indicou): "Tipo de ligação" (o `legend`, pelo desenho, SEM cor) e "Estado" (o
    `status.label`, na cor), cada uma com o título à vista. Cada amostra mostra o que todas as linhas da
    fileira têm em comum. Com uma parte só, a legenda é a lista de antes, sem título — quem usa `mark` com um
    `legend` de estado (como até a 0.31.0) vê a mesma legenda.
  - **`@aurea-uds/react/graph-worker`** (MNT-22) — o trabalhador do arrumador por um caminho da Aurea. No
    Vite: `import TrabalhadorDoMapa from "@aurea-uds/react/graph-worker?worker"` e
    `layoutWorker={() => new TrabalhadorDoMapa()}`. É uma linha que importa o trabalhador do `elkjs` (o peer
    opcional): o app não importa mais o motor por fora, e o `elkjs` não é copiado para dentro do pacote.
  - **O teclado do mapa de leitura** (MNT-21, opção "A" do Victor) — o mapa é UMA parada de Tab (o nó
    atual: o último visitado; no começo, o primeiro); as setas andam de nó em nó; com o nó em foco, o Tab
    passa pelo botão de fechar dele (e o do contêiner em volta) e pelas linhas dele, e depois sai do mapa.
    Numa linha em foco, as setas levam às pontas dela. O link de crédito do motor sai do Tab. O app mediu 87
    paradas, com as 59 linhas antes de qualquer nó.
- **`DataState catchErrors` e `onCatch`** (MNT-25), na web e no nativo — a barreira de erro, como variação
  do `DataState` (escolha do Victor; escrita na Aurea, sem dependência nova): o que quebra ao desenhar o
  conteúdo vira a cara de erro dele, com "Tentar de novo", e o resto da tela fica. `onCatch` (e não
  `onError`, que é o evento do HTML) recebe o erro para o app registrar.

### Mudou

- **A regra "sem gradientes" ganha UMA exceção** ([ADR-0069](decisions/0069-escolher-cor-a-excecao-ao-gradiente-e-o-motor-nosso.md),
  escolha do Victor: *"cor A"*): pintar as cores que se escolhem — a área e a trilha de cor —, e só no
  `packages/react/src/color.ts`. O CSS do core continua sem gradiente nenhum. A trava (check 4 do
  `validate.py`) passou a varrer também o código dos componentes: antes, um gradiente posto pelo React
  passaria calado.
- **`Field`: o `<label>` tem `id`**, além do `for` (escolha do Victor, 13/10/2026), como o rótulo da biblioteca
  de acessibilidade do mercado — outra parte do controle pode apontar para ele (a janela do `DatePicker`).
  Nada muda na tela.
- **O site (aureauds.dev) segue a documentação da referência** ([ADR-0067](decisions/0067-o-site-segue-a-documentacao-da-referencia.md),
  escolha do Victor): o topo em duas linhas com a logo da Aurea; o menu em ordem alfabética, com os selos
  "New" e "Updated" tirados dos dados; a página de componente na ordem dela — o título com "Copy Markdown",
  as pílulas "Source" e "Styles source", Usage, Examples, Styling Reference, API Reference, Related
  Components e os cartões de anterior e próxima, sem trilha e sem "Installation" por página (ela mora no
  novo Getting Started); o "All Components" em `components.html`, em grade de 3, com o componente de
  verdade, parado, em cada cartão; e o Início em `index.html`. As abas Preview | Code continuam as da Aurea.
  A lateral da esquerda é a superfície flutuante da Aurea, e o "On this page" da direita é a `Sidebar`
  sem caixa (`asideVariant="plain"`). A busca é a `CommandPalette`, em toda página: o botão "Search" do
  topo (no Início, só o ícone, como o da referência) e o Ctrl+K (⌘K no Mac) abrem, os resultados vêm em
  grupos (Pages, Components, Hooks, Patterns, Blocks, Recipes) e o Enter leva à página. O índice sai dos
  mesmos dados das páginas (`assets/search-index.js`); sem JavaScript, o botão é um link para o "All
  Components". A vitrine do Início é o `Card variant="outline"`. Dois exemplos encolheram para caber na
  prévia da coluna nova (ADR-0002: quem cede é o exemplo): o rodapé de site com duas colunas de links, e o
  "Analytics workbench" com o "Export" sem ícone.
- ⚠ **A barra de rolagem da `Sidebar` é clara e some parada** (o Victor, 13/10/2026: *"pode alterar o
  atual para ser claro e sumir a rolagem"*), como a da documentação da referência. Ela continua nativa e
  no mesmo lugar (nada pula), e aparece com o ponteiro em cima, com o foco do teclado dentro, e sempre em
  tela de toque. A barra de antes, sempre à vista, é a variante `scrollbar="visible"`. As outras regiões
  que rolam não mudam.
- ⚠ **Os títulos de grupo da `Sidebar` e o título do `TableOfContents` são os da referência:** letra 14, sem
  maiúsculas — o do menu em peso médio, na cor do texto da lateral; o do sumário esmaecido, com o ícone de
  linhas ao lado, desenhado pelo CSS num `span.toc-label-icon` novo (o sumário não passa a depender do
  arquivo de ícones). Eram 12 e 11, em maiúsculas espaçadas.
- ⚠ **Os itens da `Sidebar` que não são o atual ficam esmaecidos**, como os da referência (escolha do Victor,
  vendo os dois rodando): o cinza sai da cor da própria lateral, e o item acende ao passar o mouse; o título
  de grupo e o item atual ficam fortes. Contraste medido do item contra a lateral: 7,6:1 no escuro e 5,4:1
  no claro (na marca `lory`, 7,8:1 e 5,6:1); era 14,5:1.
- **O "caber na tela" do mapa reserva em cima a barra do modo de arrumar e os botões de zoom** (MNT-24) — o
  nó de cima ficava atrás da barra até a pessoa rolar. A reserva é medida (a barra quebra em mais linhas na
  tela estreita); a barra que aparece depois desce o mapa o tanto dela, sem mexer no zoom.
- **O `TreeView` e a `NavList` não alargam mais a página** (MNT-23) — o rótulo não quebra linha, e numa
  coluna `1fr` de grade ou num filho `flex: 1` a peça pedia o rótulo inteiro como largura mínima (medido:
  a caixa de 360 ia a 820). A trilha do texto virou `minmax(0,1fr)` numa grade: pede zero e, quando há
  espaço, mostra o texto inteiro. A linha não muda de lugar nem de altura.
- **O `sideEffects` do `@aurea-uds/react` vira uma lista** com o `dist/graph-worker.js` (o import dele É o
  efeito); os outros arquivos continuam sem efeito colateral.
- ⚠ **`Button variant="secondary"` passa a ter a LETRA DA MARCA** sobre o fundo neutro, como a
  referência (decisão do Victor, 11/10/2026: a opção "A"). **O `Button` sem `variant` NÃO muda**: o
  padrão passa a ser o `tertiary`, que é a cara de sempre (a classe sai `btn-tertiary`, e não mais
  `btn-secondary`). A regra dela: salvar é o primário, editar o secundário, cancelar o terciário —
  por isso o "Cancelar" do `ConfirmDialog` e o "Negar" do `ApprovalCard` passam a `tertiary` e não
  mudam de cara; o exportar da `DataGrid` e os botões do `FileInput` continuam `secondary` e ganham a
  letra da marca. Quem quer o neutro num botão `secondary` escreve `tertiary`.
- **O botão**: 16 dos lados (era 15), `lg` com 16 (era 20); o ícone tem 16 em tela de 640 para cima e
  20 abaixo, e 16 sempre no `sm` e no `xs` (era 20 sempre) — como a referência.
- ⚠ **`ButtonGroup` e `ToggleGroup` COLADOS** numa cápsula: vão 0, canto só nas pontas, um fio de 1
  (a cor do texto a 15%) entre os botões, sem o encolher ao apertar, e o contorno que não dobra.
  Eram cápsulas soltas com vão de 4, que quebravam linha: quem quer assim passa `detached`.
- **`Toggle`**: passa a ter o fundo neutro (`variant="default"`), como o da referência; o ligado
  continua o "selecionado" da Aurea. Era sem fundo: quem quer assim passa `variant="ghost"`.
- **`IconButton` dentro de um `ButtonGroup` com `variant`** segue o grupo; solto, continua fantasma.
- **Os campos**: 12 dos lados no campo e na área de texto (eram 13 e 14), e a área com 8 em cima e
  embaixo (era 12); rótulo peso médio (era 600); a dica e a descrição 12/16 sem negrito; o erro com
  4 de recuo.
- ⚠ **`NumberField` em grupo**: um grupo só, com a borda e o fundo de campo, e os botões de mais e
  menos DENTRO dele (40 de largura, ícone 16, um fio entre cada botão e o número), como o da
  referência. Eram dois botões fantasma soltos ao lado do campo. No toque, o grupo tem 44.
- **`OTPField`**: a casa de 38 × 40 com o número de 18 em seminegrito (era 36 × 36, letra 14).
- **Caixa e opção**: a marca de 16 (era 18), o canto da caixa 6 (`--radius-xs`, era 5 cru), 12 até o
  texto, o texto peso médio (o da caixa era negrito), a descrição 12/16. A opção marcada fica CHEIA,
  com o ponto no meio.
- **`Switch`**: o trilho de 40 × 20 (sm 32 × 16, lg 48 × 24; era 42 × 24), a bolinha em cápsula de
  22 × 16, 12 até o texto, peso médio.
- **`Kbd`**: a tecla da referência — 24 de altura, 8 dos lados, letra 14 peso médio na fonte do
  texto, fundo neutro, sem borda —, em cápsula, e redonda quando é um caractere só (`kbd-single`,
  posto pelo componente). Era 20, letra 11 na fonte de código, com borda. Dentro do botão, 20.
- **A altura `sm` e `lg` dos controles da web**: 32 e 40 (eram 30 e 42), como a referência; o `md`
  continua 36. Compacto 28/36 (era 28/38), espaçoso 36/44 (era 34/48).
- **Títulos**: a entrelinha deixa de ser 1,2 em todos (era 43 no título 1 e 19 no título 6).
- **Abas e segmentado**: o trilho com 4 de recheio e sem vão, a aba de 32 (o `sm`), 16 dos lados,
  peso médio — o trilho dá 40 (era 36).
- **`Breadcrumb`**: vão 6 (era 7), peso médio, sublinhado com o mouse, a página atual na cor do texto
  e em peso médio (era negrito), o separador de 12 (era 16).
- ⚠ **`Accordion`** — o da referência, com o realce em cápsula (decisão do Victor): sem caixa em volta
  (era uma borda em cima e embaixo), um fio entre os itens, a pergunta com 16 de todos os lados, a seta
  de 16 no FIM, que vira ao abrir (era o marcador do navegador, no começo), a resposta 14 esmaecida, e
  **um aberto de cada vez** (abrir um fecha o outro, como o dela; `multiple` volta ao de antes).
- ⚠ **`Pagination`**: o padrão passa a ser os NÚMEROS das páginas, como o da referência, com a página
  atual no "clarinho" (decisão do Victor). O desenho de antes continua como `variant="compact"`.
  `onPageChange` deixa de ser obrigatório (com `href`, a página pode só navegar).
- **`CommandPalette`**: a lista mora DENTRO da caixa da paleta (era um popup embaixo do campo), e o
  primeiro resultado já vem marcado.
- ⚠ **`Dialog` e `ConfirmDialog`** com a anatomia da referência: o X é o `CloseButton`, solto no canto
  a 16 da borda (era um botão fantasma no fim do cabeçalho); o título tem 16, peso médio; o corpo é de
  14/20 na cor esmaecida, e é ELE que rola — o cabeçalho e o rodapé ficam (rolava a janela inteira); 8
  entre o cabeçalho e o corpo, 20 antes do rodapé, 8 entre os botões. **No celular a janela senta
  embaixo** (`placement="auto"`, o padrão dela; `center` volta ao meio); da tela, ela guarda 16 no
  celular e 40 de 640 para cima (era 20 sempre). Entra crescendo e sai encolhendo.
- ⚠ **`Drawer`**: as laterais têm 320 no celular e 384 de 640 para cima, nunca mais que 85% da tela
  (era até 480); o canto 22 do lado de dentro; o fundo das janelas (era o da superfície 1); o conteúdo
  vai num corpo de 14 esmaecido que rola, e o X é o `CloseButton` no canto. O lado padrão continua a
  direita (o dela é embaixo).
- **`Tooltip`**: recheio de 8 (era 6 e 10), letra 12/16, até 320 de largura (era 260), o fundo das
  janelas (era o afundado); abre com 1,5 s de mouse parado e fecha 0,5 s depois de sair (era 0,6 s e na
  hora — o tempo da referência); pelo teclado, na hora. E o gatilho que não é focável sozinho (um
  `<span>`, um `Badge`) passa a receber o foco, como botão — a dica sobre um texto abria só com o
  `tabIndex` do app (C-11).
- **`Popover`**: a letra de 14, e o título em peso médio (era negrito).
- ⚠ **`Table` e `DataGrid`** com a pele da referência (HER-13, *"tabela quero como essa"*): a moldura
  cinza sem borda, o cabeçalho sobre ela — 12 peso médio esmaecido, SEM caixa-alta (era caixa-alta com
  espaçamento), um fio de 16 entre as colunas — e o corpo como um cartão por dentro, com o canto da casa
  nas pontas; as células com 12 em cima e embaixo e 16 dos lados (eram 14 dos lados e a altura da
  linha), letra de 14; o escolhido da `DataGrid` no clarinho. No celular, a tabela rola de lado dentro da
  moldura (a "A"). A densidade continua mexendo na altura das linhas. O título (`caption`) fica em cima,
  alinhado ao texto das colunas (o navegador o centralizava).
- **`Badge`**: as medidas do Chip da referência — o vão de 4 entre glifo e texto (era 6), `sm` com 6 até
  o texto (era 8) e `lg` com 14 (era 12); a linha de 16 (era 1, e a letra encostava).
- **`Avatar`**: 32 · 40 · 48 (eram 32 · 36 · 40, a altura do botão), com a letra de 12 · 14 · 16 em peso
  médio (era negrito).
- **`Card`**: o recheio de 16, o da referência (era 20; compacto 12, espaçoso 20 — a diferença de 4 entre
  as densidades continua); o título 14/24 e a descrição 14/20 colada nele.
- **`Calendar`**: o mês no começo e as duas setas juntas no fim (eram uma de cada lado do mês), botões de
  24 na cor de letra da marca; o dia redondo em peso médio; HOJE no clarinho (era um anel); o de fora do
  mês a meia força; o desligado riscado.
- ⚠ **`Alert`** é o da referência (*"igual ao dela"*): fundo de CARTÃO, sem borda, com a sombra de
  superfície (até a 0.31.0 a cor do estado tingia o fundo e a borda); 12 em cima e embaixo e 16 dos lados,
  16 entre as partes; o ícone de 16 numa caixa de 24; o título 14/24 peso médio NA COR DO ESTADO, e o corpo
  esmaecido; o X de dispensar é o `CloseButton`. O `Banner` não muda.
- ⚠ **`Spinner`**: a escala da referência — 16 · 24 · 32 · 40 (era 16 · 20 · 24) — e o componente nasce no
  `md`, **24** (era 16). O glifo de dentro do botão continua com 16.
- **`Skeleton`**: o canto 8 (`--radius-sm`, era 7 cru), e parado para quem pediu menos movimento ao sistema.
- ⚠ **O NATIVO NA ESCALA DE 48** (ADR-0066, aprovada pelo Victor: *"sim, aprovo a escala de 48 no
  nativo"*) — as medidas do pacote nativo da referência, para o dedo; a web continua em 36:
  - `Button`/`IconButton`/`LinkButton`: sm 40 · md 48 · lg 56 (eram 32 · 36 · 40), com 14 · 16 · 20 dos
    lados, vão 6 · 8 · 10 e letra 14 · 16 · 18 peso médio; o `xs` (32) e o `xl` (64) são só da Aurea.
  - Campos (`Input`, `InputGroup`, `PasswordField`, `SearchField`, o `Combobox`, o `NumberField`, o
    `DatePicker`, o `FileInput`): 40 · 48 · 56, com 12 dos lados; o `Select` com 12/16 no gatilho e a opção
    12/8, rótulo 16 peso médio e o visto de 20 na escolhida (o app registra o ícone `check`); `Textarea` 128
    com 8 em cima e embaixo; o rótulo do `Field` peso médio.
  - `Checkbox` 24 (era 18) com canto 6; `Radio` 24 com ponto 10; `Switch` 48 × 24 com a bolinha em cápsula
    28 × 20 (era 42 × 24 e bolinha redonda de 18); 12 até o texto.
  - `Avatar` 40 · 48 · 64 (eram 32 · 36 · 40) com as iniciais 12 · 14 · 16 peso médio.
  - `NavList` com 16 de recheio e o título 16 peso médio; `Tabs` (a cápsula) com a aba de 12/6 e o rótulo
    16 peso médio.
  - `Dialog`, `ConfirmDialog`, `Drawer` e `BottomSheet` com recheio 20 e título 18 peso médio; o X do
    `Dialog` e da `Drawer` é o `CloseButton` no canto.
  - `Alert` como o da web desta versão (cartão, sem borda, sombra, a cor do estado no ícone e no título,
    12 de recheio, título 16 peso médio, descrição 14, o X é o `CloseButton`); o `Toast` também deixa de
    tingir o fundo, com 16 de recheio e o X do `CloseButton`.
  - `Spinner`: 16 · 24 · 32, e o padrão passa a 24 (dentro da lista do `Combobox`, continua 16).
  - O `NumberField display` sobe para 64 (era 50, que ficaria abaixo do `lg`).
  - **A barra de baixo (`BottomNav`) NÃO muda** — comparada na bancada com a do `main` nas quatro formas, e
    congelada num teste.
- ⚠ **O aviso (`useToast`)** é o da referência: os avisos se EMPILHAM no mesmo lugar — o da frente
  inteiro, os de trás espiando, e passar o mouse ou o foco abre a pilha (era uma coluna); embaixo no meio
  (era no canto de baixo, no fim); 460 de largura (era 360); somem em 4 s (eram 5); três à vista. O tipo
  deixou de tingir o fundo e a borda: pinta o ícone (que o aviso não tinha) e o título. O X é o
  `CloseButton` de 20 na quina, que aparece com o mouse ou o foco (no toque, sempre); era um "×" de texto.

### Corrigido

- **No alto contraste do Windows, a amostra de cor perdia a cor** — no `ColorSwatch`, nas amostras para escolher, no
  gatilho do `ColorPicker` e na frente do `ColorField`: viravam círculos brancos, e o "visto" sumia. Agora ela sai da
  troca do sistema, como a área e a trilha (`forced-color-adjust:none`); o anel de foco fica na cor do sistema.
- **`Button kbd`: a tecla de dentro do botão tem a medida declarada pela classe `btn-kbd`**, que o `Button` põe, e
  não mais pelo contexto (`.btn .kbd`). A aparência não muda; um `Kbd` posto à mão dentro de um botão fica com a
  medida da solta (24) e as cores de dentro do botão.
- **Site: no cabeçalho, a ordem do Tab é a da tela** — as áreas ("Components", "Patterns"…) vinham primeiro no
  código e desciam para a segunda linha por `order`, e o Tab ia da marca para baixo e voltava para a busca (WCAG
  2.4.3). E **o título da página não quebra mais no meio da palavra no celular**: o botão "Copy Markdown" desce
  quando não cabe ao lado.
- **`InputGroup` com um `Input variant="secondary"` dentro saía com a borda do `primary`**: quem desenha a caixa é
  o grupo, e ele só lia o TAMANHO do campo de dentro. Agora lê a pele também (`.input-group:has(>.input-secondary)`).
  Achado no `ColorField variant="secondary"`, medido na bancada; o `skin.spec` cobra.
- **O leitor da API (`scripts/build-api-surface.mjs`) não via os ramos de `Base & (A | B)` escrito direto no
  parâmetro** — a forma do `Slider` (o número ou a cor) e do `ColorSwatch` (a amostra ou o grupo de escolha). O
  `api-surface.json` publicava 8 props do `Slider` de 21, e o check 14 acusava `channel` de não ser prop. Os ramos
  agora se somam, com a mesma regra da união dentro de um tipo (a do `Card`).
- **O `Toggle` sem `size` saía com a classe `btn-undefined`** (medido no catálogo, nos três botões do
  `ToggleGroup`); e com tamanho responsivo sairia `btn-[object Object]`. Agora a conta é a do `Button`.
- **As alças do `Slider` saíam sem nome no HTML do servidor** (o axe da varredura do catálogo acusou
  as cinco): o motor só liga a alça ao rótulo depois de montar. O rótulo agora tem id próprio, que
  nomeia o grupo e cada alça já na marcação; e o desligado vai também para o grupo (`aria-disabled`).
- **Duas `Pagination` na mesma página eram dois marcos com o mesmo nome**: `label` dá a cada uma o
  seu ("Pedidos", "Resultados da busca").
- **A página atual da `Pagination` desenhava duas linhas no foco** (a borda e o anel separados,
  ADR-0059): ela entrou na lista das peças com borda, e o anel encosta.
- **Na `Table` com `stickyFirstColumn`, as células passavam por uma faixa de 4 à esquerda da coluna
  parada** ao rolar de lado (a moldura tem recheio de 4, e a coluna gruda na borda de dentro dela). Cada
  célula parada tapa a faixa com a cor da moldura; vale também na escrita da direita para a esquerda.
- **A seta do `Accordion` não depende mais do arquivo de ícones.** Desde o redesenho deste lote ela era um
  `Icon`, e quem usava só o `Accordion` (que abre sem JavaScript) via um erro de rede e a seta vazia — a
  prova do cliente pegou. Agora é desenho do CSS por máscara, o mesmo `caret-down`, no mesmo tamanho e no
  mesmo lugar (medidos antes e depois: 16 × 16, a 16 da ponta).
- **Os glifos desenhados por máscara sumiam no alto contraste do Windows** — o menu do `Header`, a seta
  do link externo, a seta do `KPI`, o visto do aviso preso ao botão e a seta do `Accordion` (medido: zero
  ponto de tinta nos cinco). Agora pintam com a cor do sistema do texto ao lado; e, nesse modo, o título
  do `Accordion` fica na cor de texto (o Chromium o pintava na de link, e o Firefox não). Quem cobra:
  `mascara-alto-contraste.spec.ts`, que também reprova glifo novo por máscara fora da lista.
- **Os textos públicos das fichas que tinham ficado para trás:** as descrições de `appearance`, `tone` e
  `share` do `Button`, do `IconButton` e do `ToolbarButton` estavam em português no meio do inglês, e o
  `MessageList`, o `SegmentedControl`, o `AvatarGroup`, o `BottomNav` e o `Topbar` citavam versão ou data. Em
  inglês e sem histórico agora; quem cobra é `fichas-texto-publico.test.tsx`.

### ⚠ Pode quebrar a compilação

- **Duas frases novas no `AureaStrings`, na web e no nativo** — `dataCrashed` ("Algo deu errado aqui.") e
  `dataRetry` ("Tentar de novo"), da barreira de erro do `DataState`. Quem monta o objeto inteiro precisa
  acrescentá-las; o `ptBR` já as traz.
- **Mais duas frases no `AureaStrings` da web** — `graphLegendKind` ("Tipo de ligação") e
  `graphLegendStatus` ("Estado"), os títulos das duas partes da legenda do mapa. Mesma regra: quem monta o
  objeto inteiro acrescenta; o `ptBR` já as traz.
- **Mais duas frases no `AureaStrings` da web** — `datePlaceholder` ("Escolher data", o mesmo nome do
  nativo) e `dateRangePlaceholder` ("Escolher período"), o gatilho vazio do `DatePicker`. Mesma regra: quem
  monta o objeto inteiro acrescenta; o `ptBR` já as traz.
- **Oito frases novas no `AureaStrings` da web, da família de cor** (ADR-0069) — `colorPicker` ("Seletor de
  cor"), `colorArea2D` ("controle 2D"), `colorChannel` (os nomes dos oito canais: matiz, saturação, brilho,
  luminosidade, vermelho, verde, azul e alfa),
  `colorHue` (os nomes das cores), `colorTone` (escuro, claro, vivo, pálido, acinzentado…), `colorNameFormat`
  (a ordem das palavras do nome da cor na língua: `"{hue} {chroma} {lightness}"` no português), `colorHex`
  ("Código hex", o campo do código) e `colorSwatches` ("Amostras", o grupo de amostras do `ColorPicker`). Mesma
  regra: quem monta o objeto inteiro acrescenta; o `ptBR` já as traz.
- `IconWeight` passa a ser `"regular" | "fill" | "bold"`: um `switch` exaustivo sobre ele deixa de
  compilar.
- `ButtonVariant` ganha `"tertiary"`: um `switch` exaustivo sobre ele deixa de compilar.
- **Quatro frases novas no `AureaStrings` da web** — quem monta o objeto inteiro (uma tradução própria)
  precisa acrescentá-las: `paginationPage` (o "Página" do nome de cada número), `commandHintMove`,
  `commandHintSelect` e `commandHintClose` (a linha de atalhos da paleta), e `codeBlockPreview` e
  `codeBlockCode` (as abas da caixa de exemplo do `CodeBlock preview`). O `ptBR` já as traz.

---

## [0.31.0] — 2026-10-10

✅ **Publicada em 10/10/2026, entre 20:25 e 20:29 (Brasília, medido no npm)**, pelo terminal do
Victor, da junção do pedido #65. A rodada 2 do mapa de rede — mexer no mapa —, dos pedidos de um app de
topologia ([ADR-0065](decisions/0065-o-mapa-de-rede-rodada-2.md)). As seis escolhas foram do Victor,
depois de ver a referência principal (que não tem grafo), o mercado e as licenças (*"como recomendado,
pode construir a rodada 2"*). **Versão nova porque entram props, uma dependência opcional, frases e dois
tipos.** Nada sai. Muda o teclado do mapa de leitura (em "Corrigido") e o desenho da linha em degrau na
arrumação em camadas (em "Mudou").

### Novo

- **Arrumar o mapa à mão (`editable`), no `DependencyGraph`.** Arrastar na área vazia faz o laço; Shift,
  Ctrl ou Cmd somam à escolha; arrastar move todos os escolhidos, com encaixe na grade de 16 (`grid`); a
  barra (a `Toolbar` da Aurea) alinha pelas seis bordas, distribui com as pontas paradas, fixa e
  reorganiza. As setas movem os escolhidos um passo da grade (com Shift, quatro). A tela anda com o botão
  do meio, o direito ou Espaço + arrastar. Desligado, é o mapa de leitura de antes.
- **Desfazer e refazer** — botões, Ctrl+Z, Ctrl+Shift+Z e Ctrl+Y —, com os últimos 100 passos. E o aviso
  **`onLayoutChange`**, a cada passo (para frente ou para trás), com a posição de todos os nós e os fixos:
  guardar é do app. Também `onSelectionChange`.
- **Fixar no lugar (`pinned`).** O fixo não arrasta, e "Reorganizar" devolve todos à arrumação automática
  MENOS ele; quem cairia em cima de um fixo vai para o lado.
- **Linhas que não atravessam nó.** Na arrumação em camadas, a linha em degrau segue a ROTA do `elkjs` —
  em ângulo reto, com as paralelas separadas. Depois de arrumar à mão (ou com as posições guardadas pelo
  app), a linha que passaria por dentro de um nó desvia, pelo `@tisoap/react-flow-smart-edge` (5.0, MIT,
  sem dependência), **dependência OPCIONAL nova**: só a conta dele, o desenho é o nosso. Sem ele, a linha
  fica como estava e o console avisa uma vez.
- **A ponte no cruzamento**: a linha desenhada depois salta sobre a de antes, num arco pequeno.
- **Rótulos que somem**: nenhum rótulo cobre outro nem um nó — o de `priority` maior fica, e no empate o
  que vem antes na lista. Abaixo de 60% de zoom, o texto das linhas some.
- **Contêiner (`parentId`)**: site, andar, rack. A caixa em volta dos filhos, com o botão de fechar, o
  ícone e o nome; na arrumação em camadas, os filhos vão DENTRO dele. Um pai por nó — VLAN é filtro, não
  contêiner. **Fechar** (`collapsed`, e `onCollapseChange`): o contêiner fechado guarda os filhos e diz
  quantos ("+4"); as linhas deles passam a sair dele, e as que sobram entre o mesmo par viram uma, com o
  número.
- **Recolher a subárvore (`collapsible`)**: o botão no canto do nó esconde o que SÓ se alcança passando
  por ele — com cabo redundante, o switch de acesso não some com um dos dois núcleos.
- **A nuvem (`shape: "cloud"`)**, para Internet, nuvem pública e site remoto.
- **Arrumações novas:** `layout="tree"` (árvore compacta) e `layout="radial"` (a raiz no centro, as linhas
  retas de borda a borda). Nelas o contêiner aberto não vira caixa: os filhos aparecem soltos.
- **Mapa grande:** `visibleOnly` (desenha só o que está na tela), `layoutWorker` (o arrumador fora da tela
  principal, com o trabalhador que o app entrega — a receita do Vite no README) e o zoom que afasta até 10%.
- **Exportar:** o `.drawio` leva o contêiner (`container=1`, com os filhos dentro), a nuvem e as dobras.
- **`apiRef`:** `undo()`, `redo()`, `align(edge)`, `distribute(axis)`, `relayout()` e `getLayout()`. Tipos
  novos: `GraphLayoutChange` e `GraphAlign`.

### Mudou

- **Na arrumação em camadas com `edgeShape="step"`, a linha segue a rota do arrumador**, e não mais o
  degrau do motor: o desenho dessas linhas muda (para melhor: elas deixam de passar por dentro de nó).
- **O rótulo de HTML da linha (a pastilha e o nome da porta) fica acima das linhas e dos nós**
  (`--graph-label-z`). Com o contêiner, o motor eleva a linha de quem está dentro dele, e o nome da porta
  saía por baixo da caixa do site.
- **O peer `@xyflow/react` pede `^12.11.3`** (era `^12.11.2`): a 12.11.3 conserta o arraste com o dedo
  junto do laço, que o modo de arrumar usa. A Aurea foi testada na 12.12.0.
- O nó com porta vai ao arrumador com a POSIÇÃO de cada porta (e não só a ordem): a rota tem de nascer na
  alça desenhada.

### Corrigido

- **O teclado do mapa de leitura.** Cada nó tinha DUAS paradas de Tab (a caixa do motor e o botão do nó),
  e toda linha recebia o Tab, com o nome do motor em inglês ("Edge from internet to fw") e a instrução de
  apagar com Delete — medido na bancada da rodada 1, publicado na `0.30.0`. Agora o nó é uma parada; a
  linha só é parada com `onEdgeSelect`, tem nome nosso ("Ligação: Internet – Firewall") e o Enter a
  escolhe; e todo texto que o motor mostra sai das frases da Aurea.
- Achados na bancada desta rodada, antes de sair: o nome da porta por baixo do contêiner e o "10G" por
  baixo da fibra; o botão de fechar em cima da última porta (foi para o canto); o clique no botão de
  fechar escolhia o nó; o desvio que nascia cruzando (a ponta largada em cima de outro nó) era jogado fora
  e voltava ao degrau do motor; a caixa de contêiner na árvore e no círculo cobria os outros nós; e, visto
  pelo Victor, o ícone da nuvem saía para fora dela.
- **O aviso de compilação que faltou** nas seções da `0.15.0`, da `0.19.0`, da `0.28.0` e da `0.30.0`
  (frases novas no `AureaStrings`), escrito em cada uma, com a data. O check 31b passa a cobrar.

### ⚠ Pode quebrar a compilação

- `AureaStrings` (web) ganhou 22 chaves: `graphArrange`, `graphUndo`, `graphRedo`, `graphAlignLeft`,
  `graphAlignCenter`, `graphAlignRight`, `graphAlignTop`, `graphAlignMiddle`, `graphAlignBottom`,
  `graphDistributeH`, `graphDistributeV`, `graphPin`, `graphPinned`, `graphRelayout`, `graphExpand`,
  `graphCollapse`, `graphHidden`, `graphEdge`, `graphEdgeHelp`, `graphHandle`, `graphNodeHelp` e
  `graphMoved`. Quem monta o objeto INTEIRO com esse tipo precisa acrescentá-las; quem passa só parte ao
  `AureaProvider` não muda nada.

### Medido

- `tests/visual/rede2.spec.ts` (18 casos, nos três navegadores), `tests/unit/rede-rodada2.test.tsx` (15) e
  `tests/unit/rede-rodada2-geometria.test.tsx` (23). Sem os seis consertos da bancada, 7 dos 18 casos de
  navegador reprovam; com o mapa da `0.30.0`, os 3 do teclado de leitura reprovam.
- A rodada 1 continua passando: `tests/visual/rede.spec.ts` (11 casos, três navegadores).
- O check 31b reprova sem o aviso das 22 frases.
- Na bancada com o código real (`apps/keyboard-probe/rede2.html`).

### Registro

- `scripts/released-surface.json` passa a ser o da `0.30.0` (junção `0d80ea49`), e guarda também as
  frases (`strings.web` e `strings.native`).

## [0.30.0] — 2026-10-10

✅ **Publicada em 10/10/2026, por volta das 15:38 (Brasília)**, pelo terminal do Victor, da junção do
pedido #64 (o `+ …native@0.30.0` saiu lá; o registro do npm mostrou o `native` minutos depois dos outros seis).

A rodada 1 do mapa de rede — ler o mapa —, dos pedidos de um app de
topologia ([ADR-0064](decisions/0064-o-mapa-de-rede-rodada-1.md)). A escolha foi do Victor, depois de
ver a referência principal (que não tem grafo), o mercado e as licenças (*"como recomendado, pode
construir a rodada 1"*). **Versão nova porque entram props, duas dependências opcionais e um tipo.**
Nada sai, nenhum padrão muda.

### Novo

- **`DependencyGraph` de cima para baixo e arrumado em camadas.** `orientation="vertical"` (a linha
  entra por cima e sai por baixo, cada camada centrada); `layout="layered"` arruma com o `elkjs` —
  menos cruzamento, `rootId` no topo, a `layer` sugerida e as portas na ordem declarada; `edgeShape=
  "step"` desenha em ângulo reto, com canto arredondado. O `elkjs` é dependência OPCIONAL nova, carregada
  só quando pedida; sem ele, a arrumação simples.
- **O nó diz mais, sem depender de cor:** `icon` ao lado do tipo (nunca no lugar dele), o selo de
  quantidade (`count`, com `countLabel` para o leitor de tela), o selo de estado (`status`, a palavra) e
  as `ports`, com nome e lado.
- **A linha diz o que é, sem depender de cor:** `pattern` (tracejada, pontilhada, dupla), `weight`
  (mais grossa), `mark` no meio (×, ponto, cadeado), `count`, o nome da porta nas pontas
  (`sourceLabel`, `targetLabel`) e a `legend`, que se monta sozinha com as linhas na tela.
- **Linhas repetidas viram uma** (`groupParallel`): os 10 enlaces entre dois equipamentos saem como
  uma linha com "×10", que é um botão — abre nas linhas separadas e junta de novo.
- **Ler um mapa grande:** `minimap` (a visão geral, que saiu da lista de recusas), `controls`
  (aproximar, afastar, caber na tela), `focusId` (ir até), `highlight` (um caminho acende e o resto
  apaga), `highlightNeighbors`, `hiddenIds` (esconde sem refazer a arrumação), e os avisos
  `onNodeHover`, `onNodeContextMenu` e `onEdgeSelect`.
- **Baixa visão e teclado:** `textSize="lg"` (o texto do nó, independente do zoom, e a caixa cresce
  junto), `highContrast` (linha e letra no tom da letra, e mais grossas), e as setas andando de nó em nó.
- **Exportar** pelo `apiRef`: `toDrawio()` (um arquivo do draw.io, escrito pela Aurea, sem
  dependência), `toPng()` e `toSvg()` (pela `modern-screenshot`, dependência OPCIONAL nova).
- **O `Icon` da web aceita o desenho do app** (`AureaIconComponent`), como o nativo já aceitava — para
  o glifo que o conjunto não tem, como um roteador.
- **A tabela de troca Carbon→Phosphor** ganha os 7 nomes que um app usava: `add--alt`, `edge-node`,
  `flow--connection`, `ibm-cloud-pak--network-automation`, `location`, `network-interface`, `router`.
- **O README avisa:** depois de atualizar a Aurea, reinicie o servidor de desenvolvimento.

### Corrigido no caminho (achados na bancada, antes de sair)

- A linha do mapa nascia DENTRO de um nó mais alto que o padrão (com endereço): o motor usava sempre a
  lista de alças declarada. Agora ela vale só até a primeira medida.
- A espessura da linha não chegava quando a folha do motor é importada sem camada (o jeito comum): ela
  passa pela variável do próprio motor.

### Medido

- `tests/visual/rede.spec.ts` (11 casos, no navegador, com a folha do motor sem camada) e
  `tests/unit/rede-rodada1.test.tsx` (22). Sem os três consertos da bancada, 5 dos 11 reprovam.
- Na bancada com o código real, nos dois temas.

### ⚠ Pode quebrar a compilação (aviso acrescentado em 10/10/2026)

- `AureaStrings` (web) ganhou oito chaves: `graphConnections`, `graphFit`, `graphJoin`, `graphLegend`,
  `graphOverview`, `graphShow`, `graphZoomIn` e `graphZoomOut`. Quem monta o objeto INTEIRO com esse
  tipo precisa acrescentá-las; quem passa só parte ao `AureaProvider` não muda nada. Faltou na versão; achado na rodada 2 da rede, que perguntou quem mais acrescentou frase sem aviso. Desde a `0.31.0`, o check 31b do `validate.py` cobra o aviso.

## [0.29.0] — 2026-10-10

✅ **Publicada em 10/10/2026, entre 13:05 e 13:10 (Brasília, medido no npm)**, pelo terminal do
Victor, da junção do pedido #63.

Lote N, os dois pedidos de um app do nativo: MT-01 (o cartão que se
destaca nos dois temas) e MT-02 (o traço de cor no topo) — [ADR-0063](decisions/0063-o-cartao-contraste-e-o-traco-de-cor.md).
As escolhas foram do Victor, depois de ver a referência principal, o mercado e a bancada (*"como
recomendado e A, pode construir"*). **Versão nova porque entram uma variante, uma prop e um token.**
Nada sai, nenhum padrão muda.

### Novo

- **`Card variant="contrast"`, web e nativo (MT-01).** O cartão que se destaca da tela nos dois
  temas: no claro, o cartão do tema escuro, sem linha em volta; no escuro, o cartão comum com
  contorno amarelo (a borda de sempre, 1). Por dentro, o tema escuro inteiro — todo filho se ajusta
  sozinho: texto, selo, botão, campo. Na web, `data-theme="dark"` no próprio cartão; no nativo, os
  tokens do escuro só para os filhos. O tema do app não muda (`useAureaTheme`), e o que abre de
  dentro (a lista do `Select`, o `Dialog`) sai no tema do app. Aceita `onPress` no nativo e `render`
  na web. Não serve para lista de escolha: no escuro, o contorno lembra o `selected`.
- **`Card accent`, web e nativo (MT-02).** O traço de cor no topo: `brand`, `success`, `info`,
  `warning` ou `danger`, com 4 de altura, na **cor cheia** do tom, igual nos dois temas. É enfeite —
  o nome da caixa diz o assunto —, e por isso abre uma exceção na ADR-0061. Funciona com `onPress`,
  com `accessible` e dentro da `Grid`. No nativo, o traço é uma faixa que se recorta no canto do
  cartão: a borda mais grossa só em cima desenha errado no Android.
- **Token `--accent-width` (4)**: a altura do traço. A borda comum continua `--border-width`.

### Corrigido

- **Uma faixa escura numa página da marca `lory` saía com o escuro da Aurea.** A `Section
  theme="dark"` (e agora o `contrast`) põe só o tema no elemento, e o seletor da marca exigia marca e
  tema no MESMO elemento: o `--card` saía `#292929` e o destaque amarelo, em vez do azulado e do
  laranja da `lory`. O seletor da marca passa a valer também com o tema dentro dela. Existia desde a
  `0.22.0`.

### Medido

- `tests/unit/lote-n.test.tsx` (web) e `tests/unit/native-lote-n.test.tsx` (nativo), e o caso novo
  de `paleta-adr0061.test.tsx` (a cor cheia só pinta o traço) — provados contra a `0.28.0`: 31 dos
  testes novos reprovam com o código de antes. E contra a primeira versão desta sessão: a lista do
  `Select` e o `Dialog` abertos de dentro do `contrast` saíam com o fundo do escuro e a letra do
  claro (2 reprovam).
- Na bancada com o código real (web e nativo no navegador, os dois temas e a marca `lory`).
- O traço no Android precisa do aceite no aparelho: bloco `0.29` do `apps/native-smoke`.

## [0.28.0] — 2026-10-09

✅ **Publicada em 09/10/2026, entre 19:24 e 19:30 (Brasília, medido no npm)**, pelo terminal do
Victor, da junção do pedido #61.

Lote M, os três pedidos do grupo 2 da fila (um site consumidor): GAR-14,
GAR-15 e GAR-16 ([ADR-0062](decisions/0062-compartilhar-moldura-e-numeros.md)). A pesquisa foi além
da fila de referências, por ordem do Victor; as escolhas foram dele, depois de ver a referência
principal e a bancada (*"pode construir a 0.28.0"*). **Versão nova porque entram props, dois tokens
e um peso de fonte.** Nada sai, nenhum padrão muda.

### Novo

- **`share` no `Button` e no `IconButton`, web e nativo (GAR-14).** O botão pergunta ao navegador se
  ele sabe compartilhar o link (`navigator.canShare`). Sabe — o celular, e o Chrome, o Edge e o
  Safari no computador —: abre a janela do aparelho; cancelar não é erro. Não sabe: copia o link e
  mostra **"Link copiado" preso ao botão, com a medida dele** (a altura, o recheio, a letra e a
  cápsula). A cópia falhou: avisa e mostra o link selecionado, para o Ctrl+C. O aviso fala com o
  leitor de tela. Sem `url`, é o endereço da página.
  - Na web, o aviso é o `Toast` ancorado do motor, num gerenciador próprio montado pelo
    `AureaProvider`. No HTML puro, o `aurea.js` faz o mesmo pelo `[data-aurea-share]` — novo
    `window.Aurea.share`.
  - No nativo, abre o compartilhar do sistema; no Android o link vai dentro da mensagem (ele
    descarta o `url`). No navegador (`react-native-web`), a regra da web, com o aviso pelo
    `ToastHost`.
- **`Image frame="phone"`, web e nativo (GAR-15).** A captura dentro de uma moldura de celular
  **genérica** — sem ilha, sem entalhe, sem botões: as regras de marketing do fabricante proíbem
  simular o aparelho dele. Canto 32 (o da folha de baixo) por fora, 24 por dentro, proporção 9/19,5
  por padrão. A captura do tema escuro: `srcDark` na web, `sourceDark` no nativo. Com moldura, a
  classe e o estilo vão para a moldura.
- **Títulos e números (GAR-16).** Os tokens `--font-heading` (hoje a mesma fonte do texto) e
  `--weight-extrabold: 800`, e a **fonte 800** publicada nos dois alvos (12 KB na web, baixados só
  quando usados). O título padrão continua no semibold. Na tipografia (`Text`, `Heading`,
  `Paragraph`, `Code`), `weight="extrabold"` e **`numeric`** (algarismos da mesma largura). No
  nativo, `Text numeric`, `weight={800}` e o papel `heading` — o `fontFamilies` aceita `heading`
  (sem ele, o título usa o mapa do `ui`, como antes).

### Mudou

- **A tabela inteira tem algarismos da mesma largura** (web): coluna de preço e de ano alinhadas.
  O campo de número também. No nativo, o número do `KPI` e as células da `Table`. Só os algarismos
  mudam; o texto fica igual.
- **O "copiado" fala.** O copiar do bloco de código (pelo `aurea.js` e pelo React) e o do recibo do
  `FileInput` passam a dizer "Copiado" ao leitor de tela — antes só o ícone mudava.

### Corrigido

- **No nativo, o texto com tom de estado e a barra do `Progress` pintavam com a cor de FUNDO**
  (ADR-0061): a `0.27.0` mudou o botão, o selo e a situação, e estes dois ficaram de fora. O
  `Text tone="success"` (e `danger`, `warning`, `info`) dava ~2,5:1 no escuro; agora usa o par
  `-400`, como a web. A lista é fechada: os tons que não são de estado continuam como eram.

### Medido

- `tests/visual/compartilhar.spec.ts`, nos três motores e nos dois temas: o aviso com a altura, a
  letra, o peso, o recheio e o canto do botão, a um `--space-2` abaixo dele e alinhado no começo; o
  erro com o link selecionado; a moldura com 32 e 24 de canto e a proporção; "11.111" e "88.888"
  com a mesma largura na tabela.
- `tests/unit/lote-m.test.tsx`, `tests/unit/native-lote-m.test.tsx` e os casos novos de
  `paleta-adr0061.test.tsx` — provados contra a `0.27.0`: 36 dos testes novos reprovam com o código
  de antes.
- A fonte 800 foi cortada da fonte variável oficial pelo mesmo processo das outras, provado refazendo
  o 700: só a data de criação muda; as outras tabelas são idênticas byte a byte.

### ⚠ Pode quebrar a compilação (aviso acrescentado em 10/10/2026)

- `AureaStrings` ganhou chaves. Na web: `copied`, `linkCopied` e `linkCopyFailed`; no nativo: `linkCopied` e
  `linkCopyFailed`. Quem monta o objeto INTEIRO com esse tipo precisa acrescentá-las; quem passa só parte ao
  provedor não muda nada. Faltou na versão; achado na rodada 2 da rede, que perguntou quem mais acrescentou frase sem aviso. Desde a `0.31.0`, o check 31b do `validate.py` cobra o aviso.

## [0.27.0] — 2026-10-09

✅ **Publicada em 09/10/2026, entre 13:13 e 13:19 (Brasília, medido no npm)**, pelo terminal do
Victor, da junção do pedido #58. Leva a `0.26.0` e a `0.26.1` junto.

**As cores dos dois temas seguem a paleta de referência escolhida pelo Victor; o amarelo da marca
continua o nosso** ([ADR-0061](decisions/0061-as-cores-dos-temas-seguem-a-paleta-de-referencia.md)).
Feito com o "pode" dele (*"pode faça tudo"*), depois de comparar as cores lado a lado nos dois
temas, e **aprovado pela bancada** (*"aprovado, pode enviar"*). **Versão nova porque todo app que
usa a Aurea muda de cara.** Nenhuma prop muda, nada sai.

### Mudou

- **Os neutros dos dois temas.** Claro: fundo `#f5f5f5`, cartões brancos, texto `#242424`, texto
  apagado `#616161`, bordas `#e0e0e0`. Escuro: fundo `#1f1f1f`, cartões `#292929`, texto branco,
  texto apagado `#adadad`, bordas `#525252` — mais claro e com bordas mais visíveis que antes.
- **As cores de estado.** Verde `#107c10`, laranja `#f7630c`, vermelho `#c50f1f` e azul `#0078d4`
  no fundo cheio, **iguais nos dois temas** (antes o escuro trocava para verde e azul claros com
  letra escura — era o pedido do app). A letra sobre eles é branca; no laranja, escura.
- **Fundo é fundo, letra é letra.** `--success`, `--info`, `--warning` e `--destructive` são o fundo
  cheio. Letra, ícone, borda e barra sobre a tela usam o par `-400`, que cada tema ajusta: o botão de
  contorno e o fantasma, a situação (`Status`), o ícone do aviso, o registro (`LogStream`) e a barra
  do `Progress`. Na web e no nativo.
- **O selo cheio de estado é o botão cheio do mesmo tom** (a mesma cor e a mesma letra), na web e no
  nativo. As categorias, a marca e o neutro continuam como eram.
- O rótulo de grupo da lateral passa de 62% para 72% da letra da lateral (com a letra nova, os 62%
  davam 4,4:1 no claro).

### Para quem usa

- Quem pinta letra com `--success`, `--info`, `--warning` ou `--destructive` no próprio app deve
  passar para `--success-400`, `--info-400`, `--warning-400` e `--danger-400`. No escuro, o fundo
  cheio como letra dá de 2,4 a 3,6:1.
- No nativo, o mesmo: `t.color.success400` (e os irmãos) para letra; `t.color.success` para fundo.

### Medido

- Todos os papéis de letra nas cinco superfícies de cada tema passam de 4,5:1 (`tone-contrast.spec`).
  Três tons da paleta reprovariam e foram trocados por outro tom da própria paleta: a letra de aviso
  no claro (`#8a3707`), a letra de perigo no escuro (`#eeacb2`) e a letra sobre o botão de aviso
  (escura). O azul de informação com letra branca fica no limite: 4,53:1.
- `tests/unit/paleta-adr0061.test.tsx`: os valores, o fundo cheio igual nos dois temas, a marca
  intocada, nenhuma letra pintada com cor de fundo (havia 24 usos) e o nativo com a mesma regra —
  provado contra a `0.26.1`.

## [0.26.1] — 2026-10-09

✅ **Não saiu sozinha: foi publicada dentro da `0.27.0`**, em 09/10/2026, da junção do pedido #57.

E16, achado do app rodando no navegador: o `DatePicker` do nativo **não abria nada** no
`react-native-web`. Feito com o "pode" do Victor (*"pode seguir com o E16"*, e depois *"pode faça
tudo"*). Só o nativo muda, e só no navegador.

### Corrigido

- **Nativo, no navegador: o `DatePicker` abre o calendário do navegador.** A biblioteca de data não
  tem versão web — no navegador ela devolve nada e só avisa no console ("DateTimePicker is not
  supported on: web") —, e o `DatePicker` montava ali o seletor do iPhone. Agora, no navegador, o
  campo de data do próprio navegador (`<input type="date">`, ou `type="time"`) fica **invisível e
  por cima** do gatilho da Aurea: a pele continua a nossa, o toque e o leitor de tela ficam com o
  campo do navegador, e o calendário segue o tema da Aurea. No computador, o clique abre o seletor
  (`showPicker()`); dentro de página de outro endereço, onde o Chrome recusa esse comando, abre pelo
  ícone do próprio campo, esticado sobre ele. O nome e o erro do `Field` chegam ao leitor de tela.
  Android e iPhone: nada muda.

### Medido

- No navegador real (bancada do `react-native-web`, o código do pacote): Chromium e Firefox abrem o
  seletor e a data escolhida chega ao app; dentro de página de outro endereço também. Em repouso, o
  campo de antes e o de agora são iguais, pixel a pixel. Não testado: o Safari de verdade e o iPhone
  no navegador (o `showPicker()` não existe no Safari do iPhone — dados de compatibilidade do MDN
  8.1.5; lá o toque no próprio campo abre o seletor).
- `tests/unit/native-e16-datepicker-web.test.tsx` (12): contra o código da `0.26.0`, 10 reprovam;
  os dois que passam lá cobram o que não podia mudar (fora do navegador, nada muda).

## [0.26.0] — 2026-10-09

✅ **Não saiu sozinha: foi publicada dentro da `0.27.0`**, em 09/10/2026, da junção do pedido #56.

Lote L, três pedidos de um consumidor da web (um site de notícias): GAR-07, GAR-09 com a MNT-04, e
GAR-10. Feito com o "pode" do Victor e as escolhas dele, depois de ver como a referência principal
faz cada um ([ADR-0060](decisions/0060-cor-de-categoria-no-selo-e-o-kpi-com-direcao.md)). **Aprovado
pela bancada em 09/10/2026** (*"aprovado, pode"*). **Versão nova porque entram 32 tokens, oito
valores no `Badge` e quatro props no `KPI`.** Nada sai, nada muda de nome.

### Adicionado

- **O selo com cor de categoria (web e nativo, GAR-07).** Oito cores com nome de cor: `red`,
  `orange`, `green`, `teal`, `cyan`, `blue`, `violet`, `pink` — `variant` na web, `tone` no nativo.
  Marcam grupo, não estado. O amarelo fica de fora: é da marca. Valem nas três ênfases (`soft`,
  `solid`, `outline`) e passam de 4,5:1 nos dois temas e nas duas marcas. Vizinhas na roda de cores
  alternam dois níveis de claridade, para não se distinguirem só pelo matiz. Tipos novos:
  `BadgeCategory` (web) e `AureaBadgeCategory` (nativo).
- **Os tokens `--category-<cor>` e `--category-<cor>-bg`** (32, nos temas escuro e claro): o acento e
  o fundo suave de cada categoria. Não mudam com a marca — o nome diz a cor.
- **O KPI diz para onde o número foi (web e nativo, GAR-09).** `direction` (`up`, `down`, `flat`)
  desenha a seta, pinta a tendência e põe uma palavra para o leitor de tela; `tone` (`success`,
  `danger`, `neutral`) inverte a cor quando subir é ruim; `directionLabel` troca a palavra (padrão
  em inglês: "Up", "Down", "No change"). Sem `direction`, `tone` não pinta nada. A seta fica na
  primeira linha quando a tendência quebra. Tipos novos: `KPIProps`, `KPIDirection`, `KPITone`,
  `KPIVariant` (web) e `AureaKPIDirection`, `AureaKPITone`, `AureaKPIVariant` (nativo).
- **O KPI sem a caixa (web e nativo, MNT-04):** `variant="plain"`, para o número dentro de um cartão
  que já existe.
- **No catálogo:** a caixa de resumo "Em 30 segundos" como padrão do `Card` (GAR-10, sem peça nova:
  `Card`, `Stack`, `Cluster` e o ícone `check`); dois padrões do `Badge` (as categorias, e uma
  categoria nas três ênfases); dois do `KPI` (a direção, e os números dentro de um cartão).

### Mudou

- **Nativo: o KPI igual ao da web.** O número passa de `2xl` (24) para `3xl` (30), o da web desde a
  `0.24.1`. A tendência passa de 14 para 16, o tamanho do rótulo (no telefone o texto pequeno sobe
  um degrau, ADR-0050). Com `direction`, o nome que o leitor de tela ouve é montado (rótulo,
  número, palavra e tendência), porque a seta é desenho e não tem texto. O app registra os glifos
  `trend-up`, `trend-down` e `minus`, como todo ícone.
- **O vão de dentro do KPI sai de token** (`--space-1`, 4), e não mais de `5px` cru, nos dois alvos.
- **O contrato:** a regra "não usar paletas alternativas" ganha a exceção das oito categorias.
- **Na web, a seta do KPI é desenho do CSS** (o Phosphor por máscara, como o menu do `Header`): o
  KPI continua marcação pura, sem JavaScript no navegador (ADR-0026).

### Medido

- `tests/visual/badge-categoria.spec.ts`, nos três navegadores: as 8 cores × 3 ênfases × 2 temas
  × 2 marcas, contra o fundo da página e o do cartão, todas acima de 4,5:1 (a pior, calculada ao
  escolher: o verde no claro, 4,65); oito cores distintas, nenhuma igual à do neutro; a seta com o
  `--icon-sm`, a cor da tendência, e o centro dentro da primeira linha. Provado contra a `0.25.0`
  (as oito saem com a cor do neutro; a seta mede 0) e contra a seta centrada (fica entre as linhas).
- `tests/unit/lote-l.test.tsx` (web) e `tests/unit/native-lote-l.test.tsx` (nativo): 37 testes;
  contra o código da `0.25.0`, 23 reprovam. Os que passam lá cobram o que não podia mudar (a
  marcação de antes, caractere por caractere) e a classe do selo, que já saía — o que faltava era o
  CSS, e quem cobra é o navegador.

### Fora dos pacotes

- **O GitHub deixa de anunciar JavaScript como a linguagem principal.** Ele conta bytes por
  extensão, e os 2.868 ícones gerados do nativo (`packages/native/icons/`, 2,6 MB) não estavam
  marcados como gerados no `.gitattributes`. Medido em 09/10/2026: 3,4 MB de JavaScript contra 2,9
  MB de TypeScript. Uma linha nova no `.gitattributes`.

## [0.25.0] — 2026-10-08

✅ **Publicada em 08/10/2026, entre 17:22 e 17:25 (Brasília, medido no npm)**, pelo terminal do
Victor, da junção do pedido #54. Feita com o "pode" do Victor — *"A, pode criar os tokens, pode fazer.
e me mostre antes"* — depois de ver como a referência principal faz o foco e a aba
([ADR-0059](decisions/0059-uma-borda-so-no-foco-e-a-aba-escolhida-se-ve.md)). **Aprovada pela
imagem em 08/10/2026** (*"aprovado, pode"*), com as três escolhas da bancada: a faixa de 3px, o anel
vermelho no campo inválido e a letra amarela com o fio no segmentado.

O pedido, com seis imagens: no foco, a Aurea desenhava **duas linhas** — a borda da peça por dentro e
o anel amarelo por fora, com um vão no meio —, e a aba escolhida **não se via**. **Versão nova
porque entram dois tokens e a aparência do foco muda em toda peça com borda.** Nenhuma prop muda.

### Mudou

- **O foco é uma linha só (web).** A regra global afastava o anel 2px de TODA peça, e ainda pintava
  toda borda de amarelo com `!important`. Medido no catálogo, com Tab e depois da transição: **84
  peças** com borda + vão + anel — campos, `Select`, `Textarea`, `InputGroup`, `Combobox`, área de
  soltar, checkbox, switch, botões com contorno e até os botões secundário e fantasma, cuja borda
  transparente virava amarela. Agora:
  - **peça com borda própria:** a borda passa para a cor do foco e o anel encosta nela — uma faixa
    só, de 3px (borda de 1 + anel de 2);
  - **peça sem borda** (botão cheio, botão fantasma, aba, item de menu): o anel afastado, como
    antes. A borda transparente não vira mais amarela;
  - **checkbox marcado e switch ligado:** o anel afastado, porque o recheio tem a cor do anel e,
    colado, ele sumiria;
  - **campo inválido:** o anel fica da cor do perigo — encostado, o amarelo cobriria o vermelho.
- **A aba escolhida se vê (web e nativo).** No `Tabs` e no `SegmentedControl`, a cápsula escolhida
  era `--secondary` sobre o trilho `--muted`: a mesma cor no tema claro (1:1) e 1,02:1 no escuro.
  Agora é `--segment` com `--shadow-sm` — branca com sombra pequena no claro, cinza mais clara no
  escuro, como a aba da referência principal. O segmentado mantém a letra na cor da marca e o fio.
  Vale também onde o segmentado aparece dentro de outra peça (`ButtonGroup`, `ToolPermission`).

### Adicionado

- **`--segment`** — a cápsula do item escolhido sobre o trilho. Claro: branco; escuro:
  `oklch(0.3964 0.01 285.93)`; marca `lory` no escuro: `oklch(0.312 0.02 250)`.
- **`--shadow-sm`** — a sombra pequena dessa cápsula, com as três camadas da referência.
- **Nativo: `t.shadowLayers`** — toda sombra com todas as camadas, no formato de lista do
  `boxShadow` do React Native: `boxShadow: t.shadowLayers.shadowSm`. O gerador de tokens levava
  só a primeira camada de uma sombra, em silêncio; `t.shadow` continua com a primeira, para não
  quebrar quem já lê `.offsetX`.

### Medido

- No catálogo, nos três navegadores: nenhuma peça focada com duas linhas; a cápsula escolhida contra
  o trilho dá pelo menos 1,08:1 nos dois temas e na `lory`.
- Quem cobra: dois testes novos na varredura do catálogo (`catalog-sweep.spec.ts`), o contrato de
  foco do `geometry.spec.ts`, o check 44 e `tests/unit/native-aba-escolhida.test.tsx` — provados
  contra a `0.24.1`: 84 peças com duas linhas; cápsula a 1,00 e 1,02:1; no nativo, 4 de 5 reprovam.

### Fica para depois

- O botão alternado ligado dentro da barra de ferramentas (`Toolbar`) também tem a cor do fundo
  (1:1). A referência o desenha de outro jeito (um tom da cor da marca); entra na auditoria peça a
  peça.

## [0.24.1] — 2026-10-08

✅ **Publicada em 08/10/2026, entre 15:25 e 15:30 (Brasília, medido no npm)**, pelo terminal do
Victor, da junção do pedido #53. Feita com o "pode" do Victor — *"A, pode fazer"* (o selo) e *"faz isso
aqui por favor"* (o KPI e o gráfico) — e **aprovada pela bancada em 08/10/2026** (*"aprovado,
pode"*).

Três consertos pedidos por consumidores — um do app de celular, dois de um painel da web usado por
quem tem baixa visão. **Versão de conserto:** nenhuma prop nova; a opção do gráfico é uma variável
de CSS, no mesmo idioma das que já existem.

### Consertado

- **R-24 · o selo preso do nativo saía esticado e fora do lugar.** No sino do app (`Badge
  anchor="top-end"` em volta de um `IconButton`), medido no `react-native-web` com o código real:
  o "1" media 14,9 × 22 (mais alto que largo) e o centro caía 4,5 para FORA do círculo. Três causas:
  ele se prendia ao canto da área de toque (44), e não ao círculo desenhado (36); o recuo era um
  `-8` fixo, sem token; e sobrava o recheio vertical do tamanho. Agora o selo segue a **referência
  principal** (o nativo dela não tem selo; vale a web dela, decisão do Victor): encosta no canto do
  alvo e sai **25% do próprio tamanho** para fora; no mínimo um quadrado de 16 (`xs`/`sm`), 28 (`md`)
  ou 32 (`lg`), que vira círculo com um dígito; sem recheio vertical; com um fio de 1 da cor do
  fundo. Preso a um `IconButton`, ele desconta a área de toque e se prende ao círculo. Medido: o
  "1" agora tem 16 × 16, com o centro 4 para dentro do canto do círculo. O deslocamento usa a
  medida do próprio selo, em pontos — sem `translate` em porcentagem, que só existe na Nova
  Arquitetura. **O app não muda nada.**
- **O número do KPI (web) não tinha tamanho.** A ficha sempre prometeu `--text-3xl`, e o CSS nunca
  aplicou: medido, o número saía com 14, igual ao rótulo, e a tendência com 11,7 (o `small` do
  navegador). Agora o número tem `--text-3xl`, com algarismos tabulares, e a tendência `--text-sm`.
  O KPI do nativo já destacava o número e não muda.

### Adicionado

- **`--chart-text` — o tamanho do texto do gráfico (web).** O texto dos eixos e da legenda ficava
  preso em `--text-xs`: a regra é CSS e vence o `tick` do motor, então o app não tinha como
  aumentar sem sobrescrever a Aurea. Agora pede no contêiner, por exemplo `--chart-text:
  var(--text-sm)` ou `var(--text-base)`. Sem pedido, continua `--text-xs`.

### Medido

- Selo, antes e agora, no `react-native-web`: o "1" de 14,9 × 22 para 16 × 16; o centro de 4,5
  para fora para 4 para dentro do canto do círculo; o "99+" de 31,6 × 22 para 27,6 × 16.
- KPI e gráfico no Chromium, com os componentes reais: o número de 14 para 30; a tendência de 11,7
  para 14; o texto do gráfico em 12 sem pedido e 16 com `--chart-text: var(--text-base)`, sem cortar.
- Quem cobra: `tests/unit/native-selo-preso.test.tsx` e `tests/visual/kpi-chart-texto.spec.ts`
  (nos três navegadores), provados contra a `0.24.0`: lá o selo tem o `-8` e o recheio vertical, o
  número do KPI mede 14 e o `--chart-text` é ignorado.

## [0.24.0] — 2026-10-08

✅ **Publicada em 08/10/2026 às 10:34 (Brasília, medido no npm)**, pelo terminal do Victor, da
junção do pedido #50. Feita com o "pode" do Victor (*"pode, e depois GAR-11, GAR-12 e GAR-13"*) e
com as quatro decisões dele, todas tomadas depois de ver o que a referência principal faz (regra
dele do mesmo dia: decisão só vai para aprovação com a resposta dela antes). **Aprovada pela
bancada em 08/10/2026** (*"aprovado, pode"*).

O **Lote K3**: a ficha técnica agrupada e a tabela de COMPARAÇÃO de uma página de site (GAR-11,
GAR-12 e GAR-13), como **variações** de peças que já existem. **Versão nova porque entram props.**
Nada sai nem muda de nome, e nenhuma dependência entra.

### Adicionado

- **GAR-12 e GAR-13 · a `Table` ganha quatro chaves** (*"uma chave para cada coisa"*, escolha do
  Victor):
  - `stickyHeader` — o cabeçalho fica no topo da caixa da tabela, que ganha teto (`--table-max-h`,
    60vh) e rola por dentro. O mesmo nome e o mesmo mecanismo do `DataGrid`, e o jeito da
    referência principal. **Gruda na caixa, não na página**: a caixa também rola de lado, e um
    elemento grudento só gruda no contêiner de rolagem mais próximo.
  - `stickyFirstColumn` — a primeira coluna (o nome de cada linha) fica parada ao rolar de lado,
    com fundo opaco e um fio no fim dela. Com as duas chaves, o canto fica por cima.
  - `fit` — sem o mínimo de 720: **dois itens cabem num celular de 360 sem rolar de lado**. A
    escolha do Victor para o celular é mostrar só dois; quais dois, o site decide (com um `Select`).
  - `differencesOnly` — o **"Só diferenças"**: esconde as linhas que o site marcou como iguais
    (`<tr data-same>`). O botão que liga é do site.
- **A pele do HTML de comparação**, sem prop nenhuma: a faixa de grupo é `<th scope="rowgroup"
  colSpan>` no começo de cada `<tbody>` (a pele do cabeçalho); o nome da linha é `<th
  scope="row">`, agora como texto de corpo; e o **melhor valor** é `<td data-best>`, em negrito,
  com o selo "Melhor" em **texto** (um `Badge` que o site põe na célula — cor sozinha não basta,
  WCAG 1.4.1). A ficha da `Table` declara os estados `best` e `same`.
- **GAR-11 · a ficha técnica agrupada** não tem código novo (decisão do Victor): é o padrão novo
  do catálogo "A spec sheet in groups" — um `Card` por grupo, com o título e a `DataList`, numa
  `Grid` que empilha no celular.
- Três padrões novos da `Table` no catálogo: a comparação com grupos e o melhor valor, dois itens
  no celular, e o "Só diferenças".

### Mudado

- **O `<th scope="row">` no corpo da tabela deixa de ter a pele do cabeçalho** (letra mínima em
  caixa-alta sobre o fundo do cabeçalho) e passa a texto de corpo, peso médio. Ninguém no
  repositório usava (medido); quem usa vê o nome da linha como texto, que é o que ele é.

### Medido

- Nos três navegadores: a primeira coluna parada enquanto o resto anda 150; o cabeçalho no topo da
  caixa de 180 depois de rolar; o canto por cima dos dois; dois itens em 360 sem rolar (e, sem
  `fit`, rolando como antes); as linhas iguais escondidas; o melhor em 600 contra 400.
- Quem cobra: `tests/unit/tabela-gar11-13.test.tsx` (a marcação sem as chaves é a da `0.23.0`,
  caractere por caractere) e `tests/visual/tabela-gar12-13.spec.ts` (nos três navegadores),
  provados contra a `0.23.0`: lá as 12 medições reprovam pelo comportamento.
- Junto: o teste do `Container` no `skin.spec` (do K1) espera a janela de 375 antes de medir. No
  WebKit a troca de tamanho às vezes não tinha chegado ao leiaute e ele media 1280 (2 a 3 de 6
  rodadas); agora 30 de 30 nos três navegadores.

## [0.23.0] — 2026-10-07

✅ **Publicada em 07/10/2026 às 21:06 (Brasília, medido no npm)**, pelo terminal do Victor, da
junção do pedido #48. Feita com o "pode" do Victor (*"pode fazer o GAR-01 e GAR-06"*) e
**aprovada pela bancada** em 07/10/2026 (*"aprovado, B, pode"*). O "B" é a escolha dele para o
painel do celular: um popover no lugar do `<details>` da primeira versão. O B foi feito depois da
aprovação e está na bancada atualizada. Junto, no mesmo pedido: o `next` 16.3.8 no app de prova
(alerta alto GHSA-cjq9-62q9-8jv4, que reprovava a auditoria da CI) e as fotos `index` e `topo` do
catálogo.

O **Lote K2**: o cabeçalho e o rodapé de uma página de SITE (GAR-01 e GAR-06), como **variações**
de peças que já existem — regra nova do Victor, do mesmo dia: *"os componentes da aurea não podem
ser excluidos, apenas corrigidos. componente novos tem que entrar como variações."* **Versão nova
porque entram props e um nome.** Nada sai.

### Mudado

- **O `Topbar` passa a se chamar `Header`, nos dois alvos** (decisão do Victor: *"pode alterar
  nome não tem problema"*). "Header" é o nome de 16 dos 38 design systems do catálogo que os reúne;
  "Topbar"/"Top bar", de 2. **O `Topbar` continua**, como o mesmo componente, marcado como nome
  antigo: quem o usa não vê diferença nenhuma (o teste confere a marcação de antes, caractere por
  caractere). Os tipos também: `HeaderVariant` e `HeaderProps` na web, `AureaHeaderVariant`,
  `AureaHeaderInset` e `HeaderProps` no nativo, com os nomes antigos valendo. As classes `.topbar*`
  e as props do `AppShell` (`topbarVariant`, `topbarDivider`) ficam como estão.

### Adicionado

- **GAR-01 · o cabeçalho de site é o `Header` com `items` (web).** A mesma lista do `Sidebar` e do
  `BottomNav`; `current` marca a página atual com `aria-current="page"`, a cor de destaque e o peso
  médio; `actions` fica à direita; `maxWidth` alinha a barra com o `Container` da página. A faixa
  tem 64 de altura (o `--topbar-height`), como na referência principal. **No celular** (abaixo de
  768) os links saem da barra e descem num painel colado embaixo dela, com a largura dela, aberto
  por um botão. O painel é um **popover nativo** (`<nav popover="auto">`), o mesmo mecanismo da
  gaveta do `AppShell`, **sem JavaScript**: o `Header` continua de servidor. Medido nos três
  navegadores: o Esc e o toque fora fecham o painel, e o Esc devolve o foco ao botão quando o painel
  foi aberto pelo teclado. A primeira versão usava um `<details>`, que não fechava com o Esc nem com
  o toque fora; o Victor escolheu o popover depois de ver as duas opções medidas. O `id` do painel
  é fixo (`aurea-header-menu`); página com dois cabeçalhos de site passa um `menuId` para cada.
  Limites declarados: em app com rota no cliente, o painel não fecha sozinho ao trocar de página —
  dê ao `Header` uma `key` que mude com a rota; e no WebKit, depois de um CLIQUE no botão, o Esc
  fecha o painel mas o foco vai para a página, porque o WebKit não põe foco em botão clicado.
- **Conserto achado na medição:** sem `maxWidth`, entre 768 e 1023 de largura, os links do
  cabeçalho de site caíam para uma segunda linha e a barra ia de 64 para 80 — a regra da barra do
  `AppShell` (`.topbar > nav`) pegava também o `nav` dele. Agora eles ficam na linha da marca.
- **GAR-06 · o rodapé de site é a `Section variant="footer"` (web).** Um `<footer>` com a marca
  (`brand`), as colunas de links (`links`, cada uma com título) e a linha legal (`legal`), o miolo
  num `Container`. Herda da faixa o fundo, o respiro e o tema (rodapé escuro numa página clara é
  `theme="dark"`). No celular tudo empilha numa coluna; no computador as colunas se repartem.
- Quem cobra: `tests/unit/site-gar01-06.test.tsx` e `tests/visual/site-gar01-06.spec.ts` (nos três
  navegadores: a altura de 64, a cor do atual, o painel do celular aberto e percorrido pelo teclado,
  o Esc e o toque fora, a posição e a largura do painel na barra encostada e na solta, a barra em
  900, e as colunas do rodapé; no Chromium, também o estado de aberto lido na árvore de
  acessibilidade). Os testes novos foram rodados contra a primeira versão e reprovam nela pelo
  comportamento: depois do Esc, o painel do `<details>` continua visível.

## [0.22.0] — 2026-10-06

✅ **Publicada em 07/10/2026** (o Victor avisou às 13:40, Brasília), pelo terminal do Victor, da
junção do pedido #46. Leva a `0.20.0` e a `0.21.0` junto. Feita na madrugada de 06 para 07/10/2026
com o Victor dormindo, por ordem dele (*"pode fazer o K1 hoje"*), e **aprovada pela bancada em
07/10/2026** (*"aprovo"*).

O **Lote K1**: as peças de leiaute de uma página de SITE, o primeiro bloco do grupo 2 da fila
(GAR-02 a GAR-05). **Versão nova porque entram peças.** Nada sai nem muda de nome, e nenhuma
dependência entra. A referência não tem nenhuma das três; as medidas são tokens que já existiam.

### Adicionado

- **GAR-02 · `Container` (web).** A largura de leitura de uma página de site: centrada, com teto
  (`size`: `sm` 640 · `md` 768 · `lg` 1024 · `xl` 1280, o padrão · `2xl` 1536 · `full`) e respiro
  dos lados de 16 que vira 32 a partir do `md`. O 1280 é o da largura máxima de contêiner de uma das referências.
- **GAR-03 · `Grid.Item` com `span` (web).** O item diz quantas das 12 colunas ocupa:
  `<Grid columns={12}><Grid.Item span={{base: "12", viewport: {md: "7"}}}>`. Entra pela camada
  responsiva que já existia (`vp-*` por tela, `ct-*` por contêiner), com a família nova
  `grid-span`.
- **GAR-04 · `Section` (web).** A faixa de ponta a ponta de uma página de site: `<section>` com
  `surface` (`background`, `card`, `inset`) e `spacing` (`md`: 64 e 96 a partir do `md`; `sm`: a
  metade).
- **GAR-05 · `Section theme` (web).** `theme="dark"` faz uma faixa escura dentro de uma página
  clara, e o contrário.

### Corrigido

- **GAR-05 · As regras de tema claro vazavam para dentro de uma faixa escura (web).** Os 22
  seletores `[data-theme="light"] X` do core continuavam valendo dentro de
  `<section data-theme="dark">`: o botão de contorno, o rótulo de seção e o escolhido saíam com a
  tinta do claro sobre o fundo escuro. Cada um leva agora a guarda de força zero
  `:where(:not([data-theme="dark"] *),[data-theme="dark"] [data-theme="light"] *)`: a precedência
  entre as regras não muda, e numa página sem faixa escura o computado é o mesmo. O `@scope` foi
  lido e não usado — a proximidade dele passa por cima da ordem das regras. Limite declarado:
  quatro níveis alternados não são cobertos. Quem cobra: `tests/visual/tema-na-secao.spec.ts`
  (nos três navegadores) e `tests/unit/tema-na-secao.test.tsx` (regra nova sem a guarda reprova).
- **O gerador do `api-surface.json` perdia as props com comentário de documentação.** O
  `scripts/build-api-surface.mjs` lia o `/** … */` antes da prop como parte dela, e a prop sumia
  da superfície — por isso a conferência das fichas não pegava nada nesses componentes. Agora ele
  tira os comentários antes de ler. Com a superfície completa, nove fichas ganharam o que faltava
  (`Badge`, `Cluster`, `Grid`, `Icon`, `IconButton`, `Stack`, `ThemeToggle`, `Toggle` e
  `ToolbarButton`). Nada muda em pacote publicado.

### Retirado

- **Nome e informação das referências de desenho saíram de tudo o que a Aurea publica** (ordem
  do Victor, 07/10/2026): *"eles são referência aqui na construção não era pra publicar"*. As
  bibliotecas, as bases técnicas delas e os apps usados como modelo orientam a construção, mas não
  aparecem mais no repositório, no site nem nos pacotes. Nos comentários, no JSDoc (que vai para os
  `.d.ts` publicados), nas fichas, nos testes, nas decisões e neste CHANGELOG, o nome virou "a
  referência". Nenhum número, nenhuma API e nenhum comportamento mudou: só texto.
  - Duas decisões mudaram de nome de arquivo: a [ADR-0050](decisions/0050-a-escala-de-letras-vem-da-referencia.md)
    e a [ADR-0055](decisions/0055-a-barra-de-baixo-fica-parada-e-mais-baixa.md). O teste da escala
    de letras agora é `tests/unit/escala-de-letras.test.tsx`.
  - Saíram do repositório, e ficam com o Victor: a matriz de comparação com as referências e os
    inventários delas (`audit/activity-2`, menos os documentos do eixo responsivo e o
    `AUREA-ARIA.json`), os cinco testes dessa matriz, a `docs/FILA.md`, a
    `docs/historia/ATIVIDADE-2.md` e o registro completo das leituras. O `docs/REFERENCES.md` agora
    lista só o código de terceiros que entra na Aurea (as dependências) e as licenças.
  - Saíram também os checks 21, 29 e 31 do `validate.py`, que vigiavam esse registro e a matriz.
  - **Check 1b novo:** reprova nome de referência que volte a qualquer arquivo. A lista mora fora
    do repositório — o arquivo `.referencias` na máquina local e o segredo `AUREA_REFERENCIAS` da CI.
    Provado contra o defeito: um arquivo com um nome da lista faz a validação reprovar.

## [0.21.0] — 2026-10-06

✅ **Não saiu sozinha: foi publicada dentro da `0.22.0`**, em 07/10/2026, da junção do pedido #44.
Aprovada pela bancada (*"aprovado o J"*).

O **Lote J**: o resto do grupo 1 da fila (CHK-01) e o primeiro defeito do grupo 2, o site (GAR-08),
com o plano do Victor da noite de 06/10/2026. **Versão nova porque entra prop.** Nada sai nem muda
de nome, e nenhuma dependência entra.

### Adicionado

- **CHK-01 · O cartão de escolha: `RadioGroup variant="card"` (nativo).** O cartão INTEIRO é a
  opção, com o papel de rádio para o leitor de tela. O app montava os Planos com `Card` + toque, e
  cada cartão era anunciado como "botão". A pele é a do próprio `Card`: o comum, e o escolhido do
  `variant="selected"` — a mesma, que mudou para `estilos.ts` (`peleDoCartao`,
  `peleDoCartaoEscolhido`) para as duas peças não terem cópias dos números. A marca sobe para a
  linha do título. O item ganha `children`: o conteúdo a mais (preço, lista) dentro do cartão. A
  referência não tem a peça pronta; ela a monta com um `RadioGroup.Item` e uma superfície dentro, e é
  assim que ela entrou. Quem cobra: `tests/unit/native-chk01-cartao-de-escolha.test.tsx`.

### Corrigido

- **GAR-08 · O cartão clicável na horizontal perdia a coluna da foto (web).**
  `.card-interactive { display:block }` vinha depois de `.card-horizontal { display:grid }`, com a
  mesma força, e ganhava. Agora o bloco do clicável é só um padrão de força zero (`:where`), e a
  orientação ganha sem depender da ordem das regras. Quem cobra:
  `tests/visual/card-horizontal-clicavel.spec.ts` — no navegador, nos três motores.
- **O cartão clicável e o item de menu que viram link saíam com o texto sublinhado (web).** Achado
  ao medir o GAR-08: o `<a>` do `Card` com `render` e o `<a class="menu-item">` do `DropdownMenu`
  com `href` herdavam o sublinhado do navegador. Os outros alvos que viram link já tiravam. Quem
  cobra: `tests/visual/link-sem-sublinhado.spec.ts`, com toda classe da Aurea que vira `<a>`.

## [0.20.0] — 2026-10-06

✅ **Não saiu sozinha: foi publicada dentro da `0.22.0`**, em 07/10/2026, da junção do pedido #43.
Aprovada pela bancada do Victor, com o código real rodando no navegador e a `0.19.1` ao lado
(*"pode, folha com 32"*, 06/10/2026).

O **Lote I**: o grupo 1 da fila de 06/10/2026 — o que o app do consumidor de celular viu no aparelho
e o que destrava função nova nele. Seis itens, com o "pode" de 06/10/2026. **Versão nova, e não
correção, porque entram props.** Nada sai nem muda de nome, e **nenhuma dependência entra**. Cada
prop nova sai com o mesmo nome na web e no nativo, como na referência.

### Corrigido

- **A5 · O `SegmentedControl` do nativo quebrava o rótulo em duas linhas** no app rodando no
  navegador. Medido na bancada com a `0.19.1`: três opções de 88 cada e "3.000 km" com 48 de
  altura (duas linhas). A causa era o `flex: 1` do segmento: o `react-native-web` o passa cru para o
  CSS (`1 1 0%`), e a largura é repartida em partes iguais. No aparelho o rótulo não quebrava —
  medido no Yoga oficial (`yoga-layout` 3.2.1), com e sem `flex: 1` —, mas a cápsula não ocupava a
  linha (245 de 343). Agora o segmento é do tamanho do rótulo, como a aba do `Tabs` e o
  `.segmented button` da web. Quem cobra: `tests/unit/native-a5-segmentado.test.tsx` (o código de
  antes reprova).

### Adicionado

- **A5 · `fullWidth` no `SegmentedControl`, web e nativo** — o nome que o grupo de botões de alternar da
  referência usa. O controle ocupa a linha, e cada segmento cresce a partir do rótulo (base `auto`; na web,
  `flex:1 0 auto`), sem encolher abaixo dele. Medido na bancada: 328 de 328, numa linha. Quando as
  opções não cabem, rola, como sem a prop.
- **C9 e MNT-05 · `panel` no `Tabs`, web e nativo: `"card"` (padrão) ou `"plain"`.** O app mediu o
  conteúdo 21 pontos para dentro, e o `variant="secondary"` não mudava isso: o painel era um cartão
  `inset` nas duas variantes (recheio 20 + borda 1). Com `panel="plain"` o painel é só o espaço de
  cima (`space3`), sem caixa — como o painel da referência. Medido na bancada: o cartão de dentro passa
  de 37/286 para 16/328, igual ao de fora. Na web, a classe nova é `.tabs-panel`.
- **R-23 · `exif` no `PhotoInput`: a data em que a foto foi tirada, em `takenAt`.** Desligado por
  padrão. Lê `DateTimeOriginal` (com o fuso `OffsetTimeOriginal` quando o iPhone manda; sem fuso,
  vale a hora do aparelho), e fica vazio quando a foto não tem data. **O EXIF não sai do
  componente** — ele traz a localização das fotos da galeria. E da galeria, quando ainda cabe mais
  de uma foto no `max`, escolhe várias de uma vez (`allowsMultipleSelection` + `selectionLimit`,
  Android e iOS 14+). Lido no fonte do `expo-image-picker` 57.0.15. Quem cobra:
  `tests/unit/native-r23-data-da-foto.test.tsx`.

### Mudado

- **HER-01 · O canto contínuo do iOS em todo o nativo.** Todo raio do pacote passa por `canto()` e
  `cantosDeCima()` (`estilos.ts`), que entregam o raio e `borderCurve: "continuous"` juntos — o canto
  do iPhone, que o pacote nativo da referência põe em 24 peças. Eram 60 raios e nenhum canto contínuo.
  **Só o iOS 13+ desenha; o Android e o navegador não mudam.** O anel do `Spinner` fica `circular`,
  declarado: ele gira. Quem cobra: `tests/unit/native-canto-continuo.test.tsx` — reprova raio escrito
  à mão em qualquer fonte do pacote, com arquivo e linha.
- **HER-02 · `Alert` e `Toast` com 22 de canto (eram 16), web e nativo.** 22 é o raio de painel da
  Aurea (`CLAUDE.md` §5), o mesmo do `Popover`, do `Dialog` e do `Banner`; a referência usa 24. Quem
  cobra: `tests/unit/her02-raio-do-aviso.test.tsx`. As fotos da CI não mudam: nenhuma página
  fotografada tem `Alert` ou `Toast` (conferido no HTML das oito páginas e na matriz).
- **HER-03 · A folha que sobe de baixo com 32 de canto (era 22), no nativo** — decisão do Victor
  olhando as duas na bancada (*"folha com 32"*,
  [ADR-0058](decisions/0058-a-folha-de-baixo-tem-32-de-canto.md)). Vale para a `BottomSheet`, a
  lista do `Select` e a folha do `Combobox`, as três que sobem de baixo. É o 32 da folha de baixo do
  pacote nativo da referência. Token novo: `radius-sheet` (`radiusSheet` no nativo, `--radius-sheet` na web, para a
  gaveta de baixo que a web ainda não tem). Quem cobra: `tests/unit/native-her03-folha.test.tsx`.

## [0.19.1] — 2026-10-04

✅ **Publicada em 04/10/2026, por volta das 18:38 (Brasília)**, pelo terminal do Victor, da junção
do pedido #41. Leva a `0.19.0` junto (como a `0.12.0` e a `0.14.0`).

### Corrigido

- **No Android, o escolhido do `BottomNav` saía QUADRADO** no `capsule` e no `circle-bold` —
  visto pelo Victor em 04/10/2026, no app e no bloco `0.17` do `apps/native-smoke`, com o `pill` e o
  `expand` redondos. A causa, lida no fonte do `react-native@0.86.3`:
  1. a caixa que recebe a pintura só tinha `borderRadius`, sem cor nem borda, e caixa assim não vira
     caixa nativa — o Fabric a achata no pai (`ViewShadowNode.cpp:70-74`);
  2. ela nascia no Android quando ganhava a cor, ao ser escolhida, e nessa hora o raio não chegava —
     o defeito aberto react-native#52415;
  3. o `pill` e o `expand` escapavam porque pintam o `Pressable`, que existe sempre.
  - Agora a moldura do ícone e o disco do `circle-bold` levam `collapsable={false}` e existem desde a
    montagem, como o `Pressable`. Vale para os **cinco** indicadores que pintam essa caixa: `capsule`,
    `circle-bold`, `circle`, `circle-raised` e `circle-outline` (os três últimos nunca tinham passado
    pelo aparelho). O `react-native-web` ignora a prop; a web nunca teve o defeito (é CSS).
  - Quem cobra: `tests/unit/native-capsula-android.test.tsx` — toda caixa redonda cuja pintura muda
    com a escolha tem de existir desde a montagem. O código de antes reprova exatamente nos cinco, e
    passa nos quatro que o aparelho mostrou redondos.
  - Quem mais: o `Checkbox`, o `Radio` e o `Switch` foram conferidos pela mesma regra — a marca e o
    trilho têm borda e fundo permanentes, e o ✓ e o ponto do rádio nascem já pintados.
  - **Aceito no aparelho Android do Victor** em 04/10/2026, no bloco novo `0.19.1` do topo do
    `apps/native-smoke` (*"deu certo"*), com os cinco indicadores.

## [0.19.0] — 2026-10-04

✅ **Não saiu sozinha: foi publicada dentro da `0.19.1`**, em 04/10/2026, da junção do pedido #40.
Aprovada pela bancada do Victor, com o código real rodando no navegador (*"Pode"*, 04/10/2026,
depois de pedir o item da árvore em cápsula).

O **Lote H**: os quatro pedidos que faltavam do consumidor novo da web (`docs/FILA.md` §9) — AN-06,
AN-05, AN-03 e AN-02, com o "pode" de 03/10/2026. **Versão nova, e não correção, porque entram
props.** Nada sai nem muda de nome, e **nenhuma dependência entra** (decisão do Victor,
[ADR-0057](decisions/0057-a-conversa-longa-e-uma-janela-sem-virtualizacao.md)). A referência não
tem nenhuma das quatro peças; os nomes e as medidas vêm das coleções que ela tem (a linha de
carregar mais da tabela, o modo de escolha) e da segunda referência da fila.

### Adicionado

- **AN-06 · `TreeView` que carrega ao abrir, com o escolhido de fora.**
  - `hasChildren` no nó: ele abre antes de ter filhos (como a prop equivalente da base técnica da referência).
  - `onExpand(node)`: chamado a cada abertura. Se devolver promessa e o nó ainda não tiver filhos, o
    nó fica `aria-busy`, com a rodinha no lugar da seta, até ela terminar; os filhos chegam pelo
    próprio `items`. Promessa recusada fecha o nó, e abrir de novo tenta de novo.
  - `selectedId` (`string | null`): o escolhido controlado, como no `DependencyGraph`.
- **AN-05 · `Gallery` para acervo grande.**
  - `selectionMode="multiple"` + `selectedIds` + `onSelectionChange`: cada ladrilho vira botão de
    alternar (`aria-pressed`), com a marca de escolhido de sempre (`.is-selected`). Escolhendo em
    lote, clicar marca e não amplia.
  - `kind: "video"` e `duration` (segundos) no item: o `Badge` da casa no canto da foto, sobre o véu
    do reprodutor (`--media-scrim`), com o tempo em `m:ss` e "Vídeo" para o leitor de tela (o nome
    medido no Chromium: "Item 2 Vídeo, 0:32").
  - `hasMore` + `onReachEnd` + `loading`: uma linha depois da grade avisa ao entrar na tela, na
    medida da linha de carregar mais da tabela da referência (`--space-3` em cima e embaixo). Carregando, ela mostra a
    rodinha e não avisa de novo; se a parte nova não enche a tela, avisa outra vez.
- **AN-03 · `MessageComposer` que anexa, responde e edita.**
  - `attach` (`true` ou `{accept, maxSize, multiple}`): um clipe dentro do campo. Os arquivos ficam
    numa faixa acima do campo, na mesma moldura, com a linha do `FileInput` (nome, tamanho,
    miniatura de imagem, remover) e o filtro e as frases dele. Com anexo, texto vazio pode ir.
  - `replyTo` + `onCancelReply`: a citação de quem e do começo da mensagem, com o X; `editing` +
    `onCancelEdit`: o texto antigo no campo, e o enviar vira salvar. Esc cancela os dois.
  - `onSend` ganha o segundo argumento `{files, replyToId, editingId}` — **só quando uma prop nova
    está em uso**: quem conferia `onSend("texto")` continua recebendo exatamente isso.
- **AN-02 · `MessageList` para conversa longa.**
  - Na mensagem: `direction` (`incoming` / `outgoing` — a minha no fim da linha, sem avatar, tingida
    da marca), `forwardedFrom`, `replyTo` (a mesma citação do compositor), `attachments` (foto e
    vídeo viram álbum na `Gallery`, com ampliar; arquivo vira a linha do `FileInput`, com link de
    baixar), `edited` ("editada" ao lado da hora) e `day` (o separador entra quando o dia muda).
  - `onOpenAttachment`: o app abre a foto ou o vídeo do álbum no lugar do ampliar.
  - **Toda mensagem ganha `data-message-id`**, com ou sem as props novas — é por ele que a conta de
    não pular acha a mensagem, e é por ele que o app pula para uma mensagem (a fixada). Nenhum pixel
    muda; no catálogo, as cinco páginas com conversa mudam só nesse atributo.
  - **A janela deslizante** ([ADR-0057](decisions/0057-a-conversa-longa-e-uma-janela-sem-virtualizacao.md)):
    `hasMoreBefore` + `onReachStart` + `loadingBefore` em cima, `hasMoreAfter` + `onReachEnd` +
    `loadingAfter` embaixo. O app guarda umas mil mensagens e troca pelas pontas; a Aurea **não
    deixa a tela pular** (a mensagem que começa no alto fica no lugar, até quando uma foto cresce
    depois), abre no fim e acompanha quem está no fim. Medido no Chromium: 1.000 mensagens na tela
    abrem em 0,3 s; 50.000, em 10,7 s, com a rolagem travando.
  - Com a janela, a lista deixa de ser região viva e um anunciador lê só a mensagem que chega no
    fim — senão as antigas carregadas em cima seriam lidas em voz alta.

### Corrigido

- **A seta do `TreeView` na escrita da direita para a esquerda** virava por `:dir(rtl)`, que o
  empacotador do app reescreve (o defeito do Lote G). Agora vira pela direção do provedor
  (`.tree-twist-rtl`), e gira pela propriedade `rotate`. **Sobram seis regras com `:dir(rtl)`, em
  três peças** (as quatro do `Badge` ancorado, a do `Select` e a do `Switch`; medido sem os
  comentários da folha): ficam na fila por decisão do Victor (`docs/FILA.md` §6, D-01).

- **O item da `TreeView` é cápsula.** O escolhido e o realce de passar o mouse tinham raio de 8
  (`--radius-sm`); agora têm o `--radius-control`, como os campos, as abas e os botões de texto —
  regra do Victor, olhando a bancada em 04/10/2026. Medido no Chromium: o raio é pelo menos a
  metade da altura (com o raio antigo, o teste reprova: 8 para 36).

### Como foi verificado

- Cada teste novo **reprova o código de antes**, rodado contra ele; só passa no antigo a trava de
  "nada muda" de cada peça: `arvore-an06` (10 de 11 reprovam), `galeria-an05` (6 de 8),
  `compositor-an03` (5 de 6), `conversa-an02` (7 de 8).
- `tests/visual/lote-h.spec.ts`, no banco novo `apps/keyboard-probe/lote-h.html` (5.000 mensagens,
  2.000 itens, pastas que carregam): 7 de 7 no Chromium; o mesmo banco montado com o código da
  `0.18.0` reprova os 7. A conta de não pular foi provada desligando-a (reprovam os dois testes de
  "não pular") e desligando o acompanhamento por tamanho (reprovam "abre no fim" e "acompanha").

### ⚠ Pode quebrar a compilação (aviso acrescentado em 10/10/2026)

- `AureaStrings` (web) ganhou dez chaves: `chatAttach`, `chatAttachments`, `chatEditCancel`, `chatEdited`,
  `chatEditing`, `chatForwardedFrom`, `chatReplyCancel`, `chatReplyTo`, `chatSave` e `galleryVideo`. Quem monta
  o objeto INTEIRO com esse tipo precisa acrescentá-las; quem passa só parte ao `AureaProvider` não muda nada.
  Faltou na versão; achado na rodada 2 da rede, que perguntou quem mais acrescentou frase sem aviso. Desde a `0.31.0`, o check 31b do `validate.py` cobra o aviso.

## [0.18.0] — 2026-10-03

✅ **Publicada em 03/10/2026, por volta das 22:18 (Brasília)**, pelo terminal do Victor, da junção
do pedido #38. A ficha do registro marca seis dos sete pacotes entre 22:17 e 22:18; o
`@aurea-uds/native` apareceu às 22:21. A CI do `main` (rodada #86) ainda rodava na hora da
publicação — montagem, validação, pacotes e testes já tinham passado — e terminou verde às 22:34.

Aprovada pela bancada do Victor, com o código real rodando no navegador
(*"pode, aprovado o lote G"*, 03/10/2026). Falta o aceite de aparelho (blocos AN-07, AN-08 e AN-04
do `apps/native-smoke`).

O **Lote G**: quatro pedidos de um consumidor novo, da web, que estava refazendo um app só com a
Aurea (`docs/FILA.md` §9) — AN-07, AN-08, AN-04 e AN-01, com o "pode" de 03/10/2026. **Versão
nova, e não correção, porque entram props.** Nada sai nem muda de nome.

### Adicionado

- **AN-07 · `Progress` sem total, com apoio e com tom (web e nativo).**
  - `value` passa a ser opcional. **Sem ele a barra é indeterminada**: um pedaço de 2/5 corre de
    fora a fora em 1,5 s, nos números da barra de progresso da referência, e o `aria-valuenow` (no
    nativo, o `now`) não sai. Antes, sem total, ela mostrava 0% — parecia parada. Com menos
    movimento o pedaço não corre: a barra inteira, apagada (`--opacity-disabled`), e nunca um
    pedaço parado, que leria como 40% feito.
  - `detail`: o texto de apoio no alto, à direita — o texto de saída da barra de progresso da referência —, `text-sm`
    médio e apagado, com algarismos de largura igual. Em texto, ele vai no `aria-valuetext` ("64%,
    2,3 MB/s") e o desenho dele sai do leitor de tela, para ser ouvido uma vez só.
  - `tone`: `brand` (o padrão), `neutral`, `success`, `warning`, `danger`, `info` — a lista do
    `ButtonTone`. Pausado é `neutral`; falha é `danger`. Cada tom mede de 4,00 a 8,34:1 contra o
    trilho, nos dois temas.
- **AN-08 · `Grid` com `min` por nome (web; no nativo, `minColumnWidth`).** `xs` 8rem, `sm` 12rem,
  `md` 15rem (o padrão) e `lg` 20rem. Nenhum número é novo: são a miniatura da `Gallery`, a célula
  da `HealthMatrix`, o padrão do `Grid` e o `Dialog` `xs` (a largura máxima `xs` da referência). Medida escrita
  continua valendo. Medido no app: `min="sm"` passava pelo tipo e a grade virava **uma coluna só**.
- **AN-04 · `NavList` com foto e sinais (web e nativo).** `avatar` (o formato do
  `ChatMessage.avatar`; no nativo, o do `Avatar` daqui) toma o lugar do ícone; `indicators`
  (`[{icon, label}]`) põe sinais pequenos e apagados antes do valor — fixada, silenciada —, e o
  `label` de cada um é o que o leitor de tela ouve ("Ana Até amanhã Fixada Silenciada 3", medido
  no Chromium).
- **AN-01 · `AppShell` com o botão de recolher** ([ADR-0056](decisions/0056-a-lateral-recolhe-pelo-botao-na-juncao.md)). `sidebarCollapsible` desenha o botão no alto da junção do menu com o conteúdo (o
  lugar que o Victor marcou) e recolhe a lateral sozinha entre 1024 e 1279 de largura;
  `defaultSidebarCollapsed` e `onSidebarCollapsedChange` completam o par controlado/não controlado.
  O modelo é a lateral de uma das referências, que a segunda da fila usa num bloco de exemplo (a
  primeira não tem moldura de app). Sem a prop, o shell é o de antes.
- Textos novos: `sidebarCollapse` ("Recolher o menu") e `sidebarExpand` ("Abrir o menu").

### Consertado

- **A gaveta recolhida era uma gaveta de ícones sem nome.** Abaixo de 1024, com `sidebarCollapsed`,
  a lateral abria como trilha, com os nomes em `.sr-only`. Agora a gaveta nunca é trilha, controlada
  ou não.
- **Na escrita da direita para a esquerda o conteúdo encostava na borda da página** e deixava 32 de
  vão na junção: a margem do `.content` era física. Passou a ser lógica; na esquerda para a direita
  nada muda.
- A ficha do `BottomNav` não listava `capsule` e `expand` no tipo do `indicator`, e ainda dizia que
  todo indicador mostra o nome (o `expand` esconde, desde a `0.17.0`).

### ⚠ Pode quebrar a compilação

- `AureaStrings` ganhou duas chaves. Quem monta o objeto INTEIRO com esse tipo precisa acrescentar
  `sidebarCollapse` e `sidebarExpand`; quem passa só parte ao `AureaProvider` não muda nada.

### O que a troca para o Phosphor deixou para trás (pedido #37, 03/10/2026)

- **Nomes do Carbon em 12 fichas.** O `dependencies.icons` ainda tinha 18 nomes que a `0.13.0`
  (ADR-0053) trocou no código e no sprite: os de hífen duplo (`chevron--right`, `view--off`,
  `play--filled--alt`…) e os de uma palavra (`trash-can`, `launch`, `add`, `view`, `checkmark`,
  `error`). Mais um 19º, que existe nas duas bibliotecas: o `NumberField` declarava `subtract` e
  desenha `minus`. Cada nome novo foi lido no código e conferido contra a
  `packages/icons/carbon-para-phosphor.json`; os 19 batem nos dois.
- **Ícones que faltavam em 22 fichas.** O campo nunca tinha sido cobrado no outro sentido: o
  `Dialog` não listava o `x` de fechar, o `Alert` não listava os quatro da variante, os três menus
  não listavam a seta do submenu nem o `check`… Agora 34 das 130 fichas têm ícone, 71 nomes ao
  todo, e cada lista é exatamente o que o componente desenha.
- **Controle: check 46 do `validate.py`.** Lê o código do pacote react sem os comentários, acha
  onde cada declaração começa e termina, e segue os ajudantes do mesmo arquivo que o componente
  chama. Reprova: nome fora do `icon-names.ts`; nome na ficha que o componente não desenha; ícone
  que ele desenha e a ficha não lista; e ícone fixo que nenhuma ficha alcança (a guarda do sentido
  inverso). Provado contra as fichas antigas (os 19 nomes e as 22 incompletas) e por cinco
  mutações: ficha sem um ícone, ícone de outro componente do mesmo arquivo, ajudante exportado,
  parêntese sem par, e o campo lido com o nome errado.
- **O contrato** (`aurea.contract.json`): o `hardRules` dizia que o botão de ícone é "quadrado
  arredondado" (é redondo desde a ADR-0052) e que "IBM Plex e Carbon" são a marca; o
  `brandOverrides` listava as três IBM Plex e o Carbon. Agora: Atkinson Hyperlegible Next e Mono,
  e Phosphor (ADR-0053); a IBM Plex Serif sai. As outras regras foram conferidas contra os tokens
  e continuam valendo.
- **O catálogo:** o estado vazio do player, no bloco de insight, pedia o ícone `media--library`,
  que não existe. Agora é `playlist`.
- Muda o `@aurea-uds/contracts` (as fichas e o contrato). Juntado no `main` antes do Lote G, e
  sai junto com ele.

### Achados abertos, fora deste lote

- **No tema claro, a barra amarela padrão mede 1,61:1 contra o trilho** (o mínimo para peça gráfica
  é 3:1, WCAG 1.4.11). Vem da primeira barra. O amarelo como fundo é identidade (ADR-0054); a
  decisão é do Victor.
- **O empacotador do app reescreve `:dir(rtl)`** como lista de idiomas, e a regra deixa de pegar
  (medido no Vite). As duas regras deste lote foram escritas sem `:dir`; as cinco que já existiam
  (`Badge` e `TreeView`) ficaram para uma tarefa à parte.

### Para o app

- Barra sem total: `<Progress label="Contando arquivos" detail="1.204 arquivos" />`; pausada:
  `tone="neutral"`; falhou: `tone="danger"`.
- Grade: `<Grid min="sm">`.
- Lista de conversas: `avatar={{src, fallback}}` e `indicators={[{icon: "push-pin", label: "Fixada"}]}`.
- Moldura: `<AppShell sidebarCollapsible …>`; para guardar a preferência, `defaultSidebarCollapsed`
  + `onSidebarCollapsedChange`.

### Testes

Cada teste novo foi rodado contra o código de antes e reprova:

- `tests/unit/progress-an07.test.tsx` (web, 9 de 11) e `tests/unit/native-progress-an07.test.tsx`
  (nativo, 12 de 13); `tests/visual/progress.spec.ts` — o pedaço corre de fora a fora, ao contrário
  na direita para a esquerda, e para com menos movimento (provados também sem a regra de cada um);
  `tests/visual/tone-contrast.spec.ts` ganhou o preenchimento contra o trilho.
- `tests/unit/grid-min-an08.test.tsx` (9 de 10) e `tests/visual/grid-min.spec.ts` (a folha de antes
  dá uma coluna para todo nome).
- `tests/unit/navlist-an04.test.tsx` (5 de 7) e `tests/visual/navlist-an04.spec.ts` (o nome que o
  Chromium calcula, e o lugar de cada peça).
- `tests/unit/appshell-an01.test.tsx` (4 de 5) e `tests/visual/appshell-an01.spec.ts` (9 de 9), no
  banco novo `apps/keyboard-probe/shell.html`, que monta o shell de verdade.
- Os que passam no código antigo são as travas de "sem a prop nova, nada muda".
- Aparelho: blocos `AN-07`, `AN-08` e `AN-04` no `apps/native-smoke`.

## [0.17.0] — 2026-10-03

✅ **Publicada em 03/10/2026, por volta das 16:50 (Brasília)**, pelo terminal do Victor, da junção
do pedido #35 (com a CI do `main` verde, rodada #78). A ficha do registro marca seis dos sete pacotes
entre 16:50 e 16:52; o `@aurea-uds/native` só apareceu às 16:58 — o registro atrasa.

Aprovada pela bancada do Victor, com o código real
rodando no navegador (*"a palavra agora é PERFEITO! pode. aprovado"*). Falta o aceite de aparelho
(bloco `0.17` do `apps/native-smoke`). Decisão: [ADR-0055](decisions/0055-a-barra-de-baixo-fica-parada-e-mais-baixa.md).

O `BottomNav` refeito pelo que o Victor viu no app: *"me incomoda o bottom nav todo se mexer"*,
*"ainda acho ele muito largo comparado a bottomnav como do [a referência]"* ("largo" é a grossura) e
*"o texto pode ficar mais próximo do ícone"*. **Versão nova, e não correção, porque entram dois
nomes de indicador.** Nada sai nem muda de nome.

### Consertado

- **Web e nativo: a barra andava quando se trocava de aba.** Medido na bancada: no `circle-bold`
  com `width="content"` (o que o app usa) ela ia de 249 a 257 de largura e, por estar no centro,
  andava inteira. Duas causas, nos dois alvos:
  1. o nome escolhido engrossava (`--weight-medium` só nele), e texto mais grosso é mais largo —
     na web isso mexia a barra nos sete indicadores;
  2. o círculo do `circle-bold` ERA o item escolhido: ele media 56 e os outros, o conteúdo.
  Agora nenhuma medida depende de o item estar escolhido; só a pintura muda. O peso do nome é o
  médio em todos, e o círculo do `circle-bold` é um disco DENTRO do item, em todos os itens
  (`.bottom-nav-disc` na web), amarelo só no escolhido.

### Mudou (aparência)

- **A barra ficou mais baixa: a altura de referência.** Medido no fonte de um aplicativo de
  mensagens para Android: pílula de 56, botão de 48, ícone de 24, nome de 12 numa linha de 16. Antes, 73 no
  `circle-bold` do app. Agora, nos dois alvos: **54** no `none`, `subtle`, `pill` e `expand`;
  **58** no `circle-bold`; **62** no `circle`, `circle-raised`, `circle-outline` e `capsule`, que
  têm a moldura de 32 em volta do ícone.
  - o nome sai em 12 numa linha de 16 (o tamanho mais `space1`); no nativo era 14 com linha de 21;
  - o recheio de cima e de baixo do botão cai de `space1` para `space05`;
  - o nome encosta no ícone (vão zero; era `space05`): de tinta a tinta, 6 a 7 no `pill` e no
    `circle-bold`, como no aplicativo de mensagens (eram 9 e 13);
  - no `circle-bold` a moldura de 32 sai (o círculo é o disco, 56 × 48).
- O nome dos itens NÃO escolhidos passa a ter o peso médio, o mesmo do escolhido.

### Adicionado

- **`indicator="capsule"`**, o da diretriz de desenho do Android: cápsula amarela de 56 × 32 só atrás do
  ícone, em todos os itens, pintada só no escolhido; o nome embaixo, fora dela. O contador fica no
  canto do ícone, e não da cápsula, e inverte sobre o amarelo (web), como no `circle-bold`.
- **`indicator="expand"`**: os outros itens só com o ícone; o escolhido vira cápsula amarela com o
  nome ao lado, em 14. A vaga do escolhido é FIXA (136: ícone + `space2` + 80 para o nome +
  `space3` dos dois lados), então os botões andam e a barra não. Nome maior que 80 termina em "…".
  ⚠ É a exceção, por ordem do Victor, à regra "o nome nunca some" (auditoria de 20/08/2026): o
  nome dos não escolhidos sai da tela e fica para o leitor de tela (`.sr-only` na web,
  `accessibilityLabel` no nativo).
- A "B" da bancada (véu suave em volta do ícone e do nome) já existia: é o `indicator="pill"`.

### Para o app

- Nada a mudar para a barra parar e afinar: basta a versão. Para trocar a forma, o app passa
  `indicator="capsule"`, `"pill"` ou `"expand"`.

### Testes

- `tests/visual/geometry.spec.ts` (roda na CI): **a barra não se mexe** — para cada aba escolhida,
  o retângulo da barra e o de cada botão, nos dois eixos, nos nove indicadores e nas duas larguras.
  Com a folha antiga, os sete indicadores reprovam no `content` e o `circle-bold` no `full`. E
  **a altura de referência, o nome inteiro e colado no ícone**: com a folha antiga, 62 e 70 de
  altura e 2 de vão.
- `tests/unit/native-bottomnav-parada.test.tsx`: as mesmas travas no nativo, pelas medidas que o
  código pede (o dublê não mede texto) — toda caixa e todo nome com as mesmas medidas em qualquer
  escolha; a vaga fixa do `expand`; a cápsula 56 × 32; o nome 12 numa linha de 16; o recheio
  `space05`. Com o código antigo, 27 reprovam.
- Atualizados, com a data e o motivo: `native-flex-navegador` (o círculo é o disco),
  `native-bottomnav-baixa` (vão zero; a moldura do `circle-bold` é a do ícone) e o
  `skin.spec.ts` (contraste e contador da `capsule` e do `expand`; o amarelo do `circle-bold` mora
  no disco).

## [0.16.1] — 2026-10-02

✅ **Publicada em 03/10/2026, por volta das 08:40 (Brasília)**, pelo terminal do Victor, da junção
do pedido #33 (com a CI do `main` e o site verdes). A ficha do registro marca seis dos sete pacotes
entre 08:38 e 08:40; o `@aurea-uds/native` só apareceu na consulta das 08:46 — o
registro atrasa, e leitura logo depois de publicar não decide nada.

Conserto do `BottomNav` `circle-bold`, visto pelo Victor no app rodando no
navegador: o círculo amarelo do item escolhido virava um **risco** fino, com o ícone espremido no
meio. Aprovado pela imagem (antes e depois no `react-native-web` de verdade). Nenhuma API muda.
A `0.16.0` saiu antes, sozinha.

### Consertado

- **Nativo, no navegador: o círculo do `circle-bold` encolhia até 8 de largura.** O item escolhido
  dizia `flex: 0` com `width: 56`. No aparelho (Yoga) isso é "inflexível, use a largura" e o
  círculo saía certo; o `react-native-web` 0.21.3 passa `flex: 0` cru para o CSS
  (`createReactDOMStyle.js`), onde ele vale `0 1 0%`, e o item encolhia até o próprio recheio.
  Medido no navegador: `flex: 0 1 0%` e 8 de largura. Agora o item diz por extenso
  `flexGrow: 0, flexShrink: 0, flexBasis: "auto"` — o `flex:none` da web —, e mede 56 nos dois.
- **Web e nativo, na barra estreita (`width="content"`): o rótulo dentro do círculo cortava.** No
  `content` o item ganha `space3` dos lados, e dentro dos 56 sobravam 32 para o rótulo: "Avisos"
  (35) saía "Avis…". O item escolhido do `circle-bold` volta ao recheio de sempre (`space1`).
- ⚠ **O dublê dos testes do nativo escondeu o primeiro defeito**: ele traduz `flex` como o Yoga, e
  foi corrigido nesta mesma data achando que o risco era só dele. Agora o comentário dele avisa
  que o `react-native-web` não faz a mesma conta.

### Para o app

- Para a barra menos larga: `width="content"` (existe desde a R-08) — com 3 itens, 187 de largura
  em vez de 268.

### Testes

- `tests/unit/native-flex-navegador.test.tsx`: o círculo escolhido inflexível por extenso e com
  56; o recheio dos lados `space1` nas duas larguras; e uma trava em todo fonte do nativo — nenhum
  `flex: 0` nem `flex` negativo (era o único lugar). Com o código antigo, 4 reprovam.
- `tests/visual/geometry.spec.ts` (roda na CI): o rótulo "Avisos" cabe no círculo nas duas
  larguras. Com a folha antiga o `content` reprova (35 contra 32).

## [0.16.0] — 2026-10-02

✅ **Publicada sozinha em 02/10/2026, por volta das 19:45 (Brasília)**, pelo terminal do Victor — a
ficha do registro marca os sete pacotes entre 19:45 e 19:54, lida na manhã seguinte.

Uma mudança de identidade, decidida pelo Victor olhando o app no tema claro:
*"esse marrom me incomoda muito, quero amarelo como no modo escuro"* — a "D" da prancha
([ADR-0054](decisions/0054-no-tema-claro-a-letra-de-destaque-e-ouro-escuro.md)). Muda a aparência
do tema claro na web e no nativo; nenhuma API muda.

### Mudado

- **No tema claro, a letra e o ícone de destaque passam do marrom ao amarelo escurecido.** Os
  tokens `primary-emphasis` e `primary-outline` do claro apontam para o novo `brand-yellow-text`,
  `oklch(0.516 0.105 86.047)` (`#826202`) — o mesmo matiz do amarelo primário, escurecido até
  4,5:1 no pior fundo do tema claro (o `#ebebeb` com o véu de 10% do selo). Antes era o
  `brand-yellow-foreground`, o marrom `#733e0a`. Aparece no item escolhido do `BottomNav` sem
  indicador, no selo `primary`, no texto `primary` do app, no contorno do cartão escolhido.
  ⚠ **O amarelo puro como letra no claro não dá**: mede 1,9:1 no branco.
- **Não mudam:** o amarelo primário; o escuro (lá a letra já é o amarelo puro, 11:1); o anel de
  foco e o controle marcado do claro (continuam no marrom, que garante a borda); o texto SOBRE o
  amarelo; as marcas (`data-brand`).

### Para o app

- A outra metade da "D" é o amarelo de verdade onde ele é FUNDO: no `BottomNav`,
  `indicator="circle-bold"` (o item escolhido num círculo amarelo) — já existe.

### Testes

- `tests/unit/amarelo-no-claro.test.tsx`: 4 testes. Com o marrom de antes, 2 reprovam (o matiz era
  57,7, não 86). O de contraste reprova o amarelo puro e o `#8e6b01` da prancha, que dava 4,14:1
  nos fundos cinza.
- Na web: `tone-contrast.spec.ts` (6 de 6) e o axe do `catalog-sweep.spec.ts`, nos dois temas.
- A vitrine do nativo passou a traduzir o `flex` numérico do React Native (`flex: 0` no RN é
  "use a `width`"; no CSS é base zero) — o círculo do `circle-bold` saía como um risco na imagem.

---

## [0.15.0] — 2026-10-02

✅ **PUBLICADA em 02/10/2026, por volta das 14:15 (Brasília), nos sete pacotes, pelo terminal do
Victor** — do commit `d8d47d5` (junção do pedido #27, com a CI do `main` e o site verdes). A hora é
a da mensagem dele (*"pronto, publicado."*). Antes, um `git pull` parou por uma alteração local do
`pnpm-lock.yaml` e a publicação pulou tudo (a árvore ainda era a `0.14.1`); com `git stash` o
`pull` passou.

Seis achados do app, todos no nativo: R-11, R-15, R-18, R-21 e R-22 da fila,
e a E13. Escolhas do Victor nas pranchas de 02/10/2026: *"sim pode seguir"* (R-11), *"1 c, 2 sim,
3 sim"* (R-15, R-18, R-21) e *"B pode seguir"* (R-22). Só acrescenta — fora a aparência do
`EmptyState` (ganha a moldura) e a do `PhotoInput` (miniatura quadrada e X fora da foto).

### Adicionado

- **Toda prop de ícone do nativo aceita o próprio desenho (R-11).** O tipo novo `AureaIcon` é o
  nome de um glifo (`"truck"`) ou o componente (`Logo`, de `criarGlifo` ou de um `icons/*`). Vale
  nas 23 props de ícone (o `Icon`, o `IconButton`, os itens do `BottomNav` e do `NavList`, o
  `Alert`, o `EmptyState`, o `RadioGroup.Item`…), porque todas passam pelo `Icon`. O logotipo do
  app entra como `icon={Logo}`, sem registrar nome e sem `declare module`, que era o que a trava do
  app barrava. O desenho recebe o `size` e a `color` que a peça pedir. Nome que não existe continua
  reprovando no TypeScript. ⚠ O desenho passado direto não tem forma cheia no item escolhido (a
  forma cheia mora no registro, como `<nome>-fill`).
- **`Timeline` do nativo com `icon`, `tone`, `trailing` e `between` (R-18).** O `icon` põe o glifo
  numa moldura redonda de 40 (o `Avatar` `sm` do pacote nativo da referência) no lugar do ponto; o `tone` pinta
  a moldura com as cores do `Badge`; o `trailing` vai à direita do título (um valor); o `between`
  diz o que aconteceu entre um item e o próximo, ao lado da linha (*"6 dias depois"*) — a proposta
  da prancha, no lugar de uma linha com cara de estrada. Basta um item com `icon` para a coluna
  inteira ter a largura da moldura. Sem nenhum `icon`, nada muda.
- **`FileInput` no nativo (R-21), em `@aurea-uds/native/system/file`.** Escolher arquivo do
  aparelho pelo seletor do sistema (`expo-document-picker`, peer **opcional** `>=12`). Devolve
  `{uri, name, size, mimeType}`, nunca o conteúdo. `accept`, `max` (1), `maxSize`, `disabled`,
  `addIcon`, `fileIcon`, `removeIcon`. Cancelar não muda nada; maior que o `maxSize`, ou do tipo
  errado, é recusado, com o aviso em vermelho embaixo (as frases da web). ⚠ **Caminho só dele**, e
  não o `/system`: lá, todo app que usa o `DatePicker` teria de instalar o seletor de arquivos.
- **Frases novas:** `fileChoose`, `fileRemove`, `fileTooLarge`, `fileWrongType` (as três últimas
  iguais às da web); `photo`, `positionOf` (a da web), `photoOpen`, `photoAdd` (R-22).

### Mudado

- **O glifo do `EmptyState` do nativo fica numa moldura redonda (R-15).** Moldura de 64 (o
  `Avatar` `lg` do pacote nativo da referência), fundo `muted`; o glifo continua com 32, agora na cor
  `mutedForeground`. Era o "ícone pequeno e solto" do achado. A `illustration` (o desenho do app,
  de 112) foi reprovada na prancha e não entra.

- **O `PhotoInput` deixa OLHAR a foto (R-22).** A miniatura era um `Avatar` redondo de 42, sem
  toque, e o X (sem fundo, só 8 para fora) cobria metade dela. Agora, na "B" da prancha: miniatura
  quadrada de 64 (o `Avatar` `lg` do pacote nativo da referência, a `Image` da `Gallery`), do tamanho do botão de
  pôr foto (que era 72, número à mão); tocar abre a foto grande no MESMO zoom da `Gallery`; o X tem
  fundo e fica todo fora da foto — o canto do desenho dele no canto da foto, medido. O leitor de
  tela ouve *"Foto 2 de 3"* e *"Abre a foto"*; o X, *"Remover foto 2"*.

### Corrigido

- **O botão de pôr foto do `PhotoInput` tinha nome só dentro de um `Field`** (R-22). Fora dele, o
  leitor de tela ouvia "botão" e nada mais; agora ouve *"Adicionar foto"*.
- **Com o `PhotoInput` inativo, o X ainda removia a foto.** Agora não remove; olhar a foto continua.
- **No navegador, o nativo não pede mais o motor nativo de animação (E13).** Oito pontos de cinco
  arquivos (`Spinner`, `Skeleton`, `Switch`, `Drawer`, `BottomSheet`, `Combobox`, `Toast`) ligavam
  `useNativeDriver: true` sempre, e o React Native Web avisava no console *"`useNativeDriver` is not
  supported"* (0.21.3, `NativeAnimatedHelper.js:429`). Agora os oito leem `driverNativo()`, do
  `movimento.ts`: `Platform.OS !== "web"`. No aparelho nada muda.

### Por dentro

- As cores por tom saíram de dentro do `Badge` para `acentoDoTom`/`fundoDoTom`, porque a moldura
  usa as mesmas. A altura e o recheio do campo (`alturaDoTamanho`, `respiroDoTamanho`) saem do
  `inputs.tsx` para o `FileInput` não copiar os números. O zoom da `Gallery` virou `FotoAmpliada`,
  que o `PhotoInput` usa também.

### Testes e aparelho

- `tests/unit/native-r11-r15.test.tsx`: 7 testes; com o código de antes, o desenho direto não
  aparecia e o glifo do vazio saía solto.
- `tests/unit/tipos-nativo/icone-componente.tsx`: a sonda de tipo da R-11, compilada pelo `tsc` de
  verdade. Com o tipo antigo, dá 19 erros.
- `tests/unit/native-r18.test.tsx`: 11 testes; 9 reprovam o código de antes, e um trava as cores
  do `Badge`.
- `tests/unit/native-r21.test.tsx`: 22 testes, um por decisão de fluxo, mais a porta própria.
- `tests/unit/native-r22.test.tsx`: 13 testes, os 13 reprovam o código de antes — entre eles a
  medida de que o desenho do X não toca a foto. Os dois testes do `PhotoInput` que achavam o X pelo
  nome sem número passaram a achar pelo começo do nome.
- `tests/unit/native-e13.test.tsx`: 22 testes — as sete peças no Android, no iOS e no navegador,
  e uma trava que reprova `useNativeDriver` escrito à mão. Com o código de antes, 8 reprovam.
- `apps/native-smoke`: blocos **R-11**, **R-15**, **R-18**, **R-21** (pede um PDF menor e um
  maior que 1 MB no telefone; o seletor vem no Expo Go) e **R-22** (o app de teste passa a ter o
  seletor de foto e o de data, que vêm no Expo Go). O `conferir-props.mjs` passou a conferir o
  `FileInput` e o `PhotoInput`.
- A vitrine (o dublê que vira imagem) passou a cortar linha: ignorava o `numberOfLines`, e a
  prancha do `FileInput` mostrou o nome comprido quebrando em três linhas. O navegador só corta no
  fim; o corte no meio é do aparelho.

---

### ⚠ Pode quebrar a compilação (aviso acrescentado em 10/10/2026)

- `AureaStrings` do nativo ganhou oito chaves: `fileChoose`, `fileRemove`, `fileTooLarge`, `fileWrongType`,
  `photo`, `photoAdd`, `photoOpen` e `positionOf`. Quem monta o objeto INTEIRO com esse tipo precisa
  acrescentá-las; quem passa só parte ao provedor não muda nada. Faltou na versão; achado na rodada 2 da rede, que perguntou quem mais acrescentou frase sem aviso. Desde a `0.31.0`, o check 31b do `validate.py` cobra o aviso.

## [0.14.1] — 2026-10-01

✅ **PUBLICADA em 02/10/2026, por volta das 06:30 (Brasília), nos sete pacotes, pelo terminal do
Victor** — do commit `b6fdb62` (junção do pedido #25, com a CI do `main` verde). A hora é a da
mensagem dele (*"publicar: os 7 em 0.14.1"*). **Leva a `0.14.0` junto**, que não saiu sozinha.

Um conserto na web, achado pelo Victor no `aureauds.dev/iconbutton`: o
`IconButton` ocupado mostrava um *"colchetes girando"* para fora do botão. Só o `@aurea-uds/react`
muda de comportamento.

### Corrigido

- **Ocupado (`loading`), o `IconButton` mostra só a rodinha, no centro.** A rodinha entrava AO
  LADO do glifo, e num botão de 36 os dois não cabiam. Medido no catálogo antes do conserto: botão
  de 638 a 674, rodinha de 634 a 650 (4px fora do botão, à esquerda), e o disquete ainda visível.
  A referência troca o ícone pela rodinha (no exemplo de estado ocupado da documentação do botão
  dela), e agora a Aurea também.
- **Quem mais tinha: o `Button` ocupado com `leadingIcon`.** Mostrava rodinha, ícone e texto juntos;
  agora a rodinha toma o lugar do ícone da frente, e o texto fica. O `ToolbarButton` usa o `Button`
  por dentro e herda o conserto. O `IconButton` do nativo não tem estado ocupado e não muda.
- Fora do estado ocupado o HTML do botão é o mesmo de antes.

### Testes

- `tests/unit/components.test.tsx`: 3 testes novos; os 2 do comportamento novo reprovam o código
  de antes, o 3º trava o `IconButton` em repouso.
- `tests/visual/geometry.spec.ts`: na página do catálogo, a rodinha do botão ocupado fica dentro do
  botão e a menos de 1px do centro, e o glifo não aparece. Reprovou o catálogo de antes (rodinha em
  633, botão em 638).

---

## [0.14.0] — 2026-10-01

✅ **Não saiu sozinha: foi publicada dentro da `0.14.1`**, em 02/10/2026. Em 02/10/2026, às 06:33
(Brasília), a lista de versões do registro ia até a `0.13.0`, horas depois de a `0.14.0` ficar
pronta no `main`. Lote F do nativo: os acréscimos R-10, R-12, R-14, R-16 e R-19 da fila
(`docs/FILA.md`), cada um no desenho do pacote nativo da referência, quando ele tem a peça. As propostas
foram aprovadas pelo Victor pelas pranchas de 01/10/2026 (*"ok, 30 e 24"*). Nada quebra: tudo é
prop nova, e sem ela a peça sai como antes — exceto a descrição do `RadioGroup` (ver
"Corrigido"). Mexe no nativo, nos tokens e numa linha do CSS da web.

### Adicionado

- **`<Tabs variant="secondary">`, no nativo (R-12).** O `secondary` do `Tabs` da referência: sem a
  cápsula, um fio fino de 1 embaixo da fila inteira (cor `border`) e o **fio amarelo** da casa
  embaixo da aba aberta. Recheio da aba da referência (12 dos lados, 6 em cima e embaixo, nos
  `space3` e `space1 + space05`), e a altura da fila igual à da cápsula (`controlHMd`). Sem
  `variant`, ou com `"primary"`, é a cápsula de sempre. Tipo novo: `AureaTabsVariant`.
- **`description` no item do `Combobox`, no nativo (R-14).** A segunda linha da
  descrição de item da lista da referência: letra 14, apagada, embaixo do rótulo. Vira a dica do item
  para o leitor de tela. A busca continua olhando só o `label`.
- **`<NumberField size="display">`, no nativo (R-16).** O número grande de destaque. Nenhuma
  referência da fila tem esse tamanho, então é peça nossa, feita com escalas que já existem:
  letra do título 2 (`text3xl`, 30, seminegrito — escolha do Victor), altura `controlHXl` (o
  degrau seguinte dos controles, que muda com a densidade), largura `space24` (96, para caber
  "1.234") e os botões do `lg`. Tipo novo: `AureaNumberFieldSize`.
- **`icon` no `RadioGroup.Item`, no nativo (R-19).** A referência põe o ícone como mais um filho do
  item; aqui é nome de ícone, como em todo o resto. Fica antes do texto, com 24 (`iconLg`, escolha
  do Victor; a referência usa 22 nos ícones de lista, que não existe na Aurea) e vão de 12, na cor do
  rótulo. Na opção escolhida sai a forma cheia (ADR-0053), se o registro tiver `<nome>-fill`.

### Mudado

- **`text-md` vira apelido de `text-sm` (R-10).** Os dois já valiam 14 (ADR-0050); agora o
  `text-md` aponta para o `text-sm` em vez de repetir o número, e leva `$deprecated` no arquivo de
  tokens. **Nada muda na tela.** ⚠ **Aviso: o `text-md` (e o `textMd` do nativo) sai na `1.0`.**
  Troque por `text-sm`. O CSS da Aurea já não usa o nome velho: o `body` e a tabela da `.prose`
  passaram para `--text-sm`.
- **O fio amarelo do escolhido virou uma peça só no nativo** (`fioDoEscolhido`, em `estilos.ts`),
  usada pelo `SegmentedControl` e pela aba do `Tabs` secundário. Os números são os mesmos da web
  (`aurea.css:1039`): altura 2, recuo 15, amarelo a 75%.

### Corrigido

- **A descrição do `RadioGroup` saía em 16, do tamanho do rótulo.** O comentário do código sempre
  disse `text-sm` (o 14 da folha de descrição da referência), mas o `Text size="sm"` do nativo é 16 (o
  mapa da ADR-0050 sobe um degrau no telefone). Agora é `xs`, que é o 14, o mesmo do `Checkbox` e
  do `Switch`. Achado na vitrine de 01/10/2026, ao lado da imagem da referência.
  **Quem mais tem:** a descrição do `Toast` do nativo usa o mesmo `size="sm"` (16) e a referência usa
  14 (na folha do aviso dela). Fica anotado na fila, sem mexer neste lote.

### Testes e aparelho

- `tests/unit/native-lote-f.test.tsx`: 19 testes. **14 reprovam o código de antes do lote**;
  os outros 5 travam o que não podia mudar (a cápsula, o fio do `SegmentedControl`, o `lg`).
- O dublê da vitrine (`tests/unit/native-stubs/react-native.ts`) desenhava errado duas coisas que
  o aparelho faz certo, e a imagem do `Tabs` secundário pegou as duas: lado de borda sem largura
  saía com 3px (o padrão do CSS; no RN é 0), e filho `absolute` não se ancorava no pai (no RN
  toda `View` é `relative`). Só a vitrine muda; os testes não leem esse caminho.
- Aceite de aparelho: blocos **LF-12, LF-14, LF-16 e LF-19** do `apps/native-smoke`. No mesmo
  app, os dois `<Select label=…>` dos blocos E4 e E10 passaram para dentro de um `Field`: o `Select`
  não tem `label`, e o `conferir-props.mjs` reprovava desde a `0.11.0`.

---

## [0.13.0] — 2026-10-01

✅ **PUBLICADA em 01/10/2026, por volta das 13:30 (Brasília), nos sete pacotes, pelo terminal do
Victor** — do commit `a100bc7` (junção do pedido #19, com as fotos de referência da CI). A hora é a
da mensagem dele. Aprovada pela imagem e juntada antes, por volta das 11:00, no pedido #17
(`e5a9025`). **QUEBRA** em todo app que usa ícone. É a troca de fonte e de ícones da
[ADR-0053](decisions/0053-a-fonte-e-a-atkinson-e-os-icones-sao-o-phosphor.md), decisão do Victor
de 01/10/2026: a letra passa a ser a **Atkinson Hyperlegible Next** (e a **Mono** para código), e
os ícones passam a ser o **Phosphor**, no peso Regular, com a forma **cheia** no item escolhido.
Mexe nos sete pacotes.

### ⚠ Quebra — o que o app precisa fazer

1. **Trocar os nomes de ícone.** Os nomes são os do Phosphor, e os do Carbon não compilam mais
   (desde a A-04 o nome é conferido pelo TypeScript). A tabela
   `@aurea-uds/icons/carbon-para-phosphor.json` traz os **260** nomes do Carbon que a Aurea e os
   apps conhecidos usavam, com o novo. Os mais comuns: `close` → `x`, `add` → `plus`,
   `chevron--down` → `caret-down`, `search` → `magnifying-glass`, `settings` → `gear`,
   `home` → `house`, `trash-can` → `trash`, `checkmark` → `check`, `menu` → `list`,
   `notification` → `bell`. Os `*--filled` viram o mesmo nome em `weight="fill"`.
   - ⚠ Seis nomes existem **nos dois** com desenhos diferentes, e por isso **compilam e saem
     errados**: `list`, `notification`, `radio`, `subtract`, `tree` e `video`. Troque-os pela
     tabela mesmo sem erro do compilador (`list` do Carbon é `list-bullets`; `list` do Phosphor é o
     menu de três traços).
2. **Web:** copiar o sprite novo (`@aurea-uds/icons/dist/aurea-icons.svg`) para onde o app o
   serve. O id do símbolo é `i-<nome>` e, na forma cheia, `i-<nome>-fill`.
3. **Nativo:** trocar os imports profundos (`@aurea-uds/native/icons/plus`, não mais
   `.../icons/add`) e as chaves do registro. Para o item escolhido, os avisos e o `ThemeToggle`
   saírem cheios, registrar também a forma cheia: `{house: House, "house-fill": HouseFill}`. Sem
   ela, sai a regular.
4. **Tipo:** `CarbonIconName` saiu; o tipo é `PhosphorIconName`.
5. **Fonte:** nada a fazer além de atualizar o `@aurea-uds/fonts`. No nativo, o `AUREA_FONTS` e o
   `FONT_FAMILIES` já trazem os nomes novos (`AtkinsonHyperlegibleNext-SemiBold`…).

### Mudado

- **Ícones: Phosphor no lugar do Carbon** (`@phosphor-icons/core` 2.1.1, MIT), nos dois alvos e
  pela mesma fonte. São **1.433** ícones, cada um em duas formas (regular e `-fill`): 2.866
  símbolos no sprite e 2.866 componentes em `@aurea-uds/native/icons/*`. O sprite fica com
  1.281.765 bytes, contra 1.265.973 do Carbon.
  - Os **79 logotipos de marca** do Phosphor (`apple-logo`, `gitlab-logo-simple`…) ficam fora,
    pelo `CLAUDE.md` §5. O check 38 do `validate.py` e um teste cobram isso.
  - O traço do Regular é o mesmo do Carbon de hoje: 1/16 do tamanho (1 px a 16), medido no
    desenho do sinal de menos de cada coleção.
- **O item escolhido desenha o ícone cheio:** `Sidebar` e `BottomNav` na web, `BottomNav` no
  nativo.
- **Continuam cheios** os que já eram cheios no Carbon: os glifos de variante do `Alert` e do
  `Toast`, a lua e o sol do `ThemeToggle` (aprovados pela imagem em 25/09/2026), o visto de envio
  concluído do `FileInput` e o play do `MediaEmbed`. O ícone que o consumidor escolhe sai como ele
  pediu.
- **Fonte: Atkinson Hyperlegible Next e Mono no lugar da IBM Plex** (SIL OFL 1.1, sem nome
  reservado). Oito arquivos em dois formatos: o `.woff2` só com o alfabeto latino para a web, o
  `.ttf` completo para o aparelho, gerados das fontes variáveis do Google Fonts com um peso fixo
  por arquivo. A altura da letra é a mesma da Plex (1,3 em: sobe 0,984 e desce 0,316), então as
  entrelinhas que cabiam continuam cabendo.
- **A IBM Plex Serif saiu.** `--font-editorial` e o papel `editorial` do nativo continuam
  existindo como **apelido da fonte do texto**, para não quebrar quem os usa; saem na `1.0`.

### Adicionado

- **`weight` no `Icon`**, nos dois alvos: `"regular"` (o padrão) ou `"fill"`. Na web, um nome
  próprio do app pedido em `fill` sai no regular, em vez de um `<use>` vazio. Tipo `IconWeight`.
- **A tabela `carbon-para-phosphor.json`** no `@aurea-uds/icons`, publicada.
- **Controle:** `tests/unit/icone-cheio.test.tsx` (o item escolhido cheio na web e no nativo, e a
  volta para o regular), mais casos novos em `theme-toggle`, `native-theme-toggle` e
  `grade-do-core`. Os 8 casos novos que cobram a forma cheia **reprovam** com o peso desligado.
  Os testes do gerador nativo cobram a cor em cada traço, a forma cheia como arquivo próprio e a
  ausência de logotipos.

### O que falta

- **As fotos de referência dos testes visuais** mudam todas (fonte e ícones). Precisam ser
  regeradas no contêiner da CI, pelo fluxo de atualização.
- **O teste de aparelho:** os blocos 2 (os ícones) e o de fontes do `apps/native-smoke`.
- **O peso do ícone pequeno** (ADR-0053): por ora o Regular em todos os tamanhos, que tem o traço
  de hoje. O Victor decide se o tamanho 16 usa o Bold.

---

## [0.12.4] — 2026-10-01

✅ **PUBLICADA em 01/10/2026, por volta das 09:00 (Brasília), nos sete pacotes, pelo terminal do
Victor** — do commit `d25b6cc` (junção do pedido #15). A hora é a da mensagem dele. Só o nativo
muda. Nenhuma API muda.

### Corrigido

- **R-20 · o leitor de tela da web não ouvia o estado das peças do nativo.** O app que roda o
  nativo no navegador (pelo `react-native-web`) tinha o `RadioGroup` sem `aria-checked`: o leitor
  de tela não dizia qual opção estava marcada. **A causa foi medida no código publicado:** o
  `react-native-web` 0.21.3 não lê `accessibilityState` — o `createDOMProps` dele só conhece
  `aria-checked`, `aria-selected`, `aria-disabled`, `aria-expanded` e `aria-busy`. O defeito não
  era só do `RadioGroup`: os **26** pontos do nativo que diziam um estado o diziam só pelo
  `accessibilityState`, em 20 peças (`Button`, `IconButton`, `Input`, `Radio`, `Checkbox`,
  `RadioGroup`, `Switch`, `SegmentedControl`, `Select`, `Combobox`, `SearchField`, `NumberField`,
  `Card`, `Tabs`, `BottomNav`, `NavList`, `Stepper`, `Chart`, `Gallery`, `DataState`) e nas duas
  de `@aurea-uds/native/system` (`DatePicker`, `PhotoInput`).
  Agora todas passam por uma função de dentro, `estadoAcessivel`, que diz o estado **nas duas
  formas, com o mesmo valor**. O React Native 0.87 aceita as mesmas `aria-*`, então o aparelho não
  muda.
  - ⚠ O botão de ligar e desligar (`pressed` no `Button` e no `IconButton`) continua `checked` no
    aparelho, como sempre foi, e na web vira `aria-pressed` — `aria-checked` num botão o leitor
    ignora.
  - **Controle:** `tests/unit/native-r20-aria.test.tsx`, 5 testes, provados contra o defeito (os
    5 reprovam no código antigo). O último lê os fontes do nativo e reprova se alguma peça nova
    escrever `accessibilityState={` cru, sem a forma da web.

---

## [0.12.3] — 2026-09-30

✅ **PUBLICADA em 30/09/2026, por volta das 21:50 (Brasília), nos sete pacotes, pelo terminal do
Victor** — do commit `db97454` (junção do pedido #13). A hora é a da mensagem dele: às 21:54 o
registro ainda não mostrava a versão, e logo depois de um publish nenhuma leitura de registro
decide. A data do cabeçalho foi escrita primeiro como 01/10 (o dia no relógio do servidor) e
corrigida para o dia no fuso do Victor. Só o nativo muda.

### Adicionado

- **`RadioGroup`, no nativo** (pedido do Victor, 01/10/2026). É o `RadioGroup` do pacote nativo da referência,
  com a aparência da Aurea: o grupo guarda a escolha, e cada `RadioGroup.Item` é a linha
  inteira tocável, com o texto à esquerda e a marca à direita. As medidas são as da referência, nos
  tokens que dão o mesmo número: vão de 12 (`space3`), marca de 24 (`space6`), ponto de 10, rótulo
  `base` médio e descrição `sm` apagada. A marca escolhida é a cor da seleção. Tem `disabled` e
  `invalid` no grupo e no item, `orientation`, nome para o leitor de tela (`label`) e
  `indicatorPlacement` (`end`, o padrão, ou `start`, a marca no início da linha — no grupo ou só
  num item; a referência decide isso pela ordem dos filhos do item). Os filhos são
  livres: cabe um `Separator` entre os itens e o grupo inteiro num `Card`, como no exemplo da
  referência. A marca do `Radio` solto não muda. Aceite de aparelho: bloco RG do `apps/native-smoke`.

### Ferramenta

- **O projeto passa para o pnpm 12.8.1** (era 11.16.0), com o "pode" do Victor de 30/09/2026.
  Testado antes numa cópia separada: instalação, conferência de vulnerabilidades, build,
  `validate.py`, os 1733 testes e o `check-pack` passaram com a 12. O `pnpm-lock.yaml` só ganha
  o bloco do próprio pnpm no topo; nenhuma dependência do projeto muda. Das cinco mudanças que
  quebram compatibilidade na 12 (lidas no `CHANGELOG.md` do pacote `pnpm@12.8.1`), nenhuma toca
  o projeto: não há configuração desconhecida no `pnpm-workspace.yaml`, nem dependência vinda do
  GitHub, nem `engineStrict`. Um `pnpm` 11 instalado na máquina troca sozinho para a 12, pelo
  `packageManager`.

---

## [0.12.2] — 2026-09-30

✅ **PUBLICADA em 30/09/2026, às 20:30 (Brasília), nos sete pacotes, pelo terminal do Victor** —
do commit `081bec8` (junção do pedido #11). Muda a web e o nativo.

### Mudou

- **O `BottomNav` ficou mais baixo, na web e no nativo** (pedido do Victor, 30/09/2026, aprovado
  pela imagem: *"ele é muito largo, e é assim por conta da distância entre o ícone em cima e o
  texto embaixo"*). O ícone de 24 ficava dentro de uma moldura de 32, com mais um vão de 4 até o
  rótulo — 9 pontos medidos entre um e outro. Fora dos indicadores redondos a moldura passa a ter
  a altura do ícone, e o vão cai para `--space-05`: **a barra vai de 75 para 65 de altura** e o
  ícone fica a 3 do rótulo. Nos indicadores redondos (`circle`, `circle-raised`,
  `circle-outline`, `circle-bold`) a moldura de 32 continua, porque é ela que vira o círculo. A
  largura da moldura continua 32 (é o canto do contador), e a área de toque continua com
  `--control-h-lg` de altura mínima. Na web, a barra sem classe de indicador (a do HTML puro)
  também encolhe.

### Removido

- **As seis cópias de diagnóstico do E4b (R0 a R5) saíram do `apps/native-smoke`.** O E4b fechou
  sem defeito (ver a `0.12.1`), e o app de teste fica só com o que ainda é aceite. Nenhum pacote
  muda.

---

## [0.12.1] — 2026-09-25

✅ **PUBLICADA em 26/09/2026, às 13:00 (Brasília), nos sete pacotes, pelo terminal do Victor** —
do commit `49c8104` (junção do pedido #10). O pacote publicado foi baixado e conferido em
30/09/2026: o E9, o E10 e o E11 estão dentro dele. Leva junto tudo da `0.12.0`, que não saiu
sozinha no npm. Só o nativo muda. Achados E9, E10, E11 e E4b do app, de 25/09/2026.

### Consertado

- **E10 · as folhas de baixo (`Select`, `Combobox`, `BottomSheet`) desciam atrás dos botões do
  Android.** Causa lida no fonte do `react-native-safe-area-context` 5.9.1 (`SafeAreaView.kt`,
  `SafeAreaUtils.kt`): dentro de um `Modal` o `SafeAreaView` não acha o `SafeAreaProvider` do app,
  mede a si mesmo, e com altura 0 não calcula recuo nenhum. O do `Combobox` e o do `BottomSheet`
  eram vazios — o recuo da `0.11.0` ficava em zero. Agora o recuo vem do contexto do React, como no
  `Select` do pacote nativo da referência, e vira um espaço no fim da folha. Sem `SafeAreaProvider` no app, vale a
  medida da abertura (`initialWindowMetrics`). O `Select` passa a cobrir a tela toda, como as outras
  duas, e o `Combobox` zera o recuo com o teclado aberto. Aceite de aparelho: bloco E10 do
  `apps/native-smoke`, com a navegação de 3 botões e com a de gestos.

- **E11 · o `Grid` do nativo não repartia a sobra entre as colunas.** Com `minColumnWidth={150}`
  numa linha de 372 (tela de 412) ficavam duas colunas de 150 e 56 pontos vazios — medido no motor
  de layout. A web usa `repeat(auto-fill, minmax(min, 1fr))`, que reparte. Agora a grade mede a
  própria largura e faz a mesma conta: o mínimo continua decidindo quantas colunas cabem, a sobra
  se reparte entre elas, e a célula sozinha da última linha fica do tamanho de uma coluna, como na
  web. No primeiro quadro, antes da medida, vale a largura mínima de sempre. O filho continua
  esticando na altura (C14). Aceite de aparelho: bloco E11 do `apps/native-smoke`.

### Adicionado

- **E9 · `LinkButton`, no nativo.** O botão-texto que encosta na margem: é o `LinkButton` do
  pacote nativo da referência, um `Button` sem fundo, sem recuo dos lados, sem borda e sem altura fixa. A área
  de toque continua com 44 de altura. Como todo botão, obedece o pai: encostado na margem é
  `Stack align="start"`.

### Diagnóstico, sem conserto

- ~~**E4b · a lista do `Combobox` não rola no Android**~~ — **fechado em 30/09/2026 sem defeito:**
  a lista rola. No app, a lista testada era curta (poucos anos ou modelos), e não havia o que rolar.
  O registro abaixo fica como estava.
  **E4b · a lista do `Combobox` não rola no Android** (a do `Select` passou a rolar na `0.11.0`).
  A suspeita de a lista crescer do tamanho do conteúdo foi medida no motor de layout do React
  Native e **não se confirmou**: a lista fica limitada (614 de altura para 2400 de conteúdo). O
  bloco E4b do `apps/native-smoke` abre seis cópias da folha, cada uma sem uma diferença em
  relação ao `Select`; o resultado no aparelho decide o conserto.

---

## [0.12.0] — 2026-09-25

**Não saiu sozinha no npm.** Juntada em 25/09/2026 (pedido #8), e o conteúdo dela foi publicado
dentro da `0.12.1`, em 26/09/2026.

É o **Lote 3** inteiro: A-04, B-09 (com os menus), o botão só de ícone redondo (ADR-0052), B-02,
E2 e M-01 — o M-02 foi descartado. Sobe o número do meio porque **pode quebrar**: o A-04 recusa
nome de ícone escrito numa variável `string`, o E2 faz o botão do nativo esticar numa coluna sem
alinhamento, e o botão só de ícone muda de forma. As imagens de antes e depois do B-09, dos menus,
do botão redondo e do B-02 foram aprovadas pelo Victor.

### ⚠ Mudou — leia antes de atualizar

- **A-04 · o nome do ícone é checado pelo TypeScript, na web e no nativo.** `IconName` deixou de
  ser `string` e passou a ser a lista dos 2571 nomes do Carbon, gerada da mesma fonte que monta o
  sprite e os ícones do nativo. `<Icon name="chevron-down">` (um traço só; o certo é
  `chevron--down`) compilava e não desenhava nada; agora não compila, em toda prop que recebe
  ícone. No nativo a chave do registro (`criarRegistroDeIcones`) também é conferida.
  - **Pode quebrar a compilação de quem passa ícone numa variável `string`.** Tipe a variável
    como `IconName`.
  - **Sprite próprio ou glifo de `criarGlifo`:** declare os nomes uma vez, em
    `interface AureaIconNames` (exemplo no `README.md` de cada pacote).
  - Medido antes: 359 nomes de ícone escritos nos exemplos, fichas e documentos, **nenhum**
    errado. O defeito era o tipo, não um nome.
- **B-09 · o foco é uma linha só, e ela sai de dois tokens novos:** `--focus-width` e
  `--focus-offset` (2px e 2px, os números do contrato que já existia). Mudar o foco do sistema
  inteiro é mudar uma linha. Toda regra de foco do core passou a usá-los. Duas coisas mudam na tela:
  - **Tabela com rolagem (`.table-region`) e `DataGrid`:** o foco era um halo claro de `--focus` a
    38%, difícil de ver. Agora é a linha de foco, por dentro, como a referência faz nas tabelas.
  - **Player de vídeo (`MediaPlayer`), tema claro:** o foco dos controles era marrom escuro em cima
    do fundo quase preto do player, e sumia. Agora é o amarelo, nos dois temas: o player redefine
    `--focus-strong` em vez de ter uma regra de foco à parte.
  - **Menus, foco de teclado:** o item em foco era só o fundo cinza, igual ao do mouse em cima;
    uma regra do destaque apagava a linha. Agora leva a linha de foco por dentro, como o item de menu
    da referência. Com o mouse, continua só o fundo. Onde o foco fica no campo (`Combobox`,
    `CommandPalette`), o destaque continua sendo o fundo: ali o item nunca recebe o foco.
  - Pequenos, sem mudar o desenho: o controle de posição do player perdeu 1px de afastamento (3 →
    2), e a alça de redimensionar colunas da `DataGrid` desenha a linha por dentro (era 1px fora).
  - **Controle:** o `check 44` do `validate.py` lê toda regra de foco do core e reprova linha, cor
    ou afastamento escrito à mão e sombra no lugar da linha. O teste de navegador do contrato de
    foco mede também as peças que a amostra antiga não via. Os dois foram provados contra o CSS
    antigo.
- **E2 · o `Button` do nativo obedece o pai**, como o do pacote nativo da referência e o `.btn` da web num
  `.stack` (decisão do Victor, 25/09/2026). Saiu o `alignSelf: "flex-start"` que vencia a
  centralização de quem estava em volta: no `EmptyState` o botão ficava à esquerda e o resto no
  meio. ⚠ **A consequência:** numa coluna sem alinhamento o botão agora ocupa a largura toda — no
  rodapé do `Screen`, na ação do cartão da marca e em qualquer coluna do app. "Do tamanho do texto"
  se diz no pai: o `Stack` do nativo ganhou o `align` da web (`start`, `center`, `end`,
  `stretch`; novo tipo `AureaStackAlign`). O `IconButton` tem largura fixa, como o só-ícone da
  referência, e nunca estica.
- **O botão só de ícone é redondo**, em todos os tamanhos, na web e no nativo
  ([ADR-0052](decisions/0052-o-botao-so-de-icone-e-redondo.md), decisão do Victor, 25/09/2026).
  Era um quadrado de canto 10px (6px nos dois menores). Vale para todo `IconButton`, os botões de
  fechar e os controles do player, que também perderam o recheio lateral para ficarem quadrados
  (eram 38×36). É como a referência faz.


### Adicionado

- **`ThemeToggle`, na web e no nativo** (pedido do Victor, 25/09/2026): o botão de claro e escuro
  com cor no ícone. No tema claro mostra a **lua, na tinta do texto**; no escuro, o **sol, no
  amarelo da marca** — o tema para onde se vai, e o nome dele diz isso ("Mudar para o tema
  escuro"). É um só-ícone redondo, sem cor solta. Peça exclusiva da Aurea: a referência não tem troca
  de tema. Os glifos são os CHEIOS do Carbon (a lua de contorno ficava branca por dentro).
  ⚠ No nativo, `asleep--filled` (lua) e `light--filled` (sol) saem do registro do app, como os
  do `Alert`.

- **M-01 · `render` no `Button`, no `IconButton` e nos itens de navegação** (`Sidebar`,
  `BottomNav`, `NavList`, `Breadcrumb`) — decisão do Victor, 25/09/2026: só onde o app precisa do
  link do roteador. `render={<Link href="/relatorios" />}` desenha o link do roteador com a pele e
  o conteúdo da peça; o destino é do elemento. No botão desativado ou carregando, o clique é barrado
  também no elemento. A referência não tem `render`; o idioma é o da Base UI, que a Aurea já usa
  no `Card` (`fundirRender`).
- **M-02 (`classNames` por parte) não entra**: a referência tirou isso na versão atual, e abriria a
  aparência das peças por dentro. Decisão do Victor, 25/09/2026.

- **B-02 · `Text`, `Heading`, `Paragraph` e `Code`, na web e no nativo**, no molde da referência
  (decisão do Victor, 25/09/2026: a referência sempre primeiro). Uma **lista fechada de papéis** em vez
  de tamanhos soltos: título 1 a 6, texto, texto pequeno, texto mínimo e código. Cor só normal ou
  apagada (`color="muted"`), quatro pesos, alinhamento e corte em uma linha (`truncate`).
  - `Heading level={2}` renderiza um `h2` com a cara de título 2; o nível é o desenho, como na
    referência. `Paragraph size="sm"` é um `p` de 14px. `Code` é um `code` com a pele do código do
    `Prose`. `Text` é um `span` com o papel que você escolher.
  - Os números são de token: a escala de letras (ADR-0050), `--leading-relaxed` no texto,
    `--leading-tight` e `--tracking-tight` nos títulos.
  - **No nativo o `Text` que já existia fica como está**, com as opções soltas; ganhou só o
    `type`, o mesmo papel da web. `Heading`, `Paragraph` e `Code` são novos lá também.

---

## [0.11.0] — 2026-09-25

✅ **PUBLICADA em 25/09/2026, nos sete pacotes, pelo terminal do Victor.** Não conferida no
registro, de propósito: logo depois do publish nenhuma leitura de registro decide.

⚠ **Publicada sem o aceite de aparelho.** Os blocos E1–E8 do `apps/native-smoke` não rodaram
antes. O que só o aparelho confirma: o **E4** (a causa de a lista não rolar é suspeita, não
medida), o **E7** (o botão verde com contorno sobre o amarelo) e o **E8** (medido no Yoga, não no
Android). Quem mede é a sessão do app, com a 0.11.0 instalada.

É o **Lote E**: os achados do app de 25/09/2026, todos no nativo. Sai separado do Lote 3, a partir
do `main`, porque são defeitos que o app sente hoje. Sobe o número do meio por causa de **uma**
mudança de aparência que não é acréscimo, o E5 — a regra da
[ADR-0014](decisions/0014-primeira-versao-publica-0-1-0.md), no precedente da `0.10.0`.

### ⚠ Mudou — leia antes de atualizar

- **E5 · a marca do `Radio` e do `Checkbox` fica no MEIO da altura do texto**, como no pacote
  nativo da referência (as folhas do rádio e do campo de controle dela: `align-items: center`). Ficava presa no topo do
  rótulo, com um `marginTop: 1` fixo. Para rótulo longo, de várias linhas, `align="start"` põe a
  marca no meio da **primeira** linha, pela conta dos tokens.
- **`Badge` · as medidas do `Chip` do pacote nativo da referência** (ordem do Victor de 25/09/2026: *"se o
  [a referência] já tem, vamos usar as deles"*). `sm` 8 × 2 de recheio, letra 12, linha 16; `md` 12 × 4,
  letra 14, linha 20; `lg` 16 × 6, letra 16, linha 24; 4 de vão. As alturas passam a ser as da
  referência mais a borda de 1 da Aurea: pequeno 20 → 22, médio 24 → 30, grande 28 → 38. O raio continua a
  cápsula da Aurea. O `xs` (contador sobre ícone) não existe na referência e fica com 16 de altura,
  agora com letra 12. Motivo de fundo: o texto saía com entrelinha 1,0, e no Android o g e o p
  eram cortados — a mesma causa do E1.
- **E7 · dentro do `Card variant="brand"`, o botão cheio com tom mantém a cor** (sucesso, perigo,
  aviso, informação) e ganha contorno na tinta do cartão. Medido: a letra sobre o próprio fundo
  passa em todo tom e tema, mas o fundo contra o amarelo não se distingue (sucesso no escuro
  1,00) — o contorno (4,54) mostra onde o botão está. O contornado e o sem fundo seguem na tinta:
  a letra colorida direto no amarelo não passa de 4,5.
- **E4 · as três folhas de baixo (`Select`, `Combobox`, `BottomSheet`) recuam a borda de baixo**
  com o `SafeAreaView` da `react-native-safe-area-context`, a mesma peça do `Screen`: recuam só o
  que a folha fica de fato atrás da barra de botões do Android, e zero quando não fica. O app via a
  lista descer atrás dos botões do sistema.

### Corrigido

- **E1 · o `Button` cortava a perna das letras** (g, p, ç) no Android. O rótulo saía com
  entrelinha 1,0; o IBM Plex precisa de 1,3 em para caber inteiro, e o React Native do Android
  corta o que passa da linha. Agora é a entrelinha normal (1,5), como o rótulo do botão do pacote
  nativo da referência. Cabe em todo tamanho e densidade: os dois menores têm linha de 21 e o menor botão mede
  24 (compacto); os maiores têm linha de 24 e medem 32 ou mais.
  - O `Badge` tinha o mesmo defeito, e foi junto (ver "Mudou").
- **E4 · a lista do `Select` e a do `Combobox` não rolavam no Android.** ⚠ **Causa não
  confirmada no aparelho.** Um `View` em volta da lista reivindicava o toque
  (`onStartShouldSetResponder`), e no Android o dono do toque intercepta os movimentos seguintes
  (`JSResponderHandler.onInterceptTouchEvent`): o `ScrollView` de dentro não os recebia. A linha
  era redundante desde 10/09/2026 (o fundo que fecha virou irmão da folha, e é isso que impede o
  toque no corpo de fechá-la) e saiu das quatro peças que têm rolagem dentro: `Select`,
  `Combobox`, `Dialog` e `Drawer`. O aceite é o bloco E4 do `apps/native-smoke`: abrir a lista de
  50 e rolar até o último.

- **E8 · no `Combobox` com algo escolhido, o X e a setinha ficavam em alturas diferentes** no
  Android: a setinha, uns 5 pontos mais baixa. Medido no Yoga 3, o motor de layout do React
  Native: a seta tinha `height: "100%"` numa fila sem altura, e com a errata de compatibilidade
  (`Errata.All`) isso lhe dava 25 de altura e o centro fora do lugar. Agora ela tem a mesma caixa
  de toque do X (altura mínima de 44, conteúdo no meio): os três centros — X, seta e campo —
  coincidem nas 18 combinações medidas, e o toque da seta sobe de 16 para 44 de altura.

### Adicionado

- **E3 · `justify` no `SegmentedControl` e nas `Tabs`** (`start`, o padrão · `center` · `end`):
  onde a fila fica quando cabe na linha. Os dois moram no mesmo rolador horizontal, e a fila
  ficava colada à esquerda; um `Cluster justify="center"` em volta não mudava nada (medido pelo
  app: rolador 335, fileira 281). O nome é o do `Cluster`. Novo tipo exportado: `AureaFilaJustify`.
- **E5 · `align` no `Radio` e no `Checkbox`** (`center`, o padrão · `start`).
- **E6 · `searchKeyboardType` no `Combobox`**: o teclado do campo de busca da folha. Para buscar
  um ano, `"number-pad"`; sem ele, o teclado de texto de sempre.

### Ficou para o Lote 3

- **E2 · o `Button` não obedece a centralização de quem está em volta** (`alignSelf:
  "flex-start"`). Decisão do Victor, 25/09/2026: seguir o pacote nativo da referência (o botão obedece o pai).
  Como isso faz o botão esticar dentro de um `Stack` sem alinhamento, vai no Lote 3, junto com um
  `align` no `Stack` do nativo.

---

## [0.10.1] — 2026-09-24

✅ **PUBLICADA em 24/09/2026, nos sete pacotes, pelo terminal do Victor.** Não conferida no
registro, de propósito: logo depois do publish nenhuma leitura de registro decide.

Uma peça só, e só acréscimo: **R-05, a metade que faltava.** Sai sozinha, sem o Lote 3, porque
sem ela o app não abre: o logotipo dele é desenhado a traço, e a trava do app barra o
`react-native-svg` direto.

### Adicionado

- **R-05 · `criarGlifo` desenha a TRAÇO.** Cada forma aceita `stroke`, `strokeWidth`,
  `strokeLinecap` e `strokeLinejoin`, com os nomes do SVG. Duas coisas que um logotipo a traço
  precisa:
  - **`"currentColor"`** em `stroke` ou `fill` é a cor do `Icon`, e o traço troca com o tema.
  - **A tinta pode ir no desenho inteiro**, como os atributos no `<svg>` raiz de um arquivo; a
    de cada forma vence.

  ```tsx
  const Logo = criarGlifo({fill: "none", stroke: "currentColor", strokeWidth: 2,
                           strokeLinecap: "round", paths: ["M…"]});
  ```

  Sem `stroke`, nada muda. A espessura está na unidade do `viewBox`: cresce com o glifo.
  O glifo a traço entrou no `apps/native-smoke` (bloco 2), para a prova no aparelho.

---

## [0.10.0] — 2026-09-24

✅ **PUBLICADA em 24/09/2026, nos sete pacotes, pelo terminal do Victor.** Não conferida no
registro, de propósito: logo depois do publish nenhuma leitura de registro decide.

É o **Lote 2 dos achados dos consumidores, segunda leva** — B-07, B-10, B-12, A-05 e A-14, todas
na web. Desenho de antes e depois aprovado pelo Victor. Sobe o número do meio por causa de **uma**
mudança de aparência que não é acréscimo (regra da
[ADR-0014](decisions/0014-primeira-versao-publica-0-1-0.md)).

### ⚠ Mudou — leia antes de atualizar

- **A-05 · o item atual da lateral (`Sidebar`, `AppShell`) ganhou o traço da casa.** Até a `0.9.0`
  ele era só um fundo cinza; agora o texto e o glifo vão para a cor de destaque da lateral e um
  traço de 2 px corre embaixo, o mesmo do índice do catálogo (`.doc-nav`). Contraste do item atual
  medido: claro 7,27 · escuro 7,92 · `lory` claro 5,47 · `lory` escuro 6,11 — todos passam AA. Na
  lateral recolhida o traço se ajusta ao trilho estreito.

### Adicionado

- **B-07 · `Topbar divider`** — uma linha fina embaixo da barra rente (`variant="flush"`). Nas
  outras variantes é ignorada: elas já flutuam com borda própria.
- **B-10 · `AppShell topbarDivider` e `contentVariant="plain"`** — `plain` tira a caixa (fundo,
  borda, raio e respiro) em volta do conteúdo, para telas que já trazem cartões próprios.
- **B-12 · `Field description`** — a frase de apoio EMBAIXO do controle, ligada por
  `aria-describedby` na ordem dica, descrição, erro. A `hint` continua ao lado do rótulo.
- **A-14 · `Card orientation="horizontal"` e `Card.Media`** — o modo lista: capa à esquerda com
  **96** de largura (a largura do exemplo horizontal do pacote nativo da referência, que é também o nosso
  `--space-24`) e o texto à direita. Na vertical, `Card.Media` como primeiro filho encosta na borda
  de cima, recortada no raio 22.

### Corrigido

- **A casca (`AppShell`) esticava a barra do topo em página curta.** Sem linhas declaradas, o grid
  repartia a sobra do `min-height:100vh` entre a barra e o conteúdo: em tela estreita (a lateral
  vira gaveta) a barra crescia — de 134 para **414** px em 375 de largura. Achado no desenho da
  B-10, e **já existia na `0.9.0`**. A sobra agora vai para a linha do conteúdo.

### Controles

- `tests/unit/consumidores-lote2-leva2.test.tsx` — 8 testes; contra o código antigo, 6 reprovam e
  os outros 2 são guardas.
- `tests/visual/shell-nav.spec.ts` — "página curta não estica a barra do topo", provado reprovando
  sem o conserto (134 → 414). Rodado só no Chromium: Firefox e WebKit não estavam instalados no
  ambiente.
- ⚠ **16 fotos de referência do `catalog.spec.ts` estão velhas** (de 11/09/2026) e reprovam igual
  no `main` limpo, com os mesmos números de pixel. Não vêm desta versão.

## [0.9.0] — 2026-09-24

✅ **PUBLICADA em 24/09/2026, nos sete pacotes, pelo terminal do Victor.** Não conferida no
registro, de propósito: logo depois do publish nenhuma leitura de registro decide.

É o **Lote 2 dos achados dos consumidores, primeira leva** — as props de layout da web. Sobe o
número do meio, e não só o último, por causa de **uma** mudança que não é acréscimo (a regra da
[ADR-0014](decisions/0014-primeira-versao-publica-0-1-0.md): quebra em `0.x` sai com aviso).

### ⚠ Mudou — leia antes de atualizar

- **A janela (`Dialog`) sem tamanho escolhido passou de 560 para 448 de largura.** Decisão do
  Victor: as larguras agora são as da referência (`xs` 320 · `sm` 384 · `md` 448 · `lg` 512), mais
  `xl` 1024 e `full`, e o padrão é o `md` da referência. Toda janela que não passa `size` fica **112
  px mais estreita**. Quem precisa da largura antiga passa `size="lg"` (512), a mais próxima. O
  `ConfirmDialog` continua com 420, mais estreito que a janela comum.

### Adicionado

- **B-01 · `Stack`, `Cluster` e `Grid`:** `gap` com três degraus (`tight` 8 · `normal` · `loose`
  24 — [ADR-0051](decisions/0051-o-espacamento-dos-primitivos-tem-tres-degraus.md)); `align` e
  `justify` com os mesmos nomes do `Cluster` nativo; `wrap` no `Cluster`; `min` e `columns` no
  `Grid`. Sem as props, nenhuma classe muda.
- **A-08 · `width` no `SearchField` e no `InputGroup`** — a busca deixa de ocupar a linha inteira
  numa barra.
- **C-01 · `aria-label` no `Combobox` e no `MultiCombobox`**, para filtro sem rótulo visível.
- **C-03 · `Button grow`**, e **C-13 · `target`, `rel` e `download`** no `Button` com `href`.
- **C-04 · `Separator spacing`**, nos mesmos três degraus do `gap`.
- **C-05 · `Card padding="none"`** — a capa encosta na borda, recortada no raio 22.
- **B-03 · `Dialog size`** e **C-07 · `Dialog dismissible={false}`** (nem Esc nem clique fora
  fecham, e o X fica desativado).

### Não entrou

- **C-02 · `Select fullWidth`:** medido, o `.select` já tem `width:100%` e ocupa a largura toda em
  bloco, coluna e fila (380 de 380). A prop não mudaria nada.

### Controles

- `tests/unit/consumidores-lote2.test.tsx` — contra o código antigo, 13 dos 16 testes das props
  novas reprovam; os outros são guardas. O teste da largura padrão cobra os 448.
- `tests/visual/skin.spec.ts` (Chromium) — a janela e a confirmação, medidas no navegador.

## [0.8.14] — 2026-09-24

✅ **PUBLICADA em 24/09/2026, nos sete pacotes, pelo terminal do Victor.** Não conferida no
registro, de propósito: logo depois do publish nenhuma leitura de registro decide.

É o **Lote 4 dos achados dos consumidores, segunda parte** — as seis fichas do nativo que faltavam,
na ordem de quantos remendos cada uma tira da regra "só Aurea" do app (R-01 7, R-09 3, R-02 3,
R-07 2, R-06 1, R-05 1), e a R-10. Desenho de antes e depois aprovado pelo Victor.

### Adicionado

- **R-01 · `Badge fit="content"`, na web e no nativo.** O selo fica do tamanho do texto dentro de
  uma coluna. ⚠ **O padrão NÃO mudou, e a razão foi medida:** a ficha dizia que a web já deixava o
  selo do tamanho do texto; no navegador, numa `.stack` ele estica igual (300 px numa coluna de 300,
  55 px solto), porque ela não declara `align-items`. Na web a prop vira `inline-size:fit-content`
  (o selo continua no meio de uma fila); no nativo vira `alignSelf: "flex-start"`, que **só serve
  em coluna** — está escrito na prop. Ancorado, é ignorada.
- **R-09 · `Cluster` do nativo com `align`, `justify` e `wrap`.** São os nomes que o documento
  propõe para a web na B-01, de propósito. Sem as props, nada muda.
- **R-02 · `Topbar inset` (`bar` · `page` · `none`)**, só na `flush`. `page` recua o mesmo 16 da
  `Screen`, e o título alinha com o conteúdo; o padrão continua 20.
- **R-07 · token `opacity-disabled` (0,5)** — o único token de opacidade da referência
  (0,5, com 51 usos no pacote web dela) e o 0,5 que os campos, o menu e o
  `Combobox` da Aurea já usavam. Na web e no nativo esses pontos passam a ler o token; **nenhum
  valor mudou**. ⚠ O 0,45 do botão desativado continua fora: mudar é mudar a aparência publicada.
  E o **`comOpacidade` sai pela porta da frente** do `@aurea-uds/native`.
- **R-06 · `Screen footer`.** Fica fora da rolagem, com a borda de baixo `space4` acima da área do
  sistema, e acima da barra de abas dentro de um `BottomNavProvider`. ⚠ **Sem gancho de inset:** a
  `Screen` não exige `SafeAreaProvider`, então o rodapé usa a mesma `SafeAreaView` só na borda de
  baixo quando a raiz não a pega.
- **R-05 · `criarGlifo`.** Um glifo próprio (o logotipo) desenhado pela Aurea a partir de
  retângulos, círculos e caminhos; o app não importa o `react-native-svg`. Não traz peso novo: o
  `Chart` já usa o mesmo motor pela porta da frente.

### Documentado

- **R-10 · `text-md` é sinônimo do `text-sm`** (14), de propósito — ADR-0050, escolha 1. Nenhum
  número mudou; o token ganhou a descrição.

### Corrigido

- **O exemplo do `Card` com `onPress` citava o ramo do app**, copiado da ficha
  R-04. Saiu na `0.8.13` dentro do `layout.d.ts`. Agora diz `"Relatório de março"`.

### Controles

- `tests/unit/native-consumidores-0-8-14.test.tsx` — contra o código antigo, **19 de 26 reprovam**;
  os outros 7 são guardas do que não podia mudar.
- `tests/unit/consumidores-0-8-14.test.tsx` — o `Badge` da web.

## [0.8.13] — 2026-09-24

✅ **PUBLICADA em 24/09/2026, nos sete pacotes, pelo terminal do Victor.** Não conferida no
registro, de propósito.

É o **Lote 4 dos achados dos consumidores** (o nativo), com as duas fichas que ele manda primeiro:
R-04 e R-08. A R-03 cai junto com a R-08.

### Adicionado

- **R-04 · o `Card` do nativo responde ao toque:** `<Card onPress={abrir} accessibilityLabel="…">`.
  Até aqui a documentação mandava a tela embrulhar o cartão num `Pressable`, e o app que usa só a
  Aurea ficava sem caminho.
  - Com `onPress`, o **tipo exige** o `accessibilityLabel` e o cartão vira um botão para o leitor
    de tela.
  - Com `onPress`, o tipo **não aceita** `variant="brand"`: ele exige `action`, que é um botão
    dentro do cartão, e botão dentro de botão some no iPhone.
  - Sem `variant`, o cartão tocável usa a pele `interactive`. Sem `onPress`, nada muda.
  - A reação ao toque é a do `Button` (0,97 de tamanho e 0,9 de opacidade), agora num lugar só
    (`REACAO_AO_TOQUE`, no `estilos.ts`), e o `Button` lê de lá.
  - ⚠ **Uma regra o tipo não cobre:** cartão com `onPress` não pode ter coisa tocável dentro. O
    conteúdo é do app, e o `check 43` não o alcança.
  - ⚠ **A referência não serve de modelo aqui:** o exemplo oficial do pacote nativo dela põe um
    `Button` dentro do cartão tocável — o defeito que o `check 43` barra.
- **R-08 · `width="content"` no `BottomNav`, na web e no nativo.** A barra fica do tamanho das
  abas, no centro, em vez de ir de uma borda à outra. Só na `floating`; na `edge` a prop é
  ignorada. Sem a prop, nada muda.
  - No nativo não há conta nossa: uma peça `absolute` sem `left`/`right` se mede pelo conteúdo e
    obedece `alignSelf`, lido no Yoga do `react-native@0.87.1` (`AbsoluteLayout.cpp`).
  - ⚠ **Por isso o `left: 0`/`right: 0` saiu do estilo base da barra** e só entra na barra cheia.
    Apagar um valor escrevendo `undefined` por cima funciona ao montar e **falha ao atualizar** no
    RN (`restoreDeletedValuesInNestedArray`, no `ReactNativeAttributePayload.js`).
  - ⚠ **Com quatro abas o ganho é pequeno:** numa tela de 360, a barra fica com uns 275 em vez de
    uns 328.

### Já estava consertado — o documento mediu a `0.8.7`

- **R-08, defeitos 1 e 3** (a barra não flutuava e descia atrás dos botões do Android): saíram na
  **`0.8.8`**. Para sumirem no app, é preciso atualizar **e tirar o `View` pintado em volta do
  `BottomNav`**, que é quem desenha a caixa.
- **R-03** (o app tinha de pintar o fundo atrás da barra): também resolvido na `0.8.8` para a
  `floating`.

### Corrigido

- **A ficha do `BottomNav`** ainda dizia que a folga do iPhone era recheio da barra. Desde a
  `0.8.8` ela é margem, por fora.

### Controles

- `tests/unit/native-consumidores-lote4.test.tsx` e `tests/unit/consumidores-lote4.test.tsx`.
  Contra o código antigo, reprovam 6 de 10 e 1 de 4; os outros são guardas do que não podia mudar.
- `tests/unit/tipos-nativo/card-tocavel.tsx`: uma sonda que o `tsc` compila de verdade. Nenhum
  `tsconfig` lê `tests/`, então um `@ts-expect-error` num teste passaria com a regra quebrada.
  Provado: com o nome opcional, o `tsc` reprova.
- O dublê do `Pressable` passou a guardar também o estilo com o dedo em cima.

## [0.8.12] — 2026-09-24

✅ **PUBLICADA em 24/09/2026, nos sete pacotes, pelo terminal do Victor** (`publicar: os 7 em 0.8.12`).

### Mudou

- **A escala de letras passa a ser a da referência** ([ADR-0050](decisions/0050-a-escala-de-letras-vem-da-referencia.md),
  que substitui a 0049). Os números viram **12 · 14 · 16 · 18 · 20 · 24 · 30 · 36 · 48**, a escala
  do framework de CSS que a referência usa, lida no pacote publicado dela.
  - **Web:** as peças voltam a **14** (botão, campo, Select, abas, lateral, rótulo) e o apoio a
    **12** (selo, etiqueta, erro de campo). O botão e o campo pequenos ficam em 14, e não em 12,
    como na referência. O título de cartão fica em 14 com peso médio. **No telefone, o texto digitado
    nos campos sobe para 16**, que é a regra deles e evita o Safari ampliar a página sozinho.
  - **Nativo:** as peças ficam em **16** e o apoio em **14**, um degrau acima da web, como o
    pacote nativo da referência. Os componentes não mudaram de `size`: quem traduz é o mapa do `text.tsx`.
  - ⚠ **O que muda para quem consome:** na web, o texto das peças fica menor que na `0.8.8`–`0.8.11`
    (16 → 14). O `md`, que é o corpo do `body`, também vai para 14. Os títulos grandes quase não
    mudam: `lg` 20 → 18, `2xl` 25 → 24, `3xl` 31 → 30.
  - Controle: `tests/unit/escala-de-letras.test.tsx`. Voltar o mapa do nativo para a escala antiga
    faz ele falhar.

## [0.8.11] — 2026-09-24

✅ **PUBLICADA em 24/09/2026**, pelo terminal do Victor.

Adianta o **N-10** do Lote 5, porque ele travava o app que mede as versões: a trava do app recusa
`<iframe>` sem peça da Aurea, e o trailer dele é do YouTube. Sem esta peça, o app não sobe e a
`0.8.10` não pode ser vista funcionando.

### Adicionado

- **`MediaEmbed` (N-10): vídeo de outro site (YouTube, Vimeo) na moldura da Aurea.** A mesma
  caixa do `MediaPlayer` — raio de cartão, borda, fundo escuro —, e o que antes ficava com o
  consumidor passa a vir pronto:
  - `title` **obrigatório no tipo**: é o nome acessível do vídeo, e sem ele não compila;
  - a proporção (`ratio`, `16/9` por padrão) é reservada antes de carregar, e a página não pula;
  - `referrerPolicy="strict-origin-when-cross-origin"` por padrão, que é o que os termos do
    YouTube pedem (lido em 24/09/2026); e `loading="lazy"`;
  - **com `poster`, nada do outro site carrega até o clique.** Até lá há a imagem e um botão de
    tocar da casa; no clique o vídeo nasce, já tocando (`autoplay={false}` desliga), e o foco vai
    para ele;
  - `href` mostra um link para o vídeo no site de origem, que é a saída quando o dono bloqueia a
    incorporação — a página não consegue detectar esse bloqueio, então o link fica sempre à vista.
  - Teclado medido no navegador: Enter e Espaço abrem o vídeo. Controles em
    `tests/unit/consumidores-n10.test.tsx`.

## [0.8.10] — 2026-09-24

✅ **PUBLICADA em 24/09/2026, nos sete pacotes, pelo terminal do Victor.** **Ela carrega tudo da
`0.8.9`** (a seção abaixo), então quem instalar a `0.8.10` recebe os dois consertos daquela também.

Aprovada pelo Victor vendo as imagens, em 24/09/2026: o `Select` novo e o catálogo sem cortes.

### Mudou

- **`Select` passa a ter a pele da Aurea (A-02 e B-08).** Era o `<select>` do navegador, e a lista
  que ele abria era a do sistema operacional — no Windows, a caixa cinza do Windows. Agora é o
  `Select` do Base UI com a pele da casa: gatilho em cápsula, lista flutuante igual à do
  `Combobox`, **sem campo de busca**. Não nasceu componente novo: é o mesmo `Select`.
  - **A forma de escrever continua:** `<option>`/`<optgroup>` como filhos, `value`/`defaultValue`,
    `onChange` com `e.target.value`, `name` (vai no formulário por um campo escondido),
    `disabled`, `size`.
  - **Novo:** `items`, `onValueChange`, `placeholder`, `required`.
  - ⚠ **Quebra pequena:** o nó na página é um `<button>` com papel `combobox`, não mais um
    `<select>`, e o `ref` aponta para esse botão. Quem lia `ref.current.value` ou estilizava
    `select` pelo nome da tag precisa ajustar. Teclado medido: setas, Home, End, Enter e Espaço.
  - Saiu do `markup.tsx` (servidor) para o `inputs-client.tsx`, porque agora tem estado.

### Corrigido (catálogo, não a biblioteca)

- **Nove amostras do catálogo rolavam dentro da caixa** e **duas páginas vazavam para o lado a
  320px**, depois da escala de letra da `0.8.8`. A caixa não cresceu (a regra é a amostra caber na
  primeira tela): o conteúdo de cada amostra foi rearrumado, e o cartão "Next" desce de linha
  quando o nome não cabe. O `catalog-sweep` inteiro volta a passar.

## [0.8.9] — 2026-09-24

⚠ **NUNCA PUBLICADA SOZINHA.** Ela foi aprovada, mas saiu inteira dentro da `0.8.10` (24/09/2026):
o registro pula da `0.8.8` para a `0.8.10`.

🔴 **A `0.8.8` foi medida num app real no dia seguinte, e a escala de letras nova (ADR-0049) quebrou
duas telas que a `0.8.7` desenhava inteiras.** As quatro correções do Lote 1 passaram; estas duas
são regressão. Nenhuma das duas é defeito NOVO: a letra maior expôs dois achados que já estavam na
fila (A-03 e C-10), e o conserto é o deles, adiantado do Lote 2.

### Adicionado

- **`AppShell` aceita `navItems`, `currentNavId` e `navLabel` (A-03).** A lista vai para o `Sidebar`
  que o shell já cria. Até aqui, quem queria a lista declarativa passava outro `Sidebar` como
  `navigation`, e saíam **duas caixas, uma dentro da outra**. Com a letra da `0.8.8` a de dentro
  passava 36px da borda e cortava o texto: "8.174" virava "8.17". Com `navItems` há uma caixa só,
  os números cabem, e nome longo termina em "…". `navigation` continua valendo e passou a ser
  opcional; quando os dois vêm, a lista vem antes.
- **`Field` aceita `labelWidth` (C-10).** No `orientation="horizontal"` a coluna do rótulo era o
  token `--field-label-width` (192px), sem prop. Num telefone a 375px o campo ficava com 85px e
  **2px para o texto**: o valor escolhido sumia. `labelWidth="auto"` faz a coluna do tamanho do
  rótulo (61px para "Ordenar", e o texto ganha 133px); uma medida CSS (`"8rem"`) fixa outra. Sem a
  prop, os 192px de sempre.

⚠ **As duas correções pedem uma linha no app.** Nada muda para quem não passa as props novas —
quem tem a caixa dupla troca `navigation={<Sidebar items current />}` por `navItems`/`currentNavId`,
e o campo estreito ganha `labelWidth="auto"`.

Controles em `tests/unit/consumidores-0-8-9.test.tsx`, provados contra o defeito.

---

## [0.8.8] — 2026-09-23

✅ **PUBLICADA em 23/09/2026, nos sete pacotes, pelo terminal do Victor.** Não conferida no
registro, de propósito: logo depois do publish nenhuma leitura de registro decide.
⚠ **Até a véspera esta entrada dizia "levantada nos nove arquivos" desde 19/09, e era FALSO:** os
nove continuavam em `0.8.7`. Medido em 23/09 com `grep '"version"'` antes de levantar.

Ela leva **duas levas**: os consertos do nativo de 19/09 (abaixo) e o **Lote 1 dos achados dos
consumidores** — três apps instalaram a `0.8.7` pelo npm e mediram os defeitos da web que seguem.

### Corrigido — Lote 1 dos achados dos consumidores (web)

- **A-01 · `Combobox` e `MultiCombobox`: o texto do item caía na coluna do check.** O indicador do
  Base UI não monta nada quando o item não está escolhido, e o rótulo ia para a trilha de 16px:
  "1080p / Blu-ray" saía em quatro linhas, com 96px de altura. Agora a coluna existe sempre, e cada
  item tem 36px. O core também manda o último filho para a segunda coluna, para quem escreve o HTML
  à mão.
- **A-06 · A gaveta mobile não fechava ao escolher um item.** A biblioteca abria a gaveta e nunca a
  fechava por código. Agora escolher um item fecha, na lista declarativa e na navegação que o
  consumidor passa como `children`, no `@aurea-uds/react` e no `aurea.js`.
- **A-07 · Alargar a janela deixava a gaveta presa por cima da página**, sem véu e sem o botão que
  a fecharia. Cruzar `lg` (1024px, o mesmo número do `@media` do core) agora fecha a gaveta.
- **A-09 · `DependencyGraph`: o rótulo da aresta saía preto sobre preto.** As variáveis de cor
  existiam no core, mas quem as lia era a folha de identidade do motor, que a Aurea não carrega.
  Agora o rótulo lê as duas direto. E o vão entre colunas **cresce com o rótulo mais longo**: sem
  isso, o rótulo legível entrava por baixo dos nós. Grafo sem rótulo sai idêntico.
- **A-10 · `DependencyGraph`: duas arestas entre o mesmo par viravam uma.** A identidade era o par
  `from->to`. `GraphEdgeItem` ganhou **`id?: string`**, e as arestas paralelas saem de alturas
  diferentes do nó. Sem `id`, a primeira de cada par mantém o id de sempre.
- **A-11 · `DataGrid`: a busca ignorava a coluna que vinha vazia na primeira linha.** A regra do
  motor olha só a primeira linha; agora vale o primeiro valor presente. `enableGlobalFilter: false`
  na coluna continua mandando.
- **C-09 · O raio do item de menu passa de 8px para 18px**, pela conta da casa (raio do painel
  menos o respiro dele). O painel `.menu` passa a ter o raio de cartão e `--space-1` de respiro.
  ⚠ **Vale para toda lista que usa `.menu`:** `Combobox`, `MultiCombobox`, `DropdownMenu`,
  `ContextMenu`, `Menubar` e a lista da `CommandPalette`.

Controles em `tests/unit/consumidores-lote1.test.tsx`, provados contra o defeito.

🔴 **A PRIMEIRA VEZ QUE O APP RODOU NUM ANDROID DE VERDADE, e os quatro defeitos que ela achou
NÃO aparecem no navegador.** Não é acaso: os quatro são lugares onde a cascata do CSS resolve de
graça e no React Native a conta tem de estar escrita. Mais uma escala de letras nova, que é
decisão de desenho e não conserto.

### Corrigido

- **`NumberField` só entregava o número quando o campo perdia o foco.** É o mais grave da lista,
  e o dano é MUDO: o `Screen` tem `keyboardShouldPersistTaps="handled"`, então tocar em "Salvar"
  com o teclado aberto **chega ao botão sem passar pelo blur** — e o `onPress` lia o valor
  anterior. Num formulário que corrige um número já salvo, isso **regrava o antigo, sem erro e sem
  aviso**. A cara disso na tela ("o campo está vazio") era o sintoma menor.

  Agora cada tecla emite, lida pelas regras do `locale`: em pt-BR `"12,"` é `12`, `"1.234,5"` é
  `1234.5`, apagar tudo é `null`, e `","` ou `"-"` sozinhos não emitem nada.

  ⚠ **`min`/`max` NÃO prendem durante a digitação.** Com `min={10}`, prender faria o `"1"` virar
  10 na cara de quem ainda ia digitar o `5` de 15 — o campo escreveria por cima da pessoa. Prende
  no blur, e se prender mudou o número ele é emitido de novo.

  ⚠ **A ADR-0024 fica intacta:** formata só no blur, e com foco quem manda é quem digita —
  inclusive contra o eco do pai, que é o caso comum de um `useState` controlado.

- **`Switch` sem rótulo esticava e apagava o nome da linha do `NavList`.** A coluna de texto tem
  `flex: 1` e existia mesmo vazia; dentro de uma fileira, onde o valor é IRMÃO do miolo, ela tomava
  a largura que sobrava e o **nome da linha sumia**. Sem rótulo e sem descrição, a raiz passou a
  ser o trilho e mais nada.

  ⚠ **O `Checkbox` e o `Radio` tinham o MESMO defeito** — são o mesmo desenho, com a mesma coluna
  vazia. Consertados junto, com teste próprio. O consumidor não sabia disso; o `grep` sabia.

- **Filhos do `Grid` não preenchiam a célula**, então dois `KPI` lado a lado saíam de alturas
  diferentes quando um quebrava o texto em duas linhas. A célula já tinha a altura certa — medido
  no fonte do motor de layout, `Style.h:907`: `alignItems = Stretch` —, mas numa coluna um filho
  sem `flexGrow` mede o próprio conteúdo. ⚠ **Na web isto é de graça** porque o cartão É o item da
  grade; aqui existe uma célula no meio que corta a herança de altura.

- **A pílula do `BottomNav` invadia os botões do Android e não flutuava.** Duas causas:

  1. a folga do sistema entrava como **recheio dentro** da pílula, nas duas variantes. Com os três
     botões do Android são ≈48 pontos: ela crescia para baixo e a barriga ficava atrás deles;
  2. **a documentação deste repositório** mandava embrulhar a barra num `View` pintado — o que
     desenhava a caixa cinza em volta e fazia a tela terminar acima dela.

  Agora `floating` é `position: absolute`: a tela ocupa a altura inteira e rola **por baixo** da
  pílula, a folga do sistema vira `marginBottom`, e as margens são o que deixa o toque passar para
  a tela de baixo. ⚠ **`edge` não mudou em nada** — continua no fluxo, com a folga por dentro,
  pelo máximo e não pela soma.

- **E a mesma coisa na WEB**, que o pedido não sabia: o `aurea.css` punha
  `env(safe-area-inset-bottom)` no `padding-bottom` da pílula. Agora vai em `margin-bottom`, e
  `.bottom-nav-edge` declara o recheio de volta, que ali é o certo.

### Adicionado

- **`BottomNavProvider` e `useBottomNavSpace()`** — flutuar tem um preço, e a biblioteca é quem
  paga: o fim da rolagem ficaria atrás da pílula. A barra mede a própria altura e conta para o
  provedor; o `Screen` com `scroll` reserva o espaço sozinho. **O app não calcula nada.** Para uma
  tela que não usa `Screen`, o número está no gancho. ⚠ **Fora de um provedor os dois valem zero**,
  e nada muda numa tela cheia.

### Mudado

- **A escala de letras tem cinco degraus que se enxergam** — [ADR-0049](decisions/0049-a-escala-de-letras-tem-cinco-degraus-que-se-enxergam.md).

  O pé da escala tinha **quatro degraus em quatro pontos** (12 · 13 · 14 · 16). Abaixo de ~1,15,
  dois tamanhos lado a lado não leem como hierarquia: leem como erro. Uma tela só mostrava de 12 a
  36 em **sete** tamanhos.

  | papel | antes | agora |
  |---|---|---|
  | legenda, apoio | 12 | **13** |
  | texto corrido, controle | 13 e 14 | **16** |
  | nome de cartão | 16 e 18 | **20** |
  | título de tela | 20 e 24 | **25** |
  | número em destaque | 30 | **31** |

  **Nada encolheu**, e isso é condição e não coincidência. ⚠ **Os dez nomes continuam** e alguns
  apontam para o mesmo número — `size` é API pública dos dois alvos, e apagar nome quebraria
  consumidor sem mudar nada na tela. Por isso **nenhum componente precisou trocar de degrau**.

  ⚠ **A web mudou junto**, e não é efeito colateral: o `aurea.tokens.json` é o único lugar onde a
  escala existe, e o mesmo defeito estava lá. O limite medido: em letra do sistema **1,3×** tudo
  cabe, menos o controle `sm` na densidade compacta, que estoura por 1 ponto.

---

## [0.8.7] — 2026-09-18

✅ **PUBLICADA** — os sete pacotes, pelo terminal do Victor, em 18/09/2026.

🎯 **Um patch de conserto, e ele fecha o `Card variant="brand"` que a `0.8.6` entregou pela
metade.** Achado pelo consumidor **em um dia**.

### Corrigido

- **A tinta da marca alcança CONTORNO e GLIFO, não só letra.**

  A `0.8.6` mediu o contraste do TEXTO dentro do cartão amarelo, forçou a cor dele e parou ali.
  **A mesma frase — "sobre o amarelo existe UMA tinta" — valia para linha e glifo desde o primeiro
  dia.** Medido contra o `primary` `#f0b100`, do `aurea.tokens.json`:

  | dentro do cartão da marca | claro | escuro |
  |---|---|---|
  | contorno de campo (`borderStrong`) | **2,43** 🔴 | **2,24** 🔴 |
  | fundo de campo (`fieldBg`) | **1,61** 🔴 | 7,90 |
  | glifo de botão sem fundo (`foreground`) | 10,34 | **1,83** 🔴 |
  | borda de inválido (`danger-400`) | **1,86** 🔴 | **1,86** 🔴 |
  | foco (`focusStrong`) | 4,54 | **1,00** 🔴 |

  A **1.4.11** pede 3:1 para o contorno que identifica um campo. Nenhum chega.

  🔴 **E o pior era o `action`, que o próprio TIPO exige.** Medidas as quatro aparências de botão
  sobre o amarelo — cheio neutro **1,61** · cheio da marca **1,00** · contornado **1,38** ·
  só-texto **1,83** no escuro. **Nenhuma aparece.** O cartão obrigava a ter um botão e não dava a
  ele nenhuma forma de existir.

  ✅ **A saída não foi paleta nova: foi medir que NÃO HÁ paleta possível.** Procurada uma
  superfície neutra onde encaixar controle dentro do amarelo, as três candidatas reprovam no tema
  claro — `card` **1,91** · `background` **1,73** · `secondary` **1,61**. **Uma única cor do
  sistema inteiro passa de 3:1 contra o amarelo nos dois temas: `primary-foreground`, com 4,54** —
  e ela já era mandada para dentro do cartão; só o texto escutava.

  **Três decisões que a medição tomou contra a intuição:**

  1. **o campo perde o fundo** e vira contorno da tinta, porque fundo nenhum separa;
  2. **a tinta vence o estado de INVÁLIDO** — o vermelho mede 1,86 ali, *menos* que a tinta, e
     pintar de vermelho deixaria o campo errado mais difícil de achar que o certo. O erro passa a
     ser dito pela mensagem do `Field` e pelo estado que o leitor de tela anuncia, que é o que a
     **1.4.1** já exige de qualquer forma;
  3. **o foco vira ESPESSURA e não cor** — no tema escuro o `focusStrong` **é** o amarelo.

  O botão cheio **inverte** (fundo na tinta, letra no amarelo do cartão); contornado e sem fundo
  usam a tinta.

- **A tinta PARA nas superfícies que saem do cartão** — achado escrevendo o teste, não lendo o
  código. O `Modal` do React Native desenha por cima de tudo, mas em React continua sendo **filho**
  de quem o escreveu: a folha de um `Select` dentro do cartão herdaria a tinta e pintaria marrom
  sobre fundo normal. **Camada visual e árvore de contexto são coisas diferentes**, e só a segunda
  manda na cor. Os **seis** sobrepostos do pacote passam a cortar a herança.

⚠ **O alcance fica DECLARADO e não completo:** leem a tinta o `Text`, a família de campo, o
`Button` e o `IconButton`. **Componente fora dessa lista continua quebrado dentro do cartão
amarelo**, e gate estático nenhum vê isso — o que o consumidor encaixa não está no nosso código,
o mesmo ponto cego que o `check 43` já declara.

---

## [0.8.6] — 2026-09-17

✅ **PUBLICADA** — os sete pacotes, pelo terminal do Victor, em 17/09/2026.
⚠ **E ela quase ficou parada por engano da sessão:** os nove arquivos levantados e o `--dry-run`
verde não valem nada se o commit não é **empurrado**. Ele deu `git pull` três vezes e leu `0.8.5`
nas três — estava certo; o commit não existia no remoto.

🎯 **Os dois últimos pedidos que travavam telas do consumidor** — e o primeiro deles não era
desenho novo: era tradução que faltou.

### Adicionado

- **`SegmentedControl` e `Tabs` rolam para o lado quando não cabem.**

  🔴 **A primeira resposta que eu ia dar era criar um componente de "chips", e duas medições
  mataram a ideia:** o `chip` da referência máxima é um **rótulo** (o único estado dele é `slot`,
  não há `selected`), e **a nossa web já resolvia o pedido** — `aurea.css:2127`, em tela de até
  640px: `.tabs,.pagination,.segmented { max-width:100%; overflow-x:auto; }`. Um terceiro jeito de
  escolher teria sido inventar o que já existia.

  **O sinal de "tem mais" foi pedido junto, com razão** — quem não sabe arrastar não acha a sexta
  opção. ⚠ **A saída óbvia do React Native NÃO serve:** `fadingEdgeLength` é `@platform android`,
  medido no tipo, e daria o aviso no Android e **nada no iPhone**. Gradiente é proibido desde a
  Fase 0. **O que fica é o mesmo da web:** a opção cortada pela borda, mais a barra de rolagem —
  que agora aparece **só quando há transbordo**, medido (`onLayout` × `onContentSizeChange`) em
  vez de adivinhado.

  ⚠ **Declarado: se o corte LÊ bem é pergunta de vidro**, e nenhum aparelho deste projeto rodou
  iOS. O que está provado é a medição, não a leitura.

- **`Card variant="brand"`** — a primeira superfície grande preenchida com o amarelo neste
  sistema. Até aqui ele só pintava coisa pequena: ponto de contador, pílula do passo atual, link
  de pular conteúdo.

  🔴 **A cor do texto lá dentro é FORÇADA, e não é gosto — é contraste medido nos dois temas:**

  | texto sobre o amarelo | claro | escuro |
  |---|---|---|
  | comum | 10,34 | **1,83** 🔴 |
  | esmaecido | 4,24 | **1,35** 🔴 |
  | `primary-foreground` | **4,54** | **4,54** ✅ |

  Sem forçar, o cartão sairia **quebrado no tema escuro sem ninguém ver no claro**. E como no RN
  não há cascata de cor, ela viaja por contexto — a mesma decisão que o `Field` do Lote 4 tomou.

  ⚠ **Consequência declarada: dentro dele existe UMA cor de texto.** A hierarquia sai de peso e
  tamanho, não de cor.

  🔴 **E a regra de uso mora no TIPO, não num documento.** O combinado foi *"o cartão amarelo é só
  para pedir uma ação"*. Escrita em prosa, essa regra apagaria — este repositório tem registro
  disso em cada arquivo. Então **`variant="brand"` exige `action`**: sem ela não compila. É a
  mesma escolha que faz o `label` do `IconButton` ser obrigatório.

### Corrigido — `@aurea-uds/native`

- **`Tabs`: a fila rolava sem dar sinal de que havia mais abas** — defeito que saiu na `0.8.5`,
  com `showsHorizontalScrollIndicator={false}`. Quem não soubesse arrastar não achava a terceira
  aba. ⚠ **Quem nomeou foi o consumidor pedindo OUTRA coisa**, e a regra *"quem mais tem esse
  problema?"* trouxe até aqui. A peça de rolagem agora é a mesma nos dois.

---

## [0.8.5] — 2026-09-17

✅ **PUBLICADA — os sete, 17/09/2026.** A fonte é o terminal do Victor, que rodou
`node scripts/publicar.mjs` depois de `npm login`.

🔴 **E a leitura do registro daqui disse que a versão NÃO EXISTIA, minutos depois — pela terceira
vez em dois dias.** Desta vez pelo `npm pack`, que é justamente a leitura que a `0.8.3` tinha
promovido a *"a que decide"*. **Ela também atrasa.** O que sobra, e é a lição corrigida: **não
existe leitura de registro que decida logo após um publish.** Quem decide é a saída do publish na
tela de quem publicou. Uma resposta negativa minha nessa janela não é evidência de nada — e
acusar com base nela já custou uma rodada inteira.

🎯 **Duas frentes, e as duas vieram do consumidor:** a família de defeito "peça acessível com
coisa tocável dentro", e uma lista de treze pedidos medidos contra o código.

### Adicionado

- **`Tabs`** — abas DENTRO da tela, trocar o painel e não trocar de página. Papéis `tablist` e
  `tab`, os dois medidos no tipo do RN **e** no enum do Android antes da primeira linha.
  **Nenhuma dependência nova.**

  ⚠ **A fila de abas ROLA na horizontal e a web não rola** — divergência deliberada: a referência
  máxima de desenho deste projeto tem estados de rolagem na lista de abas, e num telefone de
  360dp quatro rótulos não cabem. Espremer apaga o rótulo, que é o defeito que o consumidor já
  tinha medido no `SegmentedControl`.

  ⚠ **O painel inativo NÃO fica montado**, ao contrário da web. O estado interno dele (rolagem,
  texto digitado) **se perde** ao trocar de aba. Declarado, não escondido.

  ⚠ **A aba escolhida NÃO usa a cor da marca**, e há um teste travando isso: o `.tab.active` da
  web é `--foreground` e **desliga** o fio amarelo que o `.segmented` recebe. São dois sinais
  para duas coisas.

- **`check 43` no `validate.py`** — nenhum recipiente marcado como elemento de acessibilidade
  pode conter `Pressable`, `IconButton`, `Button` ou `Touchable*`.

  **Por que gate e não teste em aparelho:** o defeito **só quebra no iPhone**, e nenhum aparelho
  deste projeto rodou iOS, em lote nenhum. O smoke passou sete de oito no Android **com o defeito
  dentro**.

  As duas docs, lidas na fonte: o React Native chama de *"VoiceOver disallowing nested
  accessibility elements"*; a documentação do iOS diz *"An individual view does not contain any other views
  that need to be accessible"*.

  **Provado em quatro direções**, e **achou mais dois** no dia em que nasceu.

- **`Badge`**: `leading` e `trailing`. São NÓ e não nome de ícone, pela mesma razão da web — o
  slot não tinge o que recebe.
- **`Switch`**: `description`. ⚠ **Aqui o nativo vai ADIANTE da web**, não atrás: lá o `Switch`
  não tem. A dívida passa a ser da web.
- **`NavList`**: a linha sem ação deixou de anunciar-se como link, e a seta só aparece quando há
  ação. Seta em linha que não abre nada é promessa falsa.

### Corrigido — `@aurea-uds/native`

- **`Alert`: o "X" de fechar saiu de dentro do grupo de leitura.** Publicado assim desde
  08/09/2026, por **quatro versões**. No iPhone o botão de fechar **não existia** para o
  VoiceOver.
- **`Chart`: o nome saiu da moldura e foi para o desenho.** O pior dos três: as faixas tocáveis
  carregam rótulo **e valores** de propósito, e a moldura apagava todas. No iPhone a pessoa ouvia
  o nome do gráfico e **zero dado**.
- **`NavList`: o `value` pode ser tocável, então saiu do `Pressable`.** Um `Switch` ali virava
  botão dentro de botão. ⚠ **O `check 43` NÃO pega este caso** — ele lê o nosso código, e aqui o
  que é tocável chega do consumidor. **Slot é ponto cego de gate estático**, e por isso o conserto
  é de desenho. Valor em TEXTO continua dentro, porque é parte da frase da linha.
- **`SegmentedControl`: o escolhido voltou para a linguagem única de selecionado** — cor da marca
  e o fio amarelo, como manda o `aurea.css`. Ele discordava da web **e do `BottomNav` deste mesmo
  pacote**. ⚠ `primaryEmphasis` e não `primary`: *"sem fundo, a marca vira TEXTO"* e o amarelo
  puro não se lê no claro — a mesma lição que a `0.8.3` pagou no `Button`.

### Mudado — por dentro

- `comOpacidade` saiu do `navigation.tsx` para o módulo de estilo, porque o `SegmentedControl`
  passou a precisar dele. Copiar a função seria o defeito que as regras nomeiam.
- Dois testes do `Alert` e um do `NavList` mediam a **posição** ou a **implementação** em vez da
  promessa, e quebraram quando a árvore mudou. Reescritos para medir o que queriam dizer.

### Não feito, e por quê

- **`Combobox` com segunda linha no item** e **chips que quebram linha**, **card na cor da
  marca**, **radio em cartão**, **ícone grande no vazio**: nenhum existe na web. São desenho novo
  para os dois lados, não tradução — decisão do Victor.
- **`IconButton` redondo**: **recusado**. O `.btn-icon` da web é raio médio, medido, e o nativo
  copia. Redondo muda a identidade dos dois lados.

---

## [0.8.4] — 2026-09-17

✅ **PUBLICADA em 17/09/2026**, pelo terminal do Victor. *(Esta linha dizia "não publicada ainda"
até 24/09/2026 — ficou para trás quando a versão saiu.)*

🎯 **Um conserto só, e ele é o OITAVO achado do consumidor** — o primeiro que vem de uma tela
diferente da de entrar.

### Corrigido — `@aurea-uds/native`

- **`Combobox`: o botão de limpar saiu de dentro do gatilho.** Ele era filho do `Pressable` que
  declara `accessibilityRole="button"` — botão dentro de botão. A cápsula virou moldura, e o
  gatilho, o "X" e a seta passaram a ser irmãos dentro dela.

  **O efeito é SÓ no iPhone, e está medido no fonte do `react-native@0.87.1`:** um `Pressable`
  nasce `accessible: true` (`Pressable.js:274`); no iOS isso vira `isAccessibilityElement`
  (`RCTViewComponentView.mm:398`), e quem é elemento de acessibilidade não expõe os filhos — o
  "X" existia na tela e **não existia para o VoiceOver**. No Android `accessible` só liga
  `isFocusable` (`ReactViewManager.kt:96`) e os filhos continuam entrando na árvore
  (`ReactViewGroup.kt:1048`), então lá ele sempre foi alcançável.

  🔴 **É por isso que o smoke inteiro passou por cima: nenhum aparelho deste projeto rodou iOS,
  em lote nenhum.** Quem achou foi o consumidor, na tela de adicionar veículo, 16/09/2026.

  **Mudou junto, e é ganho:** a seta deixou de ser enfeite e passou a abrir a lista ao toque. Ela
  é muda para o leitor de tela (`accessible={false}`), porque o gatilho já anuncia rótulo, valor e
  se está aberto.

  **Custo declarado:** o respiro da direita da cápsula deixou de abrir a lista ao toque. A área
  que abre é o texto mais a seta.

  ⚠ **Não há ícone novo, string nova nem dependência nova.** Nenhuma medida nova: o que entrou na
  folha de estilo é `flex`, `minWidth` e `100%` — relações, não distâncias.

---

## [0.8.3] — 2026-09-16

✅ **PUBLISHED — all seven, 2026-09-16.** Verified by downloading the package back from npm: the
seven read `0.8.3`, the `native` tarball declares `"@aurea-uds/tokens": "^0.8.3"` with no
`workspace:`, and it carries all seven fixes.

🔴 **And reading the registry lied again — worse than last time, because this time the rule from
last time was already being followed.** After the `0.8.2` publish one package read stale, and the
lesson recorded was *"re-read before accusing"*. Here I **did** re-read — three times in forty
seconds — and also asked for the full version list, and also asked for the exact version, which
answered **404**. All three agreed, and all three were wrong: the package was already published
and the publish output on the terminal said so. **The lag covers the whole package document, not
just the latest tag, and its 404 is indistinguishable from a version that never existed.**
The reading that decides is `npm pack <package>@<version>` — it touches the artifact instead of
the document.

**Every item below came from the consumer**, who checked `0.8.2` against the published `dist` and
filed six findings. All six were true, and five of them had passed 1430 tests, `validate.py`, the
build and the whole publish.

### Fixed — native

- **The brand tone was writing text in the fill colour.** `Button`/`IconButton` with
  `appearance="ghost"|"outline"` and `tone="brand"` painted the label with `primary` — the yellow
  meant for *filling*. Against the light theme that measures **1.73:1**, where WCAG asks 4.5:1. It
  now uses `link`: same hue, darker, **5.02:1** on light, and on dark it *is* the brand yellow, so
  nothing changes there. The identity is untouched — the fill yellow stays invariable; what
  changed is which of the two is used to **write**.
- **And "who else has this problem?" found a second tone.** Measuring the rest, `destructive` as
  text on light is **4.30:1** and fails too. It now uses `danger400` (6.86 light, 7.47 dark) — not
  an invention: `Input` already used that token for its invalid border.
  ⚠ The same question also showed **the web had already fixed this** (`aurea.css:1032` and
  `:1036`, both tones darkened under `[data-theme="light"]`). Native was the only side missing it,
  for the third time this week.
- **`Input` was dropping props in silence.** It destructured fourteen and had neither `...rest`
  nor `ref`, so `autoComplete`, `textContentType`, `autoCorrect`, `returnKeyType`,
  `onSubmitEditing` and `maxLength` were discarded. On a sign-in screen that means the password
  manager does not recognise the fields, the keyboard "corrects" the e-mail address, and the
  keyboard's *next* key does not move focus to the password. ⚠ It was two layers deep:
  `PasswordField` forwarded `...rest` and `Input` threw it away. `InputProps` now extends
  `TextInputProps` with an `Omit` of what Aurea computes, and `ref` arrives as a prop (React 19,
  no `forwardRef`). **This is the worst of the six — the only one with no symptom on screen.**

### Added — native

- **`Text` gained a `link` tone.** Nothing in the package used `color.link`, so the app had to
  write `style={{color: t.color.link}}` by hand.
- **`PasswordField` gained `leading`** — a slot in front of the field, for the padlock. It had
  been sealed shut: the component builds its own group, so there was nowhere to put one.
- **`PasswordField` gained `icons`**, and its JSDoc now says what was written nowhere: the eye
  needs `view` and `view--off` in the registry. Without them the button is **invisible** and the
  warning only fires in `__DEV__` — in production nobody can reveal the password they typed, with
  nothing on screen to explain why.
- **`Separator`** — same colour and thickness as the web's `.separator`, two orientations, plus a
  `label` for the line-with-text-in-the-middle ("or continue with"). ⚠ `label` **does not exist on
  the web** and the divergence is declared rather than hidden. ⚠ It carries **no accessibility
  role**: `separator` is not in React Native's list, and inventing the nearest match is the trap
  Lote 5 and `Table` already paid for.

### Verified

18 new tests. The three most important gates were proven **against the defect**: putting the fill
yellow back into text fails 2; reverting the `Text` tone fails 1; removing `Input`'s `...rest`
fails 6.

1448 tests across 41 files · `validate.py` OK · `check-pack` OK · `tsc` clean · build clean.

---

## [0.8.2] — 2026-09-15

✅ **PUBLISHED — all seven, 2026-09-16.** Verified against the registry, not against the terminal:
the seven read `0.8.2`; the `native` tarball **downloaded back from npm** declares
`"@aurea-uds/tokens": "^0.8.2"` with no `workspace:` anywhere in its manifest, and carries the three
new components plus `Button`'s `leading`/`trailing`.

🔴 **And the first registry read lied — a cheap lesson, recorded because it looks exactly like a
real defect.** Moments after the publish, six packages read `0.8.2` and `native` still read `0.8.1`
— the signature of a half-finished publish. It wasn't one: npm says so in the publish output
(*"Your package is being processed and may take a few minutes to become available"*), and the second
read was `0.8.2`. **The rule "verify against the registry, not the terminal" does not say WHEN**;
reading too early produces a false negative wearing the face of a broken release.

### Added — native

Three components, and they exist because **the app measured the sign-in screen** and found two
gaps. The first one was real on this side only.

- **`InputGroup`** — the field box that accepts things inside it. It takes over border, radius,
  background, height, invalid and focus; the `Input` inside it goes quiet. Both drawing at once is
  border-inside-border, the same defect that `.input-group > .input` zeroes by hand on the web
  (`aurea.css:751`). Proven in both directions: give the box back to the field and two tests fail.
- **`InputGroupAddon`** — a slot. **No `side` prop, unlike the web**: there the CSS needs to know
  which side to pad; here the order is the JSX order inside a Yoga row, and a prop that changed
  nothing would be a prop that lies. Declared in the JSDoc rather than mirrored for symmetry.
- **`PasswordField`** — the password field with the eye. It does **not** accept `secureTextEntry`
  (a password field that did would stop being one, the same reason `type` does not cross on the
  web); the button's **label is the state announcement**, with no pressed state beside it, or the
  screen reader says the same thing twice; and `autoCapitalize` starts at `none`, because on
  Android the first letter is capitalised by default and in a hidden field nobody sees the typo.
- **`Button` gained `leading`/`trailing`** — any drawing, not one of our icons.

**Measured before writing**: the gap was **native-only**. The web has had `InputGroup`,
`InputGroupAddon` and `PasswordField` since 2026-08-29, so this is that design translated, not a
new one. Focus crosses by context, because React Native has no `:focus-within` — without it the
only hint of which field the keyboard is feeding disappears the moment you put an icon in it. The
Android fix of 2026-09-09 (`paddingVertical: 0` + `textAlignVertical`) crosses into the group, with
a test of its own.

### Not added, on purpose — other companies' logos

The app asked for two of them. They are **not coming**, and the reason is not technical.

Measured: `@carbon/icons` 11.84.0 ships **46 brand logos** and **neither of the two is among
them**; the one icon that shares a name with one of those companies is filed under
Enterprise/Commerce with the alias *"fruit"* — it is the fruit. Read at the source, not from
memory: one company requires its own asset bundle and forbids redrawing the mark or changing its
size or colour; the other forbids the logo outright without a written trademark license.

**A trademark does not go into an Apache-2.0 library.** What shipped instead is `leading`/`trailing`
on `Button`: the capsule is ours, the mark comes from the app — and the slot **does not tint** what
it receives, with a test, because tinting the mark is exactly what the first company's rule forbids.

### Verified

1430 tests across 40 files · `validate.py` OK (42 checks) · `check-pack` OK · `tsc` clean ·
`pnpm build` clean.

---

## [0.8.1] — 2026-09-13

✅ **PUBLISHED — all seven, 2026-09-13.** Verified against the registry, not against the terminal:
the seven read `0.8.1`; the published `native` tarball declares `"@aurea-uds/tokens": "^0.8.1"`
with no `workspace:` anywhere in its manifest; the tarball **downloaded back from npm** carries all
four fixes (`focusStrong` in `dist/numero.js`, `fullWidth` in five places, `KeyboardAvoiding` twice
in `dist/busca.js`, and **zero** occurrences of the invented `"85%"`/`"45%"`); `check-published.mjs`
installs both proof apps from the registry and builds them on both sides of the server/client
boundary; and a scan of all **5300** text files across the seven downloaded tarballs — using
`validate.py`'s own `scan_text`/`decode_any`, imported rather than reimplemented — finds no private
name.

**A patch that ships only fixes, and every one of them was found by a human looking at a picture —
not by the 1409 tests, not by `validate.py`, not by the build, and not by the release itself.**

Four defects reached `0.8.0` in `@aurea-uds/native`. Three were found when the maintainer asked for
visual proof and the in-repo inventory of the reference library was finally opened; the fourth was found by asking
*"you do remember these run on iOS too?"*.

### Fixed — `@aurea-uds/native`

- **`NumberField` had no focus state.** It was the only field in the package without one: tapping it
  changed nothing on screen. The border now goes to `focusStrong`, in the same order every other
  field uses — invalid first, focus last, so a field being corrected still shows where the keyboard
  is landing.
- **`NumberField` stretched instead of hugging.** The web `.number-field` is `inline-flex`
  (`aurea.css:704-706`) and hugs its content; this one had `flex: 1` and filled the row, leaving the
  `−` and `+` thrown to the edges. It now hugs by default and takes a **`fullWidth`** prop for the
  case that needs the width (formatted currency does not fit in 64dp — not here and not on the web).
  The axis is the reference library's own (its number field publishes `fullWidth`), not an invention.
- **The `Combobox` sheet was blind on iOS.** The sheet was not wrapped in `KeyboardAvoiding`, on the
  written reasoning that the keyboard metrics do not arrive inside a `Modal` — **which looked at the
  wrong platform.** Android already resizes the window (`adjustResize`); **iOS does not**, so a 90%
  sheet with the keyboard up left the entire list behind it: you type and see no results. This is
  the piece that blocks a form on the platform nobody on this project had run.
- **Raw numbers replaced by tokens.** `maxHeight: "85%"` and `minHeight: "45%"` were invented in the
  middle of a component with no CSS line behind them; the sheet is now a single token-derived height.

### Fixed — the instrument, not the library

- The test double discarded `textAlignVertical`, so every text field in the showcase rendered its
  text glued to the top. Measured first in the RN source — Android maps `"center"` to
  `Gravity.CENTER_VERTICAL` (`ReactTextInputManager.kt:574-587`) and iOS centres a single-line
  `UITextField` by default (`RCTUITextField.mm:224-227`) — so **the components were correct on both
  targets and the conversion was not**. Four call sites were affected.

### Added — the native smoke app

- **A `lote7` mode with eight questions**, and the app opens in it. Seven passed on Android 13 on
  2026-09-13; the one left open is the iOS keyboard question above, because **no device on this
  project has ever run iOS**.
- **`conferir-props.mjs`**, wired as step 2 of `rodar.mjs`: it reads the component interfaces from
  source and checks every prop the smoke app writes. It exists because a prop was written as
  `onChangeValue` instead of `onValueChange` in a `.js` file that nothing type-checks — the field
  would have shipped mute to a device with no console error.
- **The iOS path is documented** — Expo Go 57 on iOS requires being signed in on both the terminal
  and the app, with the same account, and the runner now says so.

### Unchanged

No API was removed and no behaviour outside these fixes changed. Consumers on `0.8.0` upgrade by
version number alone. ⚠ `@aurea-uds/native` still has no npm trusted publisher, so this ships
locally with 2FA. CI remains stopped by the account's spend limit.

---

## [0.8.0] — 2026-09-12

**The first batch the plan did not contain.** `NATIVE.md` §5.6 closed the native roadmap at Lote 6,
and `CLAUDE.md` said three times that there would be no Lote 7. That was right about the document
and wrong about the queue: **the consumer app became the queue**, and it hit three gaps on the very
first screen a user touches. All three were verified against the code before being accepted — and
one of them arrived with a premise that only the check caught.

✅ **PUBLISHED — all seven, 2026-09-12.** Verified against the registry, not against the terminal:
the seven read `0.8.0`; the published `native` tarball declares `"@aurea-uds/tokens": "^0.8.0"`
(no `workspace:`) and carries `dist/busca.js`, `dist/numero.js` and `dist/midia.js`; the two proof
apps install from npm and build (`check-published.mjs`); and a scan of all **5300** text files
across the seven downloaded tarballs — using `validate.py`'s own word-boundary matcher, not a naive
substring — finds no private name.

The work in this entry was done on 2026-09-11; the release date above is the day it reached the
registry. ⚠ `@aurea-uds/native` still has no npm trusted publisher, so this shipped locally with
2FA, as `0.7.0` did. CI remains stopped by the account's spend limit.

### Added — `@aurea-uds/native`, five components (46 → 51)

- **`Combobox`** — the field you *type in* to find one item, over `FlatList` and a bottom sheet.
  Takes `onSearchChange`, `loading` and `onEndReached` on top of the web's single-select contract.
- **`SearchField`** — magnifier, field and clear in one box. `role="search"`.
- **`NumberField`** — currency, decimal measure and a stepped counter. Formats on blur via the
  platform `Intl`, and emits a raw `number`.
- **`Image`** — reserves its box before the bytes arrive and falls back when they never do. Neither
  of which the bare RN `Image` does.
- **`Gallery`** — a grid of tiles that enlarges into the `Dialog` that already exists.

Also added: **`Input.formatOnBlur`**, three public number helpers (`formatarNumero`, `lerNumero`,
`separadoresDoLocale`) and **eight new strings** in both languages. Two of those keys
(`comboboxSearch`, `searchClear`) have **no web counterpart**, because the anatomy differs — the
sheet has a search field of its own, and RN has no `type="search"` drawing an "x" for free.

**Zero new dependencies.** Everything sits on `FlatList`, `Modal`, `TextInput` and `Image` from
React Native itself. The `BUILDING.md` §3.3 tripwire was never pulled.

### Decisions

- **[ADR-0043]** — *the native `Combobox` diverges from the web, and prop PRESENCE is the switch.*
  Remote search with **single** selection does not exist on the web: there `Combobox` filters
  client-side, and the one with `onInputChange` is `MultiCombobox`, which is multi-select. With
  `onSearchChange`, Aurea does not filter; without it, it does. This is the **second** declared
  divergence of the native target, after Lote 6's `Table`.
- **[ADR-0042]** — *the formatter is the device's `Intl`, and the way BACK is ours.* Confirms
  ADR-0024 (format on blur, never live). What changes without Base UI is that the round trip
  becomes ours: `lerNumero` derives the locale's separators by formatting a **probe number**,
  because `formatToParts` is Android-only in the RN JS engine. `notation: "compact"` is **refused**
  with a `__DEV__` warning — it is broken on both platforms, and a wrong "1.2M" on a data-entry
  screen is worse than "1,234,567" because it looks right.

### Fixed — a premise, not code

The demand asked whether ADR-0024 still held "since there is no guaranteed blur equivalent" on
native. **There is.** `TextInput` has `onBlur`, and `Input` has declared and wired it since Lote 4
(`inputs.tsx:239-240`, `278-279`). Recording this matters more than the answer: the real risk was
elsewhere, and it only surfaced once the wrong premise was out of the way.

### Changed — contracts

`Combobox`, `SearchField`, `NumberField`, `Image` and `Gallery` now read `"native": "supported"`.

⚠ **The other 46 fichas still read `"native": "planned"`, and that has been false since
11/09/2026.** It is pre-existing debt from Lotes 0–6, not something this batch introduced or could
honestly claim on its own. Flagged for decision, not silently fixed.

### How this was measured

    # the five new components, and that they leave the barrel
    grep -n "Lote 7" -A 30 packages/native/src/index.ts

    # the accessibility roles, in the RN source rather than from memory
    grep -n "SEARCH ->" node_modules/.pnpm/react-native@*/node_modules/react-native/ReactAndroid/src/main/java/com/facebook/react/uimanager/ReactAccessibilityDelegate.kt
    grep -n "SearchField" node_modules/.pnpm/react-native@*/node_modules/react-native/React/Fabric/RCTConversions.h

    # 47 tests, six of them proven against the defect and not just against today's state
    npx vitest run tests/unit/native-lote7.test.tsx

### Not done, and declared

**Nothing was proven on a device.** `apps/native-smoke/` was not extended. The open glass questions
are concrete and listed in `NATIVE.md` §8.6 — none of them blocks use, all of them matter once
there is a real screen.

---

## [0.7.0] — 2026-09-11

✅ **PUBLISHED — all seven, and `@aurea-uds/native` for the first time ever.** Verified against the
registry, not against the terminal: the seven read `0.7.0`, the published `native` tarball declares
`"@aurea-uds/tokens": "^0.7.0"` (no `workspace:`), and a scan of all 5294 text files across the
seven downloaded tarballs — run with `validate.py`'s own word-boundary matcher, not a naive
substring — finds no private name. The leaks that `0.5.0` and `0.6.0` carry are **not** in this one.

⚠ **`@aurea-uds/native` still has no npm trusted publisher**, so it does not yet ship from CI. What
changed is that configuring one is now *possible*: npm requires the package to exist first, and it
does. CI itself remains stopped by the account's spend limit.

🔴 **And the publish found a defect that would have been permanent.** `npm publish` does **not**
translate the `workspace:` protocol, and `@aurea-uds/native` is the first publishable package in
this house with an internal dependency. Published by the path the ADR documented, it would have
carried `"@aurea-uds/tokens": "workspace:^"` literally — **uninstallable for every consumer, and
immutable in the registry.** The path is now `scripts/publicar.mjs`: pnpm packs (it translates), npm
publishes the tarball (so 2FA locally and OIDC in CI are unchanged).

✅ **The third blocker — "37 of the 46 native components have never rendered on a device" — fell
on 10/09/2026, and this entry says 10/09 rather than 09/09 because the first claim was
overstated.** On 09/09 the smoke ran and the report was *"4 sim, 6 sim, 11 sim. tudo
funcionando"*; this file recorded eleven of eleven. **Question 5 was in fact broken** — touching
the body of the `Select` sheet closed it — and it slipped through under the general "everything
works" because only three questions had been named. *A generic report is not a per-question
result*, and treating one as the other is how a broken question got recorded as passing.

✅ **What closed on 10/09 differs in kind: the build was verified.** The screen showed
`build c072f83` and the terminal printed the same value, so the answers are about the code that
exists rather than about an artefact nobody had identified. **That had never been true of any
earlier run**, and it is why the eleven of mode `resto` and seven of the eight of `lote2` count
now. The three most expensive passed, each closing a different debt — the **numeric keyboard**
(the single line of the consumer's plan that Batch 4 exists to satisfy), the **Android BACK
button** across all four overlay surfaces (no code test can prove it: React Native's `Modal`
decides), and **a thousand rows scrolling** without stutter, which is the oldest open question of
the whole target —
[ADR-0038](decisions/0038-um-componente-por-icone-sobre-react-native-svg.md) opened it on
31/08/2026 and deferred it *"until there is a list screen"*.

⚠ **One half-question remains, and it does not block.** Mode `lote2` asks whether `Spinner` and
`Skeleton` **stop** when Android's "Remove animations" is on. They spin correctly; the preference
was **off** on every run, so the half that matters was never exercised. No code test reaches it:
the test asks the double, and the double is not the operating system.

### Added — the React Native target, complete

`@aurea-uds/native` goes from the Lote 0 foundation to **46 components** across seven batches, all
authorised one by one between 02/09 and 09/09/2026.

- **Batch 1** — `Text`, `Screen`, `Stack`, `Cluster`, `Grid`, `Card`, `Icon`, `Button`,
  `IconButton`, plus `criarFolha`, the memoised stylesheet factory.
- **Batch 2** — `KPI`, `Progress`, `Status`, `Badge`, `Alert`, `Skeleton`, `Spinner`,
  `EmptyState`, `DataState`, `Avatar`, plus the strings table and `useReduceMotion`.
- **Batch 3** — `BottomNav`, `Topbar`, `NavList`, `Stepper`, and pull-to-refresh as
  `onRefresh`/`refreshing` on `Screen`.
- **Batch 4** — `Field`, `Label`, `Input`, `Textarea`, `Select`, `Switch`, `Checkbox`, `Radio`,
  `SegmentedControl`, `Form`, `KeyboardAvoiding`, plus `DatePicker` and `PhotoInput` behind the
  deep path `@aurea-uds/native/system`.
- **Batch 5** — `Dialog`, `ConfirmDialog`, `Drawer`, `BottomSheet`, `ToastHost`/`useToast`.
- **Batch 6** — `Timeline`, `DataList`, `Table`.
- **`Chart` and `ChartLegend`** — [ADR-0041](decisions/0041-o-motor-de-grafico-do-nativo-e-nosso-sobre-react-native-svg.md).

### Changed — three things that do NOT match the web, on purpose

Each is measured, and each is documented where a reader will hit it:

- **`Table` is not a table.** Each row becomes a card and each cell carries its column name, and
  the API is `columns` + `rows`, not `children`. Two measurements force it: `min-width: 720px` does
  not fit a 360dp phone, and the `table` accessibility role **maps to nothing on either platform**.
  Keeping the grid would lose the reading without gaining the semantics.
- **`Chart` draws.** On the web it is 79 lines of skin over `recharts`; here scale, ruler, path and
  axis are code in this repository. **With two or more series the legend cannot be turned off** —
  the `--chart-*` palette is a single-hue ramp, measured at ΔE 5.9 between neighbours.
- **`ToastHost` is explicit.** There is no portal in React Native, and putting the stack inside
  `AureaProvider` would add a `View` to every existing consumer's layout in silence.

### Fixed

- 🔴 **`accessibilityRole="status"` crashed the app.** `Alert` and `Toast` passed it; `status` is
  **not** one of React Native's 40 accessibility roles, and Android answers with a red screen —
  `Invalid accessibility role value: status` — not a silent degradation. Found on a real device on
  09/09/2026, the first day the smoke instrument ran.
  The comment sitting above the line claimed both `alert` and `status` existed. It had **never been
  measured**. 1336 tests passed over it because the `react-native` test double accepts any string:
  *the double is our idea of React Native, and that idea was wrong*. `danger` now uses `alert`,
  which exists; every other variant passes **no role at all** — `accessibilityLiveRegion` is what
  makes TalkBack speak, and it is untouched.
  **The compiler cannot catch this, and that is the larger finding.** In `react-native@0.87.1` the
  type files that `moduleResolution: "bundler"` resolves are the generated ones, and there the
  `AccessibilityRole` union ends in **`| string`** — which collapses all 40 literals to `string`.
  A probe confirms it: `const p: AccessibilityRole = "not-a-role"` compiles clean. That is how
  React Native generates types from Flow, not a misconfiguration here, which means **no TypeScript
  project can catch this class of defect**.
  **New `check 41`** reads the role lists out of the installed `react-native` and rejects any
  literal the package passes. A hand-written list would repeat the very mistake it exists to catch.
  Writing it surfaced a **third crashing role nobody had noticed**: what throws is a Kotlin enum
  (`ReactAccessibilityDelegate.fromValue`), and that enum has **39** entries against TypeScript's
  **40**. The extra one is **`tabbar`** — it compiles, the type offers it, and it crashes exactly
  like `status`. The check requires membership in **both** lists.
- 🔴 **`Input` clipped its own text on Android.** `padding-block:0` is literal in the web CSS and
  never crossed over — and its absence in React Native does not mean "no padding": the Android
  component descriptor **injects the platform theme's padding into the Yoga node** whenever no
  vertical padding is given. With a fixed height that eats the box from the inside. The other half
  is alignment: with no `textAlignVertical`, Android leaves the text at the **top**. Two properties
  fix both, and each mirrors a decision the web already had. `Textarea` was never affected — it
  already sent its own vertical padding.
- **`Select` closed its own sheet.** A `View` with no handler does not become a responder in React
  Native, so a touch on the sheet body passed through to the backdrop. Found while writing the
  Batch 5 overlays, which have the same shape.
- **`Alert`'s dismiss button was hardcoded to English.** The strings table had no `close` key until
  Batch 5 added one for `Dialog`.
- 🔴 **`@aurea-uds/react`: the theme had TWO sources of truth, and they diverged after a write.**
  `useAureaTheme` (port `/system`) reads the DOM and needs no provider; `useTheme`/`useDensity`
  (main barrel) read React context and need one. Both are public, on different ports, and nothing
  said which to use. Inside an `AureaProvider`, calling `useAureaTheme().setTheme("light")`:

  ```
  BEFORE   ctx=dark   dom=dark    attr=dark
  AFTER    ctx=dark   dom=light   attr=light
  ```

  The attribute flips and **the whole stylesheet follows it**, while every component reading
  `useTheme()` keeps rendering as dark on a page that is light. No error, no warning — and it
  shipped in `0.6.0`. The cause is exact: the `/system` setter wrote
  `document.documentElement.dataset` directly, while the provider's effect only rewrites the
  attribute when **its own value** changes, which it had not.
  **Fixed:** with a provider present, all three writers (`setTheme`, `setDensity`, `toggleTheme`)
  delegate to it; standing alone they still write the DOM, and that half has its own test — a fix
  that required a provider would be a worse break than the defect. Reading still comes from the
  DOM in both cases, because the DOM is what the stylesheet obeys.
  Detection is a **sentinel context**, not "inspect `ThemeContext`": its default is
  `{theme:undefined,setTheme:noop}` **on purpose**, so `useTheme()` does not throw outside a
  provider — which means the value cannot tell *no provider* from *provider that has not adopted a
  theme yet*.
- 🔴 **And fixing that surfaced a second defect that had been passing tests for months.** The
  provider's `toggleTheme` was `value==="light"?"dark":"light"`; with the value undefined that
  yields **`light`** — so anyone on a system-light default clicked the toggle and **saw nothing
  happen**. It is the exact failure the comment above `useAureaTheme` warns about ninety lines
  further down, and which a test over there already enforced.
  **The two halves disagreed on the same edge case, and the disagreement survived because each was
  tested alone.** A test that exercises only one side never sees the seam — the same shape as
  check 39, check 41, and the three delivery defects of the same day: a control that only covers
  the case its author imagined.

- **Check 39 was blind to any test file not named `native-lote*`.** Found by the check itself when
  the `Chart` test arrived as `native-chart.test.tsx`. A gate whose reach depends on a filename
  convention goes blind to every new file that does not follow it.

- 🔴 **Touching the body of a sheet closed it — and the 09/09 fix did not hold on the device.**
  That fix added `onStartShouldSetResponder` to the panel while the panel still sat **inside** the
  backdrop's `Pressable`. Tests passed. On 10/09 the defect was reported intact on glass: a touch
  between two options of the `Select` sheet closed it, exactly like a touch outside.
  **The reason is structural.** The panel contains a `ScrollView`, and a `ScrollView` *must* claim
  the touch in order to scroll; responder negotiation asks the deepest node first, so the
  `ScrollView` decides and the panel's handler is never consulted. **A handler does not beat a
  component whose whole job is to win that negotiation.** The 1347 tests passed because the double
  accepts the handler and does not simulate the negotiation — *the double is our idea of React
  Native*, for the third time in one week.
  **Fixed by construction:** the touchable backdrop is no longer an ancestor of the panel. It is
  an absolutely-positioned sibling drawn first (hence behind); the veil colour lives on the
  container, which takes no touch. With no ancestor there is no propagation to cancel.
  **Who else had it?** Four: `Dialog`, `Drawer`, `BottomSheet` and `Select` — all four fixed in
  the same commit. `ConfirmDialog` has been immune since birth: its backdrop has no `onPress`, and
  that is one word of difference, on purpose.
  The control (`tests/unit/native-fundo-irmao.test.tsx`) requires, for all four, that a closing
  backdrop exists **and has no children**. Proved against the defect in both places: re-nesting
  `Dialog` fails only the Dialog case; re-nesting `Select` fails only the Select case.
  ⚠ And an older `ConfirmDialog` test failed alongside and was rewritten: it used the veil colour
  **on the Pressable** as its marker, and the colour moved elements. The premise had aged, not the
  code.
- **A white band sat under the bottom bar in dark theme.** `Screen` paints the theme on its own
  root and `BottomNav` is its sibling, so what showed behind the bar was the app's root view — and
  an unpainted root is **white** on Android. Not a library defect: the smoke app used a Fragment
  where it needed a painted `View`.
  ⚠ **And the symptom pointed at the wrong component.** With the white band the bar *looks* like
  it is floating far from the bottom, which is precisely the sign the app's own question 1 says to
  read as "the gesture-bar breathing room became a sum instead of `Math.max`". The arithmetic was
  correct. **Before blaming the arithmetic, paint the background** — now written into the
  `BottomNav` JSDoc, because a consumer following the documented "she is a sibling of the screen"
  hits the same band.

### Fixed — the instrument, which ships nothing but decides everything

`apps/native-smoke` is not published. It is listed here because on 09/09/2026 it ran on a device
**six times, and three of those runs measured nothing but its own delivery** — the code was
correct, the packed tarball was correct, and the phone kept executing JavaScript that no longer
existed on disk.

- **`npm install` did not reinstall when the version was unchanged.** The prepare script only
  invalidated the lockfile and `node_modules/@aurea-uds` when the tarball **version** changed. The
  common case is the opposite — same version, new code — and there npm answers `up to date in
  704ms` and installs nothing, because the `file:` target is literally the same path. Invalidation
  is now **unconditional**: it costs 9–16s of install and buys an app that does not lie.
- **Running the smoke dirtied a tracked file, so the next `git pull` aborted.** The app's
  `package.json` is versioned *and* rewritten by the prepare script, because it pointed at a
  tarball with the version in its name. The name lost the version and never changes again.
- **The phone's bundler cache served stale JavaScript.** Metro now always starts with `--clear`,
  and the run sheet says to force-quit Expo Go if the error returns, because the device's own cache
  is the one thing `--clear` does not reach.
- **The documented command did not run in the user's shell.** It was `git pull && node …`, and
  Windows PowerShell 5.1 rejects `&&`. Replacing it with `;` would have been **worse than the
  defect**: `;` does not stop on error, so a failed pull would let the smoke run against old code —
  which is precisely runs 3 and 4 above. The `git pull` became **step 1 inside the script**, so
  ordering is code rather than shell syntax and the documented command is a single one.
- **The app never passed `strings`, so the phrase table had never been seen on glass.** Two library
  strings rendered in **English** in the middle of a Portuguese screen. The library was right —
  without `strings` the English defaults are correct behaviour — but the phrase table is Batch 2's
  first decision and the instrument was not exercising it. Now the screen doubles as a gate: a key
  missing from `ptBR` shows up in English immediately.

- 🔴 **And the most expensive finding of 10/09 is not a component: the running machine was 17
  commits behind.** Three independent fixes, in three different files, and the report was
  *"nothing changed"*. Three simultaneous wrong fixes is improbable; **code that never arrives is
  the simple explanation**, and it is the signature this repository already recorded on 09/09 —
  *a wrong fix breaks one thing; a fix that never arrives changes nothing.* The proof came out of
  the user's own terminal: its first line read `[1/4]`, and the runner has had **five** steps
  since 09/09.
  ⚠ **The trap is of my own design.** `git pull` became step 1 *inside* the runner, to work around
  PowerShell's rejection of `&&` — so **the fix that makes the runner self-update can only arrive
  through a manual pull.** Until it does, every run reinforces the illusion. A circular dependency
  I created without seeing it.
  ✅ **The control lives on the screen**, which is the one place none of the other gates look: the
  prepare step writes the commit into `versao.json` (git-ignored, per the `package.json` lesson),
  all four modes print `build <commit>` in the header, and the runner prints the value the screen
  must show. **Two numbers to compare, and the argument about who believes whom is over.** It paid
  for itself before judging a single component — it is what identified the stale checkout.

**Four gates came out of this, each born from a measured defect rather than caution:** `check 41`
(accessibility roles against the intersection of both real lists), **step 3 of the runner** (what
is installed matches the freshly packed tarball, hash by hash, 22 files) and `conferir-bundle.mjs`
(what the phone actually **executes** — built with `expo export --no-bytecode` and read: 30
`accessibilityRole` occurrences, 11 distinct values, all serviceable, zero `status`).
🔴 **That last one is the question that was missing all along.** Four runs asked *"is the code
right?"* and *"is the installed package right?"* — both measured, both yes. **Nobody asked "what is
the phone executing?"**, which is the only one that decides.


### Peer dependencies

`@aurea-uds/native` declares four required peers — `react` `>=19`, `react-native` `>=0.76`,
`react-native-svg` `>=15`, `react-native-safe-area-context` `>=5` — and **two optional**:
`@react-native-community/datetimepicker` `>=8` and `expo-image-picker` `>=16`. Whoever uses neither
dates nor the camera installs nothing extra and sees no warning.

### Verified before this entry was written

- `pnpm build`, `npx vitest run` (**1351 tests, 37 files**), `node scripts/check-pack.mjs`
  (`contracts:5 core:6 fonts:29 icons:5 native:45 react:73 tokens:8`), `tsc --noEmit`, and
  `python scripts/validate.py` (**41 checks**) — all green, locally. **CI is still stopped**, so
  the green never comes from outside: verification here is local, before the push, or it is blind.
- **The catalogue was driven in Chromium**, which is this repository's own per-phase requirement
  and the one that exercises the theme fix end to end: the toggle flips three times in a row and
  both the `data-theme` attribute **and the painted background** follow it
  (`oklch(0.145 0 0) ↔ oklch(0.965 0 0)`), with zero page errors.
- **On a real Android phone, over a build whose commit was read off the screen and matched the
  terminal**: 29 of the smoke instrument's 30 questions — the eleven of mode `resto` and seven of
  the eight of `lote2`. The one that remains is half of a question and does not block.
  ⚠ **The verification that matters most here is the one about the verification itself**: without
  the build marker, an earlier run of this same instrument reported "everything works" over code
  that was 17 commits old, and one broken question was recorded as passing.
- **All seven tarballs packed and scanned for private names: clean.** 5316 files read, using the
  validator's own patterns.
  ⚠ **A first pass with a naive substring match reported ten hits and every one was false** — a
  five-letter name on the list sits inside the middle of an ordinary English word that happens to
  be a Carbon icon filename, and three-letter names land inside SVG path data by chance. The
  validator uses **word boundaries** for exactly that reason, and reusing its own patterns is what
  turned ten into zero.
  🔴 **And writing that sentence leaked one.** The first draft of this entry named the word, which
  is precisely what the rule forbids — *"never transcribe the names in the clear in any file"*.
  **Check 26 caught it before the commit.** The lesson is not "be careful": it is that the gate has
  to run on the prose too, and it does.

---

## ~~[Unreleased]~~ — notas escritas depois da 0.6.0, que saíram na 0.7.0 (título corrigido em 25/09/2026)

No published code changed. What follows is documentation, one decision, and one gate — recorded
here because the next release must not go out without the privacy fix below being understood.

### Fixed

- **A private consumer name was removed from the published stylesheet.** It sat in a source comment
  in `packages/core/src/aurea.css` (and so in `dist/aurea.css`, which `@aurea-uds/core` ships) from
  18/08/2026. Measured against the registry by downloading all twelve tarballs — six packages ×
  two versions: **only `@aurea-uds/core`, in `0.5.0` and `0.6.0`, one file each.** The other five
  packages are clean in both. `npm deprecate` does not remove files and the `unpublish` window has
  closed, so those two tarballs stay as they are; **every version from here on is clean.**
- **A contradiction inside `CLAUDE.md`:** one section said pushing was suspended while another said
  it was allowed. The suspension ended on 30/08/2026; the stale line is gone.

### Added

- **`MediaEmbed`** — vídeo de outro site na moldura da Aurea (N-10). O detalhe está na seção da
  `0.8.11`, no topo deste arquivo.

- **The private-name gate now covers the consumer's product and repository names**
  (`scripts/validate.py`, base64 as always). Proved against the defect: with the name in a decoy
  file the gate fails, printing only an index and never the name.
- **`decisions/0037`** — the native style engine is plain `StyleSheet`, and the theme layer is
  ours. **Supersedes `decisions/0028`** (Unistyles). What 0028 *measured* still stands and is what
  overturned its own choice: five peers (two native), no Expo Go, and one theme axis against
  Aurea's two.
- **`decisions/0038`** — one generated component per icon over `react-native-svg`, built from the
  raw SVG in `@carbon/icons` (2856 files scanned: three primitives, no masks, no `<use>`, no
  gradients). Deep paths `./icons/*` are the documented form, because Metro's tree shaking is
  experimental and a 2856-icon barrel would be a bet on the consumer's bundler config. **This was
  the last architectural decision blocking the native work** — what remains is authorization, not
  choice.
- **`NATIVE.md` grew from 291 to ~850 lines** — Etapa 4 now has a plan drawn from a measured
  consumer: four packaging blockers, 46 components in seven batches (seven of which the web has
  never needed), and the icon research behind the one decision still open.

### Changed

- **The consumer inventory was renamed to `CONSUMIDOR-1.md` (fora do repositório)** and generalized,
  with the product, repository and domain vocabulary removed — the old filename carried the product
  name, so it could not stay. What a design system needs from that inventory — how many screens,
  which UI pieces, how many uses, which gaps — survives without the name.

---

## [0.6.0] — 2026-08-30

This section covers the reconciliation of two lineages that had drifted apart. `0.5.0` was
published on 20/08/2026 from a working copy that never pushed; the repository's `main` had been
frozen since 07/08 while a second line of work continued on a branch. Both were real, both had
tests, and neither was a superset of the other — so what follows is the union, and the notes say
which side each piece came from where that matters.

### Added

- **Nine components.** `AspectRatio` — a box that keeps its proportion, whatever the width.
  `Collapsible` — one section that opens and closes, with the open state owned by the app.
  `ContainerScope` — declares an Aurea container, the box that container-responsive values
  measure themselves against. `InputGroup` and `InputGroupAddon` — the box that looks like a
  field and holds the control plus whatever is glued to it: a glyph, a prefix, a button.
  `Label` — the field label on its own, for when you are not using `Field`. `Menubar` — the
  application menu row, where an open menu hands over to its neighbour. `PasswordField` — a
  password field whose show/hide control announces what it does. `ToggleGroup` — several
  toggles sharing one state, with arrow-key navigation between them.

- **Three hooks, and six that existed but were not documented.** New: `useTheme` and
  `useDensity` read and switch the current theme and density from anywhere inside
  `AureaProvider`; `useValorResponsivo` resolves a `Responsive<T>` into the single value that
  applies right now. Already shipping in `0.5.0` with no ficha, and now part of the published
  contract: `useAureaStrings`, `useAureaTheme`, `usePortalContainer`, `useReorder`,
  `useSpriteUrl`, `useToast`.

- **The menu is an anatomy, not a list of labels.** `DropdownMenu`, `ContextMenu` and `Menubar`
  take a `MenuEntry` union instead of a flat array of actions: `link`, `checkbox`,
  `radio-group`, `group`, `submenu`, plus the plain action and the `"separator"` string. A
  submenu is a `MenuEntry[]` again, so the shape nests as far as the menu does.

- **`Combobox` groups its options, and says so when nothing matches.** The same `items` prop
  takes flat options or `{label, items}` groups — the kind is read from the first element, and
  mixing the two is not supported. `empty` writes what the list shows when nothing matches; a
  fixed string could not say "no fruit by that name". `Combobox` also regained `size`.

- **`NumberField` exposes the drag handle.** `scrubbable` turns on the engine's scrub area and
  `scrubDirection` chooses the axis. The direction is a class, not a `data-*` attribute: an axis
  is not a state, and the gate that checks painted states against declared ones says so.

- **`Tabs` chooses what the arrow keys do.** `activateOnFocus` (the default, and what Aurea
  always did) moves focus and switches the panel together; `activateOnFocus={false}` is the
  APG's manual pattern, where the arrow only moves focus and Enter or Space activates — the
  right one when switching a tab costs a network round trip. `loopFocus` decides whether the
  last tab wraps to the first, and `orientation` is responsive.

### Changed — one break, and it is spelled out

- **`size` on the field family is the system's step, not the HTML attribute.** In `0.5.0`
  `Input`, `SearchField`, `Select`, `Checkbox`, `Radio` and `Switch` inherited the DOM's `size` —
  a width in characters on `<input>`, a count of visible options on `<select>` — because their
  props extended the element's attributes untouched. They now declare `size?: Responsive<'sm' |
  'md' | 'lg'>`, and the native attribute is shadowed with `Omit`.

  **What breaks:** `<Input size={30} />` and `<Select size={5} />` stop compiling, and a runtime
  value that used to reach the DOM no longer does. Everything else is unchanged.

  **Why the system's step wins.** One prop name cannot mean two things. Every other size axis in
  Aurea — `Button`, `IconButton`, `Avatar`, `Spinner`, `Toggle` — is already `sm`/`md`/`lg`, and
  a field family that alone means something else is the kind of exception nobody remembers at the
  call site. The native width in characters is a layout tool from before CSS; `width` or a
  container does it better and does not collide with a name the system already owns.

  **The replacement:** set the width in CSS, or wrap the field in a box that has one. The step
  now controls the height, the padding and the type size together, which is what the catalog page
  for these components has always claimed it did.

  This is the break [ADR-0014](decisions/0014-primeira-versao-publica-0-1-0.md) allows in a `0.x`
  minor, and this entry is the note it requires.

### Fixed

- **Seven components leaked the engine's event object into your callback.** `onValueChange`,
  `onOpenChange` and `onPressedChange` were handed straight to Base UI, which calls them with
  `(value, eventDetails)` — a second argument the public signature never declared and
  TypeScript never showed, because a function that accepts one argument is assignable where two
  are passed. `soOValor` in `pure.tsx` now trims the call to the declared arity. Two existing
  tests had encoded the leak, asserting `expect.anything()` in a second parameter; they were
  written against observed behaviour instead of against the contract, and they were corrected
  along with it.

- **The field size steps did nothing.** `Input`, `SearchField`, `PasswordField`, `Select`,
  `Textarea`, `Checkbox`, `Radio`, `Switch` and `Combobox` document a `size` of `sm`/`md`/`lg`,
  and the catalog page showed three fields labelled Small, Medium and Large that rendered
  identically. The prop had been dropped on one side of the merge while the page that explains
  it survived on the other.

- **`AppShell` lost its skip link.** The first stop of the keyboard was the navigation, with no
  way past it — WCAG 2.4.1. The link is back, and `<main>` is focusable so the jump lands.

- **The `DataGrid` ficha promised less than the component ships.** It said `role: table` with no
  keys, describing the component as it was before the APG grid was built; the merged code
  shipped the grid — roving tabindex over cells, arrows, `Home`/`End`, `Control+Home`/
  `Control+End`, `PageUp`/`PageDown`, `Enter`/`F2` into the cell's widget and `Escape` back out.
  Measured in a browser again on 29/08/2026: nine of the thirteen keys move the DOM from two
  starting cells, and the note records which four the method cannot reach and why.

- **`BottomNav`, `ToolPermission` and `CodeEditor` shipped keys their fichas did not declare** —
  `Space` on the first, `ArrowUp`/`ArrowDown`/`Space` on the second, `Enter` on the third. Found
  by measuring, not by reading: the keyboard bank went from 26 sections to 44, and 22 fichas
  that declared keyboard with nothing behind them now carry the trace of a browser measurement.

- **`NavList` and `AppShell` had whole sentences inside `a11y.keyboard`.** They counted as
  declared keys, the catalog drew them as if they were shortcuts, and no measurement could ever
  match one against a `KeyboardEvent.key`. Prose about the keyboard now has its own places
  (`a11y.keyboardNote` when a measurement is behind it, `a11y.nota` when it is description), and
  a gate rejects anything in the list that is not a key token.

- **The `lory` brand's semantic colours were below AA, and nothing was measuring them.** Five
  pairs: `success`, `warning`, `danger` and `info` in the light theme, and `danger` in the dark
  one. The worst measured **1.74:1** against a 4.5 minimum — a warning badge nobody could read.
  The cause is structural and applies to any palette read from a kit: the `-400` step comes from
  the MIDDLE of the ramp, and nothing from the middle of a ramp reads on a 0.95-lightness
  background. Only lightness moved; the hue is untouched and the chroma gave up the minimum
  needed to stay inside sRGB.

  Nothing was measuring them because the 18 badge combinations are built for the DEFAULT brand
  only, while ADR-0036 says a brand redefines colour — the very axis that check covers. The brand
  gate now carries the semantic matrix, and it reads the brand list from the token file instead
  of a hand-written array, so the next brand is covered without a new test.

### Notes

- `Separator` keeps the plain `<hr>` with a static `orientation`, not the engine-backed version
  with a responsive one that the other lineage had. Making it responsive means resolving at
  runtime, which means a hook, which under ADR-0026 would move it into a client module — and
  the measurement in that ADR put the cost of that at nine modules and 118 KB for anyone
  importing a sibling. A responsive hairline is not worth that, and the decision is recorded
  rather than quietly reversed.

---

## [0.5.0] — 2026-08-20

### Added

- **Brands: a second axis, orthogonal to the theme.** `data-brand` on the `<html>` element
  selects a named palette; `data-theme` keeps doing light/dark. Every brand carries BOTH themes,
  which is why it could not be a third value on the theme axis. Without `data-brand` the document
  is Aurea, byte for byte — nothing changes for anyone who does not ask.

  **A brand redefines COLOUR and nothing else.** Type, radius, density, spacing and icons stay
  Aurea's in every brand. This is deliberate: what changes the shape is not a brand, it is another
  library. Decided in [ADR-0036](decisions/0036-marca-e-um-eixo-e-o-amarelo-continua-invariavel.md).

  **The first brand is `lory`**: orange `#FF6600`, cool low-chroma neutrals, four
  semantics with soft backgrounds, 60 tokens per theme.

  ```html
  <html data-brand="lory" data-theme="light" data-density="comfortable">
  ```

  **The rule about the yellow changed SCOPE, not strength.** It said "invariant between themes";
  it now says invariant *within each brand* — which is what it always protected. Aurea's yellow is
  still the same in light and dark, and changing the default's primary is still forbidden.

### Fixed

- **The sidebar paints itself with its OWN tokens.** The current item used `--secondary` and
  `--foreground` — page tokens — and the resting items were being caught by the prose-link rule
  (`[data-theme="light"] a:not([class])`, which outweighs `.doc-nav a`). Neither was visible in
  Aurea, where the panel and the page share a lightness. `--sidebar-accent`,
  `--sidebar-accent-foreground` and `--sidebar-primary` were already published with no use in the
  core; they are the pair that was right all along.

- **`--sidebar-primary` in the light theme is the emphasis yellow, not the raw one.** On the white
  panel the raw yellow measured 1.60:1. Each brand now sets this to whatever reads on ITS panel.

- **The sidebar group label** went from 58% to 70% of `--sidebar-foreground`: on a light panel the
  old value measured 4.11:1, under AA.

- **`BottomNav`, `Sidebar` and the analytics block** — see the 0.4.0 entry; those shipped there.

---

## [0.4.0] — 2026-08-20

### Changed

- **`Sidebar` gained a `flush` variant — the one exception this design system makes to its
  floating-surface rule.** Opt-in: `variant="flush"` sits the panel against the edges, takes the
  full height and separates it from the content by a single rule instead of a gap. Measured on
  18/08/2026 against four shipping admin dashboards, none of which floats its sidebar.

  **The default is unchanged: the sidebar still floats**, exactly as published in `0.3.0` (margin,
  card radius, border on all four sides). Nothing about an existing `Sidebar` looks different
  unless you ask for the variant.

  Cards, dialogs and panels are untouched either way: the floating surface the system is built on
  stays. The exception is for this component, it is opt-in, and it does not generalise.

  **`AppShell` forwards it — `<AppShell sidebarVariant="flush">`.** Without that prop the variant
  would be unreachable for anyone composing through the shell, which is the normal path.

  **The icon rail is 68px, not 88px** (`--sidebar-rail` is now `4.25rem`), and the rail item is a
  36px SQUARE, centred, instead of a 71×36 stretched row. Both numbers were read in the reference
  source (the sidebar width constant is 68, and the icon-only nav button is 36). A rail wider than its item
  stretches the item into a capsule, which is the defect these two numbers fix.

  **The item icon went from 16px to 20px** — `--icon-md`, which is exactly the reference's icon size.

  **And the collapsed rail now carries a Tooltip with the item name.** Collapsed, the label becomes
  `.sr-only`: a screen reader still hears it and a sighted user was left with a mute icon. This
  moved `overlays` before `feedback` in the module DAG (`MAP.md`) — no cycle, since `overlays` only
  imports `internal`, `system` and `actions`.

  The rows inside keep their radius in **both** variants — the concentric rule is written as
  `calc()` against `--radius-card`, not against the panel's own radius, so a flush panel with
  radius `0` does not drag the rows to zero with it.

### Deprecated

- **`Button`'s `pressed` prop, in favour of `<Toggle>`.** Removed in `1.0`; it still works today.
  Twelve references were read on 18/08/2026 — eleven reference libraries, Base UI among them, and
  the W3C APG — and **none of
  them puts the pressed state on the plain button**: every one has a separate component, and ours
  is `Toggle`. Two ways to build the same control is the "which one do I use?" that marks a
  duplicated feature.

  The real difference: `Button pressed` only paints and announces while YOU keep the state;
  `Toggle` owns the state (Base UI engine), returns `onPressedChange`, and demands an accessible
  name when it is icon-only.

  Also: the two toggle examples left the Button catalog page — they were teaching a fake toggle —
  and `Toggle` got its own rich page, which it never had.

  **And a rule nobody had written down here, from the APG and one of the references: the label must not
  change between states.** "Mute"/"Unmute" or "Play"/"Pause" is not a toggle, it is a Button.

### Added

- **`Separator` — the rule between things.** The system had none: only `.prose hr`, scoped to prose,
  and `ToolbarSeparator`, scoped to the toolbar. `orientation` is `horizontal` (a full-width
  hairline) or `vertical` (a 1px column that stretches, with a floor so it cannot measure zero and
  vanish).

  **It is a native `<hr>` and ships no JavaScript.** Base UI, the engine already in use, HAS a
  `Separator` — and it was deliberately not used: it is `'use client'`, it calls a hook, and all it
  produces is `role="separator"` plus `aria-orientation`, two attributes. Importing it would drag
  the pure-markup module across the server/client boundary, which is the defect
  [ADR-0026](decisions/0026-marcacao-pura-e-de-servidor.md) records — `Card` cost 118.5 KB crossing
  it. A native `<hr>` already carries `role="separator"` implicitly, so writing the role would be
  redundant ARIA; and `aria-orientation` appears only when vertical, because the role already
  defaults to horizontal.

  Inside a `Toolbar`, keep using `ToolbarSeparator`: that one takes part in the roving tabindex the
  engine manages. Base UI splits the two for the same reason.

- **`NavList` — the tappable list row.** The last gap the real consumer had
  (`CONSUMIDOR-1.md` §4.3). A list of rows that open something: leading icon, label, an
  optional second line, an optional trailing value, and the chevron. It is the brick every
  settings screen is built from, and neither `DataList` (a `<dl>` of term and value, not
  tappable) nor `Table` (a data grid) was it.

  `items: NavListItem[]` — `{id, label, description?, value?, icon?, href?, onClick?, disabled?}`.
  `href` decides the element **and the chevron**: with it the row is a link and gets the arrow,
  without it the row is a button and carries none — an arrow promises the row opens something, and
  signing out opens nothing.

  **It is NOT a landmark and has no current item**, and that is the decision that separates it
  from `Sidebar` and `BottomNav`: those two are app chrome, live in a `<nav>` and mark the current
  section with `aria-current="page"`. This is content inside the page — a third `<nav>` on one
  screen only adds noise for landmark navigation, and there is nothing to be "current" in a list
  you enter and come back from.

  The second line came from the list-item text of one of the references (a primary and a secondary line), the only mature
  reference among the nine folders — Base UI, the engine already in use, has no such component.
  A disabled row is `aria-disabled`, not `:disabled`, because `:disabled` drops the row out of the
  tab order and a keyboard user never finds out it exists. On a coarse pointer the whole row grows
  to 44px (`--target-min`).

  **A `Card` whose direct child is a `NavList` tightens its padding to `--space-1`.** The 20px of
  `--card-pad` is content padding: it left the row highlight floating in the middle of a big box —
  88% of the width, text starting 65px from the edge. The panel gives almost nothing and the row
  gives the rest.

### Changed

- **`Badge` rewritten — it was one shape, one size and six colours.** Nothing that already uses it
  changed: `md` is still the historical size, `soft` is still the historical tone, and `children`
  is still the content. What it gained, read from the local sources of two of the references:

  `emphasis` (soft · outline · solid) · `size` (sm · md · lg) · `dot` · `leading`/`trailing`
  nodes · `image`/`imageAlt` · `count` with `max` (`99+`) and `showZero` · `anchor` on any of four
  corners, which turns it into the counter that rides on the corner of a child · `anchorShape`
  (`circle` pulls it 14% back, as in one of the references) · `invisible` · and a cutout ring in the surface
  colour, overridable with `--badge-ring`.

  Also exported: **`formatBadgeCount(count, max)`**, so the accessible name can say the same
  string the eye sees.

  **An anchored badge is `aria-hidden`** — the count belongs in the accessible name of the thing
  it decorates (`aria-label="Inbox, 4 unread messages"`). This is the documented pattern in every
  source read.

  All 36 combinations of variant × emphasis × theme were measured for text contrast; the lowest is
  **5.60:1** and `skin.spec` now gates it.

  No dismiss button: `DIRECTION.md` §3.6 reserves removable classification for `Tag`, and a
  handler would force `"use client"` on the pure-markup module. `Tag` does not exist yet.

### Added

- **`BottomNav`** — the bar an application's top-level navigation lives in on a phone. Aurea had
  `Topbar` and `Sidebar`, and both are desktop vocabulary; this was the structural gap measured in
  `CONSUMIDOR-1.md` (fora do repositório) §4.1 against a real consumer.

  It takes the **same `SidebarItem` type** as `Sidebar` — one list feeds the sidebar on a desktop
  and the bar on a phone, because two lists of one menu drift apart. A nested `items` is ignored:
  a bottom bar is flat. The container is a `<nav>` landmark and each item is a link with
  `aria-current="page"` on the current one; it is deliberately **not** a `tablist`, because a tab
  swaps a panel inside the page while a bottom bar changes page.

  The bar reserves room for the iPhone home indicator with `env(safe-area-inset-bottom)`, which
  only takes effect if **your** page declares `viewport-fit=cover` — without it the bar gets its
  normal spacing, so it degrades rather than breaks. Positioning is `sticky`, not `fixed`.

  New string key **`bottomNavLabel`** (`"Main"` / `"Principal"`) in `AureaStrings`. Anyone passing
  a complete custom dictionary must add it; `defaultStrings` and `ptBR` already carry it.

### Changed — 20/08/2026

- **`BottomNav` was rebuilt on two independent axes, and the four old variant names are now
  deprecated aliases.** A UI/UX audit of the component found the problem was structural, not
  cosmetic: `flat`, `surface`, `pill` and `dock` did not derive from one grammar — each said
  "this is the current page" in a different visual language, and two of them hid labels.

  The axes: **`variant`** says where the bar sits (`floating` | `edge`), and **`indicator`** says
  what shape marks the current item (`none` | `subtle` | `pill` | `circle` | `circle-raised` |
  `circle-bold` | `circle-outline`). The meaning never changes with the shape — current is always
  the brand gold. Everything else is shared: touch target, icon frame, typography, badge
  anchoring, safe area.

  **Every item now keeps its label, in every indicator.** `pill` used to hide the inactive ones
  and `dock` hid all of them; icon-only navigation only works when the symbols are unmistakable.

  **The measurements are researched, not invented:** the icon frame is `2rem` (32px), which is
  the Android design guideline's active-indicator height over a 24dp icon; the gap from icon to label is 4px,
  that guideline's own; the `circle-bold` circle is `3.5rem` (56px), the expanded indicator of its
  latest revision. The touch target stays on the item (`--control-h-lg`), against the iOS
  guideline's 44pt minimum.

  **The bar no longer paints a hover background.** It is phone chrome; a finger has no hover, and
  the grey shape it drew was the same shape the `subtle` indicator uses for "you are here".
  `:focus-visible` is untouched — that one is access, not decoration.

  `variant="flat" | "surface" | "pill" | "dock"` still work and map onto the pair.

- **The `AppShell` sidebar becomes a drawer below `lg` (1024px), not below `md` (768px).** Between
  768 and 1023 the fixed column used to squeeze the content instead of getting out of the way.
  The mechanism is unchanged — the same native popover, no new prop, no new component.

- **A floating sidebar no longer loses 32px to its own margins.** `--sidebar-width` names the
  PANEL; the shell's grid track now adds the two `--space-4` margins when the panel floats, and
  uses the raw token when it is flush. A 264px panel rendered 232px, and a 68px rail rendered
  36px — at 36px the card radius closes on both ends and the panel becomes a capsule.

- **`Tooltip` passes the child's own `id` through to the engine.** A trigger that already had an
  `id` diverged from the one Base UI registered, and the tooltip opened and closed in the same
  microtask. No public API changed.
---

## [0.3.0] — 2026-08-17

Everything below landed after `0.2.0` shipped to npm on 2026-08-12: **11 new components**
(`AccessGate`, `BlockEditor`, `Carousel`, `CommandPalette`, `ConfirmDialog`, `DataState`, `Form`,
`Gallery`, `Image`, `Prose`, `SortableList`), two new APIs that are not components
(`useAureaTheme()` and `screenStateToParams` / `screenStateFromParams`), a third token target
(`@aurea-uds/tokens/native`), and **three breaking changes**, each with its note below.

The change with the widest reach is not a component: **22 pieces of pure markup now render on the
server**, from the barrel and from the category subpaths alike. If you render for SEO, that is
weight you stop shipping without touching a line of your code.

Counts were measured against the published surface, not typed — see
[How this was measured](#how-this-was-measured) in the `0.2.0` section for the commands.

### Added

#### `BlockEditor` — the frame around content blocks, and nothing inside them

An editorial portal builds an article out of blocks — a heading, a paragraph, an image with a
caption — and today writes that scaffolding by hand, once per block type. `BlockEditor` is that
scaffolding: order (by dragging **and** by keyboard), a handle, an optional remove button, and the
slot where **your** editor goes.

**Aurea does not own the rich text, and that is the decision, not an omission.** There is no bold,
no italic, no bubble menu, no formatting toolbar. [ADR-0025](decisions/0025-editor-por-blocos-sem-motor.md)
has the four measurements behind it; the one that closed the door is security. A browser does not
sanitize pasted HTML, so whoever owns the editing surface owns the paste XSS — which is why
two established rich-text engines both treat `contenteditable` as a render target and never as the source of
truth. Aurea cannot decide what is safe to render inside your domain.

**No new dependency.** The reference library's editor is built on a third-party rich-text engine, with 17 dependencies, and 18
of its 39 exports are table controls — it is a single-document editor, not a block list, so the
anatomy this item needed was not in the reference the item itself pointed at. That is recorded
rather than quietly worked around.

Blocks are controlled — `blocks` plus `onReorder(from, to)` and an optional `onRemove(index)`.
Leave `onRemove` off and no remove button is rendered, because a button that cannot act is a focus
target that lies to whoever uses a keyboard. There is deliberately no insert affordance: adding a
block is appending to your own collection, and the reorder here carries it anywhere.

The keyboard protocol is the same one `SortableList` ships, and it is now literally the same code:
it was extracted into a shared `useReorder` when this component became its second owner. The DOM of
`SortableList` did not change — the pixel gate and the skin spec are what prove that.

#### `SortableList` — dragging, and the keyboard that lets it ship

The lock on this one is accessibility, not engineering: dragging needs a way that is not dragging,
the precedent set by the visual builder. So the keyboard path is not an extra here — it is the
reason the component may exist. **Space** picks an item up, **arrows** move it, **Space** drops it,
**Escape** puts it back where it started, and every step is announced in a polite live region.
Three things only show up once you build it: focus has to *follow* the item across its move or the
next arrow key moves its neighbour; arrows must do nothing while nothing is picked up, or the
component hijacks ordinary navigation; and without the announcements someone who cannot see the
list gets no confirmation at all.

**No new dependency.** The reference library's list and kanban are both built on a third-party drag-and-drop library, and adopting it would make
every consumer download it. Pointer events cover mouse, touch and pen in the same code — and that
choice is measured, not stylistic: HTML5 drag and drop fires on **no** touch device, which would
have left phones unable to reorder at all. The `touch-action: none` on the handle is the mandatory
other half of pointer capture; without it the browser scrolls the page instead of letting you drag,
and the skin spec asserts it.

The list is controlled — `items` plus `onReorder(from, to)` — and the keyboard and the pointer call
the same callback, so there is never more than one source of truth about the order.

#### `Prose` — the skin for long-form text, and not one line of parser

Measured first: the core had **no rule at all** for `h1`–`h6`, `blockquote`, `pre`, `code` or
`figcaption`, and the document body is 14px — interface size, not reading size. A CMS-rendered
article arrived unstyled.

`Prose` is one `<div>`; everything else is CSS. Bring your own Markdown renderer, because the
parser is yours and always was. Body text moves to `--text-base` with `--leading-relaxed` (a token
that existed and had no use anywhere), and the column stops growing at `--prose-measure`, 68ch by
default — a line you lose your place in is not a line.

**Every rule is scoped under `.prose`, and that is now a test rather than a promise.** This
repository has paid for the alternative once: five element-level table rules applied to every
`<table>` in the document, and the calendar was born 720px wide because of them, with no gate
seeing it — checks 15 and 18 compare classes, and an element selector has none. The skin spec now
renders a `<table>`, a `<blockquote>` and an `<h2>` as *siblings* of the prose and asserts they
stay exactly as the browser left them.

The prose table is deliberately not the data table: no 720px minimum, no uppercase header band, no
row hover. A three-column table inside an article is not a grid.

The typeface does **not** change. `--font-editorial` (IBM Plex Serif) ships and stays unused here:
serif body text is an appearance decision, and those go to the design system's owner with a before
and after, never into a component by default. Point `font-family` at the token if you want it.

`Prose` accepts `dangerouslySetInnerHTML` because it is a div and that is how CMS HTML arrives —
**sanitise it first.** Aurea styles the text; it cannot decide what is safe to render.

#### `Gallery` — what was a block became a part

The gallery already existed inside the `MediaLibrary` block, which is an archetype demo, not a
part: anyone who wanted it copied the block. This is the extraction, and it carries three measured
decisions out with it — the tile is a `<button>` (the core's `.card-interactive` has cursor and
hover and **no focus**, so a div with a pointer cursor never receives Tab), the chosen tile is
marked with `aria-current`, and the selection lives with the consumer, because library, detail and
player share one constant.

**Enlarging opens the `Dialog` this library already has** — focus trap, Escape and backdrop
included. No second floating surface was born for it, and the enlarged photo uses `fit="contain"`,
because cropping the picture someone asked to *see* is the opposite of the request.

Two defects the measurement caught and the tests now hold shut: a caption repeating the alt text
made screen readers announce it twice (`image-redundant-alt`), so a captioned thumbnail is
decorative inside the tile and the real alt names the enlarged image instead; and the selected
tile lost its capsule because `.gallery-tile` and `.is-selected` have equal specificity and ours
came later in the file — fixed by only clearing the background of tiles that are *not* selected,
rather than writing a second copy of the shared "selected" language.

A tile with nothing to do is not a button: without `onSelect` and without `zoom` the tiles render
as content, because an inert `<button>` is a focus stop that lies to anyone on a keyboard.

#### `Image` — the box is reserved before the bytes arrive

Layout shift, not convenience. The core already carried the lesson in the `--media-ar` comment: a
player with `preload=none` measures zero until the media arrives and the page jumps when it does.
Same physics for any content image.

`ratio="16/9"` reserves the box. Leave it off when you pass `width` and `height` and the browser
already knows — **and that case is why this component nearly shipped broken.** The first version
declared `aspect-ratio: var(--image-ratio, auto)` in the core, and the `auto` fallback overrides the
`auto <width> / <height>` the browser derives from the attributes: measured in a 400px box, an image
with `width={300} height={200}` and no `ratio` came out **400×0**. The rule written to prevent the
jump was producing it. The ratio now goes inline and only when it exists; there are assertions in
the skin spec and the unit tests against its return.

A broken `src` falls back to a box that keeps the same reserved space, the same surface and the
`alt` text under `role="img"` — closing the defect class the `Avatar` was measured with in July,
where a broken source showed the browser's torn-image glyph and threw the alt text away.

The loading marker has no state: the reserved box is painted in `--surface-3`, the same surface as
`.skeleton`, and the bitmap covers it. `render` swaps the `<img>` for your framework's optimised
one — ours keeps the skin and the box, yours keeps the CDN and the `srcset`.

#### `Carousel` — the scroll container is the engine

Four references, one engine: all four wrap the same third-party carousel library (one of them in all four of its
bases). Base UI has no carousel — measured: 46 modules, none of them one. Buying a
carousel engine for something the browser already does was not worth a new dependency, so this is a
native scroll container with `scroll-snap`: touch dragging with inertia, wheel, keyboard and the
snap itself all come from the platform. React only works out **which slide you are on**, which is
what lights the dot and disables the arrow at the end.

The CSS-only route was researched and rejected on dates, not taste: `::scroll-button()` and
`::scroll-marker()` are not Baseline — Chromium has them, Safari 26.6 was still landing and Firefox
is in development. A design system cannot ship a control that works in one browser.

**One component, not seven parts.** Each child is wrapped for you, so `role="group"`,
`aria-roledescription="slide"` and the label *"Slide 3 of 8"* are never the consumer's to maintain.
Props are `label`, `controls` and `indicators` — nothing else.

**How many slides show at once is CSS, not a prop:** `--carousel-slide` (default `100%`). That is
the references' `multiple` case with no API at all, in the same idiom as `--qr-size` and `--media-h`.

Two accessibility details that came from measuring rather than from any reference: the track is
`tabIndex={0}`, because scrollable content has to be reachable by keyboard (axe's
`scrollable-region-focusable`), and each dot is a **24×24** target with an 8px mark drawn in
`::before` — a row of 8px dots fails WCAG 2.2 AA (2.5.8).

Five new strings (`carouselLabel`, `carouselSlide`, `carouselOf`, `carouselPrev`, `carouselNext`).
No loop, no autoplay, no mouse-drag, no vertical axis — all declared limits, none of them measured
as needed by a real consumer.

#### `ConfirmDialog` — the decision that cannot be taken by accident

A `Dialog` closes when you click outside it. On a "this deletes it" that click becomes **"I
cancelled"** without anyone having decided, and the user never learns they answered. `ConfirmDialog`
is `role="alertdialog"`: measured in `@base-ui/react@1.6.0`, its root type is
`Omit<DialogRoot.Props, 'modal' | 'disablePointerDismissal' | …>` — the two props that would let a
click outside close it **do not exist**. It is a different role, not a configured `Dialog`.

Focus opens on the **safe** button, so a reflex Enter cancels. Two things guarantee it and both were
measured one at a time: DOM order (cancel comes first) and `initialFocus` — which earns its place by
holding the focus even when the two buttons are swapped, the kind of visual change someone makes
without thinking about the keyboard.

Eight props, not the nine composed parts of the references: `open`, `title`, `description`,
`confirmLabel`, `cancelLabel`, `destructive`, `onConfirm`, `onCancel`. `description` is a prop rather
than children because it is the node behind `aria-describedby` — only what goes through it is
announced.

Two new strings, `confirmCancel` and `confirmProceed`. No new surface in the core: it reuses
`.dialog` and adds `.dialog-confirm` for width and footer.

#### `CommandPalette` — the palette with the engine wired up

`CommandPaletteShell` stays exactly as it was, for anyone composing their own chrome; this is the
pair with the engine, following the `MediaPlayer`/`MediaPlayerShell` precedent already in the
library. Commands are **data** (`{id, label, icon?, kbd?, run}`), never children — a list kept as
children drifts out of sync with the filter.

Closing happens **before** the command runs, so a command that navigates does not leave the palette
floating over the new screen.

**No new dependency.** The market answer is a dedicated command-menu library, which is what one of the references wraps — but
`@base-ui/react` has `autocomplete`, and its `Input`, `List`, `Popup`, `Empty` and `Collection` are
literally the same modules `Combobox` already uses here. A second filtered-list engine was not worth
buying.

**Known limit, declared rather than hidden:** v1 does not group. `Autocomplete.Root` does not take
the grouped shape `Combobox.Root` takes, and giving each group its own slice of items overrides the
engine's filter — typing "the" returned all three commands. Between grouping and filtering,
filtering is the point of a palette.

#### `Form` — shows the error, does not decide what an error is

`errors`, keyed by the field's `name`, and `onSubmit` with the collected values. Aurea validates
nothing: no schema, no rules, no resolver, no field state. Validate wherever suits you — a schema on
the client, a server action, the API's answer — and hand the result over.

**No form library became a dependency, and none was needed.** The market pattern is
a form-state library plus a schema validator, which is exactly what one reference's form component exists to wrap — but marrying
it would force every project using Aurea to adopt it, including those already validating another
way. Meanwhile `@base-ui/react`, the engine Aurea has paid for since Phase 2, already types its
`Form.errors` as *"validation errors returned externally, typically after submission by a server or
a form action"*. The split was already the engine's.

`Field` gains an optional `name`. With it, the child becomes the form's control and receives
`aria-invalid` and the message id; without it, `Field` behaves exactly as before — the addition is
additive on purpose, because that component's semantics were paid for with an audit (`AUD-0001`).

#### `screenStateToParams` / `screenStateFromParams` — the URL format, beyond the grid

`gridStateToParams` covered one component. A real screen carries more that a link should keep: which
tab is open, which view mode, which item is in detail. Without a shared format each consumer invents
one per screen, and two screens of the same product end up with different URL vocabularies. Three
short keys join the grid's five: `tab`, `view`, `detail`.

**These do not manage the URL, and never will.** Managing means touching history, and the choice
between `push` and `replace` belongs to the consumer — registered here since F4, and getting it
wrong fills the back button with one entry per keystroke in a filter. If you want a manager,
use a URL query-state library; the market has settled on one. What lives here is the *format*, which
is what such a manager has no opinion about.

They import nothing, touch no `window`, and live in the module without the `"use client"` directive,
because they are called where the URL arrives — which on a server-components framework is the
server.

#### `useAureaTheme()` — the two axes Aurea puts on `<html>`, readable from React

Until now the theme lived only in `window.Aurea.setTheme`, which is vanilla: in React there was no
way to know the current theme without reaching into the DOM, so a theme button could not tell which
icon to draw. The hook returns `{theme, density, setTheme, setDensity, toggleTheme}`.

It reads the DOM through `useSyncExternalStore` instead of holding state, so whoever actually
changes the attribute is followed — a script in the `<head>`, `window.Aurea`, or a theme library.
`theme` is `null` while unknown, including on the server, because pretending to know it is what
produces a hydration mismatch.

**It persists nothing, on purpose.** Remembering a preference is the application's job.
An established theme library already does persistence, system
preference, cross-tab sync and the no-flash inline script, and it writes `data-theme` on `<html>` —
the same attribute Aurea reads, so they compose with no glue at all. What no theme library covers is
**density**, and that is what this hook is really for.

#### `DataState` — one region, four faces, and the fourth is the one everyone gets wrong

`loading`, `error` and `empty` replace the content. Every universal state — `stale`, `partial`,
`degraded`, `offline`, `waiting_*` — **does not**: the content stays on screen and the notice goes
above it. Showing old data without saying so is worse than showing none, and hiding what the reader
already had because it went stale takes away information they were using. Same decision `DataGrid`
already took, promoted to a component.

While loading, the region carries `aria-busy="true"` — what tells assistive technology to wait
instead of announcing half an update. `Skeleton` is already `aria-hidden`, so what speaks is the
region, not the rectangles. Every market source found on this pattern leaves that out.

`children` may be a function: in the loading face it is never called, so an expensive tree is not
rendered before its data exists. Aurea holds no data engine — no retry, no invalidate, nothing with
`query` in the name; you pass the state you already resolved.

#### `AccessGate` — hide the action, or show it inert with the reason

Aurea holds no rules, roles or policies: you pass `allowed` as an answer you already computed. What
the component carries is the choice people get wrong — `mode="hide"` removes the action (what
a permissions library does, and the right default when it would mean nothing to this user), `mode="disable"`
keeps it visible and inert (what an admin framework lets you pick, and the right call when they should
know it exists). In disable mode `reason` is **required by the type**: an action that says no
without saying why is worse than one that is simply absent.

**It is not security.** Hiding a button stops nobody from calling the API — the server is what
refuses. This only avoids offering what would be refused.

#### `aria-disabled` on `Button` now means inert, not just announced — ⚠ behaviour change

Passing `aria-disabled` used to reach the DOM and nothing else: the button announced itself as
disabled to a screen reader **and still ran its `onClick`**. It now blocks activation, which is the
same fix `AUD-0004` already applied to the link branch — the `<button>` had been left out.

If you were passing `aria-disabled` as decoration and relying on the click, the click stops. That is
the point: a control cannot say "disabled" and act.

Why it matters, measured on 2026-08-13: `disabled` removes the control from the tab order, so a
`Tooltip` explaining **why** an action is unavailable is never read by anyone using a keyboard — and
the `<span>` wrapper other libraries document fixes the pointer, not the keyboard (the span arrives
at `tabIndex -1`). `aria-disabled` keeps the control reachable, so the explanation reaches too. The
core's 12 `:hover:not(:disabled)` rules now exclude `[aria-disabled="true"]` as well, so an inert
button no longer lights up under the pointer.

The component that picks between the two ways is `AccessGate`, above — [ADR-0023](decisions/0023-o-portao-de-permissao-e-componente.md).

#### `@aurea-uds/tokens/native` — the same identity, in the shape React Native reads

A third target next to `/css` and `/json`: a JavaScript module of plain objects, in **dp** and
without a cascade, generated from the same DTCG file. Nothing is retyped by hand, and a gate fails
if the native target falls behind the CSS one.

The value that decided its shape is **colour**, and it was measured on the parser rather than
assumed ([ADR-0027](decisions/0027-a-cor-no-alvo-nativo.md)): React Native's `StyleSheet` refuses a
wide-gamut colour written as a string, so **hex is the only living path** — verified against
versions 0.81.5 and 0.87.0. Twenty of the 95 `oklch` values fall outside sRGB, and the brand yellow
shifts by ΔEok 0.0225 when clipped — right at the edge of perceptible, and only on a wide-gamut
screen, because in sRGB the browser clips it the same way (95 of 95, max 1/255 apart).

There is no native component library yet, and this subpath does not promise one.

### Changed

#### Pure markup renders on the **server**, from the barrel *and* from the category subpath

Twenty-two components do nothing that needs a browser — `Card` is a `<div>` with a class. They used
to arrive as client references anyway, because a `"use client"` directive contaminates the whole
module and everything in its import closure. Measured before deciding: importing `Card` pulled in
**9 modules and 118.5 KB**; `Prose`, also a `<div>`, cost 123.5 KB. The proof it was avoidable was
already in the package — `Accordion`, the same kind of component in a file that never had the
directive, cost **0.3 KB**.

Those 22 now live in a module with no directive ([ADR-0026](decisions/0026-marcacao-pura-e-de-servidor.md)),
so from `@aurea-uds/react` they render on the server and ship no JavaScript.

**And since 2026-08-17 that holds for `@aurea-uds/react/<category>` too.** Each category module is
now a directive-free showcase that re-exports the client half from a sibling; the public surface is
unchanged — the same 20 subpaths, the same names, the same exports, and nothing for you to edit.
Measured in a real RSC bundler (Next 16 + Turbopack): with the directive back in place the payload
carries a client reference, without it the same component arrives as markup.

**Nothing to do on your side.** If you render on the server for SEO, you stop paying for the parts
that never needed the browser — whichever import path you use.

#### Masking a field: `Input.formatOnBlur`, and `NumberField.format` / `locale` / `name`

No mask component, and the reason is researched rather than preferred. Three independent
measurements say the same thing: a **public-sector design system** ships its input mask with a recorded **WCAG 2.1 AA
failure** (recovering from an error is hard for lack of feedback); **the reference library dropped** masked
date fields because, while you edit, the typed text spills into the neighbouring sections — their repo
still carries a video recording that bad experience; and a live mask makes a screen reader
announce what was typed while the field shows what the mask allowed.

So Aurea ships the **moment**, not the format. `Input.formatOnBlur` normalises the value after
focus leaves — type and paste freely, and the field tidies up when you go. The format stays yours,
because plates and document numbers are country rules, not design-system knowledge.

Money needed no component at all: `NumberField` now forwards `format` (`Intl.NumberFormatOptions`),
`locale` and `name` to the engine, which formats **on blur** through the platform's `Intl`. That
replaces the currency library a consumer would otherwise install for this alone. The wrapper had
simply never passed the option through — the engine has supported it all along.

Both halves keep the value where it belongs: the formatted text **is** the input's own value, and
with `name` the number field renders a hidden input carrying the raw number, so a form submits
`1234.5` and never `R$ 1.234,50`.

### Fixed

#### A text link in the light theme failed WCAG AA, and had since the beginning

`a { color: var(--primary) }` puts the brand yellow on light surfaces at **1.68:1**, against the
4.5:1 that AA requires — measured on the generated page, not estimated. It had been latent forever:
no catalogue page had a link in running text until `Prose` arrived, and every componentised link
(`.btn-link`, the sidebar, the table of contents) already sets its own colour. The fix is not a new
decision — the formula, the theme guard and the reasoning were already written in this stylesheet
for `.btn-link-primary`: deepen the yellow with `--foreground`. It now measures **6.92:1**.

Scoped to `a:not([class])` on purpose, so it reaches exactly the link content writes and cannot
override a component that already solved its own colour. The pixel gate confirms it: **22 of 22
captures unchanged**.

Accessibility fixes from an external audit (SENTINELA cycle 1, 2026-08-12). Three of them change
public types, so they are listed as breaking even though every one of them fixes a control that was
unusable with a screen reader.

### ⚠ Breaking changes

#### 1. `Field` no longer renders a `<label>` wrapper, and `hint`/`error` left the name

At `0.2.0`, `Field` wrapped everything in one `<label>` — including `hint` and `error`. The
accessible name of `<Field label="E-mail" hint="We use it to sign in" error="Invalid address">` was
therefore **`"E-mail We use it to sign in Invalid address"`**, all three glued together, and the
description repeated what the name already said. Wrapping also produced `<label>` inside `<label>`
— invalid HTML — for `Switch`, `Checkbox` and `Radio`, which bring their own.

The wrapper is now a `<div class="field">`, and `Field` takes one of two shapes depending on the
child: a real `<label for>` when the child is a single labelable native element or a documented
Aurea control that forwards the association, or `role="group"` with `aria-labelledby` otherwise.
Arbitrary component wrappers are groups; assuming they forward `id` would recreate a label with no
target. A child already named by `label`, `aria-label` or `aria-labelledby` also stays inside a
named group instead of receiving a second label. `hint` and `error` are always description only,
via `aria-describedby`, and `error` also sets `aria-invalid` on the control.

**What breaks:** the `htmlFor` prop is gone from `FieldProps` (it had no effect once the wrapper
stopped being a `<label>`), the props type is now based on `HTMLAttributes<HTMLDivElement>`, and a
CSS selector written as `label.field` no longer matches. `id` now means *the id of the control*,
which is what `htmlFor` points at.

```diff
- <Field label="Quality">
-   <div className="row"><Range /><Input type="number" /></div>
- </Field>
+ <Field label="Quality">
+   <div className="row">
+     <Range aria-label="Quality" />
+     <Input type="number" aria-label="Quality, exact value" />
+   </div>
+ </Field>
```

A layout wrapper as the child makes `Field` a named group, and each control inside then needs its
own name — one label cannot name two controls.

#### 2. `Toggle` requires a name, and the type now enforces it

`ToggleProps` was an interface with `label?: string`, so `<Toggle icon="checkmark" />` compiled and
rendered a focusable button with no text, no `aria-label` and no accessible name at all. It is now a
union: either a non-boolean/non-nullish `children` value or `label` is required. A runtime guard also
catches blank labels, empty strings, arrays, Fragments and decorative-only elements, which the
type system cannot express as empty, and reports the same error for JavaScript consumers.

```diff
- <Toggle icon="checkmark" />
+ <Toggle icon="checkmark" label="Mark as done" />
```

#### 3. `Combobox` and `MultiCombobox` accept `aria-describedby` and `aria-invalid`

Additive in practice, but it is the counterpart of the `Field` change: both components destructure a
fixed prop list, so anything `Field` injected was dropped in silence and the input never received the
error state. They now forward both to the input, which is the focal node.

### Fixed

- **`Button`/`IconButton` with `href`**: a disabled or loading link kept the consumer's `onClick` and
  still ran the action on click. `<a>` has no `disabled`, so the component now suppresses activation.
  Enabled links are unaffected.
- **`MediaPlayer` in `kind="audio"`**: `onClick` was destructured out to be composed with play/pause
  in video mode and never re-attached for audio, so the callback the type promises silently vanished.
- **`FileInput` lost records after restoring a queue.** New ids always started from `f0`, and ids in
  `initialQueue` come from you — so restoring `f0` and then adding a file gave both the same id.
  Removing the new one removed the restored one too, `patch` updated both, and React warned about
  duplicate keys. New ids now skip everything already in use, including ids outside the `f<n>` shape.
- **`FileInput` items restored in an active state were inert.** `pending`, `uploading` and `paused`
  are normalised to `canceled` on restore: without the bytes the item is neither uploading nor able
  to, and it used to show Pause/Resume/Cancel buttons that did nothing while counting as in-flight,
  which held the receipt back indefinitely. If you persist the queue, expect an interrupted upload to
  come back as `canceled` rather than as whatever it was when the page closed.
- **`FileInput` leaked object URLs when a preview was replaced.** Only the remove path revoked; the
  single-file swap and the conflict "Replace" did not, so repeatedly replacing an image accumulated
  blobs in memory with one visible. Revocation moved to the one place every list change passes
  through, so all three paths are covered.
- **Package entry points now match the published surface.** `@aurea-uds/react/agents` was emitted
  but blocked by the exports map; it now resolves like every lightweight category. Calendar, Chart
  and DependencyGraph remain explicit optional-engine subpaths, and the README lists all six such
  modules instead of promising they are available from the barrel.
- **`@aurea-uds/tokens/css` now declares its CSS subpath to TypeScript.** The generated declaration
  ships with the CSS, so a bundler-mode consumer can resolve a tokens-only import without TS2882.
- **Validation and documentation drift are now gated.** The private-name scan prunes ignored trees
  before descending; current docs no longer advertise removed paths, closed debt or stale module
  counts; the distribution contract matches all public packages; and all eight version declarations
  must agree.
- **Catalog behavior now runs outside the Chromium-only pixel spec.** Breadcrumb, active navigation,
  sidebar icons and Preview/Code tabs moved to the cross-engine sweep, so Firefox/WebKit projects no
  longer skip behavior merely because its former file also contained screenshots.
- **A toast's `type` painted nothing.** `AureaToastType` has offered `info`, `success`, `warning`
  and `danger` from the start, and the viewport emitted `toast-<type>` — but the four rules did not
  exist in the stylesheet, so all four looked identical. They now use the same treatment `Alert` and
  `Banner` already use: a tinted border and the matching semantic background. No new value, no new
  token. If you were passing `type` and seeing no difference, that was this.
- **`DataList` pushed the page sideways on a narrow screen.** The term column was `max-content`,
  which never shrinks, so a long term dragged the whole document past the viewport — 179px of
  horizontal scroll at 320px, on a component published since `0.1.0`. The column can now shrink, and
  below 640px the list stacks into one column. Nothing moved on wide screens: the pixel baselines
  are unchanged.

---

## [0.2.0] — 2026-08-12

Everything below landed after `0.1.0` shipped to npm on 2026-07-31.
It is a large release: **27 new components**, **70 new exported names**, **39 new props** on
components that already existed — and **nothing was removed from the JavaScript API**.

**This shipped as `0.2.0`, not `1.0`.** Five breaking changes belong in a `0.x` minor, where
`^0.1.0` does not pick them up and updating stays a deliberate act with these notes in front of it.
The reasoning — including why holding them back was circular — is in
[ADR-0020](decisions/0020-a-proxima-versao-e-0-2-0-nao-1-0.md).

> **The headline, if you read one line:** the package now works in React Server Components. At
> `0.1.0` a single `import { Button } from "@aurea-uds/react"` inside a server component crashed
> the render, because no module carried the `"use client"` directive while the barrel re-exported
> React context. That is fixed, and there is a gate so it stays fixed.

### ⚠ Breaking changes

Five, and only one of them touches a TypeScript signature you are likely to be using.

#### 1. The core stylesheet no longer styles bare `<table>` elements

At `0.1.0`, `@aurea-uds/core/css` shipped five **unclassed** rules — `table`, `th`, `td`,
`tr:last-child td` and `tbody tr:hover`. They reached **every `<table>` in your document**, not
just Aurea's. A table you wrote yourself inherited our data-table look: the grey header band, the
uppercase heading, the letter-spacing, and `min-width: 720px`.

They are now scoped to `.table, .table-wrap table`. Unclassed element rules in the core went from
**14 to 9** (`a`, `body`, `button`, `html`, `img`, `input`, `select`, `svg`, `textarea` remain, and
those are the deliberate reset).

**What breaks:** a plain `<table>` of yours stops being styled by us. If you were relying on that
leak, add the class:

```diff
- <table>
+ <table class="table">
```

Aurea's own `Table` and `DataGrid` are unaffected — they always emitted `.table` and `.table-wrap`.
The pixel gate confirmed it: **zero change across every baseline** when the rules were scoped, which
is the proof that the rules only ever reached markup that already wanted them.

#### 2. `Avatar.size` is a scale, not a number — and the default is 4px smaller
**`InputGroupAddon.align` foi decomposto em `side` + `layout`.** O enum de quatro valores achatava
duas dimensões independentes — ordem lógica (`start`/`end`) e geometria (`inline`/`block`) — e
resolvia a ordem por `order:` no CSS. Como `order` reordena o desenho e não o documento, um adorno
com conteúdo focável podia aparecer antes do controle e ser tabulado depois: **WCAG 2.4.3, nível
A**. A correção é estrutural, não cosmética — `side` decide a posição no DOM (o `InputGroup`
coloca os filhos) e `layout` decide só a geometria. Ver a
[ADR-0048](decisions/0048-ordem-estrutural-e-geometria-sao-eixos-separados.md) e o `G-A11Y-06`.

A migração é mecânica, e um codemod a aplicou em todos os consumidores do repositório:

```diff
- <InputGroupAddon align="inline-start">…</InputGroupAddon>
+ <InputGroupAddon side="start" layout="inline">…</InputGroupAddon>
- <InputGroupAddon align="inline-end">…</InputGroupAddon>
+ <InputGroupAddon side="end" layout="inline">…</InputGroupAddon>
- <InputGroupAddon align="block-start">…</InputGroupAddon>
+ <InputGroupAddon side="start" layout="block">…</InputGroupAddon>
- <InputGroupAddon align="block-end">…</InputGroupAddon>
+ <InputGroupAddon side="end" layout="block">…</InputGroupAddon>
```

**`layout` aceita valor responsivo; `side` não, e é decisão.** Geometria pode mudar com o espaço;
sequência lógica é outra coisa. Se um dia houver caso medido para `side` responsivo, ele passa por
análise própria e por uma implementação que mude a estrutura real.

**Duas mudanças de comportamento acompanham, no `InputGroup`:** ele agora **ordena os próprios
filhos** por `side` (a ordem dentro de cada lado é preservada), e a quebra de linha deixou de vir
de `:has()` — o grupo sempre pode quebrar, e quem quebra é o adorno de largura total. Quem
dependia de o grupo nunca quebrar com adornos em linha continua servido: o controle passou a ter
base zero (`flex:1 1 0`) e encolhe em vez de empurrar.

---

**`InputGroupAddon.align` passou a usar os quatro valores lógicos.** Os dois de antes chamavam-se
`start` e `end` e queriam dizer, em segredo, `inline-start` e `inline-end`.

```diff
- <InputGroupAddon align="start">…</InputGroupAddon>
+ <InputGroupAddon align="inline-start">…</InputGroupAddon>
- <InputGroupAddon align="end">…</InputGroupAddon>
+ <InputGroupAddon align="inline-end">…</InputGroupAddon>
```

Por quê: com `block-start` e `block-end` entrando, manter os nomes curtos produziria o conjunto
`start | end | block-start | block-end`, em que dois valores declaram o eixo e dois o escondem — a
mesma doença do `ButtonVariant` que acabou de ser curada. E a Aurea escreve propriedade lógica em
todo o CSS; o nome do valor acompanha.

**`Avatar.size` e `AvatarGroup.size` deixaram de ser número.** Agora é a escala `sm | md | lg`,
com `md` como default.

```diff
- <Avatar fallback="VM" size={48} />
+ <Avatar fallback="VM" size="lg" />
```

`size?: number` became `size?: "sm" | "md" | "lg"`, defaulting to `"md"`.

**Why:** the number became an inline `style`, and inline wins over CSS — the `36px` the core
declared died, and anyone wanting another size wrote a raw pixel value that density never reached.
The scale reuses `--control-h-*`, so an avatar next to a same-sized button now aligns by
construction. Equivalences: `sm` = `--control-h-sm`, `md` = `--control-h-md`,
`lg` = `--control-h-lg`.

**Read this even if you never passed `size`:** the old default prop was `size={40}`, which rendered
a 40px avatar via inline style. The new default `"md"` renders `--control-h-md`, which is
`2.25rem` = **36px** at `comfortable` density. **A default `<Avatar />` gets 4px smaller.** In
`compact` and `spacious` it now follows density, which is the point. Vanilla consumers styling
`.avatar` directly see no change — the 36px is what the core always declared.

`AvatarGroup` also takes the scale, but it is **new in this release** and never shipped with a
numeric `size`, so there is nothing to migrate there.

#### 3. `QRCode.size` is a scale, not a number
**`Input.size`, `Select.size` e `SearchField.size` deixaram de ser o atributo HTML.** Agora são
a escala `sm | md | lg` do sistema, com `md` como default — a mesma escala do `Button`, do
`Avatar` e do `QRCode`. `Textarea` e `Combobox` ganharam a prop, e ali não havia atributo nativo
para tirar.

```diff
- <Input size={30} />
+ <Input style={{width: "30ch"}} />     {/* largura é CSS */}
+ <Input size="sm" />                   {/* degrau do sistema */}
```

Por quê: `size` no HTML é **número** — largura em caracteres no `<input>`, linhas visíveis no
`<select>` — e ninguém dimensiona campo assim há vinte anos; largura é CSS. Enquanto isso, cinco
fichas do registry anunciavam `sizes: ["sm","md","lg"]` e a capacidade **não existia**:
`.input,.textarea,.select` fixavam `--control-h-md` e não havia modificador nenhum. O nome
estava ocupado pelo atributo errado.

Medido em 21/08/2026 antes de trocar: **nenhum consumidor deste repositório** passava `size` a
estes cinco. A `<select size>` para lista de múltiplas linhas continua possível pelo `multiple`,
que é o caminho semântico.

Equivalências: `sm` = `--control-h-sm`, `md` = `--control-h-md`, `lg` = `--control-h-lg` — os
mesmos degraus do botão, de propósito: um campo `sm` e um botão `sm` na mesma linha medem igual
nas três densidades. `Textarea` é a exceção justificada e não recebe altura: o corpo dele é o
conteúdo, então o que escala é a caixa mínima.

**`QRCode.size` deixou de ser número.** Agora é `sm | md | lg` — `7.5rem`, `10rem` e `15rem`,
com a quiet zone incluída na medida. `md` são os `160px` de antes.

```diff
- <QRCode value="https://example.dev" size={160} />
+ <QRCode value="https://example.dev" />
- <QRCode value="https://example.dev" size={240} />
+ <QRCode value="https://example.dev" size="lg" />
```

`sm | md | lg` = `7.5rem`, `10rem`, `15rem`, quiet zone included in the measure. **`md` is the same
160px as before**, so the default renders identically.

QR size is a real rendering measure — a QR too small does not scan — so there is an **escape
valve**. Override `--qr-size` in CSS, the same path already documented for `--qr-module` and
`--qr-quiet`:

```css
.my-poster-qr { --qr-size: 28rem; }
```

#### 4. `SegmentedControl` is a `radiogroup`, not a group of toggle buttons

The props did not change — `items`, `value`, `onChange` and `label` are the same. What changed is
what it emits, and why: a single choice among a few options is a radio group, while `aria-pressed`
on several buttons describes independent toggles. Finding M20, decided in
[ADR-0016](decisions/0016-segmented-control-e-radiogroup.md).
- **O menu deixou de ter uma forma só de item.** Os três menus da Aurea (`DropdownMenu`,
  `ContextMenu`, `Menubar`) recebiam `items: Array<{label, onClick?, disabled?, leadingIcon?}>`, e
  essa forma fechada não expressava nada do que um menu real tem. Um menu "Ver" comum — item que
  alterna, opções mutuamente exclusivas, seção rotulada — era **impossível de escrever**, embora o
  motor por baixo servisse as cinco peças.

  `MenuEntry` é agora uma **união discriminada** por `kind`:

  | `kind` | o que é |
  |---|---|
  | *(omitido)* | item de ação — **a forma de sempre** |
  | `"link"` | um `<a href>` de verdade |
  | `"checkbox"` | item que alterna (`checked`/`defaultChecked`/`onCheckedChange`) |
  | `"radiogroup"` | opções mutuamente exclusivas, com rótulo de grupo |
  | `"submenu"` | submenu, que aninha a mesma união |
  | `"group"` | seção rotulada (o rótulo **não** é um item) |

  **Não há quebra:** `kind` é opcional no item de ação e `MenuItemDef` virou alias de
  `MenuActionDef`, então todo código existente continua compilando e renderizando igual.

  Duas escolhas de contrato que valem nota:

  - **`onCheckedChange` recebe só `(checked)`.** O motor chama com `(checked, detalhes)`; repassar
    o segundo argumento faria a assinatura pública da Aurea mudar junto com uma versão do Base UI.
  - **Link não tem `disabled`.** O HTML não desabilita âncora e o motor não aceita a prop — um
    destino indisponível é um item de ação desabilitado, não um link apagado.

  Ver o `G-API-02`.


- **`Tabs` escolhe entre ativar na seta e ativar no Enter.** `activateOnFocus` sempre existiu no
  motor e a Aurea o passava **fixo em `true`** — a escolha existia e não chegava a ninguém. A APG
  nomeia os dois padrões: automática quando o painel é barato, **manual** quando trocar de aba
  custa uma ida à rede, porque senão atravessar cinco abas por teclado dispara cinco
  carregamentos. O default continua `true`, byte por byte o que a Aurea já fazia. `loopFocus`
  entrou junto: é a mesma prop do mesmo `Tabs.List`, e o `Menubar` já expunha a dele.

- **`NumberField` ganhou uma alça de arrasto (`scrubbable`, `scrubDirection`).** Puxar a alça muda
  o valor, que é o que qualquer ferramenta de desenho faz num campo numérico e o que evita
  quarenta cliques no `+` num intervalo largo. **Opt-in, default `false`, e estritamente aditiva:**
  os dois botões, as setas e Home/End continuam intactos, e a alça é `aria-hidden` porque arrastar
  é gesto de ponteiro e não há equivalente de teclado a prometer. O eixo do arrasto sai como
  classe, não como `data-*`: o motor não publica a direção.

- **`Combobox` agrupa opções, e o vazio se escreve.** O de seleção única recebia só uma lista
  plana e mostrava uma frase fixa quando nada casava. Agora `items` aceita `ComboboxOptGroup[]` —
  a **mesma prop**, que é como o motor recebe grupo — e `empty` escreve o que aparece quando nada
  casa. O filtro do motor atravessa o agrupamento: digitar esconde item **dentro** do grupo e faz
  sumir o grupo que ficou sem candidato. `MultiCombobox` ganhou o mesmo `empty`.

  Com isso o `G-API-02` fecha nos **quatro** sítios de API. A quinta linha do cartão — o intervalo
  do `Calendar` — não era dele: ali a prop existe e o motor emite os três atributos; quem não
  pinta é a **pele**. Isso é desenho, e é o enunciado do `G-STATE-07`.

### Corrigido (contrato de API)

- **Sete callbacks entregavam um segundo argumento que a assinatura não declarava.** Todo callback
  de mudança do Base UI é chamado com `(valor, eventDetails)`, e a Aurea repassava o callback do
  consumidor **cru** ao motor em sete componentes: `NumberField`, `OTPField`, `Combobox`,
  `MultiCombobox`, `Collapsible`, `Toggle` e `ToggleGroup`. Em TypeScript o defeito é
  **invisível** — argumento a mais nunca é erro de tipo — então a assinatura era mentirosa sem que
  nada acusasse.

  O custo é acoplamento: quem escrevesse `onValueChange={(v, e) => …}` passava a depender do
  formato de evento de **uma versão** do Base UI, e a Aurea deixava de poder trocar de motor sem
  quebrar consumidor. Hoje um ajudante (`soOValor`) entrega **só o valor** nos sete.

  **Não é quebra de tipo**, e pode ser quebra de comportamento para quem tenha passado a usar o
  segundo argumento: ele nunca esteve na assinatura pública nem documentado, mas estava lá em
  tempo de execução. Se você o usava, o caminho é o `ref`/estado do seu próprio componente.


- **`Tabs` e `Menubar` ganharam `orientation`.** O `@base-ui/react` sempre entregou o eixo; a
  Aurea é que não passava adiante — a quinta e a sexta ocorrência da família *"o comportamento
  existe e não chega ao consumidor"*, que já tinha dado tema, densidade, scroll-spy e link de
  pular. Achado pela matriz do §13, que mostrou **onze** capacidades sem eixo de orientação.

  ```tsx
  <Tabs orientation="vertical" … />      {/* lista à esquerda, painel ao lado */}
  <Menubar orientation="vertical" … />   {/* e os menus abrem AO LADO, não por baixo */}
  ```

  Numa barra vertical o menu abrir para baixo o poria em cima do item seguinte da própria barra.
  Ele abre em `inline-end` — lógico e não `right`, para que em árabe abra sozinho para o outro
  lado. E, ao contrário do `ButtonGroup`, aqui o `aria-orientation` **sai**: lista de abas navega
  por seta, então anunciar é prometer teclado que existe.

  `Range` e `Accordion` **não** ganharam vertical: eles são `<input type=range>` e
  `<details>` nativos, e ali a vertical é construção, não exposição. Fica registrado como
  capacidade a decidir, no `G-AXIS-03`.

- **Três eixos de layout que faltavam em componente que já existia:** `Field` ganhou
  `orientation`, `ButtonGroup` ganhou `orientation`, e o `InputGroupAddon` ganhou alinhamento em
  **bloco** — a barra de ações acima ou abaixo do campo, dentro da mesma moldura.

  ```tsx
  <Field label="Time zone" orientation="horizontal">…</Field>   {/* linha de configurações */}
  <ButtonGroup orientation="vertical">…</ButtonGroup>
  <InputGroupAddon align="block-end">…</InputGroupAddon>        {/* caixa de composição */}
  ```

  Um grupo com adorno em bloco **troca o raio de pílula pelo raio de painel**: ele deixou de ser
  uma linha. Medido no navegador — com 999px numa caixa alta as laterais viram semicírculos do
  tamanho da caixa e o texto do campo colide com a curva.

  Não entrou a orientação responsiva do campo. Na referência ela depende de uma container query com
  contêiner nomeado, declarada por um componente de grupo de campos que a Aurea não tem — e sem esse componente
  "responsivo" só poderia significar viewport, que é a pergunta errada: quem aperta o campo é o
  cartão em volta, não a janela.

- **`TableOfContents` passou a marcar a seção em vista sozinho.** A ficha dele dizia *"marks the
  section in view"* desde sempre; o componente React recebia `current` por prop e **não observava
  nada** — e o gerador do catálogo nunca passava `current`. O comportamento existia duas vezes em
  vanilla (no `aurea.js` e, com outra faixa, na página de documentação) e zero vezes em React:
  quem instalava só `@aurea-uds/react` recebia um índice que nunca marcava nada.

  ```tsx
  <TableOfContents items={secoes} />              {/* agora acompanha a rolagem */}
  <TableOfContents items={secoes} current="x" />  {/* quem controla, continua controlando */}
  ```

  A régua não é nova: é a mesma do runtime vanilla — faixa estreita no alto da janela, e vence a
  **última** seção que a cruza, porque seção e subseção cruzam juntas e a específica é a que
  interessa. Sem `IntersectionObserver`, continua uma lista de links que funciona.

- **`AureaProvider` ganhou `theme` e `density`, e a biblioteca ganhou `useTheme` e `useDensity`.**
  Os dois eixos existiam no runtime vanilla (`window.Aurea.setTheme`, `toggleTheme`, `setDensity`)
  **desde sempre**, e o pacote React não tinha nenhum dos três. Quem instalava só
  `@aurea-uds/react` não podia trocar tema nem densidade — as duas coisas que o sistema chama de
  identidade — e o catálogo e a documentação resolviam o tema cada um por conta própria, já
  divergindo em marcação e em ARIA.

  ```tsx
  <AureaProvider defaultTheme="dark" defaultDensity="comfortable">…</AureaProvider>

  const {theme, toggleTheme} = useTheme();
  const {density, setDensity} = useDensity();
  ```

  Controlado e não-controlado, a mesma convenção do `Toggle` e do `ToggleGroup`. **Sem `theme`
  nem `defaultTheme`, o provider adota o que o `<html>` já traz** em vez de sobrescrever: o
  `data-theme` no markup existe para não haver piscada de tema ao carregar, e um provider que
  impusesse o próprio default na primeira pintura devolveria a piscada.

  `toggleTheme` mora no provider porque a inversão **é** a conta: um botão de tema não escolhe
  entre dois valores, ele inverte o atual. Deixar isso para o consumidor foi o que produziu duas
  implementações divergentes da mesma coisa neste repositório.

- **195 composições prontas, sobre 77 componentes.** Eram 76 sobre 13. A medição que reformulou
  o trabalho não foi a média (0,86 por componente contra 20,8 de uma das referências) e sim o **formato dela**:
  **77 dos 90 componentes tinham ZERO**. O alvo virou "nenhum componente em zero", que se
  verifica em vez de se estimar. Os 13 que seguem sem composição própria são os 6 hooks mais o
  `AureaProvider` — que não emitem marcação — e 6 primitivos medidos **dentro** das composições
  dos outros (`Icon` em 48.509 ocorrências, `Label` em 15.832, `Grid` em 421). `AspectRatio`,
  `Cluster` e `Separator` apareciam **só na própria página**, então eram buraco e não cobertura:
  ganharam arquivo.

- **`Alert` ganhou `icon` e `onDismiss`,** espelhando o `Banner`. E passou a desenhar o glifo da
  variante por padrão, como a referência congelada sempre fez — antes **a cor era o único sinal**
  do tipo de aviso, o que reprova WCAG 1.4.1.

  ```tsx
  <Alert variant="danger" title="Blocked" onDismiss={close}>…</Alert>   {/* error--filled */}
  <Alert variant="warning" icon="idea">…</Alert>                        {/* o consumidor troca */}
  ```

  O `Banner` **não** ganhou glifo automático, de propósito: ele não existe na referência congelada
  e um aviso de largura de página nem sempre quer um. A assimetria é decidida, não herdada.

### Corrigido (acessibilidade)

- **O `DataGrid` prometia teclado de grade e não tinha nenhum.** A ficha declarava `role: "grid"`,
  `apg: "grid"` e quatro setas; medidas no navegador, as quatro eram inertes — `<table>` puro, sem
  `onKeyDown` e sem `tabIndex` em célula nenhuma.

  Agora ele implementa a grade da **WAI-ARIA APG** de verdade: a grade inteira é **uma** parada de
  Tab (roving tabindex pelas células, cabeçalho incluído), as setas navegam célula a célula sem dar
  a volta, `Home`/`End` vão aos extremos da **linha** e `Control+Home`/`Control+End` aos da
  **grade**, `PageUp`/`PageDown` saltam 10 linhas, `Enter` e `F2` entram no widget da célula e
  `Escape` volta para ela. Dentro do widget o teclado é dele — a grade não intercepta.

  ⚠️ **Muda o número de paradas de Tab.** Uma grade de 5 linhas com seleção custava 12 paradas
  (cada botão de ordenar, cada checkbox) e passa a custar 1. Quem dependia de tabular direto para
  um checkbox agora chega nele por seta + `Enter`. É o modelo da APG, e é o que torna uma grade
  grande navegável.

  Duas mudanças acompanham:

  - **`role="grid"` no lugar de `role="table"`**, o que torna **`aria-selected` válido na linha** —
    antes a seleção era só `data-selected` (estilo), porque `aria-selected` é inválido em
    `role="table"`. O atributo só aparece quando a grade é `selectable`.
  - **A região de rolagem perdeu o `tabIndex={0}`**: ela existia para a rolagem ser alcançável, e
    agora há células focáveis dentro. Uma parada de Tab a menos, antes da grade.

  Nove das treze teclas são medidas em navegador (`apps/keyboard-probe` +
  `tests/visual/teclado-motor.spec.ts`) e as outras quatro têm teste de comportamento; o motivo de
  cada uma está na `keyboardNote` da ficha. Ver o `G-A11Y-07`.

- **`invalid` parava nos três controles de TEXTO.** A Aurea pintava o estado de validação em
  `.input`, `.textarea` e `.select` e em mais nada. Um checkbox obrigatório reprovado — *"aceite
  os termos"*, o caso de validação mais comum que existe num formulário — **não tinha estado
  visual nenhum**, e nem o radio, nem o switch, nem o `NumberField`, nem o `OTPField`, nem o
  `SearchField`, nem o `FileInput`, nem o campo dentro de um `InputGroup` ou de um
  `MultiCombobox`.

  Agora `invalid` vale para as **seis superfícies de campo** do sistema, e pelos dois caminhos que
  já existiam (`[aria-invalid="true"]` da aplicação e `:user-invalid` da plataforma). O alvo muda
  com o parentesco: o próprio controle quando ele tem a borda, o **irmão** que desenha quando o
  `<input>` é `opacity:0` (`.control-mark`, `.switch-track`), e o **ancestral** quando o filho abre
  mão da moldura (`.input-group`, `.combobox-multi`, `.dropzone`).

  ⚠️ **Muda a aparência** de checkbox, radio, switch, dropzone e campo com adorno **quando o
  controle está inválido** — antes não mudavam nada. Nenhum outro estado foi tocado.

  Duas consequências que valem nota:

  - **`FileInput` marca a rejeição.** Arquivo recusado por tipo ou tamanho agora põe
    `aria-invalid` no `<input type=file>` e liga o motivo por `aria-describedby` — uma descrição
    por rejeição. Antes o motivo existia só como texto solto: o componente sabia que o arquivo
    tinha sido recusado e **não marcava o campo**.
  - **Sete fichas do registry ganharam `invalid`** em `states` (`Checkbox`, `Radio`, `Switch`,
    `NumberField`, `OTPField`, `SearchField`, `FileInput`). O `error` do `FileInput` **fica** — é
    o upload que falhou, outro conceito.

  O estado é medido no navegador por `tests/visual/invalido.spec.ts`, que injeta o atributo no
  controle real das 328 páginas construídas e compara a aparência computada. Ver o `G-STATE-02`.

- **Todo link em prosa reprovava contraste no tema claro.** O core pintava
  `a { color: var(--primary) }`, e `--primary` é o amarelo da marca: **1,73:1** contra os 4,5:1
  que a WCAG 2.2 SC 1.4.3 pede. Desde sempre, e invisível porque o projeto se desenvolve no tema
  escuro (lá dá 10,34:1) e o catálogo repinta os próprios links.

  Nasceram **`--link` e `--link-hover`**. No escuro, `--link` referencia `{brand-yellow}` — a
  identidade é apontada, não copiada, e **nada muda de aparência no tema escuro**. No claro,
  `oklch(0.52 0.106 86.047)`: a mesma **matiz** da marca, com o maior croma que cabe no gamut sRGB
  e passa 4,5:1 nas três superfícies claras (5,02 · 5,55 · 4,66 medidos).

  ⚠️ **Muda a aparência do tema claro:** links passam de amarelo a âmbar escuro. `--brand-yellow`
  e `--primary` ficam intactos. É a
  [ADR-0044](decisions/0044-semantica-tem-precedencia-sobre-coincidencia-de-token.md) de novo —
  `--primary` é invariável entre temas porque é identidade, então não pode servir um papel
  semântico que precisa mudar com o tema.

- **Cinco fichas declaravam menos teclado do que o componente entrega.** Três eram elemento
  nativo (abaixo) e duas vêm do motor: `DropdownMenu` também abre com **ArrowUp** (foco no último
  item) e com **Space**, e `OTPField` também anda com **ArrowUp** e **Home**. Medido num navegador
  de verdade, com a aplicação montada — o catálogo é estático e teclado de motor é efeito.

- **Três fichas declaravam menos teclado do que o componente entrega.** `Range` dizia 4 teclas e o
  `<input type="range">` nativo entrega 8; `Select` dizia 2 e entrega 9; `Radio` dizia 3 e entrega
  5. A ficha é o contrato publicado: prometer menos produz gap falso em auditoria de
  acessibilidade — e autoriza trocar o elemento nativo por outra coisa sem ninguém notar o que
  se perdeu. Medido no navegador, não lido no APG: a medição **acrescentou** `ArrowLeft`/
  `ArrowRight` ao `Radio` e **impediu** acrescentar `Home`/`End`, que o padrão menciona e o
  navegador não faz.

### Corrigido

- **`LogStream` mostrava a mensagem numa coluna de 72px e nunca mostrava o nível.** O core desenha
  `.log-line` como uma grade de **três** trilhas — hora, nível, mensagem — e o componente emitia
  **dois** filhos, então a mensagem caía na trilha do nível. Medido no navegador em 22/08/2026:
  **72px** contra os **690px** da referência congelada. O nível ia numa classe (`log-warn`) que o
  core **não pinta** — e classe sem regra não quebra nada, ela some.

  O `Alert` tinha o mesmo defeito por outro caminho: o título caía na trilha do **ícone**.

  A regressão é pega por `tests/unit/grade-do-core.test.tsx`, que lê as trilhas do `aurea.css` e
  cobra do componente o mesmo número de células — mais a regra geral que teria pego `log-warn` no
  dia em que nasceu: **nenhuma classe emitida pelo React fica sem regra no core**.

- **`.log-level.info` recebeu `--info`** em vez do amarelo da marca. É a
  [ADR-0044](decisions/0044-semantica-tem-precedencia-sobre-coincidencia-de-token.md) aplicada:
  INFO num log e a cor primária da Aurea são duas intenções, e estavam indistinguíveis.

### Corrigido (acessibilidade)

- **`AppShell` passou a entregar o link de pular conteúdo.** WCAG 2.2 SC 2.4.1 (*Bypass Blocks*),
  **nível A** — o mais básico. Ele existia escrito à mão só na página de documentação; o core não
  tinha, o `AppShell` não tinha, e as 200 páginas do catálogo não tinham. A página de demonstração
  era acessível e o componente que o consumidor instala não era.

  Agora é o primeiro nó tabulável do shell e aponta para o `<main>`, que ganhou `tabindex="-1"`
  para o foco ir junto com o hash. O rótulo vem do dicionário (`skipToContent`), então traduz. Como
  o catálogo é montado com o `AppShell`, as 202 páginas ganharam o link no mesmo commit.

  Nada muda visualmente em repouso: o link fica fora da tela por transformação e aparece **no
  foco** — não por `display:none`, que o tiraria da tabulação, nem por `left:-9999px`, que faz a
  página rolar de lado ao focar.

- **Todo tom tem preenchimento próprio, e `warning` deixou de ser a cor da marca.** Duas mudanças
  de token que fecham o eixo de tom do botão.

  `appearance="solid"` com `tone="success"` entregava, até aqui, um botão de contorno — a Aurea
  não tinha o par cor+texto que um botão cheio exige, e rebaixava em silêncio. Agora existem
  `--success` + `--success-foreground` + `--success-hover`, e os mesmos três para `info` e
  `warning`, na mesma estrutura do `--destructive`: no escuro, preenchimento claro com texto
  escuro; no claro, preenchimento fundo com texto branco. Todos medidos — o pior contraste da
  matriz de 5 aparências × 6 tons, nos dois temas, é **4.54:1**.

  `success` e `info` **adotaram a cor que já estava no ar**, então nada que já usava esses tons
  mudou de pixel. O que mudou de propósito foi `warning`.

  ```diff
  - <Button appearance="solid" tone="success">Approve</Button>   {/* saía outline */}
  + <Button appearance="solid" tone="success">Approve</Button>   {/* sai preenchido */}
  + <Button appearance="solid" tone="warning">Revoke</Button>    {/* tom novo */}
  ```

- **`--warning-400` não é mais `var(--brand-yellow)`.** No tema escuro, a cor de aviso e a cor da
  marca eram **a mesma cor** — distância perceptual de `0.001`, quando os outros pares de tom da
  Aurea ficam em `0.19`. Um aviso idêntico ao botão primário não avisa.

  O valor novo foi escolhido por otimização: entre os que passam AA como texto sobre o fundo do
  tema, cabem no gamute sRGB e ficam na faixa de luminosidade que os outros tons já ocupam, é o
  que **maximiza a menor distância até a marca e até o destrutivo** — porque afastar de um
  aproxima do outro. Ficou em `oklch(0.72 0.175 60)` no escuro (distância `0.104` da marca,
  `0.115` do destrutivo) e `oklch(0.535 0.131 61)` no claro. `--brand-yellow` e `--primary` estão
  intactos; a família de aviso inteira (`-500`, `-800`, `-bg`) acompanhou.

  **Muda o pixel** de tudo que pinta aviso: `Badge`, `Status`, `Alert`, `Banner`, o nível `warn`
  do `LogStream` e a célula de aviso da matriz de saúde.

### Corrigido (acessibilidade)

- **`Button variant="primary-outline"` e `primary-ghost` reprovavam AA no tema claro.** O rótulo
  saía com `--primary` cru — amarelo-marca sobre fundo quase branco, **1.73:1** contra os 4.5:1
  que o WCAG 2.2 SC 1.4.3 exige; a borda do outline ficava no mesmo número, contra os 3:1 do SC
  1.4.11. O `link-primary` já tinha a correção de tema claro desde sempre; estas duas nasceram sem
  ela. Agora as três usam a mesma.

  Achado ao **medir** a matriz de tom inteira para verificar os tons novos — nenhum gate do
  projeto olhava para contraste. Passou a haver um: `tests/visual/tone-contrast.spec.ts` cobre as
  30 células nos dois temas, no navegador.

- **O botão ganhou o eixo `tone`, ao lado de `appearance` — e nenhum código existente muda.**
  `variant` era, na prática, dois eixos achatados num nome só: `primary` é preenchido+marca,
  `danger-outline` é contorno+destrutivo, `link-danger` é link+destrutivo. Dava para ver o
  achatamento na própria ordem das palavras — em `outline`/`ghost` o tom vem na frente, em
  `link` vem atrás.

  ```diff
  + <Button appearance="outline" tone="success">Approve</Button>   {/* célula nova */}
    <Button variant="danger-outline">Delete</Button>               {/* continua igual */}
  + <Button appearance="outline" tone="danger">Delete</Button>     {/* o MESMO botão */}
  ```

  **Os treze valores de `variant` continuam valendo, e continuam emitindo a mesma classe.**
  Quando o par (aparência, tom) já tinha nome próprio, é esse nome que sai — então o DOM é
  caractere por caractere o de antes e nenhuma captura de tela mudou. Um eixo sozinho modifica
  o par do atalho em vez de substituí-lo, que é o que permite `<IconButton tone="danger">`
  sem reescrever o default `ghost` do componente.

  **O que passou a existir:** `success` e `info` nas aparências `outline`, `ghost`, `link` e
  `nav`, e `brand`/`danger` em `nav` — nove células que nome nenhum alcançava. Os tons pintam a
  partir de `--success-400`/`--info-400`, que já são os tokens "esta cor, legível contra a
  superfície **deste** tema" usados pelo `Alert`.

  **O que deliberadamente não existe, e por quê.** `appearance="solid"` com `success`/`info` cai
  na aparência `outline` do mesmo tom: um botão preenchido precisa do par cor+texto que só
  `--destructive`, `--primary` e `--secondary` têm, e inventá-lo é decisão de paleta. E
  `warning` **não é** um tom de botão: medido, `--warning-400` no tema escuro é literalmente
  `var(--brand-yellow)`, a mesma cor de `--primary` — um aviso idêntico ao botão primário não
  avisa. As duas ausências estão declaradas na ficha, no teste e na página do catálogo.

- **A ficha do registry passou a declarar TODOS os eixos, não só `variants` e `sizes`.** O campo
  `axes` (`{prop: [valores]}`) cobre o resto, e o validador agora reprova qualquer prop de união
  literal que a ficha não declare. Ao generalizar apareceram **oito** eixos publicados que o
  contrato nunca declarou: `side` em `Popover`, `Tooltip`, `HoverCard` e `DropdownMenu`,
  `direction` no `AureaProvider`, `kind` no `MediaPlayer`, `titleAs` no `EmptyState`. O catálogo
  passou a mostrá-los na mesma linha de `Variants` e `Sizes`.

- **O registry passou a modelar HOOK, e os três públicos ganharam ficha e página.** `useToast`,
  `useAureaStrings` e `useSpriteUrl` existiam, funcionavam e não estavam declarados em lugar
  nenhum — o catálogo chegava a **citar** o toast para explicar o `Alert` ("an Alert stays put; a
  Toast would vanish") e não tinha para onde apontar.

  A ficha ganhou o eixo `kind` (`component` | `hook`), opcional e com `component` como padrão. O
  validador cobra ficha para todo hook público, como já cobrava para componente. E o catálogo diz
  a espécie: **Hooks › Feedback › useToast**, com selo próprio no índice.

- **`size` no `Checkbox`, no `Radio` e no `Switch`** — `sm | md | lg`, os mesmos degraus do resto
  da família. Uma linha de formulário com um campo `sm` e um checkbox de tamanho fixo ao lado
  desalinhava.

- **`InputGroup` e `InputGroupAddon`** — a caixa que parece um campo e segura o controle mais o
  que vem grudado nele: um glifo, um prefixo (`https://`), um sufixo (`@acme.dev`), um botão. A
  moldura é do grupo e o controle de dentro abre mão da dele, que é o que permite o adorno morar
  **dentro** da caixa em vez de flutuar sobre ela.

- **`primary-outline` e `primary-ghost` no `Button`** — e no `IconButton` e no `ToolbarButton`,
  que herdam o mesmo tipo. Eram as duas células vazias da matriz aparência × tom: o tom de marca
  existia em `solid` (`primary`) e em `link` (`link-primary`) e **não existia** em `outline` nem
  em `ghost`. Na prática, faltava o botão de ação secundária mais comum do mercado — contorno na
  cor da marca. Mesma receita do par `danger-*`, com o token do outro tom.

- **`PasswordField`, `Label` e `AspectRatio`.**

  - **`PasswordField`** é o campo de senha com mostrar/ocultar. O botão fica no fim do campo,
    aponta para ele com `aria-controls`, e **o rótulo muda com o estado** — é assim que o leitor
    de tela sabe o que o botão faz. Sem `aria-pressed`: com os dois, o anúncio fica duplicado
    ("Mostrar senha, não pressionado"), e nenhuma das duas referências faz isso.
  - **`Label`** é o rótulo avulso, para quem monta o próprio campo e não usa `Field`. Antes disso
    quem saía do `Field` escrevia um `<label>` cru e perdia a pele.
  - **`AspectRatio`** é a caixa de proporção fixa. Hoje é uma linha de CSS, e ainda assim é
    componente: sem ele cada consumidor reescreve o `padding-top: 56.25%` de 2015, ou esquece o
    `min-width: 0` que impede a caixa de estourar a coluna de um grid.

- **Dois textos novos em `AureaStrings`**: `passwordShow` e `passwordHide`, com tradução em `ptBR`.

- **`Separator`, `Collapsible` e `ToggleGroup`** — três capacidades que cinco das nove
  referências têm e a Aurea não tinha, todas com primitive no `@base-ui/react`, que já era
  dependência de runtime. Nenhuma dependência nova.

  - **`Separator`** é a linha de divisão do sistema, em qualquer eixo, com `role="separator"` e
    `aria-orientation`. Ela já existia duas vezes resolvida localmente — `.toolbar-sep` e
    `.menu-sep` —, e agora a cor e a espessura moram num lugar só.
  - **`Collapsible`** é **uma** seção controlada, e não um `Accordion` de um item: o `Accordion`
    é um conjunto sobre `<details>` nativo, que abre sem JS e guarda o próprio estado; aqui a
    aplicação é a dona do `open`.
  - **`ToggleGroup`** é vários `Toggle` com estado compartilhado, `multiple` opcional e seta
    andando por dentro do grupo. Não é o `SegmentedControl`, que é escolha única e obrigatória.

- **`Menubar`** — a fila de menus de aplicação (Arquivo, Editar, Ver). Não é uma `Toolbar` com
  `DropdownMenu` dentro, e a diferença não é de aparência: com um menu **aberto**, a seta lateral
  e o ponteiro passam para o menu vizinho sem fechar e reabrir. Isso é estado compartilhado entre
  os menus, e é o que o motor traz. Os itens são os mesmos dados dos outros menus daqui, então um
  item de menubar nunca diverge de um item de menu de contexto.

- **`Toggle` aceita `value`.** É o que identifica o toggle dentro de um `ToggleGroup`; solto, não
  muda nada.

- **`@aurea-uds/contracts` publica a superfície de API.**
  `import surface from "@aurea-uds/contracts/api-surface" with {type: "json"}` — todo componente
  que o `@aurea-uds/react` exporta, com suas props e, quando o tipo é união de literais, os
  valores que cada prop aceita. É **derivado**: o build lê a emissão de declaração do compilador,
  então herança, `Omit`, `Pick` e alias em cadeia são resolvidos por quem sabe resolvê-los.
  Serve para uma ferramenta responder "quais variantes este componente aceita?" sem varrer o
  nosso fonte nem confiar na nossa prosa.

- **A ficha de registry ganhou `variantProp` e `sizeProp`**, opcionais: dizem qual prop carrega a
  escala quando não é a de nome óbvio. O `Drawer` usa `side`.

### Corrigido

- **A Aurea escondia as próprias barras de rolagem.** `.sidebar` e `.toc` tinham
  `scrollbar-width: none` e `::-webkit-scrollbar { width: 0 }`. Região que rola sem barra visível
  não avisa que rola e não dá o que arrastar — era um controle removido, não uma escolha de
  estilo. Agora a barra aparece, fina e na cor do tema, em toda região do sistema que rola.

  Ela continua **nativa**: não há `<div>` fazendo de polegar, então a rolagem por clique no
  trilho e as preferências de acessibilidade do sistema continuam de pé. Dois caminhos, porque
  os dois são necessários — `scrollbar-color` só chegou ao Safari na 26.2 e `::-webkit-scrollbar`
  só chegou ao Firefox na 153.

- **`Checkbox`, `Radio` e `Switch` não acompanhavam a densidade.** A marca de seleção era `18px`
  cru e o trilho do switch `42×24px` cru — em `comfortable` casavam com o resto por coincidência,
  e em `compact` e `spacious` ficavam do mesmo tamanho enquanto a linha do formulário inteira
  mudava. As medidas agora saem da altura de controle: metade dela dá exatamente os 18px de antes
  em `comfortable`, então nada muda ali; o que muda é as outras duas densidades passarem a estar
  certas. O botão do switch também encolhe com o trilho — preso em 16px, ele vazaria de um trilho
  `compact`.

- **O `MessageComposer` sem ícone abria um vão de 40px antes do texto.** O invólucro antigo fixava
  o recuo do glifo de forma incondicional, e o ícone do composer é opcional — uma receita do
  catálogo usa exatamente assim. `SearchField`, `PasswordField` e `MessageComposer` passaram todos
  a usar o `InputGroup`, onde o espaço vem do adorno existir: sem adorno, sem espaço.

- **Validação nativa não pintava nada.** `required`, `type="email"` e `pattern` não davam estado
  visual nenhum: o campo só ficava vermelho se a aplicação passasse `error` à mão. Agora o core
  usa **`:user-invalid`**, que é a resposta da plataforma ao problema que as bibliotecas resolvem
  com um estado `touched` em JavaScript — o erro aparece depois de a pessoa mexer no campo e sair
  dele, e não antes do primeiro caractere. Vale também no exemplo vanilla, sem uma linha de JS.
  Suporte medido pelos dados do MDN: Chrome 119, Firefox 88, Safari 16.5.

- **`.select[aria-invalid]` não existia.** A regra tinha sido escrita para `input` e `textarea`, e
  o terceiro campo da mesma família ficou sem — um select marcado como inválido pela aplicação
  não mostrava nada.

- **Oito estados que o core desenhava e ficha nenhuma declarava.** O pior deles é
  `data-highlighted`: o core pinta `.menu-item[data-highlighted]` desde sempre, e o contrato
  negava que o estado existisse. Ele não é `hover` nem `focus` — é o item apontado pelo teclado
  enquanto o foco continua no campo, que é o caso normal de um combobox. Também entraram
  `dragging` no `FileInput`, `read`/`unread` no `NotificationCenter`, e o `orientation` do
  `Toolbar`, que não é estado: é eixo, e foi para `variants` com `variantProp`.

- **Quatro fichas de registry mentiam sobre a API que descrevem.** O `ToolbarButton` declarava
  uma variante `neutral` que não existe em `ButtonVariant` e escondia nove que existem; o
  `IconButton` escondia sete variantes e dois tamanhos — inclusive `primary` e `danger-ghost`,
  que o próprio repositório usa; o `Icon` não declarava tamanho nenhum; e o `Drawer` declarava
  `variants` numa prop chamada `side`. Passaram meses assim porque o gate que compara tipo com
  ficha lia o fonte com expressão regular e não enxergava união herdada. Agora ele lê a
  superfície de API acima e cobre `sizes` além de `variants`.

- **O `STATE.md` publicava 78 componentes onde o pacote tem 76**, contando dois contextos React
  como componentes. Saía também no bloco do README e no `manifest.json`.

- **`Sidebar` recebe a navegação como dado.** `items`, `current`, `collapsed` e `label`. Um
  formato de item cobre grupo e aninhamento; o item atual sai com `aria-current="page"`, que é
  também de onde vem a pele. `children` continua valendo e não é legado — é o caminho para quem
  monta a lista a partir de um roteador ou de um CMS.
- **`AppShell.sidebarCollapsed`**, controlado pelo consumidor: encolhe a coluna do grid para
  `--sidebar-rail`. O shell não decide quando recolher nem desenha o botão que recolhe.
- **Token `--sidebar-rail`** (`5.5rem`): a coluna da lateral recolhida.
- **`Sidebar`, `Topbar`, `Status` e `QRCode` saíram de `Draft`** e publicam contrato de `props`.
  Não há mais ficha em rascunho.

| | Before | After |
|---|---|---|
| Container | `role="group"` | `role="radiogroup"` |
| Option | `<button aria-pressed>` | `<button role="radio" aria-checked>` |
| Tab stops | one per option | one for the whole group |
| Arrow keys | nothing | move **and** select; plus `Home`/`End` |

What breaks in practice:

```diff
  /* your own CSS, if it keyed off the old attribute */
- .my-segmented button[aria-pressed="true"] { … }
+ .my-segmented button[aria-checked="true"] { … }
```

```diff
  // tests
- getByRole("button", {pressed: true})
+ getByRole("radio", {checked: true})
```

Styling by the `.active` class — which is what Aurea emits and documents — is unaffected. And
**no pixel changed**: the element is still `<button class="active">`.

#### 5. Fourteen classes were removed from the core stylesheet

Measured: **no component in the library emitted any of them.** They styled a hand-written
documentation page that no longer exists, and they were dead weight in every consumer's download.

`.accordion-item` · `.accordion-panel` · `.accordion-trigger` · `.copied` · `.doc-sidebar` ·
`.media-library-row` · `.mobile-nav-backdrop` · `.mobile-nav-close` · `.mobile-nav-toggle` ·
`.operational-grid` · `.overlay` · `.pattern-toolbar` · `.time-display` · `.universal-grid`

**What breaks:** if you hand-wrote markup using one of these names, it loses its styling. Note the
three accordion ones in particular — the `Accordion` component never used them. It emits
`.accordion` and `.accordion-content` on native `<details>` / `<summary>`, and that is unchanged.

### Added

#### React Server Components are supported

Twenty-one of the twenty-four modules now carry `"use client"`. Three deliberately do not: the
barrel (`index`), `disclosure` (pure markup), and a new `pure` module. That split is the whole point —
re-exporting a client component from a server module is the supported path, so
`import { Button } from "@aurea-uds/react"` inside a server component now works.

The directive is applied where a client API is actually used, so nothing is pushed to your client
bundle without cause. There is a gate (`validate.py` check 26) that fails **in both directions**: a
module that needs the directive and lacks it, and a module that carries one it does not need.

These are importable from a **server** component, because they live in the directive-free module:

- `cx`, `defaultStrings`, `ptBR`, `defaultSpriteUrl`, `AureaStrings`
- `gridStateToParams`, `gridStateFromParams`, `GridState` — URL state for `DataGrid`, exported from
  the **barrel** rather than the `./data-grid` subpath on purpose: in an RSC framework the server
  reads the URL, and the subpath carries the directive
- `universalStates`, `stateSeverity`, `UniversalState`

Also fixed as part of this: `@aurea-uds/core` and `@aurea-uds/fonts` now emit a `.d.ts` for their
`./css` subpath. `import "@aurea-uds/core/css"` used to fail with **TS2882** in any TypeScript
consumer under `moduleResolution: "bundler"` or `"node16"`.

#### 27 new components

Registry entries went from **65 to 92**. All declare a published `props` contract, and all are
`Ready`.

**AI & Agents (16)** — a new category, [ADR-0017](decisions/0017-categoria-ai-agents.md):

| Component | What it is |
|---|---|
| `AgentCard` | Who an agent is, what state it is in, and what it can do. |
| `AgentInspector` | The detail of one agent: configuration, tools, instructions. |
| `AgentStatus` | The state of an agent, in one fixed vocabulary. |
| `AutomationCard` | A rule that runs on its own: when this, then that — and a switch. |
| `CostMeter` | Spend against a ceiling, with the soft and hard limits kept apart. |
| `DependencyGraph` | Who depends on whom, on a canvas you can pan, zoom and build on. |
| `EventStream` | What happened, in order, live. |
| `HealthMatrix` | What is up, in a grid. |
| `HumanApproval` | The gate: what is about to happen, and a person's decision. |
| `InterAgentMessage` | A message from one agent to another, where the direction is the data. |
| `InvocationPanel` | One execution: what was asked, the steps, what came out. |
| `MemoryLedger` | What the agent stored, recalled or forgot — and where it came from. |
| `ModelUsage` | Consumption split by model: which one took how much. |
| `TaskQueue` | The work queue: what is waiting, what is running, what failed. |
| `ToolPermission` | What each tool may do, without asking again. |
| `TraceTimeline` | How long each step took, as a waterfall. |

**Everywhere else (11):**

| Component | Category | What it is |
|---|---|---|
| `Chart`, `ChartTooltip`, `ChartLegend` | Data Display | A sized, named surface hosting a Recharts chart in Aurea tokens, its tooltip, and its legend. |
| `Calendar` | Inputs | Month grid for picking a day, a range, or several days. |
| `NumberField` | Inputs | Numeric field with decrease and increase controls. |
| `OTPField` | Inputs | One box per character, for a verification code typed or pasted. |
| `AvatarGroup` | Identity | Overlapping stack of avatars, with a count for the ones that do not fit. |
| `HoverCard` | Overlays | Rich preview that opens on pointer rest, and whose content can be reached. |
| `Spinner` | Feedback | Indeterminate activity indicator for a wait with no known end. |
| `Stepper` | Navigation | Progress through numbered steps, for a task with a fixed order. |
| `Toggle` | Actions | Two-state button that stays pressed, for a setting you flip in place. |

#### Three new subpaths, three new optional peers

| Subpath | Optional peer | If you do not install it |
|---|---|---|
| `@aurea-uds/react/chart` | `recharts@^3.10.1` | `Chart`, `ChartTooltip`, `ChartLegend` are unavailable |
| `@aurea-uds/react/calendar` | `react-day-picker@^10.0.1` | `Calendar` is unavailable |
| `@aurea-uds/react/graph` | `@xyflow/react@^12.11.2` | `DependencyGraph` is unavailable |

They are **optional** peers and live behind subpaths, so importing from the barrel never pulls a
charting, calendar or graph engine into your bundle. `@base-ui/react` remains the only runtime
dependency, unchanged at `^1.6.0`.

#### `DataGrid` grew from a demo table into a server-backed grid

27 new props. Sorting, filtering, pagination and selection kept their internal-state default, so
**no existing call changed**.

- **Controlled mode:** `sorting` / `onSortingChange`, `globalFilter` / `onGlobalFilterChange`,
  `page` / `onPageChange`, `rowSelection` / `onRowSelectionChange`. `page` is **1-based**, matching
  our `Pagination`.
- **Server-side data:** `manualSorting`, `manualFiltering`, `manualPagination`, `rowCount`.
- **Per-column and faceted filtering:** `filters`, `columnFilters` / `onColumnFiltersChange`. The
  filter row is part of the header, so each control is aligned with its column by construction.
- **Bulk actions:** `bulkActions` — a `Toolbar`, with arrow-key navigation, and zero new CSS.
- **Sticky header:** `stickyHeader`. Height ceiling is `--datagrid-max-h` in CSS, not a prop.
- **Hideable and resizable columns:** `hideableColumns`, `columnVisibility` /
  `onColumnVisibilityChange`, `resizableColumns`, `columnSizing` / `onColumnSizingChange`. Both are
  serialisable maps, so you decide where they persist. The resize handle responds to **arrow keys**.
- **States:** `state`, `stateMessage`. `loading` does **not** blank the rows you are already
  reading; `error` announces via `role="alert"`, the others via `role="status"`.
- **Row detail panel:** `renderDetail`, `detailRowId` / `onDetailRowIdChange`. The trigger is a
  button per row, not a clickable row.
- **Export:** `onExport`. The label states the scope; selection beats filter, filter beats
  everything. The grid does not generate the file — format, encoding and transport are yours.
- **URL state:** `gridStateToParams` / `gridStateFromParams` from the barrel. They are the format
  and nothing more; the grid never writes to the URL, because only you know whether a change is a
  `push` or a `replace`.

#### Universal states

Seven conditions that every application used to reinvent, now named once and applied consistently:
`waiting_user`, `waiting_approval`, `waiting_dependency`, `offline`, `stale`, `partial`,
`degraded`. [ADR-0018](decisions/0018-estados-universais-sao-um-eixo-a-parte.md).

- A `state` prop, with the same name and the same vocabulary, on `Status`, `Alert`, `Banner`,
  `EmptyState` and `DataGrid`. It marks `data-state` in the DOM.
- `universalStates`, `stateSeverity` and the `UniversalState` union are exported from the barrel and
  readable from a server component.
- `state` is its own **axis**, not a `variant` value: `variant` is severity, `state` is condition.
  Merging them would put "stale" next to "danger" and force you to pick one.
- **No new token and no new CSS** — the sense is carried by text, and none of the seven reaches
  `danger`, because in all seven the screen still works.

#### `FileInput` became a transfer queue

- New public type `FileQueueItem` — `id`, `name`, `bytes`, `status`, `progress`, and optional
  `restored`, `checksum`, `finishedAt`.
- New props `initialQueue`, `onQueueChange`, `preview`, `checksum`.
- `UploadContext` now includes `resumeFrom`, so **pausing is no longer cancelling** — your upload
  function is told where to resume.
- `UploadFn` may now resolve with `{checksum?: string}`; the component compares it against the one
  it computed locally. Returning `void` is still valid, so existing upload functions keep working.

#### Layout, shell and provider

- **`AureaProvider.portalContainer`** — where every popup in the library mounts: dialog, drawer,
  tooltip, popover, hover card, both menus, the notification panel, both combobox lists and the
  toasts. Without it nothing changes (the portal goes to `document.body`, which is what lets it
  stack and position without inheriting `overflow` or `transform`). Point it at a node inside one of
  your landmarks when you need popup content to satisfy "all content in a landmark".

  ```jsx
  const [anchor, setAnchor] = useState(null);
  <AureaProvider portalContainer={anchor}>
    <main>{…}<div ref={setAnchor} /></main>
  </AureaProvider>
  ```

- **`Sidebar` takes navigation as data:** `items`, `current`, `collapsed`, `label`. One item shape
  covers groups and nesting — with `items` and no `href` it is a group, with both it is a parent
  with a sublist. The current item gets `aria-current="page"`, which is also where its styling comes
  from. `children` still works and is not legacy — it is the path for building the list from a
  router or a CMS.
- **`AppShell.sidebarCollapsed`**, controlled by you: collapses the grid column to
  `--sidebar-rail`. The shell decides neither when to collapse nor what the collapse button looks
  like.
- **`Sidebar`, `Topbar`, `Status` and `QRCode` left `Draft`** and publish a `props` contract. No
  component is in draft any more.

#### CSS escape valves

Seven custom properties you can set to tune a component. All are read **with a fallback**, so every
default is exactly what it was before the valve existed — setting nothing changes nothing.

| Property | Default | Tunes |
|---|---|---|
| `--datagrid-max-h` | `60vh` | height ceiling of a `stickyHeader` grid |
| `--datagrid-detail-w` | `20rem` | width of the row detail panel |
| `--chart-h` | `220px` | height of the `Chart` surface |
| `--log-h` | `240px` | height of the `LogStream` box |
| `--media-h` | `360px` | height of the media player |
| `--media-ar` | `16/9` | its aspect ratio — `auto` is only safe together with `--media-h` |
| `--qr-size` | `10rem` | size of the QR, quiet zone included |

`--media-ar` exists for **CLS**, not decoration: without a fixed ratio, a player with
`preload="none"` measures zero until the media arrives and the page jumps.

#### Tokens

- One new token, `--sidebar-rail` (`5.5rem`): the width of the collapsed sidebar column.
- **`$description` went from 19 to 90** of the 175 distinct names — every `theme` and `density`
  token now says when to use it. `base` was left out on purpose: those are primitives where the name
  *is* the description, and a mandatory sentence would be filler. Filler reads as contract, which is
  worse than absence. Gate: `validate.py` check 27.
- **No token was removed and no existing token changed value.** 261 declarations, 175 distinct
  names.

### Changed

- **`AppShell` collapses to one column at 767px instead of 820px.** The legacy breakpoint was
  retired for the standard scale. Between 768px and 820px the sidebar column now stays.
- **`MediaPlayer` compacts by its own width, not the viewport's.** The `400px` media query became a
  `@container` query. A player in a 400px side panel inside a 1920px window is exactly as cramped as
  one in a 400px window, and the viewport query never saw it.
- **`Sidebar` emits list semantics** — `role="list"` and `role="listitem"` — when given `items`.
- **The `CodeBlock` `<pre>` is focusable** (`tabIndex`). It is an `overflow: auto` box, so code
  wider than the container used to be unreachable by keyboard.
- **`Icon` inside `AvatarGroup` and similar wrappers is `aria-hidden`**, with the accessible name on
  the group.

### Fixed

- **`Progress` announced the wrong number.** `aria-valuenow` reported the raw `value` while the bar
  clamped to 0–100 — so `value={150}` announced `150` against `aria-valuemax={100}`. It now
  announces the clamped percentage. The signature is unchanged. Its registry entry also stopped
  promising an indeterminate mode, which never existed.
- **`LogStream` put the message in the wrong column, and `level` painted nothing.** The skin is
  three columns (time | level | text) and the component emitted **two**, so the text landed in the
  72px level column. Separately, `level` wrote `log-${level}` on the container while the core styled
  `.log-level.error` on an inner element. Both fixed at the root. Neither boundary gate saw it: one
  reads only literal class names and `log-${level}` is a template, the other treated the class as
  producible through the same prefix.
- **The navigation drawer could not be reached by keyboard in WebKit.** The shell trusted the native
  popover entirely for focus. Measured in Safari: opening the drawer left focus on `<body>`, and
  none of eight `Tab` presses entered it. The shell now moves focus to the first item on open and
  returns it to the trigger on close, identically in all three engines. Declared limit: the drawer
  is **not modal**, so `Tab` can leave it in WebKit — that is a decision, not a defect
  ([ADR-0019](decisions/0019-tres-motores-pixel-em-um-e-o-foco-da-gaveta.md), Decision 3).
- **`import "@aurea-uds/core/css"` failed type-checking** with TS2882. Both `core` and `fonts` now
  declare a `types` condition for their `./css` subpath.
- **`ToolbarGroup` used a raw `4px` gap** where `4px` *is* `--space-1`, so its spacing ignored
  density. It now follows the root.

### Removed

- The 14 core classes listed under **Breaking changes #5**, and the 5 unclassed table rules under
  **#1**.
- Six legacy breakpoints outside the standard scale (`1366`, `821`, `820`, `800`, `640`, `400`).
  Four served a documentation page that no longer exists, one was already unused, and `400` became
  the `@container` query described under **Changed**.
- Nothing was removed from the JavaScript API. Zero exports, zero props.

### How this was measured

`0.1.0` was published at commit `a0dd056` (2026-07-31 08:32). Every number above comes from
comparing that commit with `HEAD`:

```bash
# components: 65 -> 92, and which 27 are new (manifest.json is generated, gated by check 20)
git show a0dd056:manifest.json
# exported names: 106 -> 176, and that none was removed
git diff a0dd056..HEAD -- packages/react/src/
# props on pre-existing components: 39 new, 0 removed (function signatures, not registry entries —
# an entry that gained `props` in Part E documents a prop that already existed)
git diff a0dd056..HEAD -- packages/react/src/ packages/contracts/registry/
# unclassed element rules in the core: 14 -> 9; classes: 260 -> 378; 73,066 -> 112,040 bytes
git diff a0dd056..HEAD -- packages/core/src/aurea.css
# tokens: +1 name, 0 removed, 0 values changed, 19 -> 90 descriptions
git diff a0dd056..HEAD -- packages/tokens/src/aurea.tokens.json
# subpaths, peers, and the ./css types condition
git diff a0dd056..HEAD -- packages/*/package.json
```

Two things this list deliberately does **not** claim. Comment text was stripped before extracting
class and property names — the first pass counted prose as code, which is the same defect checks 12
and 23 exist to catch. And prop changes were read from function signatures rather than registry
entries, because 43 entries gained a `props` array during this cycle for props that already
existed; counting those as new API would have inflated this file substantially.

`validate.py` **check 31** now fails if a component enters the library without being named here.
Its declared limit is written into `scripts/released-surface.json`: it gates components, not props,
tokens, subpaths or removed classes.

---

## [0.1.0] — 2026-07-31

First public release of all six packages: `@aurea-uds/tokens`, `@aurea-uds/core`,
`@aurea-uds/icons`, `@aurea-uds/fonts`, `@aurea-uds/react` and `@aurea-uds/contracts`.

Numbering starts at `0.1.0` rather than the `1.7.0` inherited from the originating kit — the
reasoning is in [ADR-0014](decisions/0014-primeira-versao-publica-0-1-0.md), along with the written
condition for leaving `0.x`.
