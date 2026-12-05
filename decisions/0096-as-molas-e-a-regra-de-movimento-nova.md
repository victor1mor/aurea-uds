# ADR-0096 — As molas e a regra de movimento nova

- **Data:** 29/11/2026
- **Estado:** aceita · lote 124 (branch `claude/lote-124-base-dos-efeitos-f16345`), o 1.0-G, a onda 2. O Victor viu a bancada
  funcional — a peça de verdade rodando dos dois lados, hoje e proposta, na web e no celular, na Gold e na Ember, nos dois
  temas e com "menos movimento" — e aprovou os sete itens e as três exceções do item 8: *"Aprovo os 7, e o item 8 tambem"*.
- **Origem:** os cinco efeitos que o Victor viu em 23/11/2026 (*"sim, estão perfeitos. vamos adicionar isso como pre
  requisto para lançar a versão 1.0"*, o 1.0-G) e o inventário do kit de efeitos (o lote 123, fora do repositório), que
  dividiu o trabalho em ondas: esta é a base; as próximas só USAM o que ela entrega.

## O que já existia (lido antes de escrever)

- A regra de movimento do `CLAUDE.md` §7 (13/11/2026): tempo e curva só dos tokens; menos movimento respeitado; **só
  `transform`, `opacity` e cor**; sai mais rápido do que entra; só se move para explicar uma mudança; os laços com o
  tempo próprio.
- Os tokens de movimento: `--duration-fast` (120), `--duration-base` (180), `--duration-slow` (280), `--ease-standard` e
  `--ease-emphasized`. No nativo, `t.size.duration*` e `t.easing.*`.
- O escolhido que desliza (S-04, 05/11/2026): `useDeslize` na web, `deslize.tsx` no nativo, na curva de quem abre.

## O que foi pesquisado (29/11/2026)

- A curva `linear()` do CSS — a que desenha uma mola — é Baseline desde 12/2023 (Chrome 113, Firefox 112, Safari 17.2), e
  pede o tempo escrito junto (ela não calcula a duração sozinha).
- A transição de página no mesmo documento (`document.startViewTransition`) é Baseline desde 10/2025 (Chrome 111, Safari
  18, Firefox 144).
- O `Animated.spring` do React Native aceita a física pelos nomes `stiffness`, `damping` e `mass` (o modelo do oscilador
  amortecido, o mesmo do iOS), e anda no motor do aparelho quando mexe só em `transform` e `opacity`.

## A decisão

### 1. As molas são tokens

Quatro, com a física que o Victor viu rodando (massa 1):

| token | rigidez | amortecimento | até parar | para quê |
|---|---|---|---|---|
| `spring-smooth` | 300 | 35 | 753 ms | o que diz um estado: largura que acompanha, painel, valor. Não passa do ponto |
| `spring-roll` | 170 | 26 | 932 ms | os rolos dos números. Não passa do ponto, mais lenta |
| `spring-firm` | 900 | 48 | 350 ms | o aperto, o escolhido que desliza, o ícone que troca. Passa 1,5% e assenta |
| `spring-elastic` | 420 | 16 | 987 ms | a borracha que volta, o pêndulo da etiqueta |

- **No DTCG**, o formato não tem tipo de mola: o token é uma `duration` (o tempo até parar), com a física em
  `$extensions["ui.aurea"].spring`. A montagem confere que o tempo escrito é o que a física dá, e para se não for.
- **No CSS**, `--spring-*` é a DURAÇÃO E A CURVA juntas (`753ms linear(…)`), que é o que a `transition` e a `animation`
  aceitam depois da propriedade: `transition: transform var(--spring-firm)`.
- **Na web, por código**, a física vem do `packages/react/src/molas.ts`, GERADO da mesma fonte: a curva não sabe continuar
  com a velocidade da mão, e o trilho elástico precisa disso.
- **No nativo**, `t.spring.springSmooth` (a física, nos nomes do `Animated.spring`) e `t.size.springSmooth` (o tempo).
- A conta é uma só (`scripts/mola.mjs`): a força `-k·(x − alvo) − c·v`, em passos de 1/600 s; "parou" é a distância e a
  velocidade abaixo de 1/1000 do caminho.

### 2. A regra de movimento aceita sete movimentos a mais

A regra continua a mesma em tudo, menos na lista do que pode se mover. Além de `transform`, `opacity` e cor, entram:

1. **A largura ou a altura (TAM)** — quando o tamanho novo É a informação (o botão que muda de texto, a coluna que nasce
   num número), e sempre com mola.
2. **O desfoque (DESF)** — curto, na entrada do que é novo (as letras que trocam). Nunca parado.
3. **O traço que se desenha (TRAÇO)** — o visto que aparece riscando.
4. **O recorte e a máscara (REC)** — o que se revela por uma janela (o cheio do "segurar", o tema que atravessa a tela).
5. **O canto ou o contorno que muda (FORMA)** — a cápsula que vira painel, o ícone que se transforma.
6. **O desenho a cada quadro (QUADRO)** — física e partículas, quando a peça precisa (as partículas de um fluxo).
7. **A perspectiva 3D (3D)** — a janela que assenta de uma inclinação.

As cinco primeiras o Victor viu nos efeitos de 23/11 e no lote 124; as três últimas (FORMA, QUADRO, 3D) ele viu rodando no
item 8 da bancada e aceitou. Cada efeito novo que use uma delas continua indo à bancada, com o "pode" dele (o 1.0-G:
*"cada peça ainda vai à bancada com o 'pode' dela"*).

### 3. O que não muda

- **Tempo e curva só de token** — agora também as molas.
- **Menos movimento: nada se move.** Por código, quem anima pergunta (`reduzMovimento()` na web, `useReduceMotion()` no
  nativo); no CSS, a regra global e as regras de cada peça. **A exceção é o que é relógio, não enfeite:** o cheio do
  "segurar" anda com o tempo que a pessoa segura, porque é ele que diz quanto falta.
- **Sai mais rápido do que entra**, **só para explicar uma mudança**, **interrompível** (a mola começa de onde a peça
  está e com a velocidade que ela tem).
- **Em repouso, o HTML é o de antes.** O texto e o número só se partem em pedaços DURANTE a troca, e voltam a ser um só
  no fim — o que o servidor desenha, e o que um teste de estrutura lê, não muda.
- **Sem a folha da Aurea na página, não há animação**: os tempos saem dos tokens lidos no elemento, como no `useDeslize`.
- **Os laços** (a rodinha, o esqueleto e, quando entrar, o brilho de "trabalhando") mantêm o tempo próprio.

## O que o lote 124 entrega com ela

- Na web e no nativo: o botão que se transforma (o `TextoQueTroca`, a largura com mola, os ícones que entram e saem, o
  visto que se desenha, o aperto na mola firme — ⚠ no nativo, a seta que sai e o visto que se desenha NÃO estavam no
  código do lote 124, só aqui; entraram no lote 149, 04/12/2026); segurar para confirmar (`onHoldConfirm`, `holdDuration`,
  `holdConfirmed`); os números que rolam no `KPI` (o `NumeroQueRola`); o slider elástico (`Slider elastic`); o sol e a
  lua que trocam girando; o escolhido que desliza com a mola firme.
- Só na web: o tema que atravessa a tela (`ThemeToggle transition`, `"reveal"` por padrão, `"eclipse"`, `"none"`), porque o
  celular não tem a transição de página.
- **O que o aparelho não tem:** o desfoque de texto (o `filter: blur()` do React Native só existe no Android) — as letras
  sobem sem o borrão, igual nos dois aparelhos.
- **O brilho de "trabalhando" ficou para depois** (30/11/2026): aprovado na bancada, mas a varredura do axe achou o texto
  apagado abaixo de 4,5:1; o conserto muda a aparência e volta ao Victor com a bancada.

## O que fica de fora

- Os efeitos do kit nas outras peças (a onda 3, oito grupos): cada um usa esta base e vai à bancada.
- As peças novas do kit: depois da 1.0 (a 1.0-G2).
