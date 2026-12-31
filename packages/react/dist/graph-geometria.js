export function alinhar(caixas, borda) {
    const l = [...caixas.values()];
    const minX = Math.min(...l.map(c => c.x)), maxX = Math.max(...l.map(c => c.x + c.larg));
    const minY = Math.min(...l.map(c => c.y)), maxY = Math.max(...l.map(c => c.y + c.alt));
    const saida = new Map();
    for (const [id, c] of caixas) {
        const x = borda === "left" ? minX : borda === "right" ? maxX - c.larg : borda === "center" ? (minX + maxX - c.larg) / 2 : c.x;
        const y = borda === "top" ? minY : borda === "bottom" ? maxY - c.alt : borda === "middle" ? (minY + maxY - c.alt) / 2 : c.y;
        saida.set(id, { x: Math.round(x), y: Math.round(y) });
    }
    return saida;
}
export function distribuir(caixas, eixo) {
    const h = eixo === "horizontal";
    const centro = (c) => h ? c.x + c.larg / 2 : c.y + c.alt / 2;
    const l = [...caixas].sort(([, a], [, b]) => centro(a) - centro(b));
    const saida = new Map(l.map(([id, c]) => [id, { x: c.x, y: c.y }]));
    if (l.length < 3)
        return saida;
    const primeira = l[0][1], ultima = l[l.length - 1][1];
    const inicio = h ? primeira.x : primeira.y, fim = h ? ultima.x + ultima.larg : ultima.y + ultima.alt;
    const ocupado = l.reduce((s, [, c]) => s + (h ? c.larg : c.alt), 0);
    const vao = (fim - inicio - ocupado) / (l.length - 1);
    if (vao >= 0) {
        let cursor = inicio;
        for (const [id, c] of l) {
            const p = saida.get(id);
            if (h)
                p.x = Math.round(cursor);
            else
                p.y = Math.round(cursor);
            cursor += (h ? c.larg : c.alt) + vao;
        }
    }
    else {
        const c0 = centro(primeira), passo = (centro(ultima) - c0) / (l.length - 1);
        l.forEach(([id, c], i) => { const p = saida.get(id); if (h)
            p.x = Math.round(c0 + i * passo - c.larg / 2);
        else
            p.y = Math.round(c0 + i * passo - c.alt / 2); });
    }
    return saida;
}
export function subarvores(ids, arestas, raiz) {
    const sai = new Map(ids.map(i => [i, []])), entra = new Map(ids.map(i => [i, []]));
    for (const e of arestas)
        if (sai.has(e.from) && sai.has(e.to) && e.from !== e.to) {
            sai.get(e.from).push(e.to);
            entra.get(e.to).push(e.from);
        }
    const VIRTUAL = "\u0000";
    const raizes = [];
    if (raiz && sai.has(raiz))
        raizes.push(raiz);
    for (const i of ids)
        if (i !== raiz && entra.get(i).length === 0)
            raizes.push(i);
    const ordem = new Map(), posOrdem = [];
    const visitado = new Set([VIRTUAL]);
    const descer = (inicio) => {
        if (visitado.has(inicio))
            return;
        visitado.add(inicio);
        const pilha = [[inicio, 0]];
        while (pilha.length) {
            const topo = pilha[pilha.length - 1], filhos = sai.get(topo[0]);
            if (topo[1] < filhos.length) {
                const f = filhos[topo[1]++];
                if (!visitado.has(f)) {
                    visitado.add(f);
                    pilha.push([f, 0]);
                }
            }
            else {
                pilha.pop();
                ordem.set(topo[0], posOrdem.length);
                posOrdem.push(topo[0]);
            }
        }
    };
    for (const r of raizes)
        descer(r);
    for (const i of ids)
        if (!visitado.has(i)) {
            raizes.push(i);
            descer(i);
        }
    ordem.set(VIRTUAL, posOrdem.length);
    const ehRaiz = new Set(raizes);
    const pred = (i) => ehRaiz.has(i) ? [VIRTUAL, ...entra.get(i)] : entra.get(i);
    const idom = new Map([[VIRTUAL, VIRTUAL]]);
    const cruzar = (a, b) => {
        while (a !== b) {
            while (ordem.get(a) < ordem.get(b))
                a = idom.get(a);
            while (ordem.get(b) < ordem.get(a))
                b = idom.get(b);
        }
        return a;
    };
    const reversa = [...posOrdem].reverse();
    for (let mudou = true; mudou;) {
        mudou = false;
        for (const b of reversa) {
            let novo;
            for (const p of pred(b))
                if (idom.has(p))
                    novo = novo === undefined ? p : cruzar(p, novo);
            if (novo !== undefined && idom.get(b) !== novo) {
                idom.set(b, novo);
                mudou = true;
            }
        }
    }
    const filhos = new Map();
    for (const [n, d] of idom)
        if (n !== VIRTUAL)
            filhos.set(d, [...(filhos.get(d) ?? []), n]);
    const saida = new Map();
    for (const i of ids) {
        const desc = [], fila = [...(filhos.get(i) ?? [])];
        while (fila.length) {
            const n = fila.shift();
            desc.push(n);
            fila.push(...(filhos.get(n) ?? []));
        }
        if (desc.length)
            saida.set(i, desc);
    }
    return saida;
}
export function recolher(ids, pais, dominados, recolhidos, contemFilhos) {
    const porSubarvore = new Map();
    const quem = [...recolhidos].filter(x => !contemFilhos.has(x) && dominados.has(x)).sort((a, b) => dominados.get(b).length - dominados.get(a).length);
    for (const x of quem)
        for (const d of dominados.get(x))
            if (!porSubarvore.has(d) && !porSubarvore.has(x))
                porSubarvore.set(d, x);
    const conteinerFechadoDeFora = (id) => {
        let achado;
        for (let p = pais.get(id), guarda = 0; p && guarda < ids.length; p = pais.get(p), guarda++)
            if (recolhidos.has(p))
                achado = p;
        return achado;
    };
    const rep = new Map(), guardados = new Map();
    for (const id of ids) {
        const r1 = porSubarvore.get(id) ?? id;
        const r2 = conteinerFechadoDeFora(r1) ?? r1;
        rep.set(id, r2);
        if (r2 !== id && !contemFilhos.has(id))
            guardados.set(r2, (guardados.get(r2) ?? 0) + 1);
    }
    return { rep, guardados };
}
export function remapear(arestas, rep) {
    const saida = [];
    const agregada = new Map();
    for (const e of arestas) {
        const de = rep.get(e.from) ?? e.from, para = rep.get(e.to) ?? e.to;
        if (de === para)
            continue;
        if (de === e.from && para === e.to) {
            saida.push({ item: e, de, para, n: 1 });
            continue;
        }
        const k = de < para ? `${de}|${para}` : `${para}|${de}`;
        const ja = agregada.get(k);
        if (ja) {
            ja.n++;
            continue;
        }
        const nova = { item: e, de, para, n: 1 };
        agregada.set(k, nova);
        saida.push(nova);
    }
    return saida;
}
export const naGrade = (v, passo) => Math.round(v / passo) * passo;
export function rotaNaGrade(rota, dDe, dPara) {
    if (rota.length < 2)
        return rota.map(p => ({ x: p.x, y: p.y }));
    const p = rota.map(q => ({ x: q.x, y: q.y })), n = p.length - 1;
    const deitado = (a, b) => Math.abs(a.y - b.y) < 0.5;
    const h0 = deitado(rota[0], rota[1]), hN = deitado(rota[n - 1], rota[n]);
    p[0] = { x: p[0].x + dDe.x, y: p[0].y + dDe.y };
    p[n] = { x: p[n].x + dPara.x, y: p[n].y + dPara.y };
    if (n === 1) {
        if (h0 && Math.abs(p[0].y - p[1].y) >= 0.5) {
            const mx = (p[0].x + p[1].x) / 2;
            return simplificar([p[0], { x: mx, y: p[0].y }, { x: mx, y: p[1].y }, p[1]]);
        }
        if (!h0 && Math.abs(p[0].x - p[1].x) >= 0.5) {
            const my = (p[0].y + p[1].y) / 2;
            return simplificar([p[0], { x: p[0].x, y: my }, { x: p[1].x, y: my }, p[1]]);
        }
        return p;
    }
    p[1] = h0 ? { x: p[1].x, y: p[0].y } : { x: p[0].x, y: p[1].y };
    p[n - 1] = hN ? { x: p[n - 1].x, y: p[n].y } : { x: p[n].x, y: p[n - 1].y };
    return simplificar(p);
}
export function guiasDoArraste(eu, outros, tolerancia, pontas = []) {
    const marcasX = (c) => [c.x, c.x + c.larg / 2, c.x + c.larg], marcasY = (c) => [c.y, c.y + c.alt / 2, c.y + c.alt];
    let dx = 0, dy = 0, melhorX = Infinity, melhorY = Infinity;
    let retaX, retaY;
    const mx = marcasX(eu), my = marcasY(eu);
    for (const o of outros) {
        const ox = marcasX(o), oy = marcasY(o);
        for (let i = 0; i < 3; i++) {
            const ex = ox[i] - mx[i], ey = oy[i] - my[i];
            if (Math.abs(ex) <= tolerancia && Math.abs(ex) < melhorX) {
                melhorX = Math.abs(ex);
                dx = ex;
            }
            if (Math.abs(ey) <= tolerancia && Math.abs(ey) < melhorY) {
                melhorY = Math.abs(ey);
                dy = ey;
            }
        }
    }
    for (const p of pontas) {
        if (p.eixo === "x") {
            const e = p.outro.x - (eu.x + p.meu.x);
            if (Math.abs(e) <= tolerancia && Math.abs(e) <= melhorX) {
                melhorX = Math.abs(e);
                dx = e;
                retaX = p;
            }
        }
        else {
            const e = p.outro.y - (eu.y + p.meu.y);
            if (Math.abs(e) <= tolerancia && Math.abs(e) <= melhorY) {
                melhorY = Math.abs(e);
                dy = e;
                retaY = p;
            }
        }
    }
    const novo = { ...eu, x: eu.x + dx, y: eu.y + dy };
    if (retaX || retaY) {
        const guias = [];
        if (retaX) {
            const y0 = novo.y + retaX.meu.y;
            guias.push({ eixo: "x", em: retaX.outro.x, de: Math.min(y0, retaX.outro.y), ate: Math.max(y0, retaX.outro.y) });
        }
        if (retaY) {
            const x0 = novo.x + retaY.meu.x;
            guias.push({ eixo: "y", em: retaY.outro.y, de: Math.min(x0, retaY.outro.x), ate: Math.max(x0, retaY.outro.x) });
        }
        const resto = guiasDeAlinhamento(novo, outros, retaX ? Infinity : melhorX, retaY ? Infinity : melhorY);
        return { x: novo.x, y: novo.y, guias: [...guias, ...resto] };
    }
    return { x: novo.x, y: novo.y, guias: guiasDeAlinhamento(novo, outros, melhorX, melhorY) };
}
function guiasDeAlinhamento(novo, outros, melhorX, melhorY) {
    const marcasX = (c) => [c.x, c.x + c.larg / 2, c.x + c.larg], marcasY = (c) => [c.y, c.y + c.alt / 2, c.y + c.alt];
    const guias = [];
    const umaGuia = (eixo, marcas) => {
        const minhas = marcas(novo);
        for (const i of [1, 0, 2]) {
            const juntos = outros.filter(o => Math.abs(marcas(o)[i] - minhas[i]) < 0.5);
            if (!juntos.length)
                continue;
            const todos = [novo, ...juntos];
            guias.push(eixo === "x"
                ? { eixo, em: minhas[i], de: Math.min(...todos.map(c => c.y)), ate: Math.max(...todos.map(c => c.y + c.alt)) }
                : { eixo, em: minhas[i], de: Math.min(...todos.map(c => c.x)), ate: Math.max(...todos.map(c => c.x + c.larg)) });
            return;
        }
    };
    if (melhorX < Infinity)
        umaGuia("x", marcasX);
    if (melhorY < Infinity)
        umaGuia("y", marcasY);
    return guias;
}
export function simplificar(pontos) {
    const saida = [];
    for (const p of pontos) {
        const u = saida[saida.length - 1];
        if (u && Math.abs(u.x - p.x) < 0.5 && Math.abs(u.y - p.y) < 0.5)
            continue;
        const a = saida[saida.length - 2];
        if (a && u && Math.abs((u.x - a.x) * (p.y - u.y) - (u.y - a.y) * (p.x - u.x)) < 0.5) {
            saida[saida.length - 1] = { x: p.x, y: p.y };
            continue;
        }
        saida.push({ x: p.x, y: p.y });
    }
    return saida;
}
const comprimento = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
export function meioDoTracado(pontos) {
    const total = pontos.slice(1).reduce((s, p, i) => s + comprimento(pontos[i], p), 0);
    let falta = total / 2;
    for (let i = 1; i < pontos.length; i++) {
        const d = comprimento(pontos[i - 1], pontos[i]);
        if (d >= falta && d > 0) {
            const t = falta / d;
            return { x: pontos[i - 1].x + (pontos[i].x - pontos[i - 1].x) * t, y: pontos[i - 1].y + (pontos[i].y - pontos[i - 1].y) * t };
        }
        falta -= d;
    }
    return pontos[0] ?? { x: 0, y: 0 };
}
const trechos = (p) => p.slice(1).map((b, i) => ({ a: p[i], b, i }));
const horizontal = (t) => Math.abs(t.a.y - t.b.y) < 0.5 && Math.abs(t.a.x - t.b.x) >= 0.5;
const vertical = (t) => Math.abs(t.a.x - t.b.x) < 0.5 && Math.abs(t.a.y - t.b.y) >= 0.5;
export function pontes(linhas, raio, canto) {
    const caixa = (p) => ({ x0: Math.min(...p.map(q => q.x)), x1: Math.max(...p.map(q => q.x)), y0: Math.min(...p.map(q => q.y)), y1: Math.max(...p.map(q => q.y)) });
    const preparadas = linhas.map(l => ({ id: l.id, t: trechos(l.pontos), c: caixa(l.pontos) }));
    const saida = new Map();
    const margem = raio + canto;
    for (let i = 1; i < preparadas.length; i++) {
        const L = preparadas[i];
        const porTrecho = new Map();
        for (let j = 0; j < i; j++) {
            const M = preparadas[j];
            if (M.c.x1 < L.c.x0 || M.c.x0 > L.c.x1 || M.c.y1 < L.c.y0 || M.c.y0 > L.c.y1)
                continue;
            for (const s of L.t) {
                const sh = horizontal(s), sv = vertical(s);
                if (!sh && !sv)
                    continue;
                for (const t of M.t) {
                    if (sh ? !vertical(t) : !horizontal(t))
                        continue;
                    const cx = sh ? t.a.x : s.a.x, cy = sh ? s.a.y : t.a.y;
                    const [s0, s1] = sh ? [Math.min(s.a.x, s.b.x), Math.max(s.a.x, s.b.x)] : [Math.min(s.a.y, s.b.y), Math.max(s.a.y, s.b.y)];
                    const [t0, t1] = sh ? [Math.min(t.a.y, t.b.y), Math.max(t.a.y, t.b.y)] : [Math.min(t.a.x, t.b.x), Math.max(t.a.x, t.b.x)];
                    const naL = sh ? cx : cy, naM = sh ? cy : cx;
                    if (naL <= s0 + margem || naL >= s1 - margem || naM <= t0 + 0.5 || naM >= t1 - 0.5)
                        continue;
                    porTrecho.set(s.i, [...(porTrecho.get(s.i) ?? []), naL]);
                }
            }
        }
        if (!porTrecho.size)
            continue;
        const m = new Map();
        for (const [k, cs] of porTrecho) {
            const ord = [...cs].sort((a, b) => a - b), juntas = [];
            for (const c of ord) {
                const u = juntas[juntas.length - 1];
                if (u && c - raio <= u.ate)
                    u.ate = c + raio;
                else
                    juntas.push({ de: c - raio, ate: c + raio });
            }
            m.set(k, juntas);
        }
        saida.set(L.id, m);
    }
    return saida;
}
export function tracado(pontos, canto, saltos, raio = 0) {
    const p = pontos;
    if (p.length < 2)
        return "";
    const dir = (a, b) => { const d = comprimento(a, b) || 1; return { x: (b.x - a.x) / d, y: (b.y - a.y) / d }; };
    const r = (k) => k <= 0 || k >= p.length - 1 ? 0 : Math.min(canto, comprimento(p[k - 1], p[k]) / 2, comprimento(p[k], p[k + 1]) / 2);
    const n = (v) => Math.round(v * 100) / 100;
    let d = `M${n(p[0].x)},${n(p[0].y)}`;
    for (let k = 0; k < p.length - 1; k++) {
        const a = p[k], b = p[k + 1], u = dir(a, b);
        const fimX = b.x - u.x * r(k + 1), fimY = b.y - u.y * r(k + 1);
        const t = { a, b, i: k };
        const lista = saltos?.get(k);
        if (lista && (horizontal(t) || vertical(t))) {
            const h = horizontal(t), sentido = h ? Math.sign(b.x - a.x) : Math.sign(b.y - a.y);
            const ord = [...lista].sort((x, y) => sentido * (x.de - y.de));
            for (const s of ord) {
                const [ini, fim] = sentido > 0 ? [s.de, s.ate] : [s.ate, s.de];
                const meia = (s.ate - s.de) / 2;
                d += h ? ` L${n(ini)},${n(a.y)} A${n(meia)},${n(raio)} 0 0 ${sentido > 0 ? 1 : 0} ${n(fim)},${n(a.y)}`
                    : ` L${n(a.x)},${n(ini)} A${n(raio)},${n(meia)} 0 0 ${sentido > 0 ? 1 : 0} ${n(a.x)},${n(fim)}`;
            }
        }
        d += ` L${n(fimX)},${n(fimY)}`;
        if (k + 1 < p.length - 1 && r(k + 1) > 0) {
            const v = dir(b, p[k + 2]);
            d += ` Q${n(b.x)},${n(b.y)} ${n(b.x + v.x * r(k + 1))},${n(b.y + v.y * r(k + 1))}`;
        }
    }
    return d;
}
export function ladoDoTrecho(de, para, saindo) {
    const dx = para.x - de.x, dy = para.y - de.y;
    if (Math.abs(dy) >= Math.abs(dx))
        return saindo ? (dy > 0 ? "bottom" : "top") : (dy > 0 ? "top" : "bottom");
    return saindo ? (dx > 0 ? "right" : "left") : (dx > 0 ? "left" : "right");
}
export function trechoCruza(a, b, c) {
    const x0 = c.x + 1, x1 = c.x + c.larg - 1, y0 = c.y + 1, y1 = c.y + c.alt - 1;
    if (x1 <= x0 || y1 <= y0)
        return false;
    let t0 = 0, t1 = 1;
    const dx = b.x - a.x, dy = b.y - a.y;
    for (const [p, q] of [[-dx, a.x - x0], [dx, x1 - a.x], [-dy, a.y - y0], [dy, y1 - a.y]]) {
        if (p === 0) {
            if (q < 0)
                return false;
            continue;
        }
        const t = q / p;
        if (p < 0) {
            if (t > t1)
                return false;
            if (t > t0)
                t0 = t;
        }
        else {
            if (t < t0)
                return false;
            if (t < t1)
                t1 = t;
        }
    }
    return t1 > t0;
}
export const rotaCruza = (pontos, caixas) => {
    for (const c of caixas)
        for (let i = 1; i < pontos.length; i++)
            if (trechoCruza(pontos[i - 1], pontos[i], c))
                return true;
    return false;
};
export function bordaNaDirecao(c, para) {
    const cx = c.x + c.larg / 2, cy = c.y + c.alt / 2, dx = para.x - cx, dy = para.y - cy;
    if (!dx && !dy)
        return { x: cx, y: cy };
    const t = Math.min(dx ? (c.larg / 2) / Math.abs(dx) : Infinity, dy ? (c.alt / 2) / Math.abs(dy) : Infinity);
    return { x: cx + dx * t, y: cy + dy * t };
}
const encostam = (a, b) => a.x < b.x + b.larg && b.x < a.x + a.larg && a.y < b.y + b.alt && b.y < a.y + a.alt;
export function rotulosQueSomem(rotulos, obstaculos) {
    const ordem = rotulos.map((r, i) => ({ ...r, i })).sort((a, b) => b.prioridade - a.prioridade || a.i - b.i);
    const ficam = [], somem = new Set();
    for (const r of ordem) {
        if (obstaculos.some(o => encostam(r.caixa, o)) || ficam.some(f => encostam(r.caixa, f)))
            somem.add(r.id);
        else
            ficam.push(r.caixa);
    }
    return somem;
}
export function contornoDeNuvem(larg, alt) {
    const recuo = alt * 0.13, rx = larg / 2 - recuo, ry = alt / 2 - recuo, cx = larg / 2, cy = alt / 2;
    if (rx <= 0 || ry <= 0)
        return "";
    const AMOSTRAS = 240, amostra = [], acumulado = [0];
    for (let i = 0; i <= AMOSTRAS; i++) {
        const t = (i / AMOSTRAS) * 2 * Math.PI;
        amostra.push({ x: cx + rx * Math.cos(t), y: cy + ry * Math.sin(t) });
    }
    for (let i = 1; i < amostra.length; i++)
        acumulado.push(acumulado[i - 1] + comprimento(amostra[i - 1], amostra[i]));
    const total = acumulado[acumulado.length - 1];
    const gomos = Math.max(8, Math.min(24, Math.round(total / (alt * 0.5))));
    const passo = total / gomos, pontos = [];
    for (let k = 0, j = 0; k < gomos; k++) {
        const alvo = k * passo;
        while (j < acumulado.length - 1 && acumulado[j + 1] < alvo)
            j++;
        pontos.push(amostra[j]);
    }
    const n = (v) => Math.round(v * 100) / 100;
    let d = `M${n(pontos[0].x)},${n(pontos[0].y)}`;
    for (let k = 0; k < gomos; k++) {
        const a = pontos[k], b = pontos[(k + 1) % gomos], raio = comprimento(a, b) * 0.62;
        d += ` A${n(raio)},${n(raio)} 0 0 1 ${n(b.x)},${n(b.y)}`;
    }
    return d + " Z";
}
