"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { flushSync } from "react-dom";
import React, { forwardRef } from "react";
import { juntarToque, valorBase, peleDoEixo } from "./pure.js";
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
import { Textarea, Checkbox, Radio, Switch, Range, InputGroup, InputGroupAddon, ColorSwatch, Kbd, Badge, Stack, Cluster, Grid, Container, Card } from "./markup.js";
import { Icon } from "./system.js";
import { IconButton, Toggle } from "./actions.js";
import { useDestaqueQueDesliza, useAlturaComMola, useValorQueChega, useVistoQueSeDesenha, subirAoCampo, useDestaqueAcompanhaALargura } from "./vida-client.js";
import { SeloQueTroca } from "./vida-conteudo-client.js";
import { useDestaqueDoRadio, crescerDoGatilho, useSaltoComMola, useForcaNoLimite, useImpulso, useLarguraComMola } from "./vida-client.js";
import { AlcaDeReordenar } from "./alca-de-reordenar.js";
const no01 = (n) => Math.min(1, Math.max(0, n));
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
function corDoTexto(texto, anterior) {
    const nova = texto ? parseColor(texto) : null;
    if (!nova)
        return anterior ?? { h: 0, s: 0, b: 1, a: 1 };
    if (anterior && (nova.s === 0 || nova.b === 0) && !/^\s*hs[lb]/i.test(texto))
        return { ...nova, h: anterior.h, s: nova.b === 0 ? anterior.s : nova.s };
    return nova;
}
const CorDoSeletor = React.createContext(null);
const MudouNaTela = React.createContext(null);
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
        setInterno(novo);
        avisar(novo, fim);
    };
    return [cor, mudar];
}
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
    const [peloPonteiro, setPeloPonteiro] = React.useState(false);
    React.useEffect(ouvirModalidade, []);
    const fx = channelRange(canalX), fy = channelRange(canalY);
    const canalZ = COLOR_CHANNELS[space].find((ch) => ch !== canalX && ch !== canalY);
    const vx = getChannel(cor, canalX, space), vy = getChannel(cor, canalY, space);
    const px = (vx - fx.min) / (fx.max - fx.min), py = (vy - fy.min) / (fy.max - fy.min);
    const hex = corToHex({ ...cor, a: 1 }), nome = colorName(hsbToRgb(cor), s);
    const fala = (ch, v) => `${s.colorChannel[ch]} ${formatChannel(ch, v)}`;
    const textoDo = (eixo) => {
        const a = fala(canalX, vx), b = fala(canalY, vy), c = fala(canalZ, getChannel(cor, canalZ, space));
        const partes = pelaTecla ? [eixo === "x" ? a : b] : eixo === "x" ? [a, b, c] : [b, a, c];
        return `${partes.join(", ")}, ${nome}`;
    };
    const rotulo = ariaLabel ? `${ariaLabel}, ${s.colorPicker}` : ariaLabelledby ? undefined : s.colorPicker;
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
const TEM_NUMERO = /\d/;
function LinhaDoCampo({ className, id, children }) {
    const ref = React.useRef(null);
    const tem = children != null && children !== false && children !== "";
    const ultimo = React.useRef(children);
    const montada = React.useRef(false);
    const [tinha, setTinha] = React.useState(tem);
    const [saindo, setSaindo] = React.useState(null);
    const [troca, setTroca] = React.useState(null);
    const [rolar, setRolar] = React.useState(false);
    const aoRolar = React.useRef(() => { });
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
        const g = grupo.current, rg = g.getBoundingClientRect(), rc = campo.getBoundingClientRect();
        const caixa = { left: rc.left - rg.left - g.clientLeft, top: rc.top - rg.top - g.clientTop, inlineSize: rc.width, blockSize: rc.height,
            font: cs.font, letterSpacing: cs.letterSpacing, color: cs.color };
        setRolo({ texto: p.de, caixa });
        requestAnimationFrame(() => setRolo(r => r && { ...r, texto: para }));
    }, [vez]);
    const camada = rolo ? _jsx("span", { className: "number-field-roll", "aria-hidden": "true", style: rolo.caixa, children: _jsx(NumeroQueRola, { aoTerminar: () => setRolo(null), children: rolo.texto }) }) : null;
    return { aoMudar, rolando: !!rolo, camada, parar: () => { if (rolo)
            setRolo(null); } };
}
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
const SEGURAR = { espera: 400, primeiro: 150, fator: .86, maisRapido: 40, toque: 50, rolagem: 8 };
function useSegurarQueAcelera(forcar) {
    const parar = React.useRef(() => { });
    React.useEffect(() => () => parar.current(), []);
    return (lado) => (ev) => {
        const b = ev.currentTarget, raiz = b.closest(".number-field");
        if (ev.button || !raiz || raiz.hasAttribute("data-disabled") || raiz.hasAttribute("data-readonly") || b.hasAttribute("data-disabled"))
            return;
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
        ev.preventDefault();
        raiz.querySelector(".number-field-input")?.focus({ preventScroll: true });
        if (passo())
            proximo(SEGURAR.espera);
    };
}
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
        const tempo = tempoDaFolha(el, "slow", "standard");
        if (!tempo)
            return;
        const a = el.animate([{ transform: "none" }, { transform: "translateX(-6px)" }, { transform: "translateX(5px)" }, { transform: "translateX(-3px)" }, { transform: "translateX(2px)" }, { transform: "none" }], tempo);
        return () => a.cancel();
    }, [invalido]);
}
const OLHO = "eye";
const OLHO_COM_RISCO = function OlhoComRisco(props) {
    const base = useSpriteUrl();
    const id = React.useId();
    return _jsxs("svg", { viewBox: "0 0 24 24", ...props, children: [_jsxs("mask", { id: `${id}-m`, maskUnits: "userSpaceOnUse", x: "0", y: "0", width: "24", height: "24", children: [_jsx("rect", { width: "24", height: "24", fill: "#fff" }), _jsx("line", { className: "password-eye-slash", x1: "4.5", y1: "3.75", x2: "19.5", y2: "20.25", pathLength: 1, stroke: "#000", strokeWidth: "4.5", strokeLinecap: "round" })] }), _jsx("use", { href: `${base}#i-${OLHO}`, width: "24", height: "24", mask: `url(#${id}-m)` }), _jsx("line", { className: "password-eye-slash", x1: "4.5", y1: "3.75", x2: "19.5", y2: "20.25", pathLength: 1, stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })] });
};
export { FileInput, matchesAccept } from "./file-input.js";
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
    return [Input, Select, Textarea, SearchField, PasswordField, Checkbox, Radio, Switch, Range, Combobox, MultiCombobox, ColorField].includes(tipo)
        || (typeof tipo === "function" && controlesRotulaveis.has(tipo));
}
const PREGUICOSO = Symbol.for("react.lazy");
function abrir(no) {
    let n = no;
    while (n && typeof n === "object" && n.$$typeof === PREGUICOSO)
        n = n._init(n._payload);
    return n;
}
function abrirTipo(el) {
    const tipo = abrir(el.type);
    return tipo === el.type ? el : React.createElement(tipo, { ...el.props, key: el.key ?? undefined });
}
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
function ehCampoDaCasa(tipo) {
    if (typeof tipo !== "function" && typeof tipo !== "object")
        return false;
    return elementoRotulavel(tipo) || controlesQueRecebemOErro.has(tipo)
        || [NumberField, OTPField, InputGroup, Slider, ColorPicker, RadioGroup, CheckboxGroup].includes(tipo);
}
const ehDoApp = (tipo) => (typeof tipo === "function" || typeof tipo === "object") && !ehCampoDaCasa(tipo)
    && ![ColorArea, SegmentedControl, ListBox, TagGroup, Toggle].includes(tipo);
function ehCaixa(el) {
    const tipo = el.type, p = el.props;
    if (typeof tipo === "symbol")
        return true;
    const marca = tipo?.$$typeof?.description;
    if (marca === "react.context" || marca === "react.provider")
        return true;
    if (p.role !== undefined || p["aria-label"] !== undefined || p["aria-labelledby"] !== undefined)
        return false;
    if (p.href !== undefined || p.onClick !== undefined || p.onPress !== undefined)
        return false;
    return ["div", "span", "p", "section", Stack, Cluster, Grid, Grid.Item, Container, Card].includes(tipo);
}
const comoVeio = (n) => n;
const TRANSPARENTES = [React.Fragment, React.StrictMode, React.Profiler];
function acharDentro(el, atras = false) {
    const depois = atras || (typeof el.type === "symbol" && !TRANSPARENTES.includes(el.type));
    if (el.type === "label" && ["checkbox", "switch", "radio"].some(c => temClasse(el, c))) {
        const filhos = React.Children.toArray(el.props.children);
        const campo = filhos.find(f => React.isValidElement(f) && f.type === "input");
        return campo ? { alvo: campo, comRotulo: true, depois, refazer: novo => React.cloneElement(el, undefined, ...filhos.map(f => f === campo ? novo : f)) } : null;
    }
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
const UNIDADES = '.radio-group,.checkbox-group,.slider,.color-picker-trigger,.input-group,.number-field,.otp-field,.file-input,.date-field,'
    + '.combobox-group,.combobox-chips,.select-trigger,label.checkbox,label.switch,label.radio,textarea,'
    + 'select:not([aria-hidden="true"]),input:not([type="hidden"]):not([aria-hidden="true"])';
function olharDentro(raiz, id, idRotulo, antes) {
    const area = [...raiz.children].filter(c => !c.matches(".label,.field-description,.field-error"));
    const todos = area.flatMap(c => [...(c.matches(UNIDADES) ? [c] : []), ...c.querySelectorAll(UNIDADES)]);
    const fora = todos.filter(e => !todos.some(o => o !== e && o.contains(e)));
    if (fora.length > 1)
        return null;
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
        const olhar = atrasDeLimite ? () => React.startTransition(guardar) : guardar;
        olhar();
        const Vigia = no.ownerDocument.defaultView?.MutationObserver ?? MutationObserver;
        const vigia = new Vigia(olhar);
        vigia.observe(no, { subtree: true, childList: true, attributes: true, attributeFilter: ["id", "aria-labelledby"] });
        return () => vigia.disconnect();
    }, [raiz, ligado, id, idRotulo, atrasDeLimite]);
    return ligado ? visto : null;
}
const LeitoresDoForm = React.createContext(null);
const FORA_DO_ENVIO = Symbol();
const SEM_CORRECAO = Symbol();
const juntarIds = (...ids) => [...new Set(ids.filter(Boolean).join(" ").split(" ").filter(Boolean))].join(" ") || undefined;
const ehCampoNativo = (n) => !!n && /^(INPUT|TEXTAREA|SELECT)$/.test(n.nodeName);
const porNaRef = (ref, n) => typeof ref === "function" ? ref(n) : ref ? void (ref.current = n) : undefined;
const comRef = (daPeca, deFora) => (n) => {
    daPeca(n);
    const limpar = porNaRef(deFora, n);
    if (typeof limpar === "function")
        return () => { daPeca(null); limpar(); };
};
function valorNoNo(raiz, desligado, ordem, nome, daRef, caixaDeTexto) {
    const todos = [...raiz.querySelectorAll("input,textarea,select")];
    const comNome = todos.filter(e => e.name === nome && !e.closest(".input-group-addon"));
    const meio = caixaDeTexto || !comNome.length ? raiz.querySelector('.input-group > :is(input,textarea):not([type="hidden"]):not([aria-hidden="true"])') : null;
    const campos = daRef && raiz.contains(daRef) ? [daRef] : meio ? [meio] : comNome.length ? comNome : todos.filter(e => !raiz.contains(e.closest(".label")));
    if (desligado || (campos.length > 0 && campos.every(e => e.matches(":disabled"))))
        return FORA_DO_ENVIO;
    const marcavel = (e) => e.checked && !e.matches(":disabled");
    if (raiz.querySelector(".checkbox-group")) {
        const marcadas = campos.filter(e => e.type === "checkbox" && marcavel(e)).map(e => e.value);
        return [...ordem.filter(v => marcadas.includes(v)), ...marcadas.filter(v => !ordem.includes(v))];
    }
    if (campos.some(e => e.type === "radio"))
        return campos.find(e => e.type === "radio" && marcavel(e))?.value ?? null;
    if (campos.length === 1 && campos[0].type === "checkbox")
        return campos[0].checked;
    const numero = campos.find(e => e.matches('.number-field ~ input[type="number"]'));
    if (numero)
        return numero.value === "" ? null : Number(numero.value);
    const alcas = campos.filter(e => e.matches('.slider input[type="range"],input.range'));
    if (alcas.length)
        return alcas.length === 1 ? Number(alcas[0].value) : alcas.map(a => Number(a.value));
    if (raiz.querySelector(".combobox-chips"))
        return campos.filter(e => e.type === "hidden" && e.name).map(e => e.value);
    const doMotorEscondido = campos.find(e => e.type === "text" && e.name && e.getAttribute("aria-hidden") === "true");
    if (doMotorEscondido)
        return doMotorEscondido.value;
    const texto = campos.filter(e => !["hidden", "file", "checkbox", "radio", "range"].includes(e.type) && e.getAttribute("aria-hidden") !== "true");
    if (texto.length === 1)
        return texto[0].value;
    const escondido = campos.find(e => e.type === "hidden");
    return escondido && !texto.length ? escondido.value : SEM_CORRECAO;
}
function useEnvioDoCampo({ name, unico, controle, vestido, refazer, daCasa, disabled, descritoFinal, ref }) {
    const leitores = React.useContext(LeitoresDoForm);
    const raiz = React.useRef(null);
    const ler = React.useRef(() => SEM_CORRECAO);
    const ordem = React.useRef(null);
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
            }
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
    const doFilho = React.useRef(undefined);
    doFilho.current = unico?.props.onChange;
    const aoMudar = React.useCallback((...args) => { doFilho.current?.(...args); avisar.current(...args); }, []);
    const naRaiz = (deFora) => {
        const pessoa = (doApp) => (e) => { mexida.current = true; doApp?.(e); };
        return { onPointerDownCapture: pessoa(deFora.onPointerDownCapture), onKeyDownCapture: pessoa(deFora.onKeyDownCapture),
            onInputCapture: pessoa(deFora.onInputCapture), onDropCapture: pessoa(deFora.onDropCapture),
            onChange: e => { mexida.current = true; deFora.onChange?.(e); avisar.current(); } };
    };
    const frase = React.useRef(null);
    const juntarRaiz = React.useMemo(() => comRef(n => { raiz.current = n; }, ref), [ref]);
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
    const umControle = !!unico && typeof tipo !== "symbol" && (typeof tipo === "string" ? ["input", "textarea", "select"].includes(tipo)
        : ![ColorArea, SegmentedControl, ListBox, TagGroup, Toggle, Stack, Cluster, Grid, Container, Card].includes(tipo));
    if (!name || !umControle) {
        ler.current = () => SEM_CORRECAO;
        return { controleFinal: controle, refDaRaiz: name ? juntarRaiz : ref, frase, naRaiz: undefined };
    }
    ler.current = (no) => valorNoNo(no, !!(daCasa ? unico.props.disabled ?? disabled : unico.props.disabled), ([unico.props.value, ordem.current, unico.props.defaultValue].find(Array.isArray) ?? []), unico.props.name ?? name, noDaRef.current, tipo === InputGroup);
    const filho = (daCasa ? vestido : unico);
    if (tipo === Select)
        return { controleFinal: refazer(React.cloneElement(filho, { name: filho.props.name ?? name })), refDaRaiz: juntarRaiz, frase, naRaiz: undefined };
    if (typeof tipo === "string" || [Input, Textarea, PasswordField, SearchField, Range, NumberField, OTPField, Slider, Combobox, MultiCombobox, Checkbox, Switch].includes(tipo)) {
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
    const achado = acharControle(children);
    const unico = achado?.alvo ?? null;
    const refazer = achado?.refazer ?? comoVeio;
    const depois = !!achado?.depois;
    const porTipo = !depois && !!unico && (!!achado.comRotulo || elementoRotulavel(unico.type));
    const idControle = unico?.props.id ?? id ?? `${auto}-control`;
    const idRotulo = `${auto}-label`;
    const ligavel = !depois && !porTipo && !!unico &&
        ([NumberField, OTPField, InputGroup].includes(unico.type) || (typeof unico.type === "function" && controlesQueRecebemOErro.has(unico.type)));
    const doApp = !!unico && (depois || (!porTipo && !ligavel && ehDoApp(unico.type)));
    const minhaRaiz = React.useRef(null);
    const comMinhaRaiz = React.useMemo(() => comRef(n => { minhaRaiz.current = n; }, ref), [ref]);
    const visto = useControleEmbrulhado(minhaRaiz, doApp, idControle, idRotulo, depois);
    const dentro = visto && visto.tipo !== "grupo" ? visto : null;
    const rotulavel = porTipo || !!dentro;
    const nomeProprio = porTipo ? (!!achado.comRotulo || unico.props.label !== undefined || [unico.props["aria-label"], unico.props["aria-labelledby"]].some(v => typeof v === "string" && v.trim().length > 0))
        : dentro?.tipo === "rotulo";
    const nomeAqui = rotulavel && !nomeProprio && (porTipo || dentro.rotulavel);
    const idHint = hint ? `${auto}-hint` : undefined;
    const idDescricao = description ? `${auto}-description` : undefined;
    const idErro = error ? `${auto}-error` : undefined;
    const descrito = [idHint, idDescricao, idErro].filter(Boolean).join(" ") || undefined;
    const injecao = { id: idControle };
    if (nomeAqui && (unico.type === Combobox || unico.type === MultiCombobox))
        injecao["aria-labelledby"] = idRotulo;
    if (dentro && !nomeProprio)
        injecao["aria-labelledby"] = idRotulo;
    const descritoFinal = [unico?.props["aria-describedby"], descrito].filter(Boolean).join(" ");
    if (descritoFinal)
        injecao["aria-describedby"] = descritoFinal;
    const invalidoFinal = error ? true : unico?.props["aria-invalid"];
    if (invalidoFinal !== undefined)
        injecao["aria-invalid"] = invalidoFinal;
    if (required && unico?.props.required === undefined)
        injecao.required = true;
    const doCampo = {};
    if (disabled !== undefined && unico?.props.disabled === undefined)
        doCampo.disabled = disabled;
    if (size !== undefined && unico?.props.size === undefined && unico?.type !== Range)
        doCampo.size = size;
    const asterisco = required ? _jsx("span", { className: "label-required", "aria-hidden": "true", children: "*" }) : null;
    const nomeProprioLigavel = ligavel && (unico.props.label !== undefined || [unico.props["aria-label"], unico.props["aria-labelledby"]].some(v => typeof v === "string" && v.trim().length > 0));
    const nomeLigado = (ligavel && !nomeProprioLigavel) || (!!dentro && !nomeProprio && !nomeAqui && dentro.chegou);
    const ligacao = {};
    if (nomeLigado)
        ligacao["aria-labelledby"] = idRotulo;
    if (descritoFinal)
        ligacao["aria-describedby"] = descritoFinal;
    if (invalidoFinal !== undefined)
        ligacao["aria-invalid"] = invalidoFinal;
    const vestido = rotulavel ? React.cloneElement(unico, { ...doCampo, ...injecao }) : ligavel ? React.cloneElement(unico, { ...doCampo, ...ligacao }) : null;
    const controle = vestido ? refazer(vestido) : doApp ? refazer(unico) : children;
    const { controleFinal, refDaRaiz, frase, naRaiz } = useEnvioDoCampo({ name, unico: doApp && achado.naCaixa && !dentro ? null : unico,
        controle, vestido, refazer, daCasa: rotulavel || ligavel, disabled, descritoFinal, ref: comMinhaRaiz });
    const estilo = labelWidth ? { ...style, "--field-label-width": labelWidth === "auto" ? "max-content" : labelWidth } : style;
    const corpo = _jsxs("div", { ref: refDaRaiz, className: cx("field", peleDoEixo("field", orientation, "vertical", "field"), className), ...(nomeAqui || nomeLigado ? {} : { role: "group", "aria-labelledby": idRotulo, ...(porTipo || ligavel || dentro?.chegou ? {} : { "aria-describedby": descrito }) }), style: estilo, ...props, ...naRaiz?.(props), children: [_jsxs("span", { className: "label", children: [nomeAqui ? _jsxs("label", { htmlFor: idControle, id: idRotulo, children: [label, asterisco] }) : _jsxs("span", { id: idRotulo, children: [label, asterisco] }), hint && _jsx("span", { className: "hint", id: idHint, children: hint })] }), controleFinal, _jsx(LinhaDoCampo, { className: "field-description", id: idDescricao, children: description }), _jsx(LinhaDoCampo, { className: "field-error", id: idErro, children: error }), name && _jsx(BaseField.Error, { ref: frase, className: "field-error" })] });
    return name ? _jsx(BaseField.Root, { name: name, invalid: error ? true : undefined, render: corpo }) : corpo;
}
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
        if (conta.pedido) {
            conta.pedido.valores = valores;
            return;
        }
        onSubmit(valores);
    } : undefined;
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
            if (conta.passou && !conta.mexendo) {
                conta.respostas.add(nome);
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
    const mexeu = React.useCallback(() => {
        conta.mexendo = true;
        cancelAnimationFrame(conta.quadro);
        conta.quadro = requestAnimationFrame(() => setTimeout(() => { conta.mexendo = false; }));
    }, [conta]);
    const mexendo = (aviso) => ({ [aviso]: (e) => {
            mexeu();
            props[aviso]?.(e);
        } });
    React.useEffect(() => {
        const form = conta.focar;
        conta.focar = undefined;
        if (!form || !Object.keys(conta.textos).length)
            return;
        let estava;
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
                    conta.pedido = undefined;
                    if (!conta.reenviando && conta.mexendo && e.nativeEvent.submitter === null) {
                        const form = e.currentTarget, pedido = {};
                        conta.pedido = pedido;
                        if (!onSubmit)
                            e.preventDefault();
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
                        const nomes = [...leitores];
                        const apagado = (nome) => nomes.some(l => l.nome === nome) && !nomes.some(l => l.nome === nome && l.temFrase());
                        const voltam = osQue(nome => !apagado(nome));
                        conta.voltam = voltam;
                        flushSync(() => setSoltos({ de: errors, ficam: osQue(nome => !apagado(nome) && !conta.respostas.has(nome)) }));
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
export const Input = /*@__PURE__*/ forwardRef(function Input({ className, formatOnBlur, size, variant, onBlur, onChange, ...props }, ref) {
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
    const escLimpou = React.useRef(null);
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
    const comX = !!(clearable && cheio && !props.disabled && !props.readOnly);
    const [xSaindo, setXSaindo] = React.useState(false);
    const xRef = React.useRef(null);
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
export function NumberField({ value, defaultValue, onValueChange, min, max, step, disabled, readOnly, required, label, id, name, format, locale, className, scrubbable, scrubDirection, size, "aria-invalid": invalido, "aria-labelledby": rotuladoPor, "aria-describedby": descritoPor }) {
    const s = useAureaStrings();
    const grupo = React.useRef(null);
    const rolo = useNumeroQueRolaNoCampo(grupo);
    const forcar = useNumeroQueForca(grupo);
    const apertar = useSegurarQueAcelera(forcar);
    const noLimite = (lado) => !!grupo.current?.querySelector(lado > 0 ? ".number-field-increment" : ".number-field-decrement")?.hasAttribute("data-disabled");
    const mexeu = React.useContext(MudouNaTela);
    return _jsx(BaseNumberField.Root, { id: id, name: name, value: value, defaultValue: defaultValue, onValueChange: (v, d) => { rolo.aoMudar(d?.reason); mexeu?.(); onValueChange?.(v); }, min: min, max: max, step: step, format: format, locale: locale, disabled: disabled, readOnly: readOnly, required: required, className: cx("number-field", className), children: _jsxs(BaseNumberField.Group, { ref: grupo, className: cx("number-field-group", peleDoEixo("number-field", size)), "data-rolling": rolo.rolando || undefined, 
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
            for (const [el, p] of opcoes) {
                const quer = como.marcado(el.value);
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
        jaAvisou: guarda.depois,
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
    const grupo = React.useRef(null);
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
            ...(props["aria-invalid"] && descritoDeFora ? { "aria-describedby": juntarIds(p["aria-describedby"], descritoDeFora) } : null),
            onChange: (e) => { doDom.jaAvisou(e); p.onChange?.(e); escolher(v, e.currentTarget.checked); } });
    });
    return _jsx(ValorDoGrupoDeRadio.Provider, { value: escolhido, children: _jsxs("div", { ref: juntar, role: "radiogroup", "aria-labelledby": idRotulo, "aria-describedby": juntarIds(idDescricao, idErro, descritoDeFora), "aria-orientation": orientation, "aria-required": required || undefined, "aria-invalid": error || invalid ? true : undefined, className: cx("radio-group", orientation === "horizontal" && "radio-group-horizontal", labelHidden && "radio-group-bare", variant === "card" && indicatorPlacement === "none" && "radio-group-indicator-none", indicatorPlacement === "end" && "radio-group-indicator-end", className), ...props, onChange: e => { doDom.aoMudar(e); props.onChange?.(e); }, children: [_jsx("span", { className: cx("label", labelHidden && "sr-only"), id: idRotulo, children: _jsxs("span", { children: [label, required ? _jsx("span", { className: "label-required", "aria-hidden": "true", children: "*" }) : null] }) }), description && _jsx("span", { className: "field-description", id: idDescricao, children: description }), variant === "card" ? _jsx("div", { className: "radio-group-cards", children: opcoes }) : orientation === "horizontal" ? _jsx("div", { className: "radio-group-items", children: opcoes }) : opcoes, error && _jsx("span", { className: "field-error", id: idErro, children: error })] }) });
}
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
    const alvo = (habilitados.some(it => it.id === ativo) ? ativo : undefined) ?? habilitados.find(it => escolhidos.includes(it.id))?.id ?? habilitados[0]?.id;
    const refs = React.useRef(new Map());
    const raiz = React.useRef(null);
    useVistoQueSeDesenha(raiz, ".list-box-item-indicator");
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
            const letra = e.key.toLocaleLowerCase();
            const ordem = [...habilitados.slice(i + 1), ...habilitados.slice(0, i + 1)];
            const achou = ordem.find(x => textoDoItem(x).toLocaleLowerCase().startsWith(letra));
            if (achou) {
                e.preventDefault();
                focar(achou.id);
            }
        }
    };
    let posicao = 0;
    const item = (it) => {
        const escolhido = selectionMode !== "none" && escolhidos.includes(it.id);
        const idDesc = it.description ? `${auto}-d${posicao++}` : undefined;
        return _jsxs("div", { ref: n => { if (n)
                refs.current.set(it.id, n);
            else
                refs.current.delete(it.id); }, role: "option", "aria-selected": selectionMode === "none" ? undefined : escolhido, "aria-disabled": it.disabled || undefined, "aria-describedby": idDesc, tabIndex: it.id === alvo ? 0 : -1, className: cx("list-box-item", (it.destructive ?? it.danger) && "list-box-item-danger"), onClick: () => { if (!it.disabled) {
                setAtivo(it.id);
                escolher(it);
            } }, onKeyDown: e => aoTeclar(e, it), onFocus: () => { comFocoAqui.current = it.id; setAtivo(it.id); }, onBlur: () => { comFocoAqui.current = null; }, children: [it.icon && _jsx(Icon, { name: it.icon }), _jsxs("span", { className: "list-box-item-text", children: [_jsx("span", { className: "list-box-item-label", children: it.label }), it.description && _jsx("span", { className: "list-box-item-description", id: idDesc, children: it.description })] }), it.kbd && _jsx(Kbd, { className: "list-box-item-kbd", children: it.kbd }), escolhido && _jsx(Icon, { name: "check", className: "list-box-item-indicator" })] }, it.id);
    };
    return _jsx("div", { ref: raiz, role: "listbox", "aria-label": label, "aria-multiselectable": selectionMode === "multiple" || undefined, className: cx("list-box", className), ...props, children: items.map((x, i) => ehSecao(x)
            ? _jsxs("div", { role: "group", "aria-labelledby": `${auto}-s${i}`, className: "list-box-section", children: [_jsx("span", { className: "list-box-section-title", id: `${auto}-s${i}`, role: "presentation", children: x.title }), x.items.map(item)] }, `s${i}`)
            : item(x)) });
}
const textoDaEtiqueta = (it) => it.textValue ?? (typeof it.label === "string" ? it.label : "");
export function TagGroup({ label, labelHidden, description, error, errorMessage: errorMessageAntigo, items, selectionMode = "none", selectedKeys, defaultSelectedKeys, onSelectionChange, onRemove, size = "md", variant = "default", className, id }) {
    const errorMessage = error ?? errorMessageAntigo;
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
    const atual = value ?? defaultValue;
    const alcas = Array.isArray(atual) ? atual.length : 1;
    const idDoRotulo = React.useId();
    const elastico = !!elastic && alcas === 1 && orientation === "horizontal" && !disabled;
    const raiz = React.useRef(null);
    useSliderElastico(raiz, elastico);
    useSaltoComMola(raiz, !disabled);
    useForcaNoLimite(raiz, !elastico && !disabled);
    const controlado = value !== undefined;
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
    React.useEffect(ouvirModalidade, []);
    const gatilho = React.useRef(null);
    const janela = React.useCallback((el) => el ? crescerDoGatilho(el, gatilho.current) : undefined, []);
    return _jsxs(BasePopover.Root, { modal: "trap-focus", children: [_jsxs(BasePopover.Trigger, { ref: gatilho, disabled: disabled, id: id, "aria-label": `${label}, ${nome}`, "aria-describedby": resto["aria-describedby"], className: cx("color-picker-trigger", className), children: [_jsx(ColorSwatch, { color: hex, "aria-hidden": "true" }), _jsx("span", { children: label })] }), name && _jsx("input", { type: "hidden", name: name, value: hex, disabled: disabled }), _jsx(BasePopover.Portal, { container: portal, children: _jsx(BasePopover.Positioner, { className: "positioner", side: "bottom", align: "start", sideOffset: 6, children: _jsxs(BasePopover.Popup, { ref: janela, className: "popover color-picker-popover", "aria-label": label, children: [_jsx(CorDoSeletor.Provider, { value: contexto, children: children ?? _jsxs(_Fragment, { children: [variant !== "swatches" && _jsxs(_Fragment, { children: [_jsx(AreaDeCor, { cor: cor, onCor: mudar, space: "hsb", x: "saturation", y: "brightness", "aria-label": label }), _jsx(TrilhaDeCor, { cor: cor, onCor: mudar, channel: "hue", label: s.colorChannel.hue, labelHidden: true, showValue: false })] }), amostras && _jsx(ColorSwatch, { options: amostras, name: `${idGrupo}-amostras`, label: s.colorSwatches, value: escolhida, onChange: (e) => mudar(corDoTexto(e.target.value, cor), true) }), _jsx(ColorField, { "aria-label": s.colorHex })] }) }), _jsx(BasePopover.Close, { className: "sr-only", tabIndex: -1, children: s.close })] }) }) })] });
}
export function OTPField({ length, value, defaultValue, onValueChange, mask, disabled, required, label, id, className, groupSize, variant, "aria-invalid": invalido, "aria-labelledby": rotuladoPor, "aria-describedby": descritoPor }) {
    const s = useAureaStrings();
    const idCasa = React.useId();
    const raiz = React.useRef(null);
    const [atual, setAtual] = React.useState(value ?? defaultValue ?? "");
    useCasasComVida(raiz, value ?? atual, mask, invalido === true || invalido === "true");
    useAnelQueDesliza(raiz);
    return _jsx(BaseOTPField.Root, { ref: raiz, id: id, length: length, value: value, defaultValue: defaultValue, onValueChange: (v) => { setAtual(v); onValueChange?.(v); }, mask: mask, disabled: disabled, required: required, role: "group", "aria-label": label, className: cx("otp-field", className), children: Array.from({ length }, (_, i) => _jsxs(React.Fragment, { children: [_jsx(BaseOTPField.Input, { render: _jsx("input", { id: `${idCasa}-${i}`, "aria-label": `${s.otpDigit} ${i + 1}`, "aria-labelledby": rotuladoPor ? `${rotuladoPor} ${idCasa}-${i}` : undefined, "aria-describedby": descritoPor, "aria-invalid": invalido }), className: cx("input otp-slot", variant === "secondary" && "input-secondary") }), groupSize && groupSize > 0 && (i + 1) % groupSize === 0 && i < length - 1 ? _jsx(BaseOTPField.Separator, { className: "otp-separator" }) : null] }, i)) });
}
export function SegmentedControl({ items, value, onValueChange, onChange, label, fullWidth, size = "md", selectedStyle, wrap, orientation = "horizontal", justify = "start", disabled, className }) {
    const s = useAureaStrings();
    const fila = React.useRef(null);
    useDeslize(fila, ".active", value);
    const classe = cx("segmented", fullWidth && "segmented-full", size === "sm" && "segmented-sm", size === "lg" && "segmented-lg", size === "xl" && "segmented-xl", size === "2xl" && "segmented-2xl", wrap && orientation !== "vertical" && "segmented-wrap", orientation === "vertical" && "segmented-vertical", !fullWidth && justify !== "start" && `segmented-justify-${justify}`, className);
    const selo = (i) => {
        if (i.badge == null)
            return null;
        const texto = i.value === value ? i.selectedBadge ?? i.badge : i.badge;
        return _jsx(Badge, { size: "sm", variant: i.value === value ? "success" : "neutral", className: "segmented-badge", children: i.rollingBadge ? _jsx(SeloQueTroca, { rola: true, children: texto }) : texto });
    };
    const miolo = (i) => i.icon || i.badge != null ? _jsxs(_Fragment, { children: [i.icon && _jsx(Icon, { name: i.icon, weight: i.value === value ? "fill" : "regular" }), i.label, selo(i)] }) : i.label;
    if (items.length > 0 && items.every(i => i.href != null))
        return _jsx("nav", { className: classe, "data-segment-style": selectedStyle, "aria-label": label ?? s.optionsLabel, children: items.map(i => i.disabled || disabled ? _jsx("button", { type: "button", "aria-disabled": "true", children: miolo(i) }, i.value) : _jsx("a", { href: i.href, className: i.value === value ? "active" : undefined, "aria-current": i.value === value ? "page" : undefined, children: miolo(i) }, i.value)) });
    return _jsx(BaseRadioGroup, { ref: fila, className: classe, "data-segment-style": selectedStyle, "aria-label": label ?? s.optionsLabel, "aria-orientation": orientation === "vertical" ? "vertical" : undefined, value: value, disabled: disabled, onValueChange: v => juntarToque(onValueChange, onChange)?.(String(v)), children: items.map(i => _jsx(BaseRadio.Root, { value: i.value, className: i.value === value ? "active" : undefined, disabled: i.disabled, nativeButton: true, render: _jsx("button", { type: "button" }), children: miolo(i) }, i.value)) });
}
const ehAgrupado = (items) => items != null && items.length > 0 && typeof items[0] === "object" && items[0] != null && "items" in items[0];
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
const FIM_DA_LISTA = 0.5;
function PopupDoCombobox({ texto, quantos, carregando, onEndReached, children }) {
    const ref = React.useRef(null);
    useDestaqueQueDesliza(ref);
    useDestaqueAcompanhaALargura(ref);
    useVistoQueSeDesenha(ref, ".combobox-check > *");
    useAlturaComMola(ref, `${texto}|${quantos}|${carregando ? 1 : 0}`);
    const avisado = React.useRef(-1);
    const conferirFim = React.useCallback(() => {
        const el = ref.current;
        if (!el || !onEndReached || carregando)
            return;
        if (el.scrollHeight - el.scrollTop - el.clientHeight > el.clientHeight * FIM_DA_LISTA || avisado.current === el.scrollHeight)
            return;
        avisado.current = el.scrollHeight;
        onEndReached();
    }, [onEndReached, carregando]);
    React.useLayoutEffect(() => { if (quantos > 0)
        conferirFim(); }, [quantos, conferirFim]);
    return _jsx(BaseCombobox.Popup, { ref: ref, className: "menu combobox-popup", "data-menu-vida": "", onScroll: onEndReached ? conferirFim : undefined, children: children });
}
const quantasOpcoes = (items) => ehAgrupado(items) ? items.reduce((n, g) => n + g.items.length, 0) : items.length;
const mesmaOpcao = (opcao, escolhida) => opcao.value === escolhida.value;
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
const nomeDoCampo = (deFora, aria, doRotulo) => {
    const ids = deFora ?? (aria ? undefined : doRotulo);
    return ids ? { "aria-labelledby": ids } : null;
};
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
    const relogio = React.useRef(null);
    const busca = React.useRef(onSearchChange);
    busca.current = onSearchChange;
    React.useEffect(() => () => { if (relogio.current != null)
        clearTimeout(relogio.current); }, []);
    const aoDigitar = (v, d) => {
        setTexto(v);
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
    const aoEscolher = (v, d) => {
        if (d.reason === "escape-key") {
            d.cancel();
            d.allowPropagation();
            return;
        }
        mexeu?.();
        onValueChange?.(v);
    };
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
function PopupDoSelect({ children }) {
    const ref = React.useRef(null);
    useDestaqueQueDesliza(ref);
    useDestaqueAcompanhaALargura(ref);
    useVistoQueSeDesenha(ref, ".combobox-check > *");
    return _jsx(BaseSelect.Popup, { ref: ref, className: "menu combobox-popup", "data-menu-vida": "", children: children });
}
const itemDoSelect = (o) => _jsxs(BaseSelect.Item, { value: o.value, disabled: o.disabled, className: "menu-item combobox-item", children: [_jsx("span", { className: "combobox-check", "aria-hidden": "true", children: _jsx(BaseSelect.ItemIndicator, { children: _jsx(Icon, { name: "check", size: "sm" }) }) }), _jsx(BaseSelect.ItemText, { children: o.label })] }, o.value);
export const Select = /*@__PURE__*/ forwardRef(function Select({ items, children, value, defaultValue, onChange, onValueChange, placeholder, name, required, disabled, size, chevron, className, ...props }, ref) {
    const portal = usePortalContainer();
    const lista = items ?? opcoesDosFilhos(children);
    const planas = lista.flatMap(i => ehGrupoDoSelect(i) ? i.items : [i]);
    const inicial = value === undefined && defaultValue === undefined && placeholder === undefined ? planas.find(o => !o.disabled)?.value : defaultValue;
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
    const r = useReorder({ count: n, order: blocks, onReorder,
        rowSelector: ".block-item", handleSelector: ".block-handle" });
    return _jsxs(_Fragment, { children: [_jsx("ol", { ref: r.ref, className: cx("block-editor", className), "aria-label": label ?? s.blockEditorLabel, ...props, children: blocks.map((b, i) => {
                    const kid = `${bid}k${i}`, hid = `${bid}h${i}`, rid = `${bid}r${i}`;
                    return _jsxs("li", { className: "block-item", "data-grabbed": r.grabbed === i || undefined, children: [_jsxs("div", { className: "block-rail", children: [_jsxs(AlcaDeReordenar, { r: r, indice: i, total: n, id: hid, className: "block-handle", "aria-labelledby": `${hid} ${kid}`, "aria-describedby": `${bid}ajuda`, children: [_jsx(Icon, { name: "dots-six" }), _jsx("span", { className: "sr-only", children: s.sortableHandle })] }), onRemove && _jsxs("button", { type: "button", id: rid, className: "block-remove", "aria-labelledby": `${rid} ${kid}`, onClick: () => onRemove(i), children: [_jsx(Icon, { name: "trash" }), _jsx("span", { className: "sr-only", children: s.blockRemove })] })] }), _jsx("div", { className: "block-body", children: b.children }), _jsxs("span", { id: kid, className: "sr-only", children: [b.kind ?? s.blockLabel, " ", i + 1, " ", s.positionOf, " ", n] })] }, b.id);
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
                    icon: OLHO_COM_RISCO, label: visivel ? s.passwordHide : s.passwordShow, "aria-controls": campoId, onClick: trocar, disabled: disabled }) })] });
}
