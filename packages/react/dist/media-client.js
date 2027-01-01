"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from "react";
import { useRender } from "@base-ui/react/use-render";
import { avisarSeJaQuebrou, cx, useAureaStrings } from "./internal.js";
import { useDirection } from "@base-ui/react/direction-provider";
import { Icon } from "./system.js";
import { IconButton } from "./actions.js";
import { entrarDeLado, entrarDoBorrao, molaDoToken, podeAnimar, tempoDaFolha } from "./vida-client.js";
import { reduzMovimento } from "./pure.js";
import { Dialog } from "./overlays.js";
import { Badge, Spinner } from "./feedback.js";
function clockTime(sec) { if (!Number.isFinite(sec) || sec < 0)
    sec = 0; const m = Math.floor(sec / 60), s = Math.floor(sec % 60); return `${m}:${String(s).padStart(2, "0")}`; }
export function spokenTime(sec) { if (!Number.isFinite(sec) || sec < 0)
    sec = 0; const m = Math.floor(sec / 60), s = Math.floor(sec % 60); const mp = m === 1 ? "minute" : "minutes", sp = s === 1 ? "second" : "seconds"; return m && s ? `${m} ${mp} and ${s} ${sp}` : m ? `${m} ${mp}` : `${s} ${sp}`; }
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
    React.useEffect(() => { const on = () => setFullscreen(document.fullscreenElement === boxRef.current); document.addEventListener("fullscreenchange", on); return () => document.removeEventListener("fullscreenchange", on); }, []);
    const m = () => mediaRef.current;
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
    const esvaziar = () => { const el = m(); setCurrent(0); setDuration(0); setBuffered(0); if (el && !el.autoplay)
        setPlaying(false); };
    const skip = (d) => { const el = m(); if (el) {
        pular();
        el.currentTime = Math.max(0, Math.min(el.currentTime + d, el.duration || Infinity));
    } };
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
    React.useEffect(() => {
        const el = m(), faixas = el?.textTracks;
        if (!el || !faixas?.addEventListener)
            return;
        const ler = () => { if (el.readyState < 1)
            return; setHasCaptions(faixas.length > 0); setCaptionsOn(faixas[0]?.mode === "showing"); };
        const quando = ["change", "addtrack", "removetrack"];
        quando.forEach(q => faixas.addEventListener(q, ler));
        return () => quando.forEach(q => faixas.removeEventListener(q, ler));
    }, [kind]);
    const playedPct = duration > 0 ? Math.min(100, (current / duration) * 100) : 0;
    const bufferedPct = duration > 0 ? Math.min(100, (buffered / duration) * 100) : 0;
    const volPct = muted ? 0 : Math.round(volume * 100);
    const valueText = duration > 0 ? `${spokenTime(current)} of ${spokenTime(duration)}` : spokenTime(current);
    const MediaTag = kind === "audio" ? "audio" : "video";
    const tocar = React.useRef(null);
    const tocou = React.useRef(playing);
    React.useLayoutEffect(() => { if (tocou.current === playing)
        return; tocou.current = playing; entrarDoBorrao(tocar.current?.querySelector(".icon"), 0); }, [playing]);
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
    const ultimo = React.useRef(null);
    const perguntar = (el) => { if (!el.muted)
        el.play()?.catch((e) => { if (e?.name === "NotAllowedError" && mediaRef.current === el)
            setPlaying(false); }); };
    const mudoDoApp = React.useRef(false);
    React.useLayoutEffect(() => { mudoDoApp.current = !!rest.muted; });
    const ligar = React.useCallback((el) => {
        mediaRef.current = el;
        const antes = ultimo.current;
        if (el) {
            ultimo.current = el;
            if (antes && antes !== el) {
                el.volume = antes.volume;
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
                            if (el && (el.networkState === 3 || (e.target === el && el.paused)))
                                setPlaying(false);
                            onError?.(e);
                        }, onPlay: (e) => { setPlaying(true); onPlay?.(e); }, onPause: (e) => { setPlaying(false); onPause?.(e); }, onEnded: (e) => { setPlaying(false); onEnded?.(e); }, onTimeUpdate: (e) => { const el = m(); if (el)
                            setCurrent(el.currentTime); onTimeUpdate?.(e); }, onLoadedMetadata: (e) => { onMeta(); onLoadedMetadata?.(e); }, onDurationChange: (e) => { const el = m(); if (el)
                            setDuration(el.duration); onDurationChange?.(e); }, onProgress: (e) => { syncBuf(); onProgress?.(e); }, onVolumeChange: (e) => { syncVol(); onVolumeChange?.(e); }, children: children })] }), kind === "video" && title && _jsx("div", { className: "media-overlay-title", children: _jsxs("div", { children: [_jsx("strong", { children: title }), subtitle && _jsx("span", { children: subtitle })] }) }), _jsxs("div", { className: "media-controls", children: [_jsxs("div", { ref: seekRef, className: "media-seek", style: { "--media-played": `${playedPct}%` }, children: [_jsxs("div", { className: "media-seek-track", children: [_jsx("span", { className: "media-seek-buffered", style: { width: `${bufferedPct}%` } }), _jsx("span", { className: "media-seek-played" })] }), _jsx("input", { type: "range", min: 0, max: duration > 0 ? duration : 0, step: "any", value: Math.min(current, duration || 0), "aria-label": s.mediaSeek, "aria-valuetext": valueText, onChange: e => seek(Number(e.target.value)) })] }), _jsxs("div", { className: "media-control-row", children: [_jsxs("div", { className: "media-control-group", children: [_jsx("button", { ref: tocar, className: "media-control", type: "button", "aria-label": playing ? s.mediaPause : s.mediaPlay, onClick: togglePlay, children: _jsx(Icon, { name: playing ? "pause" : "play" }) }), _jsx("button", { className: "media-control", type: "button", "aria-label": s.mediaSkipBack, onClick: () => skip(-10), children: _jsx(Icon, { name: "clock-counter-clockwise" }) }), _jsx("button", { className: "media-control", type: "button", "aria-label": s.mediaSkipForward, onClick: () => skip(10), children: _jsx(Icon, { name: "clock-clockwise" }) }), _jsxs("span", { className: "media-time", children: [clockTime(current), " / ", clockTime(duration)] })] }), _jsxs("div", { className: "media-control-group", children: [_jsx("button", { className: "media-control", type: "button", "aria-label": muted ? s.mediaUnmute : s.mediaMute, onClick: toggleMute, children: _jsx(Icon, { name: muted || volume === 0 ? "speaker-slash" : "speaker-high" }) }), _jsx("input", { className: "media-volume", type: "range", min: 0, max: 100, value: volPct, "aria-label": s.mediaVolume, "aria-valuetext": `${volPct}%`, onChange: e => setVol(Number(e.target.value) / 100) }), hasCaptions && _jsx("button", { className: cx("media-control", captionsOn && "active"), type: "button", "aria-label": captionsOn ? s.mediaCaptionsHide : s.mediaCaptionsShow, "aria-pressed": captionsOn, onClick: toggleCaptions, children: _jsx(Icon, { name: "closed-captioning" }) }), kind === "video" && _jsx("button", { className: "media-control", type: "button", "aria-label": fullscreen ? s.mediaFullscreenExit : s.mediaFullscreenEnter, onClick: toggleFullscreen, children: _jsx(Icon, { name: fullscreen ? "arrows-in" : "arrows-out" }) })] })] })] })] });
}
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
function useFalhou(partes) {
    const [ruim, setRuim] = React.useState(null);
    const falhou = !!ruim && (partes.every(p => p === "") || partes.every((p, i) => p === ruim[i]));
    if (ruim && !falhou)
        setRuim(null);
    return [falhou, () => setRuim(partes)];
}
const enderecoDe = (...fontes) => fontes.map(f => (typeof f === "object" && f ? f.src : f) ?? "");
export function Image({ ratio, fit, alt, className, style, render, onError, frame, source, sourceDark, srcDark: escura, fallback, fallbackIcon, ...props }) {
    const srcDark = sourceDark ?? escura;
    if (source !== undefined)
        props = { ...props, src: source };
    const doRender = render?.props?.src;
    const [quebrouClara, falharClara] = useFalhou(enderecoDe(props.src, props.srcSet, doRender));
    const [quebrouEscura, falharEscura] = useFalhou(enderecoDe(srcDark, doRender));
    const estilo = { ...(ratio ? { aspectRatio: ratio } : null), ...style };
    const daImagem = frame ? (ratio ? { aspectRatio: ratio } : undefined) : estilo;
    const classeDaImagem = (tema) => cx("image", fit === "contain" && "image-contain", srcDark && tema && `image-theme-${tema}`, !frame && className);
    const aoFalhar = (falhar) => (e) => { falhar(); onError?.(e); };
    const fotoClara = React.useRef(null), fotoEscura = React.useRef(null);
    React.useEffect(() => { avisarSeJaQuebrou(fotoClara.current); avisarSeJaQuebrou(fotoEscura.current); }, []);
    const elemento = useRender({ defaultTagName: "img", render, ref: fotoClara,
        props: { loading: "lazy", decoding: "async", ...props, alt,
            className: classeDaImagem("light"), style: daImagem, onError: aoFalhar(falharClara) } });
    const escuro = useRender({ defaultTagName: "img", render, ref: fotoEscura,
        props: { loading: "lazy", decoding: "async", ...props, src: srcDark, srcSet: undefined, alt,
            className: classeDaImagem("dark"), style: daImagem, onError: aoFalhar(falharEscura) } });
    const substituto = (tema) => _jsx("span", { className: cx("image", "image-broken", fit === "contain" && "image-contain", srcDark && tema && `image-theme-${tema}`, !frame && className), style: daImagem, ...(alt ? { role: "img", "aria-label": alt } : null), children: fallback ?? (fallbackIcon === false ? null : _jsx(Icon, { name: fallbackIcon ?? "image" })) });
    const clara = quebrouClara ? substituto("light") : elemento;
    const ambas = quebrouClara && quebrouEscura;
    const conteudo = srcDark ? _jsxs(_Fragment, { children: [ambas ? substituto() : clara, ambas ? null : quebrouEscura ? substituto("dark") : escuro] }) : clara;
    if (!frame)
        return conteudo;
    return _jsx("span", { className: cx("image-frame", `image-frame-${frame}`, className), style: style, children: conteudo });
}
export function Gallery({ items, label, selectedId, selected: selectedAntigo, onSelect, zoom, ratio = "1/1", selectionMode = "single", selectedIds, onSelectionChange, hasMore, loading, onEndReached, onReachEnd, minTileWidth, className, style, ...props }) {
    const selected = selectedId === undefined ? selectedAntigo : selectedId ?? undefined;
    const s = useAureaStrings();
    const [ampliado, setAmpliado] = React.useState(null);
    const multipla = selectionMode === "multiple";
    const interativo = !!onSelect || !!zoom || multipla;
    const aberto = items.find(i => i.id === ampliado);
    const escolhidos = new Set(selectedIds);
    const alternar = (id) => onSelectionChange?.(escolhidos.has(id) ? (selectedIds ?? []).filter(x => x !== id) : [...(selectedIds ?? []), id]);
    const fimRef = React.useRef(null);
    const noFim = () => { onEndReached?.(); onReachEnd?.(); };
    const avisar = React.useRef(noFim);
    avisar.current = noFim;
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
const desloc = (caixa, item) => (item.left + item.width / 2) - (caixa.left + caixa.width / 2);
const ROTACAO_PADRAO = 6000;
export function Carousel({ children, label, controls = true, indicators = true, autoplay, className, style, ...props }) {
    const s = useAureaStrings();
    const rtl = useDirection() === "rtl";
    const trilho = React.useRef(null);
    const slides = React.Children.toArray(children);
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
        const rolagem = Math.abs(el.scrollLeft), max = el.scrollWidth - el.clientWidth;
        const inicio = rolagem <= 1, fim = rolagem >= max - 1;
        setPos(p => p.indice === indice && p.inicio === inicio && p.fim === fim ? p : { indice, inicio, fim });
    }, []);
    React.useEffect(() => { medir(); window.addEventListener("resize", medir); return () => window.removeEventListener("resize", medir); }, [medir, slides.length]);
    const irPara = (i) => {
        const el = trilho.current, alvo = el?.children[i];
        if (!el || !alvo)
            return;
        el.scrollBy({ left: desloc(el.getBoundingClientRect(), alvo.getBoundingClientRect()) });
    };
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
    return _jsxs("div", { ref: raiz, className: cx("carousel", className), role: "region", "aria-roledescription": "carousel", "aria-label": label ?? s.carouselLabel, "data-autoplay": roda ? "" : undefined, "data-paused": roda && pausado ? "" : undefined, "data-offscreen": roda && fora ? "" : undefined, style: roda ? { "--carousel-interval": `${intervalo}ms`, ...style } : style, ...props, children: [_jsx("div", { ref: trilho, className: "carousel-track", tabIndex: 0, onScroll: medir, children: slides.map((slide, i) => _jsx("div", { className: "carousel-slide", role: "group", "aria-roledescription": "slide", "aria-label": `${s.carouselSlide} ${i + 1} ${s.positionOf} ${slides.length}`, children: slide }, i)) }), (controls || indicators) && _jsxs("div", { className: "carousel-controls", children: [controls && _jsx(IconButton, { icon: rtl ? "caret-right" : "caret-left", label: s.carouselPrev, size: "sm", disabled: pos.inicio, onClick: () => irPara(pos.indice - 1) }), (indicators || roda) && _jsxs("div", { className: "carousel-dots", children: [indicators && slides.map((_, i) => _jsx("button", { type: "button", className: "carousel-dot", "aria-current": i === pos.indice ? "true" : undefined, "aria-label": `${s.carouselSlide} ${i + 1}`, onClick: () => irPara(i), onAnimationEnd: i === pos.indice ? proxima : undefined }, i)), roda && _jsx(IconButton, { icon: pausado ? "play" : "pause", label: pausado ? s.mediaPlay : s.mediaPause, size: "sm", variant: "ghost", className: "carousel-pause", onClick: () => setPausado(p => !p) })] }), controls && _jsx(IconButton, { icon: rtl ? "caret-left" : "caret-right", label: s.carouselNext, size: "sm", disabled: pos.fim, onClick: () => irPara(pos.indice + 1) })] })] });
}
