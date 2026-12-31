# Files · cloud

Browse, transfer and restore files with verifiable integrity.

## Usage

```tsx
import {Avatar, Button, Card, Code, DataList, FileInput, Heading, Icon, Progress, Separator, Status, Text, TreeView} from "@aurea-uds/react";
import {DataGrid} from "@aurea-uds/react/data-grid";
```

```tsx
import {useMemo, useState} from "react";
import {Button, Card, Code, DataList, FileInput, Heading, Progress, Separator, Status, TreeView} from "@aurea-uds/react";
import {DataGrid} from "@aurea-uds/react/data-grid";

type FileRow = {id: string; folder: string; name: string; size?: string; state: "verified" | "transferring" | "paused" | "uploaded"; sum?: string; progress?: number};

const variant = {verified: "success", transferring: "info", paused: "warning", uploaded: "neutral"} as const;
const label = {verified: "Verified", transferring: "Transferring", paused: "Paused", uploaded: "Not verified"};

export function Files({folders, initialFiles, put}) {
  const [folder, setFolder] = useState(folders[0].id);
  const [files, setFiles] = useState<FileRow[]>(initialFiles);
  const [selected, setSelected] = useState<string | null>(null);
  const inFolder = files.filter(f => f.folder === folder);
  const file = files.find(f => f.id === selected);

  // Columns are built once: a cell is mounted as a component, so a new function would drop the focused button.
  // What changes between renders goes on the row.
  const columns = useMemo(() => [
    {accessorKey: "name", header: "Name", cell: ({row}) => (
      <Button variant="link" aria-pressed={row.original.selected} onPress={() => setSelected(row.original.id)}>{row.original.name}</Button>
    )},
    {accessorKey: "size", header: "Size"},
    {accessorKey: "state", header: "State", cell: ({row}) => <Status variant={variant[row.original.state]}>{label[row.original.state]}</Status>},
  ], []);

  return (
    <Card>
      <header><Heading level={3}>{folder}</Heading> <Status variant="success">All synced</Status></header>
      <Separator />

      <DataGrid label="Files" fit data={inFolder.map(f => ({...f, selected: f.id === selected}))} getRowId={f => f.id}
        columns={columns} />
      <Card variant="outline">
        <FileInput label="Add files" multiple maxSize={10_000_000}
          upload={async (f, {onProgress, signal}) => {
            await put(f, {onProgress, signal});
            setFiles(all => [...all, {id: crypto.randomUUID(), folder, name: f.name, state: "uploaded"}]);
          }} />
      </Card>

      <div>
        <TreeView label="Folders" items={folders} selectedId={folder} onSelect={n => setFolder(n.id)} />
        {file && <DataList items={[{term: "Size", value: file.size}, {term: "Checksum", value: <Code>{file.sum}</Code>}]} />}
        {file?.state === "transferring" && <Progress value={file.progress} label="Transferring" showLabel />}
      </div>
    </Card>
  );
}
```
