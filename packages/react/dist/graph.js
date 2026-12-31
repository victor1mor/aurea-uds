"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from "react";
import { ReactFlow, ReactFlowProvider, Background, BaseEdge, EdgeLabelRenderer, EdgeText, Handle, MiniMap, Panel, Position, SelectionMode, ViewportPortal, applyNodeChanges, getBezierPath, getSmoothStepPath, useNodesInitialized, useOnViewportChange, useReactFlow, useStore } from "@xyflow/react";
import { cx, useAureaStrings } from "./internal.js";
import { proprio } from "./pure.js";
import { Icon } from "./system.js";
import { Badge } from "./markup.js";
import { Button, IconButton, Toolbar, ToolbarButton, ToolbarSeparator } from "./actions.js";
import { alinhar, distribuir, subarvores, recolher, remapear, simplificar, pontes, tracado, meioDoTracado, ladoDoTrecho, rotaCruza, bordaNaDirecao, rotulosQueSomem, contornoDeNuvem, naGrade, rotaNaGrade, guiasDoArraste } from "./graph-geometria.js";
const LARGURA = 180, ALTURA = 52, VAO_X = 90, VAO_Y = 24;
const CABECA_DO_GRUPO = 40, RECHEIO_DO_GRUPO = 16;
const GRADE = 16;
const TOLERANCIA_DA_GUIA = 8;
const RAIO_DA_PONTE = 6;
const FOLGA_DO_DESVIO = 8, MALHA_DO_DESVIO = 8;
const ESCALA_DOS_ROTULOS = 0.6;
const MARGEM_DO_MOTOR = 0.1;
const ESCALA_MINIMA = 0.1;
const ESCALA_DO_ALVO = 0.45;
const FONTE_DO_ROTULO = 13, GLIFO_DO_ROTULO = 0.6, FUNDO_X = 8, FOLGA_X = 32;
const vaoEntreColunas = (edges) => Math.max(VAO_X, ...edges.map(e => e.label ? Math.ceil(e.label.length * FONTE_DO_ROTULO * GLIFO_DO_ROTULO) + FUNDO_X + FOLGA_X : 0));
const medidasDoNo = (texto) => texto === "lg"
    ? { larg: Math.round(LARGURA * 16 / 14), alt: Math.round(ALTURA * 16 / 14) } : { larg: LARGURA, alt: ALTURA };
function dispor(nodes, edges, orientacao = "horizontal", m = { larg: LARGURA, alt: ALTURA }) {
    const entram = new Map();
    for (const n of nodes)
        entram.set(n.id, []);
    for (const e of edges)
        if (entram.has(e.to) && entram.has(e.from))
            entram.get(e.to).push(e.from);
    const profundidade = new Map();
    const visitando = new Set();
    const calcular = (id) => {
        const pronto = profundidade.get(id);
        if (pronto != null)
            return pronto;
        if (visitando.has(id))
            return 0;
        visitando.add(id);
        const pais = entram.get(id) ?? [];
        const d = pais.length ? Math.max(...pais.map(calcular)) + 1 : 0;
        visitando.delete(id);
        profundidade.set(id, d);
        return d;
    };
    for (const n of nodes)
        calcular(n.id);
    const ocupacao = new Map();
    const posicoes = new Map();
    if (orientacao === "vertical") {
        const porCamada = new Map();
        for (const n of nodes) {
            const d = profundidade.get(n.id) ?? 0;
            porCamada.set(d, [...(porCamada.get(d) ?? []), n.id]);
        }
        const maior = Math.max(...[...porCamada.values()].map(l => l.length), 1);
        const passo = m.larg + VAO_Y;
        for (const [d, ids] of porCamada) {
            const recuo = (maior - ids.length) * passo / 2;
            ids.forEach((id, i) => posicoes.set(id, { x: recuo + i * passo, y: d * (m.alt + VAO_X) }));
        }
        const camadas = Math.max(...[...porCamada.keys()], 0) + 1;
        return { posicoes, extensao: { larg: maior * m.larg + (maior - 1) * VAO_Y, alt: camadas * m.alt + (camadas - 1) * VAO_X } };
    }
    const vaoX = vaoEntreColunas(edges);
    for (const n of nodes) {
        const d = profundidade.get(n.id) ?? 0;
        const linha = ocupacao.get(d) ?? 0;
        ocupacao.set(d, linha + 1);
        posicoes.set(n.id, { x: d * (m.larg + vaoX), y: linha * (m.alt + VAO_Y) });
    }
    const colunas = Math.max(...[...ocupacao.keys()], 0) + 1;
    const linhas = Math.max(...[...ocupacao.values()], 1);
    return { posicoes, extensao: { larg: colunas * m.larg + (colunas - 1) * vaoX, alt: linhas * m.alt + (linhas - 1) * VAO_Y } };
}
const LADO_ELK = { top: "NORTH", right: "EAST", bottom: "SOUTH", left: "WEST" };
let avisouSemElk = false;
let avisouFaixa = false;
let elkNaTela = null;
async function motorElk(trabalhador) {
    try {
        if (trabalhador) {
            const ELK = (await import("elkjs/lib/elk-api.js")).default;
            return new ELK({ workerFactory: () => trabalhador() });
        }
        elkNaTela ??= import("elkjs/lib/elk.bundled.js").then(m => new m.default());
        return await elkNaTela;
    }
    catch {
        elkNaTela = null;
        if (!avisouSemElk) {
            avisouSemElk = true;
            console.warn("DependencyGraph: layout=\"layered\", \"tree\" and \"radial\" need the `elkjs` package (optional peer). The simple layout was used.");
        }
        return null;
    }
}
const PORTA_DE_ENTRADA = "\u0000entra", PORTA_DE_SAIDA = "\u0000sai";
async function arrumarComElk(elk, e) {
    const vertical = e.orientacao === "vertical";
    const hierarquia = e.algoritmo === "layered" && e.grupos.length > 0;
    const ids = new Set(e.folhas.map(f => f.id)), grupos = new Set(hierarquia ? e.grupos.map(g => g.id) : []);
    const existe = (x) => ids.has(x) || grupos.has(x);
    let arestas = e.arestas.filter(a => existe(a.de) && existe(a.para));
    if (e.algoritmo !== "layered") {
        const raizes = new Set([...e.folhas.filter(f => f.raiz).map(f => f.id), ...e.folhas.filter(f => !arestas.some(a => a.para === f.id)).map(f => f.id)]);
        const visto = new Set(raizes), fila = [...raizes], arvore = [];
        while (fila.length || visto.size < ids.size) {
            if (!fila.length) {
                const solto = e.folhas.find(f => !visto.has(f.id));
                visto.add(solto.id);
                fila.push(solto.id);
                continue;
            }
            const n = fila.shift();
            for (const a of arestas) {
                const outro = a.de === n ? a.para : a.para === n ? a.de : null;
                if (outro && ids.has(outro) && !visto.has(outro)) {
                    visto.add(outro);
                    fila.push(outro);
                    arvore.push({ ...a, de: n, para: outro, portaDe: undefined, portaPara: undefined });
                }
            }
        }
        arestas = arvore;
    }
    const paiDoGrupo = new Map(e.grupos.map(g => [g.id, g.pai]));
    const topoDe = (pai) => { let t = pai; while (t && paiDoGrupo.get(t))
        t = paiDoGrupo.get(t); return t; };
    const faixaDoGrupo = (id) => {
        const g = e.grupos.find(x => x.id === id);
        if (g?.camada != null)
            return g.camada;
        const de = e.folhas.filter(f => f.camada != null && topoDe(f.pai) === id).map(f => f.camada);
        return de.length ? Math.min(...de) : undefined;
    };
    const deCima = [...e.folhas.filter(f => !(hierarquia && f.pai)).map(f => f.camada), ...(hierarquia ? e.grupos.filter(g => !g.pai).map(g => faixaDoGrupo(g.id)) : [])];
    const algumaFaixa = e.algoritmo === "layered" && e.folhas.some(f => f.camada != null);
    const porFaixa = algumaFaixa && deCima.every(c => c != null);
    if (algumaFaixa && !porFaixa && !avisouFaixa) {
        avisouFaixa = true;
        console.warn("DependencyGraph: `layer` only works when every node outside a container has one (and every container, or a node inside it). The layout without bands was used.");
    }
    const comPortas = new Set(e.algoritmo === "layered" ? e.folhas.filter(f => f.portas.length).map(f => f.id) : []);
    const noElk = (f) => {
        const opcoes = {};
        if (f.raiz && e.algoritmo === "layered")
            opcoes["elk.layered.layering.layerConstraint"] = "FIRST";
        if (porFaixa && !f.pai)
            opcoes["elk.partitioning.partition"] = String(f.camada);
        if (!comPortas.has(f.id))
            return { id: f.id, width: f.larg, height: f.alt, layoutOptions: opcoes };
        opcoes["elk.portConstraints"] = "FIXED_POS";
        const porLado = new Map();
        for (const p of f.portas)
            porLado.set(p.side, [...(porLado.get(p.side) ?? []), p]);
        const xy = (s, frac) => s === "left" ? { x: 0, y: f.alt * frac } : s === "right" ? { x: f.larg, y: f.alt * frac } : s === "top" ? { x: f.larg * frac, y: 0 } : { x: f.larg * frac, y: f.alt };
        const porta = (id, s, frac) => ({ id: `${f.id}::${id}`, width: 0, height: 0, ...xy(s, frac), layoutOptions: { "elk.port.side": LADO_ELK[s] } });
        const entra = vertical ? "top" : "left", sai = vertical ? "bottom" : "right";
        return { id: f.id, width: f.larg, height: f.alt, layoutOptions: opcoes,
            ports: [...[...porLado].flatMap(([s, l]) => l.map((p, k) => porta(p.id, s, (k + 1) / (l.length + 1)))), porta(PORTA_DE_ENTRADA, entra, 1 / 2), porta(PORTA_DE_SAIDA, sai, 1 / 2)] };
    };
    const portasValidas = new Set(e.folhas.flatMap(f => f.portas.map(p => `${f.id}::${p.id}`)));
    const ponta = (no, porta, saida) => !comPortas.has(no) ? no
        : porta && portasValidas.has(`${no}::${porta}`) ? `${no}::${porta}` : `${no}::${saida ? PORTA_DE_SAIDA : PORTA_DE_ENTRADA}`;
    const raiz = { id: "\u0000raiz", children: [], edges: [] };
    const caixas = new Map();
    const recheio = `[top=${RECHEIO_DO_GRUPO + CABECA_DO_GRUPO},left=${RECHEIO_DO_GRUPO},bottom=${RECHEIO_DO_GRUPO},right=${RECHEIO_DO_GRUPO}]`;
    if (hierarquia)
        for (const g of e.grupos)
            caixas.set(g.id, { id: g.id, children: [], layoutOptions: { "elk.padding": recheio,
                    ...(porFaixa && !g.pai ? { "elk.partitioning.partition": String(faixaDoGrupo(g.id)) } : {}) } });
    const dentro = (pai) => (pai && caixas.get(pai)) || raiz;
    if (hierarquia)
        for (const g of e.grupos)
            dentro(g.pai).children.push(caixas.get(g.id));
    for (const f of [...e.folhas].sort((a, b) => Number(!!b.raiz) - Number(!!a.raiz)))
        dentro(hierarquia ? f.pai : undefined).children.push(noElk(f));
    raiz.edges = arestas.map(a => ({ id: a.id, sources: [ponta(a.de, a.portaDe, true)], targets: [ponta(a.para, a.portaPara, false)] }));
    raiz.layoutOptions = { "elk.json.shapeCoords": "ROOT", "elk.json.edgeCoords": "ROOT", "elk.spacing.nodeNode": String(VAO_Y),
        ...(e.algoritmo === "layered" ? { "elk.algorithm": "layered", "elk.direction": vertical ? "DOWN" : "RIGHT",
            "elk.layered.spacing.nodeNodeBetweenLayers": String(VAO_X),
            "elk.layered.nodePlacement.strategy": "BRANDES_KOEPF", "elk.layered.nodePlacement.bk.fixedAlignment": "BALANCED",
            ...(porFaixa ? { "elk.partitioning.activate": "true" } : {}),
            ...(hierarquia ? { "elk.hierarchyHandling": "INCLUDE_CHILDREN" } : {}) }
            : e.algoritmo === "mrtree" ? { "elk.algorithm": "mrtree", "elk.direction": vertical ? "DOWN" : "RIGHT" }
                : { "elk.algorithm": "radial" }) };
    let r;
    try {
        r = await elk.layout(raiz);
    }
    catch (erro) {
        console.warn("DependencyGraph: the layout engine rejected the graph; the simple layout was used.", erro);
        return null;
    }
    const posicoes = new Map(), rotas = new Map();
    const percorrer = (n) => {
        for (const c of n.children ?? []) {
            posicoes.set(c.id, { x: c.x ?? 0, y: c.y ?? 0 });
            percorrer(c);
        }
        if (e.algoritmo === "layered")
            for (const a of (n.edges ?? []))
                if (a.sections?.length)
                    rotas.set(a.id, simplificar(a.sections.flatMap(s => [s.startPoint, ...(s.bendPoints ?? []), s.endPoint])));
    };
    percorrer(r);
    return { posicoes, rotas };
}
const LADO = { top: Position.Top, right: Position.Right, bottom: Position.Bottom, left: Position.Left };
function alcasDoNo(n, orientacao, m) {
    const entra = orientacao === "vertical" ? Position.Top : Position.Left;
    const sai = orientacao === "vertical" ? Position.Bottom : Position.Right;
    const ponto = (pos, frac) => ({ frac, ...(pos === Position.Left ? { x: 0, y: m.alt * frac } : pos === Position.Right ? { x: m.larg, y: m.alt * frac }
            : pos === Position.Top ? { x: m.larg * frac, y: 0 } : { x: m.larg * frac, y: m.alt }) });
    const base = [{ type: "target", position: entra, ...ponto(entra, 1 / 2) }, { type: "source", position: sai, ...ponto(sai, 1 / 2) }];
    const porLado = new Map();
    for (const p of n.ports ?? [])
        porLado.set(p.side, [...(porLado.get(p.side) ?? []), p]);
    const portas = [];
    for (const [lado, lista] of porLado)
        lista.forEach((p, k) => {
            const pos = LADO[lado], xy = ponto(pos, (k + 1) / (lista.length + 1));
            portas.push({ id: p.id, type: "source", position: pos, ...xy, rotulo: p.label }, { id: p.id, type: "target", position: pos, ...xy, rotulo: p.label });
        });
    return [...base, ...portas];
}
const pontoDaAlca = (c, a) => a.position === Position.Left ? { x: c.x, y: c.y + c.alt * a.frac } : a.position === Position.Right ? { x: c.x + c.larg, y: c.y + c.alt * a.frac }
    : a.position === Position.Top ? { x: c.x + c.larg * a.frac, y: c.y } : { x: c.x + c.larg * a.frac, y: c.y + c.alt };
const SETAS = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);
function BotaoDeRecolher({ r, rotulo }) {
    return _jsx("button", { type: "button", className: "graph-node-toggle nodrag nopan", "aria-expanded": !r.fechado, "aria-label": `${r.fechado ? r.abrir : r.fechar} ${rotulo}${r.fechado ? ` (${r.n} ${r.ocultos})` : ""}`, onClick: e => { e.stopPropagation(); r.alternar(); }, children: r.fechado ? _jsxs("span", { "aria-hidden": "true", children: ["+", r.n] }) : _jsx(Icon, { name: "minus", size: "sm" }) });
}
const NoAurea = React.memo(function NoAurea({ data, selected, width, height }) {
    const d = data;
    const corpo = _jsxs(_Fragment, { children: [d.icone && _jsx(Icon, { name: d.icone, size: "md", className: "graph-node-icon" }), _jsxs("span", { className: "graph-node-text", children: [_jsx("span", { className: "graph-node-label", children: d.label }), d.kind && _jsx("span", { className: "graph-node-kind", children: d.kind }), d.detail && _jsx("span", { className: "hint", children: d.detail })] })] });
    const teclar = (e) => { if (d.aoTeclar && SETAS.has(e.key)) {
        e.preventDefault();
        d.aoTeclar(e.key);
    } };
    const larg = width ?? LARGURA, alt = height ?? ALTURA;
    return _jsxs("div", { className: "graph-node", "data-selected": d.selecionado || selected || undefined, "data-focused": d.focado || undefined, "data-dimmed": d.apagado || undefined, "data-shape": d.nuvem ? "cloud" : undefined, children: [d.alcas.map(a => {
                const lugar = a.position === Position.Left || a.position === Position.Right ? { top: `${a.frac * 100}%` } : { left: `${a.frac * 100}%` };
                return _jsx(Handle, { id: a.id, type: a.type, position: a.position, isConnectable: !!d.conectavel, className: cx("graph-handle", !d.conectavel && "graph-handle-oculta"), style: a.id ? lugar : undefined, title: d.conectavel ? a.rotulo : undefined }, `${a.type}:${a.id ?? "lado"}`);
            }), d.nuvem && _jsx("svg", { className: "graph-node-cloud", viewBox: `0 0 ${larg} ${alt}`, "aria-hidden": "true", children: _jsx("path", { d: contornoDeNuvem(larg, alt) }) }), d.aoSelecionar && !d.editavel
                ? _jsx("button", { type: "button", className: cx("graph-node-body", d.icone && "graph-node-has-icon"), "aria-pressed": !!d.selecionado, onClick: d.aoSelecionar, onKeyDown: teclar, children: corpo })
                : _jsx("span", { className: cx("graph-node-body", d.icone && "graph-node-has-icon"), children: corpo }), d.contagem != null && _jsxs("span", { className: "graph-node-count", children: [_jsx(Badge, { size: "xs", variant: "neutral", emphasis: "solid", "aria-hidden": d.nomeDaContagem ? true : undefined, children: d.contagem }), d.nomeDaContagem && _jsx("span", { className: "sr-only", children: d.nomeDaContagem })] }), d.estado && _jsx("span", { className: "graph-node-status", children: _jsx(Badge, { size: "xs", variant: d.estado.tone ?? "neutral", children: d.estado.label }) }), d.fixo && _jsxs("span", { className: "graph-node-pin", children: [_jsx(Icon, { name: "push-pin", size: "sm" }), _jsx("span", { className: "sr-only", children: d.fixo.nome })] }), d.recolher && _jsx(BotaoDeRecolher, { r: d.recolher, rotulo: d.label })] });
});
const NoGrupo = React.memo(function NoGrupo({ data, selected }) {
    const d = data;
    return _jsxs("div", { className: "graph-group", "data-selected": selected || undefined, "data-dimmed": d.apagado || undefined, children: [d.alcas.map(a => _jsx(Handle, { type: a.type, position: a.position, isConnectable: false, className: "graph-handle graph-handle-oculta" }, `${a.type}:lado`)), _jsxs("div", { className: "graph-group-head", children: [_jsx("button", { type: "button", className: "graph-group-toggle nodrag nopan", "aria-expanded": "true", "aria-label": `${d.recolher.fechar} ${d.label}`, onClick: e => { e.stopPropagation(); d.recolher.alternar(); }, children: _jsx(Icon, { name: "caret-down", size: "sm" }) }), d.icone && _jsx(Icon, { name: d.icone, size: "sm", className: "graph-node-icon" }), _jsx("span", { className: "graph-group-label", children: d.label }), d.kind && _jsx("span", { className: "graph-node-kind", children: d.kind }), d.fixo && _jsxs("span", { className: "graph-node-pin", children: [_jsx(Icon, { name: "push-pin", size: "sm" }), _jsx("span", { className: "sr-only", children: d.fixo.nome })] })] })] });
});
const TIPOS = { aurea: NoAurea, aureaGrupo: NoGrupo };
const ROTULO = { fill: "var(--xy-edge-label-color)", fontSize: "var(--graph-edge-label-size,var(--text-xs))" };
const FUNDO_DO_ROTULO = { fill: "var(--xy-edge-label-background-color)" };
const CANTO_DO_DEGRAU = 8;
const FOLGA_DA_PONTA = 4;
const pontaDoRotulo = (x, y, pos) => {
    const f = FOLGA_DA_PONTA;
    if (pos === Position.Bottom)
        return `translate(${x + f}px,${y + f}px)`;
    if (pos === Position.Top)
        return `translate(${x + f}px,${y - f}px) translateY(-100%)`;
    if (pos === Position.Right)
        return `translate(${x + f}px,${y - f}px) translateY(-100%)`;
    return `translate(${x - f}px,${y - f}px) translate(-100%,-100%)`;
};
const ArestaAurea = React.memo(function ArestaAurea({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, label, data, markerEnd, style }) {
    const d = (data ?? { deslocamento: 0, vertical: false, forma: "curve" });
    const dx = d.vertical ? d.deslocamento : 0, dy = d.vertical ? 0 : d.deslocamento;
    const rota = d.rota && d.rota.length > 1 ? d.rota : undefined;
    let caminho, lx, ly, ini, fim, ladoIni, ladoFim;
    if (rota) {
        caminho = tracado(rota, CANTO_DO_DEGRAU, d.saltos ? new Map(d.saltos) : undefined, RAIO_DA_PONTE);
        ({ x: lx, y: ly } = meioDoTracado(rota));
        ini = rota[0];
        fim = rota[rota.length - 1];
        ladoIni = LADO[ladoDoTrecho(rota[0], rota[1], true)];
        ladoFim = LADO[ladoDoTrecho(rota[rota.length - 2], fim, false)];
    }
    else {
        const pontos = { sourceX: sourceX + dx, sourceY: sourceY + dy, sourcePosition, targetX: targetX + dx, targetY: targetY + dy, targetPosition };
        [caminho, lx, ly] = d.forma === "step" ? getSmoothStepPath({ ...pontos, borderRadius: CANTO_DO_DEGRAU }) : getBezierPath(pontos);
        ini = { x: pontos.sourceX, y: pontos.sourceY };
        fim = { x: pontos.targetX, y: pontos.targetY };
        ladoIni = sourcePosition;
        ladoFim = targetPosition;
    }
    const pastilha = !!(d.marca || d.marcaDoEstado || d.contagem || d.grupo || (d.padrao === "double" && label != null));
    const cls = cx("graph-edge", d.padrao && d.padrao !== "solid" && `graph-edge-${d.padrao}`, d.peso && d.peso !== "regular" && `graph-edge-${d.peso}`, d.tom && d.tom !== "neutral" && `graph-edge-tone-${d.tom}`, d.apagada && "is-dimmed");
    const marca = (parte) => ({ "data-edge-label": `${id}${parte}`, "data-priority": d.prioridade ?? 0, "data-order": d.ordem ?? 0 });
    return _jsxs(_Fragment, { children: [_jsx(BaseEdge, { id: id, path: caminho, className: cls, markerEnd: markerEnd, style: style }), d.padrao === "double" && _jsx("path", { d: caminho, fill: "none", className: cx("graph-edge-double-core", d.peso && d.peso !== "regular" && `graph-edge-${d.peso}`, d.tom && d.tom !== "neutral" && `graph-edge-tone-${d.tom}`, d.apagada && "is-dimmed") }), !pastilha && label != null && _jsx(EdgeText, { x: lx, y: ly, label: label, labelStyle: ROTULO, labelShowBg: true, labelBgStyle: FUNDO_DO_ROTULO, className: cx("graph-edge-text", d.apagada && "is-dimmed"), ...marca("") }), (pastilha || d.origem || d.destino) && _jsxs(EdgeLabelRenderer, { children: [pastilha && _jsxs("div", { className: cx("graph-edge-chip nodrag nopan", d.apagada && "is-dimmed"), style: { transform: `translate(-50%,-50%) translate(${lx}px,${ly}px)` }, ...marca(""), children: [d.marca && _jsx(MarcaDaLinha, { marca: d.marca }), d.marcaDoEstado && d.marcaDoEstado !== d.marca && _jsx(MarcaDaLinha, { marca: d.marcaDoEstado }), label != null && _jsx("span", { className: "graph-edge-chip-text", children: label }), d.contagem != null && _jsxs("span", { className: "graph-edge-count", children: ["\u00D7", d.contagem] }), d.grupo && _jsxs("button", { type: "button", className: "graph-edge-group", "data-edge-group": id, "aria-expanded": d.grupo.aberto, "aria-label": `${d.grupo.aberto ? d.grupo.juntar : d.grupo.mostrar} ${d.grupo.n} ${d.grupo.conexoes}`, onClick: d.grupo.alternar, children: ["\u00D7", d.grupo.n] })] }), d.origem && _jsx("div", { className: cx("graph-edge-end", d.apagada && "is-dimmed"), style: { transform: pontaDoRotulo(ini.x, ini.y, ladoIni) }, ...marca(":origem"), children: d.origem }), d.destino && _jsx("div", { className: cx("graph-edge-end", d.apagada && "is-dimmed"), style: { transform: pontaDoRotulo(fim.x, fim.y, ladoFim) }, ...marca(":destino"), children: d.destino })] })] });
});
const TIPOS_DE_ARESTA = { aurea: ArestaAurea };
function MarcaDaLinha({ marca }) {
    return _jsx("span", { className: `graph-edge-mark graph-edge-mark-${marca}`, "aria-hidden": "true", children: marca === "lock" && _jsx(Icon, { name: "lock-key", size: "sm" }) });
}
function AmostraDaLinha({ padrao, peso, tom, marca }) {
    return _jsxs(_Fragment, { children: [_jsxs("svg", { className: "graph-legend-sample", "aria-hidden": "true", viewBox: "0 0 32 8", children: [_jsx("path", { d: "M0 4H32", className: cx("graph-edge", padrao && padrao !== "solid" && `graph-edge-${padrao}`, peso && peso !== "regular" && `graph-edge-${peso}`, tom && tom !== "neutral" && `graph-edge-tone-${tom}`) }), padrao === "double" && _jsx("path", { d: "M0 4H32", className: cx("graph-edge-double-core", peso && peso !== "regular" && `graph-edge-${peso}`) })] }), marca && _jsx(MarcaDaLinha, { marca: marca })] });
}
const parSemSentido = (e) => e.from < e.to ? `${e.from}|${e.to}` : `${e.to}|${e.from}`;
function agruparParalelas(edges, ligado, abertos) {
    if (!ligado)
        return edges.map(item => ({ item }));
    const total = new Map();
    for (const e of edges) {
        const k = parSemSentido(e);
        total.set(k, (total.get(k) ?? 0) + 1);
    }
    const visto = new Set();
    const saida = [];
    for (const e of edges) {
        const k = parSemSentido(e), n = total.get(k);
        if (n < 2) {
            saida.push({ item: e });
            continue;
        }
        const aberto = abertos.has(k), primeira = !visto.has(k);
        visto.add(k);
        if (primeira)
            saida.push({ item: e, grupo: { chave: k, n, aberto } });
        else if (aberto)
            saida.push({ item: e });
    }
    return saida;
}
function arestasParalelas(edges, alt = ALTURA) {
    const total = new Map();
    for (const e of edges) {
        const k = `${e.from}->${e.to}`;
        total.set(k, (total.get(k) ?? 0) + 1);
    }
    const vista = new Map();
    const usados = new Set();
    return edges.map(e => {
        const par = `${e.from}->${e.to}`;
        const k = vista.get(par) ?? 0;
        vista.set(par, k + 1);
        const n = total.get(par);
        let id = e.id ?? (k === 0 ? par : `${par}#${k}`);
        while (usados.has(id))
            id = `${id}#`;
        usados.add(id);
        return { id, deslocamento: n > 1 ? alt * ((k + 1) / (n + 1) - 1 / 2) : 0 };
    });
}
const semAlcasDeclaradas = (n) => { if (!n.measured?.width)
    return n; const { handles: _, ...resto } = n; return resto; };
const EM_PAR = (a) => a ? new Set(a) : null;
const XML = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\x22/g, "&quot;").replace(/\x27/g, "&apos;");
const TRACO_DRAWIO = { solid: "", dashed: "dashed=1;dashPattern=8 4;", dotted: "dashed=1;dashPattern=1 4;", double: "shape=link;" };
const PESO_DRAWIO = { regular: 1, thick: 2, heavy: 3 };
function paraDrawio(nos, linhas, forma, titulo) {
    const visiveis = nos.filter(n => !n.hidden);
    const ids = new Set(visiveis.map(n => n.id));
    const celulas = ['<mxCell id="0"/>', '<mxCell id="1" parent="0"/>'];
    for (const n of visiveis) {
        const d = n.data;
        const texto = [d.label, d.kind, typeof d.detail === "string" ? d.detail : undefined].filter(Boolean).join("\n");
        const w = n.width ?? n.measured?.width ?? n.initialWidth ?? LARGURA, h = n.height ?? n.measured?.height ?? n.initialHeight ?? ALTURA;
        const estilo = n.type === "aureaGrupo" ? "rounded=1;arcSize=6;container=1;collapsible=0;verticalAlign=top;align=left;spacingLeft=8;whiteSpace=wrap;html=0;"
            : d.nuvem ? "ellipse;shape=cloud;whiteSpace=wrap;html=0;" : "rounded=1;arcSize=20;whiteSpace=wrap;html=0;";
        const pai = n.parentId && ids.has(n.parentId) ? XML(`n-${n.parentId}`) : "1";
        celulas.push(`<mxCell id="${XML(`n-${n.id}`)}" value="${XML(texto)}" style="${estilo}" vertex="1" parent="${pai}"><mxGeometry x="${Math.round(n.position.x)}" y="${Math.round(n.position.y)}" width="${Math.round(w)}" height="${Math.round(h)}" as="geometry"/></mxCell>`);
    }
    linhas.forEach(({ item: e, rota }, i) => {
        if (!ids.has(e.from) || !ids.has(e.to))
            return;
        const id = `e-${i}`;
        const estilo = `endArrow=none;html=0;${forma === "step" ? "edgeStyle=orthogonalEdgeStyle;rounded=1;" : "curved=1;"}${proprio(TRACO_DRAWIO, e.pattern ?? "solid") ?? ""}strokeWidth=${proprio(PESO_DRAWIO, e.weight ?? "regular") ?? 1};`;
        const dobras = rota && rota.length > 2 ? `<Array as="points">${rota.slice(1, -1).map(p => `<mxPoint x="${Math.round(p.x)}" y="${Math.round(p.y)}"/>`).join("")}</Array>` : "";
        celulas.push(`<mxCell id="${id}" value="${XML(e.label ?? "")}" style="${estilo}" edge="1" parent="1" source="${XML(`n-${e.from}`)}" target="${XML(`n-${e.to}`)}"><mxGeometry relative="1" as="geometry">${dobras}</mxGeometry></mxCell>`);
        for (const [txt, x, suf] of [[e.sourceLabel, -0.8, "s"], [e.targetLabel, 0.8, "t"]])
            if (txt)
                celulas.push(`<mxCell id="${id}-${suf}" value="${XML(txt)}" style="edgeLabel;html=0;align=center;verticalAlign=middle;resizable=0;points=[];" vertex="1" connectable="0" parent="${id}"><mxGeometry x="${x}" relative="1" as="geometry"><mxPoint as="offset"/></mxGeometry></mxCell>`);
    });
    return `<mxfile host="Aurea"><diagram name="${XML(titulo)}" id="aurea"><mxGraphModel><root>${celulas.join("")}</root></mxGraphModel></diagram></mxfile>`;
}
let desviadorCarregado = null;
let avisouSemDesvio = false;
function desviador() {
    desviadorCarregado ??= import("@tisoap/react-flow-smart-edge").catch(() => {
        if (!avisouSemDesvio) {
            avisouSemDesvio = true;
            console.warn("DependencyGraph: edge routing needs the `@tisoap/react-flow-smart-edge` package (optional peer). Edges that cross nodes were left as they are.");
        }
        return null;
    });
    return desviadorCarregado;
}
const LOTE_DO_DESVIO = 16;
function esqueleto(s, ls, t, lt) {
    if (ls === Position.Bottom && lt === Position.Top && t.y > s.y) {
        const my = (s.y + t.y) / 2;
        return simplificar([s, { x: s.x, y: my }, { x: t.x, y: my }, t]);
    }
    if (ls === Position.Right && lt === Position.Left && t.x > s.x) {
        const mx = (s.x + t.x) / 2;
        return simplificar([s, { x: mx, y: s.y }, { x: mx, y: t.y }, t]);
    }
    return null;
}
const centroDe = (c) => ({ x: c.x + c.larg / 2, y: c.y + c.alt / 2 });
const naBorda = (p, c) => p.x >= c.x - 1 && p.x <= c.x + c.larg + 1 && p.y >= c.y - 1 && p.y <= c.y + c.alt + 1
    && (Math.abs(p.x - c.x) < 1 || Math.abs(p.x - c.x - c.larg) < 1 || Math.abs(p.y - c.y) < 1 || Math.abs(p.y - c.y - c.alt) < 1);
const BOTOES_DE_ARRASTAR = [1, 2], TECLAS_DE_SOMAR = ["Shift", "Meta", "Control"];
const ESPERA_DO_ARRUMADOR = 30;
const LIMITE_DO_DESFAZER = 100;
export function DependencyGraph({ nodes, edges, label, selectedId, onSelect, connectable, onConnect, onNodeMove, height, className, orientation = "horizontal", layout = "simple", rootId, edgeShape = "curve", groupParallel, minimap, controls, legend, legendCollapsible, defaultLegendOpen = true, minimapToggle, defaultMinimapOpen = true, focusId, highlight, highlightNeighbors, hiddenIds, onNodeHover, onNodeContextMenu, onEdgeSelect, textSize = "md", highContrast, apiRef, editable, grid = true, onLayoutChange, onSelectionChange, collapsible, onCollapseChange, visibleOnly, layoutWorker, style, onKeyDown, ...props }) {
    const s = useAureaStrings();
    const m = React.useMemo(() => medidasDoNo(textSize), [textSize]);
    const vertical = orientation === "vertical";
    const editavel = !!editable;
    const porId = React.useMemo(() => new Map(nodes.map(n => [n.id, n])), [nodes]);
    const pais = React.useMemo(() => {
        const p = new Map();
        for (const n of nodes)
            if (n.parentId && n.parentId !== n.id && porId.has(n.parentId))
                p.set(n.id, n.parentId);
        for (const id of [...p.keys()]) {
            const visto = new Set([id]);
            for (let q = p.get(id); q; q = p.get(q)) {
                if (visto.has(q)) {
                    p.delete(id);
                    break;
                }
                visto.add(q);
            }
        }
        return p;
    }, [nodes, porId]);
    const contemFilhos = React.useMemo(() => new Set(pais.values()), [pais]);
    const [posMao, setPosMao] = React.useState(() => new Map());
    const [fixoMao, setFixoMao] = React.useState(() => new Map());
    const [fechadoMao, setFechadoMao] = React.useState(() => new Map());
    const nodesAntes = React.useRef(nodes);
    React.useEffect(() => {
        const antes = new Map(nodesAntes.current.map(n => [n.id, n]));
        nodesAntes.current = nodes;
        const mudou = (f) => nodes.filter(n => { const a = antes.get(n.id); return !!a && f(a, n); }).map(n => n.id);
        const sem = (ids) => (x) => { if (!ids.some(i => x.has(i)))
            return x; const b = new Map(x); for (const i of ids)
            b.delete(i); return b; };
        setPosMao(sem(mudou((a, n) => a.x !== n.x || a.y !== n.y)));
        setFixoMao(sem(mudou((a, n) => a.pinned !== n.pinned)));
        setFechadoMao(sem(mudou((a, n) => a.collapsed !== n.collapsed)));
    }, [nodes]);
    const fechados = React.useMemo(() => new Set(nodes.filter(n => fechadoMao.get(n.id) ?? n.collapsed).map(n => n.id)), [nodes, fechadoMao]);
    const fixos = React.useMemo(() => new Set(nodes.filter(n => fixoMao.get(n.id) ?? n.pinned).map(n => n.id)), [nodes, fixoMao]);
    const dominados = React.useMemo(() => collapsible ? subarvores(nodes.filter(n => !contemFilhos.has(n.id)).map(n => n.id), edges, rootId) : new Map(), [collapsible, nodes, edges, rootId, contemFilhos]);
    const { rep, guardados } = React.useMemo(() => recolher(nodes.map(n => n.id), pais, dominados, fechados, contemFilhos), [nodes, pais, dominados, fechados, contemFilhos]);
    const abertosLogicos = React.useMemo(() => new Set([...contemFilhos].filter(c => rep.get(c) === c && !fechados.has(c)
        && nodes.some(n => pais.get(n.id) === c && rep.get(n.id) === n.id))), [contemFilhos, rep, fechados, nodes, pais]);
    const abertos = React.useMemo(() => layout === "tree" || layout === "radial" ? new Set() : abertosLogicos, [layout, abertosLogicos]);
    const folhas = React.useMemo(() => nodes.filter(n => rep.get(n.id) === n.id && !abertosLogicos.has(n.id)), [nodes, rep, abertosLogicos]);
    const paiAberto = React.useCallback((id) => { const p = pais.get(id); return p && abertos.has(p) ? p : undefined; }, [pais, abertos]);
    const profundidade = React.useCallback((id) => { let k = 0; for (let q = pais.get(id); q; q = pais.get(q))
        k++; return k; }, [pais]);
    const descendentes = React.useCallback((g) => folhas.filter(n => { for (let q = pais.get(n.id); q; q = pais.get(q))
        if (q === g)
            return true; return false; }).map(n => n.id), [folhas, pais]);
    const desenhaveis = React.useMemo(() => new Set([...folhas.map(n => n.id), ...abertos]), [folhas, abertos]);
    const remapeadas = React.useMemo(() => remapear(edges, rep).map(({ item, de, para, n }) => de === item.from && para === item.to ? item : { ...item, from: de, to: para,
        fromPort: de === item.from ? item.fromPort : undefined, toPort: para === item.to ? item.toPort : undefined,
        sourceLabel: de === item.from ? item.sourceLabel : undefined, targetLabel: para === item.to ? item.targetLabel : undefined,
        label: n > 1 ? undefined : item.label, count: n > 1 ? n : item.count })
        .filter(e => desenhaveis.has(e.from) && desenhaveis.has(e.to)), [edges, rep, desenhaveis]);
    const [gruposAbertos, setGruposAbertos] = React.useState(() => new Set());
    const alternarGrupo = React.useCallback((k) => setGruposAbertos(a => { const b = new Set(a); if (b.has(k))
        b.delete(k);
    else
        b.add(k); return b; }), []);
    const desenhadas = React.useMemo(() => agruparParalelas(remapeadas, !!groupParallel, gruposAbertos), [remapeadas, groupParallel, gruposAbertos]);
    const ident = React.useMemo(() => arestasParalelas(desenhadas.map(x => x.item), vertical ? m.larg : m.alt), [desenhadas, vertical, m]);
    const [medidas, setMedidas] = React.useState(() => new Map());
    const tamanho = React.useCallback((id) => medidas.get(id) ?? m, [medidas, m]);
    const automatico = React.useMemo(() => dispor(folhas, remapeadas, orientation, m), [folhas, remapeadas, orientation, m]);
    const algoritmo = layout === "layered" ? "layered" : layout === "tree" ? "mrtree" : layout === "radial" ? "radial" : null;
    const entradaElk = React.useMemo(() => algoritmo ? { algoritmo, orientacao: orientation,
        folhas: folhas.map(n => ({ id: n.id, ...tamanho(n.id), portas: n.ports ?? [], camada: n.layer, pai: paiAberto(n.id), raiz: n.id === rootId })),
        grupos: [...abertos].sort((a, b) => profundidade(a) - profundidade(b)).map(id => ({ id, pai: paiAberto(id), camada: porId.get(id)?.layer })),
        arestas: desenhadas.map((x, i) => ({ id: ident[i].id, de: x.item.from, para: x.item.to, portaDe: x.item.fromPort, portaPara: x.item.toPort })) } : null, [algoritmo, orientation, folhas, tamanho, paiAberto, rootId, abertos, profundidade, desenhadas, ident, porId]);
    const chaveElk = React.useMemo(() => entradaElk ? JSON.stringify(entradaElk) : "", [entradaElk]);
    const [elk, setElk] = React.useState(null);
    const trabalhador = React.useRef(layoutWorker);
    trabalhador.current = layoutWorker;
    const motorProprio = React.useRef(null);
    React.useEffect(() => () => { motorProprio.current?.terminateWorker(); motorProprio.current = null; }, []);
    const [pedidoDeCaber, setPedidoDeCaber] = React.useState(0);
    const dadosCabidos = React.useRef(null);
    React.useEffect(() => {
        if (!entradaElk) {
            setElk(null);
            return;
        }
        let vivo = true;
        const espera = setTimeout(async () => {
            let motor;
            if (trabalhador.current) {
                motorProprio.current ??= await motorElk(() => trabalhador.current());
                motor = motorProprio.current;
            }
            else
                motor = await motorElk();
            if (!motor || !vivo)
                return;
            const r = await arrumarComElk(motor, entradaElk);
            if (!vivo || !r)
                return;
            setElk(r);
            if (dadosCabidos.current !== nodes) {
                dadosCabidos.current = nodes;
                setPedidoDeCaber(x => x + 1);
            }
        }, ESPERA_DO_ARRUMADOR);
        return () => { vivo = false; clearTimeout(espera); };
    }, [chaveElk]);
    const naGradeLigada = editavel && grid;
    const elkVisto = React.useMemo(() => {
        if (!elk || !naGradeLigada)
            return elk;
        const posicoes = new Map(), delta = new Map();
        for (const [id, p] of elk.posicoes) {
            const q = { x: naGrade(p.x, GRADE), y: naGrade(p.y, GRADE) };
            posicoes.set(id, q);
            delta.set(id, { x: q.x - p.x, y: q.y - p.y });
        }
        const pontas = new Map((entradaElk?.arestas ?? []).map(a => [a.id, a])), zero = { x: 0, y: 0 };
        const rotas = new Map();
        for (const [id, r] of elk.rotas) {
            const a = pontas.get(id);
            rotas.set(id, a ? rotaNaGrade(r, delta.get(a.de) ?? zero, delta.get(a.para) ?? zero) : r);
        }
        return { posicoes, rotas };
    }, [elk, naGradeLigada, entradaElk]);
    const autoDe = React.useCallback((id) => {
        const doMotor = elkVisto?.posicoes.get(id);
        if (doMotor)
            return doMotor;
        const a = automatico.posicoes.get(id) ?? { x: 0, y: 0 };
        return naGradeLigada ? { x: naGrade(a.x, GRADE), y: naGrade(a.y, GRADE) } : a;
    }, [elkVisto, automatico, naGradeLigada]);
    const posFinal = React.useMemo(() => {
        const p = new Map();
        for (const n of folhas) {
            const auto = autoDe(n.id), mao = posMao.get(n.id);
            const proprio = contemFilhos.has(n.id) ? undefined : n;
            p.set(n.id, mao ?? { x: proprio?.x ?? auto.x, y: proprio?.y ?? auto.y });
        }
        return p;
    }, [folhas, posMao, autoDe, contemFilhos]);
    const caixas = React.useMemo(() => {
        const c = new Map();
        for (const n of folhas) {
            const p = posFinal.get(n.id), t = tamanho(n.id);
            c.set(n.id, { x: p.x, y: p.y, larg: t.larg, alt: t.alt });
        }
        for (const g of [...abertos].sort((a, b) => profundidade(b) - profundidade(a))) {
            const filhos = [...c].filter(([id]) => pais.get(id) === g).map(([, x]) => x);
            if (!filhos.length)
                continue;
            const x0 = Math.min(...filhos.map(f => f.x)) - RECHEIO_DO_GRUPO, y0 = Math.min(...filhos.map(f => f.y)) - RECHEIO_DO_GRUPO - CABECA_DO_GRUPO;
            const x1 = Math.max(...filhos.map(f => f.x + f.larg)) + RECHEIO_DO_GRUPO, y1 = Math.max(...filhos.map(f => f.y + f.alt)) + RECHEIO_DO_GRUPO;
            c.set(g, { x: x0, y: y0, larg: x1 - x0, alt: y1 - y0 });
        }
        return c;
    }, [folhas, posFinal, tamanho, abertos, profundidade, pais]);
    const ocultos = React.useMemo(() => new Set(hiddenIds ?? []), [hiddenIds]);
    const aceso = React.useMemo(() => {
        if (highlight)
            return { nos: EM_PAR(highlight.nodes), arestas: EM_PAR(highlight.edges) };
        if (highlightNeighbors && selectedId) {
            const nos = new Set([selectedId]), arestas = new Set();
            const ident0 = arestasParalelas(edges, vertical ? m.larg : m.alt);
            edges.forEach((e, i) => { if (e.from === selectedId || e.to === selectedId) {
                nos.add(e.from);
                nos.add(e.to);
                arestas.add(ident0[i].id);
            } });
            return { nos, arestas };
        }
        return null;
    }, [highlight, highlightNeighbors, selectedId, edges, vertical, m]);
    const teclado = React.useRef(undefined);
    const alternar = React.useRef(() => { });
    const nosDoMotor = React.useMemo(() => {
        const lista = [];
        const relativa = (id) => { const c = caixas.get(id), p = paiAberto(id), cp = p ? caixas.get(p) : undefined; return cp ? { x: c.x - cp.x, y: c.y - cp.y } : { x: c.x, y: c.y }; };
        const recolherDe = (id) => ({ fechado: fechados.has(id), n: guardados.get(id) ?? 0, alternar: () => alternar.current(id),
            abrir: s.graphExpand, fechar: s.graphCollapse, ocultos: s.graphHidden });
        const fixoDe = (id) => editavel && fixos.has(id) ? { nome: s.graphPinned } : undefined;
        for (const g of [...abertos].filter(x => caixas.has(x)).sort((a, b) => profundidade(a) - profundidade(b))) {
            const n = porId.get(g), c = caixas.get(g), pai = paiAberto(g);
            lista.push({ id: g, type: "aureaGrupo", position: relativa(g), ...(pai ? { parentId: pai } : {}), width: c.larg, height: c.alt,
                draggable: editavel && !fixos.has(g), selectable: editavel, focusable: editavel, hidden: ocultos.has(g),
                ariaLabel: editavel ? [n.label, n.kind].filter(Boolean).join(", ") : undefined,
                data: { label: n.label, kind: n.kind, icone: n.icon, alcas: alcasDoNo({ ...n, ports: undefined }, orientation, { larg: c.larg, alt: c.alt }),
                    recolher: recolherDe(g), apagado: aceso?.nos ? !aceso.nos.has(g) : false, fixo: fixoDe(g) } });
        }
        for (const n of folhas) {
            const pai = paiAberto(n.id);
            const recolhivel = contemFilhos.has(n.id) || (!!collapsible && dominados.has(n.id));
            lista.push({ id: n.id, type: "aurea", position: relativa(n.id), ...(pai ? { parentId: pai } : {}),
                draggable: (editavel || !!onNodeMove) && !fixos.has(n.id),
                selectable: editavel, focusable: editavel,
                ariaLabel: editavel ? [n.label, n.kind].filter(Boolean).join(", ") : undefined,
                hidden: ocultos.has(n.id),
                initialWidth: m.larg, initialHeight: m.alt,
                handles: alcasDoNo(n, orientation, m).map(({ rotulo: _r, frac: _f, ...a }) => a),
                data: { label: n.label, kind: n.kind, detail: n.detail, icone: n.icon, contagem: n.count, nomeDaContagem: n.countLabel, estado: n.status,
                    alcas: alcasDoNo(n, orientation, m), selecionado: selectedId === n.id, focado: focusId === n.id,
                    apagado: aceso?.nos ? !aceso.nos.has(n.id) : false,
                    conectavel: !!connectable, aoSelecionar: onSelect ? () => onSelect(n.id) : undefined,
                    aoTeclar: onSelect && !editavel ? (tecla) => teclado.current?.(n.id, tecla) : undefined,
                    nuvem: n.shape === "cloud", fixo: fixoDe(n.id), recolher: recolhivel ? recolherDe(n.id) : undefined, editavel },
            });
        }
        return lista;
    }, [abertos, caixas, paiAberto, profundidade, porId, editavel, fixos, ocultos, orientation, aceso, folhas, contemFilhos, collapsible, dominados,
        onNodeMove, m, selectedId, focusId, connectable, onSelect, fechados, guardados, s]);
    const [nosVivos, setNosVivos] = React.useState(nosDoMotor);
    React.useEffect(() => {
        setNosVivos(anteriores => {
            const antes = new Map(anteriores.map(n => [n.id, n]));
            return nosDoMotor.map(n => {
                const a = antes.get(n.id), mesmo = !!a && a.type === n.type;
                return semAlcasDeclaradas({ ...n, measured: mesmo ? a.measured : undefined, selected: editavel && mesmo ? a.selected : undefined });
            });
        });
    }, [nosDoMotor, editavel]);
    const confirmar = React.useRef(() => { });
    const abertosAgora = React.useRef(abertos);
    abertosAgora.current = abertos;
    const [guias, setGuias] = React.useState([]);
    const agora = React.useRef({ caixas, paiAberto, ocultos, editavel });
    agora.current = { caixas, paiAberto, ocultos, editavel };
    const encaixado = React.useRef(new Map());
    const pontasDe = React.useRef(() => []);
    pontasDe.current = id => {
        const alca = (no, porta, tipo) => {
            const n = porId.get(no), c = caixas.get(no);
            if (!n || !c)
                return undefined;
            const lista = alcasDoNo(abertos.has(no) || contemFilhos.has(no) ? { ...n, ports: undefined } : n, orientation, { larg: c.larg, alt: c.alt });
            return (porta && lista.find(a => a.id === porta && a.type === tipo)) || lista.find(a => !a.id && a.type === tipo);
        };
        const deitada = (a) => a.position === Position.Left || a.position === Position.Right;
        const saida = [];
        desenhadas.forEach(({ item: e }, i) => {
            if ((e.from !== id && e.to !== id) || e.from === e.to || ocultos.has(e.from) || ocultos.has(e.to))
                return;
            const sou = e.from === id, outro = sou ? e.to : e.from, cm = caixas.get(id), co = caixas.get(outro);
            const am = alca(id, sou ? e.fromPort : e.toPort, sou ? "source" : "target"), ao = alca(outro, sou ? e.toPort : e.fromPort, sou ? "target" : "source");
            if (!cm || !co || !am || !ao || deitada(am) !== deitada(ao))
                return;
            const desl = ident[i].deslocamento, ddx = vertical ? desl : 0, ddy = vertical ? 0 : desl;
            const pm = pontoDaAlca(cm, am), po = pontoDaAlca(co, ao);
            saida.push({ meu: { x: pm.x - cm.x + ddx, y: pm.y - cm.y + ddy }, outro: { x: po.x + ddx, y: po.y + ddy }, eixo: deitada(am) ? "y" : "x" });
        });
        return saida;
    };
    const comGuias = React.useCallback((mudancas) => {
        const { caixas: cx, paiAberto: paiDe, ocultos: oc, editavel: ed } = agora.current, grupos = abertosAgora.current;
        const arrastes = mudancas.filter((c) => c.type === "position" && !!c.dragging && !!c.position);
        let saida = mudancas;
        const c = arrastes.length === 1 ? arrastes[0] : undefined, eu = c ? cx.get(c.id) : undefined;
        if (ed && c && eu && !grupos.has(c.id)) {
            const pai = paiDe(c.id), cp = pai ? cx.get(pai) : undefined, ox = cp?.x ?? 0, oy = cp?.y ?? 0;
            const outros = [...cx].filter(([id]) => id !== c.id && !oc.has(id) && !grupos.has(id)).map(([, x]) => x);
            const r = guiasDoArraste({ ...eu, x: c.position.x + ox, y: c.position.y + oy }, outros, TOLERANCIA_DA_GUIA, pontasDe.current(c.id));
            const rel = { x: r.x - ox, y: r.y - oy };
            encaixado.current.set(c.id, rel);
            saida = saida.map(m => m === c ? { ...c, position: rel } : m);
            setGuias(g => g.length === r.guias.length && g.every((x, i) => x.eixo === r.guias[i].eixo && x.em === r.guias[i].em && x.de === r.guias[i].de && x.ate === r.guias[i].ate) ? g : r.guias);
        }
        else if (arrastes.length)
            setGuias(g => g.length ? [] : g);
        if (mudancas.some(m => m.type === "position" && !m.dragging)) {
            saida = saida.map(m => {
                if (m.type !== "position" || m.dragging)
                    return m;
                const e = encaixado.current.get(m.id);
                if (!e)
                    return m;
                encaixado.current.delete(m.id);
                return { ...m, position: e };
            });
            setGuias(g => g.length ? [] : g);
        }
        return saida;
    }, []);
    const aoMudarNos = React.useCallback((mudancasDoMotor) => {
        const mudancas = comGuias(mudancasDoMotor);
        setNosVivos(anteriores => applyNodeChanges(mudancas, anteriores).map(semAlcasDeclaradas));
        const dims = mudancas.filter(c => c.type === "dimensions" && !!c.dimensions && !abertosAgora.current.has(c.id));
        if (dims.length)
            setMedidas(md => {
                let b = null;
                for (const c of dims)
                    if (c.type === "dimensions" && c.dimensions) {
                        const v = md.get(c.id), { width: larg, height: alt } = c.dimensions;
                        if (!v || Math.abs(v.larg - larg) > 0.5 || Math.abs(v.alt - alt) > 0.5) {
                            b ??= new Map(md);
                            b.set(c.id, { larg, alt });
                        }
                    }
                return b ?? md;
            });
        const soltos = mudancas.filter((c) => c.type === "position" && !c.dragging && !!c.position);
        if (soltos.length)
            confirmar.current(soltos);
    }, [comGuias]);
    const pilha = React.useRef({ lista: [], ponteiro: 0 });
    const [, setVersaoDaPilha] = React.useState(0);
    const arrumacao = (pos, fix) => {
        const positions = {};
        for (const n of nodes) {
            if (abertosLogicos.has(n.id))
                continue;
            const p = pos?.get(n.id) ?? posMao.get(n.id) ?? posFinal.get(n.id) ?? (n.x != null && n.y != null ? { x: n.x, y: n.y } : undefined);
            if (p)
                positions[n.id] = { x: Math.round(p.x), y: Math.round(p.y) };
        }
        return { positions, pinned: nodes.filter(n => fix?.get(n.id) ?? fixoMao.get(n.id) ?? n.pinned).map(n => n.id) };
    };
    const aplicar = (pos, fix) => {
        if (pos.size)
            setPosMao(x => { const b = new Map(x); for (const [k, v] of pos)
                b.set(k, v); return b; });
        if (fix?.size)
            setFixoMao(x => { const b = new Map(x); for (const [k, v] of fix)
                b.set(k, v); return b; });
        onLayoutChange?.(arrumacao(pos, fix));
    };
    const executar = (c) => {
        if (!c.depois.size && !c.fixosDepois?.size)
            return;
        const p = pilha.current;
        p.lista = [...p.lista.slice(0, p.ponteiro), c].slice(-LIMITE_DO_DESFAZER);
        p.ponteiro = p.lista.length;
        setVersaoDaPilha(v => v + 1);
        aplicar(c.depois, c.fixosDepois);
    };
    const posAntes = (ids) => new Map([...ids].map(id => [id, posFinal.get(id) ?? caixas.get(id) ?? { x: 0, y: 0 }]));
    confirmar.current = mudancas => {
        const depois = new Map();
        const ordenadas = [...mudancas].sort((a, b) => Number(abertos.has(a.id)) - Number(abertos.has(b.id)));
        for (const c of ordenadas) {
            const pai = paiAberto(c.id), cp = pai ? caixas.get(pai) : undefined;
            const abs = { x: c.position.x + (cp?.x ?? 0), y: c.position.y + (cp?.y ?? 0) };
            if (abertos.has(c.id)) {
                const antes = caixas.get(c.id);
                if (!antes)
                    continue;
                const dx = abs.x - antes.x, dy = abs.y - antes.y;
                if (!dx && !dy)
                    continue;
                for (const f of descendentes(c.id)) {
                    const p = depois.get(f) ?? posFinal.get(f);
                    if (p)
                        depois.set(f, { x: p.x + dx, y: p.y + dy });
                }
            }
            else {
                const antes = posFinal.get(c.id);
                if (antes && Math.abs(antes.x - abs.x) < 0.5 && Math.abs(antes.y - abs.y) < 0.5)
                    continue;
                depois.set(c.id, abs);
            }
        }
        if (!depois.size)
            return;
        executar({ antes: posAntes(depois.keys()), depois });
        if (onNodeMove)
            for (const [id, p] of depois)
                onNodeMove(id, p);
    };
    const escolhidos = () => nosVivos.filter(n => n.selected && !n.hidden).map(n => n.id);
    const alinhaveis = () => escolhidos().filter(id => caixas.has(id) && !abertos.has(id));
    const semFixos = (r) => { for (const id of [...r.keys()])
        if (fixos.has(id))
            r.delete(id); return r; };
    const acoes = React.useRef(null);
    acoes.current = {
        desfazer() { const p = pilha.current; if (!p.ponteiro)
            return; const c = p.lista[--p.ponteiro]; setVersaoDaPilha(v => v + 1); aplicar(c.antes, c.fixosAntes); },
        refazer() { const p = pilha.current; if (p.ponteiro >= p.lista.length)
            return; const c = p.lista[p.ponteiro++]; setVersaoDaPilha(v => v + 1); aplicar(c.depois, c.fixosDepois); },
        alinhar(b) { const ids = alinhaveis(); if (ids.length < 2)
            return; const r = semFixos(alinhar(new Map(ids.map(id => [id, caixas.get(id)])), b)); executar({ antes: posAntes(r.keys()), depois: r }); },
        distribuir(e) { const ids = alinhaveis(); if (ids.length < 3)
            return; const r = semFixos(distribuir(new Map(ids.map(id => [id, caixas.get(id)])), e)); executar({ antes: posAntes(r.keys()), depois: r }); },
        fixar() {
            const ids = escolhidos();
            if (!ids.length)
                return;
            const todos = ids.every(id => fixos.has(id));
            executar({ antes: new Map(), depois: new Map(), fixosAntes: new Map(ids.map(id => [id, fixos.has(id)])), fixosDepois: new Map(ids.map(id => [id, !todos])) });
        },
        reorganizar() {
            const presos = folhas.filter(n => fixos.has(n.id)).map(n => caixas.get(n.id));
            const encosta = (a, b) => a.x < b.x + b.larg + VAO_Y && b.x < a.x + a.larg + VAO_Y && a.y < b.y + b.alt + VAO_Y && b.y < a.y + a.alt + VAO_Y;
            const depois = new Map();
            for (const n of folhas) {
                if (fixos.has(n.id))
                    continue;
                const t = tamanho(n.id), p = { ...autoDe(n.id) };
                for (let k = 0; k <= presos.length; k++) {
                    const c = presos.find(c => encosta({ ...p, ...t }, c));
                    if (!c)
                        break;
                    if (vertical)
                        p.x = c.x + c.larg + VAO_Y;
                    else
                        p.y = c.y + c.alt + VAO_Y;
                }
                const antes = posFinal.get(n.id);
                if (!antes || Math.abs(antes.x - p.x) >= 0.5 || Math.abs(antes.y - p.y) >= 0.5)
                    depois.set(n.id, p);
            }
            executar({ antes: posAntes(depois.keys()), depois });
            setPedidoDeCaber(x => x + 1);
        },
        escolherTodos() { setNosVivos(ns => ns.map(n => n.selectable && !n.hidden ? { ...n, selected: true } : n)); },
        arrumacao: () => arrumacao(),
    };
    alternar.current = id => { const novo = !fechados.has(id); setFechadoMao(x => new Map(x).set(id, novo)); onCollapseChange?.(id, novo); };
    const escolhaMudou = React.useRef(() => { });
    escolhaMudou.current = ids => { onSelectionChange?.(ids); if (ids.length === 1)
        onSelect?.(ids[0]); };
    const aoMudarEscolha = React.useCallback(({ nodes: sel }) => escolhaMudou.current(sel.map(n => n.id)), []);
    const [aviso, setAviso] = React.useState("");
    React.useEffect(() => { if (selectedId != null)
        setAviso(""); }, [selectedId]);
    const desmarcar = React.useRef(() => false);
    desmarcar.current = () => {
        const doApp = selectedId != null && !!onSelect, doMotor = editavel && escolhidos().length > 0;
        if (!doApp && !doMotor)
            return false;
        if (doMotor)
            setNosVivos(ns => ns.map(n => n.selected ? { ...n, selected: false } : n));
        if (doApp)
            onSelect?.(null);
        setAviso(s.graphSelectionCleared);
        return true;
    };
    const aoClicarNoFundo = React.useCallback(() => { desmarcar.current(); }, []);
    const aoTeclarNoMapa = (e) => {
        onKeyDown?.(e);
        if (e.defaultPrevented || e.key !== "Escape" || e.nativeEvent.isComposing)
            return;
        if (e.target.closest("input,textarea,select,[contenteditable]:not([contenteditable='false'])"))
            return;
        if (desmarcar.current()) {
            e.preventDefault();
            e.stopPropagation();
        }
    };
    const barra = { podeDesfazer: pilha.current.ponteiro > 0, podeRefazer: pilha.current.ponteiro < pilha.current.lista.length,
        alinhaveis: alinhaveis().length, escolhidos: escolhidos().length, todosFixos: escolhidos().length > 0 && escolhidos().every(id => fixos.has(id)) };
    const chaveMovendo = React.useMemo(() => nosVivos.filter(n => n.dragging).map(n => n.id).sort().join("|"), [nosVivos]);
    const movendo = React.useMemo(() => {
        const base = chaveMovendo ? chaveMovendo.split("|") : [], out = new Set(base);
        for (const g of base)
            if (abertos.has(g))
                for (const f of descendentes(g))
                    out.add(f);
        return out;
    }, [chaveMovendo, abertos, descendentes]);
    const [desvios, setDesvios] = React.useState(() => new Map());
    const tracados = React.useMemo(() => {
        const mapa = new Map();
        const pendentes = [];
        const obstaculos = [...caixas].filter(([id]) => !abertos.has(id) && !ocultos.has(id));
        const menos = (a, b) => obstaculos.filter(([id]) => id !== a && id !== b).map(([, c]) => c);
        const todos = obstaculos.map(([, c]) => c);
        const alcaDe = (id, porta, tipo) => {
            const n = porId.get(id), c = caixas.get(id);
            const lista = alcasDoNo(abertos.has(id) || contemFilhos.has(id) ? { ...n, ports: undefined } : n, orientation, { larg: c.larg, alt: c.alt });
            return (porta && lista.find(a => a.id === porta && a.type === tipo)) || lista.find(a => !a.id && a.type === tipo);
        };
        desenhadas.forEach(({ item: e }, i) => {
            const id = ident[i].id;
            if (ocultos.has(e.from) || ocultos.has(e.to) || movendo.has(e.from) || movendo.has(e.to))
                return;
            const cs = caixas.get(e.from), ct = caixas.get(e.to);
            if (!cs || !ct || !porId.has(e.from) || !porId.has(e.to))
                return;
            if (layout === "radial") {
                mapa.set(id, [bordaNaDirecao(cs, centroDe(ct)), bordaNaDirecao(ct, centroDe(cs))]);
                return;
            }
            if (edgeShape !== "step")
                return;
            const doElk = elkVisto?.rotas.get(id);
            const noLugar = (no) => { const a = elkVisto?.posicoes.get(no), c = caixas.get(no); return !!a && !!c && Math.abs(a.x - c.x) < 0.5 && Math.abs(a.y - c.y) < 0.5; };
            if (doElk && noLugar(e.from) && noLugar(e.to) && naBorda(doElk[0], cs) && naBorda(doElk[doElk.length - 1], ct) && !rotaCruza(doElk, menos(e.from, e.to))) {
                mapa.set(id, doElk);
                return;
            }
            const as = alcaDe(e.from, e.fromPort, "source"), at = alcaDe(e.to, e.toPort, "target");
            const desl = ident[i].deslocamento, ddx = vertical ? desl : 0, ddy = vertical ? 0 : desl;
            const ps = pontoDaAlca(cs, as), pt = pontoDaAlca(ct, at);
            const sp = { x: ps.x + ddx, y: ps.y + ddy }, tp = { x: pt.x + ddx, y: pt.y + ddy };
            const chave = `${sp.x},${sp.y},${tp.x},${tp.y}`;
            const salvo = desvios.get(id);
            if (salvo && salvo.chave === chave && (salvo.cruzava || !rotaCruza(salvo.pontos, menos(e.from, e.to)))) {
                mapa.set(id, salvo.pontos);
                return;
            }
            const degrau = esqueleto(sp, as.position, tp, at.position);
            if (degrau && !rotaCruza(degrau, todos)) {
                mapa.set(id, degrau);
                return;
            }
            pendentes.push({ id, de: e.from, para: e.to, s: sp, t: tp, ls: as.position, lt: at.position, chave });
        });
        return { mapa, pendentes, obstaculos };
    }, [desenhadas, ident, caixas, abertos, ocultos, movendo, porId, contemFilhos, orientation, layout, edgeShape, elkVisto, desvios, vertical]);
    const chavePendentes = tracados.pendentes.map(p => `${p.id}@${p.chave}`).join("|");
    React.useEffect(() => {
        if (!tracados.pendentes.length || movendo.size)
            return;
        let vivo = true;
        (async () => {
            const se = await desviador();
            if (!se || !vivo)
                return;
            const nosObstaculo = tracados.obstaculos.map(([id, c]) => ({ id, position: { x: c.x, y: c.y }, measured: { width: c.larg, height: c.alt }, data: {} }));
            const novos = new Map(), lote = tracados.pendentes;
            const caixasDe = (a, b) => tracados.obstaculos.filter(([id]) => id !== a && id !== b).map(([, c]) => c);
            for (let i = 0; i < lote.length; i += LOTE_DO_DESVIO) {
                const parte = lote.slice(i, i + LOTE_DO_DESVIO);
                const r = se.routeSmartEdgeBatch(nosObstaculo, parte.map(p => ({ id: p.id, source: p.de, target: p.para, sourceX: p.s.x, sourceY: p.s.y, targetX: p.t.x, targetY: p.t.y,
                    sourcePosition: p.ls, targetPosition: p.lt, preset: "step", options: { nodePadding: FOLGA_DO_DESVIO, gridRatio: MALHA_DO_DESVIO } })));
                for (const p of parte) {
                    const x = r[p.id];
                    if (x?.kind !== "routed")
                        continue;
                    const pontos = simplificar([p.s, ...x.points.map(([a, b]) => ({ x: a, y: b })), p.t]);
                    novos.set(p.id, { chave: p.chave, pontos, cruzava: rotaCruza(pontos, caixasDe(p.de, p.para)) });
                }
                if (i + LOTE_DO_DESVIO < lote.length) {
                    await new Promise(ok => setTimeout(ok, 0));
                    if (!vivo)
                        return;
                }
            }
            if (vivo && novos.size)
                setDesvios(d => { const b = new Map(d); for (const [k, v] of novos)
                    b.set(k, v); return b; });
        })();
        return () => { vivo = false; };
    }, [chavePendentes, movendo.size]);
    const saltos = React.useMemo(() => pontes(ident.filter(x => tracados.mapa.has(x.id)).map(x => ({ id: x.id, pontos: tracados.mapa.get(x.id) })), RAIO_DA_PONTE, CANTO_DO_DEGRAU), [ident, tracados]);
    const nomeDe = React.useCallback((id) => porId.get(id)?.label ?? id, [porId]);
    const arestasDoMotor = React.useMemo(() => desenhadas.map(({ item: e, grupo }, i) => {
        const id = ident[i].id, rota = tracados.mapa.get(id), sl = saltos.get(id);
        return { id, type: "aurea", source: e.from, target: e.to, sourceHandle: e.fromPort, targetHandle: e.toPort,
            label: grupo && !grupo.aberto ? undefined : e.label, animated: e.animated, selectable: !!onEdgeSelect, focusable: !!onEdgeSelect,
            ariaLabel: `${s.graphEdge}: ${nomeDe(e.from)} – ${nomeDe(e.to)}${e.label ? ` (${e.label})` : ""}`,
            ...(onEdgeSelect ? { domAttributes: { onKeyDown: (ev) => { if (ev.key === "Enter" || ev.key === " ") {
                        ev.preventDefault();
                        onEdgeSelect(id);
                    } } } } : {}),
            hidden: ocultos.has(e.from) || ocultos.has(e.to),
            data: { deslocamento: rota ? 0 : ident[i].deslocamento, vertical, forma: edgeShape, padrao: e.pattern, peso: e.weight, tom: e.status?.tone, marca: e.mark, marcaDoEstado: e.status?.mark, contagem: e.count,
                origem: e.sourceLabel, destino: e.targetLabel, apagada: aceso?.arestas ? !aceso.arestas.has(e.id ?? id) : aceso?.nos ? !(aceso.nos.has(e.from) && aceso.nos.has(e.to)) : false,
                grupo: grupo ? { n: grupo.n, aberto: grupo.aberto, alternar: () => alternarGrupo(grupo.chave), mostrar: s.graphShow, juntar: s.graphJoin, conexoes: s.graphConnections } : undefined,
                rota, saltos: sl ? [...sl] : undefined, prioridade: e.priority, ordem: i },
        };
    }), [desenhadas, ident, tracados, saltos, vertical, edgeShape, onEdgeSelect, ocultos, aceso, alternarGrupo, s, nomeDe]);
    const legenda = React.useMemo(() => {
        const comum = (xs) => xs.every(x => x === xs[0]) ? xs[0] : undefined;
        const agrupar = (nome) => {
            const m = new Map();
            for (const e of edges) {
                const k = nome(e);
                if (k)
                    m.set(k, [...(m.get(k) ?? []), e]);
            }
            return [...m.entries()];
        };
        const estados = agrupar(e => e.status?.label).map(([nome, es]) => ({ nome, tom: comum(es.map(e => e.status?.tone)), marca: comum(es.map(e => e.status?.mark)) }));
        const tipos = agrupar(e => e.legend).map(([nome, es]) => ({ nome, padrao: comum(es.map(e => e.pattern)), peso: comum(es.map(e => e.weight)), marca: comum(es.map(e => e.mark)) }));
        return { tipos, estados };
    }, [edges]);
    const idDaLegenda = React.useId();
    const [legendaAberta, setLegendaAberta] = React.useState(defaultLegendOpen);
    const [minimapaAberto, setMinimapaAberto] = React.useState(defaultMinimapOpen);
    const idDoMinimapa = React.useId();
    const temLegenda = !!legend && (legenda.tipos.length > 0 || legenda.estados.length > 0);
    const mostraMinimapa = !!minimap && (!minimapToggle || minimapaAberto);
    const listasDaLegenda = _jsxs(_Fragment, { children: [legenda.tipos.length > 0 && _jsxs("div", { className: "graph-legend-part", children: [legenda.estados.length > 0 && _jsx("p", { className: "graph-legend-title", id: `${idDaLegenda}-tipo`, children: s.graphLegendKind }), _jsx("ul", { "aria-labelledby": legenda.estados.length > 0 ? `${idDaLegenda}-tipo` : undefined, children: legenda.tipos.map(t => _jsxs("li", { children: [_jsx(AmostraDaLinha, { padrao: t.padrao, peso: t.peso, marca: t.marca }), _jsx("span", { children: t.nome })] }, t.nome)) })] }), legenda.estados.length > 0 && _jsxs("div", { className: "graph-legend-part", children: [legenda.tipos.length > 0 && _jsx("p", { className: "graph-legend-title", id: `${idDaLegenda}-estado`, children: s.graphLegendStatus }), _jsx("ul", { "aria-labelledby": legenda.tipos.length > 0 ? `${idDaLegenda}-estado` : undefined, children: legenda.estados.map(e => _jsxs("li", { children: [_jsx(AmostraDaLinha, { tom: e.tom, marca: e.marca }), _jsx("span", { children: e.nome })] }, e.nome)) })] })] });
    const rotulosDoMotor = React.useMemo(() => ({
        "node.a11yDescription.default": s.graphNodeHelp, "node.a11yDescription.keyboardDisabled": s.graphNodeHelp,
        "node.a11yDescription.ariaLiveMessage": ({ x, y }) => `${s.graphMoved}: x ${x}, y ${y}`,
        "edge.a11yDescription.default": s.graphEdgeHelp, "controls.ariaLabel": s.graphLabel, "controls.zoomIn.ariaLabel": s.graphZoomIn,
        "controls.zoomOut.ariaLabel": s.graphZoomOut, "controls.fitView.ariaLabel": s.graphFit, "controls.interactive.ariaLabel": s.graphArrange,
        "minimap.ariaLabel": s.graphOverview, "handle.ariaLabel": s.graphHandle
    }), [s]);
    const linhas = React.useMemo(() => desenhadas.map(({ item }, i) => ({ item, rota: tracados.mapa.get(ident[i].id) })), [desenhadas, tracados, ident]);
    const raiz = React.useRef(null);
    const linhasDoNo = React.useMemo(() => {
        const porNo = new Map(), pontas = new Map();
        desenhadas.forEach(({ item }, i) => {
            const id = ident[i].id;
            pontas.set(id, { de: item.from, para: item.to });
            for (const n of [item.from, item.to]) {
                const l = porNo.get(n) ?? [];
                if (!l.includes(id))
                    l.push(id);
                porNo.set(n, l);
            }
        });
        const pai = new Map(nodes.filter(n => n.parentId).map(n => [n.id, n.parentId]));
        return { porNo, pontas, pai };
    }, [desenhadas, ident, nodes]);
    const linhasRef = React.useRef(linhasDoNo);
    linhasRef.current = linhasDoNo;
    React.useEffect(() => {
        const el = raiz.current;
        if (!el || editavel)
            return;
        let atual = null, quadro = 0;
        const sequencia = (id) => {
            const no = el.querySelector(`.react-flow__node[data-id="${escapar(id)}"]`);
            if (!no)
                return [];
            const ancora = ancoraDoNo(el, id);
            const seq = ancora ? [ancora, ...[...no.querySelectorAll("button.graph-node-toggle, button.graph-group-toggle")].filter(b => b !== ancora)] : [];
            const pai = linhasRef.current.pai.get(id);
            const fecharPai = pai ? el.querySelector(`.react-flow__node[data-id="${escapar(pai)}"] button.graph-group-toggle`) : null;
            if (fecharPai && !seq.includes(fecharPai))
                seq.push(fecharPai);
            for (const l of linhasRef.current.porNo.get(id) ?? []) {
                const linha = el.querySelector(`.react-flow__edge[data-id="${escapar(l)}"]`);
                if (linha && linha.hasAttribute("tabindex"))
                    seq.push(linha);
                const grupo = el.querySelector(`[data-edge-group="${escapar(l)}"]`);
                if (grupo)
                    seq.push(grupo);
            }
            return seq;
        };
        const aplicar = () => {
            const todos = [...el.querySelectorAll(".react-flow__node button, .react-flow__edge[tabindex], .graph-edge-group, .react-flow__attribution a")];
            if (!atual || !ancoraDoNo(el, atual)) {
                const ids = [...el.querySelectorAll(".react-flow__node")].map(n => n.dataset.id);
                atual = ids.find(id => el.querySelector(`.react-flow__node[data-id="${escapar(id)}"] button.graph-node-body`))
                    ?? ids.find(id => ancoraDoNo(el, id)) ?? null;
            }
            const ancora = atual ? ancoraDoNo(el, atual) : null;
            for (const t of todos)
                t.tabIndex = t === ancora ? 0 : -1;
        };
        const depois = () => { cancelAnimationFrame(quadro); quadro = requestAnimationFrame(aplicar); };
        const aoFocar = (e) => {
            const no = e.target.closest(".react-flow__node");
            if (no?.dataset.id && no.dataset.id !== atual) {
                atual = no.dataset.id;
                aplicar();
            }
        };
        const aoTeclar = (e) => {
            const alvo = e.target;
            if (!atual)
                return;
            const seq = sequencia(atual), i = seq.indexOf(alvo);
            if (i < 0)
                return;
            if (e.key === "Tab") {
                if (e.shiftKey ? i > 0 : i < seq.length - 1) {
                    e.preventDefault();
                    seq[e.shiftKey ? i - 1 : i + 1].focus({ preventScroll: true });
                    return;
                }
                if (!e.shiftKey) {
                    const a = seq[0];
                    a.tabIndex = -1;
                    setTimeout(aplicar, 0);
                }
                return;
            }
            if (!SETAS.has(e.key))
                return;
            const linha = alvo.closest(".react-flow__edge")?.dataset.id ?? alvo.dataset.edgeGroup;
            if (linha) {
                const pt = linhasRef.current.pontas.get(linha);
                if (!pt)
                    return;
                e.preventDefault();
                ancoraDoNo(el, e.key === "ArrowUp" || e.key === "ArrowLeft" ? pt.de : pt.para)?.focus({ preventScroll: true });
                return;
            }
            if (!alvo.matches("button.graph-node-body")) {
                e.preventDefault();
                teclado.current?.(atual, e.key);
            }
        };
        aplicar();
        const obs = new MutationObserver(depois);
        obs.observe(el, { childList: true, subtree: true });
        el.addEventListener("focusin", aoFocar);
        el.addEventListener("keydown", aoTeclar);
        return () => { obs.disconnect(); cancelAnimationFrame(quadro); el.removeEventListener("focusin", aoFocar); el.removeEventListener("keydown", aoTeclar); };
    }, [editavel]);
    const estilo = { ...style, ...(height ? { blockSize: height } : null), "--graph-node-w": `${m.larg}px` };
    return _jsxs("div", { ref: raiz, className: cx("dependency-graph", className), style: estilo, "data-text": textSize === "md" ? undefined : textSize, "data-contrast": highContrast ? "high" : undefined, "data-editable": editavel || undefined, role: "group", "aria-label": label ?? s.graphLabel, ...props, onKeyDown: aoTeclarNoMapa, children: [_jsx("span", { className: "sr-only", role: "status", "aria-live": "polite", children: aviso }), _jsx(ReactFlowProvider, { initialNodes: nosDoMotor, initialEdges: arestasDoMotor, fitView: true, initialFitViewOptions: { minZoom: ESCALA_DO_ALVO }, initialWidth: automatico.extensao.larg, initialHeight: automatico.extensao.alt, children: _jsxs(ReactFlow, { nodes: nosVivos, onNodesChange: aoMudarNos, edges: arestasDoMotor, nodeTypes: TIPOS, edgeTypes: TIPOS_DE_ARESTA, fitView: true, fitViewOptions: { minZoom: ESCALA_DO_ALVO }, proOptions: { hideAttribution: false }, minZoom: ESCALA_MINIMA, nodesDraggable: editavel || !!onNodeMove, nodesConnectable: !!connectable, elementsSelectable: editavel, nodesFocusable: editavel, edgesFocusable: !!onEdgeSelect, disableKeyboardA11y: !editavel, selectionOnDrag: editavel, panOnDrag: editavel ? BOTOES_DE_ARRASTAR : true, selectionMode: SelectionMode.Partial, multiSelectionKeyCode: TECLAS_DE_SOMAR, deleteKeyCode: null, snapToGrid: editavel && grid, snapGrid: [GRADE, GRADE], onlyRenderVisibleElements: !!visibleOnly, ariaLabelConfig: rotulosDoMotor, onSelectionChange: editavel ? aoMudarEscolha : undefined, onPaneClick: aoClicarNoFundo, onNodeMouseEnter: onNodeHover ? (_, no) => onNodeHover(no.id) : undefined, onNodeMouseLeave: onNodeHover ? () => onNodeHover(null) : undefined, onNodeContextMenu: onNodeContextMenu ? (ev, no) => { ev.preventDefault(); onNodeContextMenu(no.id, { x: ev.clientX, y: ev.clientY }); } : undefined, onEdgeClick: onEdgeSelect ? (_, a) => onEdgeSelect(a.id) : undefined, onConnect: onConnect ? c => { if (c.source && c.target)
                        onConnect({ from: c.source, to: c.target, fromPort: c.sourceHandle ?? undefined, toPort: c.targetHandle ?? undefined }); } : undefined, children: [_jsx(Background, { gap: editavel && grid ? GRADE : undefined }), guias.length > 0 && _jsx(ViewportPortal, { children: guias.map(g => _jsx("div", { className: g.eixo === "x" ? "graph-guide graph-guide-x" : "graph-guide graph-guide-y", "aria-hidden": "true", style: g.eixo === "x" ? { transform: `translate(${g.em}px, ${g.de}px)`, blockSize: g.ate - g.de } : { transform: `translate(${g.de}px, ${g.em}px)`, inlineSize: g.ate - g.de } }, `${g.eixo}${g.em}`)) }), _jsx(Comandos, { raiz: raiz, teclado: teclado, focusId: focusId, pedidoDeCaber: pedidoDeCaber, controls: !!controls, minimapa: minimap && minimapToggle ? { aberto: minimapaAberto, alternar: () => setMinimapaAberto(a => !a), id: idDoMinimapa } : undefined, apiRef: apiRef, linhas: linhas, forma: edgeShape, titulo: label ?? s.graphLabel, desenho: tracados, editavel: editavel, barra: barra, acoes: acoes }), mostraMinimapa && (minimapToggle ? _jsx("div", { id: idDoMinimapa, children: _jsx(MiniMap, { pannable: true, zoomable: true, ariaLabel: s.graphOverview, className: "graph-minimap" }) })
                            : _jsx(MiniMap, { pannable: true, zoomable: true, ariaLabel: s.graphOverview, className: "graph-minimap" })), temLegenda && (legendCollapsible
                            ? _jsxs(Panel, { position: "bottom-left", className: "graph-dock", children: [legendaAberta && _jsx("div", { className: "graph-legend", id: `${idDaLegenda}-lista`, role: "group", "aria-label": s.graphLegend, children: listasDaLegenda }), _jsx("div", { className: "graph-controls", children: _jsx(Button, { variant: "ghost", leadingIcon: "list-bullets", trailingIcon: legendaAberta ? "caret-down" : "caret-up", "aria-expanded": legendaAberta, "aria-controls": legendaAberta ? `${idDaLegenda}-lista` : undefined, onClick: () => setLegendaAberta(a => !a), children: s.graphLegend }) })] })
                            : _jsx(Panel, { position: "bottom-left", children: _jsx("div", { className: "graph-legend", role: "group", "aria-label": s.graphLegend, children: listasDaLegenda }) }))] }) })] });
}
function ancoraDoNo(raiz, id) {
    const no = raiz?.querySelector(`.react-flow__node[data-id="${escapar(id)}"]`);
    return no?.querySelector("button.graph-node-body") ?? no?.querySelector("button.graph-node-toggle, button.graph-group-toggle") ?? null;
}
const escapar = (id) => typeof CSS !== "undefined" && typeof CSS.escape === "function" ? CSS.escape(id) : id.replace(/[\x22\\]/g, "\\$&");
function esconderRotulos(el) {
    if (!el)
        return;
    const caixa = (e) => { const b = e.getBoundingClientRect(); return { x: b.left, y: b.top, larg: b.width, alt: b.height }; };
    const rotulos = [...el.querySelectorAll("[data-edge-label]")];
    for (const r of rotulos)
        r.removeAttribute("data-crowded");
    const medidos = rotulos.map(r => ({ id: r.getAttribute("data-edge-label"), caixa: caixa(r), prioridade: Number(r.getAttribute("data-priority")) || 0,
        ordem: Number(r.getAttribute("data-order")) || 0, el: r })).filter(r => r.caixa.larg > 0).sort((a, b) => a.ordem - b.ordem);
    const somem = rotulosQueSomem(medidos, [...el.querySelectorAll(".graph-node")].map(caixa));
    for (const r of medidos)
        if (somem.has(r.id))
            r.el.setAttribute("data-crowded", "");
}
function Comandos({ raiz, teclado, focusId, pedidoDeCaber, controls, minimapa, apiRef, linhas, forma, titulo, desenho, editavel, barra, acoes }) {
    const rf = useReactFlow();
    const s = useAureaStrings();
    const duracao = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 300;
    const centro = React.useCallback((id) => {
        const n = rf.getInternalNode(id);
        if (!n)
            return null;
        const w = n.measured?.width ?? n.width ?? n.initialWidth ?? LARGURA, h = n.measured?.height ?? n.height ?? n.initialHeight ?? ALTURA;
        return { x: n.internals.positionAbsolute.x + w / 2, y: n.internals.positionAbsolute.y + h / 2 };
    }, [rf]);
    const centralizar = React.useCallback((id) => {
        const c = centro(id);
        if (c)
            rf.setCenter(c.x, c.y, { zoom: Math.max(rf.getZoom(), 1), duration: duracao() });
    }, [rf, centro]);
    const barraRef = React.useRef(null);
    const zoomRef = React.useRef(null);
    const [reserva, setReserva] = React.useState(0);
    React.useLayoutEffect(() => {
        const medir = () => {
            const alturas = [barraRef.current, zoomRef.current].filter((e) => !!e).map(e => e.offsetTop * 2 + e.offsetHeight);
            setReserva(alturas.length ? Math.max(...alturas) : 0);
        };
        medir();
        if (typeof ResizeObserver === "undefined")
            return;
        const ro = new ResizeObserver(medir);
        for (const e of [barraRef.current, zoomRef.current])
            if (e)
                ro.observe(e);
        return () => ro.disconnect();
    }, [editavel, controls]);
    const margem = React.useMemo(() => reserva ? { top: `${reserva}px`, right: MARGEM_DO_MOTOR, bottom: MARGEM_DO_MOTOR, left: MARGEM_DO_MOTOR } : MARGEM_DO_MOTOR, [reserva]);
    const caber = React.useCallback((duration = duracao()) => void rf.fitView({ padding: margem, duration, minZoom: ESCALA_DO_ALVO }), [rf, margem]);
    const medidos = useNodesInitialized();
    const reservaAnterior = React.useRef(null);
    React.useEffect(() => {
        if (!medidos)
            return;
        const antes = reservaAnterior.current;
        reservaAnterior.current = reserva;
        if (antes === null) {
            if (reserva)
                requestAnimationFrame(() => caber(0));
            return;
        }
        if (reserva !== antes) {
            const v = rf.getViewport();
            void rf.setViewport({ ...v, y: v.y + reserva - antes });
        }
    }, [medidos, reserva, caber, rf]);
    React.useEffect(() => { if (pedidoDeCaber)
        requestAnimationFrame(() => caber()); }, [pedidoDeCaber, caber]);
    React.useEffect(() => { if (focusId)
        centralizar(focusId); }, [focusId, centralizar]);
    React.useEffect(() => {
        teclado.current = (id, tecla) => {
            const a = centro(id);
            if (!a)
                return;
            let melhor = null;
            const nos = rf.getNodes();
            for (const n of nos) {
                if (n.id === id || n.hidden)
                    continue;
                if (n.type === "aureaGrupo" ? nos.some(f => f.parentId === n.id && !f.hidden) : n.type !== "aurea")
                    continue;
                const b = centro(n.id);
                if (!b)
                    continue;
                const dx = b.x - a.x, dy = b.y - a.y;
                const naDirecao = tecla === "ArrowRight" ? dx > 0 && Math.abs(dy) <= dx : tecla === "ArrowLeft" ? dx < 0 && Math.abs(dy) <= -dx
                    : tecla === "ArrowDown" ? dy > 0 && Math.abs(dx) <= dy : dy < 0 && Math.abs(dx) <= -dy;
                if (!naDirecao)
                    continue;
                const d = dx * dx + dy * dy;
                if (!melhor || d < melhor.d)
                    melhor = { id: n.id, d };
            }
            if (!melhor)
                return;
            const alvo = () => ancoraDoNo(raiz.current, melhor.id);
            const botao = alvo();
            if (!botao) {
                centralizar(melhor.id);
                requestAnimationFrame(() => alvo()?.focus({ preventScroll: true }));
                return;
            }
            botao.focus({ preventScroll: true });
            const caixa = raiz.current?.getBoundingClientRect(), noCaixa = botao.getBoundingClientRect();
            if (caixa && (noCaixa.left < caixa.left || noCaixa.right > caixa.right || noCaixa.top < caixa.top || noCaixa.bottom > caixa.bottom))
                centralizar(melhor.id);
        };
    }, [rf, raiz, teclado, centralizar, centro]);
    const longe = useStore(st => st.transform[2] < ESCALA_DOS_ROTULOS);
    React.useEffect(() => { const el = raiz.current; if (!el)
        return; if (longe)
        el.setAttribute("data-far", "");
    else
        el.removeAttribute("data-far"); }, [longe, raiz]);
    const [vista, setVista] = React.useState(0);
    useOnViewportChange({ onEnd: () => setVista(v => v + 1) });
    React.useEffect(() => { const q = requestAnimationFrame(() => esconderRotulos(raiz.current)); return () => cancelAnimationFrame(q); }, [desenho, vista, raiz]);
    React.useEffect(() => {
        const el = raiz.current;
        if (!editavel || !el)
            return;
        const atalho = (ev) => {
            if (!(ev.ctrlKey || ev.metaKey) || ev.altKey)
                return;
            const t = ev.target;
            if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))
                return;
            const k = ev.key.toLowerCase();
            if (k === "z" && !ev.shiftKey) {
                ev.preventDefault();
                acoes.current.desfazer();
            }
            else if ((k === "z" && ev.shiftKey) || k === "y") {
                ev.preventDefault();
                acoes.current.refazer();
            }
            else if (k === "a") {
                ev.preventDefault();
                acoes.current.escolherTodos();
            }
        };
        el.addEventListener("keydown", atalho);
        return () => el.removeEventListener("keydown", atalho);
    }, [editavel, raiz, acoes]);
    React.useImperativeHandle(apiRef, () => ({
        fitView: () => caber(),
        zoomIn: () => { void rf.zoomIn({ duration: duracao() }); },
        zoomOut: () => { void rf.zoomOut({ duration: duracao() }); },
        focus: centralizar,
        toDrawio: () => paraDrawio(rf.getNodes(), linhas, forma, titulo),
        toPng: () => foto(raiz.current, "png"),
        toSvg: () => foto(raiz.current, "svg"),
        undo: () => acoes.current.desfazer(), redo: () => acoes.current.refazer(),
        align: b => acoes.current.alinhar(b), distribute: e => acoes.current.distribuir(e),
        relayout: () => acoes.current.reorganizar(), getLayout: () => acoes.current.arrumacao(),
    }), [rf, centralizar, linhas, forma, titulo, raiz, acoes, caber]);
    const a = acoes.current;
    return _jsxs(_Fragment, { children: [editavel && _jsx(Panel, { ref: barraRef, position: "top-left", className: "graph-toolbar", children: _jsxs(Toolbar, { label: s.graphArrange, children: [_jsx(ToolbarButton, { className: "btn-icon", "aria-label": s.graphUndo, disabled: !barra.podeDesfazer, onClick: () => a.desfazer(), children: _jsx(Icon, { name: "arrow-u-up-left" }) }), _jsx(ToolbarButton, { className: "btn-icon", "aria-label": s.graphRedo, disabled: !barra.podeRefazer, onClick: () => a.refazer(), children: _jsx(Icon, { name: "arrow-u-up-right" }) }), _jsx(ToolbarSeparator, {}), _jsx(ToolbarButton, { className: "btn-icon", "aria-label": s.graphAlignLeft, disabled: barra.alinhaveis < 2, onClick: () => a.alinhar("left"), children: _jsx(Icon, { name: "align-left" }) }), _jsx(ToolbarButton, { className: "btn-icon", "aria-label": s.graphAlignCenter, disabled: barra.alinhaveis < 2, onClick: () => a.alinhar("center"), children: _jsx(Icon, { name: "align-center-horizontal" }) }), _jsx(ToolbarButton, { className: "btn-icon", "aria-label": s.graphAlignRight, disabled: barra.alinhaveis < 2, onClick: () => a.alinhar("right"), children: _jsx(Icon, { name: "align-right" }) }), _jsx(ToolbarButton, { className: "btn-icon", "aria-label": s.graphAlignTop, disabled: barra.alinhaveis < 2, onClick: () => a.alinhar("top"), children: _jsx(Icon, { name: "align-top" }) }), _jsx(ToolbarButton, { className: "btn-icon", "aria-label": s.graphAlignMiddle, disabled: barra.alinhaveis < 2, onClick: () => a.alinhar("middle"), children: _jsx(Icon, { name: "align-center-vertical" }) }), _jsx(ToolbarButton, { className: "btn-icon", "aria-label": s.graphAlignBottom, disabled: barra.alinhaveis < 2, onClick: () => a.alinhar("bottom"), children: _jsx(Icon, { name: "align-bottom" }) }), _jsx(ToolbarSeparator, {}), _jsx(ToolbarButton, { className: "btn-icon", "aria-label": s.graphDistributeH, disabled: barra.alinhaveis < 3, onClick: () => a.distribuir("horizontal"), children: _jsx(Icon, { name: "arrows-out-line-horizontal" }) }), _jsx(ToolbarButton, { className: "btn-icon", "aria-label": s.graphDistributeV, disabled: barra.alinhaveis < 3, onClick: () => a.distribuir("vertical"), children: _jsx(Icon, { name: "arrows-out-line-vertical" }) }), _jsx(ToolbarSeparator, {}), _jsx(ToolbarButton, { className: "btn-icon", "aria-label": s.graphPin, disabled: !barra.escolhidos, onClick: () => a.fixar(), "aria-pressed": barra.todosFixos, children: _jsx(Icon, { name: "push-pin" }) }), _jsx(ToolbarButton, { className: "btn-icon", "aria-label": s.graphRelayout, disabled: false, onClick: () => a.reorganizar(), children: _jsx(Icon, { name: "tree-structure" }) })] }) }), (controls || minimapa) && _jsxs(Panel, { ref: zoomRef, position: "top-right", className: "graph-controls", children: [controls && _jsxs(_Fragment, { children: [_jsx(IconButton, { icon: "magnifying-glass-plus", label: s.graphZoomIn, onClick: () => void rf.zoomIn({ duration: duracao() }) }), _jsx(IconButton, { icon: "magnifying-glass-minus", label: s.graphZoomOut, onClick: () => void rf.zoomOut({ duration: duracao() }) }), _jsx(IconButton, { icon: "corners-out", label: s.graphFit, onClick: () => caber() })] }), minimapa && _jsx(IconButton, { icon: "map-trifold", label: s.graphOverview, "aria-expanded": minimapa.aberto, "aria-controls": minimapa.aberto ? minimapa.id : undefined, onClick: minimapa.alternar })] })] });
}
async function foto(el, tipo) {
    if (!el)
        throw new Error("DependencyGraph: the graph is not on screen yet.");
    let ms;
    try {
        ms = await import("modern-screenshot");
    }
    catch {
        throw new Error("DependencyGraph: toPng/toSvg need the `modern-screenshot` package (optional peer).");
    }
    const opcoes = { backgroundColor: getComputedStyle(el).backgroundColor, scale: tipo === "png" ? 2 : 1,
        filter: (n) => !(n instanceof HTMLElement && n.classList.contains("react-flow__panel")) };
    return tipo === "png" ? ms.domToPng(el, opcoes) : ms.domToSvg(el, opcoes);
}
