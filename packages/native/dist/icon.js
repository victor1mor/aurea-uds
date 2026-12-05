import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// Aurea nativo — `Icon`, e a razão de ele existir apesar de `icons/<nome>` já desenhar.
//
// A **cláusula 4 da ADR-0038** manda: *"`<Icon name>` continua existindo, para a paridade de API
// com a web — mas como REGISTRO QUE O APP MONTA com o que usa, nunca como mapa dos 2856, que
// anularia tudo acima"*. "Tudo acima" é a cláusula 1: o caminho profundo
// (`@aurea-uds/native/icons/plus`) não depende do tree-shaking do Metro, que é experimental.
//
// Então este arquivo **não importa ícone nenhum**. Ele recebe os que o app já importou.
//
//     import Plus from "@aurea-uds/native/icons/plus";
//     import CaretDown from "@aurea-uds/native/icons/caret-down";
//
//     const ICONES = criarRegistroDeIcones({plus: Plus, "caret-down": CaretDown});
//     <AureaProvider icons={ICONES}>          // ou <Icon icons={ICONES} name="plus" />
//
// **Por que ter `<Icon name>` se o caminho profundo já funciona?** Porque as fichas da Aurea
// falam em nome de ícone (`leadingIcon: IconName`), e um `Button` que recebe `"plus"` precisa de
// alguém que saiba desenhá-lo. Sem o registro, cada componente que aceita ícone teria de receber
// um componente — o que empurra a decisão para a tela, uma prop de cada vez.
import * as React from "react";
import { Animated, Easing, View } from "react-native";
import { driverNativo, useReduceMotion } from "./movimento.js";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { useAureaTokens } from "./theme.js";
/**
 * Declara o registro. É uma função de identidade tipada, e ela existe por um motivo prático:
 * escrita como constante no módulo do app, a referência é estável — e um registro recriado a cada
 * render invalidaria o `useMemo` de todo componente que o recebe.
 */
export const criarRegistroDeIcones = (r) => r;
/** `"currentColor"` vira a cor do `Icon`; o resto passa como veio. */
const tinta = (v, color) => (v === "currentColor" ? color : v);
/** A tinta final de uma forma: a dela, senão a do desenho, senão a cor do `Icon` no `fill`. */
function pintar(forma, desenho, color) {
    const stroke = tinta(forma.stroke ?? desenho.stroke, color);
    return {
        fill: tinta(forma.fill ?? desenho.fill, color) ?? color,
        ...(stroke !== undefined && {
            stroke,
            strokeWidth: forma.strokeWidth ?? desenho.strokeWidth,
            strokeLinecap: forma.strokeLinecap ?? desenho.strokeLinecap,
            strokeLinejoin: forma.strokeLinejoin ?? desenho.strokeLinejoin,
        }),
    };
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
export function criarGlifo(desenho) {
    const { viewBox = "0 0 32 32", rects = [], circles = [], paths = [] } = desenho;
    const Glifo = ({ size = 32, color = "#000000" }) => (_jsxs(Svg, { width: size, height: size, viewBox: viewBox, children: [rects.map((r, i) => _jsx(Rect, { ...r, ...pintar(r, desenho, color) }, `r${i}`)), circles.map((c, i) => _jsx(Circle, { ...c, ...pintar(c, desenho, color) }, `c${i}`)), paths.map((p, i) => {
                const c = typeof p === "string" ? { d: p } : p;
                return _jsx(Path, { ...c, ...pintar(c, desenho, color) }, `p${i}`);
            })] }));
    return Glifo;
}
const Contexto = React.createContext(null);
/** Põe o registro em contexto. O `AureaProvider` já faz isto quando recebe `icons`. */
export function IconRegistryProvider({ registry, children }) {
    return _jsx(Contexto.Provider, { value: registry, children: children });
}
const ESCALA = {
    sm: "iconSm", md: "iconMd", lg: "iconLg", xl: "iconXl",
};
/**
 * Ligado por quem já anima o próprio glifo (a chave de tema, que gira o sol e a lua — o lote 124): aí o `Icon` não faz a
 * troca dele, para não girar duas vezes. Ferramenta de dentro: não sai pela porta da frente do pacote.
 */
export const GlifoParado = React.createContext(false);
/**
 * O ÍCONE QUE SE TRANSFORMA (o lote 137, o par do `Icon` da web): quando o NOME muda (o menu vira o X, o copiar vira o
 * visto), o desenho velho sai girando um quarto de volta e encolhendo, no tempo rápido, e o novo entra do outro quarto,
 * crescendo de 0,5, com a mola firme. Sem o borrão da web (o iPhone não tem). A forma cheia (o peso) troca na hora, como
 * sempre; a primeira vez não anima; com menos movimento, a troca é de uma vez.
 */
function useTrocaDoGlifo(nome) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const parado = React.useContext(GlifoParado);
    const visto = React.useRef(nome);
    const [fase, setFase] = React.useState(null);
    const entra = React.useRef(new Animated.Value(1)).current;
    const sai = React.useRef(new Animated.Value(1)).current;
    React.useLayoutEffect(() => {
        const de = visto.current;
        visto.current = nome;
        if (de == null || nome == null || de === nome || parado || reduzir !== false) {
            setFase(null);
            entra.setValue(1);
            return;
        }
        setFase((f) => ({ velho: de, n: (f?.n ?? 0) + 1 }));
        entra.setValue(0);
        sai.setValue(0);
        const a = Animated.spring(entra, { toValue: 1, ...t.spring.springFirm, useNativeDriver: driverNativo() });
        const b = Animated.timing(sai, { toValue: 1, duration: t.size.durationFast, useNativeDriver: driverNativo(),
            easing: Easing.bezier(...t.easing.easeStandard) });
        b.start((r) => { if (r?.finished)
            setFase((f) => (f ? { ...f, velho: null } : f)); });
        a.start((r) => { if (r?.finished)
            setFase(null); });
        return () => { a.stop(); b.stop(); };
    }, [nome]);
    const estilos = React.useMemo(() => ({
        entra: {
            opacity: entra.interpolate({ inputRange: [0, 0.4], outputRange: [0, 1], extrapolate: "clamp" }),
            transform: [
                { rotate: entra.interpolate({ inputRange: [0, 1], outputRange: ["-90deg", "0deg"] }) },
                { scale: entra.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) },
            ],
        },
        sai: {
            position: "absolute", top: 0, left: 0,
            opacity: sai.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
            transform: [
                { rotate: sai.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "90deg"] }) },
                { scale: sai.interpolate({ inputRange: [0, 1], outputRange: [1, 0.5] }) },
            ],
        },
    }), [entra, sai]);
    return { fase, estilos };
}
/**
 * O SINO TOCA E O CORAÇÃO ESTOURA (o lote 149, o par do `Icon` da web): quando o sino (`bell…`) ou o coração (`heart…`) passa
 * à forma cheia (`weight="fill"`, o "ligado" da Aurea), o momento toca uma vez — o sino balança pendurado no alto, com a mola
 * suave; o coração cresce de 0,6 com a mola elástica, que passa do tamanho e volta. A cada vez que liga, de novo. Na primeira
 * vez, ao desligar e com menos movimento, nada se move. Devolve o estilo do momento (só enquanto ele toca) ou `null`.
 */
function useMomentoDoGlifo(nome, peso) {
    const t = useAureaTokens();
    const reduzir = useReduceMotion();
    const antes = React.useRef(peso);
    const v = React.useRef(new Animated.Value(1)).current;
    const [tipo, setTipo] = React.useState(null);
    React.useLayoutEffect(() => {
        const era = antes.current;
        antes.current = peso;
        const qual = nome && /^bell\b/.test(nome) ? "sino" : nome && /^heart\b/.test(nome) ? "coracao" : null;
        if (peso !== "fill" || era === "fill" || !qual || reduzir !== false)
            return;
        setTipo(qual);
        v.setValue(0);
        const a = Animated.spring(v, { toValue: 1, ...(qual === "sino" ? t.spring.springSmooth : t.spring.springElastic), useNativeDriver: driverNativo() });
        a.start(() => setTipo(null));
        return () => { a.stop(); v.setValue(1); };
    }, [peso]);
    return React.useMemo(() => tipo === "sino"
        ? { transformOrigin: "top", transform: [{ rotate: v.interpolate({ inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1],
                        outputRange: ["0deg", "-14deg", "10deg", "-6deg", "3deg", "0deg"] }) }] }
        : tipo === "coracao" ? { transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] } : null, [tipo, v]);
}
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
export function Icon({ name, size = "md", color, icons, label, weight }) {
    const t = useAureaTokens();
    const doContexto = React.useContext(Contexto);
    // Lido como mapa de texto: a chave `-fill` não é um `IconName`, e o tipo do registro já a aceita.
    const registro = (icons ?? doContexto);
    // O desenho passado direto (R-11) não consulta o registro.
    const glifoDe = (n) => (weight === "fill" || weight === "bold" ? registro?.[`${n}-${weight}`] : undefined) ?? registro?.[n];
    const Glifo = typeof name === "function" ? name : glifoDe(name);
    const { fase, estilos } = useTrocaDoGlifo(typeof name === "string" ? name : null);
    const momento = useMomentoDoGlifo(typeof name === "string" ? name : null, weight);
    if (!Glifo) {
        if (__DEV__) {
            console.warn(`Aurea Icon: "${name}" não está no registro. Importe-o pelo caminho profundo e ` +
                `acrescente ao registro:\n` +
                `  import Glifo from "@aurea-uds/native/icons/${name}";\n` +
                `  criarRegistroDeIcones({"${name}": Glifo, …})\n` +
                `O barril "@aurea-uds/native/icons" existe mas NÃO é a forma documentada: ele traz ` +
                `todos os ícones ao grafo do bundler (ADR-0038, cláusula 1).`);
        }
        return null;
    }
    const lado = typeof size === "number" ? size : (t.size[ESCALA[size]] ?? t.size.iconMd);
    const pinta = color ?? t.color.foreground;
    const Velho = fase?.velho ? glifoDe(fase.velho) : undefined;
    // Parado, o desenho de sempre; durante a troca, o novo por cima do lugar e o velho saindo, no mesmo quadrado.
    const desenho = fase
        ? (_jsxs(View, { style: { width: lado, height: lado }, children: [Velho ? _jsx(Animated.View, { style: estilos.sai, children: _jsx(Velho, { size: lado, color: pinta }) }, `o${fase.n}`) : null, _jsx(Animated.View, { style: estilos.entra, children: _jsx(Glifo, { size: lado, color: pinta }) }, `i${fase.n}`)] }))
        : _jsx(Glifo, { size: lado, color: pinta });
    const glifo = momento ? _jsx(Animated.View, { style: momento, children: desenho }) : desenho;
    // Sem rótulo o ícone é decorativo e sai da árvore de acessibilidade — se ele repete um texto
    // que já está ao lado, anunciá-lo duas vezes é pior do que não anunciar.
    return label
        ? _jsx(View, { accessible: true, accessibilityRole: "image", accessibilityLabel: label, children: glifo })
        : _jsx(View, { accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", children: glifo });
}
