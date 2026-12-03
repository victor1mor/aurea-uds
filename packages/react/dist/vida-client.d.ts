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
export declare function TextoQueTroca({ children }: {
    children: string;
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
/**
 * A FILA QUE ANDA (as etiquetas do `TagGroup`): quando um item entra ou sai, os que ficam DESLIZAM da posição de antes até
 * a nova, com a mola firme, e o que entra cresce de 0,6 aparecendo. Cada item leva `data-fila` com a sua chave; `chave` é
 * a lista delas, numa linha. A primeira montagem não anima (o que está na tela ao carregar fica parado); com menos
 * movimento, nada se move.
 *
 * A posição de ANTES se lê no desenho (o DOM ainda é o velho) — é o único momento em que ela existe —, e só quando a
 * chave muda; a de depois, no efeito de leiaute, antes de o navegador pintar.
 */
export declare function useFilaQueAnda(ref: React.RefObject<HTMLElement | null>, chave: string): void;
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
