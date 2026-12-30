// Aurea — os desenhos da marca (SVG) viram PNG e ICO na montagem do site, sem dependência nova (item 48, 29/12/2026).
// O `montar-site.mjs` roda na CI do site, sem navegador; por isso o desenhista é daqui, e só entende o que os arquivos de
// `apps/catalog/assets/logo/` usam: `path` (M L H V C Q A Z, em coordenada absoluta), `circle`, `ellipse`, `g` e `transform`
// com `translate`, `rotate` e `scale`, e `fill` liso. Qualquer outra coisa PARA a montagem, em vez de sair desenhada errada.
import {crc32, deflateSync} from "node:zlib";

const IDENTIDADE = [1, 0, 0, 1, 0, 0];
const junta = ([a, b, c, d, e, f], [g, h, i, j, k, l]) => [a * g + c * h, b * g + d * h, a * i + c * j, b * i + d * j, a * k + c * l + e, b * k + d * l + f];
const aplica = ([a, b, c, d, e, f], [x, y]) => [a * x + c * y + e, b * x + d * y + f];

function transformacao(texto = "") {
  let m = IDENTIDADE;
  for (const [, nome, args] of texto.matchAll(/(\w+)\(([^)]*)\)/g)) {
    const n = args.trim().split(/[\s,]+/).map(Number);
    if (nome === "translate") m = junta(m, [1, 0, 0, 1, n[0], n[1] ?? 0]);
    else if (nome === "scale") m = junta(m, [n[0], 0, 0, n[1] ?? n[0], 0, 0]);
    else if (nome === "rotate" && n.length === 1) {
      const r = n[0] * Math.PI / 180;
      m = junta(m, [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0]);
    } else throw new Error(`desenho-png: transform "${nome}(${args})" não é suportado`);
  }
  return m;
}

/** O arco do SVG (`A`) em pontos, pela conversão da própria especificação (parametrização pelo centro). */
function arco([x1, y1], rx, ry, giro, grande, sentido, [x2, y2], passos) {
  const f = giro * Math.PI / 180, cos = Math.cos(f), sen = Math.sin(f);
  const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2;
  const u = cos * dx + sen * dy, v = -sen * dx + cos * dy;
  rx = Math.abs(rx); ry = Math.abs(ry);
  const sobra = (u * u) / (rx * rx) + (v * v) / (ry * ry);
  if (sobra > 1) { const s = Math.sqrt(sobra); rx *= s; ry *= s; }
  const num = rx * rx * ry * ry - rx * rx * v * v - ry * ry * u * u;
  const k = (grande === sentido ? -1 : 1) * Math.sqrt(Math.max(0, num / (rx * rx * v * v + ry * ry * u * u)));
  const cu = k * rx * v / ry, cv = -k * ry * u / rx;
  const cx = cos * cu - sen * cv + (x1 + x2) / 2, cy = sen * cu + cos * cv + (y1 + y2) / 2;
  const angulo = (ax, ay, bx, by) => Math.atan2(ax * by - ay * bx, ax * bx + ay * by);
  const ini = angulo(1, 0, (u - cu) / rx, (v - cv) / ry);
  let delta = angulo((u - cu) / rx, (v - cv) / ry, (-u - cu) / rx, (-v - cv) / ry);
  if (!sentido && delta > 0) delta -= 2 * Math.PI;
  if (sentido && delta < 0) delta += 2 * Math.PI;
  return Array.from({length: passos}, (_, i) => {
    const t = ini + delta * (i + 1) / passos;
    return [cx + rx * Math.cos(t) * cos - ry * Math.sin(t) * sen, cy + rx * Math.cos(t) * sen + ry * Math.sin(t) * cos];
  });
}

/** Os contornos (listas de pontos) de um `d`. */
function contornos(d) {
  const pedacos = d.match(/[A-Za-z]|-?(?:\d*\.)?\d+(?:e-?\d+)?/g) ?? [];
  const PASSOS = 48;
  const saida = [];
  let atual = null, ponto = [0, 0], cmd = null, i = 0;
  const num = () => Number(pedacos[i++]);
  const par = () => [num(), num()];
  const soma = (p) => { atual.push(p); ponto = p; };
  while (i < pedacos.length) {
    if (/[A-Za-z]/.test(pedacos[i])) cmd = pedacos[i++];
    if (cmd === "M") { ponto = par(); atual = [ponto]; saida.push(atual); cmd = "L"; }
    else if (cmd === "L") soma(par());
    else if (cmd === "H") soma([num(), ponto[1]]);
    else if (cmd === "V") soma([ponto[0], num()]);
    else if (cmd === "C" || cmd === "Q") {
      const p0 = ponto, c = cmd === "C" ? [par(), par(), par()] : [par(), par()];
      for (let k = 1; k <= PASSOS; k++) {
        const t = k / PASSOS, m = 1 - t;
        const mistura = (e) => c.length === 3
          ? m * m * m * p0[e] + 3 * m * m * t * c[0][e] + 3 * m * t * t * c[1][e] + t * t * t * c[2][e]
          : m * m * p0[e] + 2 * m * t * c[0][e] + t * t * c[1][e];
        soma([mistura(0), mistura(1)]);
      }
    } else if (cmd === "A") {
      const [rx, ry] = par(), giro = num(), grande = num(), sentido = num(), fim = par();
      for (const p of arco(ponto, rx, ry, giro, grande, sentido, fim, PASSOS)) soma(p);
    } else if (cmd === "Z" || cmd === "z") { ponto = atual[0]; cmd = null; }
    else throw new Error(`desenho-png: o comando "${cmd}" do path não é suportado`);
  }
  return saida;
}

const elipse = (cx, cy, rx, ry) => [Array.from({length: 96}, (_, i) =>
  [cx + rx * Math.cos(i * Math.PI / 48), cy + ry * Math.sin(i * Math.PI / 48)])];

/** As formas de um SVG, na ordem em que pintam: `{cor, contornos}` já nas coordenadas do SVG. */
export function formas(svg) {
  const lista = [], pilha = [{m: IDENTIDADE, cor: "#000000"}];
  for (const [marca, fecha, nome, atributos] of svg.matchAll(/<(\/?)([a-zA-Z]+)\b([^>]*?)\/?>/g)) {
    if (nome === "svg") continue;
    if (nome === "g" && fecha) { pilha.pop(); continue; }
    const a = Object.fromEntries([...atributos.matchAll(/([\w:-]+)="([^"]*)"/g)].map((x) => [x[1], x[2]]));
    const m = junta(pilha.at(-1).m, transformacao(a.transform));
    const cor = a.fill ?? pilha.at(-1).cor;
    if (nome === "g") { pilha.push({m, cor}); if (marca.endsWith("/>")) pilha.pop(); continue; }
    const c = nome === "path" ? contornos(a.d)
      : nome === "circle" ? elipse(+a.cx || 0, +a.cy || 0, +a.r, +a.r)
      : nome === "ellipse" ? elipse(+a.cx || 0, +a.cy || 0, +a.rx, +a.ry) : null;
    if (!c) throw new Error(`desenho-png: o elemento <${nome}> não é suportado`);
    lista.push({cor, contornos: c.map((pontos) => pontos.map((p) => aplica(m, p)))});
  }
  return lista;
}

/** A caixa (em coordenadas do SVG) que as formas ocupam. */
export function caixa(lista) {
  const todos = lista.flatMap((f) => f.contornos.flat());
  const x = todos.map((p) => p[0]), y = todos.map((p) => p[1]);
  const x0 = Math.min(...x), y0 = Math.min(...y);
  return {x: x0, y: y0, largura: Math.max(...x) - x0, altura: Math.max(...y) - y0};
}

const rgb = (hex) => {
  const h = hex.replace("#", "");
  const cheio = h.length === 3 ? [...h].map((c) => c + c).join("") : h;
  if (!/^[0-9a-f]{6}$/i.test(cheio)) throw new Error(`desenho-png: a cor "${hex}" não é um hexadecimal`);
  return [0, 2, 4].map((i) => parseInt(cheio.slice(i, i + 2), 16));
};

/**
 * Desenha as formas numa tela `largura × altura`, com o desenho centrado e cabendo em `maxLargura × maxAltura`.
 * Sem `fundo`, a tela é transparente. O resultado é RGBA, 4 bytes por ponto.
 */
export function pintar(lista, {largura, altura, maxLargura = largura, maxAltura = altura, fundo = null}) {
  const c = caixa(lista);
  const escala = Math.min(maxLargura / c.largura, maxAltura / c.altura);
  const ox = (largura - c.largura * escala) / 2 - c.x * escala, oy = (altura - c.altura * escala) / 2 - c.y * escala;
  const tela = Buffer.alloc(largura * altura * 4);
  if (fundo) { const [r, g, b] = rgb(fundo); for (let i = 0; i < tela.length; i += 4) tela.set([r, g, b, 255], i); }
  const FATIAS = 8;
  const coberta = new Float32Array(largura);
  for (const forma of lista) {
    const cor = rgb(forma.cor);
    const arestas = [];
    for (const contorno of forma.contornos) {
      contorno.forEach((p, i) => {
        const q = contorno[(i + 1) % contorno.length];
        const x1 = p[0] * escala + ox, y1 = p[1] * escala + oy, x2 = q[0] * escala + ox, y2 = q[1] * escala + oy;
        if (y1 !== y2) arestas.push(y1 < y2 ? [x1, y1, x2, y2, 1] : [x2, y2, x1, y1, -1]);
      });
    }
    if (!arestas.length) continue;
    const de = Math.max(0, Math.floor(Math.min(...arestas.map((a) => a[1]))));
    const ate = Math.min(altura - 1, Math.ceil(Math.max(...arestas.map((a) => a[3]))));
    for (let y = de; y <= ate; y++) {
      coberta.fill(0);
      for (let s = 0; s < FATIAS; s++) {
        const yy = y + (s + 0.5) / FATIAS;
        const cortes = arestas.filter((a) => a[1] <= yy && yy < a[3])
          .map((a) => [a[0] + (a[2] - a[0]) * (yy - a[1]) / (a[3] - a[1]), a[4]]).sort((a, b) => a[0] - b[0]);
        let volta = 0;
        for (let i = 0; i < cortes.length - 1; i++) {
          volta += cortes[i][1];
          if (!volta) continue;
          const x0 = Math.max(0, cortes[i][0]), x1 = Math.min(largura, cortes[i + 1][0]);
          for (let x = Math.floor(x0); x < x1; x++) coberta[x] += (Math.min(x1, x + 1) - Math.max(x0, x)) / FATIAS;
        }
      }
      for (let x = 0; x < largura; x++) {
        const a = Math.min(1, coberta[x]);
        if (!a) continue;
        const o = (y * largura + x) * 4;
        const embaixo = tela[o + 3] / 255, fora = a + embaixo * (1 - a);
        for (let k = 0; k < 3; k++) tela[o + k] = Math.round((cor[k] * a + tela[o + k] * embaixo * (1 - a)) / fora);
        tela[o + 3] = Math.round(fora * 255);
      }
    }
  }
  return tela;
}

/** RGBA → arquivo PNG. */
export function png(rgba, largura, altura) {
  const bloco = (tipo, dados) => {
    const b = Buffer.alloc(dados.length + 12);
    b.writeUInt32BE(dados.length, 0);
    b.write(tipo, 4, "latin1");
    dados.copy(b, 8);
    b.writeUInt32BE(crc32(b.subarray(4, 8 + dados.length)), 8 + dados.length);
    return b;
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(largura, 0); ihdr.writeUInt32BE(altura, 4);
  ihdr.set([8, 6, 0, 0, 0], 8);
  const linhas = Buffer.alloc(altura * (largura * 4 + 1));
  for (let y = 0; y < altura; y++) rgba.copy(linhas, y * (largura * 4 + 1) + 1, y * largura * 4, (y + 1) * largura * 4);
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), bloco("IHDR", ihdr),
    bloco("IDAT", deflateSync(linhas, {level: 9})), bloco("IEND", Buffer.alloc(0))]);
}

/** Vários PNG (quadrados) num `favicon.ico`. */
export function ico(imagens) {
  const topo = Buffer.alloc(6 + imagens.length * 16);
  topo.writeUInt16LE(1, 2); topo.writeUInt16LE(imagens.length, 4);
  let onde = topo.length;
  imagens.forEach(({lado, dados}, i) => {
    const o = 6 + i * 16;
    topo.set([lado >= 256 ? 0 : lado, lado >= 256 ? 0 : lado, 0, 0], o);
    topo.writeUInt16LE(1, o + 4); topo.writeUInt16LE(32, o + 6);
    topo.writeUInt32LE(dados.length, o + 8); topo.writeUInt32LE(onde, o + 12);
    onde += dados.length;
  });
  return Buffer.concat([topo, ...imagens.map((x) => x.dados)]);
}
