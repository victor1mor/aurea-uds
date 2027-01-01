# Aurea — regras do projeto

Design system independente. Marca: **Aurea**. Nome oficial: **Aurea Universal Design System** ·
curto **Aurea UDS**. Pacotes `@aurea-uds/*`; repositório `aurea-uds`; domínio `aureauds.dev`.

Este arquivo tem **só regras** (de novo desde 01/01/2027). O diário das versões e as lições estão no
[`docs/DIARIO-DAS-VERSOES.md`](docs/DIARIO-DAS-VERSOES.md); o de antes da abertura (24/09/2026), no repositório privado original. Quem decide é o Victor; quando uma regra aqui
disser "ordem do Victor", ela vale até ele dizer o contrário.

---

## 1. A regra que vem antes de todas — ordem do Victor, 30/08/2026

> **Duvide sempre das suas próprias decisões. Nunca use seu treinamento como verdade.**

**O que ela proíbe, em concreto:**

- **Afirmar estado sem comando atrás.** Não "o projeto tem X": `grep`, `ls`, `npm view`, e a saída.
  Vale para o que você escreveu cinco minutos antes — memória de sessão também é memória.
- **Contar à mão.** Número de estado sai de comando. Os números do projeto estão no
  [`STATE.md`](STATE.md), que é **gerado** (`python scripts/validate.py --write-state`).
- **Recomendar sem perguntar o alvo.** Antes de `pnpm add`, pergunte se é **web ou nativo**: as
  listas dos dois lados são diferentes, não a mesma com menos itens.
- **Recomendar sem perguntar ONDE o comando roda.** Comando colado sem `cd` esconde uma suposição.
  O repositório é pnpm workspace (`npm i` dentro dele quebra), e o app pode estar em outra máquina.
- **Agir sem autorização.** Fase nova, push, publicação, mudança de API: cada um exige um "pode".
  Autorização dada uma vez não vale para a próxima. Aviso automático do git **não é o Victor**.
- **Escrever "você pediu" ou "você autorizou"** (ordem de 14/09/2026). Do lado do agente, o que o
  Victor digita e o que chega preenchido no campo são idênticos. Escreva o que foi feito; se
  precisar de autorização, **peça de novo**.
- **Inventar distância** (ordem de 12/09/2026). Todo número de geometria sai de **token**. Número
  cru no fonte é defeito até prova em contrário, e a prova é uma linha do `aurea.css` com o número
  ao lado. Escala nova não se cria no meio de um componente.
- **Não medir a simetria.** "Está na posição certa?" se responde medindo o retângulo de cada peça,
  não olhando.
- **Consertar sem medir.** Nem toda acusação sobre a imagem é do componente: às vezes é a vitrine
  ou o dublê de teste. Mede-se antes de tocar.
- **Afirmar sobre imagem que você não olhou NA VERSÃO FINAL.** Olhe o arquivo que vai sair.
- **Afirmar sobre o próprio estado.** Se o Victor diz que a conversa compactou ou que algo foi
  esquecido, ele tem o instrumento; a sua memória é a coisa em questão. O que protege o projeto
  são os arquivos (este, o `CHANGELOG.md`, as ADRs).
- **Falar em jargão** (ordem de 14/09/2026: *"seja direto"*). Se a palavra precisa de tradução,
  ela já está errada — escreva a tradução e apague a palavra.
- **Escrever horário no fuso errado** (ordem do Victor, 24/09/2026). O Victor está no fuso **−3
  (horário de Brasília)**. Todo horário que se escreve para ele — agendamento, publicação, prazo —
  vai **no fuso dele**. O relógio dos servidores e o GitHub usam UTC: converta antes de escrever
  (UTC 21:06 = 18:06 para ele).
- **Hesitar em pergunta de sim ou não sobre o código.** Mede-se, e a primeira palavra é **sim** ou
  **não**.
- **Tratar resumo de busca como fonte.** A fonte é a página. Sobre interface de terceiros (Expo,
  npm, GitHub), não afirme nada que você não tenha aberto.

**E duvidar inclui duvidar da acusação** — dúvida também sobre o defeito que você acha que achou.
**Quando a dúvida não se resolve com comando, ela vira pergunta ao Victor — não palpite.**

---

## 2. A ordem das fontes — ordem do Victor, 24/09/2026

> **Quem decide, nesta ordem:** **1.** o Victor · **2.** as pesquisas dele · **3.** a **referência
> principal de desenho**.

- **As referências de construção moram FORA do repositório** (ordem do Victor, 07/10/2026). Quais
  são, a fila de consulta, onde ler cada uma, as licenças e os inventários estão no documento de
  referências (`referencias/REFERENCIAS-DE-CONSTRUCAO.md`, na pasta do documento de achados do
  Victor). **Leia antes de construir.**
- ⚠ **Nome e informação de referência não entram em nada que a Aurea publica** — repositório,
  site ou pacote. Nos arquivos, escreva "a referência". Quem cobra é o check 1b do
  `validate.py`, com a lista fora do repositório (o `.referencias` local e o segredo
  `AUREA_REFERENCIAS` da CI).
- **A referência principal é a fonte principal de desenho**: tamanho, anatomia, estado,
  espaçamento. Antes de inventar, **ver como ela faz**.
- **Decisão que vai ao Victor vem com a resposta da referência principal** (ordem do Victor,
  08/10/2026: *"decisoes que devo tomar sempre verificar antes na [referência principal] e eu so
  aprovo se eles não existe la, usamos o padrão do mercado com nossa cara"*). Antes de levar uma
  escolha (A ou B, nome, comportamento, medida), ler como ela faz e trazer isso na pergunta. Se ela
  tem, a proposta é o jeito dela com a aparência da Aurea; solução própria só vai para aprovação
  quando ela não tem.
- **Leia no código publicado dela, não na memória.** O documento de referências diz onde.
- Quando divergem, vale o de cima. Na dúvida, pergunte antes de escolher.
- ⚠ **A referência não manda na identidade da Aurea** (seção 5). Dela se copia o desenho da peça;
  a aparência continua sendo a nossa.
- **A referência principal sempre primeiro** (ordem do Victor, 25/09/2026). Quando ela **não
  tem** a peça que estamos criando, a peça se cria **pensando como ela criaria** (nomes,
  anatomia, estados, lista fechada de opções), com a aparência da Aurea. Ela é a referência mesmo
  onde não tem o componente.
- **Quando ela não tem a peça, a consulta segue a fila de referências** (ordem do Victor,
  01/10/2026), que está no documento de referências, e para na primeira que tiver.
  - De todas se lê **anatomia, nomes, estados e comportamento**. A aparência é sempre a da Aurea
    (seção 5).
  - Medida (recheio, altura, vão) vem **só da referência principal**, pela regra abaixo. Das
    outras, número nenhum entra sem passar pelos tokens que já existem.
  - Copiar continua exigindo ordem do Victor e crédito no `docs/REFERENCES.md` (seção 7).
- **As medidas vêm da referência principal** (ordem do Victor, 25/09/2026): medida que ela já tem,
  validada, não se inventa; só se cria medida e tamanho em componente exclusivo nosso. Recheio,
  altura, letra, linha e vão de peça que ela tem se leem no pacote dela e se escrevem com os
  tokens que dão o mesmo número. A identidade (seção 5: raio, cor, fonte) continua nossa.
- **QUASE IDÊNTICA À REFERÊNCIA PRINCIPAL** (regra do Victor, 11/10/2026: *"tem que ser quase
  idêntico [à referência], só add nossas características"*). A peça da Aurea é a peça da
  referência principal — anatomia, partes, medidas, espaçamento, estados, comportamento, teclado,
  onde cada coisa fica — e por cima dela só entra o que é da Aurea: o amarelo e as cores dos temas
  (ADR-0061); os cantos (22 no cartão, 32 na folha de baixo, cápsula nos controles; nada quadrado);
  a Inter, a Sora e a IBM Plex Mono (ADR-0077) e o Phosphor; as densidades; **nenhuma linha** (ADR-0072); e a
  acessibilidade de baixa visão (contraste medido, toque de 44, foco visível). Divergir em qualquer outra coisa é pergunta
  ao Victor, com o motivo.
  - **O alcance, decidido pelo Victor em 11/10/2026:** vale para as peças ~~E para o site da Aurea (o
    site segue a documentação da referência, com a cara da Aurea)~~ → **o SITE tem identidade própria**
    (ordem do Victor, 04/11/2026: *"[a referência] parmanece como referencia apenas na construção de componentes,
    a aurea agora tem identidade propria, essa deve ser a padrão"*). A referência é fonte só para
    CONSTRUIR peça; o site não copia mais o arranjo dela (o Início com um topo e a documentação com
    outro, por exemplo, deixa de ser motivo). Mudança no site continua com imagem antes e "pode". *"A questão é não colocar nomes
    dos outros no projeto; aqui do desenvolvimento é livre"*: copiar o desenho é livre, e **copiar o
    nome de COMPONENTE também** (`CloseButton`, `ColorSwatch`… podem ser os dela). O que não entra é
    o nome da BIBLIOTECA dela (nem de nenhuma outra) escrito em qualquer coisa do projeto —
    repositório, site, pacote, pedido de junção (seção 2, acima). Nomes de prop que a Aurea já
    decidiu continuam (o `tone`, seção 11).
  - **O PADRÃO É O NOSSO; AS VARIAÇÕES, AS DELA** (regra do Victor, 24/10/2026: *"vamos ter nossos primários mas variações
    iguais a deles, já que a deles é genérica as pessoas gostam de usar"*). Cada peça tem o seu jeito Aurea como padrão (o
    que aparece sem escolher nada — por exemplo, a aba escolhida no amarelo do botão) e ganha, como VARIAÇÃO a mais, o
    jeito da referência: o desenho e os nomes dela, com as cores, os cantos, a fonte e o "sem linha" da Aurea. O exemplo
    que o Victor deu é a coluna "igual à referência" da bancada do nativo de 24/10/2026 (a aba escolhida branca com a
    letra na cor do texto, o visto da lista no amarelo misturado com o texto, o menu no cinza apagado). Toda variação
    passa na mesma régua de leitura e foco visível. Fazer peça por peça, com a bancada (a nossa ao lado da dela) — **em
    outro momento**, não no meio de outro trabalho.
  - ⚠ O toque: a caixa de marcar e o rádio do nativo seguem a referência (6 a mais, invisível — decisão do Victor,
    24/10/2026); o "toque de 44" da lista acima vale para o resto.
- **Antes de desenhar ou mostrar uma peça que a referência tem** (lição de 11/10/2026, quando cinco
  peças da prancha voltaram para correção): (1) abrir a PÁGINA DE EXEMPLOS dela — o pacote não traz
  exemplos, e uma ficha antiga dizia "não tem" o que estava num exemplo; (2) ler o CSS publicado
  dela e copiar anatomia e medidas; (3) medir o desenho contra isso no navegador antes de mostrar.
- **Pesquisa, uma referência de cada vez** (ordem do Victor, 10/10/2026: *"busca massiva ao mesmo
  tempo gasta token demais"*): primeiro o que já está anotado no documento de achados e os pacotes
  já baixados; depois a referência principal; achou tudo, para. Só a peça que faltou segue para a
  próxima da fila, em sequência, e para na primeira que tiver. Sem buscas em paralelo. Fora da fila,
  só depois de a fila acabar.

---

## 3. Comece aqui: a fila

**A fila são os achados dos consumidores.** O documento-fonte vive fora do repositório, com o
Victor, porque cita os apps pelo nome. Aqui cada achado se chama pelo ID (A-01, R-08…). **Peça ao
Victor a versão mais nova no começo da sessão**: ela é atualizada pela sessão do app.

### O repositório é público

- Ele está aberto desde 24/09/2026. Termos técnicos consagrados ficam em inglês (mobile, bundler, pull request, issue) — decisão do Victor, 24/09.
- **TUDO O QUE É PÚBLICO É EM INGLÊS** (ordem do Victor, 07/11/2026: *"tudo deve ser em inglês"*): o README, o
  `CONTRIBUTING.md`, o `SECURITY.md`, os modelos de issue e de pedido, a descrição do repositório, o site, as notas de
  versão e os READMEs dos pacotes (estes no lote seguinte ao de 07/11). Os documentos de trabalho (este arquivo, o
  `CHANGELOG.md`, as ADRs, os commits) continuam em português até ele dizer o contrário.
- **A Aurea não se anuncia como "feita para baixa visão"** (o Victor, 07/11/2026: *"é mentira, isso era da fonte
  antiga"*): a promessa era da Atkinson. O que se diz é o que se prova — o contraste medido, o foco visível, o toque
  de 44, os modos de alto contraste e de texto grande. Descrever um recurso para quem enxerga pouco continua certo;
  dizer que a Aurea inteira é para baixa visão, não.

O que saiu em cada versão está no [`CHANGELOG.md`](CHANGELOG.md); o diário delas, com as lições inteiras, no
[`docs/DIARIO-DAS-VERSOES.md`](docs/DIARIO-DAS-VERSOES.md). **Procure lá pelo nome da peça antes de mexer nela.**

### As lições que viraram regra

Cada uma custou um defeito. A história está no diário.

**O CSS e as peças da web**
- **Direção** (esquerda e direita): propriedade lógica, nunca `:dir()` (o empacotador do app reescreve). O ícone que vira sai da direção do provedor.
- **Regra de tema claro com descendente** leva a guarda de força zero (`tema-na-secao.test.tsx`); um tema dentro do outro tem de funcionar.
- **Mouse em cima** só dentro de `@media (hover:hover)`. Ponto de quebra em `em`, escrito como faixa (`width < 48em`).
- **Camada (`z-index`) de janelinha** mora no POSICIONADOR do motor, não na caixa de dentro.
- **A medida muda por CLASSE**, nunca pelo contexto (`btn-kbd`, e não `.btn .kbd`). O core só tem classe que um componente produz; variação por contêiner é
  atributo `data-*`. Classe nova não repete uma do core.
- **O recheio desconta a borda** transparente: `calc(token - var(--border-width))`; no nativo, `dentroDaBorda()`.
- **Peça nova com borda** entra na lista da regra de foco; **peça que pinta a cor do cartão**, na das superfícies (seção 5).
- **Desenho por máscara** precisa da regra do alto contraste. Os modos de leitura moram numa seção só deles no `aurea.css`.
- **A marcação pura (`markup.tsx`) não usa gancho**, nem importa o `Icon`.
- **Aviso preso a um botão** tem a medida do botão. **Abertura de página** mede a faixa (`@container`), não a janela.
- **O script que mede** desliga a transição antes: com "menos movimento" o Firefox lê o valor antigo. O texto se mede pelo TEXTO (`Range`), não pela caixa.
- **Mudança de largura ou tamanho de peça** roda aqui, nos três navegadores, a varredura "nenhuma página rola de lado".
- **No mapa de rede**, a espessura da linha vai pela variável do motor, e o rótulo fica acima das linhas e dos nós.
- **Mudar um padrão** pede a pergunta "quem usa o padrão sem querer?"; mudar uma medida ou um comportamento, procurar em todas as provas quem a guarda.
- **Frase nova no `AureaStrings`** sai com o nome dela sob "⚠ Pode quebrar a compilação".
- **A Base UI que se prova é a que o `^` deixa o app receber.** A TanStack Table 9 ficou com três pontos como na 8 (o diário, 0.83.0).

**O nativo**
- **Todo raio passa por `canto()`.** Caixa que só tem raio e ganha cor depois de montada leva `collapsable={false}` (Android).
- **Deslocamento em pontos**, nunca em porcentagem. Algarismo da mesma largura dentro de peça: `numeric` com `font="ui"`.
- **Janela que sai do fluxo** pinta o fundo com `useTokensDoApp()`.
- **Linha aprovada** leva a marca só do navegador (`dataSet`), que a varredura reconhece.
- **A bancada do nativo** passa o `fontFamilies` do app ao provedor: sem ele o negrito some, e a foto mente.

**O site**
- **Três montagens:** exemplo de página muda com `pnpm build:catalog` E `pnpm build:live`; as páginas do nativo leem o pacote montado (`pnpm build:native` antes). O
  catálogo carrega uma cópia do CSS do core: remontar antes de medir. Página montada com código velho dá reprovação falsa.
- **Mexeu em exemplo, texto ou CSS do site (ou num trecho do README):** `python scripts/trava_do_site.py`, `node scripts/exemplos-compilam.mjs`,
  `node scripts/copia-cola.mjs` e `node scripts/texto-publico.mjs`, com o site montado. Linha nova na lista congelada da trava é decisão do Victor.
- **Controle de formulário é a peça da Aurea**, nunca o do sistema. Exemplo novo vai também na página da peça.
- **Uma raiz só** nas caixas vivas (`live/vivo.tsx`): duas dão duas regiões de avisos.
- **Moldura (`iframe`)** se mede pela página, e não pelo documento dela; `100vw` e `100dvh` lá dentro são os dela.
- **O texto da Introduction** tem uma cópia em `scripts/build-catalog.mjs`. Nota de versão não aceita lista dentro de lista. Crase em nome de componente põe o selo
  "Updated" nele.

**As provas**
- **Exemplo dentro de `<details>`** só existe aberto: abrir, rolar e esperar a parte viva.
- **Movimento se mede por quadro** (`tests/visual/movimento.ts`); calendário, depois de `calendarioParado`; rolagem, instantânea.
- **Clique se mede com o MOUSE:** o `click()` por código não vê o `pointer-events`. Nome acessível se prova no navegador, não no jsdom.
- **Prova com largura justa** passa no Windows e reprova no Linux da CI: deixar folga.
- **Foto do Linux:** duas pastas (`catalog.spec.ts-snapshots` e `matrix.spec.ts-snapshots`); entra só a que muda nos PIXELS, comparada em RGB.
- **Com outra sessão ao mesmo tempo**, `AUREA_PORTA`. O `vitest` e o Playwright rodam em sequência; o que esgotou o tempo roda de novo sozinho.
- **Dispensa de prova** se confere contra a versão anterior do navegador antes de valer.

**As ferramentas, no Windows**
- O `check-pack` roda no PowerShell. Python que reescreve arquivo do repositório usa `newline="\n"`. Texto com barra (`\n`, `\b`) se grava pelo editor.
- A cópia de trabalho não traz as duas listas locais (seção 6). Cópia de segurança com `cp`, não com `tar`.
- Antes de enviar para uma branch com pedido, conferir que ele continua aberto. Depois de ligar a junção automática, conferir quando a CI deve terminar.
- O registro de uma versão publicada tem três partes: o `CHANGELOG.md`, a lição no diário (se houver) e o `scripts/released-surface.json`.

### Como cada lote anda

1. Ler a ficha e **conferir contra o código** antes de aceitar.
2. **Ver como a referência faz** (documento de referências, seção 2).
3. Consertar como **acréscimo**, com teste que **falha** no defeito antigo.
4. Verificar: `python scripts/validate.py` · `pnpm build` · `npx vitest run` ·
   `node scripts/check-pack.mjs` · `node scripts/publicar.mjs --dry-run` · e no navegador os
   testes do Playwright (Chromium em `/opt/pw-browsers/chromium` nas sessões de nuvem).
   - **No notebook, só a bancada e os testes do que mudou** (ordem do Victor, 01/12/2026: *"vamos fazer mais nas sessoes vi
     github usar CI deles, assim alivia mais meu notebook pq tenhos muitas sessoes simutaneas"*). A montagem que a bancada
     precisa roda aqui; o validador puro, a montagem inteira, o `vitest` inteiro, o `check-pack`, os exemplos e as provas
     ficam com a CI do pedido, que já roda tudo isso. A bancada e o "pode" continuam ANTES do git.
   - ⚠ **`--write-manifest` e `--write-state` regravam e ENCERRAM o script, sem conferir nada**
     — e juntos, só o primeiro roda. Rode cada um **sozinho**, e depois o `validate.py` **puro**:
     só a linha `Aurea validation: OK` prova a conferência. Em 01/10/2026 a `0.12.4` foi
     verificada com os dois juntos, o `STATE.md` ficou velho e o `main` ficou vermelho.
5. **Desenhar antes e depois e mostrar ao Victor.** Só está aprovado depois que ele vê; teste
   verde não é aprovação.
6. Levantar a versão nos **nove** arquivos (`package.json` da raiz, os sete pacotes e
   `packages/contracts/aurea.contract.json`), com a seção no `CHANGELOG.md`. → desde 04/12/2026, na branch da leva, uma
   vez só (seção 11).
7. **Pedir o "pode"**, empurrar a branch e abrir o pedido de junção para o `main`. ~~Quem junta e
   publica é o Victor.~~ → A sessão liga o Auto-fix e a junção automática (seção 4); quem publica é o Victor.
8. Depois que ele publicar, anotar no `CHANGELOG.md` e no `scripts/released-surface.json` (e a lição, se houver, no
   [`docs/DIARIO-DAS-VERSOES.md`](docs/DIARIO-DAS-VERSOES.md)) — e escrever a **nota de versão em inglês**,
   `apps/catalog/content/releases/vX-Y-Z.md` (a área Releases do site, decisão do Victor de 19/10/2026), com a data do
   CHANGELOG. Só o que muda para quem usa; nada do processo, de pessoa ou de app. Versão que sai dentro de outra vira
   `## Includes vX.Y.Z` na nota de quem a publicou. ⚠ Sem a nota, o `build-catalog` para: a trava cobra toda versão com
   data no CHANGELOG.
   - **E a release no GitHub** (com o "pode seguir" do Victor, 07/11/2026): `gh release create vX.Y.Z --target <o commit
     COMPLETO da junção de onde ela foi publicada, tirado do git, nunca de memória> --title vX.Y.Z --notes-file <a nota,
     sem o cabeçalho, com o link da página dela no site>`, a nova marcada como `--latest`. Um comando por release — a
     permissão `Bash(gh release create:*)` só reconhece o comando que começa assim. Criar release não publica no npm (o
     `release.yml` só roda à mão, com PUBLICAR). As 37 de antes foram criadas em 07/11/2026.

**Duas regras do Victor, de 23/09/2026:** o `main` fica **sempre** atualizado (lote aprovado vai
para a branch **e** para o `main`), e **só está aprovado depois que ele VÊ**.

**E a de 03/10/2026, para o `BottomNav`:** *"agora só vai ser aprovado e enviado para git quando eu
ver funcionando"*. Imagem parada não basta: ele vê a peça RODANDO, com toque (a bancada com o
código real no `react-native-web`, publicada como página), e só depois do "pode" dele ela entra
no git.

---

## 4. Publicar e empurrar

- **O site `aureauds.dev` é o catálogo, e publica sozinho** (decisão do Victor, 01/10/2026). ~~Depois
  da CI verde no `main`, com o que está no `main`.~~ → **O SITE SAI DA ÚLTIMA VERSÃO PUBLICADA NO NPM** (o AUR-016,
  desde a 0.115.0): **juntar no `main` NÃO muda o site.** O `.github/workflows/site.yml` monta `site-dist/`
  (`scripts/montar-site.mjs`) com os sete pacotes do npm, no commit que publicou essa versão, e manda para a
  Cloudflare (Workers, plano gratuito). Os segredos `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` vivem só nas
  configurações do GitHub; **nunca** na conversa nem em arquivo.
  - **Quando ele roda:** a cada 30 min (pega a versão que o Victor acabou de aprovar no npm) e depois de cada CI do
    `main`. ⚠ Sem versão nova, a rodada termina verde e o conteúdo é o MESMO — só a página de saúde pode mudar.
    Rodada verde não prova que a mudança está no ar.
  - **Conserto só do site, sem versão nova:** à mão, Actions → Site → Run workflow. Leva o último commit verde do `main`,
    e só se a versão que ele declara já estiver no npm.
  - **O que está no ar se confere** em `https://aureauds.dev/aurea-pacotes.json` (a versão e o commit).
  - **A trava** (ordem do Victor, 01/10/2026): o site é feito **só com a Aurea**. O check 45
    reprova importação de fora (vale o que o `@aurea-uds/react` declara) e recurso de outro
    endereço. Peça que falta no site se cria **na Aurea**, nunca no site.
- **Desde a 0.76.0, a publicação é EM ETAPA** (o D18 e o 1.0-C, *"Sim, seguir"*, 19/11/2026; a primeira em 22/11/2026):
  Actions → Release → Run workflow, com PUBLICAR; o `release.yml` manda os sete para a área de espera do npm, e o Victor
  os aprova em npmjs.com → Staged Packages, com o segundo fator. O publicador confiável de cada pacote (`victor1mor` /
  `aurea-uds` / `release.yml` / ambiente `npm`, sem "Allow npm publish") vence se não publicar em 2 dias depois de criado.
  A rodada pula o pacote já público, não o que está na espera: se ela parar no meio, aprovar os que esperam e rodar de
  novo. O comando abaixo continua como caminho de reserva.
- **Publicar é um comando, da raiz: `node scripts/publicar.mjs`.** Com `--dry-run` ele confere
  tudo e não publica. O `npm login` e o publish são do Victor; agente roda só o `--dry-run`.
  - O script empacota com `pnpm` (que traduz o `workspace:` das dependências internas) e publica o
    tarball com `npm`. Publicar direto com `npm publish` sairia com `workspace:^` literal e o
    pacote não instalaria em ninguém.
  - O passo 0 confere `npm whoami` antes de empacotar: a sessão do npm dura cerca de 2 h, e sem
    sessão o registro responde `E404`, que parece "pacote não existe".
- **Nenhuma leitura de registro decide logo depois de um publish.** A ficha, a lista de versões, a
  consulta direta e o `npm pack` atrasam. **Quem decide é a saída `+ pacote@versão` no terminal de
  quem publicou.** Resposta negativa sua nessa janela não é evidência de nada.
- **O push faz parte do preparo.** Se a resposta manda o Victor dar `git pull`, o push já tinha de
  ter acontecido. Pedir o "pode" na mesma mensagem que manda puxar garante que ele puxe o vazio.
- **Quando o Victor mede uma coisa e você tem a explicação do seu lado, a explicação é sua até
  prova em contrário** — nunca a máquina dele.
- **Verificação é local antes de empurrar.** No repositório privado a CI estava parada por limite
  de gasto; no público, o GitHub Actions é gratuito.
- **O `main` exige a CI verde** (decisão do Victor, 07/10/2026: *"A, pode"*). A regra `main` do
  GitHub (conjunto de regras do repositório) cobra as seis verificações da CI, vindas do GitHub
  Actions: `build`, `test`, `visual` e `varredura` nos três navegadores. A `visual-update` não
  (só roda à mão). Não exige a branch atualizada com o `main`. Continuam as três proteções de
  antes: não apagar, não reescrever o histórico, entrar só por pedido de junção.
  - **A CI acelerada** (o lote 129, pedido #188, 01/12/2026, *"sim, acelerar"*): a varredura do catálogo roda em partes ao
    mesmo tempo (Chromium 3, Firefox 4, WebKit 6 — o plano gratuito deixa 20 jobs juntos), e o `varredura (navegador)` de
    cada um continua como o job final que a regra `main` cobra. A rodada inteira caiu de ~67 para ~27 min. As fotos `index`
    fixam o selo da versão em `v0.0.0`: a versão nova não reprova mais a `visual`.
  - **A rodada semanal** (`.github/workflows/semanal.yml`, o lote 129): domingo às 03:00 de Brasília, TODAS as provas de
    `tests/visual/` nos três navegadores, em 8 partes cada, no `main` (menos as do `tests/visual/fora-da-ci.ts`). Não
    bloqueia pedido e não entra na regra `main`; se reprovar, o GitHub avisa e a falha fica em Actions → Rodada semanal.
    À mão: `gh workflow run semanal.yml --ref main`.
  - **A junção automática do GitHub está permitida** no repositório. ~~Ligá-la num pedido continua
    exigindo o "pode" do Victor para AQUELE pedido.~~ → **A sessão liga a junção automática, sem perguntar, no
    pedido que ela abriu e cujo conteúdo o Victor JÁ APROVOU OLHANDO** (na bancada ou pela imagem) — ordem do
    Victor, 05/11/2026, 21:00 (*"aceito"*, à proposta "só em pedido cujo conteúdo você já aprovou olhando"). Junção
    do merge comum (`merge`), como as de antes. ~~⚠ Juntar no `main` PUBLICA O SITE~~ → ⚠ o que
    entra no `main` vai para o npm e para o site na próxima versão: pedido com qualquer coisa que ele ainda não viu
    continua perguntando. **Publicar no npm continua só dele.**
    → **A SESSÃO JUNTA, de agora em diante** (ordem do Victor, 09/11/2026, por volta das 16:20, Brasília: *"você pode
    juntar tambem eu autorizo de agora em diante"*): no pedido que ela abrir, liga a junção automática (`merge`) logo
    depois do Auto-fix, e o GitHub junta quando a CI fica verde. ~~⚠ Juntar continua PUBLICANDO O SITE~~ → ⚠ juntar
    não publica o site (seção 4, no começo), mas o que entrou sai na próxima versão — por isso a aparência é aprovada pelo
    Victor, olhando, ANTES do pedido (seção 3); a autorização de juntar não troca isso.
    **Publicar no npm continua só dele.**
  - **O Auto-fix (consertar a CI que reprovou) liga sempre**, em todo pedido que a sessão abrir, sem perguntar
    (o Victor, 05/11/2026: *"você sempre pode Liga o Auto-fix para consertar a CI se ela reprovar! qualquer que
    seja"*).
  - **Pedido com a CI vermelha fica travado**, inclusive o do Victor. O caso que mais acontece: o
    número de componentes muda e as fotos `index` e `topo` do catálogo vencem. Conserto: rodar a
    CI no modo de regerar fotos (`gh workflow run CI --ref <branch> -f update_snapshots=true`),
    baixar o artefato `playwright-snapshots-linux`, **olhar cada foto que mudou** e commitar só
    essas. ⚠ Foto NOVA (arquivo que não existia) muda o `manifest.json` e o `STATE.md`: regravar os
    dois (`--write-manifest`, `--write-state`, cada um sozinho) e rodar o `validate.py` puro ANTES de
    empurrar — em 14/10/2026 as 2 fotos novas da 0.32.0 reprovaram a `build` da CI por isso.
  - **A trava de fotos tem tolerância de cor 0,02** (`playwright.config.ts`, decisão do Victor,
    09/10/2026). Com o 0,2 padrão do Playwright, a troca de paleta da `0.27.0` passou sem foto
    nova — até o fundo do escuro; com 0, o serrilhado reprovou 3 de 5 rodadas sem mudança. Não subir o
    número. Quando a `visual` reprovar, as imagens da diferença estão no artefato
    `playwright-report` da rodada.
  - **Alerta de segurança novo reprova a auditoria da `build` sem nenhuma dependência nossa
    mudar** (07/10/2026: o `next` do app de prova). Com correção publicada: subir a versão — direta
    no `package.json`, indireta por `overrides` no `pnpm-workspace.yaml`. Sem correção: aceitar
    com registro no `auditConfig`, como os que já estão lá.
- **A pasta local do Victor foi refeita em 24/09/2026 a partir do público.** A antiga apontava para
  o `aurea-uds-privado`, e o `git pull` respondia "Already up to date" puxando do repositório que
  não recebe mais nada. Se um `git pull` dele não trouxer o que foi juntado, a primeira pergunta é
  `git remote -v`.

---

## 5. Identidade visual — INTOCÁVEL

- Superfícies flutuantes; cartões, janelas e painéis com raio 22px (`--radius-card`).
- **A exceção: a folha que sobe de baixo tem 32** (`--radius-sheet`, decisão do Victor, 06/10/2026,
  [ADR-0058](decisions/0058-a-folha-de-baixo-tem-32-de-canto.md)).
- Campos, filtros, abas e botões de texto em cápsula (`--radius-control: 999px`).
- Amarelo primário `oklch(0.795 0.184 86.047)` invariável entre temas — e **invariável dentro de
  cada MARCA** ([ADR-0036](decisions/0036-marca-e-um-eixo-e-o-amarelo-continua-invariavel.md)).
  Marca é um eixo próprio (`data-brand`), ortogonal a `data-theme`, e **redefine só COR**. Sem
  `data-brand`, nada muda. Trocar o amarelo do padrão é proibido.
- **A FONTE É A INTER (texto), A SORA (títulos, todo h1 a h6) E A IBM PLEX MONO (código e valores: o `numeric` e o número do `KPI`)**
  (decisão do Victor, 22/10/2026, *"vamos mudar mesmo"* — todos os que ele ouviu escolheram essa tela —, e *"a fonte
  não irá ser mudada de novo, essa é a última vez"*; [ADR-0077](decisions/0077-a-fonte-e-a-inter-a-sora-e-a-ibm-plex-mono.md)).
  A Inter vai SEM o `ss02`, igual ao sistema que serviu de modelo; os arquivos são os do autor, cortados para o latino;
  os da IBM Plex Mono vão sem mudança (nome reservado "Plex"). A Atkinson SAI de tudo: a web na `0.39.0`, o nativo na
  `0.40.1` (14 `.ttf` COMPLETOS, 3,17 MB — *"Completas"*, 22/10/2026). Os ícones continuam os Phosphor.
- ~~IBM Plex Sans / Serif / Mono; Carbon Icons~~ → ~~**Atkinson Hyperlegible Next**~~ (fonte trocada pela ADR-0077,
  acima) **e ícones Phosphor Regular** (decisão do Victor, 01/10/2026,
  [ADR-0053](decisions/0053-a-fonte-e-a-atkinson-e-os-icones-sao-o-phosphor.md)). **Feita na
  `0.13.0`**, publicada em 01/10/2026. Decidido também: o item escolhido usa o Phosphor Fill, o código usa a Atkinson
  Hyperlegible Mono, e a IBM Plex Serif sai (o `--font-editorial` fica como apelido da fonte do
  texto até a `1.0`, para não quebrar quem o usa). Aberto: o peso do ícone pequeno (ADR, "A medida").
- ~~No tema claro, o amarelo como LETRA ou ÍCONE é o `brand-yellow-text` (`#826202`), ADR-0054~~ →
  ~~**no tema claro, a letra e o ícone de destaque são o PRÓPRIO amarelo da marca**, o mesmo do escuro
  (decisão do Victor, 18/10/2026, *"b aprovaro"*, sabendo que mede 1,75:1 —
  [ADR-0073](decisions/0073-no-claro-a-letra-de-destaque-e-o-amarelo-da-marca.md))~~ → ~~**no tema claro, a letra de
  destaque é o AZUL da marca**, `brand-blue` (decisão do Victor, 20/10/2026, *"Amarelo + azul"* —
  [ADR-0076](decisions/0076-no-claro-a-letra-de-destaque-e-o-azul-da-marca.md))~~ → **NO CLARO, O AMARELO NUNCA É LETRA**
  (a paleta da 1.0, a proposta de cores do Victor de 25 e 26/10/2026 e a bancada de 27/10/2026 —
  [ADR-0083](decisions/0083-a-paleta-da-1-0.md)): o destaque (`primary-emphasis`) e o link (`link`, `link-hover`) são a
  COR DO TEXTO (`#09090B`); o amarelo aparece como fundo, traço, sublinhado, faixa ou indicador. O link se separa do texto
  pelo **marca-texto** (a faixa amarela a 45% atrás da metade de baixo das letras — o padrão do claro) ou pelo
  **sublinhado** amarelo (a variação, `data-link="underline"` no link ou num contêiner; e o único jeito no escuro, onde o
  link é o amarelo); a navegação (a trilha, `<nav>`, o segmento que é link) fica sem. O escolhido do claro (aba, segmento,
  item de navegação, `.eyebrow`) tem a letra do texto, com o fio amarelo. O item atual da lateral, no claro, continua o
  botão primário. **Sobre o amarelo, a tinta** `brand-yellow-ink` (**`#18181B`**), nos dois temas, e **nada de marrom em
  lugar nenhum** (o `primary-mark` é a tinta). **Dentro dos controles, as marcas são BRANCAS** (`--control-thumb`, o visto,
  o ponto do rádio). **O foco:** o `--focus` do claro é o bronze `#BD7000`; a maioria das peças usa o `--focus-strong`
  (o grafite no claro, o amarelo no escuro); **o foco dos CAMPOS é o amarelo** nos dois temas — no claro, 1,75:1, a
  exceção consciente do Victor (*"1 C Amarelo"*), que o `geometry.spec` aceita só nos campos. Fora essa exceção e as marcas
  brancas, o 4,5:1 vale nos dois temas — e a varredura do axe cobra. **O botão ligado** é amarelo com a letra do botão
  primário, sem fio. **"Aumentar contraste" do sistema** (`prefers-contrast: more`; no nativo, `useMaisContraste`): o
  contorno de 3:1 nos campos (`--input-strong`), as marcas na tinta e o foco do campo no grafite. Temas extras decididos,
  sem prioridade: Amarelo + âmbar, Oliva + folhagem e Azul elétrico (ADR-0076) — e as 11 marcas da proposta da paleta
  (passo C, só com o sim do Victor).
- ~~**Os neutros** e~~ **as cores de estado dos dois temas seguem a paleta de referência** (decisão do
  Victor, 09/10/2026, [ADR-0061](decisions/0061-as-cores-dos-temas-seguem-a-paleta-de-referencia.md));
  o amarelo da marca, os raios, a fonte e os ícones continuam os nossos. **Os NEUTROS são a base Zinco profundo**
  (ADR-0083): claro — página `#F5F5F5`, cartão branco, texto `#09090B`, secundário `#EBEBED`, texto de apoio `#5E5E65`
  (aprovado na bancada: o `#686871` da proposta dava 3,88:1 nos fundos de 10% dos blocos); escuro — página `#09090B`,
  cartão `#18181B` **sem borda**, texto `#FAFAFA`, texto de apoio `#A1A1AA`. ⚠ Os fundos translúcidos (`--fill-*`) são
  feitos da cor do texto: texto mais escuro, fundo mais escuro — cor nova de texto se mede também sobre eles. O fundo cheio de estado
  (`--success`, `--info`, `--warning`, `--destructive`) é a MESMA cor nos dois temas; letra, ícone,
  borda e barra sobre a tela usam o par `-400`. ⚠ Nunca pintar letra com a cor de fundo de estado:
  `paleta-adr0061.test.tsx` reprova.
- **O degradê é permitido** (ordem do Victor, 05/11/2026 — [ADR-0091](decisions/0091-o-degrade-e-permitido.md): *"faça como
  se ela nem existisse, assim não se confunde ... como vamos virar UDS se não aceitamos?"*). A regra antiga "sem gradientes"
  saiu de tudo, com a trava que a cobrava. Nenhum desenho se recusa por ter degradê.
- **Sem linha** (decisão do Victor, 16/10/2026, [ADR-0072](decisions/0072-sem-linha.md)): nenhuma peça desenha
  borda — a cor de toda borda é transparente (a espessura fica, nenhuma medida muda), e o anel fino de `box-shadow`
  não entra. O que só a linha separava do fundo ganha FUNDO translúcido da cor do texto (`--fill-1` 6%, `--fill-2`
  10%, `--fill-3` 20%; no nativo, `preenchimento()`), e OPACO onde algo passa por trás ou uma peça cobre outra
  (`-solid`; `misturaOpaca()`). O aviso que era linha (inválido, escolhido, erro) é fundo. O foco fica (no nativo, é
  borda). As DUAS linhas: a do cartão de contorno, clara (o texto a 10%), e a de ponta a ponta embaixo das áreas do
  site (`Header` com `tabs` e `divider`, decisão do Victor de 17/10/2026, ADR-0072 item 9) — e a que SÓ o "aumentar
  contraste" do sistema acende: o contorno de 3:1 dos campos (`--input-strong`, ADR-0083), uma exceção nomeada na trava,
  presa ao `@media (prefers-contrast:more)` (e o do botão ligado cinza, ADR-0084). E os AROS dos estilos de aro, que o app
  escolhe (o segmento `ring`, o item `ring`, `white-ring` e `bar-ring` da barra de baixo, o ponto `ring` da linha do tempo —
  ADR-0084) e o FIO dos acabamentos (`ring`, o tom a 30% em volta do fundo suave — ADR-0086): sempre sombra por dentro,
  nunca borda, e só quando escolhidos. E o ANEL do retrato sob o mouse no `AvatarGroup` (o lote 153, 09/12/2026, o Victor
  olhando a bancada: *"c sim"* — ADR-0072): por fora, no `--primary`, só onde há mouse. Quem cobra: `tests/unit/sem-linha.test.tsx`
  (o código, em todo estado) e a varredura "nenhuma peça desenha linha" (toda página, dois temas, três navegadores).
  **O CAMPO NO CLARO É BRANCO COM SOMBRA** (decisão do Victor, 22/10/2026, *"gostei Branco + sombra"*,
  [ADR-0078](decisions/0078-no-claro-o-campo-e-branco-com-sombra.md)): solto na página, a cor do cartão e o `--shadow-sm`
  (a sombra da referência); ~~dentro de uma superfície branca (cartão, janela, folha, menu, painel do app), o `--fill-2` de
  sempre~~ → **também dentro de uma superfície branca** (ADR-0083: dentro do cartão branco, quem separa o campo é a
  sombra), e a superfície escolhe sozinha (`--field-fill`/`--field-lift`) — a lista continua valendo para a `lory`; no
  escuro, nada muda. No nativo (`0.40.1`), o mesmo por `fundoDeCampo()`: a superfície branca liga um
  contexto interno (`superficie.tsx`) que o campo lê. ⚠ **Peça nova que pinta a cor do cartão (ou do popover) e
  recebe conteúdo do app entra na lista** (a regra das superfícies no `aurea.css`; no nativo, liga o contexto) — a
  0.40.0 esqueceu o `Header` flutuante, e a 0.40.1 consertou.
- Temas escuro e claro equivalentes; densidades compact / comfortable / spacious.
- **As TREZE marcas** (passo C, 28/10/2026 — [ADR-0085](decisions/0085-as-treze-marcas.md)): a padrão, a **Aurea Gold**,
  sem `data-brand`; a **Aurea Ember** (`ember`, a antiga `lory` — sem apelido: *"mude 100% lory para ember"*); e as 11 da
  paleta da 1.0 (`sun`, `honey`, `orange`, `magenta`, `violet`, `indigo`, `cobalt`, `cyan`, `turquoise`, `emerald`,
  `lime`), com os neutros da Aurea. ⚠ **Regra para "qualquer marca" (`[data-brand]` sem nome) não se escreve:** ela valia só
  para a `lory` quando ela era a única, e com as 11 passou a valer para todas — o selo cheio saiu errado assim. Só sobra a da
  lateral; quem cobra é o `tests/unit/marcas-passo-c.test.tsx`. Toda marca nova passa pelo axe do
  `tests/visual/marcas-passo-c.spec.ts`. **No nativo, a marca é a prop `brand` do `AureaProvider`** (os mesmos nomes); o
  gerador emite o que cada marca muda sobre cada tema, e a folha memoizada tem a marca na chave — quem cobra é o
  `tests/unit/native-marcas.test.tsx`.
- **A Ember fica CONGELADA no padrão** (decisão do Victor, 26/10/2026 — ADR-0083): os tokens dela estão escritos com os
  valores de antes da paleta da 1.0, e toda regra nova da paleta (passo A) leva
  `:where(:not([data-brand="ember"],[data-brand="ember"] *))`. As
  exceções, cada uma decidida pelo Victor: o conserto da linha do tempo (era defeito em todas as marcas); as marcas dos
  controles brancas no escuro (*"Brancos, como as outras"*, 28/10/2026); e os estilos novos do passo B, que a alcançam quando
  o app os escolhe (*"Sim, como as outras"*, 28/10/2026); e a sombra pequena do escuro (*"adicione sombra na ember também"*,
  01/11/2026, a `0.53.0`); e o anel de foco do escuro no laranja dela, `--focus-strong` igual ao `--primary`, como nas outras
  marcas (o âmbar claro de antes destoava do botão e do visto — achado do Victor no campo, aprovado na bancada com *"Pode"*,
  04/11/2026, a `0.55.0`); e o link no laranja do botão, e o anel do claro no `#ff6600` (herdava o amarelo da Gold; a
  varredura das 13 marcas achou; conferido contra a base do sistema de origem, o Victor: *"Como na origem"*, 04/11/2026,
  a `0.55.0`). ⚠ **O sistema de origem da Ember valida as cores dela** — a base dele (`:root` e `.dark`), não a preferência
  de aparência da conta, que ele escreve por cima da página. ~~**Tudo que alcança a Ember — ou que fica fora dela — se pergunta ao Victor ANTES** (a mesma ordem,
  01/11/2026: *"me pergunte antes o que fazer o que não fazer também na ember"*).~~ → **A EMBER SEMPRE RECEBE O QUE O LOTE
  FAZ, E O VICTOR APROVA OLHANDO A DELA** (ordem do Victor, 14/11/2026: *"mude essa regra sempre faça da amber tambem porem eu
  precsio aprovar"*): toda mudança nova vale também para a Ember, sem a exclusão `:not([data-brand="ember"] …)`, e a bancada
  do lote traz as imagens da Ember ao lado das outras, para ele aprovar. Continua: as CORES dela são as do sistema de origem
  (o item abaixo), e decisão antiga que a deixou de fora não se reabre sozinha (a linha da tabela, *"Pode, sem a Ember"*,
  05/11/2026). Quem cobra: `tests/visual/ember-congelada.spec.ts` (contra a 0.44.0).
  - **E é a ÚNICA marca fechada a mudança de cor** (ordem do Victor, 29/10/2026: *"Ember deve sempre ter a cor original
    onde foi criado no Lory pois essa paleta pertence so meu trabalho a a unica que não esta aberta a mudança de cor"*):
    as cores dela são as do sistema onde a `lory` nasceu — o laranja base `#f76500` e os neutros de lá. Ela não segue
    paleta de outro lugar (uma paleta âmbar de um app foi a pergunta, e a resposta foi não). O que entra nela é só o que
    vem desse mesmo sistema de origem, como a lateral escura dele (MNT-36, as cores medidas em 29/10).
- ~~Proibido: a aparência de outro design system~~ (trocado em 11/10/2026, ordem do Victor): **a peça
  é a da referência principal, quase idêntica, com as características desta seção por cima** (seção
  2, "quase idêntica"). Nome de componente igual ao dela é permitido. Continua proibido: o nome da
  BIBLIOTECA de outro sistema escrito em qualquer coisa do projeto;
  caixas retangulares genéricas; trocar paleta, raios, tipografia ou densidade sem autorização.
- **Marca registrada de terceiro não entra** numa biblioteca Apache-2.0 (logos de
  outras empresas). O `Button` do nativo tem `leading`/`trailing` para o app pôr o desenho dele, e o slot **não tinge**
  o que recebe.

---

## 6. Nomes privados — PROIBIDOS

O repositório não pode conter os nomes de projetos e agentes privados do Victor, **nem menção a
outros projetos dele** (ordem de 31/08/2026). Falar do consumidor numa conversa é normal;
**escrever o nome dele num arquivo** não é.

- **Consumidor real se escreve como "o consumidor", "o app", "o item"** — nunca pelo produto, pelo
  repositório ou pelo ramo. A forma atravessa (quantas telas, que peças); o domínio, não. Conteúdo
  de exemplo usa nomes genéricos: Messenger, Analyst, Curator, Writer, "Relatórios".
- **A lista de nomes NÃO mora no repositório** (decisão do Victor, 24/09/2026). O `validate.py`
  a lê de:
  1. a variável de ambiente `AUREA_NOMES_PRIVADOS`, nomes separados por `;` — configurada no
     ambiente das sessões de nuvem e como segredo do repositório no GitHub;
  2. ou o arquivo `.nomes-privados` na raiz, um nome por linha — na máquina local; o git o ignora.
- **Sem a lista, o `validate.py` reprova.** Se isso acontecer numa sessão, a variável do ambiente
  não está configurada: avise o Victor. **Nunca** peça para ele colar a lista na conversa, e nunca
  escreva a lista em arquivo rastreado.
- Rodar `python scripts/validate.py` depois de QUALQUER alteração e antes de qualquer publicação.
- Para reusar um gate, reuse a **função** dele (`scan_text`, `decode_any`), não a sua ideia do que
  ela faz.

---

## 7. Como trabalhar

**Leitura antes do primeiro edit, nesta ordem:**

1. [`STATE.md`](STATE.md) — os números do projeto (gerado; nunca escrever contagem à mão).
2. [`audit/2026-07-26-integral/04-PROTOCOLO-IA.md`](audit/2026-07-26-integral/04-PROTOCOLO-IA.md)
   — como trabalhar e o que registrar no fim.
3. [`decisions/`](decisions/README.md) — o que já foi decidido. **Decisão registrada não se reabre
   sem evidência nova**; decisão nova entra lá, não em prosa solta.
4. [`docs/QUALITY.md`](docs/QUALITY.md) — quando uma coisa está pronta, e quem cobra.
5. [`docs/MAP.md`](docs/MAP.md) — onde mexer para fazer o quê.
6. [`docs/BUILDING.md`](docs/BUILDING.md) — como se constrói um componente. **Componente novo não
   começa sem ler isto.**
7. [`docs/NATIVE.md`](docs/NATIVE.md) — o alvo nativo (React Native).
8. [`docs/PLANO-1.0.md`](docs/PLANO-1.0.md) — o caminho até a `1.0`.

**Componente da Aurea não se exclui, só se corrige; peça nova entra como VARIAÇÃO** (ordem do
Victor, 07/10/2026: *"os componentes da aurea não podem ser excluidos, apenas corrigidos.
componente novos tem que entrar como variações."*). Antes de criar um nome novo, achar o
componente que já existe e propor a variação (`variant` ou prop nova); quando não for óbvio de qual,
perguntar. Troca de nome só com ordem dele, e o nome antigo continua funcionando (como o `Topbar`,
hoje `Header`).

**Peça independente, combinável de qualquer jeito** (PV-14, pedido do Victor de 20/10/2026: *"preciso de uma solução
robusta que componentes sejam independentes em conjuntos de toda forma"*). Nenhuma peça depende, escondido, de outra (o
`AppShell`, um contêiner) para ter tamanho, altura ou posição certos: o que ela precisa é dela, e o `AppShell` só arruma.
Quem cobra: `tests/visual/independentes.spec.ts` — cada peça de leiaute sozinha e dentro de `Stack`, `Cluster` e `Grid`,
em três larguras, no banco `apps/keyboard-probe/independentes.html`. Peça de leiaute nova entra na lista do banco.

**As regras que custaram caro:**

- **Medir, não contar.**
- **Correção local é proibida sem responder "quem mais tem esse problema?"**
- **Mudança de comportamento vem com o controle que pega a regressão, no mesmo commit** — e o
  controle tem de ser **provado contra o defeito**, não só passar no estado atual. Gate que só
  concorda com o presente não é gate.
- **Escolher a entrada que exercita o código é parte do teste.** Um teste que passa com o defeito
  dentro é o achado mais comum deste projeto.
- **Afirmação velha se trata por espécie:** viva (alguém age com base nela hoje) → corrigir;
  histórica e datada → carimbar a data, não apagar; histórica que lê como atual → riscar com `~~`
  e pôr a correção ao lado.
- **A linha que envelhece primeiro é a que ninguém relê porque já leu:** cabeçalho, resumo de topo.
  Quem fecha um lote passa o olho no cabeçalho dos documentos irmãos.
- **Antes de aceitar uma demanda como "peça nova", procure na web se ela já existe lá.**

**Movimento: toda animação nova, web ou nativa** (pedido do Victor, 13/11/2026):

- **Tempo e curva só dos tokens.** Web: `--duration-*` e `--ease-*`, e as molas `--spring-*` (a duração e a curva juntas:
  `transition: transform var(--spring-firm)`; por código, o `MOLAS` do `molas.ts` gerado).
  Nativo: `useAureaTokens()` (as molas em `t.spring`). Nunca `200ms`, `ease` ou `ease-in-out`
  escritos à mão. Qual token usar em cada caso está na tabela de
  `apps/catalog/content/docs/animation.md`.
- **Reduzir movimento.** O CSS já é cortado pela regra global.
  Animação feita em JavaScript consulta
  `matchMedia("(prefers-reduced-motion: reduce)")`. No nativo,
  `useReduceMotion()`, esperando a resposta (`null` = ainda não respondeu).
- ~~**Só `transform`, `opacity` e cor.** Nunca `width`, `height`, `top` ou `left`.~~ → **`transform`, `opacity` e cor, e os
  sete da [ADR-0096](decisions/0096-as-molas-e-a-regra-de-movimento-nova.md)** (o Victor, 29/11/2026, na bancada do lote 124:
  *"Aprovo os 7, e o item 8 tambem"*): a largura ou a altura (quando o tamanho novo é a informação, sempre com mola), o
  desfoque curto da entrada, o traço que se desenha, o recorte, o canto que muda, o desenho a cada quadro e a perspectiva
  3D. Nunca `top` nem `left`. Em repouso o HTML é o de antes (o texto só se parte durante a troca). Com menos movimento,
  nada se move — menos o que é relógio (o cheio do "segurar").
- **Sai mais rápido do que entra** (o padrão da casa: entra com
  `base` ou `slow`, sai com `fast`).
- **Só se move para explicar uma mudança.** Na dúvida, não anima.
  O que abre pelo teclado aparece na hora, como o tooltip.
- **Exceção:** os laços (spinner, skeleton, progresso sem fim)
  mantêm o tempo próprio.
- A regra vale para animação **nova**. Mudar a animação de um componente
  que já existe é alterar o componente: só com o "pode".

**Referências de desenho:**

- A pasta `Referencia/` (código de terceiros) fica fora do git. **A pasta ausente não é desculpa**
  (ordem de 12/09/2026): o inventário da referência principal está no documento de referências (seção 2).
- **Copiar só quando o Victor mandar** (ordem de 20/08/2026). Sem ordem dele, o padrão é ler.
- **A licença manda em cima da ordem.** Conferir o `LICENSE` antes de copiar; o
  [`docs/BUILDING.md`](docs/BUILDING.md) §2 tem as conhecidas. Código não-comercial ou AGPL não
  entra numa base Apache-2.0. O que for copiado leva crédito no
  [`docs/REFERENCES.md`](docs/REFERENCES.md) e um comentário curto no ponto de uso.
- Copia-se estrutura e geometria, nunca a paleta nem a pilha deles; tudo passa pelos tokens da
  Aurea.
- **Arquivo que o Victor mandar no chat se lê INTEIRO** — é provável pedido de implementação.

---

## 8. O alvo nativo, o que não é óbvio

- **PEÇA EDITADA: CONFERIR O OUTRO ALVO, EM TODAS AS MARCAS E TEMAS** (ordem do Victor, 04/11/2026: *"adicione uma regra
  não apenas na [Ember] mas para todos os temas sempre verificar quando um item for editado se ele existe no nativo, para
  padrão sempre ser seguido"*). Quando uma peça muda na web — ou no nativo —, antes de dar por pronta:
  1. procurar se ela existe no outro alvo (`packages/native/src` ↔ `packages/react/src`; a ficha diz as plataformas);
  2. levar a mesma mudança para lá, ou dizer ao Victor por que não;
  3. medir as duas lado a lado nas 13 marcas e nos dois temas, no site (as páginas `native-*.html` rodam o nativo de
     verdade) — como a comparação do campo com foco de 04/11/2026, que achou a borda de 1 com o anel da web por fora e a
     Ember clara com outra cor.
  Diferença que sobrar é pergunta ao Victor, com imagem. Vale também para token: cor nova de marca chega aos dois alvos.

- **Quantos componentes existem se mede:** os valores com inicial maiúscula exportados por
  `packages/native/src/index.ts`, `sistema.tsx` e `arquivo.tsx` (desde a `0.15.0`), menos os dois
  provedores e as duas constantes.
- **`DatePicker` e `PhotoInput` não saem pela porta da frente do pacote:** vivem em
  `@aurea-uds/native/system`, como os ícones vivem em `@aurea-uds/native/icons/*` (ADR-0038).
  O **`FileInput`** (R-21, `0.15.0`) vive num caminho só dele, `@aurea-uds/native/system/file`:
  no `/system`, todo app do `DatePicker` teria de instalar o `expo-document-picker`.
- **A `Table` do nativo não é uma tabela:** cada linha vira um cartão, e a API é `columns` + `rows`.
- **O `Chart` do nativo é o único cuja geometria é nossa** (ADR-0041). Com duas ou mais séries a
  legenda não desliga: a paleta `--chart-*` é uma rampa de um azul só.
- **O compilador não pega papel de acessibilidade errado no React Native** (a união termina em
  `| string`). Quem pega é o `check 41` do `validate.py`.
- **Peça marcada como elemento de acessibilidade não pode ter coisa tocável dentro:** no iPhone o
  que está dentro some para o VoiceOver. Quem pega é o `check 43`; conteúdo que o consumidor
  entrega é ponto cego dele.
- **Teste que pergunta ao dublê não prova o aparelho.** Peça nova aparece no `apps/native-smoke/`
  antes de sair; rodar é na máquina do Victor: `node apps/native-smoke/rodar.mjs`.

---

## 9. Ferramentas

- pnpm 12 (workspace em `pnpm-workspace.yaml`), desde 30/09/2026. O aviso "Update available" do
  pnpm não é ordem de atualizar: a versão sobe junto no `packageManager`, no `pnpm-lock.yaml` e na CI,
  com "pode", depois de testada numa cópia.
- TypeScript 7 strict (o binário `tsc` é o compilador nativo; usar a linha de comando).
- Python para scripts utilitários (`python`, não `python3`, no Windows).
- ⚠ **O terminal do Victor é o Windows PowerShell 5.1, que não aceita `&&`.** E `;` **não é
  equivalente**: ele segue depois de um erro, o que transforma uma cadeia de verificação em
  teatro. Para ele, **um comando por linha**; quando o comando é nosso, a ordem vai para dentro do
  script.
- Licença Apache-2.0; Inter, Sora e IBM Plex Mono sob OFL 1.1 (ADR-0077, desde a `0.39.0`; a Atkinson Hyperlegible,
  OFL 1.1, de 01/10 a 22/10/2026 e no nativo até a `0.40.0`); Phosphor Icons sob MIT (ADR-0053, desde a
  `0.13.0`; até a `0.12.4`, IBM Plex e Carbon).

## 10. Decisões já tomadas pelo Victor (16/07/2026)

1. Licença Apache 2.0.
2. Motor sem aparência: **Base UI** (`@base-ui/react`).
3. Tokens no formato **DTCG 2025.10** (`$value`/`$type`).
4. Fontes em pacote próprio, `@aurea-uds/fonts`.
5. ~~Gradientes substituídos. Não reintroduzir.~~ Revogado em 05/11/2026 ([ADR-0091](decisions/0091-o-degrade-e-permitido.md)): o degradê é permitido.
6. Gestor: pnpm workspaces.

## 11. Regras de trabalho que moravam só na memória das sessões (passadas para cá em 11/10/2026)

Ordem do Victor, 11/10/2026: *"veja todas suas memórias e anote na do projeto"*. A memória de uma
sessão não chega à outra; este arquivo chega. O que já estava nas seções acima não se repete aqui.

**Começo de sessão e registro**
- **Comece pelo bloco "PASSAGEM PARA A PRÓXIMA SESSÃO"**, no topo da fila do documento de achados (fora
  do repositório, na pasta do Victor). Depois confira por comando: `git status -sb`, `gh pr list`,
  `npm view @aurea-uds/react version`.
- **Tudo se anota no documento de achados** — pedido, decisão, achado, com a prova. O Victor não cola
  texto entre sessões; nunca entregar "texto para colar". No fim da resposta, dizer ONDE ficou escrito.
- **Decisão dada é só registrar:** anotar e parar. Não emendar "baixo? instalo? guardo onde?".
- **NADA VAI AO VICTOR COMO PERGUNTA SE ELE JÁ DECIDIU** (o erro de 14/11/2026: quatro sessões de preparo perguntaram de
  novo o que ele tinha aprovado em 19/10 e decidido em 05/11, porque o plano e o cruzamento de 05/11 envelheceram — *"pq
  estamos editando itens que ja estavão pronto????????"*). O status de cada item de antes da `1.0` mora num lugar só, o
  `STATUS-1.0.md`, na pasta do documento de achados (fora do repositório). **Antes de qualquer pergunta** — sua ou de uma
  sessão que você abrir —, rode `python "C:\Problemas aurea\ferramentas-da-sessao\conferir-status.py" <ID>`: só o que
  responde "PODE PERGUNTAR" vira pergunta. **No fim de todo lote**, o mesmo roteiro sem argumento (cruza o status com o
  plano, o documento de achados e o `CHANGELOG.md`, e reprova o item decidido que ainda aparece como pergunta). Status
  que mudar (decisão, versão publicada) muda no `STATUS-1.0.md` na mesma hora. E o brief de toda sessão de preparo leva
  essa regra.

**Como a fila anda**
- ~~**Rodadas maiores** (ordem de 10/10/2026): juntar mais componentes em cada versão.~~ → ~~**Lotes de até 3 horas**
  (ordem do Victor, 21/10/2026: *"não ultrapassa 3hrs ... pelo menos 3 atualizações por dia"*): o ciclo inteiro —
  construir (até 1h15, com a versão, o CHANGELOG e a nota), a conferência rápida, a bancada (o Victor aprova olhando),
  a suíte do Chromium uma vez (39 min), a CI (34 min), juntar e publicar — cabe em ~2h50. Cada lote vira uma versão; o registro da
  publicada vai dentro do lote seguinte. Lote que passar de 1h15 de construção se divide ANTES de começar. A fila
  dividida assim mora no documento de achados ("ORDEM NOVA"). O que encolhe é o lote, nunca a conferência.~~ →
  **LOTES GRANDES POR ASSUNTO** (ordem do Victor, 01/12/2026: *"estou achando os lotes que voce ta fazendo muito pequeno
  sessao so pra 3 itens, assim vamos levar meses pra terminar"*, e à proposta, *"Lotes grandes"*): um lote por assunto, de 10
  a 15 itens, com UMA bancada só, tudo junto; duas sessões ao mesmo tempo, em assuntos que não mexem nos mesmos arquivos.
  Cada lote continua virando uma versão, e o registro da publicada vai dentro do lote seguinte. A verificação, a bancada
  funcional (Gold e Ember, claro e escuro) e o "pode" antes do git continuam.
- **Uma versão e um pedido por leva** (o Victor, 04/12/2026: *"Sim, uma só"*): os lotes de uma leva não sobem versão nem
  mexem no `CHANGELOG.md`, nas notas, no manifest e no `STATE.md`, e não abrem pedido. Uma sessão junta as branches
  aprovadas numa branch `claude/leva-...`, grava uma versão só, e abre um pedido único. O Victor publica uma vez.
- **A suíte inteira roda UMA vez, no fim do lote** (ordem do Victor, 01/11/2026: *"precisa de todos esses suites? a toda
  hora?"* e *"pare de rodar tantas CI, deixe pra fazer depois que aprovo"*): durante o trabalho, só os testes do que mudou;
  nada de suíte antes de o Victor aprovar olhando; no fim, uma rodada da suíte do Chromium com o código final; o que
  reprovar, consertar e rodar de novo SÓ o que reprovou. ~~Depois, a CI roda tudo nos três navegadores.~~ → ~~**A CI NÃO
  roda tudo** (medido em 25/11/2026, o UDS-A1): dos 104 arquivos, ela roda 6; os outros 98 só rodam na suíte local.~~ →
  **A CI RODA TODA PROVA DE NAVEGADOR NO CHROMIUM** (o lote 105, 25/11/2026, o item "As specs fora da CI", *"Sim, no
  Chrome primeiro"*): o job `provas` roda, em 4 partes ao mesmo tempo, tudo de `tests/visual/` que nenhum outro job roda
  (`AUREA_PROVAS=1` no `playwright.config.ts` — spec nova entra sozinha); o job `test` espera o `provas` e reprova se ele
  reprovou, e é por ele que a regra do `main` o cobra. Ficam fora, com o motivo, só as provas do
  `tests/visual/fora-da-ci.ts` (decisões do Victor). No Firefox e no WebKit a CI roda só a varredura do catálogo, a
  geometria, a direita para a esquerda, a prova do app de cliente e o "menos movimento". ~~A suíte do fim do lote continua
  (ela mede antes do pedido, e nos três navegadores quando a mudança é de largura).~~ → **A CI PODE SUBSTITUIR A SUÍTE
  LOCAL DO FIM DO LOTE** (ordem do Victor, 27/11/2026: *"Sim, usar a CI hoje e sempre que quiser"*): o job `provas` da CI
  roda tudo de `tests/visual/` no Chromium; o repositório é público, e as máquinas padrão do GitHub Actions são grátis em
  repositório público. O motivo: com várias sessões ao mesmo tempo, a suíte local andou a ~2 testes por minuto (236 de 740
  em 1h50, o lote 112). Continua: os testes do que mudou rodam aqui, e a bancada e o "pode" vêm antes do git.
  → **A CONFERÊNCIA PESADA É SEMPRE DA CI** (ordem do Victor, 01/12/2026, a mesma do §3, "Como cada lote anda", item 4): no
  notebook, só a montagem que a bancada precisa e os testes do que mudou.
- **Qualidade extrema, sem refazer** (06/10/2026): prazo curto encolhe o ESCOPO, nunca a verificação.
  Se não cabe tudo, dizer quanto cabe, com números, e ele escolhe.
- **Muitas opções: o esboço vem antes da bancada** (decisão do Victor, 29/10/2026, *"Sim, para explorar"*): quando uma
  escolha tem MUITAS opções, elas saem primeiro como esboço no FigCraft (o programa de desenho da máquina dele, que se
  roteiriza pela linha de comando — uma tela em segundos); ele escolhe as finalistas, e só elas viram bancada funcional,
  com a peça real. A aprovação continua sendo SÓ na bancada. Com uma ou duas opções, direto na bancada.
- **A `1.0` SÓ SE CRIA QUANDO O VICTOR MANDAR** (ordem dele, 01/01/2027: *"a 1.0 so crie quando eu disse quando for pra criar apenas avise que esta pronta no momento, pois depois de tudo ainda avera minha revisão"*). Com tudo pronto, a sessão só AVISA e espera a
  revisão dele. Nenhuma sessão sobe o número para `1.0.0`, abre o pedido dela nem a manda para a área de espera do npm antes dessa ordem; a
  autorização geral de juntar e um "pode" dado a outro passo não servem. A versão candidata também se pergunta antes.
- **O caminho até a `1.0`** (08 e 09/10/2026): terminar a fila do documento de achados → auditar a
  referência principal peça a peça, com as variações, e adotar o jeito dela → a `1.0` só quando a
  sessão disser que está pronta, com aprovação visual dele, e com mais duas marcas além de `aurea` e
  `lory` (cumprido na `0.47.0`: as 11 da paleta da 1.0) → antes dela, uma auditoria rígida e independente de tudo, feita por quem não escreveu o código
  ~~(um agente sem o contexto da conversa, ou outra sessão aberta pelo Victor)~~ → **pela Codex** (ordem do Victor,
  07/11/2026: *"quando voce disser que 1.0 esta pronta ai o codex entra e inicia a auditoria"*; outra sessão do Claude
  tem os mesmos pontos cegos), consertada antes de sair. O jeito: a Codex audita sem presumir que funciona; cada achado
  vira um teste que REPROVA; a sessão conserta; a Codex confere — só ela marca um achado como validado. **A sessão não
  julga achado da Codex:** discordância só com prova (teste ou imagem); sem prova, vai ao Victor com imagem. Os
  relatórios dela ficam FORA do repositório (`C:\Problemas aurea\auditoria-codex-1.0\`: o validador lê toda pasta do
  repositório, e ele é público).
- **O placar do "pronto"** (07/11/2026): cada vez que a sessão disser "pronto" e o Victor ou a CI achar defeito, uma
  linha no documento de achados. E a cada versão, uma lista curta do que ele abre, onde clica e o que deve ver.
- **Sem versão paga por enquanto** (08/10/2026): não propor preço, plano pago ou venda sem pedido dele.
  Pedido de quem é de fora é bem-vindo e entra na fila normal, sem prazo prometido; texto público sobre
  suporte, leve e acolhedor.
- **Mesmo nome de prop na web e no nativo** (06/10/2026, mantido em 11/10/2026): vale o do nativo
  (`tone`, `appearance`); a web aceita o antigo como apelido. E `onPress` nos dois.
- **Uma ideia, um nome** (31/12/2026, [ADR-0098](decisions/0098-os-nomes-que-a-1-0-congela.md)): peça nova usa `loading`, `disabled`, `error`,
  `onValueChange`, `selectedId`, `destructive`, `side`, `leading`/`trailing`, `tone` e `"brand"`; nome público, em inglês. O antigo continua como
  apelido, em desuso.
- **Todo projeto deve lembrar a Apple** (06/10/2026); a referência principal é a nº 1.

**Travas, pasta e autonomia**
- **Trava (hook) que bloqueou: pare e peça o "pode".** Não contornar por outro caminho; só seguir o
  caminho que a própria mensagem da trava indica quando ele não chega ao mesmo efeito proibido.
  Remendo se declara com essa palavra.
- **A pasta principal fica no `main`.** O terminal do Victor usa a mesma pasta
  (`git pull`, `node scripts/publicar.mjs`): antes de mandar comando para ele, `git switch main`,
  `git status -sb` igual ao `origin/main` e `dist/` montado. Trabalho de lote vai numa branch ou numa
  cópia (worktree).
- **Com o Victor ausente** (06/10/2026): decidir pelo padrão recomendado e seguir (commit, envio de
  branch, pedido de junção, conserto da CI), anotando cada decisão. Continuam dele: ~~juntar,~~ publicar
  no npm e aprovar aparência (juntar passou à sessão em 09/11/2026, seção 4). Trava que bloquear: pular, anotar e seguir.
- **Não arquivar conversas:** os arquivamentos automáticos da conta estão desligados por ordem dele
  (ao fechar o pedido e por inatividade). Nunca religar; ao ligar junção automática num pedido,
  conferir que o arquivamento ao fechar está desligado.
- **As memórias de agosto e setembro** (da pasta antiga) são histórico, de antes da troca de fonte e
  ícones: reconferir contra este arquivo e o código. Este arquivo e o código ganham da memória.
