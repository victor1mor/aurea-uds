# Aurea — regras do projeto

Design system independente. Marca: **Aurea**. Nome oficial: **Aurea Universal Design System** ·
curto **Aurea UDS**. Pacotes `@aurea-uds/*`; repositório `aurea-uds`; domínio `aureauds.dev`.

Este arquivo tem **só regras**. O diário de como cada uma nasceu ficou no repositório privado
original quando a Aurea foi aberta (24/09/2026). Quem decide é o Victor; quando uma regra aqui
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

### O que já saiu

| versão | o que entrou |
|---|---|
| `0.8.8` | Lote 1: A-01, A-06, A-07, A-09, A-10, A-11, C-09 |
| `0.8.9` + `0.8.10` | A-03, C-10 · A-02 e B-08 (o `Select` com a aparência da Aurea) |
| `0.8.11` | N-10: `MediaEmbed` |
| `0.8.12` | escala de letras da referência ([ADR-0050](decisions/0050-a-escala-de-letras-vem-da-referencia.md)) |
| `0.8.13` + `0.8.14` | Lote 4 (nativo) inteiro: R-01 a R-10 |
| `0.9.0` | Lote 2, primeira leva: B-01, A-08, C-01, C-03, C-04, C-05, C-07, C-13, B-03 |
| `0.10.0` | Lote 2, segunda leva: B-07, B-10, B-12, A-05, A-14 — junção `5ca8d3e` (pedido #16). **Publicada em 24/09/2026**, pelo terminal do Victor |
| `0.10.1` | R-05, a metade que faltava: `criarGlifo` desenha a traço — pedido #4 do repositório público. **Publicada em 24/09/2026**, pelo terminal do Victor |
| `0.11.0` | Lote E (nativo): E1, E3, E4, E5, E6, E7, E8 e o `Badge` nas medidas da referência — pedido #6. **Publicada em 25/09/2026**, pelo terminal do Victor, **sem o aceite de aparelho** |
| `0.12.0` | Lote 3: A-04, B-09, ADR-0052, B-02, E2, M-01 e o `ThemeToggle` — pedido #8. **Não saiu sozinha**: foi publicada dentro da `0.12.1` |
| `0.12.1` | E9 (`LinkButton`), E10 (recuo das folhas), E11 (`Grid` reparte a sobra) — pedidos #9 e #10. **Publicada em 26/09/2026**, pelo terminal do Victor. Leva a `0.12.0` junto |
| `0.12.2` | O `BottomNav` mais baixo, na web e no nativo (aprovado pela imagem) e dois patches de segurança da CI — pedido #11. **Publicada em 30/09/2026**, pelo terminal do Victor |
| `0.12.3` | `RadioGroup` no nativo, no desenho da referência, com a marca no início ou no fim (aprovado pela imagem) — pedido #13. **Publicada em 30/09/2026**, pelo terminal do Victor |
| `0.12.4` | R-20: o estado chega ao leitor de tela da web em `aria-*` (os 26 pontos do nativo) — pedido #15. **Publicada em 01/10/2026**, pelo terminal do Victor |
| `0.13.0` | A troca de fonte e ícones da ADR-0053: Atkinson Hyperlegible Next e Mono, ícones Phosphor com a forma cheia no item escolhido. **Quebra** nomes de ícone. Aprovada pela imagem (pedido #17) e, com as fotos da CI (pedidos #18 e #19), **publicada em 01/10/2026**, pelo terminal do Victor |
| `0.14.0` | Lote F (nativo): R-10, R-12, R-14, R-16, R-19 — pedido #22. **Não saiu sozinha**: foi publicada dentro da `0.14.1` |
| `0.14.1` | O `IconButton` ocupado mostra só a rodinha, no centro (web) — pedido #24; a CI de volta ao verde (aceite do `node-forge`, espera de transição) — pedido #25. **Publicada em 02/10/2026**, pelo terminal do Victor. Leva a `0.14.0` junto |
| `0.15.0` | Nativo: R-11 (o desenho do app em toda prop de ícone), R-15 (moldura no `EmptyState`), R-18 (`Timeline` com `icon`, `tone`, `trailing`, `between`), R-21 (`FileInput` em `/system/file`), R-22 (o `PhotoInput` abre a foto), E13 — pedido #27. **Publicada em 02/10/2026**, pelo terminal do Victor, **sem o aceite de aparelho** |
| `0.16.0` | No tema claro, a letra de destaque é o amarelo escurecido `#826202` ([ADR-0054](decisions/0054-no-tema-claro-a-letra-de-destaque-e-ouro-escuro.md)) — pedido #29, fotos da CI no #30. **Publicada em 02/10/2026**, pelo terminal do Victor |
| `0.16.1` | O círculo do `BottomNav` `circle-bold` não vira risco no navegador, e o rótulo cabe nele na barra estreita (web e nativo) — pedido #31. A CI em paralelo e o aceite do `braces` (#32, #33) não mudam pacote. **Publicada em 03/10/2026**, pelo terminal do Victor |
| `0.17.0` | O `BottomNav` parado ao trocar de aba, mais baixo, com o nome colado no ícone, e os indicadores novos `capsule` e `expand` ([ADR-0055](decisions/0055-a-barra-de-baixo-fica-parada-e-mais-baixa.md)). Aprovada pela bancada (*"PERFEITO! pode. aprovado"*) — pedido #35. **Publicada em 03/10/2026**, pelo terminal do Victor, **sem o aceite de aparelho** |
| `0.18.0` | Lote G, de um consumidor novo da web: AN-07 (`Progress` sem total, com `detail` e `tone`), AN-08 (`Grid` com `min` por nome), AN-04 (`NavList` com `avatar` e `indicators`) e AN-01 (`AppShell` com o botão de recolher — [ADR-0056](decisions/0056-a-lateral-recolhe-pelo-botao-na-juncao.md)); junto, as fichas com o Phosphor (pedido #37). Aprovada pela bancada (*"pode, aprovado o lote G"*) — pedido #38. **Publicada em 03/10/2026**, pelo terminal do Victor, **sem o aceite de aparelho** |
| `0.19.0` | Lote H, do consumidor novo da web: AN-06 (`TreeView` que carrega ao abrir), AN-05 (`Gallery` em lote), AN-03 (`MessageComposer` que anexa, responde e edita), AN-02 (`MessageList` para conversa longa — [ADR-0057](decisions/0057-a-conversa-longa-e-uma-janela-sem-virtualizacao.md)). Aprovada pela bancada (*"Pode"*) — pedido #40. **Não saiu sozinha**: foi publicada dentro da `0.19.1` |
| `0.19.1` | A cápsula do `BottomNav` saía quadrada no Android (`collapsable={false}`), aceita no aparelho (*"deu certo"*) — pedido #41. **Publicada em 04/10/2026**, pelo terminal do Victor. Leva a `0.19.0` junto |
| `0.20.0` | Lote I: A5, C9 e MNT-05, R-23, HER-01, HER-02 e HER-03 ([ADR-0058](decisions/0058-a-folha-de-baixo-tem-32-de-canto.md)) — pedido #43. **Não saiu sozinha**: foi publicada dentro da `0.22.0` |
| `0.21.0` | Lote J: CHK-01 e GAR-08 — pedido #44. **Não saiu sozinha**: foi publicada dentro da `0.22.0` |
| `0.22.0` | Lote K1: `Container`, `Grid.Item span`, `Section` e o tema na faixa (GAR-02 a GAR-05), e as referências de desenho fora de tudo que é publicado — pedido #46. **Publicada em 07/10/2026** (avisada às 13:40, Brasília), pelo terminal do Victor, **sem o aceite de aparelho** dos blocos `0.20` e `0.21`. Leva a `0.20.0` e a `0.21.0` junto |
| `0.23.0` | Lote K2: o `Topbar` passa a se chamar `Header` (o nome antigo continua), o cabeçalho de site com o menu do celular em popover (GAR-01) e o rodapé de site, `Section variant="footer"` (GAR-06) — pedido #48. **Publicada em 07/10/2026** (21:06, Brasília), pelo terminal do Victor |
| `0.24.0` | Lote K3: a tabela de comparação — `Table` com `stickyHeader`, `stickyFirstColumn`, `fit` e `differencesOnly`, e a pele do HTML de comparação (GAR-12 e GAR-13); a ficha técnica agrupada como padrão do catálogo (GAR-11) — pedido #50. **Publicada em 08/10/2026** (10:34, Brasília), pelo terminal do Victor |
| `0.24.1` | R-24 (o selo preso do nativo), o número do KPI da web em `--text-3xl` e a válvula `--chart-text` — pedido #53. **Publicada em 08/10/2026** (entre 15:25 e 15:30, Brasília), pelo terminal do Victor |
| `0.25.0` | Uma borda só no foco (o anel encosta na peça com borda) e a aba escolhida que se vê (`--segment` + `--shadow-sm`, web e nativo; `t.shadowLayers` no nativo) — [ADR-0059](decisions/0059-uma-borda-so-no-foco-e-a-aba-escolhida-se-ve.md), pedido #54. **Publicada em 08/10/2026** (entre 17:22 e 17:25, Brasília), pelo terminal do Victor |
| `0.26.0` | Lote L: oito cores de categoria no `Badge` (GAR-07), o `KPI` com direção, tom e sem caixa (GAR-09, MNT-04), a caixa de resumo no catálogo (GAR-10) — [ADR-0060](decisions/0060-cor-de-categoria-no-selo-e-o-kpi-com-direcao.md), pedido #56. **Não saiu sozinha**: foi publicada dentro da `0.27.0` |
| `0.26.1` | E16: no navegador, o `DatePicker` do nativo abre o calendário do navegador — pedido #57. **Não saiu sozinha**: foi publicada dentro da `0.27.0` |
| `0.27.0` | As cores dos dois temas seguem a paleta de referência; o amarelo da marca fica — [ADR-0061](decisions/0061-as-cores-dos-temas-seguem-a-paleta-de-referencia.md), pedido #58. **Publicada em 09/10/2026** (entre 13:13 e 13:19, Brasília), pelo terminal do Victor. Leva a `0.26.0` e a `0.26.1` junto |
| `0.28.0` | Lote M: `share` no `Button` e no `IconButton` (GAR-14), `Image frame="phone"` (GAR-15), `--font-heading`, `--weight-extrabold`, a fonte 800 e `numeric` (GAR-16) — [ADR-0062](decisions/0062-compartilhar-moldura-e-numeros.md), pedido #61. **Publicada em 09/10/2026** (entre 19:24 e 19:30, Brasília), pelo terminal do Victor |
| `0.29.0` | Lote N: `Card variant="contrast"` (o tema escuro dentro do cartão) e `Card accent` (o traço de 4 no topo, na cor cheia), web e nativo; a marca chega a um pedaço com tema próprio — [ADR-0063](decisions/0063-o-cartao-contraste-e-o-traco-de-cor.md), pedido #63. **Publicada em 10/10/2026** (entre 13:05 e 13:10, Brasília), pelo terminal do Victor |
| `0.30.0` | A rodada 1 do mapa de rede: o `DependencyGraph` de cima para baixo, em camadas pelo `elkjs` (opcional), com ícone, selos, portas, a linha que diz o que é sem cor, enlaces juntos, minimapa, ir até, caminho, setas e exportar `.drawio`/PNG/SVG; o `Icon` da web aceita o desenho do app — [ADR-0064](decisions/0064-o-mapa-de-rede-rodada-1.md), pedido #64. **Publicada em 10/10/2026** (por volta das 15:38, Brasília), pelo terminal do Victor |
| `0.31.0` | A rodada 2 do mapa de rede: o modo de arrumar (`editable`), desfazer, as rotas do `elkjs` e o desvio (`@tisoap/react-flow-smart-edge`, opcional), rótulos que somem, contêiner que fecha, árvore e círculo, `visibleOnly` e `layoutWorker` — [ADR-0065](decisions/0065-o-mapa-de-rede-rodada-2.md), pedido #65. **Publicada em 10/10/2026** (entre 20:25 e 20:29, Brasília), pelo terminal do Victor |
| `0.32.0` | O lote único — a peça é a da referência, com a cara da Aurea: 12 componentes novos (`CloseButton`, `Slider`, `CheckboxGroup`, `ListBox`, `Link`, `ColorSwatch`, `ProgressCircle`, `TagGroup`, `DatePicker` na web, `ColorArea`, `ColorField`, `ColorPicker`), o nativo na escala de toque, o mapa de rede (MNT-21 a 26) e o site no molde da documentação da referência — [ADR-0066](decisions/0066-a-peca-e-a-da-referencia-e-o-nativo-tem-escala-de-toque.md) a [ADR-0069](decisions/0069-escolher-cor-a-excecao-ao-gradiente-e-o-motor-nosso.md), pedido #66. **Publicada em 14/10/2026** (entre 17:56 e 18:07, Brasília, medido no npm), pelo terminal do Victor |
| `0.33.0` | O lote R — a página inicial e a vitrine da referência: o topo de 56 que embaça, a chave de tema de três posições (`"system"`), a aba "Components" só com peças da Aurea; o `RadioGroup` na web e as peças da vitrine como variações; o espaço do ícone do campo e a camada das janelinhas no posicionador — [ADR-0070](decisions/0070-os-grupos-sao-os-da-referencia.md) e [ADR-0071](decisions/0071-a-pagina-inicial-e-a-vitrine-da-referencia.md), pedido #68. **Publicada em 16/10/2026** (entre 12:29 e 12:45, Brasília, medido no npm), pelo terminal do Victor |

| `0.34.0` | O lote S — **sem linha**: nenhuma peça desenha borda (transparente, nenhuma medida muda), na web e no nativo; a única que fica é a do `Card variant="outline"`, clara; o que sumia ganha fundo (o texto a 6, 10 e 20%), o contorno com tom leva o tom a 16% e a letra mais escura (a "C"), o aviso que era linha vira fundo e o desenho de linha vira desenho cheio — [ADR-0072](decisions/0072-sem-linha.md), pedido #70. **Publicada em 17/10/2026** (entre 08:16 e 08:24, Brasília, medido no npm), pelo terminal do Victor |
| `0.35.0` | O lote T — o site no arranjo da documentação da referência: `AppShell layout="docs"`, `Header tabs`, `Container size="docs"`, cinco tokens de largura, cada área com a sua lateral, a segunda linha da ADR-0072 (a de ponta a ponta embaixo das áreas) e o índice sem barra de rolagem; e o MNT-28 (o nó movido encaixa na grade, no vizinho e onde a linha fica reta) — [ADR-0067](decisions/0067-o-site-segue-a-documentacao-da-referencia.md), seção "Lote T", pedido #72. **Publicada em 17/10/2026** (entre 17:58 e 18:04, Brasília, medido no npm), pelo terminal do Victor |
| `0.36.0` | O lote U — as cores do amarelo ([ADR-0073](decisions/0073-no-claro-a-letra-de-destaque-e-o-amarelo-da-marca.md)), a bolinha do `Radio`, as faixas do mapa (MNT-27) e o clique no nó (pedido 16); a abertura de página (`Section variant="hero"`, `--text-6xl` e `--text-7xl`), o aviso de cookies (`Banner variant="consent"`) e o `Chip` (GAR-19 a 22, [ADR-0074](decisions/0074-a-abertura-o-aviso-de-cookies-e-o-chip.md)); o site com as áreas Getting Started e Releases, os textos para assistentes de IA e o celular e o tablet — pedidos #75 a #82. **Publicada em 20/10/2026** (por volta das 12:12, Brasília, medido no npm), pelo terminal do Victor |
| `0.37.0` | O `CodeBlock` com número de linha e cores ([ADR-0075](decisions/0075-o-codigo-com-cores-e-numero-de-linha.md)); o lote 1, passo 1 — as fichas dizem a verdade (checks 48 e 49) e o desativado de sete peças; o azul da marca como letra de destaque do claro e o item atual da lateral na cor do botão ([ADR-0076](decisions/0076-no-claro-a-letra-de-destaque-e-o-azul-da-marca.md)); o `CodeEditor` que recebe o teclado; e, junto, o site com a parte viva em toda caixa — pedidos #84 a #88. **Publicada em 21/10/2026** (por volta das 16:45, Brasília, medido no npm), pelo terminal do Victor |
| `0.37.1` | O lote 0-A, o primeiro dos lotes de até 3 horas: o conteúdo largo não alarga a página no `DataState`, no `Form` e no corpo do `Dialog` (MNT-33), e o texto de exemplo dos campos a 4,5:1 ou mais na marca `lory` (MNT-29) — pedido #89. **Publicada em 22/10/2026** (entre 08:41 e 08:50, Brasília, medido no npm), pelo terminal do Victor |
| `0.38.0` | O lote 0-B: a legenda do `DependencyGraph` que fecha (`legendCollapsible`) e o botão do minimapa junto do zoom (`minimapToggle`) — MNT-31, a L1 e a M2 da bancada; e o teste da lateral que ainda cobrava o amarelo no claro — pedido #90. **Publicada em 22/10/2026** (entre 11:08 e 11:22, Brasília, medido no npm), pelo terminal do Victor |
| `0.39.0` | O lote F-1: a fonte nova da web — Inter no texto, Sora em todo título (h1 a h6) e IBM Plex Mono no código e nos valores (o `numeric` e o número do `KPI`) ([ADR-0077](decisions/0077-a-fonte-e-a-inter-a-sora-e-a-ibm-plex-mono.md)); os nomes de fonte do nativo trocados, os arquivos do nativo na `0.40.1` — pedido #91. **Publicada em 22/10/2026** (entre 17:23 e 17:29, Brasília, medido no npm), pelo terminal do Victor |
| `0.40.0` | Os campos brancos no claro: o campo solto na página é a cor do cartão com o `--shadow-sm` (a sombra da referência); dentro de uma superfície branca, o cinza de antes; no escuro, nada muda — a web e o site ([ADR-0078](decisions/0078-no-claro-o-campo-e-branco-com-sombra.md)), pedido #92. **Publicada em 22/10/2026** (entre 23:41 e 23:45, Brasília, medido no npm), pelo terminal do Victor |
| `0.40.1` | O nativo: a Inter, a Sora e a IBM Plex Mono em 14 `.ttf` completos (3,17 MB, *"Completas"*), o título na Sora, o `numeric` e o número do `KPI` na Plex Mono; os campos brancos no claro pelo contexto da superfície ([ADR-0077](decisions/0077-a-fonte-e-a-inter-a-sora-e-a-ibm-plex-mono.md) e [ADR-0078](decisions/0078-no-claro-o-campo-e-branco-com-sombra.md)); na web, as quatro superfícies brancas que a 0.40.0 esqueceu — pedido #93. **Publicada em 23/10/2026** (entre 10:44 e 10:54, Brasília, medido no npm), pelo terminal do Victor |
| `0.41.0` | A lateral com o topo e o pé fixos: `header` e `footer` no `Sidebar`, e as partes `Sidebar.Brand`, `Sidebar.User`, `Sidebar.Nav` e `Sidebar.Show` — o 4-C das quinze laterais ([ADR-0079](decisions/0079-a-lateral-com-topo-e-pe-fixos.md)), pedido #94. **Publicada em 23/10/2026** (entre 14:44 e 14:50, Brasília, medido no npm), pelo terminal do Victor |
| `0.42.0` | A lateral até o topo: `AppShell layout="sidebar"` (a lateral do alto até embaixo, com a marca nela, e a barra de cima só sobre o conteúdo, quando o app passa `topbar`), `AppShell.SidebarToggle` e `sidebarFooter` — o MNT-34 ([ADR-0080](decisions/0080-a-lateral-ate-o-topo.md)), pedido #95. **Publicada em 25/10/2026** (entre 08:32 e 08:39, Brasília, medido no npm), pelo terminal do Victor, da junção do pedido #96 (a auditoria de volta ao verde) |
| `0.43.0` | O bloco 1, o catálogo fiel: toda peça com página e toda variação num exemplo vivo, o nativo no site (a chave Web \| Native e as 79 páginas do nativo), quatro travas novas na CI, `CodeBlock tabs`, `SegmentedControl` com `size` e `href`, as fichas das peças só do nativo e as decisões da bancada ([ADR-0081](decisions/0081-a-bancada-do-bloco-1.md)) — pedido #97. **Publicada em 25/10/2026** (entre 17:23 e 17:29, Brasília, medido no npm), pelo terminal do Victor |
| `0.44.0` | O bloco 2, a lateral inteira: `Sidebar` com `collapsible`, `indicator` e `panel`, `Sidebar.Provider`, `Sidebar.Toggle` e `useSidebar` (o Ctrl+B), no item `avatar`, `action`, o grupo que dobra e o `"separator"`, o texto e o fio a 16 e a lateral solta do topo até embaixo ([ADR-0082](decisions/0082-a-lateral-inteira.md)) — pedido #99. **Publicada em 26/10/2026** (entre 19:50 e 19:55, Brasília, medido no npm), pelo terminal do Victor |
| `0.45.0` | As cores, passo A — a paleta da 1.0: os neutros Zinco, no claro o amarelo nunca é letra (o destaque e o link na cor do texto, o link com marca-texto), as marcas brancas nos controles, o foco dos campos no amarelo, o campo branco em todo lugar, o botão ligado amarelo, a linha do tempo consertada, o "aumentar contraste" do sistema e quatro tokens novos; a `lory` congelada ([ADR-0083](decisions/0083-a-paleta-da-1-0.md)) — pedido #100. **Publicada em 27/10/2026** (entre 16:20 e 16:28, Brasília, medido no npm), pelo terminal do Victor |
| `0.46.0` | As cores, passo B — os estilos novos: `pressedStyle` no botão ligado (só web), `selectedStyle` no `SegmentedControl`, `variant` na `Timeline` e `currentStyle` no `BottomNav` (13 valores), web e nativo; a barra de baixo na mesma altura nos nove formatos; as duas exceções, o degradê do `brand-gradient` e os aros por dentro ([ADR-0084](decisions/0084-os-estilos-novos-e-as-duas-excecoes.md)) — pedido #101. **Publicada em 28/10/2026** (entre 09:55 e 10:02, Brasília, medido no npm), pelo terminal do Victor |
| `0.47.0` | As cores, passo C — as treze marcas: a `lory` passa a se chamar Aurea Ember (só o nome, sem apelido) e as 11 marcas da paleta da 1.0 entram, na web (`data-brand`) e no nativo (`brand` no `AureaProvider`); a `Toolbar` nas medidas da referência; o contador e o ponto da barra de baixo vermelhos; a Ember com os estilos novos ([ADR-0085](decisions/0085-as-treze-marcas.md)) — pedido #102. **Publicada em 28/10/2026** (entre 19:35 e 19:41, Brasília, medido no npm), pelo terminal do Victor |
| `0.48.0` | Os acabamentos: o brilho (`glow`, no `Button` e no `IconButton`) e o fio (`ring`, no `Button`, no `IconButton`, no `Badge` e no `Chip`), web e nativo, também por `data-glow`/`data-ring` num contêiner da web; e o `Header` `blurred` que se lê sobre qualquer coisa (o cartão a 72% com o desfoque, só na web) ([ADR-0086](decisions/0086-os-acabamentos.md)) — pedido #103. **Publicada em 29/10/2026** (entre 10:42 e 10:48, Brasília, medido no npm), pelo terminal do Victor |
| `0.49.0` | O mapa desmarca (MNT-35): com um nó escolhido, o clique na área vazia e o Esc chamam `onSelect(null)`, no modo de leitura e no de arrumar, e o leitor de tela ouve `graphSelectionCleared` — pedido #104. **Publicada em 29/10/2026** (entre 14:40 e 14:50, Brasília, medido no npm), pelo terminal do Victor |
| `0.49.1` | Dois encaixes do nativo e uma ficha: o `Button` com `fullWidth` na altura do tamanho (E18), o `brand` do `Header` que encolhe e deixa as ações na tela (E17) e a ficha do tom `link` (E19) — pedido #105. **Publicada em 29/10/2026** (entre 22:28 e 22:35, Brasília, medido no npm), pelo terminal do Victor |
| `0.50.0` | A lateral de contraste (MNT-36): `Sidebar contrast` e `AppShell sidebarContrast` — escura nas duas telas, na flutuante e na de canto reto, com as cores medidas da Ember em tokens só dela ([ADR-0087](decisions/0087-a-lateral-de-contraste.md)) — pedido #106. **Publicada em 30/10/2026** (entre 10:02 e 10:09, Brasília, medido no npm), pelo terminal do Victor |
| `0.51.0` | A ponta da barra de cima (MNT-37): `AppShell topbarActions`, o `actions` do `Header` repassado em todo arranjo — no `layout="sidebar"`, a chave de tema vai para o fim da barra do conteúdo ([ADR-0080](decisions/0080-a-lateral-ate-o-topo.md), seção do MNT-37) — pedido #108. **Publicada em 30/10/2026** (entre 18:20 e 18:23, Brasília, medido no npm), pelo terminal do Victor |
| `0.52.0` | As peças do site B: `AppShell topbarVariant="pill"` e `topbarBlurred`, o `blurred` e o `maxWidth` do `Header` `pill`, `TableOfContents progress` e `indicator="segment"`, o grupo que dobra da `Sidebar` com a seta na ponta, `Accordion indicator="plus"` e `size="lg"` ([ADR-0088](decisions/0088-o-site-b.md)) — pedido #109; e os consertos da auditoria de segurança de 31/10/2026 (`CodeBlock`, `ColorSwatch`, `DataGrid`) — pedido #110. **Publicada em 31/10/2026** (por volta das 21:53, Brasília, medido no npm), pelo terminal do Victor |
| `0.54.0` | O site B inteiro (as seis partes, o Início na pílula) e as peças que ele pediu — `SegmentedControl selectedStyle="emphasis"`, `Alert appearance="soft"`, `Card fill="brand"`, `Table striped`, `CodeBlock previewLayout="stacked"` ([ADR-0089](decisions/0089-a-caixa-de-exemplo-empilhada.md)) e as 14 do desenho — e o `Chart` do nativo que se anuncia como imagem; leva a `0.53.0` e a `0.52.1` — pedido #112. **Publicada em 03/11/2026** (por volta das 12:35, Brasília), pelo terminal do Victor |
| `0.54.1` | Os consertos do site B que o Victor achou no ar: o campo da busca grande (`CommandPalette size="lg"`) de 64 para 52, a setinha do "Copy Markdown", a lateral que não sobe no fim da página, a busca com 11 sugestões e as laterais de Recipes e Hooks — pedido #113. **Publicada em 03/11/2026** (por volta das 21:13, Brasília, medido no npm), pelo terminal do Victor |
| `0.55.0` | O botão dividido com o menu aberto e o menu da referência (pedido #114); e a Ember: o anel de foco do escuro no laranja dela, o link no laranja do botão e o anel do claro no `#ff6600`, como no sistema de origem (pedido #115). **Não saiu sozinha**: foi publicada dentro da `0.56.0` |
| `0.56.0` | Os modos de leitura no app inteiro: `AppShell highContrast` (o alto contraste, a forma "C") e `textSize="lg"` (o texto grande, a forma "B"), que marcam também a raiz da página; a Ember recebe os dois ([ADR-0090](decisions/0090-o-alto-contraste-e-o-texto-grande-no-app.md)) — pedido #116. **Publicada em 05/11/2026** (por volta das 12:43, Brasília, medido no npm), pelo terminal do Victor. Leva a `0.55.0` junto |
| `0.57.0` | As tabelas com linha (`dividers` na `Table` e na `DataGrid`), o cabeçalho preso à página (`DataGrid stickyHeader="page"`), o degradê permitido ([ADR-0091](decisions/0091-o-degrade-e-permitido.md)) e cinco consertos do site — pedido #117. **Não saiu sozinha**: foi publicada dentro da `0.59.0` |
| `0.58.0` | O movimento (o escolhido desliza, os menus entram, o arrasto anda — web e nativo), `DataGrid fit`, as tabelas do site em `DataGrid` e as 23 receitas como telas de produto — pedido #118. **Não saiu sozinha**: foi publicada dentro da `0.59.0` |
| `0.59.0` | A auditoria externa, os consertos de código: o `KPI` com barras, o `Toast` do nativo para o VoiceOver, o `ToastHost` e o `BottomNav` sem `SafeAreaProvider`, os hooks do `CodeBlock` e do `Banner`, o portal do `Menubar`, as fichas e as licenças — pedido #119. **Publicada em 06/11/2026** (por volta das 13:52, Brasília, medido no npm), pelo terminal do Victor. Leva a `0.57.0` e a `0.58.0` junto |
| `0.59.1` | A auditoria externa, as travas e o processo: os cabeçalhos de segurança do site, nenhum aceite de alerta sobrando e as travas 4b, 12, 19, 21b, 31, 31b e 44 — pedido #120. **Não saiu sozinha**: foi publicada dentro da `0.61.0` |
| `0.60.0` | A auditoria externa, o que muda aparência: o escolhido que se vê no alto contraste (a forma "B"), o código da esquerda para a direita numa página da direita para a esquerda, o "Full width" que faz a peça crescer, a lupa do topo e os exemplos que deixam trocar — pedido #120. **Não saiu sozinha**: foi publicada dentro da `0.61.0` |
| `0.61.0` | As pendências antes da 1.0: os pontos de quebra em `em` ([ADR-0092](decisions/0092-os-pontos-de-quebra-seguem-a-fonte.md)), as outras sete peças do alto contraste, o `onClick` do item do `Header` e as molduras do site que crescem com o conteúdo ([ADR-0093](decisions/0093-a-moldura-cresce-com-o-conteudo.md)) — pedido #121. **Publicada em 07/11/2026** (entre 08:45 e 08:49, Brasília, medido no npm), pelo terminal do Victor. Leva a `0.60.0` e a `0.59.1` junto |
| `0.62.0` | A logo nova (a estrela completa perto do nome em Sora ExtraBold) e as decisões da auditoria externa: `icon` no `IconButton` do nativo, o `Accordion` de lado que abre o primeiro item, o `MediaEmbed` só com `https:` e as fichas sem número de ADR — pedido #122. **Publicada em 07/11/2026** (entre 19:45 e 19:46, Brasília, medido no npm), pelo terminal do Victor, da junção do pedido #123 |
| `0.62.1` | Os READMEs dos sete pacotes em inglês (o texto da página de cada um no npm), sem o processo interno e com os links completos do GitHub; nenhum código muda — pedido #124. **Publicada em 08/11/2026** (entre 09:08 e 09:16, Brasília, medido no npm), pelo terminal do Victor |
| `0.63.0` | O primeiro lote da Fase 1, sem mudança de aparência: o `Link external` diz ao leitor de tela que abre noutra aba (`externalLabel`), uma região de avisos só com provedores aninhados, o `SegmentedControl` com `className` e as fichas que mentiam — pedido #126. **Publicada em 09/11/2026** (entre 19:30 e 19:36, Brasília, medido no npm), pelo terminal do Victor |
| `0.64.0` | O meio-marcado do `Checkbox` (D-00): o "selecionar todos" da `DataGrid` com parte das linhas escolhida mostra o tracinho (a forma "B", desenhada como o visto), e o `Checkbox` solto ganha `indeterminate` (só web); a ficha do `SegmentedControl` deixa de dizer que ele rola — pedido #128. **Publicada em 10/11/2026** (entre 18:43 e 18:48, Brasília, medido no npm), pelo terminal do Victor |
| `0.65.0` | O `DatePicker` da web fica vermelho no erro (`aria-invalid`, também pelo `Field`) e o calendário aberto prende o foco (o Tab dá a volta dentro; o `Popover.Close` escondido que o motor exige) — aprovados pelo Victor em 14/10/2026 e construídos no pedido #130. **Publicada em 11/11/2026** (entre 17:08 e 17:14, Brasília, medido no npm), pelo terminal do Victor |
| `0.66.0` | O campo com erro é o da referência, na web e no nativo, com a Ember: o fundo não muda, a borda fica no vermelho da frase de erro, o rótulo do campo fica vermelho, a caixa marcada com erro fica vermelha cheia e a chave não muda ([ADR-0094](decisions/0094-o-invalido-e-o-da-referencia.md)); e a caixa de marcar do nativo com o canto de 8 — pedido #131. **Publicada em 12/11/2026** (entre 07:57 e 08:08, Brasília, medido no npm), pelo terminal do Victor |
| `0.67.0` | O erro do `Field` chega às quatro peças que faltavam (web): `aria-invalid` no `NumberField`, no `OTPField`, no `InputGroup` e no `FileInput`, que ficam como os outros campos com erro — o fundo igual, a borda e o rótulo no vermelho da frase de erro; e um exemplo com erro de cada uma no site — pedido #133. **Publicada em 12/11/2026** (entre 15:08 e 15:21, Brasília, medido no npm), pelo terminal do Victor |
| `0.68.0` | O `Field` dá o nome e a frase de erro ao campo do `NumberField`, do `OTPField`, do `InputGroup` e do `FileInput` (web): `aria-labelledby`, `aria-describedby` e `aria-invalid`, e o `Field` que nomeia o campo deixa de ser grupo; nada muda na tela — pedido #135. **Publicada em 13/11/2026** (entre 17:58 e 18:09, Brasília, medido no npm), pelo terminal do Victor |
| `0.69.0` | As setas apontam para onde se lê na escrita da direita para a esquerda: `direction` no `AureaProvider` do nativo, e a seta que vira no `Breadcrumb`, na `Pagination`, no `Carousel`, na `NavList`, nos submenus, na `InterAgentMessage` e na `DataGrid` (web) e na `NavList` e no submenu do `DropdownMenu` (nativo) — pedido #138. **Publicada em 14/11/2026** (entre 13:49 e 13:58, Brasília, medido no npm), pelo terminal do Victor |
| `0.70.0` | O lote maior: o `Stepper` em pé (`orientation`, web e nativo), os modos de leitura no `AureaProvider` do nativo (`highContrast`, `textSize`), o `Input` e o `Field` do nativo como os da web, o painel do `AppShell` que não se corta sob a barra rente (S-12), o arco do `Card accent` no nativo, a marca do escolhido no fim da linha (D4), a linha das `Tabs` `secondary` e entre os grupos da `ListBox` e os acertos de medida — pedido #140. **Publicada em 15/11/2026** (entre 13:41 e 13:51, Brasília, medido no npm), pelo terminal do Victor |
| `0.71.0` | Os padrões da referência: o `Button` sem tom é o principal (o botão de ligar continua o cinza), o `Alert` sem tom é o neutro (`neutral`), o `Drawer` da web sai de baixo, a `ConfirmDialog` ignora o Esc, e as `Tabs` `secondary` enchem a fila — o D3 e o 2-C b, pedido #142. **Publicada em 16/11/2026** (entre 07:09 e 07:20, Brasília, medido no npm), pelo terminal do Victor |
| `0.72.0` | O tema do sistema: a página sem `data-theme` segue o claro ou o escuro do computador (`prefers-color-scheme`), e fica no claro quando ele não diz — CSS puro, pelas cópias da montagem; o tema alternado parte do sistema; no nativo, sem o tema do aparelho, o `AureaProvider` fica no claro — o D16, pedido #144. **Publicada em 16/11/2026** (entre 15:35 e 15:47, Brasília, medido no npm), pelo terminal do Victor |
| `0.73.0` | O `onPress` na web, com o mesmo nome do nativo (o `onClick` continua, como apelido), no `Button`, no `IconButton`, no `ToolbarButton`, no `CloseButton`, no `Card` e nos itens de oito peças de navegação e menu — o DOC-11; e as peças de leiaute independentes: a `Sidebar` fora do `AppShell` com a largura dela, o `SegmentedControl` do tamanho do conteúdo numa coluna e o `TableOfContents` que estica sem empurrar o vizinho — o PV-14, pedido #146. **Publicada em 18/11/2026** (entre 17:41 e 17:51, Brasília, medido no npm), pelo terminal do Victor |
| `0.74.0` | Onde os itens de lista começam (o achado 1 do 2-D): a `ListBox`, o menu e a `NavList` começam a 16 da borda, como a `Sidebar`, nos dois lados, no fim da curva de 18; o título da seção e a marca do escolhido acompanham; no nativo, o item do `DropdownMenu` também — pedido #148. **Publicada em 19/11/2026** (entre 21:29 e 21:39, Brasília, medido no npm), pelo terminal do Victor |
| `0.75.0` | O traço do escolhido e as divisões de dentro: o traço de baixo do escolhido começa a 16, com o texto, e nas `Tabs` `secondary` vai de ponta a ponta (web e nativo); seis divisões de dentro voltam com a linha clara (o `hr`, as fileiras e a citação do `Prose`, o cabeçalho da `NotificationCenter`, a parte legal da `Section variant="footer"` e as ações do menu do celular do `Header`) — o achado 2 do 2-D e o resto da ADR-0072, pedido #149. **Publicada em 20/11/2026** (entre 06:40 e 07:01, Brasília, medido no npm), pelo terminal do Victor |
| `0.76.0` | O 1.0-A: os nomes marcados para sair saem — o `pressed` do `Button` e do `IconButton` (o botão que fica ligado é o `Toggle`; o `ToolbarButton` fica com o dele), `--text-md`/`textMd`, `--font-editorial` e o papel `editorial` do nativo, `--brand-yellow-foreground` e `--brand-yellow-text`; a página Migration diz o que fica no lugar — pedido #152. **Publicada em 22/11/2026** (entre 09:00 e 09:37, Brasília, medido no npm), a primeira pela publicação em etapa (pedido #153): a CI manda os sete para a área de espera e o Victor aprova no npm |
| `0.77.0` | O AUD-1, parte 4: a navegação como a maioria das referências — com o mouse em cima, a aba e o segmento não escolhidos vão à cor do texto; o item indisponível (`disabled`) na aba do `Tabs`, no segmento do `SegmentedControl` (web e nativo) e no item da `Sidebar`, apagado, que não muda com o mouse e segue no Tab como o da `NavList` — pedido #155. **Publicada em 23/11/2026** (entre 05:30 e 05:31, Brasília, medido no npm), pela publicação em etapa |
| `0.78.0` | O AUD-1, parte 5: a dica como a maioria das referências — o `Tooltip` invertido (a cor do texto como fundo, a seta junto; o balão do `Chart` não muda), a dica que abre e fecha em 0,1 s (`delay` e `closeDelay`; eram 1,5 s e 0,5 s) e o item da `Sidebar` que escurece ao apertar; a janela fica como era — pedido #158. **Publicada em 23/11/2026** (entre 16:37 e 16:38, Brasília, medido no npm), pela publicação em etapa |
| `0.79.0` | A Rodada 1 das decisões em bloco: o canto da dica em 12 (`--tooltip-radius`, um token só dela), a descrição do `Toast` do nativo em 14, o dígito do `OTPField` da web na letra do texto, a capa em pé do `MediaEmbed` inteira com a capa desfocada atrás, o contorno dos campos da Ember no laranja dela no alto contraste e as cores velhas do painel de saúde que saem — pedido #160. **Publicada em 24/11/2026** (entre 10:12 e 10:13, Brasília, medido no npm), pela publicação em etapa |
| `0.80.0` | Os detalhes do menu, o botão ocupado do nativo e a área de arquivo desativada: o item de perigo no menu da web (`destructive`), a escolha de "uma só" que fecha o menu da web, o menu e o popover do nativo que se apagam ao fechar, a seta de ponta fina (web e nativo), `loading` no `Button` do nativo e `disabled` no `FileInput` da web — pedido #161. **Publicada em 24/11/2026** (entre 18:02 e 18:03, Brasília, medido no npm), pela publicação em etapa |
| `0.81.0` | O formulário, o interruptor, o nome em inglês e a rodinha com menos movimento: `onCheckedChange` no `Switch` (web e nativo), `name`, `required` e `defaultValue` no `Combobox` e no `MultiCombobox` da web, `useResponsiveValue` (o `useValorResponsivo` fica como apelido), a rodinha e o círculo sem fim que giram devagar com menos movimento, e as Actions da CI nas versões novas com o robô de atualização só para elas — pedido #162. **Publicada em 24/11/2026** (entre 21:57 e 21:58, Brasília, medido no npm), pela publicação em etapa |
| `0.81.1` | As promessas públicas dizem a verdade (o UDS-A1): o contrato publicado e as descrições dos sete pacotes em inglês, a promessa de acessibilidade que diz o que se mede hoje (`measuredToday` e `knownGaps`) e o `no-gradients` fora do arquivo de tokens; nenhuma peça muda — pedido #164. **Publicada em 25/11/2026** (entre 19:21 e 19:22, Brasília, medido no npm), pela publicação em etapa |
| `0.82.0` | O lote 106: o canto contínuo na web (onde o navegador desenha o `corner-shape`), o botão de recolher do `AppShell` na barra de cima (a troca da ADR-0056), o `AppShell` sem itens não desenha a lateral (SYL-01), o nome do comando do bash em destaque no `CodeBlock` e a ficha do `KPI` com o espaço que não quebra — pedido #170. **Publicada em 26/11/2026** (entre 18:15 e 18:16, Brasília, medido no npm), pela publicação em etapa |
| `0.83.0` | Os lotes 108 a 111 numa versão só: a marca e a pessoa no centro da trilha da `Sidebar` com `panel`, as abas a 8 do painel (web e nativo), o `Input type="time"` que só se digita, nada some no alto contraste do Windows, a `DataGrid` na TanStack Table 9 (pode quebrar a compilação) e o Shift+clique na caixinha, no rádio e na chave — pedido #171. **Publicada em 27/11/2026** (entre 08:15 e 08:16, Brasília, medido no npm), pela publicação em etapa |
| `0.83.1` | A distribuição (o lote 112): o `Collapsible` desativado volta a ficar no Tab, as provas na Base UI 1.9.0 (o `@aurea-uds/react` pede `^1.9.0`), o site sai comprimido e o tipo de módulo declarado no `core`, nos `tokens` e nas `fonts` (SOCK-03); nenhuma peça muda na tela — pedido #173. **Publicada em 27/11/2026** (entre 16:59 e 17:00, Brasília, medido no npm), pela publicação em etapa |
| `0.84.0` | Os lotes 117 e 115: o item de uma linha das listas volta à cápsula, o disco do `BottomNav` `circle-bold` que alarga com o nome (E15), a `BottomSheet` do nativo que sobe com o teclado, o "ir para a última" da `MessageList`, o item desativado da `CommandPalette`, as regras da direita para a esquerda com qualquer idioma (D-01) e a paridade web × nativo do `Alert`, do `Combobox` e da `Timeline` — pedido #175. **Publicada em 28/11/2026** (entre 12:15 e 12:16, Brasília, medido no npm), pela publicação em etapa |
| `0.85.0` | O lote 119, os nove itens da AUD-1: `justify` na `Stack`, o `gap` com os passos da escala, `brand` no `AureaProvider` da web, o passo `pending` e a cápsula do `InvocationPanel`, o `disabled` no item da `TreeView`, na etapa do `Stepper` e no `BottomNav`, `layout` na `DataList`, `visible` no `PasswordField` e a linha do `Stepper` deitado do nativo — pedido #177. **Publicada em 28/11/2026** (entre 17:13 e 17:14, Brasília, medido no npm), pela publicação em etapa |
| `0.86.0` | O lote 120, quatro defeitos de CSS: no celular a densidade volta a mudar o recheio do cartão (D1), as letras de 11 e 12 escritas à mão passam ao `--text-xs` (D14), o esqueleto da tela em `100dvh` (D27) e a gaveta aberta de dentro de uma janela fica na frente (`--z-drawer` 80) — pedido #179. **Não saiu sozinha**: foi publicada dentro da `0.87.0` |
| `0.87.0` | O lote 121, as lacunas do nativo: as abas do `Tabs` (a cápsula) com 44 de toque, a bolinha do `Switch` no tempo e na curva dos tokens e doze números escritos à mão no nativo que viram o token de mesmo valor — pedido #181. **Publicada em 29/11/2026** (entre 12:42 e 12:43, Brasília, medido no npm), pela publicação em etapa. Leva a `0.86.0` junto |
| `0.88.0` | O lote 120b, dois defeitos de CSS: no celular o toque não deixa a peça acesa (toda regra de mouse em cima dentro de `@media (hover:hover)`, o D5) e nenhuma fresta entre os pontos de quebra (a escrita de faixa, `width < 48em`, o D2); e, no site, a lupa do celular redonda — pedido #182. **Publicada em 30/11/2026** (entre 07:43 e 07:44, Brasília, medido no npm), pela publicação em etapa |
| `0.89.0` | O lote 124, a base dos efeitos com vida (o 1.0-G, onda 2): as molas como tokens (`--spring-*`, `t.spring`), o `Button` cujo texto, ícone e largura mudam com mola e o segurar para confirmar (`onHoldConfirm`), o número do `KPI` que rola, o `Slider elastic`, o `ThemeToggle` que gira e o `transition` dele (só web), web e nativo — a regra de movimento nova ([ADR-0096](decisions/0096-as-molas-e-a-regra-de-movimento-nova.md)) — pedido #183. **Publicada em 30/11/2026** (entre 17:33 e 17:34, Brasília, medido no npm), pela publicação em etapa |
| `0.90.0` | O lote 125, as três variações do `CodeBlock` (só web): `wrap` (a linha longa desce), `highlightedLines` e `diff` (a linha marcada, a acrescentada e a retirada) e `maxLines` (o código recolhido, com o botão de abrir) — pedido #184. **Publicada em 01/12/2026** (entre 04:58 e 04:59, Brasília, medido no npm), pela publicação em etapa |
| `0.91.0` | O lote 126, a borda que soma 1: o recheio do campo e do menu desconta a espessura da borda transparente — o texto do campo a 12, o item do menu a 20 e a janelinha a 16, como os tokens mandam (eram 13, 21 e 17), web e nativo; a borda fica, para o foco, o erro e o alto contraste — pedido #185. **Publicada em 01/12/2026** (entre 05:54 e 05:55, Brasília, medido no npm), pela publicação em etapa |
| `0.92.0` | O lote 127, três defeitos de CSS: o tema dentro do tema (o campo do escuro → claro → escuro e do `Card variant="contrast"` não some mais, D19), o recorte de 2 entre as fotos do `AvatarGroup` e 104 números escritos à mão que viram o token de mesmo valor (D13), sem mudar a tela — pedido #186. **Publicada em 01/12/2026** (entre 14:10 e 14:14, Brasília, medido no npm), pela publicação em etapa |
| `0.93.0` | O lote 128, web e nativo iguais, a parte 2: o `Avatar` do nativo com `tone` e `emphasis="soft"`, o `Accordion` da web controlado (`value`, `onValueChange`) e o `Separator` da web com `label` — pedido #187. **Publicada em 01/12/2026** (entre 17:24 e 17:25, Brasília, medido no npm), pela publicação em etapa |
| `0.94.0` | O lote 130, web e nativo iguais (parte 3): o que só o nativo tinha vai à web, com o nome do nativo — quinze itens, como `Tabs justify`, `Stepper doneIcon`, `Skeleton isLoading` e `Grid minColumnWidth` — pedido #190. **Publicada em 02/12/2026** (entre 08:55 e 08:59, Brasília, medido no npm), pela publicação em etapa. |
| `0.95.0` | O lote 131, as medidas, a primeira leva: catorze medidas de campos, menus e janelinhas, pela maioria das referências — pedido #189. **Publicada em 02/12/2026** (entre 17:32 e 17:33, Brasília, medido no npm), pela publicação em etapa. |
| `0.96.0` | O lote 132, os efeitos com vida, a primeira leva: oito peças da web e quatro do nativo com as molas ([ADR-0096](decisions/0096-as-molas-e-a-regra-de-movimento-nova.md)) — pedido #191. **Não saiu sozinha**: foi publicada dentro da `0.98.0` |
| `0.97.0` | O lote 133: o item do menu do nativo em cápsula — pedido #193. **Não saiu sozinha**: foi publicada dentro da `0.98.0` |
| `0.98.0` | O lote 134: as lacunas da web de A a K — pedido #192. **Publicada em 02/12/2026** (entre 18:09 e 18:10, Brasília, medido no npm), pela publicação em etapa. Leva a `0.96.0` e a `0.97.0` junto. |
| `0.99.0` | O lote 135: os campos de texto com vida — pedido #194. **Não saiu sozinha**: foi publicada dentro da `0.100.0` |
| `0.100.0` | O lote 136: a navegação com vida, e o nativo com o que a web já tinha nas etapas e na lista de destinos — pedido #195. **Publicada em 03/12/2026** (entre 06:43 e 06:45, Brasília, medido no npm), pela publicação em etapa. Leva a `0.99.0` junto. |
| `0.101.0` | O lote 137: o que abre por cima com vida — os menus, as janelas, as janelinhas, a dica e os avisos — pedido #196. **Não saiu sozinha**: foi publicada dentro da `0.108.0` |
| `0.102.0` | O lote 138a: o conteúdo com vida; o cartão com a sombra fina — pedido #197. **Não saiu sozinha**: foi publicada dentro da `0.108.0` |
| `0.103.0` | O lote 139: os campos de escolha com vida; o `DateField` e o `TimeField` chegam (web) — na leva do pedido #201. **Não saiu sozinha**: foi publicada dentro da `0.108.0` |
| `0.104.0` | O lote 138b: os dados com vida; no nativo, a tabela listrada e a de fileiras — na leva do pedido #201. **Não saiu sozinha**: foi publicada dentro da `0.108.0` |
| `0.105.0` | O lote 142, as decisões paradas: o nome com descrição do rádio e da chave, o brilho de "trabalhando", o `Accordion` com título e o número que rola sem o "0" — na leva do pedido #201. **Não saiu sozinha**: foi publicada dentro da `0.108.0` |
| `0.106.0` | O lote 138c: os agentes com vida — na leva do pedido #201. **Não saiu sozinha**: foi publicada dentro da `0.108.0` |
| `0.107.0` | O lote 141: as provas que reprovavam às vezes na CI, consertadas na causa — na leva do pedido #201. **Não saiu sozinha**: foi publicada dentro da `0.108.0` |
| `0.108.0` | O lote 140: as listas com vida, e o `Combobox` da web igual ao do nativo — pedido #201. **Publicada em 03/12/2026** (entre 21:01 e 21:03, Brasília, medido no npm), pela publicação em etapa. Leva da `0.101.0` à `0.107.0` junto. |
| `0.109.0` | A leva 143 a 145: a paridade nos dois sentidos e a borda transparente que deixa de somar 1 nas peças que faltavam — pedido #202. **Publicada em 04/12/2026** (entre 12:36 e 12:37, Brasília, medido no npm), pela publicação em etapa. |
| `0.110.0` | O lote 146: as últimas medidas, o React Native mínimo no celular e a folha compactada — pedido #203. **Publicada em 04/12/2026** (entre 17:49 e 17:50, Brasília, medido no npm), pela publicação em etapa. |
| `0.111.0` | A leva 147 a 152: o resto dos efeitos do kit nas peças que já existem — pedido #204. **Publicada em 05/12/2026** (entre 12:41 e 12:42, Brasília, medido no npm), pela publicação em etapa. |
| `0.112.0` | O lote 153: os últimos efeitos do kit — o "Escrever" da lateral, a inclinação da abertura, o `CostMeter` em barras, a olhada rápida do nativo e o anel do retrato — pedido #205. **Não saiu sozinha**: foi publicada dentro da `0.113.0` |
| `0.113.0` | A leva de 09/12/2026: o padrão novo do `AppShell` ([ADR-0097](decisions/0097-o-padrao-novo-do-appshell.md)), os consertos da lateral, a trava do site e a página de acessibilidade com a WCAG 2.2 — pedido #206. **Publicada em 10/12/2026** (entre 04:45 e 04:46, Brasília, medido no npm), pela publicação em etapa. Leva a `0.112.0` junto. |
| `0.114.0` | As correções da auditoria independente da Codex, a primeira leva (os lotes A e B, sem mudança na tela) — pedido #207. **Publicada em 10/12/2026** (entre 21:59 e 22:00, Brasília, medido no npm), pela publicação em etapa. |
| `0.115.0` | As correções da auditoria independente da Codex, a segunda leva (o lote C, o que muda aparência, e o lote D, o site montado do npm) — pedido #208. **Publicada em 12/12/2026** (entre 13:43 e 13:45, Brasília, medido no npm), pela publicação em etapa. |
| `0.115.1` | As correções da revalidação independente da Codex da 0.115.0 — pedido #209. **Publicada em 14/12/2026** (às 08:24, Brasília, medido no npm), pela publicação em etapa. |
| `0.116.0` | As correções da reauditoria independente da Codex da 0.115.1; entre elas, o `DatePicker` do nativo no navegador com o calendário e o seletor de hora da Aurea — pedido #210. **Publicada em 16/12/2026** (entre 12:00 e 12:02, Brasília, medido no npm), pela publicação em etapa. |
| `0.116.1` | As seis correções da reauditoria independente da Codex de 21/12/2026 (AUR-024, 025, 026, 028, 029 e 036), revalidadas por ela antes de publicar, e a cor dos rótulos do gráfico com o Recharts 3.11 — pedido #216. **Publicada em 22/12/2026** (entre 11:38 e 11:39, Brasília, medido no npm), pela publicação em etapa. |
| `0.117.0` | Os doze primeiros consertos da verificação de prontidão da 1.0 (27/12/2026): o formulário, as listas de escolha pelo `value`, as datas no celular e o ano certo, o Parar da conversa, a mídia que troca de endereço, o teclado da `DataGrid`, o botão ocupado no foco, a fila de arquivos, os nomes no leitor de tela, a gaveta com letra aumentada e as três páginas do site que abriam cobertas — pedido #222. **Publicada em 29/12/2026** (entre 08:11 e 08:12, Brasília, medido no npm), pela publicação em etapa. |
| `0.118.0` | A segunda parte dos consertos da verificação de prontidão da 1.0: na web, a `DataGrid` que fica na página e a caixa do cabeçalho que não trava (`isRowSelectable`), as opções do `RadioGroup` e do `CheckboxGroup` dentro de qualquer caixa, o `Field` na página de servidor, o foco do `Form` e o Esc da busca; no site, o Início, o Quick Start, os títulos, as caixas de exemplo, os Tokens e a Saúde — pedido #223. **Publicada em 29/12/2026** (entre 19:31 e 19:32, Brasília, medido no npm), pela publicação em etapa. |
| `0.119.0` | A terceira parte dos consertos da verificação de prontidão da 1.0: `keywords` na `CommandPalette`, o botão de copiar opaco no `CodeBlock`, o foco que não some atrás do topo nem da `BottomNav`, o corpo das janelas que rola no Tab e o tipo do `onToggle` da `AutomationCard`; no site, o código que funciona colado, os exemplos parados, a busca por outras palavras, o celular, o texto público e as páginas menores — pedido #224. **Publicada em 30/12/2026** (entre 10:21 e 10:22, Brasília, medido no npm), pela publicação em etapa. |
| `0.120.0` | A quarta parte dos consertos da verificação de prontidão da 1.0: na web, a letra de cada peça é dela, nada some no fundo, o espaço estreito, as peças em pé, o `Chart`, os nomes do nativo aceitos e o app que leva só o `Button` com 17 KB; no nativo, o `Stepper` deitado, o teclado, o VoiceOver e os detalhes que a web já tinha; os pacotes em inglês; no site, o que instalar, os guias, a página de Tokens e a de licenças — pedido #225. **Publicada em 31/12/2026** (entre 08:00 e 08:01, Brasília, medido no npm), pela publicação em etapa. |
| `0.121.0` | As decisões de aparência e de nomes antes da 1.0: um nome para cada ideia, nos dois alvos, com o antigo valendo ([ADR-0098](decisions/0098-os-nomes-que-a-1-0-congela.md)); a tabela que cabe na caixa, os selos que se veem no claro, o gráfico da Ember no laranja dela, os 44 no toque, a alça de arrastar que abre "subir" e "descer", o desenho do celular igual à web; 19 cores sem uso saem; e o site no tema do computador — pedido #226. **Publicada em 31/12/2026** (entre 15:13 e 15:15, Brasília, medido no npm), pela publicação em etapa. |
| `0.121.1` | O que a rodada completa nos três navegadores achou, na primeira vez em que passou inteira (24 de 24 partes): o foco que volta à linha da `DataGrid` no Firefox e no Safari, a página que não pula no Firefox com `stickyHeader="page"`, o botão de legenda do `MediaPlayer` que acompanha a mudança por fora e, no site, a lateral que não sobe no fim da página com menos movimento — pedido #227. **Publicada em 01/01/2027** (entre 18:20 e 18:21, Brasília, medido no npm), pela publicação em etapa. |
O detalhe de cada versão está no [`CHANGELOG.md`](CHANGELOG.md).

**A fila inteira, com a pesquisa de como as referências fazem cada item, está fora do
repositório** (era o `docs/FILA.md`, fotografia de 01/10/2026; saiu em 07/10/2026 com as
referências). Peça ao Victor o documento de achados mais novo para conferir se ela envelheceu.

### O próximo passo

1. **O repositório está aberto desde 24/09/2026**, com um commit só. O histórico antigo e o diário
   ficaram no privado (`aurea-uds-privado`), que não recebe mais envios. Termos técnicos
   consagrados ficam em inglês (mobile, bundler, pull request, issue) — decisão do Victor, 24/09.
   - **TUDO O QUE É PÚBLICO É EM INGLÊS** (ordem do Victor, 07/11/2026: *"tudo deve ser em inglês"*): o README, o
     `CONTRIBUTING.md`, o `SECURITY.md`, os modelos de issue e de pedido, a descrição do repositório, o site, as notas de
     versão e os READMEs dos pacotes (estes no lote seguinte ao de 07/11). Os documentos de trabalho (este arquivo, o
     `CHANGELOG.md`, as ADRs, os commits) continuam em português até ele dizer o contrário.
   - **A Aurea não se anuncia como "feita para baixa visão"** (o Victor, 07/11/2026: *"é mentira, isso era da fonte
     antiga"*): a promessa era da Atkinson. O que se diz é o que se prova — o contraste medido, o foco visível, o toque
     de 44, os modos de alto contraste e de texto grande. Descrever um recurso para quem enxerga pouco continua certo;
     dizer que a Aurea inteira é para baixa visão, não.
2. **A sessão do app adota as peças novas** e mede no aparelho.
3. **Lote 3 — "pode" dado em 24/09/2026:** M-01 (`render` em todos) · M-02 (`classNames` por
   parte) · B-02 (`Text`/`Heading`) · A-04 (nome de ícone checado pelo TypeScript) · B-09 (foco
   com uma linha). Na leitura de 24/09/2026, ele vem **antes** da `1.0`, porque muda a estrutura
   das peças.
   - **Lote 3 FECHADO em 25/09/2026, na versão `0.12.0`**, na branch `claude/friendly-cerf-ctu0v7`.
     O E2 e o M-01 entraram nele, e o `ThemeToggle` também (botão de claro e escuro: lua cheia
     escura no claro, sol cheio amarelo no escuro — aprovado pela imagem em 25/09/2026). **Empurrada
     com o "pode" de 25/09/2026, juntada no pedido #8 e publicada dentro da `0.12.1`.**
   - **A-04 feito.** Pode quebrar a compilação de quem passa ícone numa variável `string`.
   - **B-09 feito e aprovado pela imagem** (25/09/2026): foco de `--focus-width`/`--focus-offset`,
     `check 44`. Os itens de menu ganham a linha de foco, como na referência.
   - **ADR-0052 feita e aprovada pela imagem** (25/09/2026): o botão só de ícone é redondo.
   - **B-02 feito e aprovado pela imagem**, no modelo da referência (25/09/2026): lista fechada de papéis
     (título 1–6, texto, texto pequeno, texto mínimo, código), mais `Heading`, `Paragraph` e
     `Code`, nos dois alvos. O `Text` do nativo que já existe fica.
   - **M-01 só em `Button`, `IconButton` e itens de navegação; M-02 descartado; E2 entra aqui**
     (decisões do Victor, 25/09/2026 — ver "Lote E e decisões", abaixo).
   - **`0.12.1` publicada em 26/09/2026** (pedidos #9 e #10): E10 (recuo de baixo das três
     folhas), E9 (`LinkButton` no nativo) e E11 (`Grid` reparte a sobra). **Falta o aceite de
     aparelho** dos blocos E9, E10 e E11 do `apps/native-smoke`.
     **E4b fechado sem defeito (30/09/2026):** a lista do `Combobox` rola; a testada no app era
     curta. As cópias de diagnóstico R0 a R5 saíram do `apps/native-smoke`.
4. **Lote E** saiu na `0.11.0` — ver "Lote E e decisões de 25/09/2026", abaixo.
5. **Lote 5** (componentes novos e o resto): N-01 a N-09 · B-11 · B-13 · C-11 · C-12 · C-14 ·
   M-03 · M-04. Só acrescenta, então cabe depois da `1.0`.
6. **Lote F (nativo), `0.14.0`, publicado dentro da `0.14.1` em 02/10/2026:** R-10, R-12, R-14,
   R-16, R-19 — propostas aprovadas pelas pranchas (*"ok, 30 e 24"*). **Falta o aceite de
   aparelho** dos blocos LF do `apps/native-smoke`. O que falta da fila está na
   a fila de 01/10/2026 (fora do repositório), §8.
7. **`0.15.0`, publicada em 02/10/2026** (pedido #27), pelo terminal do Victor: R-11 (toda prop de ícone do nativo aceita
   o próprio desenho do app, `AureaIcon`) · R-15 (o glifo do `EmptyState` numa moldura redonda —
   a "C" da prancha; a `illustration` foi reprovada e saiu) · R-18 (`Timeline` com `icon`, `tone`,
   `trailing` e `between`) · R-21 (`FileInput` em `/system/file`) · R-22 (o `PhotoInput` abre a
   foto; miniatura quadrada de 64, X todo fora) · E13 (no navegador, o nativo manda
   `useNativeDriver: false`). Escolhas do Victor: *"1 c, 2 sim, 3 sim"* e *"B pode seguir"*. Falta
   o aceite de aparelho dos blocos R-11, R-15, R-18, R-21 e R-22.
8. **`0.16.0`, publicada em 02/10/2026** (por volta das 19:45, Brasília), pelo terminal do Victor: no tema claro, a letra de destaque passa do
   marrom ao amarelo escurecido `#826202` ([ADR-0054](decisions/0054-no-tema-claro-a-letra-de-destaque-e-ouro-escuro.md)),
   a "D" da prancha (*"D"*). As fotos do catálogo vieram da CI no pedido #30 (o `main` voltou ao
   verde em 02/10/2026).
9. **`0.16.1`, publicada em 03/10/2026** (por volta das 08:40, Brasília), pelo terminal do Victor,
   da junção do pedido #33: o círculo do `BottomNav` `circle-bold` virava um risco no app rodando no
   navegador — o `react-native-web` passa `flex: 0` cru para o CSS. E na barra estreita
   (`width="content"`) o rótulo cortava dentro do círculo, na web e no nativo. Aprovado pela
   imagem (*"pode"*). Para a barra menos larga, o app passa `width="content"`.
10. **`0.17.0`, publicada em 03/10/2026** (por volta das 16:50, Brasília), pelo terminal do Victor, da junção do pedido #35 ([ADR-0055](decisions/0055-a-barra-de-baixo-fica-parada-e-mais-baixa.md)):
   o `BottomNav` não anda mais quando se troca de aba (o nome escolhido engrossava, e o círculo do
   `circle-bold` era o próprio item); fica mais baixa (54 a 62, era 73), com o nome
   colado no ícone; e ganha `capsule` e `expand` (só o escolhido mostra o
   nome — exceção, por ordem do Victor, à regra "o nome nunca some"). A "B" da bancada já existia:
   é o `pill`. O app não muda nada para a barra parar e afinar. Falta o aceite de aparelho (bloco
   `0.17` do `apps/native-smoke`).
11. **`0.18.0`, publicada em 03/10/2026** (por volta das 22:18, Brasília), pelo terminal do Victor,
   da junção do pedido #38 — o Lote G, aprovado pela bancada (*"pode, aprovado o lote G"*). Quatro pedidos de um consumidor novo, da web (a fila de 01/10/2026 (fora do repositório), §9): AN-07 (o
   `Progress` sem total, com `detail` e `tone`), AN-08 (`Grid` com `min` por nome), AN-04 (`NavList`
   com `avatar` e `indicators`) e AN-01 (o `AppShell` com o botão de recolher na junção e a trilha
   sozinha entre 1024 e 1279 — [ADR-0056](decisions/0056-a-lateral-recolhe-pelo-botao-na-juncao.md)).
   O shell vivo se mede no banco novo `apps/keyboard-probe/shell.html`. Falta o aceite de aparelho
   (blocos AN-07, AN-08 e AN-04 do `apps/native-smoke`). ⚠ O empacotador do app reescreve `:dir(rtl)` e a regra deixa de pegar:
   na folha do core, direção se resolve com propriedade lógica, não com `:dir()`.
12. **`0.19.0`, o Lote H, publicado dentro da `0.19.1` em 04/10/2026** (pedido #40) — os quatro pedidos que
   faltavam do consumidor novo da web (a fila de 01/10/2026 (fora do repositório), §9): AN-06 (`TreeView` que carrega ao abrir,
   `selectedId`), AN-05 (`Gallery` com escolha em lote, vídeo e carga por partes), AN-03
   (`MessageComposer` que anexa, responde e edita) e AN-02 (`MessageList` para conversa longa). **Sem
   dependência nova**: a conversa é uma janela que o app troca pelas pontas, e a Aurea não deixa a
   tela pular (decisão do Victor, [ADR-0057](decisions/0057-a-conversa-longa-e-uma-janela-sem-virtualizacao.md)).
   Medido montado no banco `apps/keyboard-probe/lote-h.html` (`tests/visual/lote-h.spec.ts`). Aprovado
   pela bancada (*"Pode"*, 04/10/2026), com o item da árvore em cápsula, pedido dele olhando a
   bancada. As seis regras de `:dir(rtl)` que sobraram (`Badge`, `Select`,
   `Switch`) ficaram para depois, por decisão dele (a fila de 01/10/2026 (fora do repositório), §6, D-01).
13. **`0.19.1`, publicada em 04/10/2026** (por volta das 18:38, Brasília), pelo terminal do Victor, da junção do pedido #41: no Android o escolhido do `BottomNav`
   saía quadrado no `capsule` e no `circle-bold` (e, pela mesma causa, no `circle`, `circle-raised` e
   `circle-outline`). ⚠ **A regra que custou caro:** no React Native, caixa que só tem
   `borderRadius` e ganha cor DEPOIS de montada não recebe o raio no Android (react-native#52415,
   aberto) — ela leva `collapsable={false}`, ou cor/borda desde o começo. Quem cobra:
   `tests/unit/native-capsula-android.test.tsx`. **Aceito no aparelho Android do Victor** em
   04/10/2026 (bloco `0.19.1`, no topo do `apps/native-smoke`: *"deu certo"*). Leva a `0.19.0` junto.
14. **`0.20.0`, o Lote I, feito em 06/10/2026 e publicado dentro da `0.22.0` em 07/10/2026** — o grupo 1 da fila de
   06/10/2026 (a fila agora mora no documento de achados do Victor, fora do repositório), com o
   "pode" do mesmo dia: A5 (o `SegmentedControl` do nativo não quebra o rótulo, e `fullWidth` nos dois
   alvos), C9 e MNT-05 (`panel="plain"` no `Tabs`, nos dois alvos), R-23 (`exif` → `takenAt` no
   `PhotoInput`, e várias fotos de uma vez da galeria), HER-01 (o canto contínuo do iOS em todo o
   nativo), HER-02 (`Alert` e `Toast` com 22, nos dois alvos) e HER-03 (a folha de baixo com 32,
   [ADR-0058](decisions/0058-a-folha-de-baixo-tem-32-de-canto.md)). ⚠ **A regra nova:** todo raio
   do nativo passa por `canto()` (`estilos.ts`); raio escrito à mão reprova em
   `tests/unit/native-canto-continuo.test.tsx`. Aprovado pela bancada (*"pode, folha com 32"*,
   06/10/2026). Falta o aceite de aparelho (bloco `0.20`, no topo do
   `apps/native-smoke`). O LOGO-01 fechou sem peça nova (decisão do Victor: o app usa o encaixe
   `leading` do `Button`).
15. **`0.21.0`, o Lote J, feito em 06/10/2026 e publicado dentro da `0.22.0` em 07/10/2026** — aprovado pela bancada
   (*"aprovado o J"*): CHK-01 (`RadioGroup variant="card"`, o cartão de escolha, no nativo; a pele
   do `Card` mora em `estilos.ts`) e GAR-08 (o cartão clicável na horizontal volta a ter a coluna da
   foto, na web — `:where(.card-interactive)`), mais o achado da medição: o cartão-link e o item de
   menu-link saíam sublinhados. Quem cobra no navegador: `card-horizontal-clicavel.spec.ts` e
   `link-sem-sublinhado.spec.ts`. ⚠ **A lição:** depois de mudar CSS, rodar também os testes de
   navegador (`pnpm exec playwright test`), não só os unitários — o `skin.spec` do Lote I só foi
   pego assim. E a barra de cima do catálogo mostra a contagem de tokens: token novo muda a foto
   `topo` da CI.
16. **`0.22.0`, o Lote K1, feito na madrugada de 06 para 07/10/2026 e publicado em 07/10/2026** (pelo terminal do Victor) — o
   Victor mandou fazer (*"pode fazer o K1 hoje"*) e foi dormir; **aprovado pela bancada em
   07/10/2026** (*"aprovo"*), pedido #46. A página de
   SITE, na web: `Container` (GAR-02), `Grid.Item span` pela camada responsiva (GAR-03, família
   `grid-span`), `Section` com `surface`, `spacing` e `theme` (GAR-04 e GAR-05). E o conserto do
   GAR-05: as 22 regras `[data-theme="light"] X` levam uma guarda de força zero e não vazam mais
   para dentro de uma faixa escura. ⚠ **Regra nova:** seletor de tema claro com descendente leva
   a guarda — `tests/unit/tema-na-secao.test.tsx` reprova quem esquecer. O cabeçalho e o rodapé
   de site (GAR-01 e GAR-06) ficaram para a próxima sessão, por decisão do Victor.

17. **`0.23.0`, o Lote K2, feito em 07/10/2026, aprovado pela bancada** (*"aprovado, B, pode"*) **e
   publicado no mesmo dia** (21:06, Brasília, pelo terminal do Victor, da junção do pedido #48) —
   com o "pode" do Victor (*"pode fazer o GAR-01 e GAR-06"*): o `Topbar` passa a se chamar
   **`Header`** nos dois alvos (*"pode alterar nome não tem problema"*), com o `Topbar` mantido como
   nome antigo; o cabeçalho de site é o `Header` com `items`, `current`, `actions`, `maxWidth` e
   `menuId` (GAR-01); o rodapé é a `Section variant="footer"` (GAR-06). O menu do celular desce
   abaixo da barra (*"Painel que desce"*) e é um **popover** nativo, sem JavaScript — a opção "B" do
   Victor, depois de medido que o `<details>` da primeira versão não fechava com o Esc nem com o
   toque fora. Quem cobra: `site-gar01-06.test.tsx` e `site-gar01-06.spec.ts`. ⚠ **A lição:** o
   Python no Windows grava CRLF; ao reescrever arquivo do repositório com ele, use `newline="\n"`
   e confira com `git ls-files --eol -m`.

18. **`0.24.0`, o Lote K3, feito em 08/10/2026, aprovado pela bancada** (*"aprovado, pode"*) **e
   publicado no mesmo dia** (10:34, Brasília, pelo terminal do Victor, da junção do pedido #50) — com o "pode" do Victor
   (*"pode, e depois GAR-11, GAR-12 e GAR-13"*) e as quatro decisões dele, tomadas depois de ver a
   referência principal: a `Table` ganha `stickyHeader`, `stickyFirstColumn`, `fit` e
   `differencesOnly` (GAR-12 e GAR-13), e a pele do HTML de comparação (`th scope="rowgroup"`,
   `th scope="row"`, `td data-best`, `tr data-same`); a ficha agrupada (GAR-11) é um padrão do
   catálogo com `Card` + `DataList`, sem código novo. Quem cobra: `tabela-gar11-13.test.tsx` e
   `tabela-gar12-13.spec.ts`.

19. **`0.24.1`, feita e aprovada pela bancada em 08/10/2026** (*"aprovado, pode"*) **e publicada no
   mesmo dia** (entre 15:25 e 15:30, Brasília, pelo terminal do Victor, da junção do pedido #53) — três consertos
   de consumidores: R-24 (o selo preso do nativo segue a referência principal: encosta no canto e
   sai 25% do próprio tamanho; mínimo de 16; preso ao círculo do `IconButton`, e não à área de
   toque), o número do KPI da web em `--text-3xl` (a ficha prometia; o CSS não aplicava) e a
   válvula `--chart-text` para o texto do gráfico. ⚠ **A regra nova:** deslocamento em
   porcentagem (`translateX: "25%"`) só existe na Nova Arquitetura do React Native, e o pacote
   aceita desde a 0.76 — no nativo, o deslocamento sai em pontos, a partir da medida da peça.

20. **`0.25.0`, feita e aprovada pela imagem em 08/10/2026** (*"aprovado, pode"*) **e publicada no
   mesmo dia** (entre 17:22 e 17:25, Brasília, pelo terminal do Victor, da junção do pedido #54) — com o "pode" do Victor
   (*"A, pode criar os tokens, pode fazer. e me mostre antes"*), [ADR-0059](decisions/0059-uma-borda-so-no-foco-e-a-aba-escolhida-se-ve.md):
   o foco é **uma linha só** (na peça com borda, a borda vira a cor do foco e o anel encosta nela;
   sem borda, o anel continua afastado; checkbox marcado e switch ligado também) e a **aba
   escolhida se vê** (`--segment` + `--shadow-sm`, no `Tabs` e no `SegmentedControl`, web e
   nativo). ⚠ **A regra nova:** peça nova com borda entra na lista da regra de foco (`aurea.css`,
   logo abaixo do `:focus-visible`); quem cobra é a varredura do catálogo, com Tab, nos três
   navegadores. ⚠ **A lição:** a borda dos botões muda de cor com transição — medir o foco antes
   de ela terminar escondeu metade das peças com duas linhas (39 viraram 84).

21. **`0.26.0`, o Lote L, feita e aprovada pela bancada em 09/10/2026** (*"aprovado, pode"*) **e
   publicada dentro da `0.27.0` no mesmo dia** (pedido #56) — com
   as escolhas do Victor depois de ver a referência principal (*"nome de cor"*, o KPI com direção,
   o resumo como padrão do catálogo), [ADR-0060](decisions/0060-cor-de-categoria-no-selo-e-o-kpi-com-direcao.md):
   GAR-07 (oito cores de categoria no `Badge`, tokens `category-*`, web e nativo), GAR-09 e MNT-04
   (`KPI` com `direction`, `tone`, `directionLabel` e `variant="plain"`, web e nativo; o número do
   nativo em `3xl`, igual à web) e GAR-10 (a caixa de resumo, padrão do `Card` no catálogo). Junto,
   o `.gitattributes` marca os ícones gerados do nativo. ⚠ **A regra nova:** a marcação pura da web
   (`markup.tsx`) não importa o `Icon` (ele usa hook); ícone ali é desenho do CSS por máscara, como
   o menu do `Header` e a seta do `KPI`. ⚠ **A lição:** na bancada do nativo, o provedor precisa do
   `fontFamilies` do app — sem ele o negrito some, e a foto mente.

22. **`0.26.1`, o E16, feita em 09/10/2026 e publicada dentro da `0.27.0` no mesmo dia** (pedido #57;
   *"pode seguir com o E16"*, *"pode faça tudo"*): no navegador
   (`react-native-web`), o `DatePicker` do nativo não abria nada — a biblioteca de data não tem versão
   web. Agora o `<input type="date">` do navegador fica invisível por cima do gatilho da Aurea (a pele é
   a nossa, o calendário é o do navegador), com `showPicker()` no clique e o ícone do campo esticado
   para abrir também dentro de página de outro endereço. ⚠ **A lição:** o `showPicker()` não existe no
   Safari do iPhone e é recusado pelo Chrome em página de outro endereço — por isso o campo fica POR
   CIMA, e não escondido e aberto por código. Quem cobra: `native-e16-datepicker-web.test.tsx`.

23. **`0.27.0`, as cores da paleta de referência, feita em 09/10/2026** (*"pode faça tudo"*),
   [ADR-0061](decisions/0061-as-cores-dos-temas-seguem-a-paleta-de-referencia.md): os neutros e as
   cores de estado dos dois temas seguem a paleta de referência escolhida pelo Victor (nome fora do
   repositório); o amarelo, os raios, a fonte e os ícones continuam os nossos. O fundo cheio de estado
   é o mesmo nos dois temas; letra, ícone, borda e barra usam o par `-400`; o selo cheio é o botão
   cheio. ⚠ **A lição:** cor de FUNDO e cor de LETRA são papéis diferentes, mesmo quando o valor
   coincide num tema — eram o mesmo token, e a troca da paleta mostrou 24 lugares que pintavam letra
   com a cor de fundo. **Aprovada pela bancada em 09/10/2026** (*"aprovado, pode enviar"*), com os três
   tons trocados por outro tom da própria paleta, **e publicada no mesmo dia** (entre 13:13 e 13:19,
   Brasília, pelo terminal do Victor, da junção do pedido #58). Leva a `0.26.0` e a `0.26.1` junto.

24. **`0.28.0`, o Lote M, feita em 09/10/2026** (*"pode construir a 0.28.0"*),
   [ADR-0062](decisions/0062-compartilhar-moldura-e-numeros.md) — os três pedidos do grupo 2 (o site),
   com a pesquisa além da fila de referências, por ordem do Victor: GAR-14 (`share` no `Button` e no
   `IconButton`, web e nativo — detecta o recurso; sem ele, copia e mostra "Link copiado" preso ao
   botão, com a medida dele), GAR-15 (`Image frame="phone"`, moldura GENÉRICA, e a captura do escuro)
   e GAR-16 (`--font-heading`, `--weight-extrabold`, a fonte 800, `numeric`, a tabela com algarismos
   da mesma largura). Junto, o "copiado" que fala e dois consertos do nativo que a `0.27.0` deixou de
   fora (o `Text` com tom e a barra do `Progress` pintavam com a cor de fundo). ⚠ **A regra nova:** o
   aviso preso a um botão tem a MEDIDA do botão — o recheio é UMA regra (`.btn,.toast-anchored`).
   ⚠ **A lição:** no `aurea.js`, rolar o campo do próprio aviso (selecionar o link) disparava o
   "rolou a página, fecha" — medido no navegador, e só lá: o teste de unidade passava.
   **Aprovada pela bancada** (*"aprovado, pode enviar a 0.28.0"*) **e publicada no mesmo dia**
   (entre 19:24 e 19:30, Brasília, pelo terminal do Victor, da junção do pedido #61).

25. **`0.29.0`, o Lote N, feita em 10/10/2026** (*"como recomendado e A, pode construir"*),
   [ADR-0063](decisions/0063-o-cartao-contraste-e-o-traco-de-cor.md) — os dois pedidos de um app do
   nativo: MT-01 (`Card variant="contrast"`: o tema escuro dentro do cartão; no claro, o cartão do
   escuro sem linha; no escuro, o contorno amarelo) e MT-02 (`Card accent`: o traço de 4 no topo, na
   cor CHEIA, exceção à ADR-0061), web e nativo, com o token `--accent-width`. Junto, o conserto que
   o MT-01 achou: uma faixa escura numa página `lory` saía com o escuro da Aurea (desde a `0.22.0`).
   ⚠ **A regra nova:** no nativo, janela que sai do fluxo (folha, diálogo) pinta o FUNDO com
   `useTokensDoApp()` — o `ForaDaMarca` devolve o contexto do app só a quem está dentro dela.
   ⚠ **A lição:** a primeira versão abria a lista do `Select` de dentro do `contrast` com o fundo do
   escuro e a letra do claro; só a bancada no navegador mostrou. E o traço no Android é uma faixa
   recortada no canto, não uma borda mais grossa (react-native#51926, fechada sem conserto).
   **Aprovada pela bancada** (*"aprovado, pode enviar a 0.29.0"*) **e publicada no mesmo dia** (entre
   13:05 e 13:10, Brasília, pelo terminal do Victor, da junção do pedido #63).

26. **`0.30.0`, a rodada 1 do mapa de rede, feita em 10/10/2026** (*"como recomendado, pode construir a
   rodada 1"*), [ADR-0064](decisions/0064-o-mapa-de-rede-rodada-1.md) — os pedidos de um app de
   topologia: o `DependencyGraph` de cima para baixo, arrumado em camadas pelo `elkjs` (peer OPCIONAL
   novo), com ícone, selos e portas no nó; a linha que diz o que é sem cor (traço, peso, marca, número,
   nome da porta nas pontas, legenda); linhas repetidas juntas num botão "×n"; minimapa (fora da lista
   de recusas), botões de zoom, ir até, caminho, vizinhos, esconder sem refazer; texto grande, alto
   contraste e setas; exportar `.drawio` (nosso), PNG e SVG (`modern-screenshot`, peer OPCIONAL novo).
   Junto, MNT-01 (7 nomes na tabela Carbon→Phosphor), MNT-02(a) (o `Icon` da web aceita o desenho do
   app) e MNT-03 (o README manda reiniciar o servidor). ⚠ **As regras novas:** no mapa, a espessura da
   linha vai pela variável do motor (`--xy-edge-stroke-width`) — a folha da Aurea mora numa camada e a
   do motor não; a lista de alças declaradas só vale até a primeira medida; e no mapa de leitura as
   alças existem, escondidas e surdas. ⚠ **A lição:** os três defeitos só apareceram na bancada com o
   código real, e o banco `apps/keyboard-probe/rede.html` importa a folha do motor sem camada — o pior
   caso — para o teste valer para quem a importa assim. **Aprovada pela bancada** (*"aprovado, pode
   enviar a 0.30.0"*) **e publicada no mesmo dia** (por volta das 15:38, Brasília, pelo terminal do
   Victor, da junção do pedido #64).

27. **`0.31.0`, a rodada 2 do mapa de rede, feita em 10/10/2026** (*"como recomendado, pode construir a
   rodada 2"*), [ADR-0065](decisions/0065-o-mapa-de-rede-rodada-2.md) — mexer no mapa: o modo de arrumar
   (`editable`: laço, Shift, arrastar vários, grade de 16, alinhar, distribuir, fixar, reorganizar, setas),
   desfazer como pilha de comandos e o aviso `onLayoutChange`; as rotas do `elkjs` e o desvio pelo
   `@tisoap/react-flow-smart-edge` (peer OPCIONAL novo), com a ponte nossa; rótulos que somem; o
   contêiner `parentId` que fecha, a subárvore por dominador e a nuvem; a árvore e o círculo;
   `visibleOnly` e `layoutWorker`. Junto: o teclado do mapa de leitura (duas paradas por nó, linha em
   inglês, publicado na `0.30.0`) e o aviso de compilação que faltou em quatro versões. ⚠ **As regras
   novas:** frase nova no `AureaStrings` sai com o nome dela sob "⚠ Pode quebrar a compilação" — o check
   31b cobra, contra as frases guardadas no `released-surface.json`; e o rótulo de HTML do mapa fica
   acima das linhas e dos nós (`--graph-label-z`). ⚠ **A lição:** a bancada achou seis defeitos que os
   testes não pegavam (rótulo por baixo do contêiner, botão em cima da porta, clique que escolhia o nó,
   desvio jogado fora, caixa de contêiner na árvore, ícone da nuvem para fora — este, o Victor viu); cada
   um ganhou o teste que reprova sem o conserto. **Publicada em 10/10/2026** (entre 20:25 e 20:29,
   Brasília, medido no npm), pelo terminal do Victor, da junção do pedido #65.

28. **`0.32.0`, o lote único, feita de 11 a 14/10/2026** em 12 passos na branch `claude/lote-q` — a regra
   do Victor de 11/10: a peça é a da referência principal, e por cima só entra o que é da Aurea. A escala
   e a entrelinha, as ações, os campos (`Slider`, `CheckboxGroup`, `ListBox`), a navegação, as janelas, os
   dados, os avisos, o texto, o nativo na escala de toque ([ADR-0066](decisions/0066-a-peca-e-a-da-referencia-e-o-nativo-tem-escala-de-toque.md))
   e as nove peças novas dele, o mapa de rede (MNT-21 a 26), o site no molde da documentação da referência
   ([ADR-0067](decisions/0067-o-site-segue-a-documentacao-da-referencia.md)), o `DatePicker` da web
   ([ADR-0068](decisions/0068-o-datepicker-da-web-e-componente.md)) e a família de cor inteira — `ColorArea`,
   `ColorField`, `ColorPicker`, a trilha de cor do `Slider` e as amostras do `ColorSwatch`, com todos os
   canais e o alfa ([ADR-0069](decisions/0069-escolher-cor-a-excecao-ao-gradiente-e-o-motor-nosso.md)).
   Cada passo aprovado pela bancada; a cor por último (*"continue e tudo aprovado"*, 14/10/2026).
   ⚠ **As regras novas:** o catálogo carrega uma CÓPIA do CSS do core (`apps/catalog/assets/catalog.css`) —
   depois de mexer no core, remontar o catálogo antes de rodar a varredura, ou ela mede o CSS velho; o
   leitor da API soma os ramos de `Base & (A | B)` escrito direto no parâmetro; e o `InputGroup` lê do
   `Input` de dentro o tamanho E a pele (`secondary`); a medida de uma peça muda por CLASSE, nunca pelo
   contexto (`btn-kbd`, e não `.btn .kbd`). ⚠ **A lição:** os passos rodaram só os testes do próprio passo, e a
   suíte INTEIRA de navegador (843 testes, três navegadores), rodada no fechamento, pegou sete defeitos que
   ninguém tinha visto — o foco de duas linhas e a cor que some no alto contraste nas amostras, o Tab que
   descia e voltava no cabeçalho do site, o título quebrado no meio da palavra no celular, o `Kbd` de duas
   alturas e as peças de cor fora das travas de inválido e de máscara. A suíte inteira roda uma vez, no fim do
   lote (a regra de 01/11/2026, em "Como a fila anda"). **Publicada em 14/10/2026** (entre 17:56 e 18:07,
   Brasília, medido no npm), pelo terminal do Victor, da junção do pedido #66.

29. **`0.33.0`, o lote R, feito de 14 a 16/10/2026** na branch `claude/lote-r` — a página inicial contra a da
   referência, *"cada milímetro"* (o Victor, 15/10/2026), e *"A, B, C, pode"*: as diferenças na peça (o topo de 56 que
   embaça, a chave de tema de três posições e a preferência `"system"`, o rodapé de uma linha, o selo sem linha, o
   `quiet`), as peças que a vitrine dela usa (o `RadioGroup` na web, `description`/`labelHidden`, o tracinho do
   `OTPField`, o botão suave, as partes do `Card`, o `Alert` com botão, o atalho na `ListBox`, o `Avatar` colorido) e a
   aba "Components" da vitrine, viva, só com peças da Aurea; depois, o espaço do ícone do campo (24 → 12, a busca 8),
   o "Ctrl K" separado, a linha entre as seções, a `CommandPaletteShell` que fecha e a camada das janelinhas no
   posicionador — [ADR-0070](decisions/0070-os-grupos-sao-os-da-referencia.md) e
   [ADR-0071](decisions/0071-a-pagina-inicial-e-a-vitrine-da-referencia.md). Cada passo na bancada antes do git; o
   sol da chave no amarelo da marca, puro (*"não existe sol marrom"*; das três formas mostradas rodando, a "B", com
   1,91:1 no branco medido). ⚠ **As regras novas:** a camada (`z-index`) de janelinha mora no
   POSICIONADOR do motor (a classe `positioner`) — na caixa de dentro, estática, ela não vale; e o sprite do site mede
   também os estados que só a parte viva desenha (a chave de tema nas três escolhas). ⚠ **A lição:** o Victor achou
   três defeitos que a medição do dia não pegava — o texto do campo a 24 do ícone (com 13 do outro lado, e o
   comentário da regra prometendo 12), a chave vazia ao clicar e a caixa cortada pelo topo fixo; cada um ganhou o teste
   que reprova sem o conserto. E o `TaskStop` não mata os filhos de uma suíte em segundo plano: antes de rodar outra,
   conferir que a anterior morreu. **Publicada em 16/10/2026** (entre 12:29 e 12:45, Brasília, medido no npm), pelo terminal do
   Victor, da junção do pedido #68 (que trouxe junto o #67, o registro da 0.32.0).

30. **`0.34.0`, o lote S, feito de 16 a 17/10/2026** na branch `claude/lote-s` — **sem linha**
   ([ADR-0072](decisions/0072-sem-linha.md)). O Victor marcou na vitrine as peças sem borda (*"não tem linha ao redor, e
   isso acho bonito"*), viu a proposta em todas as páginas lado a lado com a de hoje e decidiu *"quero tudo sem borda, sem
   exceções"*; depois, cada peça que sumiu ao lado da sugestão de fundo: *"caixa B, o resto tudo B"*; e, para o contorno
   colorido, a "C" (o tom a 16% e a letra mais escura). ⚠ **As regras novas:** nenhuma borda com cor, nem o anel fino de
   `box-shadow` — quem cobra é o `tests/unit/sem-linha.test.tsx` (o código, em todo estado) e a varredura do catálogo; a
   única linha é a do `.card-outline`; o fundo novo vai SÓ na peça que sumiu (um seletor largo, `.badge:not(...)`,
   pintou por cima do fundo calibrado do suave); o marcador do item ATUAL não é contorno, é indicador (desenho cheio); e
   desenho por máscara precisa da regra do alto contraste. ⚠ **As lições:** a suíte INTEIRA achou, depois do "aprovado",
   onze defeitos que os testes do lote não pegavam; as fotos, olhadas uma a uma, acharam mais dois; e a montagem parcial
   (`build:core`/`build:catalog`) deixou o catálogo velho — antes de commitar, `pnpm build` inteiro e `git status` limpo.
   Falhas que já existem na 0.33.0, fora da CI: o crachá `danger` cheio da `lory` no claro (4,03:1, decisão do Victor), a
   largura da prosa (705 > 700) e, no WebKit do Windows, o nome do `NavList` e as setas do `Radio`. **Publicada em
   17/10/2026** (entre 08:16 e 08:24, Brasília, medido no npm), pelo terminal do Victor, da junção do pedido #70 (que levou
   junto o #69, o registro da 0.33.0).

31. **`0.35.0`, o lote T, feito em 17/10/2026** na branch `claude/lote-t` — o mapa de rede (MNT-28: o nó movido encaixa na
   grade, no vizinho e onde a linha fica reta) e o site no arranjo da documentação da referência, pedido a pedido com as
   fotos dela ao lado das nossas: `AppShell layout="docs"`, `Header tabs`, `Container size="docs"`, cinco tokens de
   largura, a segunda linha da ADR-0072 e cada área com a sua lateral — [ADR-0067](decisions/0067-o-site-segue-a-documentacao-da-referencia.md),
   seção "Lote T". Aprovado na bancada (*"aprovado, pode seguir"*). A trava do site (`scripts/trava_do_site.py`) entrou
   como rascunho, FORA do validador: 30 reprovações, que são o trabalho do próximo lote. ⚠ **As regras novas:** medida de
   site se tira da PÁGINA da referência, na largura da tela do Victor (a dele: 1920 com zoom de 150% = 1280 × 663), e se
   repete como número na prova (`site-docs-arranjo.spec.ts`); e o texto se mede pelo TEXTO (`Range`), não pela caixa do
   item — medi a caixa, chamei de texto, e levei um "16" errado ao Victor. ⚠ **As lições:** a barra de rolagem
   escondida na coluna apareceu no índice de DENTRO, que numa tela baixa encolhe e rola sozinho; um `sticky` dentro de
   outro soma os deslocamentos; e a borda transparente do sem linha ainda soma 1 à medida (a barra tinha 101, e tudo
   embaixo ficava 1 abaixo da referência). **Publicada em 17/10/2026** (entre 17:58 e 18:04, Brasília, medido no npm),
   pelo terminal do Victor, da junção do pedido #72.

32. **`0.36.0`, o lote U, feito de 17 a 19/10/2026** em oito passos, cada um aprovado na bancada e juntado no `main`
   (pedidos #75 a #81), e fechada em 20/10/2026 no pedido #82 (*"Pode fechar a 0.36.0 agora"* — os apps consomem pelo
   npm, não pelo GitHub). As cores do amarelo ([ADR-0073](decisions/0073-no-claro-a-letra-de-destaque-e-o-amarelo-da-marca.md)),
   a bolinha do `Radio`, o MNT-27, o pedido 16; os GAR-19 a 22 ([ADR-0074](decisions/0074-a-abertura-o-aviso-de-cookies-e-o-chip.md));
   e o site: Getting Started, Copy Prompt e `llms.txt`, Releases, celular e tablet. ⚠ **As regras novas:** a abertura
   mede a largura da FAIXA (`@container`), não a da janela; o `validate.py` cobra o componente e a frase novos também na
   seção `## [x] — em construção` e na da versão datada ainda não registrada; e nome de componente entre crases na versão
   em construção põe o selo "Updated" no site — só crases em quem mudou. ⚠ **As lições:** a suíte local não cabia antes
   de o Victor desligar, e a CI fez o papel dela (a varredura do WebKit caiu uma vez por lentidão da máquina do GitHub,
   21 → 91 min, sem código novo, e passou rodada de novo); o `check-pack` reprova no Git Bash (rodar pelo PowerShell); e
   um teste com a última versão escrita à mão reprovaria a cada versão (`site-releases.spec.ts` passou a ler o
   `package.json`). **Publicada em 20/10/2026** (por volta das 12:12, Brasília, medido no npm), pelo terminal do Victor,
   da junção do pedido #82.

33. **`0.37.0`, feita de 20 a 21/10/2026** — o `CodeBlock` com número de linha e cores (ADR-0075, #84); o lote 1, passo 1:
   as fichas dizem a verdade (o check 48, a plataforma da ficha é o que o pacote exporta; o check 49, o estado prometido
   tem prova no código) e o desativado de sete peças (#85); o azul da marca como letra de destaque do claro e o item
   atual da lateral na cor do botão (ADR-0076, #86); o fechamento (#87); e o site com a parte viva em toda caixa (#88),
   que achou e consertou o `CodeEditor` que não dizia receber o teclado. ⚠ **As regras novas:** as caixas do site
   acendem sob o provedor ÚNICO do site (`live/vivo.tsx`, por portal) — com uma segunda raiz, a página ganha duas
   regiões de avisos com o mesmo nome; a página de componente carrega o `live.js` (ou o `live-motores.js`) NO LUGAR do
   `search.js`. ⚠ **As lições:** o `publicar.mjs` não monta, empacota o `dist/` que houver — antes de mandar o Victor
   publicar, `pnpm build` na pasta dele; e conserto de pacote juntado antes do publish sai na versão que está sendo
   publicada, não na seguinte. **Publicada em 21/10/2026** (por volta das 16:45, Brasília, medido no npm), pelo terminal
   do Victor, da junção do pedido #88.

34. **`0.37.1`, o lote 0-A, feito em 21/10/2026** — o primeiro lote da regra nova (até 3 horas, uma versão por lote): os
   pedidos do app de rede MNT-33 (`minmax(0, 1fr)` no `.data-state`, no `.form` e no `.dialog-body`) e MNT-29 (era da
   MARCA: na `lory`, a cor fraca dava 2,51 a 3,58; agora 4,87 a 6,22), e o registro da 0.37.0. ⚠ **As lições:** o
   teste com a tabela DIRETO na grade passava com o defeito — o caso real do app tem um invólucro, e só com ele a prova
   reprova o CSS de antes; e teste que acrescenta a folha DEPOIS de desenhar mede a transição do fundo (2,24 onde a
   página real dá 4,69) — a folha vai no `<head>`. **Publicada em 22/10/2026** (entre 08:41 e 08:50, Brasília, medido
   no npm), pelo terminal do Victor, da junção do pedido #89. O registro entrou no lote seguinte (0-B, pedido #90).

35. **`0.38.0`, o lote 0-B, feito em 21 e 22/10/2026** — o MNT-31 do app de rede: a legenda e o minimapa do mapa cobriam os
   nós dos cantos de baixo. Quatro formas rodando na bancada; o Victor escolheu *"L1 para legenda e M2 para minimapa"*:
   `legendCollapsible` (o botão "Legenda" parado no canto, a lista sobe acima dele) e `minimapToggle` (o botão "Visão
   geral" junto dos de zoom). ⚠ **A lição:** o motor do mapa NÃO repassa o `id` ao minimapa — o `aria-controls` do botão
   apontava para um nome que não existia; o nome fica numa caixa em volta. E a ficha do componente é contrato: prop nova sem
   a ficha reprova no validador. **Publicada em 22/10/2026** (entre 11:08 e 11:22, Brasília, medido no npm), pelo terminal
   do Victor, da junção do pedido #90. O registro entrou no lote seguinte (a fonte, 0.39.0).

36. **`0.39.0`, o lote F-1, feito em 22/10/2026** — a fonte nova da web ([ADR-0077](decisions/0077-a-fonte-e-a-inter-a-sora-e-a-ibm-plex-mono.md)):
   a Inter (a do autor, sem o `ss02`, cortada para o latino), a Sora (em todo h1 a h6, por `:where()` de força zero) e a
   IBM Plex Mono (os arquivos da IBM sem mudança, pelo nome reservado), no código, no `numeric` e no número do `KPI` —
   as quatro escolhas do Victor depois da revisão independente. Aprovada na bancada (*"Aprovado, pode seguir"*).
   ⚠ **As lições:** a revisão independente achou onze pontos que a sessão não tinha visto (o validador reprovando, uma
   frase falsa sobre a largura da Inter, a Plex Mono prometida nos números e ausente do CSS); o `vitest` rodado JUNTO
   com a suíte do Playwright estourou o tempo de vários testes — os dois em sequência; a troca de fonte mexeu onde
   ninguém olhava: o tipo do nó do mapa quebrou em duas linhas (aceito pelo Victor) e a faixa de controles de um bloco
   do site desceu uma linha só no Linux da CI; e um aviso de segurança novo do `next` (o app de prova) reprovou a
   auditoria no meio do pedido. **Publicada em 22/10/2026** (entre 17:23 e 17:29, Brasília, medido no npm), pelo
   terminal do Victor, da junção do pedido #91. O registro entrou no lote seguinte (os campos, 0.40.0).

37. **`0.40.0`, os campos brancos, feita em 22/10/2026** ([ADR-0078](decisions/0078-no-claro-o-campo-e-branco-com-sombra.md))
   — o Victor comparou a página inicial com a da referência (*"porque nossos caixas não são brancas?"*) e viu a bancada nos
   temas da Aurea, no notebook e no monitor de mais contraste: *"gostei Branco + sombra"*. No claro, o campo solto é branco
   com o `--shadow-sm`; dentro de uma superfície branca, o cinza de antes, e a superfície escolhe sozinha
   (`--field-fill`/`--field-lift`); no escuro, nada muda. Aprovada pela bancada (*"Aprovado, pode seguir com a 0.40.0"*).
   ⚠ **A lição:** a lista das superfícies brancas esqueceu quatro que recebem campo (o `Header` flutuante e o de pílula,
   a lateral aberta da documentação e o item da `SortableList`) — achado no lote seguinte, perguntando "quem mais pinta a
   cor do cartão?" com a lista das 40 regras que pintam `--card`/`--popover`, e consertado na 0.40.1. **Publicada em
   22/10/2026** (entre 23:41 e 23:45, Brasília, medido no npm), pelo terminal do Victor, da junção do pedido #92. O
   registro entrou no lote seguinte (o nativo, 0.40.1).

38. **`0.40.1`, o nativo, feita de 22 a 23/10/2026** — a fonte nova no aparelho (os `.ttf` da Inter e da IBM Plex Mono
   sem mudança, a Sora fixada num peso por arquivo por `packages/fonts/fontes-nativas.py`; completos, *"Completas"*, 3,17 MB
   contra 0,40 MB da Atkinson), o título na Sora, o `numeric` e o `KPI` na Plex Mono, e os campos brancos do nativo
   (`fundoDeCampo()` e o contexto `superficie.tsx`). Aprovada pela bancada no `react-native-web` (*"Aprovado, pode
   seguir"*). ⚠ **As lições:** o `vitest` inteiro achou um defeito meu — a `Table` e o `Slider` usavam o `numeric` só pelos
   algarismos de mesma largura e passaram para a Plex Mono; dentro das peças, `numeric` com `font="ui"`. A pergunta "quem
   mais pinta a cor do cartão?" achou quatro superfícies da web que a 0.40.0 esqueceu. E a lista do pacote
   (`scripts/package-files.json`) ainda citava os arquivos da Atkinson — o `check-pack --write` regrava. **Publicada em
   23/10/2026** (entre 10:44 e 10:54, Brasília, medido no npm), pelo terminal do Victor, da junção do pedido #93. O
   registro entrou no lote seguinte (a lateral, 0.41.0). Falta o teste no aparelho (bloco 0.40.1).

39. **`0.41.0`, a lateral com o topo e o pé fixos, feita em 23/10/2026** ([ADR-0079](decisions/0079-a-lateral-com-topo-e-pe-fixos.md))
   — o 4-C das quinze laterais que o Victor aprovou em 21/10/2026, e o pedido de um segundo app: `header` e `footer` no
   `Sidebar` (só a lista do meio rola) e as partes `Sidebar.Brand` (a marca do app, em ladrilho ou solta), `Sidebar.User`
   (a pessoa e o sair), `Sidebar.Nav` e `Sidebar.Show` (o que aparece só aberta ou só recolhida). Aprovada na bancada em
   tela cheia (*"Aprovado o 4-C"*), depois de *"pq 9 e 10 têm distância maior da lateral? deixe como 8 e 11"* — as duas
   passaram ao arranjo encostado. ⚠ **As lições:** a nota de versão com lista dentro de lista parou o `build-catalog`
   (o leitor das notas só lê lista de um nível); e a regra da barra de rolagem mudou de seletor (`.sidebar-body`), e o
   `engine-batch.test` ainda cobrava o antigo. **Publicada em 23/10/2026** (entre 14:44 e 14:50, Brasília, medido no npm), pelo terminal do Victor,
   da junção do pedido #94. O registro entrou no lote seguinte (a lateral até o topo, 0.42.0).

40. **`0.42.0`, a lateral até o topo, feita em 23/10/2026** ([ADR-0080](decisions/0080-a-lateral-ate-o-topo.md)) — o
   MNT-34 de um app de rede e o pedido de um segundo app: `AppShell layout="sidebar"` (a lateral do alto até embaixo, com a
   marca nela; a barra de cima só existe se o app passar `topbar`, e fica só sobre o conteúdo), `AppShell.SidebarToggle`
   (o botão de recolher das quinze laterais) e `sidebarFooter`. Aprovada na bancada com a peça de verdade (*"Aprovado o
   MNT-34"*). O teste de navegador achou um defeito antes de sair: na barra do conteúdo, um título sozinho ia para a ponta
   direita. ⚠ **A lição:** o `main` reprovou DEPOIS da junção do pedido #95, com a CI do pedido verde — dois alertas `high`
   novos (`undici` e `zod`, só em ferramenta) saíram no intervalo, e a rodada do site ficou parada. O conserto foi o pedido
   #96 (`overrides`; a `zod` saltou da 3 para a 4, conferida rodando os esquemas do `@expo/cli`); e no `main` a `visual` caiu
   uma vez com o WebKit da máquina do GitHub travando (*"WebKit encountered an internal error"*), verde rodada de novo.
   **Publicada em 25/10/2026** (entre 08:32 e 08:39, Brasília, medido no npm), pelo terminal do Victor, da junção do pedido
   #96. O registro entrou no lote seguinte (o bloco 1, 0.43.0).

41. **`0.43.0`, o bloco 1 do plano único — o catálogo fiel, feito de 23 a 25/10/2026** ([ADR-0081](decisions/0081-a-bancada-do-bloco-1.md))
   — *"quero todos os componentes exemplos tudo"*: toda peça com página no site, toda variação num exemplo vivo (eram 473
   valores sem exemplo em 70 peças; agora nenhum), o nativo ao lado da web (a chave Web | Native e as 79 páginas do nativo
   pelo `react-native-web`) e quatro travas novas na CI (o catálogo fiel, o nome citado existe, o exemplo compila e a
   página vigiada). As decisões de peça foram uma a uma, na bancada. ⚠ **As lições:** (1) o `check-pack` não rodava nas
   conferências do bloco, e o `@aurea-uds/contracts` passou a levar o `api-surface-native.json` (210 KB) sem ninguém ver —
   achado só no fechamento; entra no pacote, como o da web, e o `check-pack` vai nas conferências de todo lote; (2) as
   páginas do nativo saíam diferentes em cada computador, porque o nativo escreve data e número no idioma do aparelho — a
   trava "dist desatualizado" da CI reprovou; o conserto ficou só na montagem (`apps/catalog/nativo/idioma-da-montagem.mjs`,
   o "en-US" para quem não diz o idioma), com `tests/unit/site-nativo-idioma.test.tsx` provado contra o defeito; (3) o
   validador leva de 5 a 10 minutos por rodada na máquina do Victor — rodar em segundo plano; (4) mudar peça no meio de
   trabalho de página entristeceu o Victor: mudança de peça é pergunta à parte, desenhada, com "pode" antes.
   **Publicada em 25/10/2026** (entre 17:23 e 17:29, Brasília, medido no npm), pelo terminal do Victor, da junção do pedido
   #97. O registro entrou no lote seguinte (o bloco 2).

42. **`0.44.0`, o bloco 2 do plano único — a lateral inteira, feito em 26/10/2026** ([ADR-0082](decisions/0082-a-lateral-inteira.md))
   — o que faltava das quinze laterais aprovadas em 21/10 (4-A, 4-B, 4-D a 4-H) e o 2-A: `Sidebar` com `collapsible`
   (`icon`, `capsule`, `offcanvas`), `indicator` (cinco jeitos do item atual) e `panel` (`docked`, `overlay`);
   `Sidebar.Provider`, `Sidebar.Toggle` e `useSidebar`, com o Ctrl+B que não age onde se digita; no item, `avatar`,
   `action`, o grupo que dobra e o `"separator"`; o texto e o fio a 16 (`--sidebar-item-x`); a lateral solta do topo até
   embaixo; o `AppShell` com o mesmo provedor e seis padrões novos no site. Aprovada na bancada com as quinze rodando
   (*"Aprovo as quinze e as quatro decisões como propostas"*). ⚠ **As lições:** (1) o teste de navegador achou um defeito
   antes de sair (na lateral rente que sai da tela, a coluna ficava em 68: a regra da rente recolhida vinha depois na
   folha); (2) a suíte inteira do Chromium achou sete pontos que os testes do lote não pegavam (o nome das cinco laterais
   do exemplo, a chave que estourava a 200%, a prévia mais alta que a caixa, o teste que supunha a lateral aberta, o logo a
   20, a página que rolava de lado a 320 e o painel com 262) — e os dois testes que tinham reprovado só rodaram de novo
   DEPOIS do commit, antes do envio: o que reprovou roda de novo depois do conserto, antes do commit; (3) o validador achou
   sete acertos de ficha (o check 46 só alcança as partes `Sidebar.X = …` escritas logo depois da função; o check 47 não
   aceita número de versão no texto da ficha; a nota de teclado só onde o teclado foi medido); (4) a bancada se entrega pelo
   endereço COMPLETO da página — o Victor abriu a raiz do servidor e viu uma lista de pastas (*"cade?"*).
   **Publicada em 26/10/2026** (entre 19:50 e 19:55, Brasília, medido no npm), pelo terminal do Victor, da junção do pedido
   #99. O registro entrou no lote seguinte (as cores, passo A).

43. **`0.45.0`, as cores, passo A — a paleta da 1.0, feita em 27/10/2026** ([ADR-0083](decisions/0083-a-paleta-da-1-0.md)) — a
   proposta de cores que o Victor preparou componente a componente (25 e 26/10/2026) e as quatro decisões da bancada: o foco dos
   campos no amarelo (*"1 C Amarelo"*), o texto de apoio `#5E5E65` (o `#686871` da proposta dava 3,88:1 nos fundos de 10% —
   o axe achou), a linha do tempo consertada em todas as marcas e o cartão do escuro sem borda. Web e nativo; a `lory`
   congelada, provada contra a 0.44.0 (`ember-congelada.spec.ts`). ⚠ **As lições:** (1) a fronteira do core recusou a classe
   `link-underline` (o core só tem classe que um componente produz) — a variação virou o atributo `data-link="underline"`;
   (2) a suíte inteira do Chromium achou o `rtl.spec` lendo o trilho antigo da linha do tempo, e a CI achou o `geometry.spec`
   comparando a cor calculada ("86.046997", no WebKit) com o texto do token ("86.047") — cor se compara pelo MESMO caminho
   nos dois lados; (3) a suíte de unidade estourou o tempo em dois testes com a máquina carregada (as fotos da CI sendo
   baixadas e comparadas ao mesmo tempo): o que esgotou o tempo roda de novo sozinho antes de virar defeito; (4) a página de tokens cresce com
   token novo — a foto dela muda de altura, e a altura se explica pelas linhas novas antes de aceitar. **Publicada em
   27/10/2026** (entre 16:20 e 16:28, Brasília, medido no npm; o `native` apareceu no registro 6 minutos depois dos outros —
   a saída do terminal do Victor já dizia `+ @aurea-uds/native@0.45.0`), pelo terminal do Victor, da junção do pedido #100.
   O registro entrou no lote seguinte (as cores, passo B).

44. **`0.46.0`, as cores, passo B — os estilos novos, feita em 27 e 28/10/2026** ([ADR-0084](decisions/0084-os-estilos-novos-e-as-duas-excecoes.md))
   — as variações da proposta de cores do Victor, todas para construir (*"Um lote só"*): o botão ligado em três cores
   (`pressedStyle`, só web), o segmento aceso em seis (`selectedStyle`), a linha do tempo em cinco (`variant`) e o item atual
   da barra de baixo em treze (`currentStyle`), cada uma também por atributo num contêiner; e as duas exceções nomeadas — o
   degradê do `brand-gradient` (o check 4 só aceita `gradient(` na regra dele) e os aros, sempre sombra por dentro. Na
   bancada o Victor viu a barra de baixo mais alta em cinco formatos (*"quero todos da mesma altura"*): o círculo e a cápsula
   passaram a 28 e todas as barras a 54. Aprovada (*"Aprovo o passo B e os cinco pontos como estão"*). ⚠ **As lições:** (1) o
   `sem-linha.test` não via o aro escrito por VARIÁVEL — passou a ler também a variável que guarda um anel; (2) depois de
   mexer em exemplo do site, montar também o `build:live` (as caixas vivas), não só o `build:catalog`; (3) dois "defeitos"
   da bancada eram do banco, não da peça (a caixa esticada da linha do tempo, o "3" solto em vez do `Badge`) — medidos antes
   de mexer. **Publicada em 28/10/2026** (entre 09:55 e 10:02, Brasília, medido no npm), pelo terminal do Victor, da junção
   do pedido #101. O registro entrou no lote seguinte (as cores, passo C).

45. **`0.47.0`, as cores, passo C — as treze marcas, feita em 28/10/2026** ([ADR-0085](decisions/0085-as-treze-marcas.md)) —
   o começo (*"Pode começar"*, *"As 11"*): a Aurea Ember (a antiga `lory`) e as 11 marcas da paleta da 1.0 com os neutros
   da Aurea; o que a bancada achou e o Victor decidiu olhando (a `Toolbar` nas medidas da referência, o contador e o ponto da
   barra de baixo vermelhos como no nativo, a Ember com os estilos novos e as marcas brancas no escuro); e o nativo também
   (*"ele precisa atualizar e receber também"*). Aprovada (*"Aprovo"*). ⚠ **As lições:** (1) SUGESTÃO do documento não é
   ordem — o apelido `lory` foi adotado sem perguntar, e o Victor mandou tirar (*"pare com paliativo mude de verdade"*,
   *"mude 100% lory para ember"*); (2) decisão que a sessão tomou sozinha se mostra VISUAL, lado a lado (como a proposta
   pedia × como ficou), e não em número — ele manteve as cinco olhando; (3) a troca automática de nome quebrou o próprio
   teste que procurava o nome antigo e deixou dois textos dizendo o nome novo onde era o velho — conferir o que a troca
   alcança. **Publicada em 28/10/2026** (entre 19:35 e 19:41, Brasília, medido no npm), pelo terminal do Victor, da junção
   do pedido #102. O registro entrou no lote seguinte (os acabamentos).

46. **`0.48.0`, os acabamentos, feita em 28/10/2026** ([ADR-0086](decisions/0086-os-acabamentos.md)) — os três que a
   proposta de cores deixou de fora (*"Pode os três"*): o brilho (`glow`) e o fio (`ring`) como variações que o app
   escolhe, web e nativo, e o menu translúcido como CORREÇÃO do `blurred`, que não lia (1,83:1 sobre o amarelo, no escuro;
   agora, nunca menos de 9:1). Aprovada na bancada (*"Aprovado"*). ⚠ **As lições:** (1) as duas fotos `index` do Linux
   mudaram no serrilhado do texto da abertura, e no Windows não — medido antes de aceitar (*"Medir antes"*): a Debian do
   Hyper-V do notebook, com o contêiner da CI, tira a foto IGUAL byte a byte à da CI, e com a barra de cima de antes só o
   selo da versão mudava; a causa era a barra translúcida nova; (2) o check 44 recusou o brilho repetido no
   `:focus-visible` — a regra já tinha mais força que o foco geral, e o teste de navegador passou a MEDIR o brilho com a
   peça focada pelo teclado; (3) `data-glow` e `data-ring` são ESCOLHA, não estado, e se registram como os estilos do
   passo B. **Publicada em 29/10/2026** (entre 10:42 e 10:48, Brasília, medido no npm), pelo terminal do Victor, da junção
   do pedido #103. O registro entrou no lote seguinte (o MNT-35).

47. **`0.49.0`, o mapa desmarca, feita em 29/10/2026** — o MNT-35 do app de rede, com a escolha do Victor (*"A:
   onSelect(null)"*): com um nó escolhido, o clique na área vazia do desenho e o Esc dentro do mapa chamam `onSelect(null)`,
   nos dois modos; arrastar não desmarca; o Esc que desmarcou para ali, e o de dentro de um campo é do campo; o leitor de
   tela ouve "Nenhum nó escolhido". Aprovada na bancada (*"Aprovado"*). ⚠ **As lições:** (1) as fotos `index` do Linux
   foram tiradas ANTES do envio, na Debian do Hyper-V com o contêiner da CI, e a CI do pedido passou de primeira; (2) o
   registro da 0.48.0, feito neste lote, esqueceu de regravar o `released-surface.json` — achado no lote seguinte, que o
   levou direto à 0.49.0; o registro de uma versão publicada tem TRÊS partes: o CHANGELOG, o CLAUDE.md e esse arquivo.
   **Publicada em 29/10/2026** (entre 14:40 e 14:50, Brasília, medido no npm), pelo terminal do Victor, da junção do pedido
   #104. O registro entrou no lote seguinte (o E17 e o E18).

48. **`0.49.1`, os encaixes do nativo, feita em 29/10/2026** — o E17 e o E18 do app, com o conserto que a referência do
   celular faz: o botão de largura inteira na altura do tamanho (o `flex: 1` dentro do alvo de toque zerava a base, e a caixa
   ficava com 44 em todo tamanho) e o título do `Header` que encolhe, com as ações do tamanho delas; e o E19, a ficha do tom
   `link`, que ainda dizia o contrário da paleta da 1.0. Aprovada na bancada (*"Aprovado"*). Junto, a regra da Ember no §5:
   a única paleta fechada a mudança de cor. ⚠ **As lições:** (1) a altura se provou no navegador, nas páginas do nativo do
   site — o dublê do React Native do teste de unidade não calcula o layout; (2) as fotos `index` do Linux, tiradas antes do
   envio na Debian, fizeram a CI passar de primeira outra vez. **Publicada em 29/10/2026** (entre 22:28 e 22:35, Brasília,
   medido no npm), pelo terminal do Victor, da junção do pedido #105. O registro entrou no lote seguinte (a lateral de
   contraste, 0.50.0).

49. **`0.50.0`, a lateral de contraste, feita de 29 a 30/10/2026** ([ADR-0087](decisions/0087-a-lateral-de-contraste.md)) — o
   MNT-36 de um app da web, a forma *"A, escura neutra"* da bancada das 13 marcas: `Sidebar contrast` (o tema escuro por
   dentro, como o cartão `contrast`; na página clara, o cartão do escuro; na escura, mais escura que a página, pelo tema do
   ANCESTRAL) e `AppShell sidebarContrast`; a Ember com as cores medidas do app onde nasceu, em tokens que só ela define
   (o `inherit` traz o valor da página). Aprovada na bancada do `AppShell` de verdade (*"Aprovado"*). ⚠ **As lições:**
   (1) a primeira bancada mostrou só a flutuante, e o Victor cobrou: *"não fez o de canto reto conforme o sistema que
   mostrei"* — a bancada mostra o arranjo que o app usa, não só o padrão da Aurea; (2) a pergunta "quem mais?" achou a
   `plain` (sem caixa), que com `contrast` deixaria a letra clara sobre a página clara; (3) pedi a aprovação com o painel do
   navegador ESCONDIDO (*"aprovar sem ver?"*) — antes de pedir, conferir que o painel está à vista e mandar o endereço
   completo; (4) a Debian do Hyper-V não respondeu, e as fotos do Linux saíram do minipc, com o mesmo contêiner da CI;
   (5) a publicação do site caiu duas vezes num 502 passageiro da API do GitHub — o conserto entrou no lote seguinte.
   **Publicada em 30/10/2026** (entre 10:02 e 10:09, Brasília, medido no npm), pelo terminal do Victor, da junção do pedido
   #106. O registro entrou no lote seguinte (o site que não para num erro passageiro).

50. **`0.51.0`, a ponta da barra de cima, feita em 30/10/2026** — o MNT-37 de um app da web: no `layout="sidebar"` a chave
   de tema que o app punha no `topbar` ficava colada no botão de recolher, porque o shell não repassava o encaixe da ponta
   do `Header`. Agora é o `AppShell topbarActions`, em todo arranjo (no `"docs"`, o botão da gaveta continua o último). A
   bancada foi o `AppShell` de verdade (`apps/keyboard-probe/ponta.html`). Das 24 fotos do Linux, só as duas `index`
   mudaram, no selo da versão. **Publicada em 30/10/2026** (entre 18:20 e 18:23, Brasília, medido no npm), pelo terminal do
   Victor, da junção do pedido #108. O registro entrou no lote seguinte (as peças do site B, 0.52.0).

51. **`0.52.0`, as peças do site B, feita em 31/10/2026** ([ADR-0088](decisions/0088-o-site-b.md)) — as cinco mudanças de
   peça que a página Introduction do desenho B pediu, aprovadas na bancada da página inteira em tamanho real (*"pode"*): a
   pílula do `AppShell`, o `Header` `pill` largo e translúcido, o anel de leitura do `TableOfContents`, o grupo que dobra da
   `Sidebar` e o "+" do `Accordion`. Junto, os consertos da auditoria de segurança do mesmo dia (*"Junto da 0.52.0"*): a
   língua do `CodeBlock` e as tabelas de nomes só leem chave própria (`proprio()`, no `pure.tsx`), a cor do `ColorSwatch`
   só entra no estilo se for cor, e a `DataGrid` descarta a ordem e o filtro de link com nome do `Object.prototype`.
   ⚠ **As lições:** (1) a bancada do site B mostra a página INTEIRA igual ao desenho, em tamanho real, medida texto por
   texto — a primeira, só com o topo, foi reprovada, e a segunda dizia "igual" medindo só as caixas grandes; (2) o conserto
   da auditoria foi enviado DEPOIS de o pedido #109 ter sido juntado e ficou fora do `main` — antes de enviar para uma
   branch com pedido aberto, conferir que o pedido continua aberto (`gh pr view`). **Publicada em 31/10/2026** (por volta
   das 21:53, Brasília, medido no npm), pelo terminal do Victor, da junção do pedido #110 (o #109 foi juntado antes). O
   registro entrou no lote seguinte (o site B, 1b).

52. **`0.54.0`, o site B inteiro, feita de 01 a 03/11/2026** ([ADR-0089](decisions/0089-a-caixa-de-exemplo-empilhada.md)) — as
   seis partes do site no desenho aprovado, as 14 peças que elas pediram e as cinco perguntas de peça, cada uma respondida
   olhando a imagem (o segmento `emphasis`, o aviso `soft`, o cartão amarelo, a tabela listrada e a caixa de exemplo
   empilhada, *"Com degradê"*); e o `Chart` do nativo que se anuncia como imagem (*"Sim, nesta versão"*, depois do desenho
   do antes e depois). ⚠ **As lições:** (1) a suíte do Chromium no fim achou o que os testes do lote não pegavam (texto a
   200%, contraste, exemplos fora do centro), e a CI achou mais no Linux, no Firefox e no WebKit — o teste de texto a 200%
   passou a dizer QUAL peça passou da borda, e foi isso que achou a última; (2) o `\b` escrito por heredoc virou caractere
   de controle duas vezes — expressão com barra se grava pelo editor; (3) as páginas do nativo leem o pacote MONTADO
   (`pnpm build:native` antes do `build:catalog` e do `build:live`). **Publicada em 03/11/2026** (por volta das 12:35,
   Brasília), pelo terminal do Victor, da junção do pedido #112. O registro entrou no lote seguinte (os consertos do site B,
   0.54.1).

53. **`0.54.1`, os consertos do site B, feita em 03/11/2026** — os cinco defeitos que o Victor achou no `aureauds.dev`, cada
   conserto aprovado pela imagem (o de hoje e a proposta na página de verdade): a setinha do "Copy Markdown" no tamanho do
   botão, a lateral que encolhe por baixo em vez de subir (a primeira proposta, o rodapé na coluna do texto, foi recusada), a
   busca com 11 sugestões e o campo de 52, e as laterais de Recipes e Hooks no padrão de Components (a primeira, no molde de
   Blocks, recusada). ⚠ **A lição:** a troca da lista da busca no `input` apagava a primeira letra digitada — o motor da busca
   zera o campo quando a lista muda no meio do evento; a troca vai no `beforeinput`. **Publicada em 03/11/2026** (por volta das
   21:13, Brasília, medido no npm), pelo terminal do Victor, da junção do pedido #113. O registro entrou no lote seguinte (o
   botão dividido, 0.55.0).

54. **`0.55.0`, o botão dividido e as cores da Ember, feita em 04/11/2026** — o Victor achou no site a ponta da setinha do
   "Copy Markdown" reta com o menu aberto, e o conserto veio do código da referência (o botão dividido e o menu dela, pedido
   #114). Depois, a Ember (*"Pode"*, *"Como na origem"*): o anel de foco do escuro no laranja dela, o link no laranja do botão
   e o anel do claro no `#ff6600` — a varredura das 13 marcas achou o link da Ember herdando o amarelo da Gold (pedido #115).
   E o foco do campo do nativo com 2 e uma linha só (*"B, 2 pixels"*), medido contra a web nas 13 marcas e nos dois temas.
   ⚠ **As lições:** (1) o sistema de origem da Ember se lê na BASE dele (`:root` e `.dark`) — a preferência de aparência da
   conta escreve por cima da página e enganou a primeira medida; (2) na comparação da web com o nativo, compara-se a MESMA
   peça (o campo `secondary` da web contra o campo padrão do nativo deu uma diferença que não existia). Foi publicada dentro
   da `0.56.0`.

55. **`0.56.0`, os modos de leitura, feita em 04 e 05/11/2026** ([ADR-0090](decisions/0090-o-alto-contraste-e-o-texto-grande-no-app.md))
   — o 0-D e o 0-E do bloco 3, o MNT-30: o alto contraste e o texto grande, que só existiam no `DependencyGraph`, passam ao
   app inteiro pelo `AppShell` (`highContrast`, `textSize="lg"`), com o grupo de tokens `textSize.lg`. As formas saíram do
   esboço do FigCraft e foram aprovadas na bancada (*"C, B + link e botão"*, *"B, letra e controles"*, *"Aprovo"*); a Ember
   recebe os dois (*"Sim, recebe"*). A parte do nativo é o lote seguinte. ⚠ **As lições:** (1) as regras dos modos moram
   numa seção SÓ delas no `aurea.css` — dentro da seção da paleta, a trava cobra a exclusão da Ember; (2) a altura dos
   controles na bancada do texto grande se mede pelo `--target-min` — o `--touch-control-h-md` não existe sem
   `data-density`; (3) o teste do `DatePicker` caía no Firefox da CI com a rolagem suave — rolagem instantânea e espera da
   parte viva (`data-ligada`). **Publicada em 05/11/2026** (por volta das 12:43, Brasília, medido no npm), pelo terminal do
   Victor, da junção do pedido #116. Leva a `0.55.0` junto. O registro entrou no lote seguinte (as tabelas e o degradê,
   0.57.0).

56. **`0.57.0`, `0.58.0` e `0.59.0`, feitas em 05/11/2026 e publicadas juntas em 06/11/2026** — a fase 0 do caminho até a 1.0
   (*"Sim, nessa ordem"*: fechar o que estava pronto — as tabelas com linha e o degradê, pedido #117; o movimento, as tabelas do
   site e as receitas, pedido #118) e os consertos de código da auditoria externa (*"Pode corrigir tudo"*, pedido #119), cada
   achado conferido no código antes de virar trabalho. ⚠ **As lições:** (1) as travas 31 e 31b liam só a versão dos pacotes —
   com duas versões esperando a publicação, o nome de uma saía do recorte; agora leem toda versão datada acima da registrada;
   (2) a varredura do axe do WebKit tinha 15 minutos fixos, e as receitas mais pesadas passaram disso — o orçamento sai da conta
   (3 s por página); (3) o teste que conta o rádio marcado passava com o defeito (o jsdom não desmarca rádio de mesmo nome) —
   a prova passou a ser a causa (os nomes dos grupos). **Publicada em 06/11/2026** (por volta das 13:52, Brasília, medido no
   npm), pelo terminal do Victor, da junção do pedido #119. O registro entrou no lote seguinte (as pendências antes da 1.0).

57. **`0.59.1`, `0.60.0` e `0.61.0`, feitas em 06/11/2026 e publicadas juntas em 07/11/2026** — o resto da auditoria externa
   (as travas e o processo; e o que muda aparência, desenhado no FigCraft e aprovado: *"Pode, o alto contraste aprovo a B"*,
   pedido #120) e as pendências antes da 1.0 (*"vamos fazer logo todas agora, para não atrapalhar a 1.0"*, pedido #121): os
   pontos de quebra em `em`, as outras sete peças do alto contraste, o `onClick` do `Header` e as molduras do site.
   ⚠ **As lições:** (1) a altura de uma moldura se mede pela PÁGINA, não pelo documento dela — fora da tela ou dentro de um
   `details` fechado, o documento da moldura tem altura 0; (2) o teste que espera a moldura carregar confere o endereço
   (`/embeds/`) além do `readyState` — o `about:blank` de antes da carga também diz "complete"; (3) a varredura do WebKit da CI
   acusou uma vez o contraste de um botão da página Dark Mode que não se reproduziu em 12 rodadas daqui, e passou rodada de
   novo — a causa não é sabida; (4) uma cópia de trabalho fora da pasta principal não tem as duas listas locais, e o
   validador reprova: elas se copiam sem abrir e se apagam no fim. **Publicada em 07/11/2026** (entre 08:45 e 08:49,
   Brasília, medido no npm), pelo terminal do Victor, da junção do pedido #121. O registro entrou no lote seguinte (a logo,
   0.62.0).

58. **`0.62.0`, a logo e as decisões da auditoria, feita de 06 a 07/11/2026** — a logo desenhada no FigCraft e escolhida
   olhando (*"B · Sora ExtraBold"*; no topo, *"B, com boca"* e *"2, mais perto"*) e as respostas às decisões D1 a D8 da
   auditoria externa (pedido #122). Junto, no pedido #123, a porta do repositório em inglês e a promessa trocada: a Aurea
   não se anuncia mais como "feita para baixa visão" (*"é mentira, isso era da fonte antiga"*) — diz o que se prova, o
   contraste medido em todo tema e marca. ⚠ **As lições:** (1) o lote rodou só os testes de unidade dele, e a CI achou um
   teste antigo do nativo que lia a forma de antes do `IconButtonProps` — a suíte de unidade INTEIRA roda antes do envio;
   (2) a trava dos exemplos (`node scripts/exemplos-compilam.mjs`) roda só na CI, e reprovou um nome que sobrou no README —
   ela vai na conferência sempre que um trecho de código muda, inclusive no README; (3) um banco de teste com
   `about:blank` deixou de mostrar o `MediaEmbed` depois da regra do `https:`, e a suíte do Chromium achou. **Publicada em
   07/11/2026** (entre 19:45 e 19:46, Brasília, medido no npm), pelo terminal do Victor, da junção do pedido #123. O
   registro entrou no lote seguinte (os READMEs dos pacotes em inglês).

59. **`0.62.1`, os READMEs dos pacotes em inglês, feita em 07/11/2026** — o passo que faltava do *"tudo deve ser em
   inglês"*: o README de cada um dos sete pacotes (o texto da página dele no npm) em inglês, sem o processo interno (os
   números de ADR, os códigos dos achados, o validador), com os links do repositório como endereços completos do GitHub;
   nenhum código muda (pedido #124). ⚠ **A lição:** o README de um pacote envelhece sem ninguém ver — o de tokens ainda
   descrevia a Aurea de antes (a escala de letras até `7xl`, o peso `extrabold`, a sombra `sm`, o raio da folha, os onze
   tokens da densidade, os três que só o claro muda, os pontos de quebra em `em`), e o do nativo prometia "quatro chaves"
   onde são 42 (contra 237 da web); cada afirmação com número se mediu antes de traduzir. **Publicada em 08/11/2026**
   (entre 09:08 e 09:16, Brasília, medido no npm), pelo terminal do Victor, da junção do pedido #124. O registro entrou no
   lote seguinte (o 066, só de registro, sem versão).

60. **`0.63.0`, o primeiro lote da Fase 1, feita em 09/11/2026** (*"Pode montar"*) — os consertos do caminho até a 1.0
   que não mudam a tela: o `Link external` com o aviso "(opens in a new tab)" em texto escondido e a prop `externalLabel`
   (S-13); o `AureaProvider` de dentro sem a sua região de avisos; o `SegmentedControl` com `className`; e as fichas que
   mentiam (o texto do `Button`, do `IconButton` e do `ToolbarButton`, o `colorSpace` do `ColorField`, os motores no
   `REFERENCES.md`). O papel da `Table` e do `KPI` do nativo ficou fora: na web o `react-native-web` não dá papel e
   ignora o nome, e o papel certo pede medida com leitor de tela. ⚠ **As lições:** (1) o jsdom não lê o CSS e cola o
   texto escondido sem espaço ("Docs(opens…") — o nome acessível se prova no NAVEGADOR, nos três; (2) das 24 fotos que a
   CI regera, só as que mudam nos PIXELS entram (`linux-cmp.py`): as outras diferem só na codificação. **Publicada em
   09/11/2026** (entre 19:30 e 19:36, Brasília, medido no npm), pelo terminal do Victor, da junção do pedido #126 —
   juntada pela junção automática, a primeira com a autorização de juntar de 09/11. O registro entrou no lote seguinte
   (o 068, só de registro, sem versão).

61. **`0.64.0`, o meio-marcado do `Checkbox`, feita em 10/11/2026** (D-00, *"Sim, B e as três"*) — o "selecionar todos"
   da `DataGrid` com parte das linhas escolhida aparecia vazio: a `DataGrid` já ligava o `indeterminate` do campo, e o CSS
   não desenhava. Agora o fundo é o do marcado e o tracinho é desenhado do mesmo jeito do visto (a forma "B" da bancada,
   com o comprimento da referência); o `Checkbox` solto ganha `indeterminate` (só web — a referência do celular não tem
   o estado); a Ember recebe. Junto, a ficha do `SegmentedControl` (ele não rola quando não cabe) e as duas contradições
   do mapa de rede que faltavam, medidas e fechadas sem mudança. ⚠ **As lições:** (1) o desenho "A" (o do Victor, como
   estava) fazia a linha pular 2 ao trocar de estado — um tracinho em caixa própria muda a linha de base; medido na
   bancada antes de mostrar, e mostrado lado a lado, sem trocar o desenho dele; (2) o exemplo do site mora num
   `<details>` fechado e só acende perto da tela — o teste abre, rola e só então espera a parte viva; (3) a junção
   automática não avisa a sessão: depois de ligar, conferir o pedido quando a CI deve terminar, para preparar a pasta
   da publicação. **Publicada em 10/11/2026** (entre 18:43 e 18:48, Brasília, medido no npm), pelo terminal do Victor, da
   junção do pedido #128. O registro entrou no lote seguinte (o 070, só de registro, sem versão).

62. **`0.65.0`, o `DatePicker` da web com o inválido e o foco preso, feita em 11/11/2026** (*"Pode escolher"*) — as duas
   mudanças que o Victor tinha aprovado olhando em 14/10/2026 e que nunca tinham sido construídas: o gatilho lê o
   `aria-invalid` (também o que o `Field` manda) e fica vermelho; o calendário aberto prende o foco. ⚠ **As lições:**
   (1) o `modal="trap-focus"` sozinho não prende — o motor (`@base-ui/react` 1.6.0) exige um `Popover.Close` dentro da
   janela; ele entra escondido e fora do Tab, como o da janela de cor; (2) no WebKit o foco passa por uma guarda na
   borda da janela antes de voltar para dentro — o teste espera com `poll`, não com uma leitura só; (3) a sessão disse
   ao Victor que o `DatePicker` do nativo não tinha o inválido, e ele tinha desde a primeira versão — medido só depois
   do "sim, levar"; (4) a consulta ao npm logo depois da publicação deu a versão velha (o atraso do registro, a regra
   da seção 4). **Publicada em 11/11/2026** (entre 17:08 e 17:14, Brasília, medido no npm), pelo terminal do Victor, da
   junção do pedido #130. O registro entrou no lote seguinte (a 0.66.0, o inválido da referência).

63. **`0.66.0`, o inválido da referência, feita em 11/11/2026** (*"B como a referencia e Ember entra"*,
   [ADR-0094](decisions/0094-o-invalido-e-o-da-referencia.md)) — o Victor viu as 21 formas de campo com erro lado a lado,
   como estavam (o fundo vermelho claro) e como a referência faz: o fundo do campo não muda; a borda que já existe fica no
   `--danger-400`, a cor da frase de erro (a quarta linha nomeada da ADR-0072); o rótulo do campo e do grupo fica
   vermelho; a caixa marcada com erro fica vermelha cheia com o visto branco; a chave não muda. Web e nativo, com a
   Ember. Junto, a caixa de marcar do nativo com o canto de 8 (*"Canto de 8, como a referência"*): tinha o 6 da caixa
   da web, e numa caixa de 24 ficava quadrada. ⚠ **As lições:** (1) as duas varreduras do catálogo e a pele não
   conheciam a exceção — a conferência do fim achou; a borda vermelha passa só na peça em erro e só no vermelho medido
   ali; (2) no exemplo recolhido do site (`<details>` fechado) a peça não é desenhada e a transição da borda não anda —
   na troca de tema, a varredura lia o vermelho do outro tema; medido abrindo o exemplo antes de chamar de defeito;
   (3) no nativo só o `Input` diz `aria-invalid` no navegador: o `RadioGroup invalid` ganhou a marca `data-aurea-invalid`,
   só no navegador; (4) um commit local guardado no meio do lote levava o nome da referência — os commits se juntaram
   num só antes de enviar. **Publicada em 12/11/2026** (entre 07:57 e 08:08, Brasília, medido no npm), pelo terminal do
   Victor, da junção do pedido #131. O registro entrou no lote seguinte (o 073, só de registro, sem versão).

64. **`0.67.0`, o erro do `Field` nas quatro peças que faltavam, feita em 12/11/2026** (*"Sim, mostre antes"*, *"Pode"*) —
   o que a ADR-0094 deixou de fora: o `NumberField`, o `OTPField`, o `InputGroup` e o `FileInput` da web aceitam
   `aria-invalid`, e o `Field` com `error` o manda sozinho a eles (o conjunto `controlesQueRecebemOErro`, ao lado do
   `elementoRotulavel`). Cada um fica como os outros campos com erro da 0.66.0; nenhuma regra de cor nova. No nativo as
   quatro já recebiam o erro. ⚠ **As lições:** (1) a varredura do axe do fim achou os exemplos novos do `NumberField` e
   do `InputGroup` sem nome acessível — o `Field` NÃO pendura `<label for>` nessas peças, e a ficha do `NumberField` já
   mandava passar o `label`; o conserto ficou nos exemplos (a peça não mudou), e a pergunta "o `Field` deveria dar o nome?"
   ficou para o Victor; (2) os três erros do `exemplos-compilam` nos ícones do nativo eram da montagem rodando ao mesmo
   tempo — rodado depois dela, zero. **Publicada em 12/11/2026** (entre 15:08 e 15:21, Brasília, medido no npm), pelo
   terminal do Victor, da junção do pedido #133. O registro entrou no lote seguinte (o 075, só de registro, sem versão).

65. **`0.68.0`, o nome e a frase de erro no campo, feita em 13/11/2026** (*"Sim, mostre"*, *"Pode"*) — a pergunta que a
   0.67.0 deixou: dentro de um `Field`, o campo do `NumberField` e do `InputGroup` ficava sem nome, o do `OTPField` só com
   "Digit n", o do `FileInput` só com o texto da área, e nenhum lia a frase de erro (o `Field` virava grupo). Agora o
   `Field` liga o rótulo (`aria-labelledby`, só sem nome próprio), a dica e o erro (`aria-describedby`) e o
   `aria-invalid` ao campo, e deixa de ser grupo; as quatro aceitam as duas ligações direto. No nativo já era assim.
   ⚠ **As lições:** (1) o exemplo do site mora num `<details>` fechado, e o que está fechado fica fora da árvore de
   acessibilidade (nome "") — o teste abre e rola; (2) a medida pelo mesmo endereço leu o cache do navegador e deu nome
   vazio — endereço único a cada leitura; (3) o exemplo de erro da web da 0.67.0 foi só para a área Patterns, e o Victor
   o procurou na página da peça (*"OTPField erro so existe no nativo e não no web?"*) — exemplo novo de peça vai também
   na página dela. **Publicada em 13/11/2026** (entre 17:58 e 18:09, Brasília, medido no npm), pelo terminal do Victor,
   da junção do pedido #135. O registro entrou no lote seguinte (o 077, com os exemplos de erro nas páginas).

66. **`0.69.0`, as setas da direita para a esquerda, feita em 13 e 14/11/2026** (*"Pode"*, *"As seis"*, e *"Pode"* para o
   nativo) — o `Breadcrumb` da Fase 1 desenhava a seta sempre para a direita; a pergunta "quem mais?" achou mais seis peças
   na web e duas no nativo. Na web, o ícone sai da direção do provedor (não de `:dir()`, que o empacotador do app
   reescreve); no nativo, o `AureaProvider` ganha `direction`, e sem ele vale o do aparelho (`I18nManager.isRTL`); o
   `chevron` que o app passa fica como veio. ⚠ **As lições:** (1) o check 46 lê o nome do ícone só como texto escrito no
   `name` — a seta guardada numa variável passou sem ser vista, e as fichas ficaram sem a seta da esquerda; o nome vai no
   próprio `name` (`name={rtl?"caret-left":"caret-right"}`); (2) o check 51 achou a página RTL do site dizendo que o nativo
   não tinha a prop e que as regras `:dir(rtl)` eram seis (eram oito, medido no `aurea.css`); (3) o `exemplos-compilam`
   lê o catálogo MONTADO — depois de mudar exemplo, `pnpm build:catalog` e `pnpm build:live` antes de rodar.
   **Publicada em 14/11/2026** (entre 13:49 e 13:58, Brasília, medido no npm), pelo terminal do Victor, da junção do
   pedido #138. O registro entrou no lote seguinte (o 079, só de registro, sem versão).

67. **`0.70.0`, o lote maior, feita em 14 e 15/11/2026** (*"eu quero mais, lote maior"*; a bancada, *"pode"*, e a Ember,
   *"pode, aprovado a ember"*) — o `Stepper` em pé (PV-08), os modos de leitura e o campo da web no nativo (0-D, 0-E),
   o painel arredondado sob a barra rente (S-12), o arco do traço no nativo (PV-12), a tabela do `Prose` que rola por
   dentro, a busca na altura do campo, o separador da `Toolbar`, o canto do item da `ListBox`, as duas linhas que voltam
   (as `Tabs` `secondary` e os grupos da `ListBox`), o D4, o 2-B e o `color-scheme` de cada tema. ⚠ **A regra nova:** a
   Ember SEMPRE recebe o que o lote faz, e o Victor aprova olhando a dela. ⚠ **As lições:** (1) a varredura "nenhuma peça
   desenha linha" da CI achou as linhas aprovadas sem nome — no nativo, a linha aprovada leva uma marca só do navegador
   (`dataSet`, que vira `data-aurea-*` no `react-native-web` e o aparelho ignora) e a varredura a reconhece pela marca;
   (2) com o Victor dizendo que vai desligar o notebook, nada roda nele depois, nem por aviso da CI. **Publicada em
   15/11/2026** (entre 13:41 e 13:51, Brasília, medido no npm), pelo terminal do Victor, da junção do pedido #140. O
   registro entrou no lote seguinte (o 081, só de registro, sem versão).

68. **`0.71.0`, os padrões da referência, feita em 15/11/2026** (*"pode, comece pelos aprovados"*; a bancada, *"Pode,
   aprovado"*) — o D3 (o `Button` sem tom é o principal, o `Alert` sem tom é o neutro, o `Drawer` da web sai de baixo, a
   `ConfirmDialog` ignora o Esc e não o deixa passar para a janela de fora) e o 2-C b (as `Tabs` `secondary` enchem a fila).
   ⚠ **A regra nova:** a bancada de aprovação roda no NAVEGADOR (não só imagem), e a página viva da referência fica aberta
   ao lado, com a mesma peça (o Victor, 15/11/2026). ⚠ **As lições:** (1) a suíte do fim achou o botão de ligar (`pressed`)
   sem tom amarelo nos dois estados — ele continua o cinza, na web e no nativo; mudar um padrão pede a pergunta "quem usa
   o padrão sem querer?"; (2) o axe achou o botão principal da Ember (branco no laranja, 3,08:1, o par já decidido) num
   exemplo do nativo que antes mostrava o cinza — a varredura aceita só esse par exato; (3) o navegador guardou o
   `live.js` antigo e mostrou o defeito já consertado — medir com a página recarregada sem o cache. **Publicada em
   16/11/2026** (entre 07:09 e 07:20, Brasília, medido no npm), pelo terminal do Victor, da junção do pedido #142. O
   registro entrou no lote seguinte (o 083, só de registro, sem versão).

69. **`0.72.0`, o tema do sistema, feita em 16/11/2026** (o D16; a bancada, *"Pode"*) — a página sem `data-theme` no `<html>`
   segue o `prefers-color-scheme` e fica no claro quando o sistema não diz: na montagem, cada regra de tema ganha uma cópia
   para a raiz sem atributo (`scripts/tema-implicito.mjs`, nos tokens e no core), com o mesmo peso da original; o tema
   alternado parte do sistema; o nativo sem o tema do aparelho fica no claro. ⚠ **A regra nova:** escolher o item NÃO é
   aprovar, e item aprovado no plano não dispensa a bancada — a sessão começou a construir antes do "pode" (*"aprovei
   não"*, *"preciso ver antes"*); monta-se a bancada, para e espera. ⚠ **As lições:** (1) o CSS publicado deixou de ser
   cópia da fonte — o check 6 do validador refaz a folha montada chamando o mesmo conversor; (2) a moldura (`iframe`) do
   Chromium não herda o `color-scheme` para o `prefers-color-scheme` — a bancada simulou a pergunta no CSS; (3) no
   PowerShell, o texto do commit não passa pela entrada (`git commit -F -`) — vai num arquivo. **Publicada em 16/11/2026**
   (entre 15:35 e 15:47, Brasília, medido no npm), pelo terminal do Victor, da junção do pedido #144. O registro entrou no
   lote seguinte (o 085, só de registro, sem versão).

70. **`0.73.0`, o `onPress` na web e as peças independentes, feita de 16 a 18/11/2026** (o DOC-11 e o PV-14; a bancada,
   *"Pode construir"*) — o toque com o mesmo nome nos dois alvos (`juntarToque`, no `pure.tsx`: com os dois, os dois
   rodam, o `onPress` primeiro) e a peça de leiaute que não depende de onde está, decidida pela maioria das referências
   lidas no código publicado. ⚠ **A regra nova:** peça independente, combinável de qualquer jeito (seção 7) — quem cobra é
   o `tests/visual/independentes.spec.ts`, no banco `apps/keyboard-probe/independentes.html`. ⚠ **As lições:** (1) a
   regra do `SegmentedControl` do tamanho do conteúdo (`inline-size:fit-content`) passou no Chromium daqui e reprovou a
   varredura "nenhuma página rola de lado" no Firefox e no WebKit da CI: numa coluna automática de grade, os dois
   alargam a coluna até o conteúdo inteiro (a página de tokens rolava 14 em 320), e o Chromium respeita o
   `max-inline-size:100%` — mudança de largura ou de tamanho de peça roda essa varredura AQUI nos três navegadores antes
   do envio; o conserto foi o `minmax(0,1fr)` na seção da página, como em todas as outras grades dela; (2) a medida achou
   um defeito antigo, de antes do lote: o seletor de densidade da página de tokens não cabe em 320 ("Spacious" cortado) —
   fica para o Victor, com imagem; (3) a conta ativa do `gh` pode ser a de outro trabalho (outra sessão, ao mesmo tempo):
   a Aurea usa a `victor1mor` só no comando (`GH_TOKEN`), sem trocar a ativa, e sem o Auto-fix a CI se acompanha com o
   `gh run watch`; (4) um alerta de segurança (`picomatch`) reprovou a auditoria e foi retirado pelo GitHub no mesmo dia —
   antes de aceitar alerta, ler a página dele (`gh api advisories/<id>`). **Publicada em 18/11/2026** (entre 17:41 e
   17:51, Brasília, medido no npm), pelo terminal do Victor, da junção do pedido #146. O registro entrou no lote seguinte
   (o 087, só de registro, sem versão).

71. **`0.74.0`, onde os itens de lista começam, feita em 19/11/2026** (o achado 1 do 2-D, a varredura de alinhamento;
   *"Pode, proposta A"* e, para o nativo, *"Aprovo as três"*) — os itens de lista começavam em quatro lugares, todos com o
   canto de 18 (`ListBox` 8, o menu 10 escrito à mão, `NavList` 12, `Sidebar` 16); em 8 de 12 referências o conteúdo
   começa no fim da curva ou depois, e com o 18 da Aurea isso é o 16. ⚠ **As lições:** (1) a página viva da referência nº 1
   usa outro estilo que o registro antigo dela (6 / 8, não 8 / 6) — a tabela se faz com a PÁGINA; (2) a suíte local do
   Chromium não coube antes de o Victor desligar (parada no 385 de 696, sem falhas) e a CI fez o papel dela, como na
   0.36.0; (3) comparar foto com PIL em RGBA dá "igual" falso — o `getbbox` de uma imagem RGBA só olha a transparência;
   compara-se em RGB; (4) proposta levada ao Victor tem NOME, nunca só letra — duas perguntas com "A" e "B" o confundiram;
   (5) a bancada viva (a página de verdade, com o mouse dele) mostrou o que a foto escondia: o estado "aberto" do botão
   copiado do passar o mouse não se via, porque o passar o mouse de vários botões quase não muda a cor. **Publicada em
   19/11/2026** (entre 21:29 e 21:39, Brasília, medido no npm), pelo terminal do Victor, da junção do pedido #148. O registro
   entrou no lote seguinte (o 089, a 0.75.0).

72. **`0.75.0`, o traço do escolhido e as divisões de dentro, feita em 19/11/2026** (o achado 2 e o achado 3 do 2-D e o
   resto da ADR-0072; *"Aprovo as três"*, *"Fundo cresce p/ esquerda"*, *"Vira um Select"* e *"Aprovo o lote 089"*) — o traço
   do escolhido era um 15 escrito à mão; nenhuma de 12 referências o põe dentro de cápsula, e 9 de 12 o levam de ponta a
   ponta. Junto, no site, o texto do item atual da lateral alinhado com os vizinhos e o seletor de densidade da página de
   tokens que vira o `Select` da Aurea em tela estreita. ⚠ **As lições:** (1) o `<select>` do sistema na bancada foi
   reprovado (*"está quadrado, pega do Windows"*) — no site, controle de formulário é sempre a peça da Aurea, acesa no lugar;
   (2) número cru tirado do `aurea.css` baixa a trava (`raw-px-baseline.json`), e o validador cobra a baixa; (3) teste antigo
   que guardava a medida velha (`native-lote-f`, o 15) reprovou na suíte inteira — mudar medida pede procurar quem a guarda;
   (4) a publicação parou duas vezes com `getaddrinfo ENOENT`: era a VPN do Victor derrubando o DNS — perguntar pela VPN
   antes de repetir. **Publicada em 20/11/2026** (entre 06:40 e 07:01, Brasília, medido no npm), pelo terminal do Victor, da
   junção do pedido #149. O registro entrou no lote seguinte (o 090, a página de versões).

73. **`0.76.0`, o 1.0-A, feita em 20/11/2026** (*"pode, faça o 1.0-A"*; a bancada viva, *"aprovado"* e *"Pode"*) — os
   nomes marcados para sair saem antes da 1.0, e a página Migration (o lote 091) diz o que fica no lugar de cada um; os
   exemplos do site que usavam o `pressed` passam ao `Toggle`, iguais pixel a pixel. ⚠ **A regra nova:** a publicação é
   EM ETAPA (o lote 093, pedido #153): o `release.yml` manda os sete para a área de espera do npm (`npm stage publish`),
   e o Victor aprova em npmjs.com → Staged Packages, com o segundo fator. ⚠ **As lições:** (1) a foto não é bancada
   (*"imagens não serve"*) — a aprovação é na página viva, no painel à vista, com os endereços de antes e de depois;
   (2) o publicador confiável do `contracts` não tinha sido criado, e a rodada parou no meio, com quatro na espera; a
   versão que já está na espera não vai de novo, e a rodada pula só a que está PÚBLICA — o caminho foi aprovar os quatro
   e rodar de novo; (3) o npm faz uma revisão automática ("Validating") antes de deixar aprovar — o `native` esperou
   uns minutos; (4) a suíte do Chromium no Windows tem 17 reprovações que já existem na 0.75.0 (as fotos do Windows
   paradas desde a 0.65.0, o crachá da Ember, o `NavList` e o A13 com medidas antigas) — medidas na cópia da versão
   anterior antes de culpar o lote. **Publicada em 22/11/2026** (entre 09:00 e 09:37, Brasília, medido no npm), pela
   publicação em etapa, da junção do pedido #153 (que leva a #152). O registro entrou no lote seguinte (o 094, só de
   registro, sem versão).
74. **`0.77.0`, o AUD-1 parte 4, feita em 22/11/2026** (a navegação contra 11 referências; *"Aprovo as duas"* e *"Pode,
   com o nativo"*) — onde a maioria das referências fazia diferente, a Aurea passou a fazer igual: com o mouse em cima, a
   letra da aba e do segmento não escolhidos vai à cor do texto (9 de 11 e 8 de 10 mudam); e o item que não se pode
   escolher existe na aba, no segmento (web e nativo) e na lateral. As partes 2 (o passar o mouse no campo) e 3 (a chave
   apertada) fecharam sem mudança: *"Como é hoje"* e *"Fica como é hoje"*. ⚠ **A regra seguida:** o item indisponível da
   Aurea é o da `NavList` (13/08/2026) — `aria-disabled`, continua no Tab e não age; a sessão tinha dito ao Victor que ele
   sairia do Tab, e corrigiu antes de construir. ⚠ **As lições:** (1) o `\n` escrito por heredoc virou quebra de linha de
   verdade num exemplo do site e parou a montagem — texto com barra se grava pelo editor (a lição da `0.54.0`, de novo);
   (2) as 19 reprovações da suíte do Chromium no Windows já existiam na 0.76.0 — medido rodando os mesmos seis arquivos na
   pasta principal, antes do lote; (3) "trilha" foi jargão na bancada da chave: a palavra é "o fundo da chave".
   **Publicada em 23/11/2026** (entre 05:30 e 05:31, Brasília, medido no npm), pela publicação em etapa, da junção do
   pedido #155. O registro entrou no lote seguinte (o 096, só de registro, sem versão).
75. **`0.78.0`, o AUD-1 parte 5, feita em 23/11/2026** (a janela, o popover e a dica contra 11 referências; *"1 invertida,
   2 a da maioria, 3 como é hoje, 4 com X"*, *"Escurece ao apertar"* e *"Sim, junto"*) — a dica (`Tooltip`) invertida,
   com a seta junto (9 de 11 invertem; o balão do `Chart` não muda), a dica que abre e fecha em 0,1 s (era 1,5 s e 0,5 s;
   a mediana das referências) e o item da `Sidebar` que escurece ao apertar (o empate da parte 4). A janela ficou como
   era. ⚠ **As lições:** (1) o `check-pack` chamado como `powershell -Command` de dentro do Git Bash herda o `tar` do Git
   e reprova à toa — roda no PowerShell de verdade (a lição de sempre, por outro caminho); (2) com a conta ativa do `gh`
   de outro trabalho, o Auto-fix não liga (ele só liga com a conta autora do pedido) — a CI se acompanha com o
   `gh run watch`, e o `gh release create` leva o `GH_TOKEN` da `victor1mor` no comando; (3) a cópia de trabalho com
   `node_modules` não se apaga pelo `git worktree remove` no Windows (caminho longo demais), e as travas recusam o apagar
   forçado — a pasta sobra no temporário, sem as duas listas locais. **Publicada em 23/11/2026** (entre 16:37 e 16:38,
   Brasília, medido no npm), pela publicação em etapa, da junção do pedido #158. O registro entrou no lote seguinte (o
   099, só de registro, sem versão).
76. **`0.79.0`, a Rodada 1 das decisões em bloco, feita em 23/11/2026** (para acelerar a 1.0, as perguntas que esperavam o
   Victor separadas em rodadas; na primeira, dez itens vistos de uma vez na bancada viva, ao lado da referência nº 1, em
   Gold e Ember, claro e escuro; *"Aprovado, pode seguir"*) — seis mudam: o canto da dica em 12 (*"Um token só da dica"*),
   a descrição do `Toast` do nativo em 14, o dígito do `OTPField` na letra do texto, a capa em pé do `MediaEmbed` inteira,
   o contorno dos campos da Ember no laranja dela no alto contraste e a regra órfã do painel de saúde; três fecharam sem
   mudança. ⚠ **As lições:** (1) a montagem parou uma vez com "UNKNOWN: unknown error, open …aurea.tokens.css" — um
   arquivo preso no Windows — e passou rodada de novo, sem mudar nada; (2) a suíte do Chromium teve as mesmas 19
   reprovações de sempre, já medidas na 0.76.0; (3) das fotos do Linux, só as duas `index` mudaram (o selo da versão).
   **Publicada em 24/11/2026** (entre 10:12 e 10:13, Brasília, medido no npm), pela publicação em etapa, da junção do
   pedido #160. O registro entrou no lote seguinte (o 101, a 0.80.0).
77. **`0.80.0`, os detalhes do menu, feita em 24/11/2026** (as bancadas vivas, cada ponto com a conta das referências:
   *"Ganha o vermelho"*, *"Se apaga rápido"*, *"Fecha, nos dois"*, *"Ponta fina"*, *"Igual à web"*, *"Ganha o desativado"*;
   e *"Aprovado, pode"*) — o item de perigo do menu da web, a escolha de "uma só" que fecha o menu, o menu e o popover do
   nativo que se apagam ao fechar, a seta de ponta fina, o `loading` do `Button` do nativo (o anel saiu do `Spinner` para
   o `giro.tsx`, usado pelos dois) e o `disabled` do `FileInput` da web. ⚠ **As lições:** (1) a primeira versão do menu
   do nativo que se apaga piscava a janela — achado no navegador, e a camada não fica presa por um relógio de garantia;
   (2) o arquivo novo do nativo (`giro`) entrou no pacote, e a lista do `check-pack` foi regravada junto; (3) a suíte
   do Chromium teve as mesmas 19 reprovações de sempre, e das fotos do Linux só as duas `index` mudaram (o selo).
   **Publicada em 24/11/2026** (entre 18:02 e 18:03, Brasília, medido no npm), pela publicação em etapa, da junção do
   pedido #161. O registro entrou no lote 103 (com a 0.81.0).
78. **`0.81.0`, o formulário, o interruptor e a rodinha, feita em 24/11/2026** (o bloco de sim ou não e a separação dos
   defeitos de 24/11; a bancada da rodinha, *"Pode seguir"*) — `onCheckedChange` no `Switch` (web e nativo), o formulário
   do `Combobox` e do `MultiCombobox`, `useResponsiveValue`, a rodinha e o círculo sem fim que giram devagar com menos
   movimento (era parar), e as Actions da CI presas por SHA nas versões novas, com o robô de atualização só para elas.
   ⚠ **As lições:** (1) o aviso do `Switch` estava escrito no `markup.tsx` e o validador cobrou a fronteira entre servidor
   e cliente — foi para o `juntarMarcado`, no `pure.tsx`; (2) o teste antigo `native-lote2` cobrava que a rodinha NÃO
   anima com menos movimento — a regra mudou, e o teste mudou junto; (3) o lote dependia do anel do 101 (`giro.tsx`) e
   só abriu o pedido depois de o 101 juntar; (4) o `linux-cmp.py` precisa do PIL: roda sem o `-I`, de dentro do
   repositório. **Publicada em 24/11/2026** (entre 21:57 e 21:58, Brasília, medido no npm), pela publicação em etapa, da
   junção do pedido #162. O registro entrou no lote seguinte (o 103).
79. **`0.81.1`, as promessas públicas, feita em 25/11/2026** (o UDS-A1; *"Sim, os 5"* e o texto, *"Pode, como recomendado"*) — as
   contradições entre o que a Aurea promete em público e o que ela prova: o contrato e as descrições dos pacotes em inglês,
   a meta WCAG 2.2 AA com o que a varredura confere hoje (as regras da 2.0 e da 2.1) e as lacunas declaradas, e o
   `no-gradients` que tinha ficado no arquivo de tokens depois da ADR-0091. ⚠ **A lição:** a CI rodava só 6 dos 104 arquivos
   de teste do navegador, e o CLAUDE.md dizia que ela rodava tudo — o lote 105 passou toda prova de navegador para a CI, no
   Chromium (o job `provas`). **Publicada em 25/11/2026** (entre 19:21 e 19:22, Brasília, medido no npm), pela publicação
   em etapa, da junção do pedido #164. O registro entrou no lote 110 (a 0.83.0).
80. **`0.82.0`, o lote 106, feita em 26/11/2026** (cinco decisões das bancadas de 24/11, cada uma pela conta das referências;
   o lote, *"Aprovo os cinco"*, com a Gold e a Ember) — o canto contínuo na web (`scripts/canto-continuo.mjs`, na montagem:
   a curva `superellipse(1.65)` com o raio 1,5 × o token, a cápsula e o círculo redondos; os tokens não mudam), o botão de
   recolher na barra de cima, o `AppShell` sem lateral quando não há itens, o comando do bash em destaque e a ficha do `KPI`.
   ⚠ **As lições:** (1) as provas que liam o raio do token escrito à mão passaram a ler o do canto contínuo
   (`tests/visual/canto.ts`); (2) a CI do `main` na junção reprovou numa prova sem relação com o lote
   (`responsivo.multi-motor.spec.ts`, o `setViewportSize` esgotou o tempo), e o site ficou na versão anterior até as partes
   reprovadas rodarem de novo e o `main` ficar verde. **Publicada em 26/11/2026** (entre 18:15 e 18:16, Brasília, medido
   no npm), pela publicação em etapa, da junção do pedido #170. O registro entrou no lote 110 (a 0.83.0).
81. **`0.83.0`, os lotes 108 a 111 num pedido só, feita em 26/11/2026** (*"sim, junte os quatro num pedido só"*; cada lote
   aprovado na bancada viva) — o 108 (a marca e a pessoa no centro da trilha da `Sidebar` com `panel`), o 109 (as abas a 8
   do painel, web e nativo; o `Input type="time"` que só se digita; o `DatePicker` nos exemplos de data do site), o 110 (as
   63 reprovações do alto contraste do Windows; sobram 7 conhecidas, que somem também sem o alto contraste) e o 111 (C-14, a
   `DataGrid` na TanStack Table 9.3.1, igual na tela, e o Shift+clique). ⚠ **As lições:** (1) a 9 mudaria a grade em três
   pontos sem ninguém pedir (o "selecionar todos" com todas marcadas, o corte em 10 sem `pageSize`, o Shift+clique em
   faixa) — cada um ficou como na 8, medido na bancada; (2) o campo invisível do Shift+clique cobre o rótulo inteiro da
   chave, e o `click()` da prova do aviso de cookies no texto foi recusado — a prova passou a clicar pelo mouse, no ponto
   do texto, como a pessoa faz; (3) o
   `released-surface.json` foi regravado do commit da 0.82.0, que cobre também a 0.81.1, que tinha ficado sem registro.
   **Publicada em 27/11/2026** (entre 08:15 e 08:16, Brasília, medido no npm), pela publicação em etapa, da junção do
   pedido #171. O registro entrou no lote seguinte (o 112, a distribuição).
82. **`0.83.1`, a distribuição, feita em 27/11/2026** (o lote 112, três dos quatro itens de "A distribuição" e o SOCK-03,
   do bloco de 24/11/2026) — nenhuma peça muda na tela: o `Collapsible` desativado de volta ao Tab (a Base UI 1.9.0, a que os
   apps já recebiam pelo `^1.6.0`, punha o `disabled` nativo no botão), as provas na 1.9.0, o site comprimido e o tipo de
   módulo declarado. O CSS compactado, o quarto item, ficou para depois. ⚠ **A lição:** a versão que o `^` deixa o app
   receber é a que se prova — a 1.6.0 das provas escondia a mudança do motor. **Publicada em 27/11/2026** (entre 16:59 e
   17:00, Brasília, medido no npm), pela publicação em etapa, da junção do pedido #173. O registro entrou no lote 120.
83. **`0.84.0`, os lotes 117 e 115, feita em 27/11/2026** (*"Sim, num pedido"*; cada lote aprovado na bancada viva, Gold e
   Ember, claro e escuro) — os onze itens das medições do lote 113 e da AUD-1, grupo 1 (a cápsula das listas, o E15, a folha
   que sobe com o teclado, a `Menubar`, o `FileInput`, o `Carousel`, o D-01) e a primeira parte da paridade web × nativo
   (o `Alert` `soft` e `action` no nativo, a opção com explicação do `Combobox` e a `Timeline` com ícone na web).
   ⚠ **A lição:** o canto contínuo da 0.82.0 lia o raio das linhas de lista como canto de superfície — o conversor passa a
   deixar em paz a regra que já escreve `corner-shape`. **Publicada em 28/11/2026** (entre 12:15 e 12:16, Brasília, medido no
   npm), pela publicação em etapa, da junção do pedido #175. O registro entrou no lote 120.
84. **`0.85.0`, o lote 119, feita em 27 e 28/11/2026** (os nove itens da AUD-1 aprovados nas bancadas dos grupos 2 a 7, e os
   dois que o Victor achou na bancada do lote: *"Pode, aprovado"*) — `justify` na `Stack`, o `gap` pelos passos da escala,
   `brand` no `AureaProvider` da web, os itens indisponíveis da `TreeView`, do `Stepper` e do `BottomNav`, `layout` na
   `DataList`, `visible` no `PasswordField`, a cápsula do `InvocationPanel` e a linha do `Stepper` deitado do nativo.
   **Publicada em 28/11/2026** (entre 17:13 e 17:14, Brasília, medido no npm), pela publicação em etapa, da junção do pedido
   #177. O registro entrou no lote 120 (a 0.86.0).
85. **`0.86.0`, o lote 120, feita em 28/11/2026** (quatro dos 28 defeitos de CSS da separação de 24/11/2026, *"Sim, antes da
   1.0"*; a bancada viva, com o `AppShell`, a `Dialog` que abre a `Drawer`, a densidade e o texto grande trocados ao vivo,
   *"Aprovo a bancada"*) — o D1 (a densidade da raiz no celular), o D14 (as letras pequenas na escala), o D27 (o `100dvh`) e
   o `--z-drawer` na camada das janelas. O D5 e o D2 ficaram para o lote 120b. **Não saiu sozinha**: foi publicada dentro
   da `0.87.0`, da junção do pedido #181 (o lote 120 foi juntado no pedido #179). O registro entrou no lote 120b (a 0.88.0).
86. **`0.87.0`, o lote 121, feita em 28/11/2026** (as lacunas do nativo que são defeito pela regra do projeto; a bancada
   funcional, *"Aprovado"*) — as abas do `Tabs` com 44 de toque (o recheio dentro do que se toca, sem `hitSlop`, que o
   TalkBack não enxerga), a bolinha do `Switch` no `durationBase` e no `easeStandard` e doze números do nativo que viram
   token. **Publicada em 29/11/2026** (entre 12:42 e 12:43, Brasília, medido no npm), pela publicação em etapa, da junção do
   pedido #181. Leva a `0.86.0` junto. O registro entrou no lote 120b (a 0.88.0).
87. **`0.88.0`, o lote 120b, feita em 29/11/2026** (o D5 e o D2 da separação de 24/11/2026, *"Sim, antes da 1.0"*; a bancada
   funcional com o toque de celular ligado e a janela na largura quebrada; a lupa, *"Pode, junto"*) — as 113 regras de mouse
   em cima do core e 24 do site dentro de `@media (hover:hover)`, a guarda de mercado (27 separadas: o outro estado — o foco,
   o item destacado, o apertar — continua valendo no toque); toda pergunta de "abaixo de" como faixa (`width < 48em`, 92
   consultas no core e no site, e as do JavaScript); e a lupa do celular do site, o círculo de 44. ⚠ **As lições:** (1) o
   `tar` no Git Bash com caminho `C:` falha ("Cannot connect to C:"), a cópia de segurança não existiu e os arquivos foram
   sobrescritos — refeito pelos roteiros; cópia de segurança se faz com `cp`; (2) a bancada achou a lupa fora do meio, que já
   estava assim no site do ar — defeito antigo achado na bancada vai ao Victor, que decide se entra; (3) a CI do pedido
   reprovou só nas duas fotos `index` (o selo da versão), regeradas na CI e olhadas. **Publicada em 30/11/2026** (entre 07:43
   e 07:44, Brasília, medido no npm), pela publicação em etapa, da junção do pedido #182. O registro entrou no lote 127.
88. **`0.89.0`, o lote 124, feita em 29/11/2026** (o 1.0-G, a onda 2; a bancada funcional, web e celular, com "menos
   movimento"; *"Aprovo os 7, e o item 8 tambem"*) — as molas como tokens e nas peças, web e nativo, e a regra de movimento
   nova ([ADR-0096](decisions/0096-as-molas-e-a-regra-de-movimento-nova.md)). ⚠ **As lições:** (1) a classe nova do ícone
   que sai (`btn-ghost`) era o nome do botão fantasma que já existe: o botão de tema saía solto e não recebia clique — classe
   nova não repete uma do core (a trava no `vida.test`), e o clique se mede com o MOUSE (o `click()` por código não vê o
   `pointer-events`); (2) o empacotador reescreve `753ms` como `.753s`, e o leitor das molas aceita os dois; (3) o validador
   conta todo export como público — as peças internas entram nas listas `NAO_COMPONENTE` e `NAO_HOOK_PUBLICO`, com o
   motivo; (4) o brilho de "trabalhando" (`Text shimmer`) saiu da versão: a varredura do axe da CI achou o texto apagado do
   nativo abaixo de 4,5:1, e consertar muda a aparência aprovada — a pergunta volta ao Victor. **Publicada em 30/11/2026**
   (entre 17:33 e 17:34, Brasília, medido no npm), pela publicação em etapa, da junção do pedido #183. O registro entrou no
   lote 127.
89. **`0.90.0`, o lote 125, feita em 30/11/2026** (a AUD-1, grupo 1; a bancada funcional, com a página viva da referência nº 1
   ao lado; *"Aprovo as três"*) — o `CodeBlock` com `wrap`, `highlightedLines`, `diff` e `maxLines`, nos nomes da maioria das
   referências, lidos no código publicado. ⚠ **As lições:** (1) a página viva da referência nº 1 tinha o "mostrar mais" que o
   código baixado em 24/11 não tinha — a conta se faz com a página de hoje; (2) a CI reprovou a prova do alto contraste do
   Windows: a máscara nova do código recolhido não estava na lista dela (`NAO_GLIFO`); (3) a porta 8123 dos testes estava com
   o servidor de outra cópia — com outra sessão ao mesmo tempo, o Playwright roda com `AUREA_PORTA`; (4) a cor da linha marcada
   a 14% derrubava o número a 3,7:1 — 8% no claro e 12% no escuro, medidos nas duas marcas. **Publicada em 01/12/2026** (entre
   04:58 e 04:59, Brasília, medido no npm), pela publicação em etapa, da junção do pedido #184. O registro entrou no lote 127.
90. **`0.91.0`, o lote 126, feita em 30/11/2026** (a borda que soma 1, da linha "Lacunas do nativo", *"Sim, antes da 1.0"*; a
   bancada funcional, *"Pode"*) — o recheio do campo e do menu desconta a espessura da borda transparente (web
   `calc(token - var(--border-width))`; nativo `dentroDaBorda()`, e o `bordaDeFoco` desconta a borda de foco inteira).
   ⚠ **As lições:** (1) a primeira bancada se mexia sozinha e foi recusada (*"ta tudo se mexendo sozinho e rapido"*) — a
   bancada carrega escondida e fica parada até o Victor mexer; (2) a ADR-0072 dizia que a borda transparente guardava as
   medidas da referência, e na maioria das peças a referência NÃO tem borda: o +1 era da Aurea; (3) a varredura de 181
   páginas achou o mesmo +1 em cerca de 35 outras peças (o botão, o cartão, a janela, as barras) — ficaram para um lote
   próprio, com bancada, a lista no documento de achados. **Publicada em 01/12/2026** (entre 05:54 e 05:55, Brasília, medido
   no npm), pela publicação em etapa, da junção do pedido #185. O registro entrou no lote 127.
91. **`0.92.0`, o lote 127, feita em 01/12/2026** (os três defeitos de CSS que ficaram da separação de 24/11/2026, *"Sim,
   antes da 1.0"*; a bancada funcional, *"Pode, aprovado"*) — o D19 (a guarda das regras de tema olha o tema mais perto, até
   quatro temas um dentro do outro), o recorte do `AvatarGroup` (só web) e o D13 (104 números à mão viram o token de mesmo
   valor; 1.300 de 1.304 fotos das 652 páginas iguais byte a byte). **Publicada em 01/12/2026** (entre 14:10 e 14:14,
   Brasília, medido no npm), pela publicação em etapa, da junção do pedido #186. O registro entrou no lote 130.
92. **`0.93.0`, o lote 128, feita em 01/12/2026** (a paridade web × nativo, parte 2, a regra de 24/11/2026; a bancada funcional,
   hoje × proposta × o outro alvo, *"Pode, aprovo as três"*) — o `Avatar` do nativo com cor, o `Accordion` da web controlado e
   o `Separator` da web com texto no meio. ⚠ **O achado de antes do lote, sem mexer:** o `Avatar` neutro do nativo sai
   transparente na Ember (claro e escuro). **Publicada em 01/12/2026** (entre 17:24 e 17:25, Brasília, medido no npm), pela
   publicação em etapa, da junção do pedido #187. O registro entrou no lote 130.
93. **`0.94.0`** — o lote 130 (a regra de 24/11/2026: o que só o nativo tem vai à web, com o nome do nativo); a bancada funcional, *"restante esta aprovado"*. **Publicada em 02/12/2026** (entre 08:55 e 08:59, Brasília, medido no npm), pela publicação em etapa, da
   junção do pedido #190. O registro entrou no pedido do registro de 16/12/2026. O detalhe está no `CHANGELOG.md`.
94. **`0.95.0`** — o lote 131, a primeira leva das 47 diferenças de medida (*"Sim, antes da 1.0"*, 24/11/2026); a bancada funcional, *"Pode, aprovado"*. **Publicada em 02/12/2026** (entre 17:32 e 17:33, Brasília, medido no npm), pela publicação em etapa, da
   junção do pedido #189. O registro entrou no pedido do registro de 16/12/2026. O detalhe está no `CHANGELOG.md`.
95. **`0.98.0`** — os lotes 132 (os efeitos com vida, a primeira leva), 133 (o item do menu do nativo em cápsula) e 134 (as lacunas da web de A a K), cada um aprovado na sua bancada funcional. **Publicada em 02/12/2026** (entre 18:09 e 18:10, Brasília, medido no npm), pela publicação em etapa, da
   junção do pedido #192. Leva a `0.96.0` e a `0.97.0` junto. O registro entrou no pedido do registro de 16/12/2026. O detalhe está no `CHANGELOG.md`.
96. **`0.100.0`** — os lotes 135 (os campos de texto com vida) e 136 (a navegação com vida), cada um aprovado na sua bancada funcional. **Publicada em 03/12/2026** (entre 06:43 e 06:45, Brasília, medido no npm), pela publicação em etapa, da
   junção do pedido #195. Leva a `0.99.0` junto. O registro entrou no pedido do registro de 16/12/2026. O detalhe está no `CHANGELOG.md`.
97. **`0.108.0`** — a leva 103 a 108, a primeira de "uma versão e um pedido por leva" (o Victor, 04/12/2026: *"Sim, uma só"*): os lotes 137 a 142, a onda 3 do 1.0-G e as decisões paradas, cada lote aprovado na sua bancada funcional. **Publicada em 03/12/2026** (entre 21:01 e 21:03, Brasília, medido no npm), pela publicação em etapa, da
   junção do pedido #201. Leva da `0.101.0` à `0.107.0` junto. O registro entrou no pedido do registro de 16/12/2026. O detalhe está no `CHANGELOG.md`.
98. **`0.109.0`** — a leva 143 a 145: a paridade nos dois sentidos e a borda transparente que deixa de somar 1 (*"Bancada Aprovada"*). **Publicada em 04/12/2026** (entre 12:36 e 12:37, Brasília, medido no npm), pela publicação em etapa, da
   junção do pedido #202. O registro entrou no pedido do registro de 16/12/2026. O detalhe está no `CHANGELOG.md`.
99. **`0.110.0`** — o lote 146: as últimas medidas, o React Native 0.82 como mínimo e o `aurea.min.css` (*"Aprovado"*). **Publicada em 04/12/2026** (entre 17:49 e 17:50, Brasília, medido no npm), pela publicação em etapa, da
   junção do pedido #203. O registro entrou no pedido do registro de 16/12/2026. O detalhe está no `CHANGELOG.md`.
100. **`0.111.0`** — a leva 147 a 152: o resto dos efeitos do kit nas peças que já existem (*"vamos fazer tudo"*; *"bancada aprovada"*). **Publicada em 05/12/2026** (entre 12:41 e 12:42, Brasília, medido no npm), pela publicação em etapa, da
   junção do pedido #204. O registro entrou no pedido do registro de 16/12/2026. O detalhe está no `CHANGELOG.md`.
101. **`0.113.0`** — a leva de 09/12/2026, antes da auditoria da 1.0: o lote 153 (os últimos efeitos do kit, a `0.112.0`, *"pode, aprovo os dois; a, b e c sim"*), o padrão novo do `AppShell` ([ADR-0097](decisions/0097-o-padrao-novo-do-appshell.md), *"B aprovado"*), a trava do site e as pendências técnicas. **Publicada em 10/12/2026** (entre 04:45 e 04:46, Brasília, medido no npm), pela publicação em etapa, da
   junção do pedido #206. Leva a `0.112.0` junto. O registro entrou no pedido do registro de 16/12/2026. O detalhe está no `CHANGELOG.md`.
102. **`0.114.0`** — as correções da auditoria independente da Codex, a primeira leva — os lotes A e B, sem mudança na tela. **Publicada em 10/12/2026** (entre 21:59 e 22:00, Brasília, medido no npm), pela publicação em etapa, da
   junção do pedido #207. O registro entrou no pedido do registro de 16/12/2026. O detalhe está no `CHANGELOG.md`.
103. **`0.115.0`** — as correções da auditoria independente da Codex, a segunda leva — o lote C (o que muda aparência, aprovado na bancada) e o lote D (o site montado do npm). **Publicada em 12/12/2026** (entre 13:43 e 13:45, Brasília, medido no npm), pela publicação em etapa, da
   junção do pedido #208. O registro entrou no pedido do registro de 16/12/2026. O detalhe está no `CHANGELOG.md`.
104. **`0.115.1`** — as correções da revalidação independente da Codex da 0.115.0. **Publicada em 14/12/2026** (às 08:24, Brasília, medido no npm), pela publicação em etapa, da
   junção do pedido #209. O registro entrou no pedido do registro de 16/12/2026. O detalhe está no `CHANGELOG.md`.
105. **`0.116.0`** — as correções da reauditoria independente da Codex da 0.115.1; o `DatePicker` do nativo, no navegador, abre o calendário e o seletor de hora da Aurea (*"eu quero nosso próprio"*, 12/12/2026). **Publicada em 16/12/2026** (entre 12:00 e 12:02, Brasília, medido no npm), pela publicação em etapa, da
   junção do pedido #210. O registro entrou no pedido do registro de 16/12/2026. O detalhe está no `CHANGELOG.md`.
106. **`0.116.1`** — as seis correções da reauditoria independente da Codex de 21/12/2026, revalidadas por ela no candidato
   `7ffea18`. ⚠ **As lições:** (1) dentro de uma moldura (`iframe`), `100vw` e `100dvh` são os da moldura, e logo depois de ela mudar
   de tamanho o documento de dentro ainda mede o de antes — a conta usa o tamanho pedido, não o medido; (2) o site não estiliza
   por dentro de uma peça (o check 52): a causa do calendário cortado estava no core; (3) um alerta de segurança novo reprovou a
   CI entre o preparo e o pedido (o `plist`): corrigido por override, com os sete tarballs byte a byte iguais. **Publicada em
   22/12/2026** (entre 11:38 e 11:39, Brasília, medido no npm), pela publicação em etapa, da junção do pedido #216.
107. **`0.117.0`, feita de 27 a 28/12/2026** em doze sessões, uma por conserto, auditadas por uma sessão-mãe e juntadas numa branch só
   (*"Sim, uma versão"*; a mostra, *"Aprovo, pode enviar"*). ⚠ **A regra nova:** na bancada entra só o que muda a olho nu (*"se nada mudo
   visualmente, não quero ver"*): antes dela, compara-se o site inteiro por foto, o de hoje contra o novo. ⚠ **As lições:** (1) o foco que vai
   ao campo depois da resposta do servidor não se espera com um passo fixo: a CI achou o que a auditoria não viu (o foco no campo antigo, 5 em
   12), e a prova passou a alternar o campo dez vezes; (2) a página de teste montada com código velho dá reprovação falsa — montar antes de medir;
   (3) com dois navegadores, o servidor simples de teste recusa ligações, e o que falha roda de novo sozinho antes de virar defeito; (4) a rolagem
   suave no meio do clique da ferramenta de teste parecia defeito do `DatePicker` no Firefox; (5) o validador leva de 10 a 14 minutos, e
   `--write-manifest`, `--write-state` e ele puro são três rodadas. **Publicada em 29/12/2026** (entre 08:11 e 08:12, Brasília, medido no npm),
   pela publicação em etapa, da junção do pedido #222.
108. **`0.118.0`, feita em 28 e 29/12/2026** em treze sessões, uma por conserto, auditadas pela sessão-mãe (as mostras, *"Aprovo todas"*, duas
   vezes, a segunda depois de dois defeitos que o Victor achou olhando: o espaço vazio na tabela da Saúde, da regra `.prose table`, e o xadrez
   em volta das cores). A lista congelada da trava do site ganhou quatro linhas, no Início e no Quick Start, com a decisão dele (*"Aceito"*).
   ⚠ **A regra nova:** mexeu no site, roda `python scripts/trava_do_site.py` na própria sessão — a trava reprovou 27 pontos só na junção.
   ⚠ **As lições:** (1) a trava lê o site MONTADO: com os montados velhos ela acusava 13 onde eram 4; (2) mudança de comportamento de uma peça
   procura quem a guarda em TODAS as provas (o Esc da busca reprovou uma prova da paleta de comandos, só na CI); (3) o nome que cabe justo no
   Windows não cabe no Linux: o exemplo do `Stepper` a 390 cortava, e os nomes ficaram curtos; (4) a prova do `DatePicker` de intervalo
   (`datas-ano-e-limpar`) falhou uma vez em quatro na CI, com o calendário aberto depois do segundo dia — a causa não é sabida. **Publicada em
   29/12/2026** (entre 19:31 e 19:32, Brasília, medido no npm), pela publicação em etapa, da junção do pedido #223.
109. **`0.119.0`, feita em 29 e 30/12/2026**: treze consertos, um por vez, e uma mostra única do que se vê (*"Aprovo tudo"*). ⚠ **As travas
   novas:** `node scripts/copia-cola.mjs` (o exemplo principal compila colado num projeto novo) e `node scripts/texto-publico.mjs` (a página
   pública sem cara de rascunho), as duas na CI; mexeu em exemplo ou em texto do site, rodam na própria sessão. ⚠ **As lições:** (1) o nome de
   uma referência entrou como palavra da busca do site, e só a conferência do fim achou: antes do envio, o roteiro que varre os commits roda
   sempre, e, com o nome no histórico local, os commits viram um só; (2) o Linux da CI arredonda a largura da letra: prova com número fixo de
   letras, ou com texto que cabe por um pixel, passa no Windows e reprova lá; (3) a exceção do alto contraste é achada pelo TEXTO do exemplo:
   trocar o assunto de um exemplo pede procurar quem o guarda; (4) a foto do site mostrou uma frase errada sobre o `Button` que nenhuma trava
   lê — olhar a foto inteira, e não só o pedaço que mudou. **Publicada em 30/12/2026** (entre 10:21 e 10:22, Brasília, medido no npm), pela
   publicação em etapa, da junção do pedido #224.
110. **`0.120.0`, feita em 30/12/2026** em cinco sessões, cada uma com um lote de itens (41 ao todo), auditadas pela sessão-mãe, e uma mostra única
   (*"Aprovo tudo"*). ⚠ **As regras novas:** publicar só do `main`, com a CI daquele commit verde (`scripts/conferir-publicacao.mjs`); e a prova
   que rola a página usa rolagem instantânea, porque a Aurea rola suave e a medida no meio do caminho acusa a peça. ⚠ **As lições:** (1) a prova
   nova que abre todas as páginas do celular achou dois defeitos que ninguém via: o número do `KPI countUp` quase invisível e o `Alert` que chega
   depois, às vezes invisível — no `react-native-web`, o `onLayout` guarda a função de antes da medida; (2) três montagens falharam com o aviso
   "completed": a saída do comando se confere sempre; (3) a sessão disse que a licença mandava manter um nome de fora, e não mandava: ler a
   licença antes de pedir exceção; (4) dois alertas de segurança novos (`ws` e `js-yaml`) reprovaram a CI no meio do pedido, corrigidos por
   override. **Publicada em 31/12/2026** (entre 08:00 e 08:01, Brasília, medido no npm), pela publicação em etapa, da junção do pedido #225.
111. **`0.121.0`, feita em 30 e 31/12/2026** em cinco sessões, auditadas pela sessão-mãe, e uma mostra única de 26 assuntos com a lista dos nomes
   (*"Aprovo tudo"*); as páginas Tokens e Hooks mais largas foram perguntadas à parte (*"Podem"*). ⚠ **As lições:** (1) o que muda na tela e não
   estava na mostra se pergunta antes de juntar — Tokens e Hooks foram perguntadas; a faixa de aviso no claro foi mostrada em imagem, sem
   resposta à parte; (2) as fotos do Linux moram em DUAS pastas (`catalog.spec.ts-snapshots` e `matrix.spec.ts-snapshots`): comparar as duas;
   (3) a varredura passou a abrir o site no claro e achou o anel de foco amarelo em volta do campo com erro, que o escuro escondia; (4) o texto
   da página Introduction tem uma cópia em `scripts/build-catalog.mjs`: muda-se nos dois; (5) o `vitest` em três partes ao mesmo tempo estoura o
   tempo de vários testes nesta máquina, e o que esgotou o tempo roda de novo sozinho. **Publicada em 31/12/2026** (entre 15:13 e 15:15,
   Brasília, medido no npm), pela publicação em etapa, da junção do pedido #226.
112. **`0.121.1`, feita de 31/12/2026 a 01/01/2027** (*"Pode fechar"*) — só o que a rodada completa nos três navegadores achou (o item 05 da
   prontidão da 1.0), sem mudança na tela parada. ⚠ **As lições:** (1) com "menos movimento", a regra global deixa toda propriedade em
   transição por um instante, e no Firefox a medida feita logo depois de tirar um estilo lê o valor antigo: script que mede desliga a transição
   antes (`_lateral.js`); (2) prova de movimento mede por quadro (`tests/visual/movimento.ts`), porque o WebKit da CI desenha poucos; (3) prova que
   clica no calendário espera ele terminar de abrir (`calendarioParado`): o clique aos 50 ms caía fora do dia, e parecia defeito da peça; (4) das
   seis dispensas do WebKit de 17/12, cinco tinham o motivo errado: dispensa se prova contra a versão anterior do navegador. **Publicada em
   01/01/2027** (entre 18:20 e 18:21, Brasília, medido no npm), pela publicação em etapa, da junção do pedido #227.

**Juntar (06/10/2026):** o Victor autorizou a sessão a juntar os pedidos #45, #43 e #44 quando a CI
de cada um ficasse verde, nessa ordem. Autorização daquela noite, para aqueles pedidos; publicar
continua só com ele (o npm pede o segundo fator).

### Lote E e decisões de 25/09/2026

- **`0.11.0` · Lote E** (achados do app de 25/09/2026, nativo), **publicada em 25/09/2026 sem o
  aceite de aparelho**: E1, E3, E4, E5, E6, E7, E8 e o `Badge` com as medidas do `Chip` da
  referência (telefone). **Pendente:** a sessão do app medir no aparelho, ou rodar os blocos E1–E8 do
  `apps/native-smoke`. O **E4** decide a causa (suspeita, não medida); o E7 e o E8 são desenho.
- **Para o Lote 3** (decisões do Victor, 25/09/2026): **E2**, o `Button` do nativo obedece o pai,
  como na referência, com um `align` no `Stack` do nativo · **M-01** (`render`) só no `Button`, no
  `IconButton` e nos itens de navegação · **M-02** (`classNames` por parte) **descartado**: a
  referência tirou isso na versão atual, e abriria a aparência das peças por dentro.
- **A medir:** as medidas das peças da WEB contra o pacote da referência, pela regra das medidas.
  O `Badge` do nativo foi o primeiro a passar; a web não foi medida.

### Pendências soltas, sem lote nem decisão

- Largura mínima do `Combobox` (o resto da A-13).
- Capa vertical cortada no `MediaEmbed` (capa em pé numa caixa deitada). Precisa de "pode".
- `Select` e `Combobox` lado a lado mostram o vazio de jeitos diferentes. Observação do app.
- C-06 (`option` sem estilo no escuro) provavelmente morreu com o `Select` novo. **Medir antes de
  fechar.**
- ~~O nativo **nunca rodou num iPhone**. Antes de prometer a `1.0`, rodar o teste de aparelho no iOS.~~ → rodou no iOS
  num simulador na nuvem, pelo app de um consumidor; o teste num iPhone de verdade fica fora por custo (decisão do Victor,
  09/12/2026), e o do simulador é o que vale para a 1.0.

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
8. Depois que ele publicar, anotar aqui e no `CHANGELOG.md` — e escrever a **nota de versão em inglês**,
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
