"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from "react";
import { cx, useAureaStrings, controlesQueRecebemOErro } from "./internal.js";
import { Icon } from "./system.js";
import { Button, IconButton } from "./actions.js";
import { abrirAltura, fecharAltura, NumeroQueRola, useSobeQuandoMuda, podeAnimar, tempoDaFolha, molaDoToken } from "./vida-client.js";
export function matchesAccept(file, accept) {
    const tokens = (accept ?? "").split(",").map(t => t.trim().toLowerCase()).filter(Boolean);
    if (!tokens.length)
        return true;
    const name = file.name.toLowerCase(), type = file.type.toLowerCase();
    return tokens.some(t => t.startsWith(".") ? name.endsWith(t) : t.endsWith("/*") ? type.startsWith(t.slice(0, -1)) : type === t);
}
const ehImagem = (f) => f.type.startsWith("image/");
const agora = () => new Date().toISOString();
const TAB = String.fromCharCode(9), NL = String.fromCharCode(10);
async function somaSha256(file) {
    if (typeof crypto === "undefined" || !crypto.subtle)
        return undefined;
    try {
        const buf = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
        return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
    }
    catch {
        return undefined;
    }
}
const ATIVOS = new Set(["pending", "uploading", "paused"]);
const restaurar = (q) => ({ ...q, restored: true, status: ATIVOS.has(q.status) ? "canceled" : q.status });
export function formatSize(bytes) {
    if (bytes < 1024)
        return `${bytes} B`;
    const units = ["KB", "MB", "GB"];
    let n = bytes / 1024, i = 0;
    while (n >= 1024 && i < units.length - 1) {
        n /= 1024;
        i++;
    }
    return `${n < 10 ? n.toFixed(1) : Math.round(n)} ${units[i]}`;
}
function desenharVisto(el) {
    if (!podeAnimar(el))
        return;
    const abre = tempoDaFolha(el, "slow", "emphasized"), firme = molaDoToken(el, "firm");
    if (!abre || !firme)
        return;
    const rtl = getComputedStyle(el).direction === "rtl";
    el.animate([{ clipPath: rtl ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }], abre);
    el.animate([{ scale: ".6" }, { scale: "1" }], firme);
}
export function FileInput({ accept, maxSize, max, value, onValueChange, onChange, multiple, onFilesChange, upload, label, hint, id, className, initialQueue, onQueueChange, preview, checksum, disabled, "aria-invalid": invalido, "aria-labelledby": rotuladoPor, "aria-describedby": descritoPor }) {
    const s = useAureaStrings();
    const autoId = React.useId();
    const inputId = id ?? autoId;
    const nextId = React.useRef(0);
    const usados = React.useRef(null);
    if (!usados.current)
        usados.current = new Set((initialQueue ?? []).map(q => q.id));
    const novoId = () => { let novo; do {
        novo = `f${nextId.current++}`;
    } while (usados.current.has(novo)); usados.current.add(novo); return novo; };
    const [files, setFiles] = React.useState(() => (initialQueue ?? []).map(restaurar));
    const [rejected, setRejected] = React.useState([]);
    const filesRef = React.useRef(files);
    const somas = React.useRef(new Map());
    const [announce, setAnnounce] = React.useState("");
    const [conflitos, setConflitos] = React.useState([]);
    const [dragging, setDragging] = React.useState(false);
    const controllers = React.useRef(new Map());
    const fora = React.useRef(false), devendo = React.useRef(false);
    const avisoDaFila = React.useRef(onQueueChange);
    React.useLayoutEffect(() => { avisoDaFila.current = onQueueChange; });
    React.useEffect(() => {
        fora.current = false;
        if (devendo.current) {
            devendo.current = false;
            avisoDaFila.current?.(paraFila(filesRef.current));
        }
        const map = controllers.current;
        return () => { fora.current = true; map.forEach(c => c.abort()); };
    }, []);
    const previas = React.useRef(new Set());
    React.useEffect(() => { const set = previas.current; return () => set.forEach(u => URL.revokeObjectURL(u)); }, []);
    const paraFila = (l) => l.map(({ id, name, bytes, status, progress, restored, checksum: soma, finishedAt }) => ({ id, name, bytes, status, progress, ...(soma ? { checksum: soma } : {}), ...(finishedAt ? { finishedAt } : {}), ...(restored ? { restored: true } : {}) }));
    const emit = (next) => {
        const idsNovos = new Set(next.map(e => e.id));
        for (const e of filesRef.current)
            if (e.preview && !idsNovos.has(e.id)) {
                URL.revokeObjectURL(e.preview);
                previas.current.delete(e.preview);
            }
        const arquivos = next.flatMap(f => f.file ? [f.file] : []);
        filesRef.current = next;
        setFiles(next);
        onFilesChange?.(arquivos);
        onValueChange?.(arquivos);
        onChange?.(arquivos);
        avisoDaFila.current?.(paraFila(next));
    };
    React.useEffect(() => {
        if (value === undefined)
            return;
        const atuais = filesRef.current, quer = new Set(value);
        const ficam = atuais.filter(e => e.file && quer.has(e.file));
        const tem = new Set(ficam.map(e => e.file));
        const entram = value.filter(f => !tem.has(f)).map((f) => ({ id: novoId(), file: f, name: f.name, bytes: f.size, status: "pending", progress: 0 }));
        if (ficam.length === atuais.length && !entram.length)
            return;
        for (const e of atuais)
            if (!ficam.includes(e)) {
                abortId(e.id);
                if (e.preview) {
                    URL.revokeObjectURL(e.preview);
                    previas.current.delete(e.preview);
                }
            }
        const next = [...ficam, ...entram];
        filesRef.current = next;
        setFiles(next);
        onQueueChange?.(paraFila(next));
    });
    const patch = (fid, p) => {
        const antes = filesRef.current.find(e => e.id === fid);
        if (!antes)
            return;
        const depois = { ...antes, ...p }, next = filesRef.current.map(e => e === antes ? depois : e);
        filesRef.current = next;
        setFiles(next);
        if (JSON.stringify(paraFila([antes])) === JSON.stringify(paraFila([depois])))
            return;
        if (fora.current)
            devendo.current = true;
        else
            avisoDaFila.current?.(paraFila(next));
    };
    const abortId = (fid) => controllers.current.get(fid)?.abort();
    const pausando = React.useRef(new Set());
    const startUpload = (fid, file, resumeFrom = 0) => {
        if (!upload)
            return;
        const c = new AbortController();
        controllers.current.set(fid, c);
        patch(fid, { status: "uploading", progress: resumeFrom });
        (async () => {
            try {
                const devolvido = await upload(file, { signal: c.signal, resumeFrom, onProgress: f => patch(fid, { progress: Math.max(0, Math.min(1, f)) }) });
                const local = await (somas.current.get(fid) ?? Promise.resolve(filesRef.current.find(e => e.id === fid)?.checksum));
                const doServidor = devolvido && typeof devolvido === "object" ? devolvido.checksum : undefined;
                if (doServidor && local && doServidor.toLowerCase() !== local.toLowerCase()) {
                    patch(fid, { status: "error", erro: s.uploadChecksumBad, finishedAt: agora() });
                    setAnnounce(`${s.uploadChecksumBad}: ${file.name}`);
                    return;
                }
                patch(fid, { status: "done", progress: 1, finishedAt: agora() });
                setAnnounce(`${s.uploadComplete}: ${file.name}`);
            }
            catch {
                const foiPausa = pausando.current.delete(fid);
                const st = foiPausa ? "paused" : c.signal.aborted ? "canceled" : "error";
                patch(fid, { status: st, ...(st === "paused" ? {} : { finishedAt: agora() }) });
                setAnnounce(`${st === "paused" ? s.uploadPaused : st === "canceled" ? s.uploadCanceled : s.uploadError}: ${file.name}`);
            }
            finally {
                controllers.current.delete(fid);
            }
        })();
    };
    const add = (list) => {
        if (!list || !list.length)
            return;
        const ok = [], bad = [], novosConflitos = [];
        for (const file of Array.from(list)) {
            const reason = !matchesAccept(file, accept) ? s.fileWrongType : (maxSize != null && file.size > maxSize) ? s.fileTooLarge : null;
            if (reason) {
                bad.push({ file, reason });
                continue;
            }
            const jaTem = multiple ? files.find(e => e.name === file.name) : undefined;
            if (jaTem) {
                novosConflitos.push({ file, existente: jaTem.id });
                continue;
            }
            ok.push({ id: novoId(), file, name: file.name, bytes: file.size, status: "pending", progress: 0 });
        }
        if (novosConflitos.length)
            setConflitos(c => [...c, ...novosConflitos]);
        const added = (multiple ? ok : ok.slice(-1)).slice(0, multiple && max != null ? Math.max(0, max - files.length) : undefined);
        if (added.length) {
            if (!multiple)
                files.forEach(f => abortId(f.id));
            emit(multiple ? [...files, ...added] : added);
            if (preview)
                added.forEach(e => { if (e.file && ehImagem(e.file)) {
                    const u = URL.createObjectURL(e.file);
                    previas.current.add(u);
                    patch(e.id, { preview: u });
                } });
            if (checksum)
                added.forEach(e => { if (e.file)
                    somas.current.set(e.id, somaSha256(e.file).then(h => { if (h)
                        patch(e.id, { checksum: h }); return h; })); });
            added.forEach(e => startUpload(e.id, e.file));
        }
        setRejected(bad);
        setAnnounce([ok.length && `${s.fileAdded}: ${ok.map(f => f.name).join(", ")}`, ...bad.map(b => `${b.reason}: ${b.file.name}`)].filter(Boolean).join(". "));
    };
    const pausar = (fid) => { pausando.current.add(fid); abortId(fid); };
    const retomar = (e) => { if (e.file)
        startUpload(e.id, e.file, e.progress); };
    const pausarTudo = () => files.filter(f => f.status === "uploading").forEach(f => pausar(f.id));
    const retomarTudo = () => files.filter(f => f.status === "paused").forEach(retomar);
    const enviando = files.some(f => f.status === "uploading"), pausados = files.some(f => f.status === "paused");
    const aceitarConflito = (file, base = files) => {
        if (max != null && base.length >= max)
            return;
        const e = { id: novoId(), file, name: file.name, bytes: file.size, status: "pending", progress: 0 };
        emit([...base, e]);
        if (preview && ehImagem(file)) {
            const u = URL.createObjectURL(file);
            previas.current.add(u);
            patch(e.id, { preview: u });
        }
        if (checksum)
            somas.current.set(e.id, somaSha256(file).then(h => { if (h)
                patch(e.id, { checksum: h }); return h; }));
        startUpload(e.id, file);
    };
    const resolverConflito = (i, escolha) => {
        const c = conflitos[i];
        setConflitos(l => l.filter((_, n) => n !== i));
        if (escolha === "skip")
            return;
        if (escolha === "replace") {
            abortId(c.existente);
            aceitarConflito(c.file, files.filter(x => x.id !== c.existente));
            return;
        }
        aceitarConflito(c.file);
    };
    const linhas = React.useRef(new Map());
    const vistas = React.useRef(null);
    React.useLayoutEffect(() => {
        const antes = vistas.current;
        vistas.current = new Map(files.map(f => [f.id, f.status]));
        if (!antes)
            return;
        for (const f of files) {
            if (!antes.has(f.id)) {
                abrirAltura(linhas.current.get(f.id) ?? null);
                continue;
            }
            if (f.status === "done" && antes.get(f.id) !== "done")
                desenharVisto(linhas.current.get(f.id)?.querySelector(".file-done"));
        }
    }, [files]);
    const convite = React.useRef(null);
    useSobeQuandoMuda(convite, dragging ? "solte" : "arraste");
    const tirar = (rid) => { const f = filesRef.current.find(x => x.id === rid); abortId(rid); emit(filesRef.current.filter(x => x.id !== rid)); setAnnounce(f ? `${s.fileRemoved}: ${f.name}` : ""); };
    const remove = (rid) => fecharAltura(linhas.current.get(rid) ?? null, () => tirar(rid));
    const emVoo = files.some(f => f.status === "uploading" || f.status === "paused" || f.status === "pending");
    const recibo = files.filter(f => f.status === "done" || f.status === "error" || f.status === "canceled");
    const reciboTexto = recibo.map(r => [r.name, r.status, r.finishedAt ?? ""].join(TAB)).join(NL);
    return _jsxs("div", { className: cx("field", className), children: [label && _jsx("label", { className: "label", htmlFor: inputId, children: label }), !(max != null && files.length >= max) && _jsxs("label", { className: "dropzone", "data-dragging": dragging || undefined, "data-disabled": disabled || undefined, onDragOver: e => { if (disabled)
                    return; e.preventDefault(); setDragging(true); }, onDragLeave: e => { if (!e.currentTarget.contains(e.relatedTarget))
                    setDragging(false); }, onDrop: e => { e.preventDefault(); setDragging(false); if (!disabled)
                    add(e.dataTransfer.files); }, children: [_jsx("input", { id: inputId, type: "file", className: "sr-only", accept: accept, multiple: multiple, disabled: disabled, "aria-invalid": rejected.length > 0 ? true : invalido, "aria-labelledby": rotuladoPor ? [rotuladoPor, `${inputId}-prompt`, hint ? `${inputId}-hint` : ""].filter(Boolean).join(" ") : undefined, "aria-describedby": [descritoPor, ...rejected.map((_, n) => `${inputId}-rejeitado-${n}`)].filter(Boolean).join(" ") || undefined, onChange: e => { add(e.target.files); e.target.value = ""; } }), _jsx(Icon, { name: "cloud-arrow-up", size: "xl", className: "dropzone-icon" }), _jsx("strong", { id: `${inputId}-prompt`, ref: convite, children: dragging && !disabled ? s.fileDropActive : s.fileDropPrompt }), hint && _jsx("span", { className: "dropzone-hint", id: `${inputId}-hint`, children: hint })] }), upload && (enviando || pausados) && _jsx("div", { className: "file-queue-actions", children: enviando ? _jsx(Button, { variant: "secondary", size: "sm", leadingIcon: "pause", onClick: pausarTudo, children: s.uploadPause })
                    : _jsx(Button, { variant: "secondary", size: "sm", leadingIcon: "play", onClick: retomarTudo, children: s.uploadResume }) }), files.length > 0 && _jsx("ul", { className: "file-list", children: files.map(({ id, file, name, bytes, status, progress = 0, restored, checksum: soma, preview: previa, erro }) => {
                    const pct = Math.round(progress * 100);
                    return _jsxs("li", { className: "file-item", ref: el => { if (el)
                            linhas.current.set(id, el);
                        else
                            linhas.current.delete(id); }, children: [previa ? _jsx("img", { className: "file-thumb", src: previa, alt: "" }) : _jsx(Icon, { name: "file-text" }), _jsx("span", { className: "file-name", children: name }), status === "uploading" ? _jsxs(_Fragment, { children: [_jsx("div", { className: "progress file-progress", role: "progressbar", "aria-label": `${s.uploadSending} ${name}`, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": pct, children: _jsx("span", { style: { width: `${pct}%` } }) }), _jsx("span", { className: "file-size file-percent", "aria-hidden": "true", children: _jsx(NumeroQueRola, { children: `${pct}%` }) }), _jsx(IconButton, { variant: "ghost", size: "sm", icon: "pause", label: `${s.uploadPause} ${name}`, onClick: () => pausar(id) }), _jsx(IconButton, { variant: "ghost", size: "sm", icon: "x", label: `${s.uploadCancel} ${name}`, onClick: () => abortId(id) })] }) : status === "paused" ? _jsxs(_Fragment, { children: [_jsxs("span", { className: "file-size", children: [s.uploadPaused, " \u00B7 ", Math.round(progress * 100), "%"] }), _jsx(IconButton, { variant: "ghost", size: "sm", icon: "play", label: `${s.uploadResume} ${name}`, onClick: () => retomar({ id, file, name, bytes, status, progress, restored }) }), _jsx(IconButton, { variant: "ghost", size: "sm", icon: "x", label: `${s.fileRemove} ${name}`, onClick: () => remove(id) })] }) : (status === "error" || status === "canceled") ? _jsxs(_Fragment, { children: [_jsx("span", { className: "field-error", children: erro ?? (status === "error" ? s.uploadError : s.uploadCanceled) }), file && _jsx(IconButton, { variant: "ghost", size: "sm", icon: "arrow-counter-clockwise", label: `${s.uploadRetry} ${name}`, onClick: () => startUpload(id, file) }), _jsx(IconButton, { variant: "ghost", size: "sm", icon: "x", label: `${s.fileRemove} ${name}`, onClick: () => remove(id) })] }) : _jsxs(_Fragment, { children: [status === "done" && _jsx(Icon, { name: "check-circle", weight: "fill", className: "file-done" }), _jsx("span", { className: "file-size", children: formatSize(bytes) }), soma && _jsx("span", { className: "file-checksum", title: `${s.uploadChecksum}: ${soma}`, children: soma.slice(0, 8) }), _jsx(IconButton, { variant: "ghost", size: "sm", icon: "x", label: `${s.fileRemove} ${name}`, onClick: () => remove(id) })] })] }, id);
                }) }), conflitos.map((c, i) => _jsxs("div", { className: "file-conflict", role: "alert", children: [_jsxs("span", { children: [s.fileConflict, ": ", _jsx("strong", { children: c.file.name })] }), _jsx(Button, { size: "sm", variant: "secondary", onClick: () => resolverConflito(i, "replace"), children: s.fileReplace }), !(max != null && files.length >= max) && _jsx(Button, { size: "sm", variant: "secondary", onClick: () => resolverConflito(i, "both"), children: s.fileKeepBoth }), _jsx(Button, { size: "sm", variant: "ghost", onClick: () => resolverConflito(i, "skip"), children: s.fileSkip })] }, `c${i}`)), recibo.length > 0 && !emVoo && _jsxs("div", { className: "file-receipt", children: [_jsxs("div", { className: "file-receipt-head", children: [_jsx("strong", { children: s.uploadReceipt }), _jsx(Button, { size: "sm", variant: "ghost", leadingIcon: "copy", onClick: () => {
                                    const copia = navigator.clipboard?.writeText(reciboTexto);
                                    if (typeof copia?.then !== "function")
                                        return;
                                    void copia.then(() => { setAnnounce(""); setTimeout(() => setAnnounce(s.copied), 100); }, () => { });
                                }, children: s.uploadReceiptCopy })] }), _jsx("ul", { children: recibo.map(r => _jsxs("li", { children: [r.name, " \u00B7 ", r.status === "done" ? s.uploadComplete : r.status === "canceled" ? s.uploadCanceled : s.uploadError, r.finishedAt ? ` · ${r.finishedAt}` : ""] }, r.id)) })] }), rejected.map((r, n) => _jsxs("span", { id: `${inputId}-rejeitado-${n}`, className: "field-error", children: [r.reason, ": ", r.file.name] }, n)), _jsx("span", { className: "sr-only", role: "status", "aria-live": "polite", children: announce })] });
}
controlesQueRecebemOErro.add(FileInput);
