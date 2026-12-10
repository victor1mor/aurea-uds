# TreeView

Hierarchical, expandable tree of items.

## Usage

```tsx
import {TreeView} from "@aurea-uds/react";
```

```tsx
import {TreeView} from "@aurea-uds/react";

export function Example() {
  return (
    <TreeView
      label="Files"
      defaultExpandedIds={["src"]}
      onSelect={node => open(node.id)}
      items={[
        {id: "src", label: "src", children: [
          {id: "index", label: "index.tsx"},
          {id: "tokens", label: "tokens.css"},
        ]},
        {id: "readme", label: "README.md"},
      ]}
    />
  );
}
```

## Examples

### Disabled item

disabled on a node dims it, shows the not-allowed cursor and leaves it grey under the mouse; it cannot be selected, opened or closed. The arrows still reach it (aria-disabled), like the unavailable row of NavList and the disabled tab, so keyboard users know it is there.

```tsx
import {TreeView} from "@aurea-uds/react";

export function Example() {
  return (
    <TreeView
      label="Project files"
      defaultExpandedIds={["src"]}
      items={[
        {id: "src", label: "src", children: [
          {id: "index", label: "index.tsx"},
          {id: "secrets", label: "secrets.env", disabled: true},
        ]},
        {id: "build", label: "build", disabled: true, children: [{id: "out", label: "out.js"}]},
        {id: "readme", label: "README.md"},
      ]}
    />
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `TreeNode[]` | — | The tree: {id, label, icon?, children?, hasChildren?}. Nesting is by containment — the group lives inside its treeitem, with no aria-owns to keep in sync. `hasChildren: true` makes a node openable before its children exist (one of the references calls it hasChildItems); the children arrive later through `items`. A node with disabled is dimmed, shows the not-allowed cursor and stays grey under the mouse; it cannot be selected, opened or closed. The arrows still reach it (aria-disabled on the treeitem). |
| `defaultExpandedIds` | `string[]` | — | Which nodes start open. Only the initial value: after that the tree owns its own expansion. |
| `onSelect` | `(node: TreeNode) => void` | — | The whole node, not just the id — you rarely want only the id. |
| `onExpand` | `(node: TreeNode) => void \| Promise<unknown>` | — | Called every time a node opens (never when it closes). If it returns a promise and the node has no children yet, the node shows the spinner where the caret was and is aria-busy until the promise settles. A rejected promise closes the node again, so opening it retries. |
| `selectedId` | `string \| null` | — | Controls which node is selected, as in DependencyGraph. `null` means none. Without it the tree keeps the selection itself, as before. |
| `label` | `string` | "Tree" | Accessible name of the root. |
| `className` | `string` | — | On the root <ul>, which is the element with role="tree". |
