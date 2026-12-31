import React, { type ReactNode } from "react";
import { type AureaIcon } from "./system.js";
import { type Borda } from "./graph-geometria.js";
export type GraphOrientation = "horizontal" | "vertical";
export type GraphLayout = "simple" | "layered" | "tree" | "radial";
export type GraphEdgeShape = "curve" | "step";
export type GraphPortSide = "top" | "right" | "bottom" | "left";
export interface GraphPort {
    id: string;
    side: GraphPortSide;
    label?: string;
}
export type GraphTone = "neutral" | "info" | "success" | "warning" | "danger";
export interface GraphNodeItem {
    id: string;
    label: string;
    kind?: string;
    detail?: ReactNode;
    x?: number;
    y?: number;
    icon?: AureaIcon;
    count?: number;
    countLabel?: string;
    status?: {
        label: string;
        tone?: GraphTone;
    };
    ports?: GraphPort[];
    layer?: number;
    parentId?: string;
    collapsed?: boolean;
    pinned?: boolean;
    shape?: "box" | "cloud";
}
export type GraphEdgePattern = "solid" | "dashed" | "dotted" | "double";
export type GraphEdgeWeight = "regular" | "thick" | "heavy";
export type GraphEdgeMark = "cross" | "dot" | "lock";
export interface GraphEdgeItem {
    id?: string;
    from: string;
    to: string;
    label?: string;
    animated?: boolean;
    fromPort?: string;
    toPort?: string;
    sourceLabel?: string;
    targetLabel?: string;
    pattern?: GraphEdgePattern;
    weight?: GraphEdgeWeight;
    mark?: GraphEdgeMark;
    status?: {
        label: string;
        tone?: GraphTone;
        mark?: GraphEdgeMark;
    };
    count?: number;
    legend?: string;
    priority?: number;
}
export interface GraphLayoutChange {
    positions: Record<string, {
        x: number;
        y: number;
    }>;
    pinned: string[];
}
export type GraphAlign = Borda;
export interface DependencyGraphApi {
    fitView(): void;
    zoomIn(): void;
    zoomOut(): void;
    focus(id: string): void;
    toDrawio(): string;
    toPng(): Promise<string>;
    toSvg(): Promise<string>;
    undo(): void;
    redo(): void;
    align(edge: GraphAlign): void;
    distribute(axis: "horizontal" | "vertical"): void;
    relayout(): void;
    getLayout(): GraphLayoutChange;
}
export interface DependencyGraphProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
    /** The vocabulary is ours, not the engine's. x and y are optional: without them a layered longest-path layout runs, because the engine positions nothing on its own and a graph with no coordinates piles every node at 0,0. A node can carry an `icon` (a sprite name or the app's own drawing) NEXT TO its kind, never instead of it; a `count` badge (with `countLabel` for the screen reader); a `status` badge (a word, with a tone that only reinforces it); `ports` (named handles on a chosen side); and a `layer`, the band the node sits in on the `layered` layout. `layer` is an ORDER, not an index: 0, 5 and 10 become the 1st, 2nd and 3rd band, and nodes with the same `layer` sit at the same height. It applies only when EVERY node outside a container has one (a container takes its own `layer`, or the smallest one inside it); with `layer` on only some nodes the map comes out as if there were none, and says so once in the console. INSIDE a container the engine arranges on its own: there `layer` does not apply (sending it there breaks the whole map, measured). Round 2: `parentId` puts the node inside a CONTAINER (site, floor, rack — one parent each; a VLAN is a filter, not a container, because one device sits in several); `collapsed` starts a container or a subtree closed; `pinned` keeps the node where it is; `shape: "cloud"` draws it as a cloud (Internet, public cloud, remote site). */
    nodes: GraphNodeItem[];
    /** {from, to} — not {source, target}. Keeping our own words is what lets the engine be replaced without breaking anyone, the same reason Chart does not expose Recharts types. An edge can attach to ports (`fromPort`, `toPort`), write port names at its ends (`sourceLabel`, `targetLabel`), and say what it is without relying on color: `pattern` (solid, dashed, dotted, double), `weight` (regular, thick, heavy), `mark` in the middle (cross, dot, lock), a `count` (for example the members of a link aggregation) and a `legend` name — the KIND of link (copper, fibre). Its STATE is separate: `status` (`label`, `tone`, and an optional `mark` such as the cross of a down link), the same shape as a node's status badge. The tone colors the line and doubles its thickness (all three weights double together, so speed still reads between colored lines) — a hairline loses its color when the map is zoomed out. The word goes into the legend, so color is never the only signal. Round 2: `priority` decides which label stays when two labels touch (higher wins; on a tie, the earlier edge). */
    edges: GraphEdgeItem[];
    /** Accessible name of the group. */
    label?: string;
    /** Controlled selection. */
    selectedId?: string | null;
    /** Without it nodes are plain text instead of buttons — a control that does nothing does not get drawn. Called with the node id when a node is chosen, and with `null` when the selection is cleared: with a node selected, a click on the empty area of the canvas or Escape inside the map clears it, in both modes (dragging to pan does not). The screen reader hears "No node selected". */
    onSelect?: (id: string | null) => void;
    /** Shows the connection handles. Off by default: a handle hanging off a read-only graph is an affordance lying — it promises a drag that goes nowhere. */
    connectable?: boolean;
    /** Fires when someone draws a new edge. */
    onConnect?: (edge: {
        from: string;
        to: string;
        fromPort?: string;
        toPort?: string;
    }) => void;
    /** Enables dragging and reports where the node landed. Whoever passes x and y back keeps the position; that is what lets a builder store what the person arranged without fighting the automatic layout. */
    onNodeMove?: (id: string, pos: {
        x: number;
        y: number;
    }) => void;
    /** A canvas needs a definite height or it collapses. A CSS length, not a number — check 23. */
    height?: string;
    /** On the canvas wrapper. */
    className?: string;
    /** `vertical` draws top to bottom: edges enter a node from the top and leave from the bottom, and each layer is centered on the widest one, so the root sits in the middle. */
    orientation?: GraphOrientation;
    /** `layered` arranges the graph with elkjs (an optional peer): fewer crossings, balanced children, ports where the node draws them, children INSIDE their container, and right-angle routes with parallel lines kept apart. `tree` is a compact tree and `radial` puts the root in the center with straight lines. They arrive after the first paint; the simple layout stands until then. */
    layout?: GraphLayout;
    /** The node pinned to the first layer in the `layered` layout. */
    rootId?: string;
    /** `step` draws edges at right angles, with the small radius at each bend. In the `layered` layout the route comes from elkjs and keeps parallel lines apart; after a manual arrangement, a line that would cross a node is routed around it by @tisoap/react-flow-smart-edge (an optional peer). Where a line crosses another, the one drawn later jumps over it. */
    edgeShape?: GraphEdgeShape;
    /** Edges between the same two nodes (in either direction) collapse into one line with their count. The count is a button that expands them into separate lines and joins them again; its name says what it does and how many. */
    groupParallel?: boolean;
    /** An overview in the corner, with the visible area marked. It can be dragged and zoomed. */
    minimap?: boolean;
    /** Zoom in, zoom out and fit-to-screen buttons in the corner. */
    controls?: boolean;
    /** A legend built from what is on the canvas, in two parts: the KIND of link (one row per distinct `legend` name, drawn without color) and its STATE (one row per distinct `status.label`, drawn in its tone). Each sample shows what all the lines in its row share — a fibre row stays double even when only some fibre lines are thick. With only one part, it is a single list without titles. */
    legend?: boolean;
    /** The legend gets a Legend button that stays in the bottom-left corner: open, the list rises above it; closed, only the button is left, and the devices in that corner show. The button says whether it is open (`aria-expanded`) and points to the list (`aria-controls`). */
    legendCollapsible?: boolean;
    /** Whether the collapsible legend starts open. Only applies with `legendCollapsible`. */
    defaultLegendOpen?: boolean;
    /** The overview gets an Overview button beside the zoom buttons, at the top. The overview stays in its corner and only shows and hides. Without `controls`, the button stands alone in the top corner. It says whether the overview is shown (`aria-expanded`) and points to it (`aria-controls`). */
    minimapToggle?: boolean;
    /** Whether the overview with a button starts shown. Only applies with `minimapToggle`. */
    defaultMinimapOpen?: boolean;
    /** Centres the canvas on this node and marks it — the 'go to' of a search. The mark is the brand border, not the keyboard focus ring. */
    focusId?: string | null;
    /** Lights a path and dims everything else. Edges are matched by their `id`; without edge ids, an edge stays lit when both its ends are lit. */
    highlight?: {
        nodes?: string[];
        edges?: string[];
    } | null;
    /** With a selected node, lights it, its neighbours and the edges between them, and dims the rest. */
    highlightNeighbors?: boolean;
    /** Hides these nodes and their edges WITHOUT re-running the layout: everything else stays exactly where it was. Filtering a map should not reshuffle it. */
    hiddenIds?: string[];
    /** The pointer entered a node (its id) or left it (null) — for a summary card. */
    onNodeHover?: (id: string | null) => void;
    /** Right click on a node, with the point on the screen — for a ContextMenu. The browser's own menu does not open. */
    onNodeContextMenu?: (id: string, point: {
        x: number;
        y: number;
    }) => void;
    /** A click on an edge, or Enter on a focused edge. With it, edges show the pointer and take the Tab; without it they do neither, because nothing would answer. */
    onEdgeSelect?: (id: string) => void;
    /** The text of the nodes and edge labels, independent of zoom. `lg` grows the node box in the same proportion, so names do not cut sooner. */
    textSize?: "md" | "lg";
    /** Edges, labels and node borders in the text color, and the base line thickness doubles. Every weight and pattern is a multiple of the base, so they all follow. */
    highContrast?: boolean;
    /** Commands for the app: fitView(), zoomIn(), zoomOut(), focus(id), toDrawio() (a draw.io file with the current positions), toPng() and toSvg() (a data: URL; they need modern-screenshot). Round 2: undo(), redo(), align(edge), distribute(axis), relayout() and getLayout(). */
    apiRef?: React.Ref<DependencyGraphApi>;
    /** The ARRANGE mode: dragging on empty canvas draws a lasso; Shift, Ctrl or Cmd add to the selection; dragging moves every selected node; a toolbar aligns, distributes, pins, rearranges, undoes and redoes; arrow keys move the selection (with Shift, four steps); Ctrl+Z, Ctrl+Shift+Z or Ctrl+Y, and Ctrl+A. The canvas pans with the middle or right button, or Space + drag. Off, it is the read-only map. */
    editable?: boolean;
    /** The snapping grid of the arrange mode (16 px, `--space-4`), drawn as the background dots. */
    grid?: boolean;
    /** The arrangement changed — a drag, align, distribute, pin, rearrange, undo or redo. It carries every node's position and the pinned ids; storing it is the app's job. Whoever passes the positions back as x/y keeps them. */
    onLayoutChange?: (layout: GraphLayoutChange) => void;
    /** The selection of the arrange mode. With exactly one node selected, `onSelect` is called too. */
    onSelectionChange?: (ids: string[]) => void;
    /** Nodes with a subtree get the button to close and open it. A node's subtree is what can only be reached THROUGH it — with a redundant cable, an access switch does not vanish with one of its two cores. Containers always have the button. */
    collapsible?: boolean;
    /** A container or a subtree opened or closed. */
    onCollapseChange?: (id: string, collapsed: boolean) => void;
    /** Renders only what is on screen — for a very large map. */
    visibleOnly?: boolean;
    /** A worker that runs elkjs off the main thread. The app provides it because each bundler creates workers its own way, and copying elkjs's worker into this package would redistribute it; the README has the recipe. */
    layoutWorker?: () => Worker;
}
/** Who depends on whom, on a canvas you can pan, zoom and build on. */
export declare function DependencyGraph({ nodes, edges, label, selectedId, onSelect, connectable, onConnect, onNodeMove, height, className, orientation, layout, rootId, edgeShape, groupParallel, minimap, controls, legend, legendCollapsible, defaultLegendOpen, minimapToggle, defaultMinimapOpen, focusId, highlight, highlightNeighbors, hiddenIds, onNodeHover, onNodeContextMenu, onEdgeSelect, textSize, highContrast, apiRef, editable, grid, onLayoutChange, onSelectionChange, collapsible, onCollapseChange, visibleOnly, layoutWorker, style, onKeyDown, ...props }: DependencyGraphProps): React.JSX.Element;
