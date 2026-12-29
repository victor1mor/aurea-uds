import React from "react";
import { type ColumnDef as ColumnDefDoMotor, type CreatedFilterFn, type CreatedSortFn, type RowModel, type Table as TabelaDoMotor, type TableFeature, type TableFeatures, type RowData, type SortingState, type RowSelectionState, type ColumnFiltersState, type ColumnVisibilityState, type ColumnSizingState } from "@tanstack/react-table";
import { type UniversalState } from "./internal.js";
import { type IconName } from "./system.js";
export type { SortingState, RowSelectionState, ColumnFiltersState, ColumnSizingState } from "@tanstack/react-table";
export type VisibilityState = ColumnVisibilityState;
type ModeloDaGrade = (table: TabelaDoMotor<any, any>) => () => RowModel<any, any>;
type FiltrosDaGrade = {
    [K in "arrIncludes" | "arrIncludesAll" | "arrHas" | "arrIncludesSome" | "between" | "betweenInclusive" | "empty" | "endsWith" | "equals" | "equalsString" | "equalsStringSensitive" | "inDateRange" | "inNumberRange" | "includesString" | "includesStringSensitive" | "notEmpty" | "startsWith" | "weakEquals"]: CreatedFilterFn<any, any>;
};
type OrdensDaGrade = {
    [K in "alphanumeric" | "alphanumericCaseSensitive" | "basic" | "datetime" | "text" | "textCaseSensitive"]: CreatedSortFn<any, any>;
};
type RecursosDaGrade = {
    columnFilteringFeature: TableFeature;
    globalFilteringFeature: TableFeature;
    columnFacetingFeature: TableFeature;
    rowSortingFeature: TableFeature;
    rowPaginationFeature: TableFeature;
    rowSelectionFeature: TableFeature;
    columnVisibilityFeature: TableFeature;
    columnSizingFeature: TableFeature;
    columnResizingFeature: TableFeature;
    filteredRowModel: ModeloDaGrade;
    sortedRowModel: ModeloDaGrade;
    paginatedRowModel: ModeloDaGrade;
    facetedRowModel: (table: TabelaDoMotor<any, any>, columnId: string) => () => RowModel<any, any>;
    facetedUniqueValues: (table: TabelaDoMotor<TableFeatures, any>, columnId: string) => () => Map<any, number>;
    filterFns: FiltrosDaGrade;
    sortFns: OrdensDaGrade;
};
declare const recursosDaGrade: RecursosDaGrade;
/** O conjunto de recursos do motor que a `DataGrid` registra — para quem tipa colunas com o `createColumnHelper` do motor. */
export type DataGridFeatures = typeof recursosDaGrade;
/** A definição de coluna da `DataGrid`: o `ColumnDef` da TanStack Table 9 com os recursos da grade já escolhidos. */
export type ColumnDef<TData extends RowData, TValue = any> = ColumnDefDoMotor<DataGridFeatures, TData, TValue>;
export interface GridFilterSpec {
    column: string;
    label: string;
    facet?: boolean;
    options?: Array<{
        value: string;
        label: string;
    }>;
}
export declare function DataGrid<T extends RowData>({ data, columns, label, filterable, pageSize, selectable, isRowSelectable, onSelectionChange, getRowId, className, sorting: sortingProp, onSortingChange, globalFilter: globalFilterProp, onGlobalFilterChange, page, onPageChange, rowSelection: rowSelectionProp, onRowSelectionChange, manualSorting, manualFiltering, manualPagination, rowCount, filters, columnFilters: columnFiltersProp, onColumnFiltersChange, bulkActions, stickyHeader, dividers, fit, hideableColumns, columnVisibility: columnVisibilityProp, onColumnVisibilityChange, resizableColumns, columnSizing: columnSizingProp, onColumnSizingChange, state, stateMessage, renderDetail, detailRowId: detailRowIdProp, onDetailRowIdChange, onExport }: {
    data: T[];
    columns: Array<ColumnDef<T, any>>;
    label?: string;
    filterable?: boolean;
    pageSize?: number;
    selectable?: boolean;
    isRowSelectable?: (row: T) => boolean;
    onSelectionChange?: (rows: T[]) => void;
    getRowId?: (row: T, index: number) => string;
    className?: string;
    sorting?: SortingState;
    onSortingChange?: (sorting: SortingState) => void;
    globalFilter?: string;
    onGlobalFilterChange?: (filter: string) => void;
    page?: number;
    onPageChange?: (page: number) => void;
    rowSelection?: RowSelectionState;
    onRowSelectionChange?: (selection: RowSelectionState) => void;
    manualSorting?: boolean;
    manualFiltering?: boolean;
    manualPagination?: boolean;
    rowCount?: number;
    filters?: GridFilterSpec[];
    columnFilters?: ColumnFiltersState;
    onColumnFiltersChange?: (filters: ColumnFiltersState) => void;
    bulkActions?: Array<{
        id: string;
        label: string;
        icon?: IconName;
        onAction: (rows: T[], clear: () => void) => void;
    }>;
    stickyHeader?: boolean | "page";
    dividers?: boolean;
    fit?: boolean;
    hideableColumns?: boolean;
    columnVisibility?: VisibilityState;
    onColumnVisibilityChange?: (v: VisibilityState) => void;
    resizableColumns?: boolean;
    columnSizing?: ColumnSizingState;
    onColumnSizingChange?: (s: ColumnSizingState) => void;
    state?: "loading" | "error" | UniversalState;
    stateMessage?: string;
    renderDetail?: (row: T) => React.ReactNode;
    detailRowId?: string | null;
    onDetailRowIdChange?: (id: string | null) => void;
    onExport?: (rows: T[], scope: {
        count: number;
        filtered: boolean;
        selected: boolean;
    }) => void;
}): React.JSX.Element;
