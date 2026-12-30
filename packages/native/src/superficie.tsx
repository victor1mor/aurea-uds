// ADR-0078 (0.40.1 no nativo): "estou numa superfície branca". No CLARO, o campo solto na tela é a cor do cartão
// com a sombra leve (`fundoDeCampo`, em `estilos.ts`); dentro de uma superfície que pinta a cor do cartão, ele volta
// ao cinza de antes — branco no branco só a sombra separa. Na web quem avisa é a cascata (`--field-fill`); aqui, este
// contexto, que o `Card` liga (o de contorno e o `inset` herdam de quem está em volta; o `contrast` liga), e também o
// `Dialog`, o `Drawer`, a `BottomSheet`, o conteúdo do `Popover`, o `Accordion` com `surface`, o `Header` flutuante e
// o de pílula e o `ScrollShadow` de superfície. Peça nova que pinta a cor do cartão e recebe conteúdo do app liga
// também. O `Alert`, o `Toast` e a célula da `Table` não: são um elemento só para o leitor de tela, e campo dentro
// deles some no iPhone (check 43). Interno ao pacote: não sai pela porta da frente (nome com inicial maiúscula conta
// como componente).
import * as React from "react";

export const NaSuperficie = React.createContext(false);

/** `true` dentro de uma superfície branca da Aurea (ou do app que ligou o contexto). */
export const useNaSuperficie = (): boolean => React.useContext(NaSuperficie);

/**
 * Que fundo está por baixo (o item 28 da leva 7, o par da web): onde a peça é da mesma cor dele, ela ganha o texto a
 * 10% (ADR-0072; o aviso e o controle segmentado, com letra em cima, a 6%). `cartao` (o cartão, a janela, a folha e o popover: o aviso é da cor deles), `inset` (o cartão cinza:
 * trilho, etiqueta, selo, código e controle segmentado são da cor dele), `erro` (o cartão de erro: o selo de erro é da
 * cor dele), `outro` o resto. O de contorno herda de quem está em volta. Interno ao pacote.
 */
type Fundo = "tela" | "cartao" | "inset" | "erro" | "outro";
export const FundoEmVolta = React.createContext<Fundo>("tela");
export const useFundoEmVolta = (): Fundo => React.useContext(FundoEmVolta);
