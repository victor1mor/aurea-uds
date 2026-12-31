"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from "react";
import { useTable, tableFeatures, rowSortingFeature, columnFilteringFeature, globalFilteringFeature, columnFacetingFeature, rowPaginationFeature, rowSelectionFeature, columnVisibilityFeature, columnSizingFeature, columnResizingFeature, createSortedRowModel, createFilteredRowModel, createPaginatedRowModel, createFacetedRowModel, createFacetedUniqueValues, filterFns, sortFns, flexRender } from "@tanstack/react-table";
import { cx, useAureaStrings, stateSeverity } from "./internal.js";
import { useDirection } from "@base-ui/react/direction-provider";
import { proprio } from "./pure.js";
import { Icon } from "./system.js";
import { Button, Toolbar, ToolbarButton, ToolbarSeparator } from "./actions.js";
import { Input, SearchField, MultiCombobox } from "./inputs.js";
import { Pagination } from "./navigation.js";
import { Cluster } from "./layout.js";
import { Alert, Skeleton } from "./feedback.js";
import { IconButton } from "./actions.js";
import { useLinhasQueDeslizam } from "./vida-dados-client.js";
import { useSelecaoQueSalta } from "./vida-graficos-client.js";
const recursosDaGrade = tableFeatures({
    columnFilteringFeature, globalFilteringFeature, columnFacetingFeature, rowSortingFeature, rowPaginationFeature,
    rowSelectionFeature, columnVisibilityFeature, columnSizingFeature, columnResizingFeature,
    filteredRowModel: createFilteredRowModel(), sortedRowModel: createSortedRowModel(), paginatedRowModel: createPaginatedRowModel(),
    facetedRowModel: createFacetedRowModel(), facetedUniqueValues: createFacetedUniqueValues(),
    filterFns, sortFns,
});
function GridCheck({ label, indeterminate, ...props }) {
    const caixa = React.useRef(null);
    const traco = React.useRef(!!indeterminate);
    React.useLayoutEffect(() => {
        const el = caixa.current;
        el.indeterminate = traco.current = !!indeterminate;
        if (el.disabled && el.getRootNode().activeElement === el)
            el.closest("th,td")?.focus({ preventScroll: true });
    });
    const { onChange } = props;
    return _jsxs("label", { className: "checkbox", children: [_jsx("input", { type: "checkbox", tabIndex: -1, ...props, ref: caixa, onChange: e => {
                    const el = e.currentTarget;
                    onChange?.(e);
                    queueMicrotask(() => { el.indeterminate = traco.current; });
                } }), _jsx("span", { className: "control-mark" }), _jsx("span", { className: "sr-only", children: label })] });
}
const FOCAVEIS = 'button:not([disabled]),a[href],input:not([disabled]):not([type=hidden]):not([aria-hidden=true]),select:not([disabled]):not([aria-hidden=true]),textarea:not([disabled]),[tabindex="0"]:not([data-disabled])';
function comoTexto(valor) {
    try {
        return JSON.stringify(valor, (_, v) => v instanceof Set || v instanceof Map ? [...v] : typeof v === "bigint" || typeof v === "function" ? String(v) : v);
    }
    catch {
        return String(valor);
    }
}
const facetFilterFn = (row, columnId, value) => !Array.isArray(value) || !value.length || value.includes(String(row.getValue(columnId)));
function idDaColuna(coluna) {
    const { id, accessorKey, header } = coluna;
    return id ?? (accessorKey != null ? String(accessorKey).split(".").join("_") : typeof header === "string" ? header : undefined);
}
function GridFilter({ col, spec, name }) {
    if (!spec.facet)
        return _jsx(Input, { value: col.getFilterValue() ?? "", onChange: e => col.setFilterValue(e.target.value || undefined), "aria-label": name });
    const counts = new Map([...col.getFacetedUniqueValues()].map(([k, n]) => [String(k), n]));
    const base = spec.options ?? [...counts.keys()].filter(v => v !== "" && v !== "null" && v !== "undefined").sort();
    const items = (typeof base[0] === "string" ? base.map(v => ({ value: v, label: v })) : base)
        .map(o => ({ value: o.value, label: counts.has(o.value) ? `${o.label} (${counts.get(o.value)})` : o.label }));
    const picked = col.getFilterValue() ?? [];
    return _jsx(MultiCombobox, { items: items, value: items.filter(i => picked.includes(i.value)), onValueChange: v => col.setFilterValue(v.length ? v.map(i => i.value) : undefined), label: _jsx("span", { className: "sr-only", children: name }) });
}
function nomeDaColuna(col) {
    const { header, meta } = col.columnDef;
    if (typeof header === "string" && header)
        return header;
    const rotulo = meta?.label;
    return typeof rotulo === "string" && rotulo ? rotulo : col.id;
}
const semRepetir = (e) => { if (e.key === "Enter" && e.repeat)
    e.preventDefault(); };
function useMaybe(outer, onChange, initial) {
    const [inner, setInner] = React.useState(initial);
    const controlled = outer !== undefined;
    const value = controlled ? outer : inner;
    return [value, u => { const next = typeof u === "function" ? u(value) : u; if (!controlled)
            setInner(next); onChange?.(next); }];
}
function topoParado(caixa) {
    const r = caixa.getBoundingClientRect();
    const x = Math.min(Math.max(r.left + r.width / 2, 0), innerWidth - 1);
    let fundo = 0;
    for (const el of document.elementsFromPoint?.(x, 0) ?? []) {
        if (caixa.contains(el))
            continue;
        for (let a = el; a && a !== document.documentElement; a = a.parentElement) {
            const pos = getComputedStyle(a).position;
            if (pos === "fixed" || pos === "sticky") {
                const barra = a.getBoundingClientRect();
                if (!a.contains(caixa) && barra.height < innerHeight / 2)
                    fundo = Math.max(fundo, barra.bottom);
                break;
            }
        }
    }
    const painel = fundo > 0 ? caixa.closest(".content") : null;
    if (painel) {
        const faixa = getComputedStyle(painel, "::before");
        if (faixa.position === "sticky") {
            const p = getComputedStyle(painel);
            const vao = -(parseFloat(faixa.marginTop) || 0) - (parseFloat(p.paddingTop) || 0) - (parseFloat(p.borderTopWidth) || 0);
            if (vao > 0)
                fundo += vao;
        }
    }
    return fundo;
}
function usePresoNaPagina(ligado, grade, montagem) {
    React.useLayoutEffect(() => {
        const tabela = grade.current;
        if (!tabela)
            return;
        if (!ligado) {
            for (const th of tabela.querySelectorAll("thead th"))
                if (th.style.translate)
                    th.style.translate = "";
            return;
        }
        const caixa = tabela.closest(".table-wrap");
        if (!caixa)
            return;
        let quadro = 0;
        const medir = () => {
            quadro = 0;
            const cab = tabela.tHead;
            if (!cab)
                return;
            const r = caixa.getBoundingClientRect();
            const ultima = tabela.tBodies[0]?.rows[tabela.tBodies[0].rows.length - 1]?.offsetHeight ?? 0;
            const y = Math.round(Math.max(0, Math.min(topoParado(caixa) - r.top, r.height - cab.offsetHeight - ultima)));
            for (const th of cab.querySelectorAll(":scope > tr > th"))
                th.style.translate = y ? `0 ${y}px` : "";
        };
        const pedir = () => { if (!quadro)
            quadro = requestAnimationFrame(medir); };
        medir();
        addEventListener("scroll", pedir, { passive: true, capture: true });
        addEventListener("resize", pedir);
        const vigia = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(pedir);
        vigia?.observe(tabela);
        const titulos = typeof MutationObserver === "undefined" ? null : new MutationObserver(pedir);
        if (tabela.tHead)
            titulos?.observe(tabela.tHead, { childList: true, subtree: true });
        return () => { cancelAnimationFrame(quadro); removeEventListener("scroll", pedir, { capture: true }); removeEventListener("resize", pedir); vigia?.disconnect(); titulos?.disconnect(); };
    }, [ligado, grade, montagem]);
}
export function DataGrid({ data, columns, label, filterable, pageSize, selectable, isRowSelectable, onSelectionChange, getRowId, className, sorting: sortingProp, onSortingChange, globalFilter: globalFilterProp, onGlobalFilterChange, page, onPageChange, rowSelection: rowSelectionProp, onRowSelectionChange, manualSorting, manualFiltering, manualPagination, rowCount, filters, columnFilters: columnFiltersProp, onColumnFiltersChange, bulkActions, stickyHeader, dividers, fit, hideableColumns, columnVisibility: columnVisibilityProp, onColumnVisibilityChange, resizableColumns, columnSizing: columnSizingProp, onColumnSizingChange, state, stateMessage, renderDetail, detailRowId: detailRowIdProp, onDetailRowIdChange, onExport }) {
    const s = useAureaStrings();
    const rtl = useDirection() === "rtl";
    const [sorting, setSorting] = useMaybe(sortingProp, onSortingChange, []);
    const [globalFilter, setGlobalFilter] = useMaybe(globalFilterProp, onGlobalFilterChange, "");
    const [columnFilters, setColumnFilters] = useMaybe(columnFiltersProp, onColumnFiltersChange, []);
    const [columnVisibility, setColumnVisibility] = useMaybe(columnVisibilityProp, onColumnVisibilityChange, {});
    const [columnSizing, setColumnSizing] = useMaybe(columnSizingProp, onColumnSizingChange, {});
    const [detailRowId, setDetailRowId] = useMaybe(detailRowIdProp, onDetailRowIdChange, null);
    const [rowSelection, setRowSelection] = useMaybe(rowSelectionProp, onRowSelectionChange, {});
    const paginated = pageSize != null;
    const [innerIndex, setInnerIndex] = React.useState(0);
    const pageIndex = page !== undefined ? page - 1 : innerIndex;
    const pagination = React.useMemo(() => ({ pageIndex, pageSize: pageSize ?? 10 }), [pageIndex, pageSize]);
    const setPagination = (u) => { const next = typeof u === "function" ? u(pagination) : u; if (page === undefined)
        setInnerIndex(next.pageIndex); onPageChange?.(next.pageIndex + 1); };
    const prevData = React.useRef(data);
    React.useEffect(() => {
        const antes = prevData.current;
        if (antes === data)
            return;
        prevData.current = data;
        if (antes.length === data.length && data.every((linha, i) => linha === antes[i]))
            return;
        if (!getRowId && Object.keys(rowSelection).length) {
            setRowSelection({});
            onSelectionChange?.([]);
        }
    }, [data]);
    const pedido = React.useRef(null);
    const facetIds = React.useMemo(() => new Set((filters ?? []).filter(f => f.facet).map(f => f.column)), [filters]);
    const colunaDeSelecao = React.useMemo(() => ({
        id: "select", enableSorting: false, meta: { label: s.dataGridSelectRow },
        header: ({ table }) => {
            const alvo = table.getFilteredRowModel().flatRows.filter(r => r.getCanSelect());
            const linhas = table.getPreFilteredRowModel().flatRows;
            const todas = alvo.length > 0 && alvo.every(r => r.getIsSelected());
            const nadaAFazer = linhas.length > 0 && !alvo.length && !linhas.some(r => r.getCanSelect() && r.getIsSelected());
            return _jsx(GridCheck, { label: s.dataGridSelectAll, checked: todas, disabled: nadaAFazer, 
                indeterminate: !todas && table.getIsSomeRowsSelected(), onChange: () => {
                    if (!alvo.length) {
                        table.setRowSelection(Object.fromEntries(linhas.filter(r => !r.getCanSelect() && r.getIsSelected()).map(r => [r.id, true])));
                        return;
                    }
                    const faltam = alvo.filter(r => !r.getIsSelected()).map(r => r.id);
                    const desmarca = !faltam.length || (table.getIsSomeRowsSelected() && !!pedido.current && faltam.every(id => pedido.current.has(id)));
                    pedido.current = desmarca ? null : new Set(faltam);
                    table.toggleAllRowsSelected(!desmarca);
                } });
        },
        cell: ({ row }) => _jsx(GridCheck, { label: s.dataGridSelectRow, checked: row.getIsSelected(), disabled: !row.getCanSelect(), onChange: e => { pedido.current = null; row.getToggleSelectedHandler()(e); } }),
    }), [s.dataGridSelectRow, s.dataGridSelectAll]);
    const allColumns = React.useMemo(() => {
        const comFiltro = (c, dentroDeGrupo) => {
            const d = c;
            if (d.columns)
                return { ...c, columns: d.columns.map(x => comFiltro(x, true)) };
            const id = idDaColuna(c);
            if (!id || !facetIds.has(id))
                return c;
            const escrito = d.id ?? d.accessorKey;
            const sempreFoi = !dentroDeGrupo && escrito != null && facetIds.has(escrito);
            return sempreFoi || !d.filterFn ? { ...c, filterFn: facetFilterFn } : c;
        };
        const comFn = columns.map(c => comFiltro(c, false));
        return selectable ? [colunaDeSelecao, ...comFn] : comFn;
    }, [selectable, columns, facetIds, colunaDeSelecao]);
    const detalhe = React.useRef({ aberta: detailRowId, abrir: setDetailRowId });
    detalhe.current = { aberta: detailRowId, abrir: setDetailRowId };
    const colunaDeDetalhe = React.useMemo(() => ({
        id: "detail", enableSorting: false, enableHiding: false, header: () => null, meta: { label: s.dataGridDetails },
        cell: ({ row }) => {
            const { aberta, abrir } = detalhe.current;
            return _jsx(IconButton, { tabIndex: -1, icon: rtl ? "caret-left" : "caret-right", label: s.dataGridDetails, size: "sm", variant: "ghost", "aria-expanded": aberta === row.id, onClick: () => abrir(aberta === row.id ? null : row.id), onKeyDown: semRepetir });
        },
    }), [s.dataGridDetails, rtl]);
    const comDetalhe = !!renderDetail;
    const colunas = React.useMemo(() => comDetalhe ? [...allColumns, colunaDeDetalhe] : allColumns, [allColumns, comDetalhe, colunaDeDetalhe]);
    const tabelaRef = React.useRef(null);
    const idsDeclarados = React.useMemo(() => {
        const ids = new Set();
        const ver = (cs) => {
            for (const c of cs) {
                const d = c;
                const id = idDaColuna(c);
                if (id)
                    ids.add(id);
                if (d.columns)
                    ver(d.columns);
            }
        };
        ver(colunas);
        return ids;
    }, [colunas]);
    const sortingDoMotor = React.useMemo(() => sorting.filter(o => idsDeclarados.has(o.id) || !(o.id in Object.prototype)), [sorting, idsDeclarados]);
    const filtrosDoMotor = React.useMemo(() => columnFilters.filter(f => idsDeclarados.has(f.id) || !(f.id in Object.prototype)), [columnFilters, idsDeclarados]);
    const table = useTable({
        features: recursosDaGrade, data, columns: colunas, getRowId,
        state: { sorting: sortingDoMotor, globalFilter, rowSelection, columnFilters: filtrosDoMotor, columnVisibility, columnSizing, ...(paginated ? { pagination } : {}) },
        onSortingChange: setSorting,
        onGlobalFilterChange: setGlobalFilter,
        onColumnFiltersChange: setColumnFilters,
        onColumnVisibilityChange: setColumnVisibility,
        onColumnSizingChange: setColumnSizing,
        enableColumnResizing: !!resizableColumns, columnResizeMode: "onChange", columnResizeDirection: rtl ? "rtl" : "ltr",
        onPaginationChange: setPagination,
        manualSorting, manualFiltering, manualPagination: paginated ? manualPagination : true, rowCount,
        onRowSelectionChange: updater => {
            const next = typeof updater === "function" ? updater(rowSelection) : updater;
            setRowSelection(next);
            onSelectionChange?.(table.getPreFilteredRowModel().flatRows.filter(r => next[r.id]).map(r => r.original));
        },
        getColumnCanGlobalFilter: coluna => {
            for (const linha of tabelaRef.current?.getCoreRowModel().flatRows ?? []) {
                const v = linha.getValue(coluna.id);
                if (v == null || v === "")
                    continue;
                return typeof v === "string" || typeof v === "number";
            }
            return false;
        },
        enableRowSelection: selectable && isRowSelectable ? linha => isRowSelectable(linha.original) : !!selectable,
        autoResetPageIndex: false,
        enableRowRangeSelection: false,
    });
    tabelaRef.current = table;
    const rows = table.getRowModel().rows;
    const paginaAqui = paginated && !manualPagination;
    const criterio = paginaAqui ? comoTexto([sortingDoMotor, globalFilter, filtrosDoMotor]) : "";
    const paginas = paginaAqui ? table.getPageCount() : 0;
    const antesDaPagina = React.useRef({ criterio, page, paginas });
    React.useLayoutEffect(() => {
        if (!paginaAqui || state === "loading")
            return;
        const antes = antesDaPagina.current;
        antesDaPagina.current = { criterio, page, paginas };
        if (antes.criterio !== criterio && antes.page === page) {
            if (pageIndex !== 0)
                setPagination({ ...pagination, pageIndex: 0 });
        }
        else if (antes.paginas !== paginas && paginas > 0 && pageIndex >= paginas)
            setPagination({ ...pagination, pageIndex: paginas - 1 });
    }, [criterio, page, paginas, state]);
    const grade = React.useRef(null);
    const linhaAberta = detailRowId != null ? rows.find(x => x.id === detailRowId) : undefined;
    useLinhasQueDeslizam(grade, ":scope > tbody > tr", !!(linhaAberta && renderDetail));
    useSelecaoQueSalta(grade, Object.keys(rowSelection).filter(k => rowSelection[k]).sort().join(","));
    const [foco, setFoco] = React.useState({ r: 0, c: 0 });
    const nColunas = table.getVisibleLeafColumns().length;
    const grupos = table.getHeaderGroups();
    const nCab = grupos.length + (filters?.length ? 1 : 0);
    const nLinhas = nCab + (rows.length || (state === "loading" ? 0 : 1));
    const r = Math.min(foco.r, nLinhas - 1);
    const colunasNaLinha = r < grupos.length ? grupos[r].headers.length : r >= nCab && !rows.length ? 1 : nColunas;
    const eff = { r, c: Math.min(foco.c, colunasNaLinha - 1) };
    const coluna = React.useRef(0);
    const lembrar = (celula) => {
        let inicio = 0;
        for (const antes of Array.from(celula.parentElement.cells).slice(0, celula.cellIndex))
            inicio += antes.colSpan;
        if (coluna.current < inicio || coluna.current >= inicio + celula.colSpan)
            coluna.current = inicio;
    };
    const naColuna = (r) => {
        const linhas = grade.current.rows;
        const celulas = linhas[Math.max(0, Math.min(r, linhas.length - 1))].cells;
        let i = 0, ate = 0;
        while (i < celulas.length - 1 && (ate += celulas[i].colSpan) <= coluna.current)
            i++;
        return i;
    };
    const celulaDaGrade = (el) => {
        let celula = el?.closest("th,td") ?? null;
        while (celula && celula.closest("table") !== grade.current)
            celula = celula.parentElement?.closest("th,td") ?? null;
        return celula;
    };
    const comFoco = () => grade.current?.getRootNode()?.activeElement ?? null;
    const irPara = (r, c, opcoes) => {
        const linhas = grade.current?.rows;
        if (!linhas?.length)
            return false;
        const nr = Math.max(0, Math.min(r, linhas.length - 1));
        const nc = Math.max(0, Math.min(c, linhas[nr].cells.length - 1));
        const alvo = linhas[nr].cells[nc];
        if (!alvo?.hasAttribute("tabindex"))
            return false;
        const andou = comFoco() !== alvo;
        setFoco({ r: nr, c: nc });
        alvo.focus(opcoes);
        return andou;
    };
    React.useLayoutEffect(() => {
        const celula = celulaDaGrade(comFoco());
        if (!celula)
            return;
        const r = celula.parentElement.rowIndex, c = celula.cellIndex;
        if (r !== foco.r || c !== foco.c)
            setFoco({ r, c });
    });
    const escDoFiltro = (e) => {
        const alvo = e.target;
        if (e.key !== "Escape" || alvo.getAttribute("role") !== "combobox" || alvo.getAttribute("aria-expanded") === "true")
            return;
        const celula = celulaDaGrade(alvo);
        if (!celula || celula === alvo || !celula.parentElement?.classList.contains("datagrid-filters"))
            return;
        e.preventDefault();
        e.stopPropagation();
        irPara(celula.parentElement.rowIndex, celula.cellIndex);
    };
    const apertou = (e) => {
        const celula = celulaDaGrade(e.target);
        if (!celula || celula === e.target || celula.tabIndex !== 0)
            return;
        celula.tabIndex = -1;
        setTimeout(() => { if (!grade.current?.querySelector(':scope > * > tr > [tabindex="0"]'))
            celula.tabIndex = 0; });
    };
    const voltarA = React.useRef(null);
    const semLugar = () => {
        const tabela = grade.current;
        let ativo = tabela.ownerDocument.activeElement;
        while (ativo?.shadowRoot?.activeElement)
            ativo = ativo.shadowRoot.activeElement;
        return !ativo || ativo === tabela.ownerDocument.body || ativo.contains(tabela);
    };
    const painel = React.useRef(null);
    const noPainel = painel.current ? Array.from(painel.current.querySelectorAll(FOCAVEIS)).indexOf(comFoco()) : -1;
    React.useLayoutEffect(() => {
        const el = painel.current;
        if (!el || noPainel < 0 || !semLugar())
            return;
        const controles = el.querySelectorAll(FOCAVEIS);
        (controles[noPainel] ?? controles[0])?.focus({ preventScroll: true });
    }, [linhaAberta?.id]);
    React.useEffect(() => {
        const id = voltarA.current, tabela = grade.current;
        if (id == null || !tabela)
            return;
        if (linhaAberta) {
            if (linhaAberta.id !== id)
                voltarA.current = null;
            return;
        }
        voltarA.current = null;
        const voltar = () => {
            const ri = rows.findIndex(x => x.id === id), linha = tabela.tBodies[0]?.rows[ri];
            if (linha)
                irPara(nCab + ri, linha.cells.length - 1, { preventScroll: true });
        };
        if (semLugar()) {
            voltar();
            return;
        }
        const janela = comFoco()?.closest('[role="alertdialog"],[role="dialog"]');
        if (!janela || janela.contains(tabela))
            return;
        let espera;
        const saiu = () => {
            espera = setTimeout(() => {
                if (janela.contains(tabela.ownerDocument.activeElement))
                    return;
                parar();
                if (semLugar())
                    voltar();
            });
        };
        const vigia = new MutationObserver(() => { if (!janela.isConnected)
            saiu(); });
        const parar = () => { clearTimeout(espera); janela.removeEventListener("focusout", saiu); vigia.disconnect(); };
        janela.addEventListener("focusout", saiu);
        vigia.observe(janela.getRootNode(), { childList: true, subtree: true });
        return parar;
    }, [linhaAberta?.id]);
    React.useEffect(() => {
        const ativo = comFoco(), linha = linhaAberta && grade.current?.tBodies[0]?.rows[rows.indexOf(linhaAberta)];
        if (ativo && linha?.contains(ativo))
            ativo.scrollIntoView?.({ block: "nearest", inline: "nearest" });
    }, [linhaAberta?.id]);
    const teclado = (e) => {
        const alvo = e.target;
        const celula = celulaDaGrade(alvo);
        if (!celula)
            return;
        const r = celula.parentElement.rowIndex, c = celula.cellIndex;
        const dentro = alvo !== celula;
        if (dentro) {
            if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                irPara(r, c);
            }
            return;
        }
        lembrar(celula);
        const salto = 10;
        const adiante = rtl ? -1 : 1;
        const vertical = (nr) => irPara(nr, naColuna(nr));
        switch (e.key) {
            case "ArrowRight":
                e.preventDefault();
                irPara(r, c + adiante);
                break;
            case "ArrowLeft":
                e.preventDefault();
                irPara(r, c - adiante);
                break;
            case "ArrowDown":
                e.preventDefault();
                vertical(r + 1);
                break;
            case "ArrowUp":
                e.preventDefault();
                vertical(r - 1);
                break;
            case "PageDown":
                e.preventDefault();
                vertical(r + salto);
                break;
            case "PageUp":
                e.preventDefault();
                vertical(r - salto);
                break;
            case "Home":
                e.preventDefault();
                if (irPara(e.ctrlKey ? 0 : r, 0))
                    coluna.current = 0;
                break;
            case "End":
                e.preventDefault();
                if (irPara(e.ctrlKey ? (grade.current.rows.length - 1) : r, nColunas - 1))
                    coluna.current = nColunas - 1;
                break;
            case "Enter":
            case "F2": {
                if (e.repeat)
                    break;
                const todos = Array.from(celula.querySelectorAll(FOCAVEIS));
                const fora = todos.filter(x => !x.closest(".combobox-chip"));
                const w = fora.find(x => x.matches("button,a[href],input,select,textarea")) ?? fora[0] ?? todos[0];
                if (w) {
                    e.preventDefault();
                    w.focus();
                }
                break;
            }
        }
    };
    const focoEntrou = (e) => {
        const celula = celulaDaGrade(e.target);
        if (celula) {
            setFoco({ r: celula.parentElement.rowIndex, c: celula.cellIndex });
            lembrar(celula);
        }
    };
    const redimensionar = (h, passo) => {
        const total = h.getSize();
        const parte = total ? Math.max(passo / total, -.999999) : 0;
        const tamanhos = { ...columnSizing };
        for (const folha of h.getLeafHeaders().filter(l => !l.subHeaders.length)) {
            const { minSize = 20, maxSize = Number.MAX_SAFE_INTEGER } = folha.column.columnDef;
            const t = folha.column.getSize();
            tamanhos[folha.column.id] = Math.round(Math.min(Math.max(t + t * parte, minSize), maxSize) * 100) / 100;
        }
        setColumnSizing(tamanhos);
    };
    const rove = (r, c) => eff.r === r && eff.c === c ? 0 : -1;
    const sortIcon = (dir) => dir === "asc" ? "caret-up" : dir === "desc" ? "caret-down" : "caret-up-down";
    const emLote = bulkActions?.length ? table.getPreFilteredRowModel().flatRows.filter(r => rowSelection[r.id]).map(r => r.original) : [];
    const limparSelecao = () => table.resetRowSelection();
    const selecionadasExp = onExport ? table.getPreFilteredRowModel().flatRows.filter(r => rowSelection[r.id]).map(r => r.original) : [];
    const filtradas = onExport ? table.getFilteredRowModel().rows.map(r => r.original) : [];
    const escopo = selecionadasExp.length ? { linhas: selecionadasExp, filtered: false, selected: true, sufixo: s.dataGridExportSelected }
        : filtradas.length !== data.length ? { linhas: filtradas, filtered: true, selected: false, sufixo: s.dataGridExportFiltered }
            : { linhas: filtradas, filtered: false, selected: false, sufixo: s.dataGridExportRows };
    const exportar = onExport ? _jsx(Button, { variant: "secondary", leadingIcon: "download", onClick: () => onExport(escopo.linhas, { count: escopo.linhas.length, filtered: escopo.filtered, selected: escopo.selected }), children: `${s.dataGridExport} ${escopo.linhas.length} ${escopo.sufixo}` }) : null;
    const busca = filterable ? _jsx(SearchField, { value: globalFilter, onChange: e => setGlobalFilter(e.target.value), placeholder: s.dataGridFilter, "aria-label": s.dataGridFilter }) : null;
    const ocultaveis = hideableColumns ? table.getAllLeafColumns().filter(c => c.getCanHide() && c.id !== "select") : [];
    const itensColuna = ocultaveis.map(c => ({ value: c.id, label: nomeDaColuna(c) }));
    const seletorColunasEl = hideableColumns ? _jsx(MultiCombobox, { items: itensColuna, value: itensColuna.filter(i => table.getColumn(i.value)?.getIsVisible()), onValueChange: v => setColumnVisibility(Object.fromEntries(ocultaveis.map(c => [c.id, v.some(i => i.value === c.id)]))), label: _jsx("span", { className: "sr-only", children: s.dataGridColumns }), placeholder: s.dataGridColumns }) : null;
    const controles = [busca, seletorColunasEl, exportar].filter(Boolean).map((c, i) => _jsx(React.Fragment, { children: c }, i));
    const carregando = state === "loading";
    const universal = state && state !== "loading" && state !== "error" ? state : null;
    const recado = state && !carregando ? (stateMessage ?? (state === "stale" ? s.dataGridStale : state === "partial" ? s.dataGridPartial : state === "error" ? s.dataGridError : proprio(s.universalState, state))) : null;
    usePresoNaPagina(stickyHeader === "page", grade, `${detailRowId}|${comDetalhe}`);
    return _jsxs("div", { className: cx("datagrid", stickyHeader === true && "datagrid-sticky", stickyHeader === "page" && "datagrid-sticky-page", dividers && "datagrid-dividers", fit && "datagrid-fit", className), "data-state": state, children: [emLote.length > 0 && _jsxs(Toolbar, { label: s.dataGridBulkLabel, children: [_jsxs("span", { className: "hint", children: [emLote.length, " ", s.dataGridSelected] }), _jsx(ToolbarSeparator, {}), bulkActions?.map(a => _jsx(ToolbarButton, { size: "sm", leadingIcon: a.icon, onClick: () => a.onAction(emLote, limparSelecao), children: a.label }, a.id)), _jsx(ToolbarButton, { size: "sm", onClick: limparSelecao, children: s.dataGridClearSelection })] }), controles.length > 1 ? _jsx(Cluster, { children: controles }) : controles[0] ?? null, recado && _jsx(Alert, { variant: state === "error" ? "danger" : universal ? stateSeverity(universal) : "warning", children: recado }), _jsxs("div", { className: linhaAberta && renderDetail ? "datagrid-split" : "datagrid-frame", children: [_jsx("div", { className: "table-wrap", role: "region", "aria-label": label ?? s.tableLabel, "aria-busy": carregando || undefined, children: _jsxs("table", { ref: grade, role: "grid", "aria-label": label ?? s.tableLabel, onKeyDown: teclado, onKeyDownCapture: escDoFiltro, onFocus: focoEntrou, onMouseDownCapture: apertou, "aria-rowcount": pageSize == null ? undefined : rowCount == null ? table.getPreFilteredRowModel().rows.length + nCab : rowCount < 0 ? -1 : rowCount + nCab, "aria-colcount": pageSize != null ? nColunas : undefined, children: [_jsxs("thead", { children: [grupos.map((hg, hi) => _jsx("tr", { children: hg.headers.map((h, ci) => {
                                                const dir = h.column.getIsSorted();
                                                return _jsxs("th", { colSpan: h.colSpan, tabIndex: rove(hi, ci), className: cx(h.column.id === "select" && "datagrid-selcol", resizableColumns && h.isPlaceholder && h.column.getCanResize() && "datagrid-nohandle") || undefined, "aria-sort": dir === "asc" ? "ascending" : dir === "desc" ? "descending" : undefined, style: resizableColumns ? { width: h.getSize() } : undefined, children: [h.isPlaceholder ? null : h.column.getCanSort()
                                                            ? _jsxs("button", { type: "button", tabIndex: -1, className: "datagrid-sort", onClick: h.column.getToggleSortingHandler(), children: [flexRender(h.column.columnDef.header, h.getContext()), _jsx(Icon, { name: sortIcon(dir), size: "sm", className: "datagrid-sort-icon" })] })
                                                            : flexRender(h.column.columnDef.header, h.getContext()), resizableColumns && !h.isPlaceholder && h.column.getCanResize() && _jsx("button", { type: "button", className: "datagrid-resizer", "aria-label": `${s.dataGridResize}: ${nomeDaColuna(h.column)}`, onMouseDown: h.getResizeHandler(), onTouchStart: h.getResizeHandler(), onKeyDown: e => {
                                                                const d = (e.key === "ArrowLeft" ? -16 : e.key === "ArrowRight" ? 16 : 0) * (rtl ? -1 : 1);
                                                                if (!d)
                                                                    return;
                                                                e.preventDefault();
                                                                redimensionar(h, d);
                                                            } })] }, h.id);
                                            }) }, hg.id)), !!filters?.length && _jsx("tr", { className: "datagrid-filters", children: table.getVisibleLeafColumns().map((col, ci) => {
                                                const spec = filters.find(f => f.column === col.id);
                                                return _jsx("th", { tabIndex: rove(grupos.length, ci), className: col.id === "select" ? "datagrid-selcol" : undefined, children: spec ? _jsx(GridFilter, { col: col, spec: spec, name: `${s.dataGridFilter} ${spec.label}` }) : null }, col.id);
                                            }) })] }), _jsx("tbody", { children: carregando && !rows.length
                                        ? Array.from({ length: pageSize ?? 3 }, (_, i) => _jsx("tr", { children: table.getVisibleLeafColumns().map(c => _jsx("td", { children: _jsx(Skeleton, { className: "datagrid-skeleton" }) }, c.id)) }, `sk${i}`))
                                        : rows.length ? rows.map((row, ri) => _jsx("tr", { "aria-selected": selectable && (row.getCanSelect() || row.getIsSelected()) ? row.getIsSelected() : undefined, "data-selected": row.getIsSelected() || undefined, children: row.getVisibleCells().map((cell, ci) => _jsx("td", { tabIndex: rove(nCab + ri, ci), className: cell.column.id === "select" ? "datagrid-selcol" : undefined, children: flexRender(cell.column.columnDef.cell, cell.getContext()) }, cell.id)) }, row.id))
                                            : _jsx("tr", { children: _jsx("td", { colSpan: nColunas, tabIndex: rove(nCab, 0), className: "datagrid-empty", children: s.dataGridEmpty }) }) })] }) }), linhaAberta && renderDetail && _jsxs("aside", { ref: painel, className: "datagrid-detail", "aria-label": s.dataGridDetailPanel, children: [_jsx("div", { className: "datagrid-detail-head", children: _jsx(IconButton, { icon: "x", label: s.close, size: "sm", variant: "ghost", onKeyDown: semRepetir, onClick: () => { voltarA.current = linhaAberta.id; setDetailRowId(null); } }) }), _jsx(React.Fragment, { children: renderDetail(linhaAberta.original) }, linhaAberta.id)] })] }), paginated && table.getPageCount() > 1 && _jsx(Pagination, { page: pageIndex + 1, total: table.getPageCount(), onPageChange: p => table.setPageIndex(p - 1) })] });
}
