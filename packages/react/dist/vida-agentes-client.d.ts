import React from "react";
/** Junta o `ref` de quem usa a peça com o `ref` de dentro (o React 19 passa o `ref` como prop). */
export declare function juntarRef<T>(...refs: Array<React.Ref<T> | undefined>): React.RefCallback<T>;
/** Como chega o item novo: `altura` abre o espaço com a mola suave; `sobe` sobe do borrão. */
export type ChegadaDoItem = "altura" | "sobe";
/**
 * A LISTA QUE RECEBE (a fila de tarefas, os passos de uma execução, o fluxo de eventos, o livro da memória, o uso por
 * modelo). A cada desenho, guarda o lugar de cada item (`offsetTop`, que não sente a animação) e compara com o do desenho
 * seguinte:
 *   • o item que CONTINUA e mudou de lugar desliza do lugar de antes até o novo, com a mola firme (a ordem nova, o filtro
 *     que fecha os vãos, o item que chegou em cima e empurrou os outros);
 *   • o item NOVO chega como `chegada` diz; com `pisca`, o fundo dele acende no tom do estado e apaga uma vez
 *     (`data-arrived`, o CSS desenha).
 * Só com até 200 itens (ler o lugar de mil a cada desenho custaria mais do que o movimento vale), e só quando algum item
 * continua (trocar a lista inteira não anima).
 */
export declare function useListaQueRecebe(ref: React.RefObject<HTMLElement | null>, seletor: string, chegada: ChegadaDoItem, pisca?: boolean, 
/** O lote 152: de onde o item novo sai (o campo em que a pessoa escreveu). Sem ele, a chegada de sempre. */
origem?: React.RefObject<HTMLElement | null>): void;
/**
 * O DETALHE QUE ABRE (o passo da execução, a origem da memória, o porquê do recado). Quando um `<details>` de dentro abre,
 * ele cresce da altura do resumo até a inteira, com a mola suave; a seta do resumo gira no CSS. Fechar é na hora, como a
 * pasta da árvore. O `<details>` continua o do navegador: teclado e leitor de tela não mudam.
 */
export declare function useDetalhesQueAbrem(ref: React.RefObject<HTMLElement | null>): void;
/**
 * O ESTADO QUE TROCA (o `AgentStatus`, a célula da `HealthMatrix`). Quando o rótulo muda, o texto novo sobe do borrão e a
 * largura do estado acompanha com a mola suave. `ref` é o `.status` inteiro; o texto é o `.status-label` dele.
 */
export declare function useEstadoQueTroca(ref: React.RefObject<HTMLElement | null>, rotulo: unknown): void;
/** A DECISÃO QUE APARECE (o `HumanApproval`): quando o pedido é decidido, o resultado sobe do borrão no lugar dos botões. */
export declare function useDecisaoQueSobe(ref: React.RefObject<HTMLElement | null>, decisao: unknown): void;
/**
 * OS PONTOS QUE SE APAGAM (o `EventStream` com `unread`). Quando dois ou mais eventos deixam de ser não lidos de uma vez
 * ("marcar todos como lidos"), uma linha fina desce pela lista e cada ponto se apaga quando ela passa por ele. Os pontos
 * de antes são lidos no desenho (o DOM ainda é o velho) e voltam como cópias, que se apagam e saem.
 */
export declare function usePontosQueSeApagam(ref: React.RefObject<HTMLElement | null>, naoLidos: string): void;
/**
 * OS CONECTORES QUE SE DESENHAM (o `TraceTimeline` com `connectors`). Cada passo de dentro (`depth` > 0) se liga ao passo de
 * quem ele saiu por uma linha que desce do trilho do pai até o começo da barra dele. O comprimento se mede a cada desenho
 * (a distância entre os dois trilhos). O conector de um passo que CHEGOU se desenha de cima para baixo, por recorte.
 */
export declare function useConectoresDoRastro(ref: React.RefObject<HTMLElement | null>, ligado: boolean): void;
/**
 * O DESTAQUE QUE ANDA (a `HealthMatrix` com `selectedId`). Quando o escolhido muda, um fundo só sai da célula de antes e
 * desliza até a nova, com a mola firme (posição e tamanho); durante a viagem, a célula escolhida não pinta o próprio fundo
 * (`data-gliding` na grade).
 */
export declare function useDestaqueDaSaude(ref: React.RefObject<HTMLElement | null>, escolhido: string | undefined): void;
/**
 * O RÓTULO QUE ENTRA (o `KPI`). Quando o rótulo muda, ele chega do lado em que o número andou — de baixo, se subiu; de cima,
 * se desceu (sem número, de baixo) —, saindo do borrão, com a mola suave. Desenha o mesmo `<span className="muted">`.
 */
export declare function RotuloQueEntra({ chave, valor, children }: {
    chave: unknown;
    valor: unknown;
    children: React.ReactNode;
}): React.JSX.Element;
/**
 * O TEXTO QUE CHEGA EM PEDAÇOS (a mensagem da `MessageList` com `streaming`). Enquanto a resposta chega, o texto que já está
 * na tela fica parado e cada pedaço novo (o que o app acrescentou desde o último desenho) entra numa caixa própria que só
 * esmaece, no tempo rápido da folha. Quando a resposta termina (`ativo` falso), volta a ser o texto inteiro — o HTML
 * parado é o de antes. Se o texto novo não continua o de antes (o app trocou a resposta), recomeça sem esmaecer.
 */
export declare function TextoQueChega({ texto, ativo }: {
    texto: string;
    ativo: boolean;
}): React.JSX.Element;
