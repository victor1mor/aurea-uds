import React from "react";
import { type NomeDaMola } from "./molas.js";
/** A curva e o tempo de uma mola da folha (`--spring-*`: `753ms linear(…)`), ou `null` sem a folha. */
export declare function molaDoToken(el: Element, nome: NomeDaMola): {
    duration: number;
    easing: string;
} | null;
/** O tempo e a curva de um token comum (`--duration-*` com `--ease-*`), ou `null` sem a folha. */
export declare function tempoDaFolha(el: Element, duracao: "fast" | "base" | "slow", curva: "standard" | "emphasized"): {
    duration: number;
    easing: string;
} | null;
/** Pode animar este elemento? Não, quando a pessoa pediu menos movimento, sem a folha, ou sem `animate()` (o jsdom). */
export declare const podeAnimar: (el: Element | null | undefined) => el is HTMLElement;
/**
 * Move um número de `de` até `para` com a mola `nome`, chamando `aoMudar(x, v)` a cada quadro. Devolve a função que para.
 * `v` é a velocidade de partida (em unidades por segundo): é ela que faz o trilho elástico voltar com a força da mão.
 */
export declare function animarMola(de: number, para: number, nome: NomeDaMola, aoMudar: (x: number, v: number) => void, { v, eps, aoFim }?: {
    v?: number;
    eps?: number;
    aoFim?: () => void;
}): () => void;
export declare const jaMexeu: () => boolean;
/** A caixa que acabou de entrar na página ABRE a altura com a mola suave. Sem a folha, ou com menos movimento, nada se move. */
export declare function abrirAltura(el: HTMLElement | null): () => void;
/**
 * A caixa dispensada FECHA a altura com a mola firme e, só no fim, `aoFim()` (o app tira a caixa). Se o app não a tirar,
 * ela volta a ser como era dois quadros depois — quem decide se o aviso sai é o app, não o movimento.
 */
export declare function fecharAltura(el: HTMLElement | null, aoFim: () => void): void;
/**
 * A LARGURA ACOMPANHA, COM MOLA (o botão que se transforma). Quando `chave` muda e a largura natural de `ref` muda junto,
 * a largura vai da antiga à nova com a mola suave, e no fim volta a ser a do conteúdo (`width` sai do estilo). `ativo`
 * desliga (o botão de largura inteira não tem largura própria para animar).
 */
export declare function useLarguraComMola(ref: React.RefObject<HTMLElement | null>, chave: unknown, ativo?: boolean): void;
/**
 * SÓ AS LETRAS QUE MUDAM SOBEM DO BORRÃO. Em repouso é o texto inteiro, como sempre. Na troca, por um instante, cada
 * letra vira um pedaço; as que mudaram (comparadas na mesma posição) sobem 0,4 em do borrão, uma depois da outra, no
 * tempo e na curva de quem abre (`--duration-slow`, `--ease-emphasized`). No fim, o texto volta a ser um só.
 */
export declare function TextoQueTroca({ children, sentido }: {
    children: string;
    /** O lote 148: de onde as letras novas chegam — `1` (o padrão) de baixo, `-1` de cima (a data que ficou ANTES). */
    sentido?: 1 | -1;
}): React.JSX.Element;
/**
 * OS NÚMEROS QUE ROLAM. `children` é o texto JÁ formatado (`"R$ 9.999"`). Em repouso é o texto inteiro. Na troca, cada
 * algarismo que mudou gira, com a mola de rolo, para o lado em que o número andou; os da esquerda param primeiro (55 ms
 * entre um e outro); as colunas que nascem abrem a largura, e as que somem a fecham. O leitor de tela ouve o texto, nunca
 * os rolos.
 */
export declare function NumeroQueRola({ children, className, as: Tag, aoTerminar }: {
    children: string;
    className?: string;
    as?: "span" | "strong";
    /** O lote 135: chamado quando o número para (no fim do rolo, ou logo, quando a troca não rola) — o `NumberField` tira a
     *  camada que rola de cima do campo. */
    aoTerminar?: () => void;
}): React.JSX.Element;
/**
 * OS ÍCONES QUE TROCAM (o botão que se transforma). Quando `chave` muda, o ícone que ENTRA cresce de 0,5 e aparece; o
 * visto (`check`) se DESENHA da esquerda para a direita (um recorte que abre); o que SAI vira um fantasma no lugar onde
 * estava e some — a seta sai para a frente, o resto encolhe —, mais rápido do que o novo entra.
 */
export declare function useIconesQueTrocam(ref: React.RefObject<HTMLElement | null>, chave: unknown): void;
/**
 * SEGURAR PARA CONFIRMAR. O botão enche enquanto a pessoa segura (mouse, dedo, Espaço ou Enter), no ritmo do TEMPO —
 * linear de propósito: é um relógio. Soltou antes: o cheio volta com a mola firme e o botão balança ("ainda não"). Chegou
 * ao fim: `aoConfirmar()`, um pulo pequeno e, no celular, uma vibração curta. O cheio fica até `confirmado` voltar a
 * `false` (sem `confirmado`, o botão confirma uma vez só). `--hold` vai de 0 a 1 na própria peça.
 */
export declare function useSegurar(ref: React.RefObject<HTMLElement | null>, { ativo, duracao, aoConfirmar, confirmado, aoMudarSegurando }: {
    ativo: boolean;
    duracao: number;
    aoConfirmar?: () => void;
    confirmado?: boolean;
    aoMudarSegurando?: (segurando: boolean) => void;
}): {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => void;
    onPointerUp: () => void;
    onPointerCancel: () => void;
    onLostPointerCapture: () => void;
    onBlur: () => void;
    onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => void;
    onKeyUp: (e: React.KeyboardEvent<HTMLElement>) => void;
    onContextMenu: (e: React.MouseEvent<HTMLElement>) => void;
} | null;
/**
 * O SLIDER ELÁSTICO (o lote 124). Por cima do `Slider` de sempre (o motor continua cuidando do valor, do teclado e do
 * papel `slider`):
 *   • puxar além da ponta ESTICA o trilho como borracha (quanto mais longe, menos estica) e, ao soltar, ele volta com a
 *     força da mão (a mola elástica, com a velocidade do arrasto);
 *   • a etiqueta do valor (`.slider-tag`) segue a alça numa mola e BALANÇA com a velocidade, como um pêndulo preso embaixo;
 *   • Home e End já na ponta dão um puxão para aquele lado, que volta.
 * O estiramento é escala (`scale` no trilho, e o inverso na alça, para ela não deformar): nada muda de tamanho de verdade.
 */
export declare function useSliderElastico(raiz: React.RefObject<HTMLElement | null>, ativo: boolean): void;
/**
 * A ALTURA ACOMPANHA, COM MOLA — o par vertical do `useLarguraComMola`. Quando `chave` muda e a altura natural de `ref` muda
 * junto, ela vai da antiga à nova com a mola suave e, no fim, volta a ser a do conteúdo (`height` sai do estilo). Durante a
 * troca a caixa recorta SÓ EMBAIXO (`clip-path`), e não dos lados nem em cima: o anel de foco e a sombra continuam à vista.
 * A altura de antes se lê na hora da troca, ainda no desenho velho (a mesma lição do `useLarguraComMola`).
 */
export declare function useAlturaComMola(ref: React.RefObject<HTMLElement | null>, chave: unknown, ativo?: boolean, alvo?: (el: HTMLElement) => number): void;
/** O QUE CHEGA DE LADO (o painel novo das abas): do lado `sx`/`sy` até o lugar, aparecendo, com a mola suave. */
export declare function entrarDeLado(el: HTMLElement | null | undefined, sx: number, sy: number): void;
/** O QUE SAI DO BORRÃO (a migalha nova da trilha): do lado `sx` até o lugar, saindo do desfoque, com a mola suave. */
export declare function entrarDoBorrao(el: Element | null | undefined, sx: number): void;
export declare function useFilaQueAnda(ref: React.RefObject<HTMLElement | null>, chave: string, entrada?: Keyframe[], { saida }?: {
    saida?: boolean;
}): void;
/**
 * O MENU COM VIDA (`DropdownMenu`, `ContextMenu`, `Menubar`, o submenu). Escreve a posição de cada item (`--menu-i`, para a
 * cascata do CSS) e, quando pode animar, põe UM fundo só (`.menu-highlight`) que anda de item em item com a mola firme,
 * seguindo o item em destaque que o motor marca (`data-highlighted`); pelo teclado, e na primeira vez, ele pula. Sem poder
 * animar, nada é criado e o item pinta o próprio fundo, como sempre.
 */
export declare function useDestaqueQueDesliza(ref: React.RefObject<HTMLElement | null>): void;
/** SOBE DO BORRÃO: o texto novo chega de `--space-2` abaixo, saindo do desfoque, com a mola suave. */
export declare function subirDoBorrao(el: Element | null | undefined): void;
/**
 * Quando `chave` (um texto) muda, o elemento sobe do borrão. Só com texto: um título que é JSX muda de identidade a cada
 * desenho, e isso não é troca. Na primeira vez, nada se move.
 */
export declare function useSobeQuandoMuda(ref: React.RefObject<Element | null>, chave: unknown): void;
/**
 * O ÍCONE QUE SE TRANSFORMA. Quando o símbolo (`id`) muda, devolve o que estava (`de`) por um instante, para o `<svg>`
 * desenhar as duas formas juntas: a velha sai (`.icon-out`) e a nova entra (`.icon-in`), pelo CSS. No fim (`fim`, no
 * `animationend` da nova), volta a um desenho só. O ícone dentro de um `Button` comum fica de fora: lá quem anima a troca
 * é o botão (`useIconesQueTrocam`); no `IconButton` (`.btn-icon`), é o ícone.
 */
export declare function useTrocaDoIcone(id: string | null, nome: string | null): {
    ref: React.RefObject<SVGSVGElement | null>;
    troca: {
        de: string;
        n: number;
    } | null;
    fim: () => void;
};
/** O SINO BALANÇA (a `NotificationCenter` que abre): pendurado no alto, vai e volta e para, com a mola suave. */
export declare function balancarSino(el: Element | null | undefined): void;
/**
 * CHEGA NA VERTICAL, SAINDO DO BORRÃO (o nome novo do `Select`): de `--space-2` abaixo (`sy` 1, a opção vem depois da de
 * antes) ou acima (`sy` -1, vem antes), aparecendo, com a mola suave.
 */
export declare function chegarNaVertical(el: Element | null | undefined, sy: number): void;
/**
 * Quando `valor` muda, o elemento chega de baixo (o valor novo vem DEPOIS do velho em `ordem`) ou de cima (vem antes). Na
 * primeira vez, e sem a pessoa ter mexido na página, nada se move.
 */
export declare function useValorQueChega(ref: React.RefObject<Element | null>, valor: string | null | undefined, ordem: readonly string[]): void;
/**
 * O ESCOLHIDO SOBE AO CAMPO (o `Combobox`). O texto de dentro de um `<input>` não se move sozinho — mover o campo levaria a
 * caixa junto. Por isso, durante a troca, uma cópia do texto (`.combobox-value-arriving`) fica por cima, no lugar exato do
 * texto do campo, e sobe do borrão com a mola suave; o campo esconde o próprio texto (`data-value-arriving`) só por esse
 * instante. No fim, a cópia sai e o campo volta a ser o de sempre.
 */
export declare function subirAoCampo(campo: HTMLInputElement | null | undefined, texto: string): void;
/**
 * O VISTO QUE SE DESENHA: quando uma opção da lista PASSA a escolhida (`aria-selected` de falso para verdadeiro — não ao
 * abrir a lista nem ao carregar a página), o visto dela se desenha da esquerda para a direita, como o da caixa de marcar
 * (o recorte que abre, no tempo de quem abre), e cresce de 0,6 com a mola firme. Desmarcar apaga na hora.
 */
export declare function useVistoQueSeDesenha(ref: React.RefObject<HTMLElement | null>, visto: string): void;
/**
 * O DESTAQUE ACOMPANHA A LARGURA: a lista do Select e do Combobox ganha a largura do campo um quadro DEPOIS de montar (quem
 * a dá é o posicionador), e o destaque que desliza (o lote 137) já tinha medido o item mais estreito. Quando a lista muda de
 * largura, o destaque aceso toma a medida do item de novo, sem deslizar. Só nas listas: o menu não muda de largura.
 */
export declare function useDestaqueAcompanhaALargura(ref: React.RefObject<HTMLElement | null>): void;
/**
 * O TOM MUDA NA MESMA MOLA (o botão que se transforma: "Salvar" → "Salvo" em verde). Quando `chave` (a classe da pele) muda,
 * o fundo e a letra vão da cor de antes à nova com a mola suave — a mesma da largura —, em vez da passagem rápida da folha. A
 * cor de antes se lê no desenho velho, na hora da troca; a nova, sem a passagem da folha (que começaria da velha). Em repouso,
 * nada muda: as cores são as da folha.
 */
export declare function useTomQueMuda(ref: React.RefObject<HTMLElement | null>, chave: unknown): void;
/**
 * O SINO TOCA E O CORAÇÃO ESTOURA (o lote 149, o `Icon`): quando o sino (`bell…`) ou o coração (`heart…`) passa à forma cheia
 * (`weight="fill"` — o jeito da Aurea de dizer "ligado", como no item escolhido), o momento toca uma vez: o sino balança
 * pendurado no alto, com a mola suave; o coração cresce de 0,6 com a mola elástica, que passa do tamanho e volta. Toca de novo
 * a cada vez que liga. Na primeira pintura, ao desligar e com menos movimento, nada se move.
 */
export declare function useMomentoDoIcone(ref: React.RefObject<SVGSVGElement | null>, nome: string | null, peso: string | undefined): void;
/** A tela é ESTREITA (o telefone em pé: `width < 48em`, o ponto de quebra `md` da Aurea)? No servidor, e sem `ligado`, não. */
export declare function useTelaEstreita(ligado: boolean): boolean;
/**
 * A FOLHA SEGUE O DEDO (o menu que vira folha de baixo no celular, o lote 149): puxar a alça (ou o topo da folha) para baixo
 * leva a folha junto; para cima, ela cede pouco, com resistência (no máximo `--space-6`). Soltar depois de um terço da altura,
 * ou num gesto rápido para baixo, fecha (`fechar`); antes disso, volta ao lugar com a mola suave, com a velocidade do dedo.
 * Com menos movimento, não arrasta (fecha-se pelo toque fora, pelo Esc ou escolhendo).
 */
export declare function useFolhaQueArrasta(ref: React.RefObject<HTMLElement | null>, fechar: () => void): void;
/**
 * AS LINHAS QUE FICAM DESLIZAM (a lista da busca que filtra e a lateral que reordena, o lote 149): quando `chave` muda, cada
 * linha (`seletor`) que já estava na tela — a MESMA peça da página, que o React manteve — anda do lugar de antes ao novo com a
 * mola firme; a que chega aparece no lugar. `longe`: a que pula mais que meia lista vai de uma vez (na busca, andar longe chama
 * mais atenção do que explica). Nenhuma marca nova no HTML: a linha se reconhece por ser a mesma peça. Na primeira vez, e com
 * menos movimento, nada se move. O lugar de antes se lê no desenho velho, na hora da troca.
 */
export declare function useLinhasQueDeslizam(ref: React.RefObject<HTMLElement | null>, chave: unknown, seletor: string, { longe, entra }?: {
    longe?: boolean;
    entra?: {
        x: number;
        y: number;
    };
}): void;
/** Um token de medida (`--space-4`) em pixels, no elemento: os tokens vêm em `rem` e seguem o tamanho da letra da raiz. */
export declare function pxDoToken(el: Element, nome: string): number;
/**
 * O TAMANHO ACOMPANHA, COM MOLA (o balão da `Tooltip` cujo texto muda aberto): a largura E a altura vão das de antes às
 * novas com a mola suave, e no fim voltam a ser as do conteúdo. `chave` nula não anima (conteúdo que não é texto).
 */
export declare function useTamanhoComMola(ref: React.RefObject<HTMLElement | null>, chave: string | number | null): void;
export declare function useCartaoSeguido(): {
    rapido: boolean;
    aoMudar: (abre: boolean) => void;
};
/** O passo da cascata das ações em massa: um quarto do tempo rápido (`--duration-fast`), até a oitava linha — tudo em menos de um quarto de segundo. */
export declare function passoDaCascata(el: Element): number;
export declare const CASCATA_MAXIMA = 8;
/**
 * A LISTA COM SAÍDA (a `NotificationCenter`): o item que o app tira continua na lista, marcado `saindo`, no lugar onde
 * estava, até a linha fechar a altura e chamar `saiu(id)`. Só enquanto `ativo` (o painel aberto): fechado, nada é guardado.
 * Os que saem JUNTOS (a mesma troca da lista) recebem a `ordem` da cascata.
 */
export declare function useListaComSaida<T extends {
    id: string;
}>(itens: readonly T[], ativo: boolean): {
    lista: {
        item: T;
        saindo: boolean;
        ordem: number;
    }[];
    saiu: (id: string) => void;
};
/**
 * O CONTEÚDO QUE SE REVELA (o `Skeleton` com `isLoading`): quando o carregamento acaba, o conteúdo que entra no lugar da
 * caixa sobe 4 (`--space-1`) e aparece, e a altura vai da caixa ao conteúdo, com a mola suave. Em repouso, a caixa é a de
 * sempre e o conteúdo é o `children` sozinho — o HTML de antes. O que já chega pronto (sem passar pela caixa) não se move.
 */
export declare function EsqueletoQueRevela({ carregando, caixa, children }: {
    carregando: boolean;
    caixa: React.ReactElement<{
        ref?: React.Ref<HTMLElement>;
    }>;
    children?: React.ReactNode;
}): React.JSX.Element;
/**
 * A REGIÃO QUE REVELA (o `DataState`): ao sair de "carregando", a altura vai da reserva ao conteúdo com a mola suave, e o que
 * chegou sobe 4 e aparece. Na volta a "carregando", só a altura acompanha.
 */
export declare function useRegiaoQueRevela(ref: React.RefObject<HTMLElement | null>, carregando: boolean): void;
/**
 * O RELÓGIO DO ANEL (a `Banner` com `messages`): o anel em volta do botão de pausa enche em linha reta no tempo de cada
 * mensagem, para onde a pessoa pausar e termina o resto quando ela volta. É um RELÓGIO, não enfeite (ADR-0096): o tempo é o
 * do app (`interval`) e a curva é linear. O anel é a animação, e o fim dela é a vez da próxima mensagem. Sem `animate()` (o
 * jsdom), um relógio comum faz o mesmo papel.
 */
export declare function useRelogioDoAnel(anel: React.RefObject<SVGElement | null>, { chave, duracao, parado, aoFim }: {
    chave: unknown;
    duracao: number;
    parado: boolean;
    aoFim: () => void;
}): void;
/**
 * O DESTAQUE DO RÁDIO DESLIZA (o `RadioGroup` em lista). A linha escolhida se pinta sozinha (o `::before` dela, no CSS) — é
 * o que o servidor desenha e o que fica parado. Na troca, uma peça de passagem copia a pintura do destaque NOVO (a cor e o
 * canto) e anda da linha de antes até a nova com a mola firme; o destaque da linha nova se esconde só durante a passagem.
 * Trocar no meio parte de onde a peça está. `chave` é o valor escolhido; `ativo` desliga (o cartão de escolha sobe, não
 * desliza).
 */
export declare function useDestaqueDoRadio(ref: React.RefObject<HTMLElement | null>, chave: unknown, ativo?: boolean): void;
/**
 * A JANELA CRESCE DO GATILHO (o `ColorPicker` e o `DatePicker` de intervalo): ao abrir, ela se revela por um recorte que
 * nasce na caixa do gatilho e se abre até a janela inteira (e mais um pouco, para a sombra aparecer junto), com a mola
 * suave. Fica escondida no primeiro quadro, enquanto o posicionador acha o lugar; no segundo, o recorte anda. Com menos
 * movimento (ou antes de a pessoa mexer na página), nada disso: a janela abre como sempre.
 * Devolve a função que desfaz (para o efeito de quem chama).
 */
export declare function crescerDoGatilho(janela: HTMLElement | null, gatilho: Element | null): () => void;
/**
 * A ALÇA SALTA COM A MOLA (o `Slider`, também o de cor): no clique no trilho, a alça e o preenchimento vão de onde estavam
 * até o ponto com a mola firme (a alça já está no lugar novo; um deslocamento que zera a leva até lá, SOMADO ao lugar que o
 * motor escreve — o arrasto que segue continua colado no dedo). Pegar a própria alça não salta.
 */
export declare function useSaltoComMola(raiz: React.RefObject<HTMLElement | null>, ativo?: boolean): void;
/**
 * A ALÇA FORÇA NO LIMITE (o `Slider`): com a alça já na ponta, a tecla que a mandaria além a empurra um pouco para aquele
 * lado, e ela volta (a mola elástica, partindo com velocidade). É `transform` na alça — o lugar dela (`translate`, que o
 * motor escreve) não muda. O elástico tem o puxão dele (o lote 124) e não usa este.
 */
export declare function useForcaNoLimite(raiz: React.RefObject<HTMLElement | null>, ativo?: boolean): void;
/**
 * O IMPULSO AO SOLTAR (o `Slider`): mede a velocidade do arrasto nos últimos instantes e, se a mão SOLTOU andando rápido (um
 * gesto de jogar, não o de ajustar), chama `aoJogar(fracao)` com o quanto a alça ainda andaria, em fração do trilho. Quem
 * move o valor é o componente (ele sabe o passo e as pontas). Com menos movimento, nada.
 */
export declare const IMPULSO_MINIMO = 900;
export declare function useImpulso(raiz: React.RefObject<HTMLElement | null>, ativo: boolean, aoJogar: (fracao: number) => void): void;
