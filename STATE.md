# Estado do projeto — Aurea UDS

<!-- GERADO. Não editar à mão.
     Regravar:  python scripts/validate.py --write-state
     O check 13 do validador falha se este arquivo divergir da contagem real.
     Existe por causa do achado I1 da auditoria de 26/07/2026: nove números de estado
     escritos à mão em quatro documentos, todos errados. -->

Documento canônico do **estado**. `AUREA.md` traz visão e arquitetura; `ROADMAP.md`,
as etapas; aqui ficam os números — e eles são medidos, não escritos.

## Biblioteca

| Métrica | Valor |
|---|---|
| Componentes exportados por `@aurea-uds/react` | 140 |
| Fichas de componente da web | 140 |
| Fichas de peça só do nativo | 12 |
| Hooks públicos com ficha | 11 |
| Membros compostos (`Card.Header`, `RadioGroup.Item`…), sem ficha própria | web 15 · nativo 5 |
| Maturidade declarada nas fichas | Deprecated 2 · Ready 51 · Stable 110 |
| Receitas de arquétipo (`patterns/*.md`) | 23 |
| Classes declaradas no CSS do core | 1287 |

## Tokens

| Métrica | Valor |
|---|---|
| Declarações emitidas | 1914 |
| Nomes distintos | 247 |
| Nomes referenciados pelo core | 202 |
| Nomes nunca referenciados pelo core | 45 |

## Catálogo gerado

| Tipo de página | Quantidade |
|---|---|
| Componente | 230 |
| Pattern | 246 |
| Block | 15 |
| Recipe | 23 |
| Documentação | 158 |
| Índice de área | 11 |
| **Total** | **683** |

## Cobertura das fichas

Cada fração conta dentro da sua espécie: o numerador e o denominador são o mesmo conjunto de fichas.
O membro composto não tem ficha própria: a documentação dele é a do componente de que faz parte.

| Campo | Componentes da web | Peças só do nativo | Hooks |
|---|---|---|---|
| `props` (contrato de API publicado) | 140 de 140 | 12 de 12 | 0 de 11 |
| `variants` | 35 de 140 | 0 de 12 | 0 de 11 |
| `sizes` | 44 de 140 | 0 de 12 | 0 de 11 |
| `states` | 120 de 140 | 12 de 12 | 8 de 11 |
| `tokens` | 138 de 140 | 0 de 12 | 3 de 11 |
| `a11y.apg` | 136 de 140 | 12 de 12 | 11 de 11 |

## Conteúdo do catálogo

| Origem | Componentes da web | Peças só do nativo | Hooks |
|---|---|---|---|
| Com conteúdo próprio | 46 de 140 | 12 de 12 | 0 de 11 |
| Com starter (preview + código mínimos) | 94 de 140 | 0 de 12 | 11 de 11 |

| Origem | Arquivos |
|---|---|
| Patterns com conteúdo | 80 |
| Blocks com conteúdo | 2 |
| Receitas com preview | 23 de 23 |

Todo item tem preview e código — é o núcleo do modelo de página decidido na
[ADR-0001](decisions/0001-modelo-de-pagina-do-catalogo.md). Os 94 componentes de
starter têm o mínimo do modelo e ainda não têm `features` nem `examples`. O contrato de API está publicado nas 140: o achado **M8** fechou na Parte E do [`PLANO-1.0.md`](PLANO-1.0.md).

## Garantias automáticas

| Métrica | Valor |
|---|---|
| Chamadas de `test()` nos testes unitários | 3299 |
| Fichas citadas nos testes unitários | web 140 de 140 · só nativo 12 de 12 · hooks 11 de 11 |
| Specs de navegador (Playwright) | 140 |
| Baselines de screenshot no repositório | 48 |
| Baselines `-linux.png` (o que a CI compara) | 24 |

Com 24 baselines `-linux.png` no repositório, o **gate de pixel está ATIVO**: o
passo de screenshot da CI compara e bloqueia. Fechou o follow-up A4 da auditoria de
18/07/2026, aberto desde então. Os `-win32.png` servem à execução local nesta máquina e
não são comparados pela CI.
