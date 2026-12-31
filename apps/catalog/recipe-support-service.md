# Support · service

Inbox, case history, SLA and escalation: the identity of the case and the channel stays visible and escalating records a reason and an owner.

## Usage

```tsx
import {Avatar, Badge, Button, Card, Code, Heading, Icon, MessageComposer, MessageList, SegmentedControl, Separator, Status, Text} from "@aurea-uds/react";
import {DataGrid} from "@aurea-uds/react/data-grid";
```

```tsx
import {useMemo, useState} from "react";
import {Badge, Button, Card, Heading, MessageComposer, MessageList, SegmentedControl, Separator, Status, Text,
  type BadgeVariant} from "@aurea-uds/react";
import {DataGrid} from "@aurea-uds/react/data-grid";

type Case = {id: string; subject: string; customer: string; sla: string; tone: BadgeVariant; state: "open" | "waiting" | "escalated" | "resolved"};

const variant = {open: "busy", waiting: "away", escalated: "danger", resolved: "success"} as const;
const label = {open: "With support", waiting: "Waiting on customer", escalated: "Escalated", resolved: "Resolved"};

export function Inbox({initialCases, initialThreads}) {
  const [cases, setCases] = useState<Case[]>(initialCases);
  const [threads, setThreads] = useState(initialThreads);
  const [openId, setOpenId] = useState(initialCases[0].id);
  const [queue, setQueue] = useState("All");
  const current = cases.find(c => c.id === openId) ?? cases[0];
  const setState = (id, state) => setCases(cs => cs.map(c => c.id === id ? {...c, state} : c));
  const reply = (id, body) => {
    setThreads(t => ({...t, [id]: [...t[id], {id: crypto.randomUUID(), author: "You", direction: "outgoing", body}]}));
    setState(id, "waiting");
  };

  // Columns are built once: a cell is mounted as a component, so a new function would drop the focused button.
  // What changes between renders goes on the row.
  const columns = useMemo(() => [
    {accessorKey: "subject", header: "Case", cell: ({row}) => (
      <Button variant="link" aria-pressed={row.original.open} onPress={() => setOpenId(row.original.id)}>{row.original.subject}</Button>
    )},
    {accessorKey: "sla", header: "SLA", cell: ({row}) => <Badge tone={row.original.tone}>{row.original.sla}</Badge>},
    {accessorKey: "state", header: "State", cell: ({row}) => <Status variant={variant[row.original.state]}>{label[row.original.state]}</Status>},
  ], []);

  return (
    <Card>
      <header><Heading level={3}>Inbox</Heading> <Status variant="warning">3 open</Status></header>
      <Separator />
      <SegmentedControl label="Queue" value={queue} onChange={setQueue} items={[{value: "All", label: "All"}, {value: "Open", label: "Open"}]} />
      <DataGrid
        label="Cases" data={cases.map(c => ({...c, open: c.id === openId}))} getRowId={c => c.id} filterable
        columns={columns}
      />
      <Card variant="outline">
        <MessageList label={`Case ${current.id}`} messages={threads[current.id]} />
        <MessageComposer label={`Reply to ${current.customer}`} onSend={text => reply(current.id, text)} />
        <Button variant="danger-ghost" onPress={() => setState(current.id, "escalated")}>Escalate</Button>
        <Button appearance="soft" tone="brand" leadingIcon="check" onPress={() => setState(current.id, "resolved")}>Resolve</Button>
      </Card>
    </Card>
  );
}
```
