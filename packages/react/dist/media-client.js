"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// Fase 9 (achado A5): este arquivo saiu do index.tsx de 970 linhas. Um módulo por categoria
// do registry — a taxonomia já existia e é gateada. A ordem de import entre eles é um DAG:
// internal → system → actions → feedback → inputs → navigation → layout → data-display → resto.
import React from "react";
import { useRender } from "@base-ui/react/use-render";
import { avisarSeJaQuebrou, cx, useAureaStrings } from "./internal.js";
import { useDirection } from "@base-ui/react/direction-provider";
import { Icon } from "./system.js";
import { IconButton } from "./actions.js";
import { entrarDeLado, entrarDoBorrao, molaDoToken, podeAnimar, tempoDaFolha } from "./vida-client.js";
import { reduzMovimento } from "./pure.js";
// A galeria AMPLIA num Dialog, e o Dialog já existe (trava do item L2). O import é para `overlays`,
// que como este módulo mora no "resto" do DAG e não importa `media` — não há ciclo.
import { Dialog } from "./overlays.js";
// AN-05: o tempo do vídeo e a linha de "carregando mais" reusam peças que já existem.
import { Badge, Spinner } from "./feedback.js";
// MediaPlayer (Fase 5): headless sobre <video>/<audio> nativos — o MOTOR de mídia é
// o browser; o componente só liga estado (play/tempo/buffer/volume/legenda) às
// classes .media-* já existentes. Sem CSS estrutural novo: o vídeo preenche o
// .media-viewport por style inline no elemento (não por regra no stylesheet), então
// o core e os baselines dos docs não mudam.
// A11y (o APG não fecha player; prática corrente pesquisada 07/2026): os controles
// são <button> nativos com aria-label que troca de estado (Reproduzir/Pausar,
// Silenciar/Ativar som) e a barra é <input type="range"> nativo — um slider de
// verdade, com setas/Home/End vindos do browser — cujo aria-valuetext lê o tempo por
// extenso (o número cru "243" não se entende; "4 minutes and 3 seconds" sim). Nada de
// role="slider" à mão. SEM atalho global de teclado: cada controle é focável e opera
// pelo próprio elemento nativo, então play/pause/seek/volume por teclado saem sem
// interceptar — interceptar quebraria digitação e não é padrão APG. O tempo por
// extenso é helper embutido em inglês (não i18n — como o formatSize do FileInput);
// os rótulos de botão passam pela i18n como todo controle.
function clockTime(sec) { if (!Number.isFinite(sec) || sec < 0)
    sec = 0; const m = Math.floor(sec / 60), s = Math.floor(sec % 60); return `${m}:${String(s).padStart(2, "0")}`; }
export function spokenTime(sec) { if (!Number.isFinite(sec) || sec < 0)
    sec = 0; const m = Math.floor(sec / 60), s = Math.floor(sec % 60); const mp = m === 1 ? "minute" : "minutes", sp = s === 1 ? "second" : "seconds"; return m && s ? `${m} ${mp} and ${s} ${sp}` : m ? `${m} ${mp}` : `${s} ${sp}`; }
// Os handlers de mídia do consumidor são COMPOSTOS com os internos (não podem
// sobrescrevê-los: um onPlay externo silenciaria o estado playing e o botão
// ficaria em "Reproduzir" — auditoria 18/07/2026, MÉDIO 2).
export function MediaPlayer({ kind = "video", src, poster, title, subtitle, className, children, onClick, onPlay, onPause, onEnded, onTimeUpdate, onLoadedMetadata, onDurationChange, onProgress, onVolumeChange, onEmptied, onError, ref: refDoApp, ...rest }) {
    const s = useAureaStrings();
    const boxRef = React.useRef(null);
    const mediaRef = React.useRef(null);
    const [playing, setPlaying] = React.useState(false);
    const [current, setCurrent] = React.useState(0);
    const [duration, setDuration] = React.useState(0);
    const [buffered, setBuffered] = React.useState(0);
    const [volume, setVolume] = React.useState(1);
    const [muted, setMuted] = React.useState(false);
    const [hasCaptions, setHasCaptions] = React.useState(false);
    const [captionsOn, setCaptionsOn] = React.useState(false);
    const [fullscreen, setFullscreen] = React.useState(false);
    // fullscreenchange vem do document (não do elemento); é o único estado que exige
    // listener — o resto sincroniza pelos eventos de mídia do próprio <video>.
    React.useEffect(() => { const on = () => setFullscreen(document.fullscreenElement === boxRef.current); document.addEventListener("fullscreenchange", on); return () => document.removeEventListener("fullscreenchange", on); }, []);
    const m = () => mediaRef.current;
    // ramifica pelo estado sincronizado (playing), não por el.paused: playing vem dos
    // eventos play/pause e não fica atrás do elemento (nem preso, como no jsdom).
    // Pausar um elemento JÁ parado (a faixa do `autoPlay` ainda carregando) não manda `pause`: o estado se acerta aqui.
    const togglePlay = () => { const el = m(); if (!el)
        return; if (playing) {
        el.pause();
        if (el.paused)
            setPlaying(false);
    }
    else {
        const p = el.play();
        if (p)
            p.catch(() => { });
    } };
    // A FAIXA NOVA (27/12/2026): trocar o `src` faz o navegador mandar `emptied` e NENHUM `pause` — o botão ficava preso em
    // "Pause", e nenhum aperto voltava a tocar. O tempo volta a zero e o botão a Play. Com `autoPlay`, o `play` vem em seguida e
    // o botão fica como está, sem piscar; se a faixa nova não carregar, o `error` o devolve a Play.
    const esvaziar = () => { const el = m(); setCurrent(0); setDuration(0); setBuffered(0); if (el && !el.autoplay)
        setPlaying(false); };
    const skip = (d) => { const el = m(); if (el) {
        pular();
        el.currentTime = Math.max(0, Math.min(el.currentTime + d, el.duration || Infinity));
    } };
    // seek/setVol/mute atualizam o estado na hora (input controlado responsivo) e o
    // elemento; os eventos de mídia reconfirmam depois (idempotente) e cobrem mudanças
    // externas (controles nativos, outra aba).
    // O TRILHO QUE DESLIZA (o lote 152): num PULO (os botões de 10 s, ou o clique longe na barra) a parte tocada anda até o
    // ponto novo com a mola suave (`data-jump`, por um instante); tocando, e arrastando a barra, ela acompanha na hora.
    const seekRef = React.useRef(null);
    const pular = () => {
        const b = seekRef.current;
        if (!podeAnimar(b))
            return;
        const t = molaDoToken(b, "smooth");
        if (!t)
            return;
        b.setAttribute("data-jump", "");
        clearTimeout(Number(b.dataset.jumpTimer));
        b.dataset.jumpTimer = String(window.setTimeout(() => { b.removeAttribute("data-jump"); delete b.dataset.jumpTimer; }, t.duration));
    };
    const seek = (v) => { const el = m(); if (duration > 0 && Math.abs(v - current) > duration * .05)
        pular(); if (el)
        el.currentTime = v; setCurrent(v); };
    const setVol = (v) => { const el = m(); if (el) {
        el.volume = v;
        if (v > 0)
            el.muted = false;
    } setVolume(v); if (v > 0)
        setMuted(false); };
    const toggleMute = () => { const el = m(); const next = el ? !el.muted : !muted; if (el)
        el.muted = next; setMuted(next); };
    const toggleCaptions = () => { const el = m(); if (!el || !el.textTracks.length)
        return; const show = el.textTracks[0].mode !== "showing"; el.textTracks[0].mode = show ? "showing" : "hidden"; setCaptionsOn(show); };
    const toggleFullscreen = () => { if (document.fullscreenElement)
        document.exitFullscreen?.();
    else
        boxRef.current?.requestFullscreen?.(); };
    const syncVol = () => { const el = m(); if (el) {
        setVolume(el.volume);
        setMuted(el.muted);
    } };
    const syncBuf = () => { const el = m(); if (el && el.buffered.length)
        setBuffered(el.buffered.end(el.buffered.length - 1)); };
    const onMeta = () => { const el = m(); if (el) {
        setDuration(el.duration);
        setHasCaptions(el.textTracks.length > 0);
        setCaptionsOn(el.textTracks[0]?.mode === "showing");
        syncVol();
    } };
    const playedPct = duration > 0 ? Math.min(100, (current / duration) * 100) : 0;
    const bufferedPct = duration > 0 ? Math.min(100, (buffered / duration) * 100) : 0;
    const volPct = muted ? 0 : Math.round(volume * 100);
    const valueText = duration > 0 ? `${spokenTime(current)} of ${spokenTime(duration)}` : spokenTime(current);
    const MediaTag = kind === "audio" ? "audio" : "video";
    // O LOTE 138a (o 1.0-G): o ícone de tocar troca saindo do borrão (o tocar ↔ o pausar), e a faixa nova (outro `src`) troca
    // a imagem esmaecendo e o título sobe. Na primeira vez, nada se move; com menos movimento, também não.
    const tocar = React.useRef(null);
    const tocou = React.useRef(playing);
    React.useLayoutEffect(() => { if (tocou.current === playing)
        return; tocou.current = playing; entrarDoBorrao(tocar.current?.querySelector(".icon"), 0); }, [playing]);
    // A PÁGINA PRONTA DO SERVIDOR (27/12/2026): a mídia pode ter carregado, e com `autoPlay` começado, antes de o React ligar
    // os avisos — e eles não voltam. Ao montar, o estado sai do próprio elemento. Acender não é uma troca: o ícone não se mexe.
    React.useEffect(() => {
        const el = m();
        if (!el)
            return;
        const toca = !el.paused && !el.ended;
        tocou.current = toca;
        setPlaying(toca);
        setCurrent(el.currentTime);
        syncVol();
        syncBuf();
        if (el.readyState >= 1)
            onMeta();
    }, []);
    // O ELEMENTO É DA PEÇA E DO APP (27/12/2026): o `ref` do app tomava o lugar do de dentro, e nenhum botão funcionava. E o
    // `kind` trocado cria OUTRO elemento: o volume da pessoa vai para ele, e o resto volta ao começo, como numa faixa nova.
    const ultimo = React.useRef(null);
    // Com `autoPlay`, o botão fica como está (a falha o devolve a Play). Se o navegador barrar o começo com SOM, nenhum aviso vem:
    // o `play()` é quem conta. Muda, o começo é dele: ele não barra, e espera a mídia aparecer na tela.
    const perguntar = (el) => { if (!el.muted)
        el.play()?.catch((e) => { if (e?.name === "NotAllowedError" && mediaRef.current === el)
            setPlaying(false); }); };
    // o `muted` que o app mandava no desenho anterior (o efeito roda depois de o `ref` do elemento novo ligar)
    const mudoDoApp = React.useRef(false);
    React.useLayoutEffect(() => { mudoDoApp.current = !!rest.muted; });
    const ligar = React.useCallback((el) => {
        mediaRef.current = el;
        const antes = ultimo.current;
        if (el) {
            ultimo.current = el;
            if (antes && antes !== el) {
                el.volume = antes.volume;
                // o app mudou o `muted` junto com o tipo: vale o dele; não mudou: continua o que a pessoa escolheu
                if (el.muted === mudoDoApp.current)
                    el.muted = antes.muted;
                setCurrent(0);
                setDuration(0);
                setBuffered(0);
                setHasCaptions(false);
                setCaptionsOn(false);
                if (!el.autoplay)
                    setPlaying(false);
                else
                    perguntar(el);
            }
        }
        if (typeof refDoApp === "function") {
            const limpar = refDoApp(el);
            if (typeof limpar === "function")
                return () => { mediaRef.current = null; limpar(); };
        }
        else if (refDoApp)
            refDoApp.current = el;
    }, [refDoApp]);
    const faixa = React.useRef(src);
    React.useLayoutEffect(() => {
        if (faixa.current === src)
            return;
        faixa.current = src;
        const el = mediaRef.current;
        if (src && el?.autoplay)
            perguntar(el);
        const caixa = boxRef.current;
        if (!podeAnimar(caixa))
            return;
        const t = tempoDaFolha(caixa, "slow", "emphasized");
        const tela = caixa.querySelector(".media-viewport > :is(video,.media-placeholder)");
        if (t && tela)
            tela.animate([{ opacity: 0 }, { opacity: 1 }], t);
        caixa.querySelectorAll(".media-overlay-title strong, .media-placeholder strong").forEach(e => entrarDeLado(e, 0, 1));
    }, [src]);
    return _jsxs("div", { ref: boxRef, className: cx("media-player", className), role: "group", "aria-label": typeof title === "string" ? title : s.mediaPlayer, children: [_jsxs("div", { className: "media-viewport", children: [kind === "audio" && _jsxs("div", { className: "media-placeholder", children: [_jsx(Icon, { name: "speaker-high" }), title && _jsx("strong", { children: title }), subtitle && _jsx("span", { children: subtitle })] }), _jsx(MediaTag, { ref: ligar, src: src, ...rest, ...(kind === "video" ? { poster, playsInline: true, className: "media-fill", onClick: (e) => { onClick?.(e); togglePlay(); } } : { onClick }), onEmptied: (e) => { esvaziar(); onEmptied?.(e); }, onError: (e) => {
                            const el = m();
                            // O erro de cada `<source>` sobe até aqui, no meio da troca: só a falha de TODAS (`networkState` 3) para o tocador.
                            if (el && (el.networkState === 3 || (e.target === el && el.paused)))
                                setPlaying(false);
                            onError?.(e);
                        }, onPlay: (e) => { setPlaying(true); onPlay?.(e); }, onPause: (e) => { setPlaying(false); onPause?.(e); }, onEnded: (e) => { setPlaying(false); onEnded?.(e); }, onTimeUpdate: (e) => { const el = m(); if (el)
                            setCurrent(el.currentTime); onTimeUpdate?.(e); }, onLoadedMetadata: (e) => { onMeta(); onLoadedMetadata?.(e); }, onDurationChange: (e) => { const el = m(); if (el)
                            setDuration(el.duration); onDurationChange?.(e); }, onProgress: (e) => { syncBuf(); onProgress?.(e); }, onVolumeChange: (e) => { syncVol(); onVolumeChange?.(e); }, children: children })] }), kind === "video" && title && _jsx("div", { className: "media-overlay-title", children: _jsxs("div", { children: [_jsx("strong", { children: title }), subtitle && _jsx("span", { children: subtitle })] }) }), _jsxs("div", { className: "media-controls", children: [_jsxs("div", { ref: seekRef, className: "media-seek", style: { "--media-played": `${playedPct}%` }, children: [_jsxs("div", { className: "media-seek-track", children: [_jsx("span", { className: "media-seek-buffered", style: { width: `${bufferedPct}%` } }), _jsx("span", { className: "media-seek-played" })] }), _jsx("input", { type: "range", min: 0, max: duration > 0 ? duration : 0, step: "any", value: Math.min(current, duration || 0), "aria-label": s.mediaSeek, "aria-valuetext": valueText, onChange: e => seek(Number(e.target.value)) })] }), _jsxs("div", { className: "media-control-row", children: [_jsxs("div", { className: "media-control-group", children: [_jsx("button", { ref: tocar, className: "media-control", type: "button", "aria-label": playing ? s.mediaPause : s.mediaPlay, onClick: togglePlay, children: _jsx(Icon, { name: playing ? "pause" : "play" }) }), _jsx("button", { className: "media-control", type: "button", "aria-label": s.mediaSkipBack, onClick: () => skip(-10), children: _jsx(Icon, { name: "clock-counter-clockwise" }) }), _jsx("button", { className: "media-control", type: "button", "aria-label": s.mediaSkipForward, onClick: () => skip(10), children: _jsx(Icon, { name: "clock-clockwise" }) }), _jsxs("span", { className: "media-time", children: [clockTime(current), " / ", clockTime(duration)] })] }), _jsxs("div", { className: "media-control-group", children: [_jsx("button", { className: "media-control", type: "button", "aria-label": muted ? s.mediaUnmute : s.mediaMute, onClick: toggleMute, children: _jsx(Icon, { name: muted || volume === 0 ? "speaker-slash" : "speaker-high" }) }), _jsx("input", { className: "media-volume", type: "range", min: 0, max: 100, value: volPct, "aria-label": s.mediaVolume, "aria-valuetext": `${volPct}%`, onChange: e => setVol(Number(e.target.value) / 100) }), hasCaptions && _jsx("button", { className: cx("media-control", captionsOn && "active"), type: "button", "aria-label": captionsOn ? s.mediaCaptionsHide : s.mediaCaptionsShow, "aria-pressed": captionsOn, onClick: toggleCaptions, children: _jsx(Icon, { name: "closed-captioning" }) }), kind === "video" && _jsx("button", { className: "media-control", type: "button", "aria-label": fullscreen ? s.mediaFullscreenExit : s.mediaFullscreenEnter, onClick: toggleFullscreen, children: _jsx(Icon, { name: fullscreen ? "arrows-in" : "arrows-out" }) })] })] })] })] });
}
// SÓ `https:` (06/11/2026, a D5 da auditoria externa — decisão do Victor): a moldura aceitava qualquer endereço, sem
// `sandbox` — não rouba nada da página (medido: o `data:` roda isolado), mas pode mostrar conteúdo falso. Sem `https:`, a
// moldura fica vazia e o link de origem não aparece.
const soHttps = (u) => !!u && /^https:\/\//i.test(u.trim());
function comAutoplay(src) { try {
    const u = new URL(src);
    u.searchParams.set("autoplay", "1");
    return u.toString();
}
catch {
    return src + (src.includes("?") ? "&" : "?") + "autoplay=1";
} }
export function MediaEmbed({ src, title, poster, ratio = "16/9", href, autoplay = true, className, style, ...rest }) {
    const s = useAureaStrings();
    const [ativo, setAtivo] = React.useState(!poster);
    const [clicou, setClicou] = React.useState(false);
    const frameRef = React.useRef(null);
    React.useEffect(() => { if (clicou)
        frameRef.current?.focus(); }, [clicou]);
    // A CAPA EM PÉ (a Rodada 1 das decisões em bloco, 23/11/2026 — o Victor: "Inteira, capa desfocada atrás"): a capa mais
    // alta que larga aparece inteira, e uma cópia dela, desfocada, preenche a caixa por trás. A capa deitada continua
    // preenchendo a caixa, como antes. A medida é a da imagem carregada (a que já veio do cache também).
    const [emPe, setEmPe] = React.useState(false);
    const capaRef = React.useRef(null);
    const medirCapa = React.useCallback((img) => { if (img && img.naturalWidth > 0)
        setEmPe(img.naturalHeight > img.naturalWidth); }, []);
    React.useEffect(() => { const img = capaRef.current; if (img?.complete)
        medirCapa(img); }, [poster, medirCapa]);
    const endereco = clicou && autoplay ? comAutoplay(src) : src;
    return _jsxs("div", { className: cx("media-embed", className), style: style, children: [_jsx("div", { className: "media-embed-frame", style: { aspectRatio: ratio }, children: !soHttps(src) ? null : ativo
                    ? _jsx("iframe", { ref: frameRef, src: endereco, title: title, loading: "lazy", referrerPolicy: "strict-origin-when-cross-origin", allow: "autoplay; encrypted-media; fullscreen; picture-in-picture", allowFullScreen: true, ...rest })
                    : _jsxs("button", { type: "button", className: "media-embed-facade", "data-portrait": emPe ? "" : undefined, "aria-label": `${s.mediaPlay}: ${title}`, onClick: () => { setAtivo(true); setClicou(true); }, children: [emPe && _jsx("img", { className: "media-embed-backdrop", src: poster, alt: "", decoding: "async" }), _jsx("img", { ref: capaRef, src: poster, alt: "", loading: "lazy", decoding: "async", onLoad: (e) => medirCapa(e.currentTarget) }), _jsx("span", { className: "media-embed-play", "aria-hidden": "true", children: _jsx(Icon, { name: "play-circle", weight: "fill" }) })] }) }), soHttps(href) && _jsxs("a", { className: "media-embed-link", href: href, target: "_blank", rel: "noopener", children: [_jsx(Icon, { name: "arrow-square-out" }), s.mediaEmbedOpen] })] });
}
// A MARCA DE FOTO QUEBRADA VALE PARA O ENDEREÇO QUE FALHOU (27/12/2026): ela só ligava, e a foto continuava no substituto com
// um endereço novo e bom. Guarda-se o endereço que falhou: com outro, a marca sai no mesmo render — o substituto velho não
// aparece nem por um quadro. Ficar SEM endereço não é endereço novo: o app tirou a foto que falhou, e o substituto continua.
// Enquanto a foto está boa nada se compara: uma foto em base64 são milhões de letras a cada desenho.
function useFalhou(partes) {
    const [ruim, setRuim] = React.useState(null);
    const falhou = !!ruim && (partes.every(p => p === "") || partes.every((p, i) => p === ruim[i]));
    if (ruim && !falhou)
        setRuim(null);
    return [falhou, () => setRuim(partes)];
}
// O `src` da `Image` de um framework pode ser um objeto (o arquivo importado): o endereço é o `src` de dentro dele.
const enderecoDe = (...fontes) => fontes.map(f => (typeof f === "object" && f ? f.src : f) ?? "");
export function Image({ ratio, fit, alt, className, style, render, onError, frame, srcDark, fallback, fallbackIcon, ...props }) {
    // Cada captura falha sozinha: a escura que não veio não derruba a clara, e a troca de tema mostra a que existe.
    const doRender = render?.props?.src;
    const [quebrouClara, falharClara] = useFalhou(enderecoDe(props.src, props.srcSet, doRender));
    const [quebrouEscura, falharEscura] = useFalhou(enderecoDe(srcDark, doRender));
    // A proporção vai INLINE e só quando existe. Declará-la no core com fallback `auto` custou uma
    // medição em 15/08/2026: `auto` vence o `aspect-ratio: auto <width>/<height>` que o navegador
    // deriva dos atributos, e uma imagem com `width`/`height` e sem `ratio` saía com altura ZERO —
    // a regra escrita contra o salto de layout produzindo o salto. Sem prop, o navegador decide.
    const estilo = { ...(ratio ? { aspectRatio: ratio } : null), ...style };
    // Com moldura, o `style` e a classe do consumidor vão para ela; a captura fica só com a proporção.
    const daImagem = frame ? (ratio ? { aspectRatio: ratio } : undefined) : estilo;
    const classeDaImagem = (tema) => cx("image", fit === "contain" && "image-contain", srcDark && tema && `image-theme-${tema}`, !frame && className);
    const aoFalhar = (falhar) => (e) => { falhar(); onError?.(e); };
    const fotoClara = React.useRef(null), fotoEscura = React.useRef(null);
    React.useEffect(() => { avisarSeJaQuebrou(fotoClara.current); avisarSeJaQuebrou(fotoEscura.current); }, []);
    // O hook roda SEMPRE, antes de qualquer saída antecipada — trocar a ordem dos hooks entre
    // renders é o que o React proíbe, e o ramo do erro é uma saída antecipada.
    const elemento = useRender({ defaultTagName: "img", render, ref: fotoClara,
        // Os defaults vêm ANTES do spread do consumidor, e a ordem foi corrigida por um teste que
        // reprovou: escritos depois, `loading="eager"` numa imagem de topo de página era engolido pelo
        // nosso `lazy` — o componente prometia default e entregava imposição.
        props: { loading: "lazy", decoding: "async", ...props, alt,
            className: classeDaImagem("light"), style: daImagem, onError: aoFalhar(falharClara) } });
    // A captura do escuro é o MESMO elemento com outra fonte — o hook roda sempre (a ordem dos hooks
    // não pode mudar entre renders) e só sai na página quando há `srcDark`.
    const escuro = useRender({ defaultTagName: "img", render, ref: fotoEscura,
        props: { loading: "lazy", decoding: "async", ...props, src: srcDark, srcSet: undefined, alt,
            className: classeDaImagem("dark"), style: daImagem, onError: aoFalhar(falharEscura) } });
    // `role="img"` com `aria-label={alt}`: a caixa de erro continua sendo a imagem para quem usa
    // leitor de tela, com o mesmo texto alternativo. Sem isso o `alt` some junto com o `<img>`. Sem texto (`alt=""`, a foto de
    // enfeite), ela não é imagem: o nosso desenho já é `aria-hidden`, e o que o app põe no `fallback` continua no leitor.
    const substituto = (tema) => _jsx("span", { className: cx("image", "image-broken", fit === "contain" && "image-contain", srcDark && tema && `image-theme-${tema}`, !frame && className), style: daImagem, ...(alt ? { role: "img", "aria-label": alt } : null), children: fallback ?? (fallbackIcon === false ? null : _jsx(Icon, { name: fallbackIcon ?? "image" })) });
    const clara = quebrouClara ? substituto("light") : elemento;
    // As DUAS quebradas são um substituto só, sem tema: o `fallback` do app não se desenha duas vezes (os `id` repetiriam).
    const ambas = quebrouClara && quebrouEscura;
    const conteudo = srcDark ? _jsxs(_Fragment, { children: [ambas ? substituto() : clara, ambas ? null : quebrouEscura ? substituto("dark") : escuro] }) : clara;
    if (!frame)
        return conteudo;
    return _jsx("span", { className: cx("image-frame", `image-frame-${frame}`, className), style: style, children: conteudo });
}
export function Gallery({ items, label, selected, onSelect, zoom, ratio = "1/1", selectionMode = "single", selectedIds, onSelectionChange, hasMore, loading, onReachEnd, minTileWidth, className, style, ...props }) {
    const s = useAureaStrings();
    const [ampliado, setAmpliado] = React.useState(null);
    const multipla = selectionMode === "multiple";
    const interativo = !!onSelect || !!zoom || multipla;
    const aberto = items.find(i => i.id === ampliado);
    const escolhidos = new Set(selectedIds);
    const alternar = (id) => onSelectionChange?.(escolhidos.has(id) ? (selectedIds ?? []).filter(x => x !== id) : [...(selectedIds ?? []), id]);
    const fimRef = React.useRef(null);
    const avisar = React.useRef(onReachEnd);
    avisar.current = onReachEnd;
    React.useEffect(() => {
        const fim = fimRef.current;
        if (!fim || !hasMore || loading || typeof IntersectionObserver === "undefined")
            return;
        const obs = new IntersectionObserver(entradas => { if (entradas.some(e => e.isIntersecting))
            avisar.current?.(); });
        obs.observe(fim);
        return () => obs.disconnect();
    }, [hasMore, loading, items.length]);
    return _jsxs(_Fragment, { children: [_jsx("ul", { className: cx("gallery", className), "aria-label": label ?? s.galleryLabel, "aria-busy": loading || undefined, style: minTileWidth == null ? style : { "--gallery-min": typeof minTileWidth === "number" ? `${minTileWidth}px` : minTileWidth, ...style }, ...props, children: items.map(i => {
                    // LEGENDA VISÍVEL TORNA A MINIATURA DECORATIVA, e quem exigiu isso foi o axe, não a
                    // teoria: com `alt` e legenda dizendo a mesma coisa, ele reprova `image-redundant-alt` e o
                    // leitor de tela anuncia o texto DUAS vezes seguidas. É a regra de figura com legenda do
                    // WAI — quando o texto ao lado já diz, a imagem entra com `alt=""`. O `alt` de verdade não
                    // se perde: ele continua nomeando a foto AMPLIADA, que é onde não há legenda ao lado.
                    const foto = _jsx(Image, { src: i.src, alt: i.caption != null ? "" : i.alt, ratio: ratio });
                    const video = i.kind === "video";
                    const miolo = _jsxs(_Fragment, { children: [video
                                ? _jsxs("span", { className: "gallery-media", children: [foto, _jsxs(Badge, { className: "gallery-duration", children: [_jsx(Icon, { name: "play", size: "sm" }), _jsx("span", { className: "sr-only", children: ` ${s.galleryVideo}, ` }), i.duration != null && clockTime(i.duration)] })] })
                                : foto, i.caption != null && _jsx("span", { className: "gallery-caption", children: i.caption })] });
                    const marcado = multipla ? escolhidos.has(i.id) : i.id === selected;
                    return _jsx("li", { className: "gallery-item", children: interativo
                            ? (multipla
                                ? _jsx("button", { type: "button", className: cx("gallery-tile", marcado && "is-selected"), "aria-pressed": marcado, onClick: () => alternar(i.id), children: miolo })
                                : _jsx("button", { type: "button", className: cx("gallery-tile", marcado && "is-selected"), "aria-current": marcado ? "true" : undefined, onClick: () => { onSelect?.(i.id); if (zoom)
                                        setAmpliado(i.id); }, children: miolo }))
                            : miolo }, i.id);
                }) }), hasMore && _jsx("div", { ref: fimRef, className: "gallery-more", children: loading && _jsx(Spinner, {}) }), zoom && !multipla && _jsx(Dialog, { open: !!aberto, title: aberto ? (aberto.caption ?? aberto.alt) : "", onClose: () => setAmpliado(null), children: aberto && _jsx(Image, { src: aberto.src, alt: aberto.alt, fit: "contain" }) })] });
}
// ── Carousel (PLANO-1.0, item L1) ────────────────────────────────────────────────────────────
// MARCAÇÃO, NÃO MOTOR — e a pergunta que o item mandava decidir primeiro ("se `scroll-snap` do
// CSS cobre, o componente é marcação") foi respondida MEDINDO, não preferindo:
//
//   • as QUATRO referências embrulham o MESMO motor de carrossel de terceiro — medido em
//     15/08/2026 no fonte de cada uma, nas pastas de `Referencia/` (numa delas, nas quatro bases
//     que ela oferece). Nenhuma escreve um motor; todas pagam o mesmo;
//   • o `@base-ui/react` NÃO tem carrossel (medido: 46 pastas em `packages/react/src`, nenhuma
//     é carousel — a mesma medição que abriu a decisão de motor do Calendar);
//   • trazer esse motor seria DEPENDÊNCIA NOVA, que pelo `BUILDING.md` §3.3 interrompe o lote e
//     exige o Victor — para um componente que o navegador já sabe fazer;
//   • e o caminho SEM JavaScript nenhum ainda não serve: `::scroll-button()`/`::scroll-marker()`
//     (CSS Overflow 5) não são Baseline — pesquisado em 15/08/2026: Chrome/Edge 135+ têm,
//     o Safari 26.6 estava previsto para o fim deste mês e o Firefox segue "em desenvolvimento".
//     Um design system não pode entregar controle que só funciona num navegador.
//
// Então o motor é o CONTÊINER DE ROLAGEM nativo com `scroll-snap`, que é Baseline há anos e dá
// de graça o que esse motor reimplementa: arrasto por toque com inércia, rolagem por roda e
// teclado, e o encaixe no slide. O que sobra de JavaScript é o que o CSS ainda não tem — saber
// em QUAL slide se está, para desenhar o ponto aceso e desabilitar a seta do fim.
//
// A ANIMAÇÃO é do CSS, de propósito: `scrollBy` sem `behavior` resolve para o `scroll-behavior`
// computado do elemento, então `.carousel-track{scroll-behavior:smooth}` decide — e a regra de
// `prefers-reduced-motion` que o core já tem (`scroll-behavior:auto!important`) alcança este
// componente sem uma linha nova. Passar `behavior:"smooth"` daqui passaria POR CIMA dela.
//
// UM componente, não sete peças: raiz, conteúdo, item, seta de voltar, seta de avançar,
// grupo de indicadores e indicador é a decomposição da referência, e aqui ela custaria sete fichas para
// desenhar uma lista que rola. É o mesmo argumento que o `Stepper`, o `TreeView` e a `Sidebar`
// já resolveram: quem embrulha cada slide é o componente, e por isso o rótulo "Slide 3 de 8"
// nunca fica com o consumidor — que é onde ele seria esquecido.
//
// LIMITES DECLARADOS (todos são escopo menor que o da referência, `BUILDING.md` §Passo 5):
//   • sem laço infinito, sem autoplay e sem arrasto com o MOUSE — os três são do motor de terceiro e
//     nenhum deles apareceu na medição dos consumidores; laço, ainda por cima, não existe em
//     contêiner de rolagem nativo e voltaria a exigir motor;
//   • sem eixo vertical: não há uso medido, e o sprite não tem chevron para cima (a allowlist
//     do contrato tem `chevron--left/right/down`), então o eixo custaria glifo novo por nada;
//   • quantos slides aparecem por vez é CSS, não prop: `--carousel-slide` (default `100%`) é a
//     válvula no idioma do `--qr-size` e do `--datagrid-max-h`. É o caso de vários slides por vez da
//     referência, sem API nenhuma;
//   • em RTL a rolagem vai para o lado certo (o deslocamento é medido de centro a centro), mas
//     o GLIFO da seta não espelha — é uma linha de CSS que ninguém pediu e que nenhum teste
//     daqui mediria.
// O slide atual fica NO MEIO (pedido do Victor na bancada do 138a, 03/12/2026: *"a caixa nunca fica centralizada, ou seja
// as imagem sempre vão cortar"*): a distância se mede de centro a centro, e é a mesma nos dois sentidos de escrita. Com o
// slide de largura inteira (o padrão), o centro e o começo são o mesmo lugar: nada muda.
const desloc = (caixa, item) => (item.left + item.width / 2) - (caixa.left + caixa.width / 2);
// O tempo padrão de cada foto na rotação automática (o lote 151): um tempo de leitura, não de movimento.
const ROTACAO_PADRAO = 6000;
// Na escrita da direita para a esquerda a seta aponta para onde se lê: o ícone sai pela direção do provedor, como no
// `Breadcrumb` e no grupo que dobra da `Sidebar` — e não por `:dir()`, que o empacotador do app reescreve (13/11/2026).
export function Carousel({ children, label, controls = true, indicators = true, autoplay, className, style, ...props }) {
    const s = useAureaStrings();
    const rtl = useDirection() === "rtl";
    const trilho = React.useRef(null);
    const slides = React.Children.toArray(children);
    // Nasce com `fim:false` e não com `true`: no HTML estático do catálogo — e no primeiro quadro
    // de qualquer consumidor — ninguém mediu nada ainda, e um carrossel existe porque há mais
    // conteúdo do que cabe. Começar com as duas setas apagadas mostraria um controle morto numa
    // página sem JavaScript; a medição da montagem corrige o caso de um slide só.
    const [pos, setPos] = React.useState({ indice: 0, inicio: true, fim: false });
    const medir = React.useCallback(() => {
        const el = trilho.current;
        if (!el)
            return;
        const caixa = el.getBoundingClientRect();
        let indice = 0, perto = Infinity;
        [...el.children].forEach((filho, i) => {
            const d = Math.abs(desloc(caixa, filho.getBoundingClientRect()));
            if (d < perto) {
                perto = d;
                indice = i;
            }
        });
        // `Math.abs` no scrollLeft porque em RTL ele é NEGATIVO (de -max a 0) nos navegadores
        // atuais; sem isso, um carrossel em árabe nasceria com as duas setas no estado errado.
        const rolagem = Math.abs(el.scrollLeft), max = el.scrollWidth - el.clientWidth;
        const inicio = rolagem <= 1, fim = rolagem >= max - 1;
        // Devolver o MESMO objeto quando nada mudou faz o React não re-renderizar: `onScroll` dispara
        // dezenas de vezes por arrasto, e sem isto cada uma delas remontaria a fila de pontos.
        setPos(p => p.indice === indice && p.inicio === inicio && p.fim === fim ? p : { indice, inicio, fim });
    }, []);
    // `slides.length` na dependência: trocar a lista muda quem é o último, e a seta do fim
    // continuaria desabilitada sobre um carrossel que voltou a ter para onde ir.
    React.useEffect(() => { medir(); window.addEventListener("resize", medir); return () => window.removeEventListener("resize", medir); }, [medir, slides.length]);
    const irPara = (i) => {
        const el = trilho.current, alvo = el?.children[i];
        if (!el || !alvo)
            return;
        el.scrollBy({ left: desloc(el.getBoundingClientRect(), alvo.getBoundingClientRect()) });
    };
    // A ROTAÇÃO AUTOMÁTICA (o lote 151). O relógio é a própria pílula que esvazia (a animação do ponto aceso, no CSS): quando
    // ela termina, vai para a próxima. Parar é parar a pílula — o mouse em cima e o foco dentro pelo CSS; o botão, a tela e a
    // aba por aqui (`data-paused`). Com menos movimento, a rotação não liga (e o CSS não desenha a pílula).
    const raiz = React.useRef(null);
    const [roda, setRoda] = React.useState(false);
    const [pausado, setPausado] = React.useState(false);
    const [fora, setFora] = React.useState(false);
    const intervalo = typeof autoplay === "number" && autoplay > 0 ? autoplay : ROTACAO_PADRAO;
    React.useEffect(() => { setRoda(!!autoplay && indicators && slides.length > 1 && !reduzMovimento()); }, [autoplay, indicators, slides.length]);
    React.useEffect(() => {
        const el = raiz.current;
        if (!roda || !el)
            return;
        const ver = () => setFora(document.hidden);
        const io = typeof IntersectionObserver === "function" ? new IntersectionObserver(([e]) => setFora(!e?.isIntersecting || document.hidden)) : null;
        io?.observe(el);
        document.addEventListener("visibilitychange", ver);
        return () => { io?.disconnect(); document.removeEventListener("visibilitychange", ver); };
    }, [roda]);
    const proxima = (e) => { if (e.animationName === "aurea-carrossel-drena")
        irPara((pos.indice + 1) % slides.length); };
    // A11y pelo padrão APG de carrossel: a região se anuncia com `aria-roledescription="carousel"`
    // e nome próprio, cada slide é um `group` com "Slide N de M". O trilho é `tabIndex={0}` porque
    // conteúdo que rola tem de ser alcançável por teclado — é a regra `scrollable-region-focusable`
    // do axe, e é o que dá as setas de rolagem nativas sem interceptar tecla nenhuma.
    //
    // Os slides fora da vista NÃO ficam `inert`: aqui todos existem no DOM e na árvore de
    // acessibilidade, como em qualquer lista que rola. Escondê-los seria esconder as fotos 2 a 8 de
    // quem usa leitor de tela para ganhar uma ordem de Tab mais curta.
    return _jsxs("div", { ref: raiz, className: cx("carousel", className), role: "region", "aria-roledescription": "carousel", "aria-label": label ?? s.carouselLabel, "data-autoplay": roda ? "" : undefined, "data-paused": roda && pausado ? "" : undefined, "data-offscreen": roda && fora ? "" : undefined, style: roda ? { "--carousel-interval": `${intervalo}ms`, ...style } : style, ...props, children: [_jsx("div", { ref: trilho, className: "carousel-track", tabIndex: 0, onScroll: medir, children: slides.map((slide, i) => _jsx("div", { className: "carousel-slide", role: "group", "aria-roledescription": "slide", "aria-label": `${s.carouselSlide} ${i + 1} ${s.positionOf} ${slides.length}`, children: slide }, i)) }), (controls || indicators) && _jsxs("div", { className: "carousel-controls", children: [controls && _jsx(IconButton, { icon: rtl ? "caret-right" : "caret-left", label: s.carouselPrev, size: "sm", disabled: pos.inicio, onClick: () => irPara(pos.indice - 1) }), (indicators || roda) && _jsxs("div", { className: "carousel-dots", children: [indicators && slides.map((_, i) => _jsx("button", { type: "button", className: "carousel-dot", "aria-current": i === pos.indice ? "true" : undefined, "aria-label": `${s.carouselSlide} ${i + 1}`, onClick: () => irPara(i), onAnimationEnd: i === pos.indice ? proxima : undefined }, i)), roda && _jsx(IconButton, { icon: pausado ? "play" : "pause", label: pausado ? s.mediaPlay : s.mediaPause, size: "sm", variant: "ghost", className: "carousel-pause", onClick: () => setPausado(p => !p) })] }), controls && _jsx(IconButton, { icon: rtl ? "caret-left" : "caret-right", label: s.carouselNext, size: "sm", disabled: pos.fim, onClick: () => irPara(pos.indice + 1) })] })] });
}
