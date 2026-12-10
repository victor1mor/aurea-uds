# Developer tools

Dev IDE/platform: workspace, files, editor, terminal, tests, builds and artifacts. Every output correlates; a dangerous command shows its scope.

## Usage

```tsx
import {Avatar, Button, Card, Code, CodeBlock, DataList, Heading, Icon, LogStream, Separator, Status, Text, TreeView} from "@aurea-uds/react";
import {CodeEditor} from "@aurea-uds/react/code-editor";
```

```tsx
import {useState} from "react";
import {Button, Card, CodeBlock, DataList, Heading, LogStream, Separator, Status, TreeView} from "@aurea-uds/react";
import {CodeEditor} from "@aurea-uds/react/code-editor";

type LogLine = {time?: string; level?: string; text: string};

export function Workbench({files, tree, runTests}) {
  const [open, setOpen] = useState(Object.keys(files)[0]);
  const [editing, setEditing] = useState(false);
  const [lines, setLines] = useState<LogLine[]>([]);

  return (
    <Card>
      <header>
        <Heading level={3}>{open}</Heading> <Status variant={editing ? "warning" : "success"}>{editing ? "Editing" : "Saved"}</Status>
        <Button variant="secondary" onClick={() => setEditing(e => !e)}>{editing ? "Done" : "Edit"}</Button>
        <Button variant="primary" leadingIcon="play" onClick={async () => { const next = await runTests(); setLines(l => [...l, ...next]); }}>Run tests</Button>
      </header>
      <Separator />

      <Card variant="inset">
        {editing
          ? <CodeEditor key={open} defaultValue={files[open]} ariaLabel={`Edit ${open}`} />
          : <CodeBlock key={open} filename={open} copyable lineNumbers>{files[open]}</CodeBlock>}
      </Card>
      <Card variant="outline"><LogStream lines={lines} /></Card>

      <div>
        <TreeView label="Files" items={tree} selectedId={open} onSelect={node => files[node.id] && setOpen(node.id)} />
        <DataList items={[{term: "Lines", value: files[open].split("\n").length}]} />
      </div>
    </Card>
  );
}
```
