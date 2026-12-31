# ADR-0098 — Os nomes que a 1.0 congela

- **Data:** 31/12/2026
- **Estado:** aceita · 0.121.0, web e nativo. O Victor viu a tabela inteira (o nome de hoje, o novo e o motivo) na mostra da versão e
  respondeu *"Aprovo tudo"*.
- **Origem:** a verificação de prontidão da 1.0 (27/12/2026, os itens 82 a 85): nomes públicos em português, a mesma ideia com dois ou três
  nomes e cores que nenhuma peça usava. Na 1.0 o que é público fica congelado ([ADR-0095](0095-a-regra-de-estabilidade-da-1-0.md)).

## A decisão

1. **Uma ideia, um nome.** `loading` (não `isLoading`), `disabled` (não `isDisabled` nem `isEnabled`), `error`, `onValueChange`, `onEndReached` e
   `onStartReached`, `selectedId`, `destructive`, `side`, `leading` e `trailing`, `aria-label`, `onItemPress`; a cor com significado é `tone`, e o
   amarelo é `"brand"`.
2. **O que é público é em inglês.** `createStyles`, `withOpacity`, `createGlyph`, `useField`, `BREAKPOINTS` e os outros.
3. **No `AppShell`, a barra de cima é `header…`**, o nome da peça. As classes do CSS (`.topbar`, `.card`) ficam: mudar quebra quem escreve HTML.
4. **O nome antigo continua funcionando**, marcado como em desuso. Com os dois na mesma peça, vale o novo; se for uma função de aviso, rodam as
   duas.
5. **Saem 19 cores sem uso** (`--oracle-*` e oito de estado antigas). É a única quebra.
6. **O `createGlyph` nasce em 256**, a medida dos ícones de hoje; o `criarGlifo` continua em 32, para nada encolher no app.

## O que ficou como estava, e por quê

- **O `type` do aviso flutuante:** a web e o nativo já usam o mesmo.
- **Os estados** (`done`, `completed`, `success`; `error`, `failed`, `failure`): não há um que ganhe, e mudar quebraria quem usa.
- **As outras cores e medidas sem uso** (`brand-blue`, `space-0`, `z-base`…): ficam, só listadas.

## Quem cobra

- `scripts/texto-do-editor.mjs`: nome antigo sem o texto "use …" em inglês para a montagem.
- `tests/unit/site-nomes-de-hoje.test.tsx`: os textos e os exemplos do site ensinam o nome novo.
- A página Migration traz a tabela inteira, com o antigo e o novo.

## Consequências

- **O custo:** cada peça trocada carrega os dois nomes até a 2.0.
- Peça nova nasce com estes nomes; nome diferente para a mesma ideia é pergunta ao Victor.

**Rever quando:** a 2.0 for planejada, para tirar os nomes antigos.
