import * as React from "react";
/** O que cada módulo de `icons/*` exporta por padrão. */
export type AureaIconComponent = (props: {
    size?: number;
    color?: string;
}) => React.ReactElement;
/**
 * Um ícone: o NOME de um glifo do registro (`"truck"`) ou o próprio DESENHO (`Logo`) — R-11,
 * 02/10/2026. É o jeito da referência: lá nenhuma peça recebe nome de ícone, o app põe o componente
 * dele dentro. Aqui os dois valem em toda prop de ícone, e o desenho dispensa registro e
 * `declare module`: o logotipo do app entra como `icon={Logo}`, com o `Logo` de `criarGlifo` ou o
 * `default` de um `icons/*`. Ele recebe o `size` e a `color` que a peça pedir.
 *
 * ⚠ O desenho passado direto não tem forma cheia: no item escolhido ele sai igual (a forma cheia
 * mora no registro, como `<nome>-fill`).
 */
export type AureaIcon = IconName | AureaIconComponent;
export type { IconName, PhosphorIconName, AureaIconNames, IconWeight } from "./icon-names.js";
import type { BoldIconName, IconName, IconWeight, PhosphorIconName } from "./icon-names.js";
/**
 * Parcial: o app registra só os que usa, e uma chave com erro de digitação reprova. A forma cheia
 * (o item escolhido, ADR-0053) entra com o sufixo `-fill`, como o arquivo:
 * `{"house": House, "house-fill": HouseFill}`. O traço grosso (0.32.0), com `-bold`, só para os
 * nomes que o têm — hoje o `x` do `CloseButton`: `{"x-bold": XBold}`.
 */
export type AureaIconRegistry = Readonly<Partial<Record<IconName | `${PhosphorIconName}-fill` | `${BoldIconName}-bold`, AureaIconComponent>>>;
/**
 * Declara o registro. É uma função de identidade tipada, e ela existe por um motivo prático:
 * escrita como constante no módulo do app, a referência é estável — e um registro recriado a cada
 * render invalidaria o `useMemo` de todo componente que o recebe.
 */
export declare const criarRegistroDeIcones: <T extends AureaIconRegistry>(r: T) => T;
/**
 * A tinta de uma forma. Sem `fill`, ela pinta com a cor que o `Icon` passar (a do tema, por
 * padrão). Os nomes são os do SVG, para quem copia de um arquivo `.svg` copiar sem traduzir.
 *
 * **`"currentColor"`** em `fill` ou `stroke` quer dizer "a cor do `Icon`", como na web — e é o que
 * faz um desenho a traço trocar de cor com o tema.
 */
interface Pintura {
    /** Cor fixa desta forma, `"currentColor"`, ou `"none"` para não pintar. Sem isto, segue o `color`. */
    fill?: string;
    /**
     * Cor do TRAÇO. Sem isto não há traço. Desenho só de traço leva `fill: "none"`, como no SVG.
     * R-05, a metade que faltava.
     */
    stroke?: string;
    /** Espessura do traço, na unidade do `viewBox`: cresce e encolhe junto com o glifo. */
    strokeWidth?: number;
    strokeLinecap?: "butt" | "round" | "square";
    strokeLinejoin?: "miter" | "round" | "bevel";
}
export interface AureaGlifoCaminho extends Pintura {
    d: string;
    fillRule?: "nonzero" | "evenodd";
}
export interface AureaGlifoCirculo extends Pintura {
    cx: number;
    cy: number;
    r: number;
}
export interface AureaGlifoRetangulo extends Pintura {
    x: number;
    y: number;
    width: number;
    height: number;
    rx?: number;
}
/**
 * A tinta declarada aqui vale para TODAS as formas, como os atributos no `<svg>` raiz de um
 * arquivo. A tinta de cada forma vence a do desenho.
 */
export interface AureaGlifoDesenho extends Pintura {
    /** Padrão `"0 0 32 32"`, a caixa dos glifos do Carbon. */
    viewBox?: string;
    rects?: readonly AureaGlifoRetangulo[];
    circles?: readonly AureaGlifoCirculo[];
    /** Um caminho SVG por item — a string solta vale por `{d}`. */
    paths?: readonly (string | AureaGlifoCaminho)[];
}
/**
 * Um glifo PRÓPRIO do app — um logotipo, por exemplo — desenhado pela Aurea a partir dos dados
 * do desenho. R-05, 24/09/2026.
 *
 * ```tsx
 * const Marca = criarGlifo({viewBox: "0 0 64 64", circles: [{cx: 32, cy: 32, r: 30}], paths: ["M…"]});
 * // a traço: a tinta no desenho inteiro, como no `<svg>` raiz
 * const Logo = criarGlifo({fill: "none", stroke: "currentColor", strokeWidth: 2,
 *                          strokeLinecap: "round", paths: ["M…"]});
 * // o caminho curto (R-11, 02/10/2026): o desenho entra direto em qualquer prop de ícone
 * <Icon name={Marca} size="xl" />
 * <BottomNav items={[{id: "inicio", label: "Início", icon: Marca}]} />
 * // o caminho do registro, para usar por NOME (pede `AureaIconNames`)
 * const ICONES = criarRegistroDeIcones({...OS_DO_APP, marca: Marca});
 * <Icon name="marca" size="xl" />
 * ```
 *
 * **Por que existe:** o registro já aceitava qualquer componente, mas para ESCREVER esse
 * componente o app precisava importar o `react-native-svg` — o motor que a Aurea usa por dentro,
 * e que a regra "só Aurea" do app barra. Agora o app passa só números e caminhos.
 *
 * ⚠ **A ordem de pintura é fixa:** retângulos, depois círculos, depois caminhos — o de baixo
 * primeiro. Um desenho que precise de outra ordem passa tudo como `paths`, que respeitam a ordem
 * da lista.
 *
 * ⚠ **Não traz peso novo:** o `react-native-svg` já é dependência obrigatória, e o `Chart` o usa
 * pela mesma porta.
 */
export declare function criarGlifo(desenho: AureaGlifoDesenho): AureaIconComponent;
/** Põe o registro em contexto. O `AureaProvider` já faz isto quando recebe `icons`. */
export declare function IconRegistryProvider({ registry, children }: {
    registry: AureaIconRegistry;
    children: React.ReactNode;
}): React.JSX.Element;
/** A escala de glifo dos tokens. Começa em `sm`: **não existe `--icon-xs`** — como na web. */
export type AureaIconSize = "sm" | "md" | "lg" | "xl";
export interface IconProps {
    /** O nome de um glifo do registro, ou o próprio desenho (`AureaIcon`, R-11). */
    name: AureaIcon;
    size?: AureaIconSize | number;
    /** Padrão: a cor de texto do tema. Ver a nota sobre herança abaixo. */
    color?: string;
    /** Registro local, quando não há um em contexto — ou para sobrepor o do provider. */
    icons?: AureaIconRegistry;
    /**
     * `fill` desenha a forma cheia — a do item escolhido (ADR-0053). Ela é a chave `<nome>-fill`
     * do registro; se o app não a registrou, sai o glifo regular, em vez de nada. `bold` (0.32.0) é
     * a chave `<nome>-bold`, pela mesma regra.
     */
    weight?: IconWeight;
    /**
     * Rótulo para leitor de tela. **Sem ele o ícone é decorativo** e some da árvore de
     * acessibilidade, que é o correto quando há texto ao lado dizendo a mesma coisa.
     */
    label?: string;
}
/**
 * Ligado por quem já anima o próprio glifo (a chave de tema, que gira o sol e a lua — o lote 124): aí o `Icon` não faz a
 * troca dele, para não girar duas vezes. Ferramenta de dentro: não sai pela porta da frente do pacote.
 */
export declare const GlifoParado: React.Context<boolean>;
/**
 * Desenha um glifo do registro.
 *
 * ⚠ **A cor não herda**, e isso não é omissão: `currentColor` não existe no React Native e não há
 * cascata. O padrão aqui é `color.foreground` do tema — a mesma cor que o texto teria —, o que
 * recria a herança da web no único lugar onde ela pode ser recriada: no valor, não na cascata.
 *
 * ⚠ **Nome ausente do registro não desenha nada, e é decisão.** Um losango de erro ou um quadrado
 * vazio pareceria um glifo de verdade numa tela cheia, e passaria por revisão. Em `__DEV__` sai
 * um aviso nomeando o ícone e o caminho do import que resolve.
 */
export declare function Icon({ name, size, color, icons, label, weight }: IconProps): React.JSX.Element | null;
