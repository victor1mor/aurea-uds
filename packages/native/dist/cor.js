const limitar = (n, min, max) => Math.min(max, Math.max(min, n));
const HEX = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
export function parseHex(texto) {
    if (texto.length > 16)
        return null;
    const m = HEX.exec(texto.trim());
    if (!m)
        return null;
    const h = m[1].length <= 4 ? m[1].replace(/./g, (c) => c + c) : m[1];
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16),
        a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1 };
}
export function toHex({ r, g, b, a }) {
    const dois = (n) => Math.round(limitar(n, 0, 255)).toString(16).padStart(2, "0");
    const alfa = a === undefined || a >= 1 ? "" : dois(a * 255);
    return `#${dois(r)}${dois(g)}${dois(b)}${alfa}`;
}
const NUM = "(\\d{1,3}(?:\\.\\d+)?)";
const FUNCAO = new RegExp(`^(rgb|hsl|hsb)a?\\(\\s*${NUM}(deg|%)?\\s*[, ]\\s*${NUM}(%)?\\s*[, ]\\s*${NUM}(%)?\\s*(?:[,/]\\s*(\\d*(?:\\.\\d+)?)(%)?\\s*)?\\)$`, "i");
export function parseColor(texto) {
    if (texto.length > 64)
        return null;
    const t = texto.trim();
    const hex = parseHex(t);
    if (hex)
        return { ...rgbToHsb(hex), a: hex.a };
    const m = FUNCAO.exec(t);
    if (!m)
        return null;
    const [, fn, v1, , v2, , v3, , va, pa] = m;
    const n1 = Number(v1), n2 = Number(v2), n3 = Number(v3);
    const a = va === undefined || va === "" ? 1 : limitar(pa ? Number(va) / 100 : Number(va), 0, 1);
    const tipo = fn.toLowerCase();
    if (tipo === "rgb") {
        if (n1 > 255 || n2 > 255 || n3 > 255)
            return null;
        return { ...rgbToHsb({ r: n1, g: n2, b: n3 }), a };
    }
    if (n1 > 360 || n2 > 100 || n3 > 100)
        return null;
    if (tipo === "hsb")
        return { h: n1 % 360, s: n2 / 100, b: n3 / 100, a };
    return { ...hslParaHsb(n1 % 360, n2 / 100, n3 / 100), a };
}
export const corToHex = (c) => toHex({ ...hsbToRgb(c), a: c.a });
function matiz(r, g, b, max, d) {
    if (d === 0)
        return 0;
    const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return h * 60;
}
export function rgbToHsb({ r, g, b }) {
    const [R, G, B] = [r / 255, g / 255, b / 255];
    const max = Math.max(R, G, B), d = max - Math.min(R, G, B);
    return { h: matiz(R, G, B, max, d), s: max === 0 ? 0 : d / max, b: max };
}
export function hsbToRgb({ h, s, b }) {
    const f = (n) => {
        const k = (n + h / 60) % 6;
        return 255 * (b - b * s * Math.max(0, Math.min(k, 4 - k, 1)));
    };
    return { r: f(5), g: f(3), b: f(1) };
}
export function rgbToHsl({ r, g, b }) {
    const [R, G, B] = [r / 255, g / 255, b / 255];
    const max = Math.max(R, G, B), min = Math.min(R, G, B), d = max - min, l = (max + min) / 2;
    return { h: matiz(R, G, B, max, d), s: d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1)), l };
}
export function hslToRgb({ h, s, l }) {
    const a = s * Math.min(l, 1 - l);
    const f = (n) => {
        const k = (n + h / 30) % 12;
        return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
    };
    return { r: f(0), g: f(8), b: f(4) };
}
function hsbParaHsl(c) {
    const l = c.b * (1 - c.s / 2);
    return { l, s: l === 0 || l === 1 ? 0 : (c.b - l) / Math.min(l, 1 - l) };
}
function hslParaHsb(h, s, l, anterior) {
    const b = l + s * Math.min(l, 1 - l);
    return { h, s: b === 0 ? (anterior?.s ?? 0) : 2 * (1 - l / b), b };
}
export function channelRange(ch) {
    if (ch === "hue")
        return { min: 0, max: 360, step: 1, page: 15 };
    if (ch === "red" || ch === "green" || ch === "blue")
        return { min: 0, max: 255, step: 1, page: 17 };
    if (ch === "alpha")
        return { min: 0, max: 1, step: 0.01, page: 0.1 };
    return { min: 0, max: 100, step: 1, page: 10 };
}
export function spaceOf(ch, pedido) {
    if (ch === "lightness")
        return "hsl";
    if (ch === "brightness")
        return "hsb";
    if (ch === "red" || ch === "green" || ch === "blue")
        return "rgb";
    return pedido === "rgb" && ch !== "alpha" ? "hsb" : pedido ?? "hsb";
}
export function getChannel(c, ch, space = spaceOf(ch)) {
    if (ch === "alpha")
        return c.a;
    if (ch === "hue")
        return c.h;
    if (space === "rgb") {
        const rgb = hsbToRgb(c);
        return ch === "red" ? rgb.r : ch === "green" ? rgb.g : rgb.b;
    }
    if (space === "hsl") {
        const v = hsbParaHsl(c);
        return (ch === "lightness" ? v.l : v.s) * 100;
    }
    return (ch === "brightness" ? c.b : c.s) * 100;
}
export function setChannel(c, ch, v, space = spaceOf(ch)) {
    const { min, max } = channelRange(ch);
    const n = limitar(v, min, max);
    if (ch === "alpha")
        return { ...c, a: n };
    if (ch === "hue")
        return { ...c, h: n };
    if (space === "rgb") {
        const rgb = { ...hsbToRgb(c), [ch === "red" ? "r" : ch === "green" ? "g" : "b"]: n };
        const novo = rgbToHsb(rgb);
        return { h: novo.s === 0 || novo.b === 0 ? c.h : novo.h, s: novo.b === 0 ? c.s : novo.s, b: novo.b, a: c.a };
    }
    if (space === "hsl") {
        const atual = hsbParaHsl(c);
        const s = ch === "saturation" ? n / 100 : atual.s, l = ch === "lightness" ? n / 100 : atual.l;
        return { ...hslParaHsb(c.h, s, l, c), a: c.a };
    }
    return { ...c, [ch === "brightness" ? "b" : "s"]: n / 100 };
}
function matizPeloNome(h, l) {
    if (h >= 15 && h < 70 && l < 0.35)
        return "brown";
    if ((h >= 330 || h < 15) && l > 0.7)
        return "pink";
    if (h < 15 || h >= 345)
        return "red";
    if (h < 45)
        return "orange";
    if (h < 70)
        return "yellow";
    if (h < 170)
        return "green";
    if (h < 190)
        return "cyan";
    if (h < 255)
        return "blue";
    if (h < 290)
        return "purple";
    return "magenta";
}
export function colorName(rgb, s) {
    const { h, l } = rgbToHsl(rgb);
    const { s: forca, b: brilho } = rgbToHsb(rgb);
    let hue;
    let claridade;
    let croma;
    if (l >= 0.95)
        hue = "white";
    else if (l <= 0.08)
        hue = "black";
    else if (forca < 0.12)
        hue = "gray";
    else {
        hue = matizPeloNome(h, l);
        croma = forca >= 0.8 && brilho >= 0.8 ? "vivid" : forca < 0.4 ? (brilho >= 0.85 ? "pale" : "grayish") : undefined;
    }
    if (croma !== "pale" && hue !== "white" && hue !== "black" && hue !== "brown" && hue !== "pink") {
        claridade = l < 0.2 ? "veryDark" : l < 0.35 ? "dark" : l > 0.85 ? "veryLight" : l > 0.7 ? "light" : undefined;
    }
    return s.colorNameFormat
        .replace("{lightness}", claridade ? s.colorTone[claridade] : "")
        .replace("{chroma}", croma ? s.colorTone[croma] : "")
        .replace("{hue}", s.colorHue[hue])
        .replace(/\s+/g, " ").trim();
}
export function formatChannel(ch, v) {
    if (ch === "hue")
        return `${Math.round(v)}°`;
    if (ch === "alpha")
        return `${Math.round(v * 100)}%`;
    if (ch === "red" || ch === "green" || ch === "blue")
        return `${Math.round(v)}`;
    return `${Math.round(v)}%`;
}
export function trackColors(c, ch, space = spaceOf(ch)) {
    const { min, max } = channelRange(ch);
    const cheia = (cor) => ({ cor, alfa: 1 });
    if (ch === "hue")
        return [0, 60, 120, 180, 240, 300, 360].map((h) => cheia(puro(h)));
    if (ch === "alpha")
        return [{ cor: opaca(c), alfa: 0 }, cheia(opaca(c))];
    const pontos = ch === "lightness" ? [min, (max - min) / 2, max] : [min, max];
    return pontos.map((v) => cheia(opaca(setChannel(c, ch, v, space))));
}
const opaca = (c) => toHex(hsbToRgb(c));
const puro = (h) => opaca({ h, s: 1, b: 1, a: 1 });
export const pureHue = (h) => puro(h);
