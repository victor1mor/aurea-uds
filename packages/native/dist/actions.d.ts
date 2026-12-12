import * as React from "react";
import { type PressableProps } from "react-native";
import { type AureaIconRegistry, type AureaIcon } from "./icon.js";
import type { AureaTokens } from "./tokens.js";
/** Quanto peso a caixa tem. */
export type AureaButtonAppearance = "solid" | "outline" | "ghost";
/** O que a cor significa. Mesmos nomes da web (ADR-0044). */
export type AureaButtonTone = "neutral" | "brand" | "danger" | "success" | "warning" | "info";
/** As cinco alturas de controle, todas de token de densidade. */
export type AureaButtonSize = "xs" | "sm" | "md" | "lg" | "xl";
export interface ButtonProps extends Omit<PressableProps, "children" | "style"> {
    children?: React.ReactNode;
    appearance?: AureaButtonAppearance;
    tone?: AureaButtonTone;
    size?: AureaButtonSize;
    leadingIcon?: AureaIcon;
    trailingIcon?: AureaIcon;
    /**
     * Um desenho QUALQUER na frente do texto, para quando a marca não pode ser um ícone nosso.
     *
     * ⚠ **Ele existe por causa de MARCA REGISTRADA, não por conveniência.** Os botões de entrar com
     * a conta de outras empresas exigem o desenho oficial de cada uma, e nenhum deles pode
     * viver dentro desta biblioteca: uma delas proíbe redesenhar e manda usar o arquivo do pacote
     * dela; outra proíbe usar o logo sem licença escrita. **Então a marca entra pelo app**, e o
     * que a Aurea dá é a cápsula em volta.
     *
     *     <Button appearance="outline" leading={<RNImage source={logoDoServico} style={{width: 18, height: 18}} />}>
     *       Entrar com a conta do serviço
     *     </Button>
     *
     * ⚠ **A cor do texto NÃO atravessa para cá** — o que entra desenha a própria cor, e é assim
     * que tem de ser: a marca da empresa tem cor fixa, e tingi-la seria justamente o que a regra
     * dela proíbe. Um `leadingIcon` nosso continua herdando a cor do botão.
     */
    leading?: React.ReactNode;
    /** O mesmo, do outro lado. */
    trailing?: React.ReactNode;
    /** Registro de ícones, quando não há um em contexto. Ver `criarRegistroDeIcones`. */
    icons?: AureaIconRegistry;
    fullWidth?: boolean;
    /**
     * OCUPADO (0.80.0, o mesmo da web — o Victor, 24/11/2026: *"Igual à web"*): a rodinha do `Spinner` toma o lugar do
     * ícone da frente, o texto FICA, o toque é travado e o leitor de tela ouve "ocupado" (`busy`). A rodinha tem a cor e o
     * tamanho do ícone do botão. É o jeito da maioria das referências do celular que têm a prop (a rodinha no lugar do
     * ícone, o texto fica), e trava o toque como a web.
     */
    loading?: boolean;
    /**
     * O TEXTO DO OCUPADO (o lote 149), o mesmo da web. Sem ele, o texto fica, como sempre. Com um texto, ele toma o lugar do
     * `children` enquanto o botão está ocupado ("Salvando…"): só as letras que mudam sobem, e a largura acompanha com a mola.
     * `false`: o texto sai e o botão VIRA UM CÍRCULO, só com a rodinha (a largura vai à altura, com a mola); o leitor de tela
     * continua ouvindo o nome do botão.
     */
    loadingText?: string | false;
    /** Estado de alternância, anunciado ao leitor de tela como `checked`. */
    pressed?: boolean;
    /** SEGURAR PARA CONFIRMAR (o lote 124), o mesmo da web: o botão só age depois de segurado. Ele enche enquanto o dedo
     *  segura; soltar antes volta e balança; no fim, chama esta função (o toque, sozinho, não faz nada) e vibra. */
    onHoldConfirm?: () => void;
    /** Quanto tempo segurar, em ms. Padrão: 1200. */
    holdDuration?: number;
    /** O estado confirmado, controlado: `false` esvazia o botão de novo. Sem ele, o botão confirma uma vez só. */
    holdConfirmed?: boolean;
    /**
     * GAR-14 (0.28.0): o botão COMPARTILHA — os mesmos nomes da web. No aparelho, abre o compartilhar do
     * sistema (`Share` do React Native); o link vai DENTRO da mensagem no Android, que descarta o `url`.
     * No navegador (`react-native-web`), a regra da web: detectar o recurso; sem ele, copiar e avisar
     * "Link copiado" pelo `ToastHost`, e dizer ao leitor de tela.
     */
    share?: AureaShareData;
    /**
     * O brilho (ADR-0086, 28/10/2026), o mesmo da web: no botão principal (`appearance="solid" tone="brand"`), uma
     * sombra difusa embaixo, na cor dele a 40%. É acabamento que o app escolhe. Nos outros botões, não desenha nada.
     */
    glow?: boolean;
    /**
     * O fio (ADR-0086), o mesmo da web: em volta do botão de fundo suave (`outline`, que no "sem linha" é o tom a 16%), o
     * tom a 30%, por dentro — a sombra por dentro do `aroDoEstilo`, que não muda a medida. Nos outros, não desenha nada.
     */
    ring?: boolean;
}
/** O que o `Button share` compartilha (GAR-14). Os nomes são os da web. */
export interface AureaShareData {
    url?: string;
    title?: string;
    text?: string;
}
/**
 * Botão. `Pressable` do RN, alvo ≥ `--target-min`, pele de token.
 *
 * ⚠ **`disabled` no RN não tira da ordem de foco como o `:disabled` do HTML** — ele bloqueia o
 * toque e marca `accessibilityState.disabled`, e o leitor de tela ainda alcança e anuncia
 * "desativado". Isso é MELHOR do que o `:disabled` da web para o caso que a ficha do `Button`
 * descreve: lá, um botão desabilitado some da ordem de foco e a explicação pendurada nele não é
 * lida por ninguém. Aqui não há o dilema, então não há o par `aria-disabled` — um só basta.
 */
export declare function Button(props: ButtonProps): React.JSX.Element;
export interface LinkButtonProps extends Omit<ButtonProps, "appearance" | "fullWidth" | "glow" | "ring" | "loading" | "loadingText"> {
}
/** Botão-texto sem recuo nem caixa, alinhado com o texto em volta. O `LinkButton` da referência. */
export declare function LinkButton(props: LinkButtonProps): React.JSX.Element;
export interface IconButtonBase extends Omit<ButtonProps, "children" | "leadingIcon" | "trailingIcon" | "leading" | "trailing" | "fullWidth" | "loading" | "loadingText" | "onHoldConfirm" | "holdDuration" | "holdConfirmed"> {
    /** **Obrigatório**: um botão que só tem glifo não tem texto para o leitor de tela anunciar. */
    label: string;
}
/** O ícone vem em `name` ou em `icon` — os dois nomes valem, e um deles é obrigatório. `icon` é o nome da WEB (a D2 da
 *  auditoria externa, decisão do Victor de 06/11/2026: "mesmo nome de prop nos dois alvos", CLAUDE.md §11); `name` fica
 *  para quem já usa, e nada quebra. */
export type IconButtonProps = IconButtonBase & ({
    name: AureaIcon;
    icon?: undefined;
} | {
    icon: AureaIcon;
    name?: undefined;
});
/**
 * Botão REDONDO, só glifo.
 *
 * O raio é o da cápsula (`radiusControl`, 999) num quadrado, e um quadrado com raio 999 é um
 * círculo — o mesmo que o `.btn-icon` do core faz. Decisão do Victor, 25/09/2026 (ADR-0052): era
 * `--radius-md`/`--radius-sm`, e a referência faz o botão só de ícone redondo.
 *
 * ⚠ **`label` é obrigatório no tipo**, e é a única prop deste pacote que obriga texto. Um ícone
 * sozinho não diz nada a quem não o vê, e deixar isso opcional é o mesmo que deixá-lo vazio.
 */
export declare function IconButton({ icon, name, ...props }: IconButtonProps): React.JSX.Element;
/**
 * Quanto a ÁREA DE TOQUE do `IconButton` passa do círculo desenhado, de cada lado — R-24
 * (08/10/2026). O alvo é o maior entre o desenho e o `targetMin` (44), centrado; o círculo de
 * `md` tinha 36, e sobravam 4 de cada lado. O `Badge` preso usa isto para se prender ao CÍRCULO,
 * e não ao canto da área de toque — medido: preso à área de toque, o selo ficava 4 para fora.
 * 0.32.0: com a escala de toque o `md` tem 48 e a folga é 0; sobra no `sm` (40: 2) e no `xs`.
 */
export declare function folgaDoToque(t: AureaTokens, size?: AureaButtonSize): number;
/** Fechado: sem `appearance` e sem `tone`, porque a cor é a do glifo. */
export interface ThemeToggleProps extends Omit<IconButtonBase, "label" | "onPress" | "appearance" | "tone" | "share" | "glow" | "ring"> {
}
export declare function ThemeToggle(props: ThemeToggleProps): React.JSX.Element;
export interface CloseButtonProps {
    /** O nome que o leitor de tela anuncia. Padrão: a frase `close` ("Close"/"Fechar"). */
    label?: string;
    onPress?: PressableProps["onPress"];
    disabled?: boolean;
    /** Registro local de ícones, quando não há um em contexto. */
    icons?: AureaIconRegistry;
    /** Troca o X. */
    children?: React.ReactNode;
    testID?: string;
}
/** O botão de fechar: círculo neutro com o X, que já se chama "Close"/"Fechar". */
export declare function CloseButton({ label, onPress, disabled, icons, children, testID }: CloseButtonProps): React.JSX.Element;
