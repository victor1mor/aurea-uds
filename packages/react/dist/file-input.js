"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// Fase 9 (achado A5): este arquivo saiu do index.tsx de 970 linhas. Um módulo por categoria
// do registry — a taxonomia já existia e é gateada. A ordem de import entre eles é um DAG:
// internal → system → actions → feedback → inputs → navigation → layout → data-display → resto.
import React from "react";
import { cx, useAureaStrings, controlesQueRecebemOErro } from "./internal.js";
import { Icon } from "./system.js";
import { Button, IconButton } from "./actions.js";
import { abrirAltura, fecharAltura, NumeroQueRola, useSobeQuandoMuda, podeAnimar, tempoDaFolha, molaDoToken } from "./vida-client.js";
// matchesAccept espelha o algoritmo do atributo accept do HTML: extensão (.json),
// grupo de tipo (image/*) ou MIME exato (application/json). accept vazio = tudo.
export function matchesAccept(file, accept) {
    const tokens = (accept ?? "").split(",").map(t => t.trim().toLowerCase()).filter(Boolean);
    if (!tokens.length)
        return true;
    const name = file.name.toLowerCase(), type = file.type.toLowerCase();
    return tokens.some(t => t.startsWith(".") ? name.endsWith(t) : t.endsWith("/*") ? type.startsWith(t.slice(0, -1)) : type === t);
}
// G3: a miniatura é uma URL de objeto, e ela VAZA se ninguém revogar — o navegador
// segura o blob até a página morrer. Só imagem ganha prévia; para o resto o ícone de
// documento já diz o que é, e gerar URL para um PDF de 40 MB não mostra nada.
const ehImagem = (f) => f.type.startsWith("image/");
// G6: o "quando" do recibo. Fora do render de propósito — dentro dele o HTML mudaria
// sozinho a cada segundo, que é o defeito que o check 25 pega no catálogo.
const agora = () => new Date().toISOString();
// O recibo é colado num chamado, num e-mail ou num bloco de notas — nenhum dos três
// lê marcação, então o formato é TSV puro. Os separadores vêm por código porque
// escapes literais neste arquivo já se perderam uma vez em edição por script.
const TAB = String.fromCharCode(9), NL = String.fromCharCode(10);
// G4: SHA-256 pelo Web Crypto — nada de dependência, é API de plataforma.
// LIMITE, e ele é declarado: `crypto.subtle` só existe em contexto seguro (https ou
// localhost), e o digest precisa do arquivo INTEIRO em memória, porque o Web Crypto
// não tem hash em fluxo. Por isso é opcional, e não o default.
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
// AUD-0006 (12/08/2026): um item restaurado NÃO tem os bytes — a plataforma não devolve `File` de
// um armazenamento —, então ele não está subindo e não vai subir. Persistido como
// `pending`/`uploading`/`paused`, ele mostrava Pausar/Retomar/Cancelar INERTES (não há controller
// em memória para abortar, e `retomar` exige `e.file`) e contava como "em voo", o que travava o
// recibo para sempre: `emVoo` nunca zerava.
//
// `canceled` é o único terminal HONESTO aqui. A transferência foi de fato abortada — pelo fim da
// página —, e não houve falha de servidor que justificasse `error`. `pending` seria mentira dupla:
// não está esperando nada e continuaria contando como em voo.
//
// E o ganho é que a marcação certa sai de graça: o ramo de `canceled` já esconde o botão de
// repetir quando não há `File` (era uma decisão do item G1) e já oferece só a remoção. Zero string
// nova, zero branch novo.
const ATIVOS = new Set(["pending", "uploading", "paused"]);
const restaurar = (q) => ({ ...q, restored: true, status: ATIVOS.has(q.status) ? "canceled" : q.status });
// Exportada para dentro do pacote (não sai no barril): o `MessageComposer` mostra o tamanho do
// anexo no mesmo formato da fila daqui (AN-03).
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
/** O VISTO DE PRONTO SE DESENHA (o lote 147): o recorte abre do começo da linha para o fim (na escrita da direita para a
 *  esquerda, da direita), no tempo de quem abre, e o visto cresce de 0,6 com a mola firme. Com menos movimento, nada. */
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
export function FileInput({ accept, maxSize, max, value, onChange, multiple, onFilesChange, upload, label, hint, id, className, initialQueue, onQueueChange, preview, checksum, disabled, "aria-invalid": invalido, "aria-labelledby": rotuladoPor, "aria-describedby": descritoPor }) {
    const s = useAureaStrings();
    const autoId = React.useId();
    const inputId = id ?? autoId;
    // G1: a fila restaurada entra como estado INICIAL, não como prop controlada — e a
    // palavra "inicial" é literal: um item restaurado não tem `File`, então controlá-lo
    // de fora seria prometer um round-trip que a plataforma não faz.
    // AUD-0002 (12/08/2026): o contador SEMPRE começava em zero, e os ids restaurados vêm do
    // consumidor — inclusive `f0`, que é exatamente o que ele gera. Restaurar `f0` e escolher um
    // arquivo novo dava `id: "f0"` aos DOIS: remover um removia os dois (`filter` por id), `patch`
    // atualizava os dois, e o React avisava chave duplicada. Perda de registro no fluxo oficial de
    // persistência.
    // O conjunto dos ids em uso faz o gerador PULAR, e por ser conjunto ele vale para id fora do
    // padrão também — semear o contador com "o maior sufixo numérico" só resolveria `f<N>`.
    const nextId = React.useRef(0);
    const usados = React.useRef(null);
    if (!usados.current)
        usados.current = new Set((initialQueue ?? []).map(q => q.id));
    const novoId = () => { let novo; do {
        novo = `f${nextId.current++}`;
    } while (usados.current.has(novo)); usados.current.add(novo); return novo; };
    const [files, setFiles] = React.useState(() => (initialQueue ?? []).map(restaurar));
    const [rejected, setRejected] = React.useState([]);
    // a soma chega DEPOIS do envio começar (é assíncrona), então a comparação lê a
    // lista atual por ref em vez da closure do início do upload.
    // semeada com a MESMA lista inicial do estado, e não com `[]`: com fila restaurada as duas
    // divergiam até a primeira emissão, e é desta ref que o AUD-0009 abaixo lê a lista anterior.
    const filesRef = React.useRef(files);
    // E guarda a PROMESSA, não só o valor: um arquivo pequeno com envio rápido termina
    // antes de o hash sair, e comparar contra `undefined` pularia a conferência em
    // silêncio — que é pior que não conferir, porque parece que conferiu. Quem achou
    // isso foi o teste, não a leitura.
    const somas = React.useRef(new Map());
    const [announce, setAnnounce] = React.useState("");
    // G5: conflito NÃO é rejeição — o arquivo é válido, só o nome já está na fila.
    // Fica em espera com a escolha na tela, porque sobrescrever em silêncio é o
    // comportamento que o item existe para proibir.
    const [conflitos, setConflitos] = React.useState([]);
    const [dragging, setDragging] = React.useState(false);
    const controllers = React.useRef(new Map());
    // Desmontar aborta tudo em voo — sem isso requisições e closures sobrevivem à
    // tela (auditoria 18/07/2026, MÉDIO 5). Concorrência/agenda é do consumidor: o
    // transporte é dele (UploadFn); o componente dispara um upload() por arquivo aceito.
    //
    // DEPOIS DE SAIR, SILÊNCIO (item 15c): o aborto daqui volta como "cancelado", e um app que o guardasse restauraria a fila
    // errada. A lista continua sendo atualizada, porque a peça pode só estar escondida (`Activity`): aí ela volta, e o app
    // ouve uma vez o que mudou nesse tempo.
    const fora = React.useRef(false), devendo = React.useRef(false);
    // O aviso é sempre o do último desenho: o envio e a remoção rodam com funções de desenhos antigos.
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
    // As URLs de objeto vivas moram numa ref para poderem ser revogadas no desmonte —
    // ler `files` de dentro do cleanup pegaria a lista do primeiro render.
    const previas = React.useRef(new Set());
    React.useEffect(() => { const set = previas.current; return () => set.forEach(u => URL.revokeObjectURL(u)); }, []);
    // G1: toda mudança da fila avisa por fora, em forma serializável. É o que o
    // consumidor guarda; onde ele guarda — armazenamento local, servidor, nada — é
    // decisão dele, a mesma linha do estado da grade na URL (PLANO-1.0 F4).
    const paraFila = (l) => l.map(({ id, name, bytes, status, progress, restored, checksum: soma, finishedAt }) => ({ id, name, bytes, status, progress, ...(soma ? { checksum: soma } : {}), ...(finishedAt ? { finishedAt } : {}), ...(restored ? { restored: true } : {}) }));
    // AUD-0009 (12/08/2026): a lista PERDE itens por dois caminhos — a troca em modo single e o
    // "substituir" do conflito —, e a URL de objeto da prévia deles ficava viva até o desmonte. O
    // navegador segura o blob inteiro nesse tempo, então trocar a mesma foto dez vezes acumulava dez
    // imagens em memória com uma na tela.
    // Revogado AQUI, num lugar só, porque `emit` é por onde toda substituição passa. Corrigir em
    // cada chamador é exatamente o que a regra "quem MAIS tem esse problema?" existe para impedir —
    // e por isso o `remove` deixou de revogar por conta própria: ele passa por aqui.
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
        onChange?.(arquivos);
        avisoDaFila.current?.(paraFila(next));
    };
    // CONTROLADO (o lote 139): depois de cada mudança, a lista segue o `value` do app — sai o arquivo que ele não tem, entra
    // o que ele pôs. A escolha pela área já passou pelo `onChange`; se o app não a guardar, ela sai aqui.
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
    // A lista nova sai da que está na memória e o app é avisado FORA da atualização de estado (item 15c): de dentro dela, um
    // `setState` do app era atualizar um componente durante o desenho de outro, e o modo estrito avisava em dobro. Sem
    // mudança na fila (item já tirado, o mesmo progresso outra vez, só a miniatura) não há aviso.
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
    // Cada arquivo envia por conta própria (promessa independente + catch por arquivo):
    // erro ou cancelamento de um não derruba a fila. Cancelar = abort() no controller;
    // no catch, signal.aborted distingue "cancelado" de "falhou" seja qual for o erro
    // que o consumidor lançou. patch lê a lista de `filesRef` → seguro sob closures velhas.
    // G2: pausar HTTP não é pausar — é abortar. Então `pausando` marca a INTENÇÃO antes
    // do abort, e o catch a lê para separar "pausei" de "cancelei": os dois chegam como
    // `signal.aborted`, e tratá-los igual perderia o progresso e o direito de retomar.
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
                // G4: conferir é comparar. Se o servidor devolveu uma soma e ela difere da
                // nossa, o arquivo que chegou lá NÃO é o que saiu daqui — e isso é erro, não
                // detalhe. Sem soma devolvida não há o que conferir, e o envio segue válido.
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
        // multiple acumula; single substitui (input nativo já entrega 1 arquivo).
        // só emite se algo passou — drop 100% rejeitado não mexe na lista atual.
        // `max` (o lote 139): só entram os que cabem; no modo de um só, o limite de 1 é o de sempre.
        const added = (multiple ? ok : ok.slice(-1)).slice(0, multiple && max != null ? Math.max(0, max - files.length) : undefined);
        if (added.length) {
            if (!multiple)
                files.forEach(f => abortId(f.id)); // single troca o arquivo: aborta o envio anterior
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
    // G2: pausar é abortar com intenção declarada; retomar é chamar de novo, passando
    // o quanto já subiu. Por ITEM e no CONJUNTO — e o conjunto é só o laço, porque a
    // regra tem de ser a mesma nos dois: senão "pausar tudo" e "pausar cada um" acabam
    // em estados diferentes, que é o defeito clássico deste tipo de barra.
    const pausar = (fid) => { pausando.current.add(fid); abortId(fid); };
    const retomar = (e) => { if (e.file)
        startUpload(e.id, e.file, e.progress); };
    const pausarTudo = () => files.filter(f => f.status === "uploading").forEach(f => pausar(f.id));
    const retomarTudo = () => files.filter(f => f.status === "paused").forEach(retomar);
    const enviando = files.some(f => f.status === "uploading"), pausados = files.some(f => f.status === "paused");
    // As três saídas do conflito, e nenhuma é silenciosa. "Manter os dois" não renomeia
    // nada: os ids é que distinguem, e inventar "arquivo (1).txt" seria decidir pelo
    // consumidor um nome que o servidor dele talvez não aceite.
    // A lista base vem por ARGUMENTO, não da closure: em "substituir" o item removido
    // ainda está em `files` quando esta função roda — o React não re-renderizou — e ler
    // a closure deixava os DOIS na fila. Foi o teste que achou.
    const aceitarConflito = (file, base = files) => {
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
    // a revogação da prévia saiu daqui: quem revoga é o `emit`, para todo item que a lista perder.
    // Duplicar a regra em cada chamador é como o AUD-0009 nasceu — o `remove` revogava e os outros
    // dois caminhos de substituição, não.
    // O lote 139: a linha tirada FECHA a altura com a mola e só então sai; a que entra ABRE (a que já estava na tela ao
    // carregar, não). Com menos movimento, sai e entra de uma vez.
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
            // O lote 147: o envio que TERMINA agora (não o que já veio pronto) — o visto se desenha do começo da linha para o fim
            // (o recorte que abre, no tempo de quem abre) e cresce de 0,6 com a mola firme, como o visto das listas.
            if (f.status === "done" && antes.get(f.id) !== "done")
                desenharVisto(linhas.current.get(f.id)?.querySelector(".file-done"));
        }
    }, [files]);
    // O lote 147: arrastando um arquivo por cima, o convite vira "Solte para adicionar" e sobe do borrão (e volta ao sair).
    const convite = React.useRef(null);
    useSobeQuandoMuda(convite, dragging ? "solte" : "arraste");
    const tirar = (rid) => { const f = filesRef.current.find(x => x.id === rid); abortId(rid); emit(filesRef.current.filter(x => x.id !== rid)); setAnnounce(f ? `${s.fileRemoved}: ${f.name}` : ""); };
    const remove = (rid) => fecharAltura(linhas.current.get(rid) ?? null, () => tirar(rid));
    // G6: "terminou" é não haver mais nada em voo nem esperando — pausado conta como em
    // voo, porque a pessoa ainda vai retomar.
    const emVoo = files.some(f => f.status === "uploading" || f.status === "paused" || f.status === "pending");
    const recibo = files.filter(f => f.status === "done" || f.status === "error" || f.status === "canceled");
    const reciboTexto = recibo.map(r => [r.name, r.status, r.finishedAt ?? ""].join(TAB)).join(NL);
    return _jsxs("div", { className: cx("field", className), children: [label && _jsx("label", { className: "label", htmlFor: inputId, children: label }), !(max != null && files.length >= max) && _jsxs("label", { className: "dropzone", "data-dragging": dragging || undefined, "data-disabled": disabled || undefined, onDragOver: e => { if (disabled)
                    return; e.preventDefault(); setDragging(true); }, onDragLeave: e => { if (!e.currentTarget.contains(e.relatedTarget))
                    setDragging(false); }, onDrop: e => { e.preventDefault(); setDragging(false); if (!disabled)
                    add(e.dataTransfer.files); }, children: [_jsx("input", { id: inputId, type: "file", className: "sr-only", accept: accept, multiple: multiple, disabled: disabled, "aria-invalid": rejected.length > 0 ? true : invalido, "aria-labelledby": rotuladoPor ? [rotuladoPor, `${inputId}-prompt`, hint ? `${inputId}-hint` : ""].filter(Boolean).join(" ") : undefined, "aria-describedby": [descritoPor, ...rejected.map((_, n) => `${inputId}-rejeitado-${n}`)].filter(Boolean).join(" ") || undefined, onChange: e => { add(e.target.files); e.target.value = ""; } }), _jsx(Icon, { name: "cloud-arrow-up", size: "xl", className: "dropzone-icon" }), _jsx("strong", { id: `${inputId}-prompt`, ref: convite, children: dragging && !disabled ? s.fileDropActive : s.fileDropPrompt }), hint && _jsx("span", { className: "dropzone-hint", id: `${inputId}-hint`, children: hint })] }), upload && (enviando || pausados) && _jsx("div", { className: "file-queue-actions", children: enviando ? _jsx(Button, { variant: "secondary", size: "sm", leadingIcon: "pause", onClick: pausarTudo, children: s.uploadPause })
                    : _jsx(Button, { variant: "secondary", size: "sm", leadingIcon: "play", onClick: retomarTudo, children: s.uploadResume }) }), files.length > 0 && _jsx("ul", { className: "file-list", children: files.map(({ id, file, name, bytes, status, progress = 0, restored, checksum: soma, preview: previa, erro }) => {
                    // A barra reusa .progress + .file-progress (largura fixa em classe); só o
                    // preenchimento (width %) fica inline, por ser data-driven. Erro reusa
                    // .field-error. Como .file-progress não é usada nos docs, adicioná-la ao core
                    // não muda pixel de screenshot nenhum (auditoria 18/07, M14: CSS não usado
                    // pelos docs não altera baseline — a justificativa antiga estava invertida).
                    const pct = Math.round(progress * 100);
                    return _jsxs("li", { className: "file-item", ref: el => { if (el)
                            linhas.current.set(id, el);
                        else
                            linhas.current.delete(id); }, children: [previa ? _jsx("img", { className: "file-thumb", src: previa, alt: "" }) : _jsx(Icon, { name: "file-text" }), _jsx("span", { className: "file-name", children: name }), status === "uploading" ? _jsxs(_Fragment, { children: [_jsx("div", { className: "progress file-progress", role: "progressbar", "aria-label": `${s.uploadSending} ${name}`, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": pct, children: _jsx("span", { style: { width: `${pct}%` } }) }), _jsx("span", { className: "file-size file-percent", "aria-hidden": "true", children: _jsx(NumeroQueRola, { children: `${pct}%` }) }), _jsx(IconButton, { variant: "ghost", size: "sm", icon: "pause", label: `${s.uploadPause} ${name}`, onClick: () => pausar(id) }), _jsx(IconButton, { variant: "ghost", size: "sm", icon: "x", label: `${s.uploadCancel} ${name}`, onClick: () => abortId(id) })] }) : status === "paused" ? _jsxs(_Fragment, { children: [_jsxs("span", { className: "file-size", children: [s.uploadPaused, " \u00B7 ", Math.round(progress * 100), "%"] }), _jsx(IconButton, { variant: "ghost", size: "sm", icon: "play", label: `${s.uploadResume} ${name}`, onClick: () => retomar({ id, file, name, bytes, status, progress, restored }) }), _jsx(IconButton, { variant: "ghost", size: "sm", icon: "x", label: `${s.fileRemove} ${name}`, onClick: () => remove(id) })] }) : (status === "error" || status === "canceled") ? _jsxs(_Fragment, { children: [_jsx("span", { className: "field-error", children: erro ?? (status === "error" ? s.uploadError : s.uploadCanceled) }), file && _jsx(IconButton, { variant: "ghost", size: "sm", icon: "arrow-counter-clockwise", label: `${s.uploadRetry} ${name}`, onClick: () => startUpload(id, file) }), _jsx(IconButton, { variant: "ghost", size: "sm", icon: "x", label: `${s.fileRemove} ${name}`, onClick: () => remove(id) })] }) : _jsxs(_Fragment, { children: [status === "done" && _jsx(Icon, { name: "check-circle", weight: "fill", className: "file-done" }), _jsx("span", { className: "file-size", children: formatSize(bytes) }), soma && _jsx("span", { className: "file-checksum", title: `${s.uploadChecksum}: ${soma}`, children: soma.slice(0, 8) }), _jsx(IconButton, { variant: "ghost", size: "sm", icon: "x", label: `${s.fileRemove} ${name}`, onClick: () => remove(id) })] })] }, id);
                }) }), conflitos.map((c, i) => _jsxs("div", { className: "file-conflict", role: "alert", children: [_jsxs("span", { children: [s.fileConflict, ": ", _jsx("strong", { children: c.file.name })] }), _jsx(Button, { size: "sm", variant: "secondary", onClick: () => resolverConflito(i, "replace"), children: s.fileReplace }), _jsx(Button, { size: "sm", variant: "secondary", onClick: () => resolverConflito(i, "both"), children: s.fileKeepBoth }), _jsx(Button, { size: "sm", variant: "ghost", onClick: () => resolverConflito(i, "skip"), children: s.fileSkip })] }, `c${i}`)), recibo.length > 0 && !emVoo && _jsxs("div", { className: "file-receipt", children: [_jsxs("div", { className: "file-receipt-head", children: [_jsx("strong", { children: s.uploadReceipt }), _jsx(Button, { size: "sm", variant: "ghost", leadingIcon: "copy", onClick: () => {
                                    const copia = navigator.clipboard?.writeText(reciboTexto);
                                    if (typeof copia?.then !== "function")
                                        return;
                                    void copia.then(() => { setAnnounce(""); setTimeout(() => setAnnounce(s.copied), 100); }, () => { });
                                }, children: s.uploadReceiptCopy })] }), _jsx("ul", { children: recibo.map(r => _jsxs("li", { children: [r.name, " \u00B7 ", r.status === "done" ? s.uploadComplete : r.status === "canceled" ? s.uploadCanceled : s.uploadError, r.finishedAt ? ` · ${r.finishedAt}` : ""] }, r.id)) })] }), rejected.map((r, n) => _jsxs("span", { id: `${inputId}-rejeitado-${n}`, className: "field-error", children: [r.reason, ": ", r.file.name] }, n)), _jsx("span", { className: "sr-only", role: "status", "aria-live": "polite", children: announce })] });
}
// O `Field` com `error` manda o `aria-invalid` ao `FileInput` (0.67.0): ele tem o próprio rótulo, então não recebe o
// `<label for>`, só o erro.
controlesQueRecebemOErro.add(FileInput);
