"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// Fase 9 (achado A5): este arquivo saiu do index.tsx de 970 linhas. Um módulo por categoria
// do registry — a taxonomia já existia e é gateada. A ordem de import entre eles é um DAG:
// internal → system → actions → feedback → inputs → navigation → layout → data-display → resto.
import { flushSync } from "react-dom";
import React, { forwardRef } from "react";
import { valorBase, peleDoEixo } from "./pure.js";
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { Select as BaseSelect } from "@base-ui/react/select";
import { Form as BaseForm } from "@base-ui/react/form";
import { Field as BaseField } from "@base-ui/react/field";
import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import { OTPField as BaseOTPField } from "@base-ui/react/otp-field";
import { Slider as BaseSlider } from "@base-ui/react/slider";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { Radio as BaseRadio } from "@base-ui/react/radio";
import { useDirection } from "@base-ui/react/direction-provider";
import { useSliderElastico, useFilaQueAnda, molaDoToken, abrirAltura, fecharAltura, jaMexeu, podeAnimar, tempoDaFolha, NumeroQueRola, animarMola } from "./vida-client.js";
import { MOLAS } from "./molas.js";
import { cx, useAureaStrings, useSpriteUrl, usePortalContainer, useReorder, useDeslize, controlesRotulaveis, controlesQueRecebemOErro } from "./internal.js";
import { COLOR_CHANNELS, areaBackground, channelRange, colorName, corToHex, formatChannel, getChannel, hsbToRgb, parseColor, pureHue, setChannel, spaceOf, trackBackground } from "./color.js";
import { Popover as BasePopover } from "@base-ui/react/popover";
// Os seis controles abaixo saíram deste arquivo no item O1 e moram no `markup.tsx`, sem a
// diretiva — são marcação, e quem escuta `onChange` é o consumidor. Voltam IMPORTADOS e não só
// reexportados porque o `ehControle` do `Field` compara por IDENTIDADE de referência: dois
// objetos diferentes com o mesmo nome quebrariam o rótulo do campo em silêncio.
import { Textarea, Checkbox, Radio, Switch, Range, InputGroup, InputGroupAddon, ColorSwatch, Kbd, Badge, Stack, Cluster, Grid, Container, Card } from "./markup.js";
import { Icon } from "./system.js";
import { IconButton, Toggle } from "./actions.js";
// O lote 140 (as listas com vida): a entrada e o destaque do menu (o lote 137), a altura que acompanha, o nome que chega,
// o escolhido que sobe ao campo e o visto que se desenha.
import { useDestaqueQueDesliza, useAlturaComMola, useValorQueChega, useVistoQueSeDesenha, subirAoCampo, useDestaqueAcompanhaALargura } from "./vida-client.js";
import { SeloQueTroca } from "./vida-conteudo-client.js";
import { useDestaqueDoRadio, crescerDoGatilho, useSaltoComMola, useForcaNoLimite, useImpulso, useLarguraComMola } from "./vida-client.js";
// A FAMÍLIA DE COR (0.32.0, ADR-0069) — as peças INTERNAS moram aqui, no topo, antes do primeiro export (auxiliar
// entre exports entra na fatia de outro componente — regra do check 22). As públicas (`ColorArea`, `Slider` com
// `channel`, `ColorField`, `ColorPicker`) ficam com as irmãs delas, lá embaixo.
//
// A COR DE DENTRO é HSB com alfa (`Cor`, do `color.ts`), e não hex: o hex perde o matiz no cinza e no preto —
// puxar a saturação a 0 não pode trocar a cor do fundo da área. Os três espaços (RGB, HSL, HSB) e o alfa entram por
// ela, com as faixas de cada canal iguais às da biblioteca de acessibilidade em que a referência se apoia.
//
// A ÁREA (`AreaDeCor`) é o DESENHO acessível da referência, lido no código da biblioteca dela: um grupo com DOIS
// `input type="range"` escondidos, um por eixo, anunciados como controle 2D, e o valor dito com o NOME da cor. Só um
// dos dois fica na ordem do Tab (o do eixo que mexeu por último); o outro sai da árvore até a pessoa mexer nele pelo
// teclado. As teclas são as dela: setas (Shift: o salto do canal), Page Up/Down no eixo de cima, Home/End no de
// lado, invertidas na escrita da direita para a esquerda.
const no01 = (n) => Math.min(1, Math.max(0, n));
// COMO A PESSOA CHEGOU AQUI: a última interação foi teclado ou ponteiro? O anel de foco da área é só do teclado, e o
// foco que chega por código (a janela do `ColorPicker` o põe na área ao abrir; o arrasto o põe no `range`) não diz
// nada por si. É o jeito da biblioteca de acessibilidade em que a referência se apoia: ouvir o documento inteiro, uma
// vez, e lembrar a última modalidade. Medido em 13/10/2026: abrindo o seletor com o mouse, o anel acendia.
let modalidade = "teclado";
let ouvindoModalidade = false;
function ouvirModalidade() {
    if (ouvindoModalidade || typeof document === "undefined")
        return;
    ouvindoModalidade = true;
    document.addEventListener("keydown", (e) => { if (!e.metaKey && !e.ctrlKey && !e.altKey)
        modalidade = "teclado"; }, true);
    document.addEventListener("pointerdown", () => { modalidade = "ponteiro"; }, true);
}
/** O texto de entrada → a cor de dentro. Hex e `rgb()` não dizem o matiz do cinza: aí vale o matiz (e a saturação)
 *  da cor de antes. `hsl()`/`hsb()` dizem, e o que veio no texto vale. */
function corDoTexto(texto, anterior) {
    const nova = texto ? parseColor(texto) : null;
    if (!nova)
        return anterior ?? { h: 0, s: 0, b: 1, a: 1 };
    if (anterior && (nova.s === 0 || nova.b === 0) && !/^\s*hs[lb]/i.test(texto))
        return { ...nova, h: anterior.h, s: nova.b === 0 ? anterior.s : nova.s };
    return nova;
}
/** A cor que o `ColorPicker` reparte com as peças de dentro, quando o conteúdo da janela é montado por quem usa
 *  ("com campos", "com trilhas" — os exemplos da referência). */
const CorDoSeletor = React.createContext(null);
/** Como a peça diz ao `Form` que a pessoa mudou o valor. Os eventos do navegador não bastam: o arrasto, o impulso do
 *  `Slider` e a escolha do `Select` ao soltar o mouse não passam por tecla, clique nem digitação. */
const MudouNaTela = React.createContext(null);
/** O estado de cor das peças: a cor de dentro por dentro, hex por fora. Controlado, se o hex que chega é o que a peça
 *  acabou de mandar, a cor de dentro vale (com o matiz); se é outro, vira cor guardando o matiz de antes no cinza.
 *  Dentro de um `ColorPicker`, a peça sem valor próprio usa a cor DELE. */
function useCor(value, defaultValue, onValueChange, onValueCommitted) {
    const doSeletor = React.useContext(CorDoSeletor);
    const [interno, setInterno] = React.useState(() => corDoTexto(defaultValue));
    const ultimo = React.useRef(interno);
    let cor = interno;
    if (value !== undefined) {
        const chegou = parseColor(value);
        const mesmo = chegou !== null && corToHex(chegou) === corToHex(ultimo.current);
        cor = mesmo ? ultimo.current : corDoTexto(value, ultimo.current);
    }
    ultimo.current = cor;
    const mexeu = React.useContext(MudouNaTela);
    const avisar = (novo, fim) => { const h = corToHex(novo); mexeu?.(); onValueChange?.(h); if (fim)
        onValueCommitted?.(h); };
    if (doSeletor && value === undefined && defaultValue === undefined)
        return [doSeletor.cor, (novo, fim) => { doSeletor.mudar(novo, fim); avisar(novo, fim); }];
    const mudar = (novo, fim) => {
        ultimo.current = novo;
        // SEMPRE, e não só sem controle: no cinza o hex não muda com o matiz, o app devolve o MESMO valor e nada
        // redesenharia — a trilha mexia e a área não (o teste do `ColorPicker` pegou). Este estado é o que redesenha;
        // com controle, quem decide continua sendo o `value` (acima).
        setInterno(novo);
        avisar(novo, fim);
    };
    return [cor, mudar];
}
/** O espaço de uma peça de cor: o pedido, ou o que os canais exigem (vermelho/verde/azul no RGB, luminosidade no
 *  HSL, brilho no HSB). */
function espacoDosCanais(pedido, ...canais) {
    if (pedido)
        return pedido;
    for (const ch of canais) {
        const e = spaceOf(ch);
        if (e !== "hsb" || ch === "brightness")
            return e;
    }
    return "hsb";
}
function AreaDeCor({ cor, onCor, space, x: canalX, y: canalY, showDots, disabled, name, id, className, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledby, "aria-describedby": ariaDescribedby }) {
    const s = useAureaStrings();
    const rtl = useDirection() === "rtl";
    const caixa = React.useRef(null);
    const inX = React.useRef(null), inY = React.useRef(null);
    const [arrastando, setArrastando] = React.useState(false);
    const [focado, setFocado] = React.useState(null);
    const [pelaTecla, setPelaTecla] = React.useState(false);
    // O anel de foco é do TECLADO, como na referência: o foco que o arrasto põe no `range` não acende o anel.
    const [peloPonteiro, setPeloPonteiro] = React.useState(false);
    React.useEffect(ouvirModalidade, []);
    const fx = channelRange(canalX), fy = channelRange(canalY);
    const canalZ = COLOR_CHANNELS[space].find((ch) => ch !== canalX && ch !== canalY);
    const vx = getChannel(cor, canalX, space), vy = getChannel(cor, canalY, space);
    const px = (vx - fx.min) / (fx.max - fx.min), py = (vy - fy.min) / (fy.max - fy.min);
    const hex = corToHex({ ...cor, a: 1 }), nome = colorName(hsbToRgb(cor), s);
    // Antes de mexer, o leitor de tela ouve os três canais e o nome; depois de mexer pelo teclado, só o canal que
    // mudou e o nome — como na referência (o resto ele já ouviu).
    const fala = (ch, v) => `${s.colorChannel[ch]} ${formatChannel(ch, v)}`;
    const textoDo = (eixo) => {
        const a = fala(canalX, vx), b = fala(canalY, vy), c = fala(canalZ, getChannel(cor, canalZ, space));
        const partes = pelaTecla ? [eixo === "x" ? a : b] : eixo === "x" ? [a, b, c] : [b, a, c];
        return `${partes.join(", ")}, ${nome}`;
    };
    const rotulo = ariaLabel ? `${ariaLabel}, ${s.colorPicker}` : ariaLabelledby ? undefined : s.colorPicker;
    // Na grade do passo do canal: somar passos em ponto flutuante acumula erro.
    const naGrade = (v, f) => Math.round(Math.min(f.max, Math.max(f.min, v)) / f.step) * f.step;
    const com = (nx, ny) => setChannel(setChannel(cor, canalX, nx, space), canalY, ny, space);
    const pelaPosicao = (cx, cy, fim) => {
        const r = caixa.current.getBoundingClientRect();
        if (!r.width || !r.height)
            return;
        const x = no01((cx - r.left) / r.width), y = no01((cy - r.top) / r.height);
        onCor(com(fx.min + (rtl ? 1 - x : x) * (fx.max - fx.min), fy.min + (1 - y) * (fy.max - fy.min)), fim);
    };
    const focar = (eixo) => { (eixo === "x" ? inX : inY).current?.focus({ preventScroll: true }); setFocado(eixo); };
    const aoApertar = (e) => {
        if (disabled || e.button !== 0)
            return;
        e.preventDefault();
        e.currentTarget.setPointerCapture?.(e.pointerId);
        setArrastando(true);
        setPelaTecla(false);
        setPeloPonteiro(true);
        focar("x");
        saltoDe.current = bolinha.current?.getBoundingClientRect() ?? null;
        pelaPosicao(e.clientX, e.clientY, false);
    };
    // O lote 139: no CLIQUE, a bolinha vai de onde estava até o ponto com a mola firme (a técnica de "primeiro, último,
    // inverte, toca": ela já está no lugar novo, e um deslocamento que zera a leva até lá). Só o primeiro passo do aperto
    // anda assim; o arrasto que segue fica colado no dedo. Com menos movimento, ela salta.
    const bolinha = React.useRef(null);
    const saltoDe = React.useRef(null);
    React.useLayoutEffect(() => {
        const de = saltoDe.current, el = bolinha.current;
        saltoDe.current = null;
        if (!de || !el || !podeAnimar(el))
            return;
        const t = molaDoToken(el, "firm"), para = el.getBoundingClientRect();
        if (!t)
            return;
        const dx = de.left - para.left, dy = de.top - para.top;
        if (Math.abs(dx) > .5 || Math.abs(dy) > .5)
            el.animate([{ translate: `${dx}px ${dy}px` }, { translate: "0 0" }], t);
    }, [px, py]);
    const aoMover = (e) => { if (arrastando)
        pelaPosicao(e.clientX, e.clientY, false); };
    const aoSoltar = (e) => { if (!arrastando)
        return; setArrastando(false); pelaPosicao(e.clientX, e.clientY, true); };
    const aoTeclar = (e) => {
        if (disabled)
            return;
        const frente = rtl ? -1 : 1, sx = e.shiftKey ? fx.page : fx.step, sy = e.shiftKey ? fy.page : fy.step;
        let nx = vx, ny = vy, eixo;
        switch (e.key) {
            case "ArrowRight":
                nx += sx * frente;
                eixo = "x";
                break;
            case "ArrowLeft":
                nx -= sx * frente;
                eixo = "x";
                break;
            case "ArrowUp":
                ny += sy;
                eixo = "y";
                break;
            case "ArrowDown":
                ny -= sy;
                eixo = "y";
                break;
            case "PageUp":
                ny += fy.page;
                eixo = "y";
                break;
            case "PageDown":
                ny -= fy.page;
                eixo = "y";
                break;
            case "Home":
                nx -= fx.page * frente;
                eixo = "x";
                break;
            case "End":
                nx += fx.page * frente;
                eixo = "x";
                break;
            default: return;
        }
        e.preventDefault();
        setPelaTecla(true);
        setPeloPonteiro(false);
        focar(eixo);
        onCor(com(naGrade(nx, fx), naGrade(ny, fy)), true);
    };
    // O motor do navegador também muda o `range` (o leitor de tela pede "aumentar"): o valor chega pelo `onChange`.
    const aoMudar = (eixo) => (e) => {
        setPelaTecla(true);
        onCor(setChannel(cor, eixo === "x" ? canalX : canalY, Number(e.target.value), space), true);
    };
    const escondido = (eixo) => focado === null ? eixo === "y" : focado !== eixo;
    const fundo = areaBackground(cor, space, canalX, canalY, rtl);
    return _jsxs("div", { ref: caixa, role: "group", id: id, "aria-label": ariaLabel ? rotulo : undefined, "aria-labelledby": ariaLabelledby, "aria-disabled": disabled || undefined, "data-disabled": disabled ? "" : undefined, "data-dragging": arrastando ? "" : undefined, className: cx("color-area", showDots && "color-area-dots", className), style: { "--color-area-fill": fundo.background, "--color-area-blend": fundo.blend ?? "normal", "--color-area-thumb": hex }, onPointerDown: aoApertar, onPointerMove: aoMover, onPointerUp: aoSoltar, onPointerCancel: aoSoltar, onKeyDown: aoTeclar, children: [_jsx("div", { ref: bolinha, className: "color-area-thumb", "data-focus-visible": focado && !peloPonteiro ? "" : undefined, style: { insetInlineStart: `${px * 100}%`, insetBlockStart: `${(1 - py) * 100}%` }, children: ["x", "y"].map((eixo) => {
                    const f = eixo === "x" ? fx : fy;
                    return _jsx("input", { ref: eixo === "x" ? inX : inY, type: "range", className: "color-area-input", min: f.min, max: f.max, step: f.step, value: naGrade(eixo === "x" ? vx : vy, f), disabled: disabled, "aria-label": rotulo, "aria-labelledby": rotulo ? undefined : ariaLabelledby, "aria-describedby": ariaDescribedby, "aria-roledescription": s.colorArea2D, "aria-valuetext": textoDo(eixo), "aria-orientation": eixo === "x" ? "horizontal" : "vertical", tabIndex: escondido(eixo) ? -1 : undefined, "aria-hidden": escondido(eixo) && !pelaTecla ? true : undefined, onChange: aoMudar(eixo), onFocus: () => { setFocado(eixo); setPeloPonteiro(modalidade === "ponteiro"); }, onBlur: (e) => { if (!caixa.current?.contains(e.relatedTarget)) {
                            setFocado(null);
                            setPeloPonteiro(false);
                        } } }, eixo);
                }) }), name && _jsx("input", { type: "hidden", name: name, value: corToHex(cor), disabled: disabled })] });
}
function TrilhaDeCor({ cor, onCor, channel, colorSpace, label, labelHidden, showValue = true, orientation = "horizontal", disabled, name, className, id }) {
    const s = useAureaStrings();
    const rtl = useDirection() === "rtl";
    const space = spaceOf(channel, colorSpace);
    const { min, max, step, page } = channelRange(channel);
    const v = getChannel(cor, channel, space);
    const idDoRotulo = React.useId();
    // O lote 148: no clique, a alça vai até lá com a mola firme (a mesma do `Slider` e da área de cor).
    const raiz = React.useRef(null);
    useSaltoComMola(raiz, !disabled);
    const fundo = trackBackground(cor, channel, space, orientation === "vertical" ? "to top" : rtl ? "to left" : "to right");
    const pino = channel === "hue" ? pureHue(v) : channel === "alpha" ? corToHex(cor) : corToHex({ ...cor, a: 1 });
    const falado = (n) => {
        const base = `${s.colorChannel[channel]} ${formatChannel(channel, n)}`;
        if (channel === "alpha")
            return base;
        return `${base}, ${colorName(hsbToRgb(channel === "hue" ? { h: n, s: 1, b: 1 } : setChannel(cor, channel, n, space)), s)}`;
    };
    return _jsxs(BaseSlider.Root, { ref: raiz, id: id, "aria-labelledby": idDoRotulo, "aria-disabled": disabled || undefined, value: v, onValueChange: (n) => onCor(setChannel(cor, channel, n, space), false), onValueCommitted: (n) => onCor(setChannel(cor, channel, n, space), true), min: min, max: max, step: step, largeStep: page, orientation: orientation, disabled: disabled, className: cx("slider", "slider-color", channel === "alpha" && "slider-alpha", className), style: { "--slider-track-fill": fundo, "--slider-thumb-color": pino }, children: [_jsx("div", { id: idDoRotulo, className: labelHidden ? "sr-only" : "slider-label", children: label }), showValue && _jsx(BaseSlider.Value, { className: "slider-output", children: (_, valores) => formatChannel(channel, valores[0] ?? v) }), _jsx(BaseSlider.Control, { className: "slider-control", children: _jsx(BaseSlider.Track, { className: "slider-track", children: _jsx(BaseSlider.Thumb, { className: "slider-thumb", "aria-labelledby": idDoRotulo, getAriaValueText: (_f, n) => falado(n) }) }) }), name && _jsx("input", { type: "hidden", name: name, value: corToHex(cor), disabled: disabled })] });
}
// ── OS CAMPOS DE TEXTO COM VIDA (o lote 135 — o 1.0-G, a onda 3, o grupo Campos) ───────────────────────────────────
// As peças internas que o `Field`, o `NumberField`, o `OTPField` e o `PasswordField` usam. Tudo pela regra de movimento
// (ADR-0096): tempo e curva só dos tokens; com menos movimento, nada se move; sai mais rápido do que entra; e em REPOUSO
// o HTML é o de antes — a linha, o número e a casa só se partem em pedaços DURANTE a troca.
/** A linha de ajuda ou de erro do `Field`. ABRE a altura com a mola suave quando aparece (depois de a pessoa mexer na
 *  página — o erro que já veio no carregamento não "aparece"), FECHA com a firme quando some (o texto de antes fica
 *  desenhado durante o fechar, escondido do leitor de tela, que já não o ouve), e, quando a frase MUDA, só as palavras
 *  novas sobem do borrão. Em repouso: `<span class id>texto</span>`, como sempre. */
const TEM_NUMERO = /\d/;
function LinhaDoCampo({ className, id, children }) {
    const ref = React.useRef(null);
    const tem = children != null && children !== false && children !== "";
    const ultimo = React.useRef(children);
    const montada = React.useRef(false);
    const [tinha, setTinha] = React.useState(tem);
    const [saindo, setSaindo] = React.useState(null);
    const [troca, setTroca] = React.useState(null);
    // O lote 147: a palavra COM NÚMERO que muda ("8 caracteres" → "12 caracteres") rola algarismo por algarismo, em vez de
    // subir. Ela nasce com o número de antes e, no quadro seguinte (`rolar`), recebe o novo — é a troca que o rolo anima.
    const [rolar, setRolar] = React.useState(false);
    const aoRolar = React.useRef(() => { });
    // a troca de estado é lida NA RENDERIZAÇÃO (o estado derivado do React): o texto de antes precisa estar na tela no
    // mesmo quadro em que o `error` sai das props
    if (tem !== tinha) {
        setTinha(tem);
        if (!tem && typeof window !== "undefined")
            setSaindo(ultimo.current);
        else if (tem)
            setSaindo(null);
    }
    const de = ultimo.current;
    if (tem)
        ultimo.current = children;
    React.useLayoutEffect(() => { if (saindo != null && !tem)
        fecharAltura(ref.current, () => setSaindo(null)); }, [saindo, tem]);
    React.useLayoutEffect(() => {
        if (!montada.current) {
            montada.current = true;
            return;
        }
        if (tem && jaMexeu())
            return abrirAltura(ref.current);
    }, [tem]);
    // a frase que muda: só as palavras novas (comparadas na mesma posição) sobem
    React.useLayoutEffect(() => {
        if (!tem || typeof children !== "string" || typeof de !== "string" || de === children || !de)
            return;
        if (podeAnimar(ref.current) && jaMexeu()) {
            setRolar(false);
            setTroca({ de, para: children });
        }
    }, [children]);
    React.useLayoutEffect(() => {
        const el = ref.current;
        if (!troca || !el)
            return;
        const tempo = tempoDaFolha(el, "slow", "emphasized");
        if (!tempo) {
            setTroca(null);
            return;
        }
        const velhas = troca.de.split(" ");
        let ordem = 0;
        const animacoes = [];
        el.querySelectorAll("[data-palavra]").forEach((p, i) => {
            if (velhas[i] === p.textContent || p.hasAttribute("data-rola"))
                return;
            animacoes.push(p.animate([{ opacity: 0, transform: "translateY(.4em)", filter: "blur(5px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { ...tempo, delay: Math.min(ordem++, 8) * 30, fill: "backwards" }));
        });
        const rolos = el.querySelectorAll("[data-rola]").length;
        if (!animacoes.length && !rolos) {
            setTroca(null);
            return;
        }
        // a troca acaba quando as palavras pararam de subir E os números pararam de rolar
        let vivo = true, faltam = rolos + (animacoes.length ? 1 : 0);
        const um = () => { if (vivo && --faltam <= 0) {
            setTroca(null);
            setRolar(false);
        } };
        aoRolar.current = um;
        if (animacoes.length)
            Promise.all(animacoes.map(a => a.finished)).then(um, () => { });
        const quadro = rolos ? requestAnimationFrame(() => { if (vivo)
            setRolar(true); }) : 0;
        return () => { vivo = false; cancelAnimationFrame(quadro); animacoes.forEach(a => a.cancel()); };
    }, [troca]);
    if (!tem && saindo == null)
        return null;
    if (!tem)
        return _jsx("span", { ref: ref, className: className, "aria-hidden": "true", children: saindo });
    if (troca && troca.para === children) {
        const velhas = troca.de.split(" ");
        return _jsx("span", { ref: ref, className: className, id: id, children: troca.para.split(" ").map((p, i) => {
                const v = velhas[i];
                const rola = v !== undefined && v !== p && TEM_NUMERO.test(p) && TEM_NUMERO.test(v);
                return _jsxs(React.Fragment, { children: [i > 0 ? " " : null, rola
                            ? _jsx("span", { "data-palavra": "", "data-rola": "", children: _jsx(NumeroQueRola, { aoTerminar: () => aoRolar.current(), children: rolar ? p : v }) })
                            : _jsx("span", { "data-palavra": "", className: "text-swap-letter", children: p })] }, i);
            }) });
    }
    return _jsx("span", { ref: ref, className: className, id: id, children: children });
}
/** Os algarismos do `NumberField` ROLAM quando o número muda pelos botões, pelas setas, pela roda ou pelo arrasto — nunca
 *  enquanto se digita. Uma camada por cima do campo desenha o rolo (o `NumeroQueRola`), com a mesma letra dele, e o texto
 *  do campo fica transparente só durante o rolo; no fim a camada sai. O leitor de tela ouve o campo, que nunca muda. */
const MOTIVOS_QUE_ROLAM = new Set(["increment-press", "decrement-press", "keyboard", "wheel", "scrub"]);
function useNumeroQueRolaNoCampo(grupo) {
    const [rolo, setRolo] = React.useState(null);
    const pedido = React.useRef(null);
    const [vez, setVez] = React.useState(0);
    const entrada = () => grupo.current?.querySelector(".number-field-input") ?? null;
    const aoMudar = (motivo) => {
        const campo = entrada();
        if (!motivo || !MOTIVOS_QUE_ROLAM.has(motivo) || !campo || !podeAnimar(grupo.current)) {
            if (rolo)
                setRolo(null);
            return;
        }
        pedido.current = { de: pedido.current?.de ?? campo.value };
        setVez(v => v + 1);
    };
    React.useLayoutEffect(() => {
        const campo = entrada(), p = pedido.current;
        pedido.current = null;
        if (!campo || !p)
            return;
        const para = campo.value;
        if (rolo) {
            if (para !== rolo.texto)
                setRolo({ ...rolo, texto: para });
            return;
        }
        if (p.de === para || !p.de || !para)
            return;
        const cs = getComputedStyle(campo);
        // a posição se mede PELA TELA, e não por `offsetLeft`/`offsetTop`: na hora da medida o grupo ainda não é a referência
        // da camada (o `position:relative` só chega com o `data-rolling`), e o `offsetTop` vinha do pai de cima — a camada
        // nascia fora da vista e o número sumia durante o rolo (o Victor achou na bancada, 02/12/2026)
        const g = grupo.current, rg = g.getBoundingClientRect(), rc = campo.getBoundingClientRect();
        const caixa = { left: rc.left - rg.left - g.clientLeft, top: rc.top - rg.top - g.clientTop, inlineSize: rc.width, blockSize: rc.height,
            font: cs.font, letterSpacing: cs.letterSpacing, color: cs.color };
        setRolo({ texto: p.de, caixa });
        // o rolo nasce com o texto de antes e, no quadro seguinte, recebe o novo: é a troca que ele anima
        requestAnimationFrame(() => setRolo(r => r && { ...r, texto: para }));
    }, [vez]);
    const camada = rolo ? _jsx("span", { className: "number-field-roll", "aria-hidden": "true", style: rolo.caixa, children: _jsx(NumeroQueRola, { aoTerminar: () => setRolo(null), children: rolo.texto }) }) : null;
    return { aoMudar, rolando: !!rolo, camada, parar: () => { if (rolo)
            setRolo(null); } };
}
/** O NÚMERO FORÇA NO LIMITE (o lote 147): o toque que pediria passar do limite (no botão do limite, na seta do teclado ou no
 *  segurar que chega lá) empurra o número um `--space-1` para o lado do toque — o + para cima, o − para baixo — e ele volta
 *  com a mola firme. Toques seguidos (até 0,7 s um do outro) empurram um pouco mais, até o dobro. O número que rola, se
 *  estiver rolando, vai junto. Com menos movimento, nada se move. Devolve `forcar(lado)`. */
const PICO_DA_FIRME = (() => {
    const { stiffness: k, damping: c, mass: m } = MOLAS.firm;
    const w0 = Math.sqrt(k / m), z = c / (2 * Math.sqrt(k * m)), wd = w0 * Math.sqrt(Math.max(1e-6, 1 - z * z));
    const tp = Math.atan(wd / (z * w0)) / wd;
    return Math.exp(-z * w0 * tp) * Math.sin(wd * tp) / wd;
})();
function useNumeroQueForca(grupo) {
    const empurroes = React.useRef({ lado: 0, quando: 0, n: 0 });
    const parar = React.useRef(() => { });
    React.useEffect(() => () => parar.current(), []);
    return (lado) => {
        const g = grupo.current;
        if (!g || !podeAnimar(g))
            return;
        const agora = performance.now(), e = empurroes.current;
        e.n = e.lado === lado && agora - e.quando < 700 ? e.n + 1 : 1;
        e.lado = lado;
        e.quando = agora;
        const alvo = Math.min(2, 1 + (e.n - 1) * .25);
        parar.current();
        const pecas = () => g.querySelectorAll(".number-field-input,.number-field-roll");
        parar.current = animarMola(0, 0, "firm", x => pecas().forEach(p => { p.style.translate = `0 calc(var(--space-1) * ${x.toFixed(3)})`; }), { v: -lado * alvo / PICO_DA_FIRME, eps: .002, aoFim: () => pecas().forEach(p => { p.style.translate = ""; }) });
    };
}
/** SEGURAR ACELERA (o lote 147): o motor repete o botão num ritmo fixo (400 ms, depois de 60 em 60). Aqui o segurar é nosso:
 *  um passo ao apertar, 400 ms de espera e então passos cada vez mais juntos (150 ms, × 0,86 a cada um, até 40). Cada passo
 *  é o CLIQUE do próprio botão (o caminho do motor, o mesmo motivo e o mesmo arredondamento). No toque do celular, como no
 *  motor: espera 50 ms para saber se o dedo está rolando a página (andou mais de 8, não conta), e o toque rápido dá um
 *  passo só. O botão do limite (o motor o deixa alcançável, `aria-disabled`) não anda: o número força (`forcar`). */
const SEGURAR = { espera: 400, primeiro: 150, fator: .86, maisRapido: 40, toque: 50, rolagem: 8 };
function useSegurarQueAcelera(forcar) {
    const parar = React.useRef(() => { });
    React.useEffect(() => () => parar.current(), []);
    return (lado) => (ev) => {
        const b = ev.currentTarget, raiz = b.closest(".number-field");
        if (ev.button || !raiz || raiz.hasAttribute("data-disabled") || raiz.hasAttribute("data-readonly") || b.hasAttribute("data-disabled"))
            return;
        // o segurar do motor sai; o clique dele (a cada passo) fica
        ev.preventBaseUIHandler?.();
        parar.current();
        const toque = ev.pointerType === "touch" || ev.pointerType === "pen";
        const x0 = ev.clientX, y0 = ev.clientY, win = b.ownerDocument.defaultView ?? window;
        let vivo = true, andou = false, deu = false, n = 0, relogio = 0;
        const passo = () => {
            if (!vivo)
                return false;
            if (b.hasAttribute("data-disabled")) {
                forcar(lado);
                parar.current();
                return false;
            }
            b.click();
            deu = true;
            return true;
        };
        const proximo = (espera) => { relogio = win.setTimeout(() => { if (passo())
            proximo(Math.max(SEGURAR.maisRapido, SEGURAR.primeiro * SEGURAR.fator ** n++)); }, espera); };
        const soltou = () => { if (toque && !deu && !andou && vivo)
            b.click(); parar.current(); };
        const moveu = (m) => { if (toque && Math.hypot(m.clientX - x0, m.clientY - y0) > SEGURAR.rolagem) {
            andou = true;
            parar.current();
        } };
        const semMenu = (m) => m.preventDefault();
        win.addEventListener("pointerup", soltou);
        win.addEventListener("pointercancel", soltou);
        win.addEventListener("contextmenu", semMenu);
        b.addEventListener("pointermove", moveu);
        parar.current = () => {
            vivo = false;
            win.clearTimeout(relogio);
            win.removeEventListener("pointerup", soltou);
            win.removeEventListener("pointercancel", soltou);
            win.removeEventListener("contextmenu", semMenu);
            b.removeEventListener("pointermove", moveu);
        };
        if (toque) {
            relogio = win.setTimeout(() => { if (!andou && passo())
                proximo(SEGURAR.espera); }, SEGURAR.toque);
            return;
        }
        // o mouse não tira o foco do campo, como no motor
        ev.preventDefault();
        raiz.querySelector(".number-field-input")?.focus({ preventScroll: true });
        if (passo())
            proximo(SEGURAR.espera);
    };
}
/** O ANEL QUE DESLIZA (o `OTPField`, o lote 147): quando o foco anda de uma casa para outra do mesmo código (digitando, com as
 *  setas ou com o clique), um anel com o foco da casa nova sai da casa velha e DESLIZA até a nova, com a mola firme; a casa
 *  nova esconde o próprio anel só durante o deslize. Parado, o foco é o de sempre, desenhado pela casa. */
function useAnelQueDesliza(raiz) {
    React.useEffect(() => {
        const el = raiz.current;
        if (!el)
            return;
        let acabar = () => { };
        const aoFocar = (e) => {
            const nova = e.target, velha = e.relatedTarget;
            acabar();
            if (!nova.matches?.(".otp-slot") || !velha?.matches?.(".otp-slot") || !el.contains(velha) || !nova.matches(":focus-visible"))
                return;
            const mola = podeAnimar(el) ? molaDoToken(el, "firm") : null;
            if (!mola)
                return;
            const cs = getComputedStyle(nova), re = el.getBoundingClientRect(), rv = velha.getBoundingClientRect(), rn = nova.getBoundingClientRect();
            const anel = document.createElement("span");
            anel.className = "otp-ring selection-indicator";
            anel.setAttribute("aria-hidden", "true");
            Object.assign(anel.style, { left: `${rv.left - re.left - el.clientLeft}px`, top: `${rv.top - re.top - el.clientTop}px`, inlineSize: `${rv.width}px`, blockSize: `${rv.height}px`,
                borderRadius: cs.borderRadius, outline: `${cs.outlineWidth} solid ${cs.outlineColor}`, outlineOffset: cs.outlineOffset });
            el.append(anel);
            nova.setAttribute("data-sliding", "");
            const a = anel.animate([{ transform: "none" }, { transform: `translate(${rn.left - rv.left}px,${rn.top - rv.top}px)` }], mola);
            acabar = () => { a.cancel(); anel.remove(); nova.removeAttribute("data-sliding"); acabar = () => { }; };
            a.finished.then(() => acabar(), () => { });
        };
        const aoSair = (e) => { if (!el.contains(e.relatedTarget))
            acabar(); };
        el.addEventListener("focusin", aoFocar);
        el.addEventListener("focusout", aoSair);
        return () => { el.removeEventListener("focusin", aoFocar); el.removeEventListener("focusout", aoSair); acabar(); };
    }, []);
}
/** A casa do `OTPField` que recebe uma letra: a letra SOBE do borrão (uma camada por cima da casa, com a mesma letra; o
 *  texto da casa fica transparente só durante a subida). Colar enche várias casas: elas sobem em onda, da esquerda para a
 *  direita. E quando o erro APARECE, a fila balança uma vez. Com `mask`, a casa mostra a bolinha do navegador, e a
 *  camada não saberia desenhá-la igual: nada sobe, só o balanço. */
function useCasasComVida(raiz, valor, mask, invalido) {
    const antes = React.useRef(valor);
    React.useLayoutEffect(() => {
        const de = antes.current;
        antes.current = valor;
        const el = raiz.current;
        if (mask || de === valor || !el || !podeAnimar(el) || !jaMexeu())
            return;
        const tempo = tempoDaFolha(el, "slow", "emphasized");
        if (!tempo)
            return;
        const casas = [...el.querySelectorAll(".otp-slot")];
        let ordem = 0;
        casas.forEach((casa, i) => {
            const letra = valor[i];
            if (!letra || letra === de[i])
                return;
            const f = document.createElement("span");
            f.className = "otp-slot-rise";
            f.setAttribute("aria-hidden", "true");
            f.textContent = letra;
            const cs = getComputedStyle(casa);
            // pela tela, como o rolo do `NumberField`: a fila só vira a referência depois que a camada entra
            const rr = el.getBoundingClientRect(), rc = casa.getBoundingClientRect();
            Object.assign(f.style, { left: `${rc.left - rr.left - el.clientLeft}px`, top: `${rc.top - rr.top - el.clientTop}px`, inlineSize: `${rc.width}px`, blockSize: `${rc.height}px`, font: cs.font, color: cs.color });
            casa.setAttribute("data-rising", "");
            el.append(f);
            const a = f.animate([{ opacity: 0, transform: "translateY(.4em)", filter: "blur(5px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { ...tempo, delay: Math.min(ordem++, 8) * 40, fill: "backwards" });
            const fim = () => { f.remove(); casa.removeAttribute("data-rising"); };
            a.finished.then(fim, fim);
        });
    }, [valor]);
    const eraInvalido = React.useRef(invalido);
    React.useLayoutEffect(() => {
        const era = eraInvalido.current;
        eraInvalido.current = invalido;
        const el = raiz.current;
        if (!invalido || era || !el || !podeAnimar(el) || !jaMexeu())
            return;
        // um balanço só, de 6 que diminui, no tempo de quem abre; o fim é o lugar de sempre
        const tempo = tempoDaFolha(el, "slow", "standard");
        if (!tempo)
            return;
        const a = el.animate([{ transform: "none" }, { transform: "translateX(-6px)" }, { transform: "translateX(5px)" }, { transform: "translateX(-3px)" }, { transform: "translateX(2px)" }, { transform: "none" }], tempo);
        return () => a.cancel();
    }, [invalido]);
}
/** O olho do `PasswordField` (o lote 135): o MESMO olho nos dois estados, e um RISCO que se desenha por cima dele quando a
 *  senha fica à vista — o olho por baixo se recorta junto com o risco (a mesma máscara anda com ele). Ao esconder, o risco
 *  se apaga mais rápido. O desenho é um `AureaIcon` (o `Icon` aceita o desenho do app), com o olho do sprite por dentro; é
 *  UM componente só (trocar de componente montaria outro desenho, e nada andaria): quem diz se o risco aparece é o
 *  `data-password-visible` da ponta do campo, no CSS. */
/** O glifo do sprite que o olho desenha (a ficha lista ele em `dependencies.icons`). */
const OLHO = "eye";
const OLHO_COM_RISCO = function OlhoComRisco(props) {
    const base = useSpriteUrl();
    const id = React.useId();
    return _jsxs("svg", { viewBox: "0 0 24 24", ...props, children: [_jsxs("mask", { id: `${id}-m`, maskUnits: "userSpaceOnUse", x: "0", y: "0", width: "24", height: "24", children: [_jsx("rect", { width: "24", height: "24", fill: "#fff" }), _jsx("line", { className: "password-eye-slash", x1: "4.5", y1: "3.75", x2: "19.5", y2: "20.25", pathLength: 1, stroke: "#000", strokeWidth: "4.5", strokeLinecap: "round" })] }), _jsx("use", { href: `${base}#i-${OLHO}`, width: "24", height: "24", mask: `url(#${id}-m)` }), _jsx("line", { className: "password-eye-slash", x1: "4.5", y1: "3.75", x2: "19.5", y2: "20.25", pathLength: 1, stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })] });
};
// FileInput mora em arquivo próprio (132 linhas — upload real, aborto, progresso) e é público
// por aqui: a categoria dele é Inputs.
export { FileInput, matchesAccept } from "./file-input.js";
// hint e error são DESCRIÇÃO (aria-describedby), nunca parte do NOME. Nome é o que o campo É;
// hint e erro são sobre o VALOR.
//
// ISTO JÁ ESTAVA ESCRITO AQUI E ERA MENTIRA — reaberto como AUD-0001 em 12/08/2026, e o achado
// A12 volta com ele. O comentário anterior dizia "medido em 30/07/2026, corrigido", e a marcação
// logo abaixo mantinha `hint` e `error` DENTRO do `<label>` externo. Nome acessível medido:
// "E-mail Usamos para entrar Endereço inválido" — os três grudados —, e a descrição repetindo o
// que já estava no nome. Quinta vez neste repositório que comentário passou por código; a
// diferença é que aqui ele passou por CORREÇÃO. O teste que devia pegar aceitava `/E-mail/`, que
// casa com a frase inteira: regex frouxa é gate que dorme.
//
// O contêiner é `<div>` e não `<label>`, e isso resolve três coisas de uma vez: hint e erro saem
// da árvore de nome; `Checkbox`/`Radio`/`Switch`, que trazem `<label>` próprio, param de produzir
// `<label>` dentro de `<label>` (HTML inválido); e a ligação passa a ser explícita.
//
// DUAS FORMAS, e a regra que escolhe entre elas é UMA: o Field só é dono do NOME quando há um
// filho único que não se nomeia sozinho.
//   • dono do nome  → `<label htmlFor>`, e o filho recebe `id`/`aria-describedby`/`aria-invalid`;
//   • não dono      → `role="group"` + `aria-labelledby`, sem `htmlFor`.
// Os dois casos de "não dono" foram medidos, não imaginados:
//   1. VÁRIOS FILHOS — o catálogo já faz isso (um grupo de rádios sob um rótulo). Aqui `htmlFor`
//      apontaria para um id que não existe, o que é pior que não ligar.
//   2. FILHO COM RÓTULO PRÓPRIO — `Switch`, `Checkbox`, `Radio` trazem `<label>` deles. Somar um
//      `<label for>` daria DOIS rótulos ao mesmo controle, e o nome acessível vira a concatenação
//      dos dois ("Notificações Ativo"). A detecção é a prop `label` do filho: é prop NOSSA, não
//      é farejar tipo — todo controle que se nomeia declara ela.
// O `role="group"` não é invenção: é o que a ficha do Field sempre declarou.
//
// LIMITE DECLARADO, e é o que faz o clone falhar em silêncio: componente que destrincha uma
// lista fixa de props DESCARTA o que for injetado. `Input`, `Select`, `Textarea`, `Range` e
// `Switch` espalham `...props` e recebem tudo. `Combobox` e `MultiCombobox` não espalhavam, e
// por isso ganharam `aria-describedby`/`aria-invalid` explícitos abaixo. O `NumberField`, o `OTPField`, o `InputGroup`
// e o `FileInput` não recebem `<label for>`: o `Field` liga rótulo e frase ao campo de dentro (`ligavel`, na função).
// `SegmentedControl`, `Toggle`, `ListBox`, `TagGroup` e `ColorArea` não são controles de `Field` — a ficha diz quais são.
// As tags que o HTML permite associar a um `<label>`. Fora desta lista (e fora dos nossos
// componentes), o filho é layout e o Field vira grupo — ver o comentário dentro da função.
const TAGS_ROTULAVEIS = new Set(["input", "select", "textarea", "button", "meter", "output", "progress"]);
function filhoUnico(children) {
    const filhos = React.Children.toArray(children);
    if (filhos.length !== 1 || !React.isValidElement(filhos[0]))
        return null;
    const filho = filhos[0];
    return filho.type === React.Fragment ? filhoUnico(filho.props.children) : filho;
}
function elementoRotulavel(tipo) {
    if (typeof tipo === "string")
        return TAGS_ROTULAVEIS.has(tipo);
    // Componente React arbitrário pode consumir as props no wrapper e nunca entregá-las ao nó
    // focal. Só os controles Aurea cujo encaminhamento é parte do contrato entram aqui.
    // `PasswordField` entrou em 29/08/2026, e entrou medido: `<Field label="Senha"><PasswordField/></Field>`
    // reprovava no axe com "Form elements must have labels". Fora desta lista o Field vira GRUPO e
    // não pendura `htmlFor`, então o <input> de dentro ficava sem nome. Ele qualifica pela mesma
    // regra que os outros: recebe `id` e espalha `...props` no `Input`, que é o nó focal.
    return [Input, Select, Textarea, SearchField, PasswordField, Checkbox, Radio, Switch, Range, Combobox, MultiCombobox, ColorField].includes(tipo)
        // os que moram fora do pacote principal e se registraram (o `DatePicker`, 0.32.0)
        || (typeof tipo === "function" && controlesRotulaveis.has(tipo));
}
// ── ONDE ESTÁ O CONTROLE (item 8b, 29/12/2026) ─────────────────────────────────────────────────────────────────────
// O `Field` com um só controle liga o nó que recebe o foco, onde quer que ele esteja dentro dele. Ver o controle é que muda:
// direto; numa página de SERVIDOR, onde a peça de cliente chega com o tipo preguiçoso e a de marcação pura já chega
// desenhada; dentro de uma caixa de leiaute; e embrulhado por um componente do app, que só o DOM mostra. Daí para a frente
// é o mesmo caminho. Até aqui o `Field` só via o filho direto pela identidade do tipo, e numa página de servidor saía um
// campo sem nome, sem dica e sem erro (medido em 27/12/2026 num Next de verdade).
const PREGUICOSO = Symbol.for("react.lazy");
// O protocolo com que o React desenha um `lazy` (o motor da Aurea o usa também, para o `render`); ainda carregando, isto
// suspende, como desenhar a peça suspenderia.
function abrir(no) {
    let n = no;
    while (n && typeof n === "object" && n.$$typeof === PREGUICOSO)
        n = n._init(n._payload);
    return n;
}
/** O elemento com o tipo de verdade, para as comparações por identidade do `Field` e do envio. */
function abrirTipo(el) {
    const tipo = abrir(el.type);
    return tipo === el.type ? el : React.createElement(tipo, { ...el.props, key: el.key ?? undefined });
}
/** O único elemento de uma lista de filhos (sem contar o vazio), como ele está escrito e já aberto; `fechado`, sem abrir. */
function unicoNoLugar(filhos, fechado) {
    const achados = [];
    const ver = (f) => {
        if (Array.isArray(f))
            return f.forEach(ver);
        if (f === null || f === undefined || typeof f === "boolean" || f === "")
            return;
        achados.push({ escrito: f, no: fechado ? f : abrir(f) });
    };
    ver(filhos);
    const [a, ...resto] = achados;
    return a && !resto.length && React.isValidElement(a.no) ? { escrito: a.escrito, elemento: fechado ? a.no : abrirTipo(a.no) } : null;
}
const trocarNoLugar = (filhos, de, para) => filhos === de ? para : Array.isArray(filhos) ? filhos.map(f => trocarNoLugar(f, de, para)) : filhos;
const temClasse = (el, classe) => String(el.props.className ?? "").split(" ").includes(classe);
/** Os componentes que são campo (o resto é caixa, peça que não é campo ou componente do app). */
function ehCampoDaCasa(tipo) {
    if (typeof tipo !== "function" && typeof tipo !== "object")
        return false;
    return elementoRotulavel(tipo) || controlesQueRecebemOErro.has(tipo)
        || [NumberField, OTPField, InputGroup, Slider, ColorPicker, RadioGroup, CheckboxGroup].includes(tipo);
}
/** Um componente que o `Field` não conhece: pode ser o embrulho do app em volta de um controle. */
const ehDoApp = (tipo) => (typeof tipo === "function" || typeof tipo === "object") && !ehCampoDaCasa(tipo)
    && ![ColorArea, SegmentedControl, ListBox, TagGroup, Toggle].includes(tipo);
/** Caixa de arranjo: o `Field` olha dentro. Uma caixa com nome ou papel próprios é um grupo dela, e um cartão que se clica
 *  é uma peça. */
function ehCaixa(el) {
    const tipo = el.type, p = el.props;
    if (typeof tipo === "symbol")
        return true; // `Fragment`, `Suspense`, `StrictMode`
    const marca = tipo?.$$typeof?.description; // o provedor de contexto
    if (marca === "react.context" || marca === "react.provider")
        return true;
    if (p.role !== undefined || p["aria-label"] !== undefined || p["aria-labelledby"] !== undefined)
        return false;
    if (p.href !== undefined || p.onClick !== undefined || p.onPress !== undefined)
        return false;
    return ["div", "span", "p", "section", Stack, Cluster, Grid, Grid.Item, Container, Card].includes(tipo);
}
const comoVeio = (n) => n;
// As caixas sem marcação que não seguram o que carrega. As outras (`Suspense`, `Activity`) são LIMITES do app.
const TRANSPARENTES = [React.Fragment, React.StrictMode, React.Profiler];
function acharDentro(el, atras = false) {
    // Através de um limite o `Field` não abre nada: quem carrega e falha é a peça, ali dentro (se o `Field` a abrisse, quem
    // suspendia era ele, e o `fallback` de fora tomava a tela), e o servidor e o navegador desenham o mesmo. O controle se
    // liga depois, pelo DOM, como o embrulho do app.
    const depois = atras || (typeof el.type === "symbol" && !TRANSPARENTES.includes(el.type));
    // Marcação pura numa página de servidor: chega o `<label>` pronto da caixa, do rádio ou da chave.
    if (el.type === "label" && ["checkbox", "switch", "radio"].some(c => temClasse(el, c))) {
        const filhos = React.Children.toArray(el.props.children);
        const campo = filhos.find(f => React.isValidElement(f) && f.type === "input");
        return campo ? { alvo: campo, comRotulo: true, depois, refazer: novo => React.cloneElement(el, undefined, ...filhos.map(f => f === campo ? novo : f)) } : null;
    }
    // E o `InputGroup`, que também é marcação pura: o grupo pronto volta a ser a peça, para receber o que a da página de
    // cliente recebe.
    if (el.type === "div" && temClasse(el, "input-group")) {
        const { className, ...props } = el.props;
        const resto = String(className).split(" ").filter(c => c !== "input-group").join(" ") || undefined;
        return { alvo: React.createElement(InputGroup, { ...props, className: resto, key: el.key ?? undefined }), depois, refazer: comoVeio };
    }
    if (!ehCaixa(el))
        return (typeof el.type === "string" ? ["input", "textarea", "select"].includes(el.type) && el.props.type !== "hidden"
            : ehCampoDaCasa(el.type) || ehDoApp(el.type)) ? { alvo: el, depois, refazer: comoVeio } : null;
    const filho = unicoNoLugar(el.props.children, depois);
    const dentro = filho && acharDentro(filho.elemento, depois);
    if (!filho || !dentro)
        return null;
    return { ...dentro, naCaixa: dentro.naCaixa || typeof el.type !== "symbol", refazer: novo => {
            const filhos = trocarNoLugar(el.props.children, filho.escrito, dentro.refazer(novo));
            return React.cloneElement(el, undefined, ...(Array.isArray(filhos) ? filhos : [filhos]));
        } };
}
function acharControle(children) {
    const filho = filhoUnico(children);
    if (!filho)
        return null;
    const el = abrirTipo(filho);
    return acharDentro(el) ?? { alvo: el, refazer: comoVeio };
}
// O EMBRULHO DO APP: o tipo não diz o que há dentro, e o DOM diz. Só um controle da Aurea (ou campo nativo) conta; dois ou
// mais, e o `Field` continua grupo com nome, sem `id` repetido.
const UNIDADES = '.radio-group,.checkbox-group,.slider,.color-picker-trigger,.input-group,.number-field,.otp-field,.file-input,.date-field,'
    + '.combobox-group,.combobox-chips,.select-trigger,label.checkbox,label.switch,label.radio,textarea,'
    + 'select:not([aria-hidden="true"]),input:not([type="hidden"]):not([aria-hidden="true"])';
function olharDentro(raiz, id, idRotulo, antes) {
    const area = [...raiz.children].filter(c => !c.matches(".label,.field-description,.field-error"));
    const todos = area.flatMap(c => [...(c.matches(UNIDADES) ? [c] : []), ...c.querySelectorAll(UNIDADES)]);
    const fora = todos.filter(e => !todos.some(o => o !== e && o.contains(e)));
    if (fora.length > 1)
        return null;
    // some (o embrulho mostra um texto enquanto está desligado): fica a resposta anterior, senão o `Field` tiraria o que
    // passou, o campo voltaria e a conta não acabaria
    if (!fora.length)
        return antes;
    const unidade = fora[0];
    const no = unidade.matches("input,textarea,select") ? unidade : unidade.querySelector(":is(.input-group,.combobox-group,.number-field-group) input");
    const nomeDele = !!no && !!(no.getAttribute("aria-label") || (no.getAttribute("aria-labelledby") ?? idRotulo).split(" ").indexOf(idRotulo) < 0);
    const tipo = unidade.matches(".radio-group,.checkbox-group,.slider,.color-picker-trigger") ? "grupo"
        : nomeDele || unidade.matches("label") ? "rotulo" : "campo";
    const comId = area.flatMap(c => [c, ...c.querySelectorAll("[id]")]).find(e => e.id === id);
    return { tipo, chegou: !!comId || area.some(c => [c, ...c.querySelectorAll("[aria-labelledby]")].some(e => e.getAttribute("aria-labelledby")?.split(" ").includes(idRotulo))),
        rotulavel: !!comId?.matches('input:not([type="hidden"]),select,textarea,button') };
}
function useControleEmbrulhado(raiz, ligado, id, idRotulo, atrasDeLimite) {
    const [visto, setVisto] = React.useState(null);
    React.useLayoutEffect(() => {
        const no = raiz.current;
        if (!ligado || !no)
            return;
        const guardar = () => setVisto(antes => {
            const agora = olharDentro(no, id, idRotulo, antes);
            return agora && antes && agora.tipo === antes.tipo && agora.chegou === antes.chegou && agora.rotulavel === antes.rotulavel ? antes : agora;
        });
        // Atrás de um limite, em transição: o `Suspense` que o servidor mandou pronto ainda pode estar por hidratar, e uma
        // atualização comum nele faz o React jogar fora o HTML e avisar. Só ali: as transições esperam umas pelas outras.
        const olhar = atrasDeLimite ? () => React.startTransition(guardar) : guardar;
        olhar();
        const Vigia = no.ownerDocument.defaultView?.MutationObserver ?? MutationObserver;
        const vigia = new Vigia(olhar); // o controle que aparece depois (a lista que ainda carregava)
        vigia.observe(no, { subtree: true, childList: true, attributes: true, attributeFilter: ["id", "aria-labelledby"] });
        return () => vigia.disconnect();
    }, [raiz, ligado, id, idRotulo, atrasDeLimite]);
    return ligado ? visto : null;
}
const LeitoresDoForm = React.createContext(null);
const FORA_DO_ENVIO = Symbol(); // controle desligado não vai, como no HTML
const SEM_CORRECAO = Symbol(); // fica o valor que o motor já leu
const juntarIds = (...ids) => [...new Set(ids.filter(Boolean).join(" ").split(" ").filter(Boolean))].join(" ") || undefined;
// pelo nome da tag, e não por `instanceof`: o nó de um `iframe` ou de uma janela solta é de outra classe
const ehCampoNativo = (n) => !!n && /^(INPUT|TEXTAREA|SELECT)$/.test(n.nodeName);
const porNaRef = (ref, n) => typeof ref === "function" ? ref(n) : ref ? void (ref.current = n) : undefined;
/** A `ref` de quem usa junto com a da peça; a que devolve a limpeza (React 19) continua devolvendo. */
const comRef = (daPeca, deFora) => (n) => {
    daPeca(n);
    const limpar = porNaRef(deFora, n);
    if (typeof limpar === "function")
        return () => { daPeca(null); limpar(); };
};
/** O que o envio leva deste `Field`. `doMotor`: o valor é o estado do motor (`Select`, combobox, código), não o nó. */
function valorNoNo(raiz, desligado, ordem, nome, daRef, caixaDeTexto) {
    const todos = [...raiz.querySelectorAll("input,textarea,select")];
    const comNome = todos.filter(e => e.name === nome && !e.closest(".input-group-addon")); // no adorno mora a unidade, não o valor
    const meio = caixaDeTexto || !comNome.length ? raiz.querySelector('.input-group > :is(input,textarea):not([type="hidden"]):not([aria-hidden="true"])') : null;
    const campos = daRef && raiz.contains(daRef) ? [daRef] : meio ? [meio] : comNome.length ? comNome : todos.filter(e => !raiz.contains(e.closest(".label")));
    if (desligado || (campos.length > 0 && campos.every(e => e.matches(":disabled"))))
        return FORA_DO_ENVIO;
    const marcavel = (e) => e.checked && !e.matches(":disabled");
    if (raiz.querySelector(".checkbox-group")) { // na ordem em que se escolheu; o marcado fora dela entra no fim
        const marcadas = campos.filter(e => e.type === "checkbox" && marcavel(e)).map(e => e.value);
        return [...ordem.filter(v => marcadas.includes(v)), ...marcadas.filter(v => !ordem.includes(v))];
    }
    if (campos.some(e => e.type === "radio"))
        return campos.find(e => e.type === "radio" && marcavel(e))?.value ?? null;
    if (campos.length === 1 && campos[0].type === "checkbox")
        return campos[0].checked;
    const numero = campos.find(e => e.matches('.number-field ~ input[type="number"]')); // o motor o põe ao lado
    if (numero)
        return numero.value === "" ? null : Number(numero.value);
    const alcas = campos.filter(e => e.matches('.slider input[type="range"],input.range'));
    if (alcas.length)
        return alcas.length === 1 ? Number(alcas[0].value) : alcas.map(a => Number(a.value));
    // O combobox e o código embrulhados pelo app: o motor escreve o valor em campos escondidos com o nome do `Field`.
    if (raiz.querySelector(".combobox-chips"))
        return campos.filter(e => e.type === "hidden" && e.name).map(e => e.value);
    const doMotorEscondido = campos.find(e => e.type === "text" && e.name && e.getAttribute("aria-hidden") === "true");
    if (doMotorEscondido)
        return doMotorEscondido.value;
    const texto = campos.filter(e => !["hidden", "file", "checkbox", "radio", "range"].includes(e.type) && e.getAttribute("aria-hidden") !== "true");
    if (texto.length === 1)
        return texto[0].value;
    // a data, a hora e o seletor de cor não têm campo visível: o valor é o do campo escondido
    const escondido = campos.find(e => e.type === "hidden");
    return escondido && !texto.length ? escondido.value : SEM_CORRECAO;
}
/** Liga o controle do `Field` com `name` ao motor e ao envio do `Form`. Sem `name`, devolve o controle como veio. */
function useEnvioDoCampo({ name, unico, controle, vestido, refazer, daCasa, disabled, descritoFinal, ref }) {
    const leitores = React.useContext(LeitoresDoForm);
    const raiz = React.useRef(null);
    const ler = React.useRef(() => SEM_CORRECAO);
    const ordem = React.useRef(null);
    // Para o erro do servidor sumir, o motor precisa saber que o campo MUDOU: a pessoa mexeu nele e o que ele avisa é
    // diferente do que tinha avisado. Só o aviso não basta: o componente do app que o faz ao montar, ou a cada desenho,
    // apagava a frase sozinho ou entrava em laço. E é NA HORA do aviso, antes de o app redesenhar: um instante depois, o
    // apagamento vinha por cima do erro que o app acabara de mandar de novo.
    const [mudancas, setMudancas] = React.useState(0);
    const mexida = React.useRef(false);
    const aviso = React.useRef(undefined);
    const mexeu = React.useContext(MudouNaTela);
    const mudou = (...args) => {
        if (args.length) {
            const a = args[0];
            let agora;
            try {
                agora = JSON.stringify(a && typeof a === "object" && "target" in a ? [a.target?.value, a.target?.checked] : a, (_, v) => v && typeof v === "object" && "lastModified" in v ? [v.name, v.size, v.lastModified] : v);
            }
            catch {
                agora = `${Math.random()}`;
            } // o aviso do app que não vira texto conta como mudança
            const era = aviso.current;
            aviso.current = agora;
            if (agora === era)
                return;
        }
        if (mexida.current) {
            mexeu?.();
            setMudancas(n => n + 1);
        }
    };
    const avisar = React.useRef(mudou);
    avisar.current = mudou;
    // a mesma função em todo desenho: o componente do app que a põe na lista de um efeito não dispara de novo por ela
    const doFilho = React.useRef(undefined);
    doFilho.current = unico?.props.onChange;
    const aoMudar = React.useCallback((...args) => { doFilho.current?.(...args); avisar.current(...args); }, []);
    // o que a pessoa faz dentro da caixa do `Field` (os eventos das janelas que ele abre também sobem até aqui)
    const naRaiz = (deFora) => {
        const pessoa = (doApp) => (e) => { mexida.current = true; doApp?.(e); };
        return { onPointerDownCapture: pessoa(deFora.onPointerDownCapture), onKeyDownCapture: pessoa(deFora.onKeyDownCapture),
            onInputCapture: pessoa(deFora.onInputCapture), onDropCapture: pessoa(deFora.onDropCapture),
            onChange: e => { mexida.current = true; deFora.onChange?.(e); avisar.current(); } };
    };
    const frase = React.useRef(null); // a frase de erro, quando está na tela
    const juntarRaiz = React.useMemo(() => comRef(n => { raiz.current = n; }, ref), [ref]);
    // A `ref` do motor só recebe campo nativo: com um `<div>` na mão ele lia `validity` de um `<div>` e quebrava.
    const refDoMotor = React.useRef(null);
    const refDoFilho = unico?.props.ref;
    const noDaRef = React.useRef(null);
    const ligarNo = React.useCallback((n) => {
        noDaRef.current = ehCampoNativo(n) ? n : null;
        porNaRef(refDoMotor.current, n === null || ehCampoNativo(n) ? n : null);
        const limpar = porNaRef(refDoFilho, n);
        if (typeof limpar === "function")
            return () => { porNaRef(refDoMotor.current, null); limpar(); };
    }, [refDoFilho]);
    React.useLayoutEffect(() => {
        if (!name || !leitores)
            return;
        const leitor = { nome: name, ler: () => raiz.current ? ler.current(raiz.current) : SEM_CORRECAO, temFrase: () => !!frase.current };
        leitores.add(leitor);
        return () => { leitores.delete(leitor); };
    }, [name, leitores]);
    const tipo = unico?.type;
    // UM controle: uma tag de formulário ou um componente que não seja das peças que não são campo. Com dois filhos, nenhum,
    // uma caixa de leiaute ou uma dessas peças, o `name` não embrulha nada.
    const umControle = !!unico && typeof tipo !== "symbol" && (typeof tipo === "string" ? ["input", "textarea", "select"].includes(tipo)
        : ![ColorArea, SegmentedControl, ListBox, TagGroup, Toggle, Stack, Cluster, Grid, Container, Card].includes(tipo));
    if (!name || !umControle) {
        ler.current = () => SEM_CORRECAO;
        return { controleFinal: controle, refDaRaiz: name ? juntarRaiz : ref, frase, naRaiz: undefined };
    }
    ler.current = (no) => valorNoNo(no, !!(daCasa ? unico.props.disabled ?? disabled : unico.props.disabled), ([unico.props.value, ordem.current, unico.props.defaultValue].find(Array.isArray) ?? []), unico.props.name ?? name, noDaRef.current, tipo === InputGroup);
    const filho = (daCasa ? vestido : unico);
    // o `Select` se registra sozinho no motor; só falta o `name`, que também vai no evento do `onChange` dele
    if (tipo === Select)
        return { controleFinal: refazer(React.cloneElement(filho, { name: filho.props.name ?? name })), refDaRaiz: juntarRaiz, frase, naRaiz: undefined };
    // Os campos de texto, a caixa, a chave e os controles do motor recebem o motor inteiro, como o HTML deles aguenta.
    if (typeof tipo === "string" || [Input, Textarea, PasswordField, SearchField, Range, NumberField, OTPField, Slider, Combobox, MultiCombobox, Checkbox, Switch].includes(tipo)) {
        // O `aria-describedby` vai pelo `Field.Control`, e não no elemento: no elemento ele apagava o id da frase que o motor
        // soma, e com `hint` ou `description` o erro do servidor ficava na tela e fora do leitor de tela.
        const pelaRegra = daCasa && !!descritoFinal;
        let elemento = filho;
        if (pelaRegra) {
            const semDescricao = { ...filho.props, key: filho.key };
            delete semDescricao["aria-describedby"];
            elemento = React.createElement(filho.type, semDescricao);
        }
        return { controleFinal: refazer(_jsx(BaseField.Control, { ...(pelaRegra ? { "aria-describedby": descritoFinal } : null), render: elemento })),
            refDaRaiz: juntarRaiz, frase, naRaiz: undefined };
    }
    // O resto (data, hora, arquivo, grupos, rádio, cor, `InputGroup` e o controle embrulhado pelo app) recebe do motor só o
    // inválido e a frase. O `onChange` do motor não: ele lê o evento de um campo de texto. Quem avisa a mudança, para o
    // erro do servidor sumir, é o `value` do `Field.Control` (ver `mudou`, acima).
    const doApp = filho.props.onValueChange;
    return { refDaRaiz: juntarRaiz, frase, naRaiz, controleFinal: refazer(_jsx(BaseField.Control, { value: mudancas ? String(mudancas) : "", render: (recebido) => {
                const p = recebido;
                refDoMotor.current = p.ref;
                const invalido = filho.props["aria-invalid"] ?? p["aria-invalid"];
                const descrito = juntarIds(filho.props["aria-describedby"], p["aria-describedby"]);
                return React.cloneElement(filho, {
                    id: filho.props.id ?? p.id, name: filho.props.name ?? name, ref: ligarNo,
                    ...(invalido !== undefined ? { "aria-invalid": invalido } : null), ...(descrito ? { "aria-describedby": descrito } : null),
                    onChange: aoMudar,
                    ...([CheckboxGroup, ColorField, ColorPicker].includes(tipo)
                        ? { onValueChange: (v) => { if (tipo === CheckboxGroup)
                                ordem.current = v; doApp?.(v); mudou(v); } } : null)
                });
            } })) };
}
export function Field({ label, hint, description, error, children, className, id, name, orientation, labelWidth, style, required, disabled, size, ref, ...props }) {
    const auto = React.useId();
    // Fragment não cria nó no DOM. Um Fragment com um só controle é só sintaxe; com vários,
    // Field precisa voltar para grupo em vez de pendurar `htmlFor` num id que nunca existirá.
    // Numa caixa de leiaute, o controle é o de dentro, e `refazer` devolve as caixas (ver `acharControle`, acima).
    const achado = acharControle(children);
    const unico = achado?.alvo ?? null;
    const refazer = achado?.refazer ?? comoVeio;
    // e o TERCEIRO caso de "não dono", que o gate achou e eu não tinha previsto: o filho único pode
    // ser um `<div>` de LAYOUT com os controles dentro — o catálogo faz isso no `Range` ("With the
    // number": um slider e um campo numérico lado a lado). `htmlFor` apontando para um `<div>` não
    // nomeia nada, e o `catalog-sweep` reprovou `range.html` com duas violações de `label` no axe.
    // A leitura é do TIPO do elemento JSX, que é API estável do React. Para tag nativa vale a lista
    // do HTML; para componente vale a lista explícita dos controles Aurea que repassam a ligação ao
    // nó focal. Componente arbitrário vira grupo — presumir forwarding recria o id sem alvo.
    const depois = !!achado?.depois;
    const porTipo = !depois && !!unico && (!!achado.comRotulo || elementoRotulavel(unico.type));
    // o id que o filho já declara VENCE: sobrescrevê-lo quebraria uma ligação que o consumidor fez.
    const idControle = unico?.props.id ?? id ?? `${auto}-control`;
    const idRotulo = `${auto}-label`;
    // As quatro peças sem `<label for>` (ver `ligacao`, mais abaixo).
    const ligavel = !depois && !porTipo && !!unico &&
        ([NumberField, OTPField, InputGroup].includes(unico.type) || (typeof unico.type === "function" && controlesQueRecebemOErro.has(unico.type)));
    // O embrulho do app: o que há dentro só se sabe depois de desenhado.
    const doApp = !!unico && (depois || (!porTipo && !ligavel && ehDoApp(unico.type)));
    const minhaRaiz = React.useRef(null);
    const comMinhaRaiz = React.useMemo(() => comRef(n => { minhaRaiz.current = n; }, ref), [ref]);
    const visto = useControleEmbrulhado(minhaRaiz, doApp, idControle, idRotulo, depois);
    const dentro = visto && visto.tipo !== "grupo" ? visto : null;
    const rotulavel = porTipo || !!dentro;
    // `label` é a API dos controles compostos; aria-label/labelledby são a API universal. Se uma
    // delas já nomeia o filho, acrescentar `<label for>` daria dois donos para o mesmo nome.
    const nomeProprio = porTipo ? (!!achado.comRotulo || unico.props.label !== undefined || [unico.props["aria-label"], unico.props["aria-labelledby"]].some(v => typeof v === "string" && v.trim().length > 0))
        : dentro?.tipo === "rotulo";
    const nomeAqui = rotulavel && !nomeProprio && (porTipo || dentro.rotulavel);
    const idHint = hint ? `${auto}-hint` : undefined;
    const idDescricao = description ? `${auto}-description` : undefined;
    const idErro = error ? `${auto}-error` : undefined;
    const descrito = [idHint, idDescricao, idErro].filter(Boolean).join(" ") || undefined;
    // As chaves de aria só entram quando têm VALOR. Passar `undefined` explícito não é o mesmo que
    // não passar: quando o filho vira `Field.Control` do motor (ramo do `name`), a prop explícita
    // do elemento vence a mesclagem, e o `aria-invalid` que o motor calculou a partir do erro
    // externo era apagado por um `undefined` nosso. Medido em 13/08/2026: o input saía com
    // `data-invalid` e SEM `aria-invalid`, ou seja, vermelho na tela e válido para o leitor de
    // tela — que é o pior dos dois mundos.
    const injecao = { id: idControle };
    // o `Combobox` e o `MultiCombobox` recebem o rótulo também por `aria-labelledby`: com a lista aberta o motor esconde o
    // `<label for>` do leitor de tela (item 9 da verificação de 27/12/2026)
    if (nomeAqui && (unico.type === Combobox || unico.type === MultiCombobox))
        injecao["aria-labelledby"] = idRotulo;
    if (dentro && !nomeProprio)
        injecao["aria-labelledby"] = idRotulo; // o embrulho pode não dar um nó a um `<label for>`
    const descritoFinal = [unico?.props["aria-describedby"], descrito].filter(Boolean).join(" ");
    if (descritoFinal)
        injecao["aria-describedby"] = descritoFinal;
    const invalidoFinal = error ? true : unico?.props["aria-invalid"];
    if (invalidoFinal !== undefined)
        injecao["aria-invalid"] = invalidoFinal;
    // o `required` do controle é o que anuncia; o do filho, se ele já disse, vence
    if (required && unico?.props.required === undefined)
        injecao.required = true;
    // o lote 135: o `disabled` e o `size` do campo, como no nativo (lá pelo contexto; aqui no controle único) — o do controle vence
    const doCampo = {};
    if (disabled !== undefined && unico?.props.disabled === undefined)
        doCampo.disabled = disabled;
    if (size !== undefined && unico?.props.size === undefined && unico?.type !== Range)
        doCampo.size = size; // o `Range` não tem degrau
    const asterisco = required ? _jsx("span", { className: "label-required", "aria-hidden": "true", children: "*" }) : null;
    // O `NumberField`, o `OTPField` e o `FileInput` têm o próprio rótulo, e o `InputGroup` é uma caixa — nenhum deles recebe o
    // `<label for>`. Até a 0.66.0 também não recebiam o ERRO (a 0.67.0 deu o `aria-invalid`); e até a 0.67.0 o campo onde se
    // digita não tinha nem o NOME nem a frase de erro: o `Field` virava grupo e punha o rótulo e a frase no grupo (medido em
    // 13/11/2026 na árvore de acessibilidade do Chromium — o `NumberField` e o `InputGroup` sem nome, os quatro sem a frase).
    // Agora o `Field` os LIGA ao campo, como a referência, onde o rótulo nomeia o campo sozinho: `aria-labelledby` para o
    // rótulo (quando a peça não tem nome próprio), `aria-describedby` para a dica e a frase, e o `aria-invalid`. Cada peça
    // repassa ao nó focal; o `OTPField` e o `FileInput` SOMAM o rótulo ao nome que já tinham ("Digit 1", o texto da área).
    const nomeProprioLigavel = ligavel && (unico.props.label !== undefined || [unico.props["aria-label"], unico.props["aria-labelledby"]].some(v => typeof v === "string" && v.trim().length > 0));
    const nomeLigado = (ligavel && !nomeProprioLigavel) || (!!dentro && !nomeProprio && !nomeAqui && dentro.chegou);
    const ligacao = {};
    if (nomeLigado)
        ligacao["aria-labelledby"] = idRotulo;
    if (descritoFinal)
        ligacao["aria-describedby"] = descritoFinal;
    if (invalidoFinal !== undefined)
        ligacao["aria-invalid"] = invalidoFinal;
    // (só nos controles da Aurea que o `Field` já conhece: componente qualquer espalharia `size` no HTML)
    const vestido = rotulavel ? React.cloneElement(unico, { ...doCampo, ...injecao }) : ligavel ? React.cloneElement(unico, { ...doCampo, ...ligacao }) : null;
    // sem nada a passar, sai como veio; o embrulho do app sai sempre pelo mesmo caminho, para não remontar quando se ligar
    const controle = vestido ? refazer(vestido) : doApp ? refazer(unico) : children;
    // a descrição mora no nó FOCAL quando existe um; sem filho único, no grupo — que é o que sobra
    // para anunciar. Nos dois lugares seria anunciar duas vezes.
    // Com `name`, o erro que o `Form` recebe de fora tem de chegar ao nó focal (`aria-invalid` e a frase): só o `Field.Root`
    // com a frase na tela deixava o campo vermelho e válido para o leitor de tela (medido em 13/08/2026). Quem faz essa
    // ligação, por tipo de controle, e quem diz o valor no envio é o `useEnvioDoCampo`, antes do `Field`.
    // numa caixa, o `name` só embrulha o componente do app depois de o DOM mostrar um controle nele
    const { controleFinal, refDaRaiz, frase, naRaiz } = useEnvioDoCampo({ name, unico: doApp && achado.naCaixa && !dentro ? null : unico,
        controle, vestido, refazer, daCasa: rotulavel || ligavel, disabled, descritoFinal, ref: comMinhaRaiz });
    const estilo = labelWidth ? { ...style, "--field-label-width": labelWidth === "auto" ? "max-content" : labelWidth } : style;
    const corpo = _jsxs("div", { ref: refDaRaiz, className: cx("field", peleDoEixo("field", orientation, "vertical", "field"), className), ...(nomeAqui || nomeLigado ? {} : { role: "group", "aria-labelledby": idRotulo, ...(porTipo || ligavel || dentro?.chegou ? {} : { "aria-describedby": descrito }) }), style: estilo, ...props, ...naRaiz?.(props), children: [_jsxs("span", { className: "label", children: [nomeAqui ? _jsxs("label", { htmlFor: idControle, id: idRotulo, children: [label, asterisco] }) : _jsxs("span", { id: idRotulo, children: [label, asterisco] }), hint && _jsx("span", { className: "hint", id: idHint, children: hint })] }), controleFinal, _jsx(LinhaDoCampo, { className: "field-description", id: idDescricao, children: description }), _jsx(LinhaDoCampo, { className: "field-error", id: idErro, children: error }), name && _jsx(BaseField.Error, { ref: frase, className: "field-error" })] });
    // `Field.Root` do motor entra SÓ quando há `name`: é ele que liga o campo à chave de `errors`
    // do formulário. Ele não desenha nada — é contexto — então a pele não muda.
    return name ? _jsx(BaseField.Root, { name: name, invalid: error ? true : undefined, render: corpo }) : corpo;
}
// Form (M1): o formulário que EXIBE erro, e não o que decide o que é erro.
//
// A divisão saiu de pesquisa e da medição dos consumidores (13/08/2026). O padrão de mercado é
// uma biblioteca de formulário com uma de esquema, e é o que uma das referências embrulha — mas embrulhar isso aqui obrigaria TODO
// projeto que usa a Aurea a usar essa biblioteca de formulário, inclusive os que já validam de outro jeito (um
// consumidor real valida com a biblioteca de esquema em server action, sem biblioteca de formulário no cliente).
// Dependência nova também é decisão do Victor pelo BUILDING.md §3.3, e ela não foi necessária:
// o `Form` do Base UI — motor que a Aurea JÁ paga desde a Fase 2 — declara no próprio tipo que
// `errors` são "validation errors returned externally, typically after submission by a server or
// a form action". Ou seja, a divisão que eu ia propor já é a do motor.
//
// O que a Aurea entrega: a pele, o `name` ligando campo a erro, e o envio com os valores já
// coletados. O que ela NÃO entrega, e não vai: schema, regra, resolver, estado de campo.
/** O foco vai ao primeiro campo com a frase ou inválido, na ordem da tela, como o motor faz. */
function focarRecusa(form) {
    const serve = (e) => e.matches('input:not([type="hidden"]),select,textarea,button,[tabindex]') && !e.matches('[aria-hidden="true"],[tabindex="-1"],:disabled');
    const dentro = (no) => [no, ...no.querySelectorAll("*")].find(serve);
    for (const no of form.querySelectorAll('.field,[aria-invalid="true"]')) {
        const campo = no.classList.contains("field");
        if (campo && !no.querySelector(":scope>.field-error"))
            continue;
        const invalido = campo ? no.querySelector('[aria-invalid="true"]') : no;
        const alvo = (invalido && dentro(invalido)) || (campo ? dentro(no) : undefined);
        if (!alvo)
            continue;
        alvo.focus();
        if (alvo.tagName === "INPUT")
            alvo.select();
        return;
    }
}
export function Form({ errors, onSubmit, children, className, ...props }) {
    // Os valores que o motor não sabe ler: ver `valorNoNo`, antes do `Field`. Dois `Field` com o mesmo nome: o desligado
    // nunca apaga o valor do ligado.
    const [leitores] = React.useState(() => new Set());
    const enviar = onSubmit ? (v) => {
        const lidos = new Map();
        leitores.forEach(l => { const lido = l.ler(); if (lido !== FORA_DO_ENVIO || !lidos.has(l.nome))
            lidos.set(l.nome, lido); });
        const valores = { ...v };
        lidos.forEach((lido, nome) => {
            if (lido === FORA_DO_ENVIO)
                delete valores[nome];
            else if (lido !== SEM_CORRECAO)
                valores[nome] = lido;
        });
        // o envio que se adiou (no `onSubmitCapture`): o app é chamado na segunda passagem
        if (conta.pedido) {
            conta.pedido.valores = valores;
            return;
        }
        onSubmit(valores);
    } : undefined;
    // O ERRO QUE VEIO DE UM ENVIO NÃO SEGURA O PRÓXIMO. O motor segura o envio enquanto houver erro de fora, e com `errors={{…}}`
    // escrito na linha (um objeto novo a cada desenho) ele nunca mais passava. Quem sabe se o valor novo serve é o app: ao
    // enviar de novo, a resposta do envio anterior sai da frente, o app é chamado, e a frase que ainda estava na tela volta, com
    // o foco no campo, até ele dizer outra coisa. O erro que o app mostra enquanto a pessoa MEXE (a conferência dele) segura,
    // como sempre. E a frase segue sempre o app: aqui não se compara texto para escondê-la, só para saber de onde ela veio.
    const conta = React.useRef({ textos: {}, respostas: new Set(), passou: false, mexendo: false, quadro: 0, espera: 0,
        enviado: false, reenviando: false, pedido: undefined, aguarda: undefined, focar: undefined, voltam: undefined }).current;
    const [soltos, setSoltos] = React.useState();
    React.useLayoutEffect(() => {
        const textos = {};
        for (const [nome, erro] of Object.entries(errors ?? {})) {
            const texto = [erro].flat().join("\n");
            if (!texto)
                continue;
            textos[nome] = texto;
            if (texto === conta.textos[nome])
                continue;
            // só é resposta a frase que apareceu DEPOIS de um envio que passou; a que já estava lá segura o envio, como sempre
            if (conta.passou && !conta.mexendo) {
                conta.respostas.add(nome);
                // a primeira recusa que chega depois do envio: o foco é daqui, porque o motor não tem o nó do grupo, da data, da hora,
                // do arquivo nem do campo com prefixo (ia ao segundo erro, ou ficava no botão)
                if (conta.aguarda) {
                    conta.focar = conta.aguarda;
                    conta.aguarda = undefined;
                }
            }
            else
                conta.respostas.delete(nome);
        }
        conta.respostas.forEach(nome => { if (!Object.hasOwn(textos, nome))
            conta.respostas.delete(nome); });
        conta.textos = textos;
    }, [errors, conta]);
    const osQue = (fica) => Object.fromEntries(Object.entries(errors ?? {}).filter(([nome]) => fica(nome)));
    // `mexendo` só acaba depois do próximo quadro, e não no primeiro desenho: a conferência do app num efeito vem no desenho
    // seguinte, e a do arrasto o React desenha depois do evento. Quem liga é o evento do navegador E a peça da Aurea que
    // mudou de valor (`MudouNaTela`): arrastar, o impulso e soltar um arquivo não têm tecla nem clique.
    const mexeu = React.useCallback(() => {
        conta.mexendo = true;
        cancelAnimationFrame(conta.quadro);
        conta.quadro = requestAnimationFrame(() => setTimeout(() => { conta.mexendo = false; }));
    }, [conta]);
    const mexendo = (aviso) => ({ [aviso]: (e) => {
            mexeu();
            props[aviso]?.(e);
        } });
    // O motor leva o foco à recusa que chega depois do envio, na primeira vez que `errors` muda. Quando a frase volta a ele
    // no próprio envio (abaixo), essa volta gasta a vez, e quem leva o foco é daqui, com a mesma regra.
    React.useEffect(() => {
        const form = conta.focar;
        conta.focar = undefined;
        if (!form || !Object.keys(conta.textos).length)
            return;
        // O motor só troca as frases num desenho depois deste, e quanto depois depende da máquina: no passo seguinte a frase velha às
        // vezes ainda estava na tela, e o foco ia ao campo dela (medido em 28/12/2026: 5 em 12). Espera-se cada campo mostrar o que
        // o app disse, por até um terço de segundo; se nesse meio-tempo a pessoa levou o foco a outro lugar, ele fica com ela.
        let estava; // lido no primeiro passo: o motor já levou o foco dele, se ia levar
        const tentar = (faltam) => {
            conta.espera = window.setTimeout(() => {
                if (estava === undefined)
                    estava = form.ownerDocument.activeElement;
                if (form.ownerDocument.activeElement !== estava)
                    return;
                const prontos = [...leitores].every(l => l.temFrase() === Object.hasOwn(conta.textos, l.nome));
                if (prontos || !faltam)
                    focarRecusa(form);
                else
                    tentar(faltam - 1);
            }, faltam === 20 ? 0 : 16);
        };
        clearTimeout(conta.espera);
        tentar(20);
    }, [errors, conta, leitores]);
    React.useEffect(() => () => clearTimeout(conta.espera), [conta]);
    return _jsx(LeitoresDoForm.Provider, { value: leitores, children: _jsx(MudouNaTela.Provider, { value: mexeu, children: _jsx(BaseForm, { errors: soltos && soltos.de === errors ? soltos.ficam : errors, onFormSubmit: enviar, className: cx("form", className), ...props, ...mexendo("onInputCapture"), ...mexendo("onChangeCapture"), ...mexendo("onBlurCapture"), ...mexendo("onClickCapture"), ...mexendo("onKeyDownCapture"), ...mexendo("onDropCapture"), onSubmitCapture: (e) => {
                    // O FILTRO QUE ENVIA AO ESCOLHER (`requestSubmit` dentro do `onValueChange`): a peça avisa ANTES de guardar a escolha, e o
                    // envio levava a anterior. O envio sem botão que chega no meio de uma mudança sai de novo depois do desenho dela. Esta
                    // passagem não chega ao app; os valores dela só valem se, até lá, o app tirar o formulário da tela.
                    conta.pedido = undefined;
                    if (!conta.reenviando && conta.mexendo && e.nativeEvent.submitter === null) {
                        const form = e.currentTarget, pedido = {};
                        conta.pedido = pedido;
                        if (!onSubmit)
                            e.preventDefault(); // `action` do app: o navegador não envia o valor velho
                        setTimeout(() => {
                            if (!form.isConnected) {
                                if (pedido.valores)
                                    onSubmit?.(pedido.valores);
                                return;
                            }
                            conta.reenviando = true;
                            try {
                                form.requestSubmit();
                            }
                            finally {
                                conta.reenviando = false;
                            }
                        });
                    }
                    conta.mexendo = !!conta.pedido;
                    conta.voltam = undefined;
                    conta.enviado = false;
                    conta.focar = undefined;
                    conta.aguarda = undefined;
                    clearTimeout(conta.espera);
                    if (conta.respostas.size) {
                        // o que a pessoa já apagou mexendo no campo não volta
                        const nomes = [...leitores];
                        const apagado = (nome) => nomes.some(l => l.nome === nome) && !nomes.some(l => l.nome === nome && l.temFrase());
                        const voltam = osQue(nome => !apagado(nome));
                        conta.voltam = voltam;
                        flushSync(() => setSoltos({ de: errors, ficam: osQue(nome => !apagado(nome) && !conta.respostas.has(nome)) }));
                        // O formulário segurou o envio (outro campo): o app não foi chamado, e a tela volta ao que era. A janela é a
                        // última a ouvir o envio, depois do motor.
                        e.currentTarget.ownerDocument.defaultView?.addEventListener("submit", () => {
                            if (!conta.enviado)
                                setSoltos({ de: errors, ficam: voltam });
                        }, { once: true });
                    }
                    if (!conta.pedido)
                        props.onSubmitCapture?.(e);
                }, onSubmit: (e) => {
                    conta.passou = true;
                    conta.enviado = true;
                    conta.aguarda = e.currentTarget;
                    if (conta.voltam) {
                        conta.focar = e.currentTarget;
                        setSoltos({ de: errors, ficam: conta.voltam });
                    }
                }, children: children }) }) });
}
export const Input = forwardRef(function Input({ className, formatOnBlur, size, variant, onBlur, onChange, ...props }, ref) {
    return _jsx("input", { ref: ref, className: cx("input", peleDoEixo("input", size), variant === "secondary" && "input-secondary", className), onChange: onChange, onBlur: e => {
            if (formatOnBlur) {
                const formatado = formatOnBlur(e.currentTarget.value);
                if (formatado !== e.currentTarget.value) {
                    e.currentTarget.value = formatado;
                    onChange?.(e);
                }
            }
            onBlur?.(e);
        }, ...props });
});
// O glifo entra por `InputGroup`/`InputGroupAddon`, e não pelo `.input-wrap`: o mesmo problema
// tinha sido resolvido DUAS vezes localmente aqui — `.input-wrap` para o glifo do SearchField e
// `.input-wrap-end` para o botão do PasswordField —, e o grupo é a terceira vez virando uma. O
// merge das duas linhagens tinha trazido de volta a versão com `.input-wrap`, contra um core
// que já não a pinta.
// `search-field` (15/10/2026): a busca tem a medida própria da referência — 12, a lupa, 8 (ver o core).
// O "x" DE LIMPAR (lote 134, 01/12/2026): era o do navegador — no Firefox não existia, e no Chrome e no Safari cada um
// desenhava o seu. Agora o "x" é o da Aurea, igual nos três: o mesmo `IconButton` fantasma pequeno do `Combobox`, só
// com texto no campo (como o nativo, `clearable`, e a referência). O do navegador fica escondido no core. Fora do Tab,
// como na referência: pelo teclado limpa o Esc. Limpar passa pelo `onChange` do app (o campo controlado também esvazia)
// e devolve o foco ao campo.
// A ESPERA E O ENTER (o lote 144, a paridade com o nativo): `onSearchChange` depois de `searchDelay` (o relógio é limpo à
// letra seguinte e ao desmontar, como no `Combobox`), `clearable` e `onSubmit`. Sem as props, nada muda.
// O ESC NUMA JANELA (29/12/2026, o item 15a): o aperto que limpa fica no campo — a janela em volta não fecha junto —, e a
// tecla segurada também. O aperto seguinte é da janela, mesmo que o app não tenha deixado limpar (ou ainda não tenha
// respondido), para ninguém ficar preso. Digitar, ou sair do campo, faz o Esc voltar a limpar.
export function SearchField({ icon = "magnifying-glass", className, size, width, onChange, onKeyDown, onBlur, onSearchChange, searchDelay = 250, clearable = true, onSubmit, ref, ...props }) {
    const s = useAureaStrings();
    const relogio = React.useRef(null);
    const busca = React.useRef(onSearchChange);
    busca.current = onSearchChange;
    React.useEffect(() => () => { if (relogio.current != null)
        clearTimeout(relogio.current); }, []);
    const esperar = (v) => {
        if (!busca.current)
            return;
        if (relogio.current != null)
            clearTimeout(relogio.current);
        if (searchDelay <= 0) {
            busca.current(v);
            return;
        }
        relogio.current = setTimeout(() => { relogio.current = null; busca.current?.(v); }, searchDelay);
    };
    const campo = React.useRef(null);
    const escLimpou = React.useRef(null); // o texto que o último Esc mandou limpar
    const [temTexto, setTemTexto] = React.useState(() => String(props.defaultValue ?? "") !== "");
    const cheio = props.value !== undefined ? String(props.value ?? "") !== "" : temTexto;
    const ligarRef = comRef(el => { campo.current = el; }, ref);
    const limpar = () => {
        const el = campo.current;
        if (!el)
            return;
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(el, "");
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.focus();
    };
    // O lote 147: o "x" ENTRA crescendo de 0,5 com a mola firme e saindo de um borrão de `--space-05` (o mesmo do "x" do
    // `Combobox`), quando passa a existir — o que já estava na tela ao carregar não entra; e SAI encolhendo, no tempo curto,
    // escondido do leitor de tela e do clique enquanto sai. Com menos movimento, aparece e some na hora.
    const comX = !!(clearable && cheio && !props.disabled && !props.readOnly);
    const [xSaindo, setXSaindo] = React.useState(false);
    const xRef = React.useRef(null);
    // a saída é decidida NA RENDERIZAÇÃO (o estado derivado do React): o "x" que sai continua na tela no mesmo quadro
    const [xAntes, setXAntes] = React.useState(comX);
    if (xAntes !== comX) {
        setXAntes(comX);
        setXSaindo(!comX);
    }
    const tinhaX = React.useRef(comX);
    React.useLayoutEffect(() => {
        const era = tinhaX.current;
        tinhaX.current = comX;
        if (era === comX || !comX)
            return;
        const b = xRef.current?.querySelector(".btn");
        if (!podeAnimar(b) || !jaMexeu())
            return;
        const firme = molaDoToken(b, "firm"), curto = tempoDaFolha(b, "fast", "standard");
        if (!firme || !curto)
            return;
        b.animate([{ scale: ".5" }, { scale: "1" }], firme);
        b.animate([{ opacity: 0, filter: "blur(var(--space-05))" }, { opacity: 1, filter: "blur(0)" }], curto);
    }, [comX]);
    React.useLayoutEffect(() => {
        if (!xSaindo)
            return;
        const b = xRef.current?.querySelector(".btn");
        const curto = b && podeAnimar(b) ? tempoDaFolha(b, "fast", "standard") : null;
        if (!b || !curto) {
            setXSaindo(false);
            return;
        }
        const a = b.animate([{ scale: "1", opacity: 1, filter: "blur(0)" }, { scale: ".5", opacity: 0, filter: "blur(var(--space-05))" }], { ...curto, fill: "forwards" });
        let vivo = true;
        a.finished.then(() => { if (vivo)
            setXSaindo(false); }, () => { });
        return () => { vivo = false; a.cancel(); };
    }, [xSaindo]);
    return _jsxs(InputGroup, { className: cx("search-field", className), width: width, children: [_jsx(InputGroupAddon, { children: _jsx(Icon, { name: icon, size: valorBase(size) === "sm" ? "sm" : undefined }) }), _jsx(Input, { type: "search", size: size, ref: ligarRef, ...props, onChange: e => { escLimpou.current = null; setTemTexto(e.currentTarget.value !== ""); onChange?.(e); esperar(e.currentTarget.value); }, onBlur: e => { escLimpou.current = null; onBlur?.(e); }, onKeyDown: e => {
                    onKeyDown?.(e);
                    if (e.defaultPrevented)
                        return;
                    // só leitura não se limpa (também não tem o "x"): o Esc segue para quem está em volta
                    if (e.key === "Escape" && !e.currentTarget.readOnly) {
                        const texto = e.currentTarget.value, limpa = texto !== "" && texto !== escLimpou.current;
                        if (limpa || e.repeat) {
                            e.preventDefault();
                            e.stopPropagation();
                        }
                        if (limpa) {
                            limpar();
                            escLimpou.current = texto;
                        }
                    }
                    else if (e.key === "Enter" && onSubmit && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        onSubmit(e.currentTarget.value);
                    }
                } }), (comX || xSaindo) && _jsx(InputGroupAddon, { side: "end", ref: xRef, ...(!comX ? { "aria-hidden": true, inert: true } : {}), children: _jsx(IconButton, { variant: "ghost", size: "sm", icon: "x", label: s.searchClear, tabIndex: -1, onClick: limpar }) })] });
}
// labelHidden: coluna de seleção de tabela precisa do rótulo POR LINHA para o leitor de
// tela ("Select Analyst"), mas mostrá-lo engorda a coluna. O rótulo continua no DOM, só
// sai da tela (.sr-only) — nunca trocar por aria-label solto num <label> visível vazio.
// NumberField (Lote 1 do BUILDING.md). Um `<input type="number">` cru tem três problemas que
// este resolve, e todos vieram do motor, não de nós: as setas nativas são alvos minúsculos e
// somem no Safari; a roda do mouse altera o valor por acidente sobre o campo focado; e o valor
// digitado não é formatado por locale. O Base UI trata os três.
// A anatomia (menos · campo · mais numa peça só) é a que as referências convergem.
// Fora de propósito: o ScrubArea do Base UI — arrastar o rótulo para variar o número. É gesto
// que ninguém descobre sozinho e que não tem equivalente por teclado.
// `format`/`locale`/`name` são a metade de MOEDA do item L6, e não custaram componente nenhum: o
// comentário acima já dizia que o motor formata por locale, e a nossa casca simplesmente não
// repassava a opção. Medido no `@base-ui/react@1.6.0`: `NumberFieldRoot` aceita
// `format?: Intl.NumberFormatOptions` e `locale?`, e formata no BLUR — que é exatamente o momento
// que a pesquisa de acessibilidade recomenda, e o oposto da máscara ao vivo.
// Com isso, `<NumberField format={{style:"currency",currency:"BRL"}} locale="pt-BR"/>` substitui a
// biblioteca de moeda que um consumidor carrega só para isso. Quem formata é o `Intl` da
// plataforma; a Aurea não escreve formatador de dinheiro, e nem deveria.
// `name` entra junto porque é ele que faz o motor renderizar o input escondido com o valor CRU —
// é a trava do item ("o valor mascarado continua no DOM") entregue pelo motor, e o teste a cobra.
export function NumberField({ value, defaultValue, onValueChange, min, max, step, disabled, readOnly, required, label, id, name, format, locale, className, scrubbable, scrubDirection, size, "aria-invalid": invalido, "aria-labelledby": rotuladoPor, "aria-describedby": descritoPor }) {
    const s = useAureaStrings();
    // o lote 135: os algarismos rolam quando o número muda pelos botões, pelas setas, pela roda ou pelo arrasto
    const grupo = React.useRef(null);
    const rolo = useNumeroQueRolaNoCampo(grupo);
    // o lote 147: segurar o botão acelera, e o toque que passaria do limite faz o número forçar e voltar
    const forcar = useNumeroQueForca(grupo);
    const apertar = useSegurarQueAcelera(forcar);
    const noLimite = (lado) => !!grupo.current?.querySelector(lado > 0 ? ".number-field-increment" : ".number-field-decrement")?.hasAttribute("data-disabled");
    const mexeu = React.useContext(MudouNaTela);
    return _jsx(BaseNumberField.Root, { id: id, name: name, value: value, defaultValue: defaultValue, onValueChange: (v, d) => { rolo.aoMudar(d?.reason); mexeu?.(); onValueChange?.(v); }, min: min, max: max, step: step, format: format, locale: locale, disabled: disabled, readOnly: readOnly, required: required, className: cx("number-field", className), children: _jsxs(BaseNumberField.Group, { ref: grupo, className: cx("number-field-group", peleDoEixo("number-field", size)), "data-rolling": rolo.rolando || undefined, 
            // o botão do limite: o motor o deixa `disabled` (o React não entrega o toque a ele), e o toque sobe até aqui — o número força
            onPointerDown: e => {
                const b = e.target.closest?.(".number-field-button");
                if (e.button || !b || !b.hasAttribute("data-disabled") || disabled || readOnly)
                    return;
                forcar(b.classList.contains("number-field-increment") ? 1 : -1);
            }, children: [scrubbable && _jsxs(BaseNumberField.ScrubArea, { className: cx("number-field-scrub", scrubDirection === "vertical" && "number-field-scrub-vertical"), direction: scrubDirection, "aria-hidden": "true", children: [_jsx(Icon, { name: "dots-six-vertical", "aria-hidden": true }), _jsx(BaseNumberField.ScrubAreaCursor, { className: "number-field-scrub-cursor", children: _jsx(Icon, { name: "dots-six-vertical", "aria-hidden": true }) })] }), _jsx(BaseNumberField.Decrement, { className: "number-field-button number-field-decrement", "aria-label": s.decrement, onPointerDown: apertar(-1), children: _jsx(Icon, { name: "minus" }) }), _jsx(BaseNumberField.Input, { className: "input number-field-input", "aria-label": label, "aria-labelledby": rotuladoPor, "aria-describedby": descritoPor, "aria-invalid": invalido, onKeyDown: e => {
                        const lado = e.key === "ArrowUp" || e.key === "PageUp" ? 1 : e.key === "ArrowDown" || e.key === "PageDown" ? -1 : 0;
                        if (lado && !disabled && !readOnly && noLimite(lado))
                            forcar(lado);
                    } }), _jsx(BaseNumberField.Increment, { className: "number-field-button number-field-increment", "aria-label": s.increment, onPointerDown: apertar(1), children: _jsx(Icon, { name: "plus" }) }), rolo.camada] }) });
}
// AS OPÇÕES QUE AS PROPS NÃO ALCANÇAM (29/12/2026, o item 15a). Os dois grupos passam `checked`, `name` e o resto aos
// filhos DIRETOS. Com um `Fragment`, um `Stack` ou um componente do app em volta, a opção ficava de fora: nada marcado, o
// app sem aviso, e os dois rádios marcados. O `Radio` e o `Checkbox` são marcação de servidor, sem hook (o contexto não
// serve): o grupo acha o `<input>` no DOM e põe nele a mesma coisa, e ouve o `change` que sobe até ele. Os filhos diretos
// continuam recebendo as props, e o HTML do servidor é o de sempre.
const DA_OPCAO = ["name", "disabled", "required", "aria-invalid", "aria-describedby"];
function useOpcoesDoGrupo(raiz, tipo, como, aoEscolher) {
    const [guarda] = React.useState(() => ({ proprios: new WeakMap(), tratados: new WeakSet(),
        vigia: null, como: null,
        daqui(el) {
            return el.matches(`.${tipo}>input[type="${tipo}"][value]`)
                && el.closest(tipo === "radio" ? '.radio-group,[role="radiogroup"]' : ".checkbox-group") === raiz.current;
        },
        vestir(mexeu, registros = []) {
            const no = raiz.current, como = guarda.como;
            if (!no || !como)
                return;
            // o que mudou sem ser por aqui é o que o input tem por conta própria (o app redesenhou a opção)
            for (const r of [...registros, ...(guarda.vigia?.takeRecords() ?? [])]) {
                const p = guarda.proprios.get(r.target), a = r.attributeName;
                if (p && DA_OPCAO.includes(a))
                    p[a] = r.target.getAttribute(a);
            }
            const opcoes = [...no.querySelectorAll("input")].filter(el => guarda.daqui(el)).map(el => {
                let p = guarda.proprios.get(el);
                if (!p) {
                    p = Object.fromEntries(DA_OPCAO.map(a => [a, el.getAttribute(a)]));
                    if (el.checked !== el.defaultChecked)
                        p.antes = como.marcado(el.value);
                    p.nova = true;
                    guarda.proprios.set(el, p);
                }
                const quer = { name: como.name ?? p.name,
                    disabled: como.desligado && !como.livres.has(el.value) ? "" : p.disabled, required: como.exigido ? "" : p.required,
                    "aria-invalid": como.invalido ? "true" : p["aria-invalid"], "aria-describedby": como.descrito ? juntarIds(p["aria-describedby"], como.descrito) ?? null : p["aria-describedby"] };
                for (const a of DA_OPCAO) {
                    const v = quer[a];
                    if (v === null)
                        el.removeAttribute(a);
                    else if (el.getAttribute(a) !== v)
                        el.setAttribute(a, v);
                }
                return [el, p];
            });
            // só depois de todos os nomes: dar nome a um rádio marcado desmarca os outros do mesmo nome. E escreve mesmo quando já
            // está assim: é pela escrita que o React fica sabendo (o navegador desmarca o rádio vizinho sem passar por ele, e o
            // clique seguinte nele não avisava ninguém)
            for (const [el, p] of opcoes) {
                const quer = como.marcado(el.value);
                // o `reset` do formulário volta ao que a opção mostrava quando apareceu, como o React faz numa opção direta
                if (p.nova) {
                    delete p.nova;
                    el.defaultChecked = quer;
                }
                if (!mexeu && p.antes === quer)
                    continue;
                delete p.antes;
                el.checked = quer;
            }
            guarda.vigia?.takeRecords();
        },
        depois(e) { guarda.tratados.add(e.nativeEvent); queueMicrotask(() => guarda.vestir(true)); },
    }));
    React.useLayoutEffect(() => {
        const no = raiz.current;
        if (!no)
            return;
        const Vigia = no.ownerDocument.defaultView?.MutationObserver ?? MutationObserver;
        const vigia = guarda.vigia = new Vigia(r => guarda.vestir(false, r));
        vigia.observe(no, { subtree: true, childList: true, attributes: true, attributeFilter: [...DA_OPCAO, "value"] });
        return () => { vigia.disconnect(); guarda.vigia = null; };
    }, [guarda, raiz]);
    React.useLayoutEffect(() => { guarda.como = como; guarda.vestir(); });
    return {
        /** A opção direta já avisou o grupo pela prop injetada. */
        jaAvisou: guarda.depois,
        /** O `change` que sobe até o grupo: é daqui o das opções que as props não alcançam. */
        aoMudar(e) {
            const el = e.target;
            if (guarda.tratados.has(e.nativeEvent) || !guarda.daqui(el))
                return;
            aoEscolher(el.value, el.checked);
            guarda.depois(e);
        },
    };
}
export function CheckboxGroup({ label, description, error, value, defaultValue, onValueChange, name, disabled, required, children, className, ref, "aria-describedby": descritoDeFora, ...props }) {
    const auto = React.useId();
    const [proprio, setProprio] = React.useState(defaultValue ?? []);
    const marcados = value ?? proprio;
    const trocar = (v, ligado) => {
        const novo = ligado ? [...marcados.filter(x => x !== v), v] : marcados.filter(x => x !== v);
        if (value === undefined)
            setProprio(novo);
        onValueChange?.(novo);
    };
    const idRotulo = `${auto}-label`, idDescricao = description ? `${auto}-description` : undefined, idErro = error ? `${auto}-error` : undefined;
    const grupo = React.useRef(null);
    const juntar = React.useMemo(() => comRef(n => { grupo.current = n; }, ref), [ref]);
    const livres = new Set();
    const opcoes = useOpcoesDoGrupo(grupo, "checkbox", { marcado: v => marcados.includes(v), name, desligado: disabled, livres, invalido: !!error,
        descrito: props["aria-invalid"] ? descritoDeFora : undefined }, trocar);
    const caixas = React.Children.map(children, filho => {
        if (!React.isValidElement(filho))
            return filho;
        const p = filho.props;
        if (typeof p.value !== "string")
            return filho;
        const v = p.value;
        if (p.disabled === false)
            livres.add(v);
        return React.cloneElement(filho, { checked: marcados.includes(v), name: name ?? filho.props.name,
            disabled: p.disabled ?? disabled, ...(error ? { "aria-invalid": true } : null),
            // o erro que veio do `Form` (o inválido de fora): a frase também é lida na opção que recebe o foco
            ...(props["aria-invalid"] && descritoDeFora ? { "aria-describedby": juntarIds(p["aria-describedby"], descritoDeFora) } : null),
            onChange: (e) => { opcoes.jaAvisou(e); p.onChange?.(e); trocar(v, e.currentTarget.checked); } });
    });
    return _jsxs("div", { ref: juntar, role: "group", "aria-labelledby": idRotulo, "aria-describedby": juntarIds(idDescricao, idErro, descritoDeFora), className: cx("checkbox-group", className), ...props, onChange: e => { opcoes.aoMudar(e); props.onChange?.(e); }, children: [_jsx("span", { className: "label", id: idRotulo, children: _jsxs("span", { children: [label, required ? _jsx("span", { className: "label-required", "aria-hidden": "true", children: "*" }) : null] }) }), description && _jsx("span", { className: "field-description", id: idDescricao, children: description }), caixas, error && _jsx("span", { className: "field-error", id: idErro, children: error })] });
}
export function RadioGroup({ label, labelHidden, description, error, value, defaultValue, onValueChange, name, disabled, invalid, orientation = "vertical", required, variant = "list", indicatorPlacement = "start", children, className, ref, "aria-describedby": descritoDeFora, ...props }) {
    const auto = React.useId();
    const [proprio, setProprio] = React.useState(defaultValue);
    const escolhido = value ?? proprio;
    const escolher = (v, ligado) => { if (!ligado)
        return; if (value === undefined)
        setProprio(v); onValueChange?.(v); };
    // O lote 148: na lista, a linha escolhida tem o destaque (o fundo suave, do CSS), e ele DESLIZA até a nova com a mola
    // firme. O cartão de escolha não usa: ele sobe (o lote 139).
    const grupo = React.useRef(null);
    // antes do destaque: ele procura o rádio marcado, também o que só o grupo marca no DOM
    const livres = new Set();
    const doDom = useOpcoesDoGrupo(grupo, "radio", { marcado: v => escolhido === v, name: name ?? auto, desligado: disabled, livres, exigido: required,
        invalido: !!(error || invalid), descrito: props["aria-invalid"] ? descritoDeFora : undefined }, escolher);
    useDestaqueDoRadio(grupo, escolhido, variant !== "card");
    const juntar = React.useMemo(() => comRef(n => { grupo.current = n; }, ref), [ref]);
    const idRotulo = `${auto}-label`, idDescricao = description ? `${auto}-description` : undefined, idErro = error ? `${auto}-error` : undefined;
    const opcoes = React.Children.map(children, filho => {
        if (!React.isValidElement(filho))
            return filho;
        const p = filho.props;
        if (typeof p.value !== "string")
            return filho;
        const v = p.value;
        if (p.disabled === false)
            livres.add(v);
        return React.cloneElement(filho, { checked: escolhido === v, name: name ?? auto, required,
            disabled: p.disabled ?? disabled, ...(error || invalid ? { "aria-invalid": true } : null),
            // o erro que veio do `Form`: a frase também é lida na opção que recebe o foco
            ...(props["aria-invalid"] && descritoDeFora ? { "aria-describedby": juntarIds(p["aria-describedby"], descritoDeFora) } : null),
            onChange: (e) => { doDom.jaAvisou(e); p.onChange?.(e); escolher(v, e.currentTarget.checked); } });
    });
    return _jsx(ValorDoGrupoDeRadio.Provider, { value: escolhido, children: _jsxs("div", { ref: juntar, role: "radiogroup", "aria-labelledby": idRotulo, "aria-describedby": juntarIds(idDescricao, idErro, descritoDeFora), "aria-orientation": orientation, "aria-required": required || undefined, "aria-invalid": error || invalid ? true : undefined, className: cx("radio-group", orientation === "horizontal" && "radio-group-horizontal", labelHidden && "radio-group-bare", variant === "card" && indicatorPlacement === "none" && "radio-group-indicator-none", indicatorPlacement === "end" && "radio-group-indicator-end", className), ...props, onChange: e => { doDom.aoMudar(e); props.onChange?.(e); }, children: [_jsx("span", { className: cx("label", labelHidden && "sr-only"), id: idRotulo, children: _jsxs("span", { children: [label, required ? _jsx("span", { className: "label-required", "aria-hidden": "true", children: "*" }) : null] }) }), description && _jsx("span", { className: "field-description", id: idDescricao, children: description }), variant === "card" ? _jsx("div", { className: "radio-group-cards", children: opcoes }) : orientation === "horizontal" ? _jsx("div", { className: "radio-group-items", children: opcoes }) : opcoes, error && _jsx("span", { className: "field-error", id: idErro, children: error })] }) });
}
/** O escolhido, para o `RadioGroup.Item` embrulhado: sem ele, o ícone não enchia. */
const ValorDoGrupoDeRadio = React.createContext(undefined);
function ItemDoGrupoDeRadio({ icon, label, ...props }) {
    const escolhido = React.useContext(ValorDoGrupoDeRadio);
    if (icon == null)
        return _jsx(Radio, { label: label, ...props });
    const marcado = props.checked ?? (escolhido !== undefined && props.value === escolhido);
    return _jsx(Radio, { label: _jsxs("span", { className: "radio-icon-label", children: [_jsx(Icon, { name: icon, size: "lg", weight: marcado ? "fill" : "regular" }), label] }), ...props });
}
RadioGroup.Item = ItemDoGrupoDeRadio;
const ehSecao = (x) => "items" in x;
const textoDoItem = (it) => it.textValue ?? (typeof it.label === "string" ? it.label : "");
export function ListBox({ label, items, selectionMode = "single", value, defaultValue, onValueChange, onAction, className, ...props }) {
    const auto = React.useId();
    const [proprio, setProprio] = React.useState(defaultValue ?? []);
    const escolhidos = value ?? proprio;
    const todos = React.useMemo(() => items.flatMap(x => ehSecao(x) ? x.items : [x]), [items]);
    const habilitados = todos.filter(it => !it.disabled);
    const [ativo, setAtivo] = React.useState(undefined);
    // O item que recebe o Tab: o ativo, se AINDA está na lista e ligado (o app tira itens, a busca filtra); senão o primeiro
    // escolhido; senão o primeiro habilitado.
    const alvo = (habilitados.some(it => it.id === ativo) ? ativo : undefined) ?? habilitados.find(it => escolhidos.includes(it.id))?.id ?? habilitados[0]?.id;
    const refs = React.useRef(new Map());
    // O lote 140: o visto da opção que PASSA a escolhida se desenha (não ao carregar).
    const raiz = React.useRef(null);
    useVistoQueSeDesenha(raiz, ".list-box-item-indicator");
    // O item COM o foco que some da lista (excluído, ou movido pelo app) deixaria o foco no corpo da página, e o Tab
    // seguinte pularia a lista: o foco volta a ele, ou vai ao item do Tab, sem rolar a página. Só se ninguém mais o tem.
    const comFocoAqui = React.useRef(null);
    React.useLayoutEffect(() => {
        const id = comFocoAqui.current, lista = raiz.current;
        if (id === null || !lista)
            return;
        const dono = lista.getRootNode().activeElement;
        if (dono && dono !== lista.ownerDocument.body)
            return;
        comFocoAqui.current = null;
        (refs.current.get(id) ?? (alvo === undefined ? undefined : refs.current.get(alvo)))?.focus({ preventScroll: true });
    });
    const focar = (id) => { if (!id)
        return; setAtivo(id); refs.current.get(id)?.focus(); };
    const escolher = (it) => {
        if (it.disabled)
            return;
        if (selectionMode === "none") {
            onAction?.(it.id);
            return;
        }
        const ja = escolhidos.includes(it.id);
        const novo = selectionMode === "multiple" ? (ja ? escolhidos.filter(x => x !== it.id) : [...escolhidos, it.id]) : [it.id];
        if (value === undefined)
            setProprio(novo);
        onValueChange?.(novo);
        onAction?.(it.id);
    };
    const aoTeclar = (e, it) => {
        const i = habilitados.findIndex(x => x.id === it.id);
        if (e.key === "ArrowDown") {
            e.preventDefault();
            focar(habilitados[Math.min(i + 1, habilitados.length - 1)]?.id);
        }
        else if (e.key === "ArrowUp") {
            e.preventDefault();
            focar(habilitados[Math.max(i - 1, 0)]?.id);
        }
        else if (e.key === "Home") {
            e.preventDefault();
            focar(habilitados[0]?.id);
        }
        else if (e.key === "End") {
            e.preventDefault();
            focar(habilitados[habilitados.length - 1]?.id);
        }
        else if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            escolher(it);
        }
        else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
            // a primeira letra: o próximo item, depois do atual, que começa com ela (e dá a volta)
            const letra = e.key.toLocaleLowerCase();
            const ordem = [...habilitados.slice(i + 1), ...habilitados.slice(0, i + 1)];
            const achou = ordem.find(x => textoDoItem(x).toLocaleLowerCase().startsWith(letra));
            if (achou) {
                e.preventDefault();
                focar(achou.id);
            }
        }
    };
    // O `id` do HTML é pela POSIÇÃO, e não pelo `id` do app: com um espaço ("Plano anual"), o `aria-describedby` virava dois
    // nomes que não existem, e a opção perdia a explicação.
    let posicao = 0;
    const item = (it) => {
        const escolhido = selectionMode !== "none" && escolhidos.includes(it.id);
        const idDesc = it.description ? `${auto}-d${posicao++}` : undefined;
        return _jsxs("div", { ref: n => { if (n)
                refs.current.set(it.id, n);
            else
                refs.current.delete(it.id); }, role: "option", "aria-selected": selectionMode === "none" ? undefined : escolhido, "aria-disabled": it.disabled || undefined, "aria-describedby": idDesc, tabIndex: it.id === alvo ? 0 : -1, className: cx("list-box-item", it.danger && "list-box-item-danger"), onClick: () => { if (!it.disabled) {
                setAtivo(it.id);
                escolher(it);
            } }, onKeyDown: e => aoTeclar(e, it), onFocus: () => { comFocoAqui.current = it.id; setAtivo(it.id); }, onBlur: () => { comFocoAqui.current = null; }, children: [it.icon && _jsx(Icon, { name: it.icon }), _jsxs("span", { className: "list-box-item-text", children: [_jsx("span", { className: "list-box-item-label", children: it.label }), it.description && _jsx("span", { className: "list-box-item-description", id: idDesc, children: it.description })] }), it.kbd && _jsx(Kbd, { className: "list-box-item-kbd", children: it.kbd }), escolhido && _jsx(Icon, { name: "check", className: "list-box-item-indicator" })] }, it.id);
    };
    return _jsx("div", { ref: raiz, role: "listbox", "aria-label": label, "aria-multiselectable": selectionMode === "multiple" || undefined, className: cx("list-box", className), ...props, children: items.map((x, i) => ehSecao(x)
            ? _jsxs("div", { role: "group", "aria-labelledby": `${auto}-s${i}`, className: "list-box-section", children: [_jsx("span", { className: "list-box-section-title", id: `${auto}-s${i}`, role: "presentation", children: x.title }), x.items.map(item)] }, `s${i}`)
            : item(x)) });
}
const textoDaEtiqueta = (it) => it.textValue ?? (typeof it.label === "string" ? it.label : "");
export function TagGroup({ label, labelHidden, description, errorMessage, items, selectionMode = "none", selectedKeys, defaultSelectedKeys, onSelectionChange, onRemove, size = "md", variant = "default", className, id }) {
    const s = useAureaStrings();
    const auto = React.useId();
    const [proprio, setProprio] = React.useState(defaultSelectedKeys ?? []);
    const escolhidos = selectedKeys ?? proprio;
    const escolhe = selectionMode !== "none";
    const habilitadas = items.filter(it => !it.disabled);
    const [ativa, setAtiva] = React.useState(undefined);
    const alvo = (ativa && habilitadas.some(it => it.id === ativa) ? ativa : undefined) ?? habilitadas[0]?.id;
    const refs = React.useRef(new Map());
    const focar = (id) => { if (!id)
        return; setAtiva(id); refs.current.get(id)?.focus(); };
    const escolher = (it) => {
        if (!escolhe || it.disabled)
            return;
        const ja = escolhidos.includes(it.id);
        const novo = selectionMode === "multiple" ? (ja ? escolhidos.filter(x => x !== it.id) : [...escolhidos, it.id]) : (ja ? [] : [it.id]);
        if (selectedKeys === undefined)
            setProprio(novo);
        onSelectionChange?.(novo);
    };
    const tirar = (it) => {
        if (!onRemove || it.disabled)
            return;
        // o foco vai para a vizinha (a seguinte; na última, a anterior), e não se perde no documento
        const i = habilitadas.findIndex(x => x.id === it.id);
        const vizinha = habilitadas[i + 1] ?? habilitadas[i - 1];
        onRemove([it.id]);
        if (vizinha)
            requestAnimationFrame(() => focar(vizinha.id));
    };
    const aoTeclar = (e, it) => {
        const i = habilitadas.findIndex(x => x.id === it.id);
        const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
        const frente = rtl ? "ArrowLeft" : "ArrowRight", tras = rtl ? "ArrowRight" : "ArrowLeft";
        if (e.key === frente || e.key === "ArrowDown") {
            e.preventDefault();
            focar(habilitadas[Math.min(i + 1, habilitadas.length - 1)]?.id);
        }
        else if (e.key === tras || e.key === "ArrowUp") {
            e.preventDefault();
            focar(habilitadas[Math.max(i - 1, 0)]?.id);
        }
        else if (e.key === "Home") {
            e.preventDefault();
            focar(habilitadas[0]?.id);
        }
        else if (e.key === "End") {
            e.preventDefault();
            focar(habilitadas[habilitadas.length - 1]?.id);
        }
        else if ((e.key === "Delete" || e.key === "Backspace") && onRemove) {
            e.preventDefault();
            tirar(it);
        }
    };
    const guardar = (itId) => (n) => { if (n)
        refs.current.set(itId, n);
    else
        refs.current.delete(itId); };
    const idRotulo = `${auto}-l`, idDesc = description ? `${auto}-d` : undefined, idErro = errorMessage ? `${auto}-e` : undefined;
    // O lote 139: a etiqueta nova cresce e as que ficam deslizam, quando a lista muda (`useFilaQueAnda`). O lote 148: a nova
    // chega do borrão, de 0,9 (a mesma entrada das etiquetas do `MultiCombobox`), e a tirada ENCOLHE onde estava.
    const fila = React.useRef(null);
    useFilaQueAnda(fila, items.map(it => it.id).join(""), ENTRADA_DA_ETIQUETA, { saida: true });
    return _jsxs("div", { className: cx("tag-group", className), id: id, children: [_jsx("span", { className: labelHidden ? "sr-only" : "label", id: idRotulo, children: label }), _jsx("div", { role: escolhe ? "group" : "list", "aria-labelledby": idRotulo, "aria-describedby": [idDesc, idErro].filter(Boolean).join(" ") || undefined, className: "tag-group-list", ref: fila, children: items.map(it => {
                    const escolhida = escolhe && escolhidos.includes(it.id);
                    const conteudo = _jsxs(_Fragment, { children: [it.icon && _jsx(Icon, { name: it.icon }), _jsx("span", { className: "tag-label", children: it.label })] });
                    const x = onRemove && _jsx("button", { type: "button", className: "tag-remove", disabled: it.disabled, tabIndex: escolhe ? -1 : it.id === alvo ? 0 : -1, ref: escolhe ? undefined : guardar(it.id), "aria-label": `${s.comboboxRemove} ${textoDaEtiqueta(it)}`.trim(), onClick: () => tirar(it), onKeyDown: escolhe ? undefined : e => aoTeclar(e, it), onFocus: escolhe ? undefined : () => setAtiva(it.id), children: _jsx(Icon, { name: "x", weight: "bold" }) });
                    return _jsxs(EtiquetaDoGrupo, { id: it.id, role: escolhe ? undefined : "listitem", escolhida: escolhida, className: cx("tag", size !== "md" && `tag-${size}`, variant !== "default" && `tag-${variant}`), disabled: it.disabled, children: [escolhe
                                ? _jsxs("button", { type: "button", className: "tag-main", ref: guardar(it.id), "aria-pressed": escolhida, disabled: it.disabled, tabIndex: it.id === alvo ? 0 : -1, onClick: () => { setAtiva(it.id); escolher(it); }, onKeyDown: e => aoTeclar(e, it), onFocus: () => setAtiva(it.id), children: [escolhida && _jsx(Icon, { name: "check", weight: "bold", className: "tag-check" }), conteudo] })
                                : _jsx("span", { className: "tag-main", children: conteudo }), x] }, it.id);
                }) }), description && _jsx("span", { className: "field-description", id: idDesc, children: description }), errorMessage && _jsx("span", { className: "field-error", id: idErro, children: errorMessage })] });
}
/** A ETIQUETA (o lote 148): ESCOLHER faz o visto crescer (desenha da esquerda para a direita e cresce de 0,6, como o visto da
 *  lista) e a largura acompanhar com a mola suave — as vizinhas deslizam junto, porque a fila anda com a largura. Desmarcar:
 *  o visto some na hora e a largura volta com a mesma mola. Na primeira montagem, nada se move. */
function EtiquetaDoGrupo({ id, role, escolhida, className, disabled, children }) {
    const ref = React.useRef(null);
    useLarguraComMola(ref, escolhida);
    const antes = React.useRef(escolhida);
    React.useLayoutEffect(() => {
        const era = antes.current;
        antes.current = escolhida;
        const el = ref.current;
        if (!escolhida || era || !jaMexeu() || !podeAnimar(el))
            return;
        const visto = el.querySelector(".tag-check");
        if (!visto)
            return;
        const abre = tempoDaFolha(el, "slow", "emphasized"), firme = molaDoToken(el, "firm");
        if (!abre || !firme)
            return;
        visto.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }], abre);
        visto.animate([{ scale: ".6" }, { scale: "1" }], firme);
    }, [escolhida]);
    return _jsx("span", { ref: ref, "data-fila": id, role: role, className: className, "data-selected": escolhida || undefined, "data-disabled": disabled || undefined, children: children });
}
export function Slider(props) {
    return props.channel ? _jsx(SliderDeCor, { ...props }) : _jsx(SliderDeNumero, { ...props });
}
function SliderDeCor({ value, defaultValue, onValueChange, onValueCommitted, ...resto }) {
    const [cor, mudar] = useCor(value, defaultValue, onValueChange, onValueCommitted);
    return _jsx(TrilhaDeCor, { ...resto, cor: cor, onCor: mudar });
}
function SliderDeNumero({ label, labelHidden, value, defaultValue, onValueChange, onValueCommitted, min, max, step, largeStep, orientation = "horizontal", disabled, name, format, locale, showValue = true, thumbLabels, elastic, className, id }) {
    // Quantas alças: tantas quantos valores houver (a faixa é uma lista).
    const atual = value ?? defaultValue;
    const alcas = Array.isArray(atual) ? atual.length : 1;
    // O NOME DA ALÇA SAI NA MARCAÇÃO. O motor liga o `<input>` de cada alça ao rótulo por um id que ele
    // só conhece DEPOIS de montar — no HTML do servidor (e no catálogo, que é HTML parado) as alças saíam
    // sem nome, e o axe do catálogo acusou as cinco. O `Slider.Label` do motor não aceita id, então o
    // rótulo é um `<div>` nosso, com id, que nomeia o grupo e cada alça — o nome já vem no HTML. E o desligado vai também para o grupo (`aria-disabled`): o motor só marca o `<input>`, e a
    // letra esmaecida do rótulo e do valor era lida como texto de contraste baixo, e não como peça desligada.
    const idDoRotulo = React.useId();
    const elastico = !!elastic && alcas === 1 && orientation === "horizontal" && !disabled;
    const raiz = React.useRef(null);
    useSliderElastico(raiz, elastico);
    // ── O SLIDER COM VIDA (o lote 148, o kit): no clique no trilho a alça vai até lá com a mola; com a alça na ponta, a tecla
    // que a mandaria além a faz forçar e voltar; a bolha do valor sobe sobre a alça na mão ou no foco do teclado; os números
    // do valor rolam quando ele muda de uma vez (tecla, clique) — no arrasto, o número acompanha o dedo, sem rolo; e, ao
    // SOLTAR jogando (o gesto rápido, não o ajuste), a alça ainda anda um pouco, com a mola suave, até o passo mais perto.
    // O elástico tem os efeitos dele (o lote 124) e não usa o impulso, a força e a bolha.
    useSaltoComMola(raiz, !disabled);
    useForcaNoLimite(raiz, !elastico && !disabled);
    // O valor guardado AQUI quando o app não o controla: o impulso precisa movê-lo depois de a mão sair.
    const controlado = value !== undefined;
    // O de partida é o do motor: `defaultValue`, ou o mínimo (o `min`, que no motor nasce 0).
    const [interno, setInterno] = React.useState(() => defaultValue ?? min ?? 0);
    const atualV = (controlado ? value : interno);
    const vivo = React.useRef(atualV);
    vivo.current = atualV;
    const mexeu = React.useContext(MudouNaTela);
    const mudar = (v) => { if (!controlado)
        setInterno(v); mexeu?.(); onValueChange?.(v); };
    const [arrastando, setArrastando] = React.useState(false);
    const [andando, setAndando] = React.useState(false);
    const segurar = React.useRef(false);
    const pararImpulso = React.useRef(null);
    React.useEffect(() => () => pararImpulso.current?.(), []);
    useImpulso(raiz, alcas === 1 && !elastico && !disabled, (fracao) => {
        const lo = min ?? 0, hi = max ?? 100, passo = step ?? 1;
        const casas = (String(passo).split(".")[1] ?? "").length;
        const noPasso = (x) => Math.min(hi, Math.max(lo, Number((lo + Math.round((x - lo) / passo) * passo).toFixed(casas))));
        const de = Number(Array.isArray(vivo.current) ? vivo.current[0] : vivo.current ?? lo);
        const alvo = noPasso(de + fracao * (hi - lo));
        if (!Number.isFinite(de) || alvo === de)
            return;
        // o motor confirma o valor de quando a mão saiu; quem confirma agora é o fim do impulso
        segurar.current = true;
        setTimeout(() => { segurar.current = false; }, 0);
        pararImpulso.current?.();
        setAndando(true);
        let ultimo = de;
        pararImpulso.current = animarMola(de, alvo, "smooth", (x) => { const n = noPasso(x); if (n !== ultimo) {
            ultimo = n;
            mudar(n);
        } }, { eps: passo / 20, aoFim: () => { pararImpulso.current = null; setAndando(false); if (ultimo !== alvo)
                mudar(alvo); mexeu?.(); onValueCommitted?.(alvo); } });
    });
    const aoApertar = () => {
        pararImpulso.current?.();
        pararImpulso.current = null;
        setAndando(false);
        setArrastando(true);
        const solta = () => { setArrastando(false); document.removeEventListener("pointerup", solta); document.removeEventListener("pointercancel", solta); };
        document.addEventListener("pointerup", solta);
        document.addEventListener("pointercancel", solta);
    };
    const rolar = !arrastando && !andando;
    return _jsxs(BaseSlider.Root, { ref: raiz, id: id, name: name, "aria-labelledby": idDoRotulo, "aria-disabled": disabled || undefined, value: atualV, defaultValue: undefined, onValueChange: (v) => mudar(v), onValueCommitted: (v) => { if (segurar.current) {
            segurar.current = false;
            return;
        } mexeu?.(); onValueCommitted?.(v); }, onPointerDown: aoApertar, min: min, max: max, step: step, largeStep: largeStep, orientation: orientation, disabled: disabled, format: format, locale: locale, className: cx("slider", elastico && "slider-elastic", className), children: [_jsx("div", { id: idDoRotulo, className: labelHidden ? "sr-only" : "slider-label", children: label }), showValue && _jsx(BaseSlider.Value, { className: "slider-output", children: (f) => { const t = f.join(" – "); return rolar ? _jsx(NumeroQueRola, { children: t }) : t; } }), _jsxs(BaseSlider.Control, { className: "slider-control", children: [_jsxs(BaseSlider.Track, { className: "slider-track", children: [_jsx(BaseSlider.Indicator, { className: "slider-fill" }), Array.from({ length: alcas }, (_, i) => _jsx(BaseSlider.Thumb, { index: i, className: "slider-thumb", getAriaLabel: thumbLabels ? () => thumbLabels[i] ?? "" : undefined, "aria-labelledby": thumbLabels ? undefined : idDoRotulo, children: !elastico && _jsx(BaseSlider.Value, { className: "slider-bubble", "aria-hidden": "true", children: (f) => f[i] ?? "" }) }, i))] }), elastico && _jsx(BaseSlider.Value, { className: "slider-tag", "aria-hidden": "true" })] })] });
}
const EIXOS_PADRAO = { hsb: ["saturation", "brightness"], hsl: ["saturation", "lightness"], rgb: ["red", "green"] };
export function ColorArea({ value, defaultValue, onValueChange, onValueCommitted, colorSpace, xChannel, yChannel, ...resto }) {
    const [cor, mudar] = useCor(value, defaultValue, onValueChange, onValueCommitted);
    const space = espacoDosCanais(colorSpace, ...[xChannel, yChannel].filter((c) => !!c));
    const [x, y] = [xChannel ?? EIXOS_PADRAO[space][0], yChannel ?? EIXOS_PADRAO[space][1]];
    return _jsx(AreaDeCor, { ...resto, cor: cor, onCor: mudar, space: space, x: x, y: y });
}
export function ColorField({ value, defaultValue, onValueChange, onValueCommitted, channel, colorSpace, swatch, size, variant, width, disabled, readOnly, required, name, placeholder, id, className, ...aria }) {
    const s = useAureaStrings();
    const doSeletor = React.useContext(CorDoSeletor);
    const [cor, mudar] = useCor(value === "" ? undefined : value, defaultValue, onValueChange, onValueCommitted);
    // Vazio: o valor "" de fora, ou sem valor nenhum e ainda não escrito (o campo da referência começa vazio).
    const [escrito, setEscrito] = React.useState(defaultValue !== undefined);
    const vazio = !doSeletor && (value !== undefined ? value === "" : !escrito);
    const [rascunho, setRascunho] = React.useState(null);
    const canal = channel;
    const space = canal ? spaceOf(canal, colorSpace) : "hsb";
    const faixa = canal ? channelRange(canal) : null;
    const v = canal ? getChannel(cor, canal, space) : 0;
    const mostrado = vazio ? "" : canal ? formatChannel(canal, v) : corToHex(cor);
    const confirmar = () => {
        if (rascunho === null)
            return;
        const t = rascunho.trim();
        setRascunho(null);
        if (t === "") {
            if (canal)
                return;
            setEscrito(false);
            onValueChange?.("");
            onValueCommitted?.("");
            return;
        }
        if (canal) {
            const n = Number(t.replace(/[°%\s]/g, "").replace(",", "."));
            if (!Number.isFinite(n))
                return;
            mudar(setChannel(cor, canal, canal === "alpha" && (n > 1 || /%/.test(t)) ? n / 100 : n, space), true);
            return;
        }
        const nova = parseColor(t);
        if (!nova)
            return;
        setEscrito(true);
        mudar(corDoTexto(t, cor), true);
    };
    const aoTeclar = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            confirmar();
            return;
        }
        if (!canal || !faixa || disabled || readOnly)
            return;
        const passo = e.key === "ArrowUp" ? faixa.step : e.key === "ArrowDown" ? -faixa.step : e.key === "PageUp" ? faixa.page : e.key === "PageDown" ? -faixa.page : 0;
        const alvo = e.key === "Home" ? faixa.min : e.key === "End" ? faixa.max : passo ? v + passo : null;
        if (alvo === null)
            return;
        e.preventDefault();
        setRascunho(null);
        mudar(setChannel(cor, canal, Math.round(alvo / faixa.step) * faixa.step, space), true);
    };
    const comAmostra = swatch ?? !canal;
    return _jsxs(InputGroup, { className: className, width: width, children: [comAmostra && _jsx(InputGroupAddon, { children: _jsx(ColorSwatch, { color: vazio ? "transparent" : corToHex(cor), size: "sm", "aria-hidden": "true" }) }), _jsx(Input, { id: id, size: size, variant: variant, value: rascunho ?? mostrado, placeholder: placeholder, disabled: disabled, readOnly: readOnly, required: required, spellCheck: false, autoComplete: "off", inputMode: canal ? "decimal" : undefined, role: canal ? "spinbutton" : undefined, "aria-valuenow": canal ? v : undefined, "aria-valuemin": faixa?.min, "aria-valuemax": faixa?.max, "aria-valuetext": canal ? `${formatChannel(canal, v)}, ${colorName(hsbToRgb(cor), s)}` : undefined, ...aria, onChange: (e) => setRascunho(e.target.value), onBlur: confirmar, onKeyDown: aoTeclar }), name && _jsx("input", { type: "hidden", name: name, value: vazio ? "" : corToHex(cor), disabled: disabled })] });
}
export function ColorPicker({ label, value, defaultValue, onValueChange, onValueCommitted, swatches, variant = "full", children, disabled, name, id, className, ...resto }) {
    // a frase de erro, mandada pelo `Field` com `name`; o `aria-invalid` fica de fora: pintaria o rótulo do campo
    const s = useAureaStrings();
    const portal = usePortalContainer();
    const idGrupo = React.useId();
    const [cor, mudar] = useCor(value, defaultValue, onValueChange, onValueCommitted);
    const hex = corToHex(cor), nome = colorName(hsbToRgb(cor), s);
    const amostras = swatches?.map((o) => {
        const op = typeof o === "string" ? { color: o } : o;
        const c = parseColor(op.color);
        return { color: op.color, label: op.label ?? (c ? colorName(hsbToRgb(c), s) : op.color) };
    });
    const escolhida = amostras?.find((o) => { const c = parseColor(o.color); return c !== null && corToHex(c) === hex; })?.color ?? "";
    const contexto = React.useMemo(() => ({ cor, mudar }), [cor, mudar]);
    // O seletor escuta o teclado e o ponteiro desde que MONTA: a área só monta ao abrir, DEPOIS do clique que abriu, e
    // a primeira abertura com o mouse acendia o anel (medido na bancada em 14/10/2026; o teste abria pelo teclado antes).
    React.useEffect(ouvirModalidade, []);
    // A JANELA CRESCE DA AMOSTRA (o lote 148, o kit): ao abrir, ela se revela por um recorte que nasce no gatilho, com a mola
    // suave. Com menos movimento, abre como sempre.
    // A janela só existe depois de o motor montá-la (um desenho depois de abrir): quem começa o recorte é o `ref` dela, quando
    // ela entra na página (e o que ele devolve desfaz, quando ela sai).
    const gatilho = React.useRef(null);
    const janela = React.useCallback((el) => el ? crescerDoGatilho(el, gatilho.current) : undefined, []);
    // O foco fica PRESO na janela (`trap-focus`), como na referência: com quatro peças dentro, o Tab que saía depois
    // do código fechava a janela (medido no navegador). O motor pede um botão de fechar dentro, para o leitor de tela
    // por toque sair; ele fica invisível e fora do Tab — quem usa teclado tem o Esc, e o foco nunca some na tela.
    return _jsxs(BasePopover.Root, { modal: "trap-focus", children: [_jsxs(BasePopover.Trigger, { ref: gatilho, disabled: disabled, id: id, "aria-label": `${label}, ${nome}`, "aria-describedby": resto["aria-describedby"], className: cx("color-picker-trigger", className), children: [_jsx(ColorSwatch, { color: hex, "aria-hidden": "true" }), _jsx("span", { children: label })] }), name && _jsx("input", { type: "hidden", name: name, value: hex, disabled: disabled }), _jsx(BasePopover.Portal, { container: portal, children: _jsx(BasePopover.Positioner, { className: "positioner", side: "bottom", align: "start", sideOffset: 6, children: _jsxs(BasePopover.Popup, { ref: janela, className: "popover color-picker-popover", "aria-label": label, children: [_jsx(CorDoSeletor.Provider, { value: contexto, children: children ?? _jsxs(_Fragment, { children: [variant !== "swatches" && _jsxs(_Fragment, { children: [_jsx(AreaDeCor, { cor: cor, onCor: mudar, space: "hsb", x: "saturation", y: "brightness", "aria-label": label }), _jsx(TrilhaDeCor, { cor: cor, onCor: mudar, channel: "hue", label: s.colorChannel.hue, labelHidden: true, showValue: false })] }), amostras && _jsx(ColorSwatch, { options: amostras, name: `${idGrupo}-amostras`, label: s.colorSwatches, value: escolhida, onChange: (e) => mudar(corDoTexto(e.target.value, cor), true) }), _jsx(ColorField, { "aria-label": s.colorHex })] }) }), _jsx(BasePopover.Close, { className: "sr-only", tabIndex: -1, children: s.close })] }) }) })] });
}
// OTPField (Lote 1 do BUILDING.md). Um campo por dígito, com o comportamento que ninguém acerta
// à mão: colar o código inteiro distribui pelos campos, Backspace volta um, e o
// `autocomplete="one-time-code"` deixa o iOS oferecer o código do SMS. Tudo do motor.
// Uma referência resolve isto com um pacote npm separado; aqui não entra dependência nova —
// o `@base-ui/react`, que já é a única dependência de runtime da biblioteca, tem `otp-field`.
// `length` é obrigatório de propósito: sem ele o campo não sabe quando está completo.
// CADA caixa leva nome próprio, e não só o grupo. O `catalog-sweep` pegou isto no primeiro
// lote: com `aria-label` só na raiz, o axe acusou `label` em todas as seis — seis campos de
// formulário anônimos. Um leitor de tela anunciaria "editar texto" seis vezes seguidas sem
// dizer qual é qual. O grupo continua nomeado (`role="group"`), que é o que diz para que serve
// o código; o nome de cada caixa é o que diz onde você está.
// 15/10/2026 (o Victor: "A, B, C, pode"), como o campo de código da referência: `groupSize` põe o TRACINHO a cada N
// caixas (o 3 + 3 da vitrine dela; o `Separator` do motor, de 6 × 2), e `variant="secondary"` dá às caixas o fundo
// neutro do `Input` secundário. Sem os dois, a marcação é a de antes.
export function OTPField({ length, value, defaultValue, onValueChange, mask, disabled, required, label, id, className, groupSize, variant, "aria-invalid": invalido, "aria-labelledby": rotuladoPor, "aria-describedby": descritoPor }) {
    const s = useAureaStrings();
    // o id de cada casa: a ligação soma o rótulo de fora ao "Digit n" da própria casa (o `aria-labelledby` lê o `aria-label`
    // de quem ele aponta, e o campo pode apontar para si mesmo)
    const idCasa = React.useId();
    // o lote 135: a letra sobe do borrão na casa dela, colar entra em onda, e o erro que aparece balança a fila uma vez
    const raiz = React.useRef(null);
    const [atual, setAtual] = React.useState(value ?? defaultValue ?? "");
    useCasasComVida(raiz, value ?? atual, mask, invalido === true || invalido === "true");
    // o lote 147: o anel do foco desliza de uma casa para a outra
    useAnelQueDesliza(raiz);
    return _jsx(BaseOTPField.Root, { ref: raiz, id: id, length: length, value: value, defaultValue: defaultValue, onValueChange: (v) => { setAtual(v); onValueChange?.(v); }, mask: mask, disabled: disabled, required: required, role: "group", "aria-label": label, className: cx("otp-field", className), children: Array.from({ length }, (_, i) => _jsxs(React.Fragment, { children: [_jsx(BaseOTPField.Input, { render: _jsx("input", { id: `${idCasa}-${i}`, "aria-label": `${s.otpDigit} ${i + 1}`, "aria-labelledby": rotuladoPor ? `${rotuladoPor} ${idCasa}-${i}` : undefined, "aria-describedby": descritoPor, "aria-invalid": invalido }), className: cx("input otp-slot", variant === "secondary" && "input-secondary") }), groupSize && groupSize > 0 && (i + 1) % groupSize === 0 && i < length - 1 ? _jsx(BaseOTPField.Separator, { className: "otp-separator" }) : null] }, i)) });
}
export function SegmentedControl({ items, value, onChange, label, fullWidth, size = "md", selectedStyle, wrap, orientation = "horizontal", justify = "start", disabled, className }) {
    const s = useAureaStrings();
    // S-04 (05/11/2026): o escolhido DESLIZA de um segmento ao outro, em vez de pular (`useDeslize`, no `internal`). Só na
    // escolha: com `href` a troca é de página, e a página nova já nasce com o escolhido no lugar.
    const fila = React.useRef(null);
    useDeslize(fila, ".active", value);
    const classe = cx("segmented", fullWidth && "segmented-full", size === "sm" && "segmented-sm", size === "lg" && "segmented-lg", size === "xl" && "segmented-xl", size === "2xl" && "segmented-2xl", wrap && orientation !== "vertical" && "segmented-wrap", orientation === "vertical" && "segmented-vertical", !fullWidth && justify !== "start" && `segmented-justify-${justify}`, className);
    const selo = (i) => {
        if (i.badge == null)
            return null;
        const texto = i.value === value ? i.selectedBadge ?? i.badge : i.badge;
        // o rolo é o do selo (o `SeloQueTroca` com `rola`: o número do `KPI`, e a largura que acompanha)
        return _jsx(Badge, { size: "sm", variant: i.value === value ? "success" : "neutral", className: "segmented-badge", children: i.rollingBadge ? _jsx(SeloQueTroca, { rola: true, children: texto }) : texto });
    };
    const miolo = (i) => i.icon || i.badge != null ? _jsxs(_Fragment, { children: [i.icon && _jsx(Icon, { name: i.icon, weight: i.value === value ? "fill" : "regular" }), i.label, selo(i)] }) : i.label;
    if (items.length > 0 && items.every(i => i.href != null))
        return _jsx("nav", { className: classe, "data-segment-style": selectedStyle, "aria-label": label ?? s.optionsLabel, children: items.map(i => i.disabled || disabled ? _jsx("button", { type: "button", "aria-disabled": "true", children: miolo(i) }, i.value) : _jsx("a", { href: i.href, className: i.value === value ? "active" : undefined, "aria-current": i.value === value ? "page" : undefined, children: miolo(i) }, i.value)) });
    return _jsx(BaseRadioGroup, { ref: fila, className: classe, "data-segment-style": selectedStyle, "aria-label": label ?? s.optionsLabel, "aria-orientation": orientation === "vertical" ? "vertical" : undefined, value: value, disabled: disabled, onValueChange: v => onChange?.(String(v)), children: items.map(i => _jsx(BaseRadio.Root, { value: i.value, className: i.value === value ? "active" : undefined, disabled: i.disabled, nativeButton: true, render: _jsx("button", { type: "button" }), children: miolo(i) }, i.value)) });
}
const ehAgrupado = (items) => items != null && items.length > 0 && typeof items[0] === "object" && items[0] != null && "items" in items[0];
// UM renderizador e UMA lista para os dois combobox: duas cópias da mesma árvore é como a
// segunda fica para trás na mudança seguinte.
// A COLUNA DO CHECK EXISTE SEMPRE (A-01, 23/09/2026). O `ItemIndicator` do Base UI não põe
// NADA no DOM quando o item não está escolhido; com um filho só, o texto caía na primeira coluna
// da grade — a de 16px — e quebrava em duas ou três linhas. O invólucro fica montado sempre, como
// o `.menu-mark` do `Menu` já faz, e o indicador aparece e some DENTRO dele.
// Com `description`, o item é o do menu com explicação (`overlays.tsx`): o nome e a explicação em `.menu-item-text`, o nome
// ligado por `aria-labelledby` e a explicação por `aria-describedby` — sem isso o nome da opção seria as duas linhas coladas.
// O DESATIVADO NÃO REAGE AO MOUSE (o mesmo conserto do item da `CommandPalette`, lote 117): o motor acende o item que o
// mouse cruza (o `onMouseMove` da navegação da lista), também o desativado, e o fundo do acendido aparecia. O item desativado
// impede esse passo do motor (`preventBaseUIHandler`, o caminho que o próprio motor oferece). O teclado continua chegando
// nele, e ele não se escolhe.
const semRealceDoMouse = (e) => e.preventBaseUIHandler?.();
function ComboboxItemComDescricao({ item }) {
    const id = React.useId();
    return _jsxs(BaseCombobox.Item, { value: item, disabled: item.disabled, onMouseMove: item.disabled ? semRealceDoMouse : undefined, className: "menu-item combobox-item", "aria-labelledby": `${id}-l`, "aria-describedby": `${id}-d`, children: [_jsx("span", { className: "combobox-check", "aria-hidden": "true", children: _jsx(BaseCombobox.ItemIndicator, { children: _jsx(Icon, { name: "check", size: "sm" }) }) }), _jsxs("span", { className: "menu-item-text", children: [_jsx("span", { id: `${id}-l`, children: item.label }), _jsx("span", { id: `${id}-d`, className: "menu-item-description", children: item.description })] })] });
}
const renderComboboxItem = (item) => item.description != null && item.description !== ""
    ? _jsx(ComboboxItemComDescricao, { item: item }, item.value)
    : _jsxs(BaseCombobox.Item, { value: item, disabled: item.disabled, onMouseMove: item.disabled ? semRealceDoMouse : undefined, className: "menu-item combobox-item", children: [_jsx("span", { className: "combobox-check", "aria-hidden": "true", children: _jsx(BaseCombobox.ItemIndicator, { children: _jsx(Icon, { name: "check", size: "sm" }) }) }), _jsx("span", { children: item.label })] }, item.value);
const listaCombobox = (items) => _jsx(BaseCombobox.List, { children: ehAgrupado(items)
        ? (group) => _jsxs(BaseCombobox.Group, { items: group.items, className: "combobox-section", children: [_jsx(BaseCombobox.GroupLabel, { className: "combobox-group-label", children: group.label }), _jsx(BaseCombobox.Collection, { children: renderComboboxItem })] }, group.label)
        : renderComboboxItem });
// A LISTA COM VIDA (o lote 140, o 1.0-G): a lista do `Combobox` e do `MultiCombobox` usa o que o menu ganhou no lote 137 —
// a marca `data-menu-vida` (a lista cresce de perto do campo com a mola e as opções entram uma depois da outra) e o fundo
// que desliza de opção em opção com o mouse (`useDestaqueQueDesliza`; pelo teclado, pula). E mais duas, só da lista: a
// altura acompanha o filtro com a mola suave (`useAlturaComMola`, pela chave do texto digitado), e o visto da opção que
// passa a escolhida se desenha. O fim da lista (`onEndReached`) mora aqui também: a lista é quem rola.
// A antecedência do fim é a do nativo (`ANTECEDENCIA_DE_PAGINA` do `busca.tsx`, 0,5): meia altura visível antes do fim.
const FIM_DA_LISTA = 0.5;
function PopupDoCombobox({ texto, quantos, carregando, onEndReached, children }) {
    const ref = React.useRef(null);
    // a altura anda quando o filtro muda, e também quando a resposta da busca do app chega (a lista e o "carregando" mudam)
    useDestaqueQueDesliza(ref);
    useDestaqueAcompanhaALargura(ref);
    useVistoQueSeDesenha(ref, ".combobox-check > *");
    useAlturaComMola(ref, `${texto}|${quantos}|${carregando ? 1 : 0}`);
    // avisa uma vez por fim: só volta a avisar quando a lista cresceu (a página nova chegou)
    const avisado = React.useRef(-1);
    const conferirFim = React.useCallback(() => {
        const el = ref.current;
        if (!el || !onEndReached || carregando)
            return; // enquanto a busca do app não volta, não pede a próxima página
        if (el.scrollHeight - el.scrollTop - el.clientHeight > el.clientHeight * FIM_DA_LISTA || avisado.current === el.scrollHeight)
            return;
        avisado.current = el.scrollHeight;
        onEndReached();
    }, [onEndReached, carregando]);
    // como o `FlatList` do nativo: a lista que não enche a altura também chegou ao fim
    React.useLayoutEffect(() => { if (quantos > 0)
        conferirFim(); }, [quantos, conferirFim]);
    return _jsx(BaseCombobox.Popup, { ref: ref, className: "menu combobox-popup", "data-menu-vida": "", onScroll: onEndReached ? conferirFim : undefined, children: children });
}
const quantasOpcoes = (items) => ehAgrupado(items) ? items.reduce((n, g) => n + g.items.length, 0) : items.length;
// A OPÇÃO SE RECONHECE PELO `value`, e não pelo objeto (item 9 da verificação de 27/12/2026): a lista recriada a cada
// desenho, a resposta da busca e a escolha salva são objetos novos da MESMA opção. Sem isto nada aparecia marcado e, no
// `MultiCombobox`, clicar duas vezes punha duas etiquetas iguais.
const mesmaOpcao = (opcao, escolhida) => opcao.value === escolhida.value;
// E a escolha escrita na própria linha (`value={{value,label}}`) é um objeto novo a cada desenho, que o motor lia como
// troca: o texto que a pessoa digitava na busca voltava ao rótulo. Enquanto o conteúdo for o mesmo, vale o objeto de
// antes. No `Combobox`, depois de a pessoa escolher ou limpar pelo "x" (`vez`), vale o que o app mandar, para o que ele
// recusou voltar à tela; esvaziar o campo digitando não conta, ou a resposta da busca apagava o que se digita em seguida.
const mesmoConteudo = (a, b) => Object.is(a, b) || (!!a && !!b && typeof a === "object" && typeof b === "object"
    && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => Object.is(a[k], b[k])));
function useMesmaEscolha(valor, vez = 0) {
    const [guardada, setGuardada] = React.useState(() => ({ valor, vez }));
    const igual = guardada.vez === vez && (Array.isArray(valor) && Array.isArray(guardada.valor)
        ? valor.length === guardada.valor.length && valor.every((v, i) => mesmoConteudo(v, guardada.valor[i]))
        : mesmoConteudo(valor, guardada.valor));
    if (igual)
        return guardada.valor;
    setGuardada({ valor, vez });
    return valor;
}
// O NOME DO CAMPO COM A LISTA ABERTA: o motor põe `aria-hidden` em tudo o que está fora dela, também no `<label for>`, e o
// campo ficava sem nome. O `aria-labelledby` vale mesmo apontando para o escondido. O nome que o app deu continua ganhando,
// e sem nada a apontar o atributo nem vai (um `undefined` escrito apagaria o que o motor liga).
const nomeDoCampo = (deFora, aria, doRotulo) => {
    const ids = deFora ?? (aria ? undefined : doRotulo);
    return ids ? { "aria-labelledby": ids } : null;
};
// `aria-describedby` e `aria-invalid` são explícitos e não caem em `...props` por acidente: este
// componente destrincha uma lista fixa, então o que não está aqui é DESCARTADO em silêncio — e era
// exatamente isso que fazia o `Field` não alcançar o input do Combobox (AUD-0001, 12/08/2026).
// Vão para o `Input`, que é o nó focal: no contêiner eles não seriam anunciados.
// `disabled` vai na ROOT, não no Input: `Input`, `Trigger`, `Clear` e `ChipRemove` leem todos o
// mesmo `selectors.disabled` do store do Base UI (@base-ui/react 1.6.0). Desabilitar o Input
// deixaria os dois botões vivos — abrir a lista de um campo desabilitado é o defeito, não o texto.
export function Combobox({ items, value, defaultValue, onValueChange, name, required, placeholder, label, empty, disabled, size, id, className, "aria-describedby": descrito, "aria-invalid": invalido, "aria-label": rotulo, "aria-labelledby": rotuladoPor, onSearchChange, searchDelay = 250, loading, onEndReached, searchPlaceholder, clearable = true }) {
    const s = useAureaStrings();
    const portal = usePortalContainer();
    const autoId = React.useId();
    const inputId = id ?? autoId;
    const idDoRotulo = label ? `${autoId}-rotulo` : undefined;
    const vez = React.useRef(0);
    const escolhida = useMesmaEscolha(value, vez.current);
    const campo = React.useRef(null);
    const [texto, setTexto] = React.useState("");
    const [aberto, setAberto] = React.useState(false);
    // A ESPERA da busca (a mesma do nativo): o relógio é limpo à letra seguinte e ao desmontar — sem isso, sair da tela com
    // uma busca pendente chamaria o app depois.
    const relogio = React.useRef(null);
    const busca = React.useRef(onSearchChange);
    busca.current = onSearchChange;
    React.useEffect(() => () => { if (relogio.current != null)
        clearTimeout(relogio.current); }, []);
    const aoDigitar = (v, d) => {
        setTexto(v);
        // só o que a PESSOA escreveu (digitar, colar, apagar); escolher uma opção também troca o texto, e isso não é busca
        if (!busca.current || !d.reason.startsWith("input-") || d.reason === "input-blur")
            return;
        if (relogio.current != null)
            clearTimeout(relogio.current);
        if (searchDelay <= 0) {
            busca.current(v);
            return;
        }
        relogio.current = setTimeout(() => { relogio.current = null; busca.current?.(v); }, searchDelay);
    };
    // O lote 140: o escolhido sobe ao campo, saindo do borrão (só quando a pessoa escolhe uma opção).
    const mexeu = React.useContext(MudouNaTela);
    const aoEscolher = (v, d) => {
        if (v && d.reason === "item-press")
            subirAoCampo(campo.current, v.label);
        if (d.reason !== "input-clear")
            vez.current++;
        mexeu?.();
        onValueChange?.(v);
    };
    return _jsxs(BaseCombobox.Root, { items: items, value: escolhida, defaultValue: defaultValue, onValueChange: aoEscolher, name: name, required: required, disabled: disabled, itemToStringLabel: (i) => i.label, itemToStringValue: (i) => i.value, isItemEqualToValue: mesmaOpcao, filter: onSearchChange ? null : undefined, onInputValueChange: aoDigitar, onOpenChange: (o) => setAberto(o), children: [_jsxs("div", { className: cx("field", className), children: [label && _jsx("label", { className: "label", id: idDoRotulo, htmlFor: inputId, children: label }), _jsxs(BaseCombobox.InputGroup, { className: "combobox-group", children: [_jsx(BaseCombobox.Input, { ref: campo, id: inputId, placeholder: aberto && searchPlaceholder != null ? searchPlaceholder : placeholder, className: cx("input", peleDoEixo("input", size)), "aria-describedby": descrito, "aria-invalid": invalido, "aria-label": rotulo, ...nomeDoCampo(rotuladoPor, rotulo, idDoRotulo) }), _jsxs("span", { className: "combobox-actions", children: [clearable && _jsx(BaseCombobox.Clear, { render: _jsx(IconButton, { variant: "ghost", size: "sm", icon: "x", label: s.comboboxClear, className: "combobox-clear" }) }), _jsx(BaseCombobox.Trigger, { render: _jsx(IconButton, { variant: "ghost", size: "sm", icon: "caret-down", label: s.comboboxOpen }) })] })] })] }), _jsx(BaseCombobox.Portal, { container: portal, children: _jsx(BaseCombobox.Positioner, { className: "positioner", sideOffset: 6, children: _jsxs(PopupDoCombobox, { texto: texto, quantos: quantasOpcoes(items), carregando: loading, onEndReached: onEndReached, children: [_jsx(BaseCombobox.Empty, { className: "combobox-empty", children: loading ? s.comboboxLoading : (empty ?? s.comboboxEmpty) }), loading && quantasOpcoes(items) > 0 && _jsx("div", { className: "combobox-empty", role: "status", children: s.comboboxLoading }), listaCombobox(items)] }) }) })] });
}
// MultiCombobox (Fase 4): multi-seleção com chips, opções agrupadas e filtro
// externo (async). Reusa .combobox-popup/-item/-empty do básico.
// - Agrupar: passar ComboboxOptGroup[] em items (label + items). Detecção pela
//   presença de .items no 1º elemento — não misturar plano com agrupado.
// - Async: passar onInputChange; o filtro interno do Base UI desliga
//   (filter={null}) e o consumidor troca os items conforme a busca retorna.
//   loading só troca o texto do vazio para não piscar "Nenhum resultado".
// O lote 140: a etiqueta nova cresce de 0,9 saindo do borrão e as que ficam deslizam (a fila do lote 139, `useFilaQueAnda`).
// Mora num filho de render (dentro do `Combobox.Value`) para ler as posições de antes no mesmo desenho em que as etiquetas
// mudam. Não desenha nada.
const ENTRADA_DA_ETIQUETA = [{ scale: ".9", opacity: 0, filter: "blur(5px)" }, { scale: "1", opacity: 1, filter: "blur(0)" }];
function FilaDeEtiquetas({ raiz, chave }) { useFilaQueAnda(raiz, chave, ENTRADA_DA_ETIQUETA); return null; }
export function MultiCombobox({ items, value, defaultValue, onValueChange, name, required, onInputChange, loading, placeholder, label, empty, disabled, id, className, "aria-describedby": descrito, "aria-invalid": invalido, "aria-label": rotulo, "aria-labelledby": rotuladoPor }) {
    const s = useAureaStrings();
    const portal = usePortalContainer();
    const autoId = React.useId();
    const inputId = id ?? autoId;
    const idDoRotulo = label ? `${autoId}-rotulo` : undefined;
    const escolhidas = useMesmaEscolha(value);
    const [texto, setTexto] = React.useState("");
    const [aberta, setAberta] = React.useState(false);
    const campo = React.useRef(null);
    const etiquetas = React.useRef(null);
    const mexeu = React.useContext(MudouNaTela);
    // Esc com a lista FECHADA: o motor apagaria todas as escolhas (no seletor de colunas da `DataGrid`, o segundo Esc
    // escondia todas). Aqui não se apaga, e a tecla segue para quem está em volta (o `Dialog` fecha). Com a lista aberta o
    // Esc nem passa por aqui: ele só a fecha.
    const aoEscolher = (v, d) => {
        if (d.reason === "escape-key") {
            d.cancel();
            d.allowPropagation();
            return;
        }
        mexeu?.();
        onValueChange?.(v);
    };
    // O TEXTO DA ETIQUETA ABRE A LISTA. O motor procura em volta um ancestral com `tabindex` e, achando o painel das `Tabs`,
    // a `Table` ou a célula da `DataGrid`, toma o clique por de outro controle — e nada acontecia. Só a etiqueta é tratada
    // aqui; o "x" dela, o campo, o resto da caixa e o botão direito continuam do motor.
    const apertarEtiqueta = (e) => {
        const alvo = e.target;
        if (e.button !== 0 || alvo === e.currentTarget || alvo.closest("button,input"))
            return;
        e.preventBaseUIHandler();
        e.preventDefault();
        if (disabled)
            return;
        campo.current?.focus({ preventScroll: true });
        setAberta(true);
    };
    return _jsxs(BaseCombobox.Root, { multiple: true, items: items, value: escolhidas, defaultValue: defaultValue, onValueChange: aoEscolher, open: aberta, onOpenChange: (o) => setAberta(o), name: name, required: required, disabled: disabled, itemToStringLabel: (i) => i.label, itemToStringValue: (i) => i.value, isItemEqualToValue: mesmaOpcao, filter: onInputChange ? null : undefined, onInputValueChange: (v, d) => { setTexto(v); if (onInputChange && d.reason !== "item-press")
            onInputChange(v); }, children: [_jsxs("div", { className: cx("field", className), children: [label && _jsx("label", { className: "label", id: idDoRotulo, htmlFor: inputId, children: label }), _jsxs(BaseCombobox.InputGroup, { className: "combobox-multi", children: [_jsx(BaseCombobox.Chips, { ref: etiquetas, className: "combobox-chips", onMouseDown: apertarEtiqueta, children: _jsx(BaseCombobox.Value, { children: (selected) => _jsxs(_Fragment, { children: [_jsx(FilaDeEtiquetas, { raiz: etiquetas, chave: selected.map((i) => i.value).join("\u0000") }), selected.map((item) => _jsxs(BaseCombobox.Chip, { "data-fila": item.value, className: "combobox-chip", children: [item.label, _jsx(BaseCombobox.ChipRemove, { className: "combobox-chip-remove", "aria-label": `${s.comboboxRemove} ${item.label}`, children: _jsx(Icon, { name: "x", size: "sm" }) })] }, item.value)), _jsx(BaseCombobox.Input, { ref: campo, id: inputId, placeholder: selected.length ? undefined : placeholder, className: "combobox-chip-input", "aria-describedby": descrito, "aria-invalid": invalido, "aria-label": rotulo, ...nomeDoCampo(rotuladoPor, rotulo, idDoRotulo) })] }) }) }), _jsxs("span", { className: "combobox-actions", children: [_jsx(BaseCombobox.Clear, { render: _jsx(IconButton, { variant: "ghost", size: "sm", icon: "x", label: s.comboboxClear, className: "combobox-clear" }) }), _jsx(BaseCombobox.Trigger, { render: _jsx(IconButton, { variant: "ghost", size: "sm", icon: "caret-down", label: s.comboboxOpen }) })] })] })] }), _jsx(BaseCombobox.Portal, { container: portal, children: _jsx(BaseCombobox.Positioner, { className: "positioner", sideOffset: 6, children: _jsxs(PopupDoCombobox, { texto: texto, quantos: quantasOpcoes(items), children: [_jsx(BaseCombobox.Empty, { className: "combobox-empty", children: loading ? s.comboboxLoading : (empty ?? s.comboboxEmpty) }), listaCombobox(items)] }) }) })] });
}
const ehGrupoDoSelect = (i) => typeof i === "object" && i != null && "items" in i;
// Lê `<option>`/`<optgroup>` como o navegador lê: `value` ausente vale o TEXTO da opção.
function opcoesDosFilhos(children) {
    const lista = [];
    React.Children.forEach(children, filho => {
        if (!React.isValidElement(filho))
            return;
        const pr = filho.props;
        if (filho.type === "option")
            lista.push({ value: String(pr.value ?? React.Children.toArray(pr.children).join("")), label: pr.children, disabled: pr.disabled });
        else if (filho.type === "optgroup")
            lista.push({ label: pr.label, items: opcoesDosFilhos(pr.children) });
        else if (filho.type === React.Fragment)
            lista.push(...opcoesDosFilhos(pr.children));
    });
    return lista;
}
// A LISTA DO `Select` COM VIDA (o lote 140): a mesma da lista do `Combobox`, sem o filtro.
function PopupDoSelect({ children }) {
    const ref = React.useRef(null);
    useDestaqueQueDesliza(ref);
    useDestaqueAcompanhaALargura(ref);
    useVistoQueSeDesenha(ref, ".combobox-check > *");
    return _jsx(BaseSelect.Popup, { ref: ref, className: "menu combobox-popup", "data-menu-vida": "", children: children });
}
const itemDoSelect = (o) => _jsxs(BaseSelect.Item, { value: o.value, disabled: o.disabled, className: "menu-item combobox-item", children: [_jsx("span", { className: "combobox-check", "aria-hidden": "true", children: _jsx(BaseSelect.ItemIndicator, { children: _jsx(Icon, { name: "check", size: "sm" }) }) }), _jsx(BaseSelect.ItemText, { children: o.label })] }, o.value);
export const Select = forwardRef(function Select({ items, children, value, defaultValue, onChange, onValueChange, placeholder, name, required, disabled, size, chevron, className, ...props }, ref) {
    const portal = usePortalContainer();
    const lista = items ?? opcoesDosFilhos(children);
    const planas = lista.flatMap(i => ehGrupoDoSelect(i) ? i.items : [i]);
    const inicial = value === undefined && defaultValue === undefined && placeholder === undefined ? planas.find(o => !o.disabled)?.value : defaultValue;
    // O lote 140: o nome novo chega no gatilho — de baixo se a opção vem DEPOIS da de antes, de cima se vem antes.
    const [interno, setInterno] = React.useState(inicial);
    const nome = React.useRef(null);
    useValorQueChega(nome, value !== undefined ? value : interno, planas.map(o => o.value));
    const mexeu = React.useContext(MudouNaTela);
    const mudar = (v) => {
        setInterno(v);
        const valor = v ?? "";
        mexeu?.();
        onValueChange?.(valor);
        onChange?.({ target: { value: valor, name }, currentTarget: { value: valor, name } });
    };
    return _jsxs(BaseSelect.Root, { items: planas.map(o => ({ value: o.value, label: o.label })), ...(value !== undefined ? { value } : { defaultValue: inicial }), onValueChange: v => mudar(v), name: name, required: required, disabled: disabled, children: [_jsxs(BaseSelect.Trigger, { ref: ref, className: cx("select", "select-trigger", peleDoEixo("select", size), chevron !== undefined && "select-chevron-own", className), ...props, children: [_jsx(BaseSelect.Value, { ref: nome, placeholder: placeholder, className: "select-value" }), chevron && _jsx(Icon, { name: chevron, size: "sm", className: "select-chevron" })] }), _jsx(BaseSelect.Portal, { container: portal, children: _jsx(BaseSelect.Positioner, { className: "positioner", sideOffset: 6, alignItemWithTrigger: false, children: _jsx(PopupDoSelect, { children: _jsx(BaseSelect.List, { children: lista.map((i, n) => ehGrupoDoSelect(i)
                                ? _jsxs(BaseSelect.Group, { className: "combobox-section", children: [_jsx(BaseSelect.GroupLabel, { className: "combobox-group-label", children: i.label }), i.items.map(itemDoSelect)] }, n)
                                : itemDoSelect(i)) }) }) }) })] });
});
export function BlockEditor({ blocks, onReorder, onRemove, label, className, ...props }) {
    const s = useAureaStrings();
    const bid = React.useId();
    const n = blocks.length;
    // O protocolo de arrasto acessível é o MESMO da `SortableList` — extraído para o `internal` em
    // vez de copiado, porque duas cópias garantem que a próxima correção entre em uma só.
    const r = useReorder({ count: n, order: blocks, onReorder,
        rowSelector: ".block-item", handleSelector: ".block-handle" });
    return _jsxs(_Fragment, { children: [_jsx("ol", { ref: r.ref, className: cx("block-editor", className), "aria-label": label ?? s.blockEditorLabel, ...props, children: blocks.map((b, i) => {
                    const kid = `${bid}k${i}`, hid = `${bid}h${i}`, rid = `${bid}r${i}`;
                    return _jsxs("li", { className: "block-item", "data-grabbed": r.grabbed === i || undefined, children: [_jsxs("div", { className: "block-rail", children: [_jsxs("button", { type: "button", id: hid, className: "block-handle", "aria-labelledby": `${hid} ${kid}`, "aria-describedby": `${bid}ajuda`, "aria-pressed": r.grabbed === i, onKeyDown: e => r.onHandleKeyDown(e, i), onPointerDown: e => r.onHandlePointerDown(e, i), onPointerMove: r.onPointerMove, onPointerUp: r.onPointerUp, onPointerCancel: r.onPointerUp, children: [_jsx(Icon, { name: "dots-six" }), _jsx("span", { className: "sr-only", children: s.sortableHandle })] }), onRemove && _jsxs("button", { type: "button", id: rid, className: "block-remove", "aria-labelledby": `${rid} ${kid}`, onClick: () => onRemove(i), children: [_jsx(Icon, { name: "trash" }), _jsx("span", { className: "sr-only", children: s.blockRemove })] })] }), _jsx("div", { className: "block-body", children: b.children }), _jsxs("span", { id: kid, className: "sr-only", children: [b.kind ?? s.blockLabel, " ", i + 1, " ", s.positionOf, " ", n] })] }, b.id);
                }) }), _jsx("span", { id: `${bid}ajuda`, className: "sr-only", children: s.sortableHelp }), _jsx("div", { role: "status", "aria-live": "polite", className: "sr-only", children: r.announcement })] });
}
export function PasswordField({ className, size, defaultVisible = false, visible, onVisibleChange, id, leading, disabled, ...props }) {
    const s = useAureaStrings();
    const [interno, setInterno] = React.useState(defaultVisible);
    const visivel = visible ?? interno;
    const trocar = () => { const novo = !visivel; if (visible === undefined)
        setInterno(novo); onVisibleChange?.(novo); };
    const auto = React.useId();
    const campoId = id ?? auto;
    // O lote 147: a cada troca (depois de a pessoa tocar no olho, nunca ao carregar), o texto do campo aparece do borrão —
    // de 0,35 e um borrão de `--space-05`, no tempo de quem abre. O fundo é do grupo: só a letra se mexe.
    const campo = React.useRef(null);
    const eraVisivel = React.useRef(visivel);
    React.useLayoutEffect(() => {
        const era = eraVisivel.current;
        eraVisivel.current = visivel;
        const el = campo.current;
        if (era === visivel || !podeAnimar(el))
            return;
        const tempo = tempoDaFolha(el, "base", "emphasized");
        if (!tempo)
            return;
        const a = el.animate([{ opacity: .35, filter: "blur(var(--space-05))" }, { opacity: 1, filter: "blur(0)" }], tempo);
        return () => a.cancel();
    }, [visivel]);
    const { ref: refDeFora, ...resto } = props;
    const ligar = comRef(el => { campo.current = el; }, refDeFora);
    return _jsxs(InputGroup, { className: className, children: [leading != null && _jsx(InputGroupAddon, { children: leading }), _jsx(Input, { id: campoId, type: visivel ? "text" : "password", className: peleDoEixo("input", size) || undefined, autoComplete: "current-password", disabled: disabled, ...resto, ref: ligar }), _jsx(InputGroupAddon, { side: "end", layout: "inline", "data-password-visible": visivel || undefined, children: _jsx(IconButton, { variant: "ghost", size: valorBase(size) === "lg" ? "md" : "sm", 
                    // o lote 135: o MESMO olho, e o risco que se desenha por cima quando a senha fica à vista (era trocar o
                    // `eye` pelo `eye-slash`). O olho fica indisponível com o campo (antes ele continuava apertável).
                    icon: OLHO_COM_RISCO, label: visivel ? s.passwordHide : s.passwordShow, "aria-controls": campoId, onClick: trocar, disabled: disabled }) })] });
}
