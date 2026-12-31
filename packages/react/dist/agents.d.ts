import React, { type HTMLAttributes, type OlHTMLAttributes, type ReactNode, type RefAttributes } from "react";
import { type IconName } from "./system.js";
export type AgentState = "idle" | "thinking" | "running" | "paused" | "error" | "completed";
/** The state of an agent, in one fixed vocabulary. */
export declare function AgentStatus({ state, label, className, ref, ...props }: HTMLAttributes<HTMLSpanElement> & RefAttributes<HTMLSpanElement> & {
    /** Six states. Each maps to a Status variant instead of a loose color: writing `text-yellow-500` inside the component would fix the color there, and color inside a component is what this design system forbids. */
    state?: AgentState;
    /** Overrides the built-in wording. The default is translated; replace it when your domain calls the state something else. */
    label?: ReactNode;
}): React.JSX.Element;
export interface AgentCapability {
    name: string;
    description?: string;
    icon?: IconName;
}
/** Who an agent is, what state it is in, and what it can do. */
export declare function AgentCard({ name, description, avatarSrc, model, state, capabilities, actions, className, ...props }: HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement> & {
    /** Required. Also feeds the avatar fallback, so a card never shows an empty circle. */
    name: string;
    /** One line about what the agent is for. */
    description?: ReactNode;
    /** Optional portrait; without it the initials stand in. */
    avatarSrc?: string;
    /** Which model is behind it, shown as secondary text. A string and not an enum: the list changes faster than this library ships. */
    model?: string;
    /** Renders an AgentStatus in the header. Omit it and the header simply has no state. */
    state?: AgentState;
    /** What the agent can do, as pills. `description` becomes the tooltip; the icon is optional. */
    capabilities?: AgentCapability[];
    /** Your buttons, in the footer. Dispatching actions by STRING (`onAction(action: string)`) would trade the compiler for a verbal agreement — here whoever builds the button already knows what it does. */
    actions?: ReactNode;
}): React.JSX.Element;
/** The detail of one agent: configuration, tools, instructions. */
export declare function AgentInspector({ title, sections, children, className, ...props }: HTMLAttributes<HTMLElement> & RefAttributes<HTMLElement> & {
    /** Names the panel, and names the region for a screen reader when it is a string. */
    title: ReactNode;
    /** Labelled groups of term and value, each one a DataList, using the component that already exists here. */
    sections?: Array<{
        label: string;
        items: Array<{
            term: string;
            value: ReactNode;
        }>;
    }>;
}): React.JSX.Element;
export interface InvocationStep {
    id: string;
    label: string;
    detail?: string;
    state?: "pending" | "running" | "done" | "error";
    content?: ReactNode;
}
/** One execution: what was asked, the steps, what came out. */
export declare function InvocationPanel({ title, input, steps, output, running, className, ref, ...props }: HTMLAttributes<HTMLElement> & RefAttributes<HTMLElement> & {
    /** Names the panel, and names the region for a screen reader when it is a string. */
    title?: ReactNode;
    /** What was asked. Yours to format — a prompt, a form, a payload. */
    input?: ReactNode;
    /** What happened in between. A step with `content` becomes a native <details>: folding is platform behavior, with keyboard and ARIA already in it, so no extra component is needed. A step's state is pending, running, done (the default) or error; pending is a step that has not started, with its text dimmed (--muted-foreground). */
    steps?: InvocationStep[];
    /** What came out. */
    output?: ReactNode;
    /** Marks `aria-busy` on the whole region. Animating the label with a shimmer instead would be decoration a screen reader cannot reach and that reduced-motion would have to undo. */
    running?: boolean;
}): React.JSX.Element;
export type TaskState = "queued" | "running" | "completed" | "failed" | "blocked" | "paused";
export type TaskPriority = "low" | "medium" | "high";
export interface QueueTask {
    id: string;
    title: string;
    description?: string;
    state: TaskState;
    priority?: TaskPriority;
    progress?: number;
}
/** The work queue: what is waiting, what is running, what failed. */
export declare function TaskQueue({ tasks, label, onRetry, className, ref, ...props }: OlHTMLAttributes<HTMLOListElement> & RefAttributes<HTMLOListElement> & {
    /** The queue. Six states and three priority steps. A task elsewhere often carries 15 fields, and five of them belong to OTHER components in this same family — token and cost are ModelUsage and CostMeter, checkpoints are TraceTimeline, assignee is AgentCard. Absorbing them here would make the queue answer for four contracts and none of them properly. */
    tasks: QueueTask[];
    /** Accessible name of the list. */
    label?: string;
    /** Shows a retry button on failed tasks only. Without it a failure is reported and cannot be acted on. */
    onRetry?: (task: QueueTask) => void;
}): React.JSX.Element;
export type RiskLevel = "low" | "medium" | "high";
/** The gate: what is about to happen, and a person's decision. */
export declare function HumanApproval({ title, description, details, risk, reasoning, deadline, decision, onApprove, onDeny, className, ref, ...props }: HTMLAttributes<HTMLElement> & RefAttributes<HTMLElement> & {
    /** What is being asked for. Names the region for a screen reader when it is a string. */
    title: ReactNode;
    /** What will happen if this is approved, in plain words. */
    description?: ReactNode;
    /** The exact parameters, as a DataList and not as prose: whoever approves needs to read what will actually run, and a paragraph hides a file path in the middle of a sentence. */
    details?: Array<{
        term: string;
        value: ReactNode;
    }>;
    /** Three steps. */
    risk?: RiskLevel;
    /** Why the agent wants this. */
    reasoning?: ReactNode;
    /** When the decision is due. Shown as text — expiry is yours to enforce, because only you know what happens when it lapses. */
    deadline?: ReactNode;
    /** Once decided, the pair of buttons becomes the RESULT instead of disappearing. Disappearing erases the trace of what the person chose, and that is the difference between a record and a tidy screen. */
    decision?: "approved" | "denied";
    /** Fires on approve. */
    onApprove?: () => void;
    /** Fires on deny. Deny comes FIRST in reading and tab order: the destructive action should not be the first to take focus nor the easiest to hit without reading. */
    onDeny?: () => void;
}): React.JSX.Element;
export type PermissionLevel = "ask" | "always" | "never";
export interface ToolPermissionEntry {
    id: string;
    name: string;
    description?: string;
    scope?: string;
    permission: PermissionLevel;
}
/** What each tool may do, without asking again. */
export declare function ToolPermission({ tools, onChange, label, className, ...props }: HTMLAttributes<HTMLElement> & RefAttributes<HTMLElement> & {
    /** One row per tool. `scope` sits NEXT TO the name, never hidden: "read" and "read /etc" are different permissions, and granting the second thinking it is the first is the defect this component exists to prevent. */
    tools: ToolPermissionEntry[];
    /** Fires when a permission changes. The three-way choice is a SegmentedControl, so arrows move AND select, with Home and End — writing three toggle buttons here would redo by hand a pattern that was rejected. */
    onChange?: (id: string, permission: PermissionLevel) => void;
    /** Accessible name of the region. */
    label?: string;
}): React.JSX.Element;
export type EventSeverity = "info" | "success" | "warning" | "danger";
export interface StreamEvent {
    id: string;
    title: ReactNode;
    time?: ReactNode;
    tone?: EventSeverity;
    /** @deprecated use `tone`. Still works, as an alias; with both, `tone` wins. */
    severity?: EventSeverity;
    detail?: ReactNode;
    group?: string;
    unread?: boolean;
}
/** What happened, in order, live. */
export declare function EventStream({ events, label, follow, pendingCount, onShowPending, className, ref, ...props }: HTMLAttributes<HTMLElement> & RefAttributes<HTMLElement> & {
    /** Consecutive events sharing a `group` are rendered under one heading. This is NOT LogStream, and the difference is the ROLE, not the look: `role="log"` is for text output that piles up; an event has structure — title, time, severity — so it is `role="feed"`. An event may be unread: a dot in the brand color at the end of the row, and "Unread" for screen readers. When two or more stop being unread at once (mark all as read), a hairline sweeps down the list and each dot lets go as it passes. */
    events: StreamEvent[];
    /** Accessible name of the feed. */
    label?: string;
    /** Scrolls to the newest event — only the nearest box that scrolls, never the page around it (the page itself only when there is no such box). Opt-in, and deliberately so: without it whoever is reading the top misses what arrives, but WITH it and no control, whoever is reading the middle gets dragged down. */
    follow?: boolean;
    /** How many new events wait behind a button above the list (the app holds them). The button opens its own row when it appears, so no event is covered; the count rolls. */
    pendingCount?: number;
    /** The new-events button was pressed: the app puts the waiting events at the top, and they slide in. */
    onShowPending?: () => void;
}): React.JSX.Element;
export interface TraceSpan {
    id: string;
    label: ReactNode;
    start: number;
    end: number;
    kind?: string;
    depth?: number;
    error?: boolean;
    active?: boolean;
}
/** How long each step took, as a waterfall. */
export declare function TraceTimeline({ spans, label, connectors, className, ref, ...props }: OlHTMLAttributes<HTMLOListElement> & RefAttributes<HTMLOListElement> & {
    /** Each bar is offset by (start-min)/(max-min) and sized by (end-start)/(max-min) — the usual maths of a waterfall. This is NOT the Timeline component: that one is a column of moments, this is a waterfall of DURATIONS, where position and width are the data. `depth` indents to show who called whom. `kind` is TEXT: painting each span category would take eleven colors, and color-per-category on a locked palette is unreadable for anyone who does not separate them. A span may be active (still running): the bar's leading edge is square and shines; when it ends, the corner rounds off on the smooth spring. */
    spans: TraceSpan[];
    /** Accessible name of the list. */
    label?: string;
    /** Links each nested span (depth > 0) to the span it came from, by a line from the parent's track down to where its bar starts. The connector of a span that arrives draws in from the top. */
    connectors?: boolean;
}): React.JSX.Element;
export type HealthState = "operational" | "degraded" | "down" | "maintenance" | "unknown";
export interface HealthEntry {
    id: string;
    name: ReactNode;
    state: HealthState;
    detail?: ReactNode;
    latency?: number[];
}
/** What is up, in a grid. */
export declare function HealthMatrix({ entries, label, selectedId, onSelect, className, ref, ...props }: Omit<HTMLAttributes<HTMLUListElement>, "onSelect"> & RefAttributes<HTMLUListElement> & {
    /** Five states, the standard status-page vocabulary: operational, degraded, down, maintenance, unknown. Each cell carries a Status, so the state is a word and not only a color. An entry may carry latency, the recent response times, oldest first. */
    entries: HealthEntry[];
    /** Accessible name of the grid. */
    label?: string;
    /** The selected component: its cell is tinted with the brand, and the highlight glides to the next one selected. If the entry has latency, its latency line shows under the grid and morphs between components. */
    selectedId?: string;
    /** Each cell becomes a toggle button (aria-pressed) that selects the component. */
    onSelect?: (id: string) => void;
}): React.JSX.Element;
export type UsageMetric = "tokens" | "cost" | "requests";
export interface ModelUsageEntry {
    id: string;
    model: string;
    provider?: string;
    tokens?: number;
    cost?: number;
    requests?: number;
}
/** Consumption split by model: which one took how much. */
export declare function ModelUsage({ entries, metric, label, currency, locale, className, ...props }: HTMLAttributes<HTMLElement> & RefAttributes<HTMLElement> & {
    /** One row per model: model, optional provider, and the three measures (tokens, cost, requests). Rows are sorted descending by the active metric, on a copy — the caller's array is not mutated. */
    entries: ModelUsageEntry[];
    /** Which measure the bars compare. It is one prop and not four tabs: here the data arrives ready and the dimension is a prop. */
    metric?: UsageMetric;
    /** Accessible name of the region. */
    label?: string;
    /** ISO currency code, used only when metric is "cost". */
    currency?: string;
    /** Passed to Intl.NumberFormat. The default is fixed on purpose: a locale read from the environment would make the rendered text differ between a developer machine and CI, and the catalogue is rendered ahead of time. */
    locale?: string;
}): React.JSX.Element;
export interface CostSegment {
    id: string;
    label: ReactNode;
    amount: number;
}
export type CostState = "under" | "near" | "over";
/** Spend against a ceiling, with the soft and hard limits kept apart. */
export declare function CostMeter({ spent, limit, softLimit, currency, locale, period, segments, segmentsLayout, label, history, className, ...props }: HTMLAttributes<HTMLElement> & RefAttributes<HTMLElement> & {
    /** Amount spent in the period. Costs below one cent are printed with up to six decimals: two fixed decimals, the usual formatter, would print "$0.00" for a real spend of $0.004 and blank out the number in the very component built to watch it. */
    spent: number;
    /** The hard ceiling — the one that blocks. Without it there is no meter and no bar, only the amount. Measured from LiteLLM, the 2026 market standard for LLM cost control. */
    limit?: number;
    /** The threshold that only warns. Absent, there is no warning state: deriving one at 80% of the limit would be an invented number, and an alert firing at a threshold nobody configured is noise wearing the clothes of a policy. Crossing it does NOT repaint the bar — measured: in the dark theme --warning-400 IS the brand yellow, the same value as --primary, so a warning bar would be indistinguishable from a normal one. The soft limit speaks in words, through the Alert; color is kept for the hard limit, where red separates in both themes. */
    softLimit?: number;
    /** ISO currency code. */
    currency?: string;
    /** Passed to Intl.NumberFormat. Fixed by default for the same reason as in ModelUsage: deterministic output across machines. */
    locale?: string;
    /** What the amount refers to, shown beside it: "This month", "Last 24h". */
    period?: ReactNode;
    /** Optional breakdown of the amount — input, output, cache — rendered as a DataList. */
    segments?: CostSegment[];
    /** Accessible name of the region and of the meter. */
    label?: string;
    /** How the segments show. list is the DataList. bars gives each segment a bar (the largest segment fills its bar; the others in proportion to it), and the bars fill one after another when the meter appears. The amount stays written beside each one. With reduced motion, they appear full. */
    segmentsLayout?: "list" | "bars";
    /** The CUMULATIVE spend over the period, from the start until now. It becomes the spend line under the number (with limit, the height is the share of it). The line draws in when it appears, and only the new stretch draws when a point arrives. */
    history?: number[];
}): React.JSX.Element;
export type MemoryScope = "episodic" | "semantic" | "procedural";
export type MemoryOperation = "added" | "updated" | "recalled" | "forgotten";
export interface MemoryRecord {
    id: string;
    content: ReactNode;
    scope: MemoryScope;
    operation: MemoryOperation;
    time?: ReactNode;
    source?: ReactNode;
    details?: Array<{
        term: string;
        value: ReactNode;
    }>;
}
/** What the agent stored, recalled or forgot — and where it came from. */
export declare function MemoryLedger({ records, label, enterFrom, className, ref, ...props }: OlHTMLAttributes<HTMLOListElement> & RefAttributes<HTMLOListElement> & {
    /** One entry per posting, not per memory. A ledger is append-only: "forgotten" does not drop the row, it records the forgetting — and that row is exactly what you go looking for when an agent stops knowing something. */
    records: MemoryRecord[];
    /** Accessible name of the list. */
    label?: string;
    /** The element a new memory comes from (the field where it was written). The new row glides from there to its place while its slot opens. */
    enterFrom?: React.RefObject<HTMLElement | null>;
}): React.JSX.Element;
export type MessageKind = "request" | "response" | "handoff" | "broadcast" | "error";
export interface AgentMessage {
    id: string;
    from: string;
    to?: string;
    body: ReactNode;
    time?: ReactNode;
    kind?: MessageKind;
    reason?: ReactNode;
    details?: Array<{
        term: string;
        value: ReactNode;
    }>;
}
/** A message from one agent to another, where the direction is the data. */
export declare function InterAgentMessage({ messages, label, className, ...props }: OlHTMLAttributes<HTMLOListElement> & RefAttributes<HTMLOListElement> & {
    /** Each entry carries from, to, body and an optional kind. Not MessageList: that one is a conversation with a person; here the handoff between two agents is what you are reading, and a list with two authors cannot say who delivered what to whom. */
    messages: AgentMessage[];
    /** Accessible name of the list. */
    label?: string;
}): React.JSX.Element;
/** A rule that runs on its own: when this, then that — and a switch. */
export declare function AutomationCard({ name, description, trigger, action, enabled, onToggle, lastRun, lastResult, details, actions, className, ...props }: Omit<HTMLAttributes<HTMLElement>, "onToggle"> & RefAttributes<HTMLElement> & {
    /** What the rule is called. */
    name: ReactNode;
    /** One line under the name, saying what the automation does. It is separate from name so the card can lay the two out on its own grid. */
    description?: ReactNode;
    /** The WHEN. Rendered as the term/value pair the house already uses, not as prose: whoever reads this needs to find the condition without scanning a paragraph. */
    trigger: ReactNode;
    /** The THEN. A rule is a condition and a consequence — that pair is what separates this card from AgentCard, which is identity, and from TaskQueue, which is queued work. */
    action: ReactNode;
    /** Whether the rule is live. A disabled rule does not disappear and does not change color: it recedes. Hiding it would hide the very rule someone is looking for in order to switch it back on. */
    enabled?: boolean;
    /** Without it there is no switch — a read-only card stays read-only instead of showing a control that does nothing. */
    onToggle?: (enabled: boolean) => void;
    /** When it last fired. */
    lastRun?: ReactNode;
    /** How it went, as a Status — so the outcome is a word and not only a color. */
    lastResult?: "success" | "failure";
    /** Extra rows appended after WHEN and THEN in the same list. */
    details?: Array<{
        term: string;
        value: ReactNode;
    }>;
    /** Buttons for the footer. They enter as nodes, so whoever builds the button knows what it does: dispatching by string would trade the compiler for a verbal agreement. */
    actions?: ReactNode;
}): React.JSX.Element;
