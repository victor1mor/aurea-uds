# useToast

Raise a transient notification from anywhere inside AureaProvider.

## Usage

```tsx
import {useToast} from "@aurea-uds/react";
```

```tsx
import {Button, Cluster, useToast} from "@aurea-uds/react";

export function Example() {
  const toast = useToast();
  // Stands for your own request.
  const send = () => new Promise<void>((done) => setTimeout(done, 1500));

  return (
    <Cluster>
      <Button onPress={() => toast.add({title: "Saved", type: "success"})}>Save</Button>
      <Button variant="secondary" onPress={() => toast.add({title: "Conversation deleted",
        actionProps: {children: "Undo", onClick: () => toast.add({title: "Restored"})}})}>
        Delete
      </Button>
      <Button variant="secondary" onPress={() => toast.promise(send(),
        {loading: "Sending…", success: "Sent", error: "Could not send"})}>
        Send
      </Button>
    </Cluster>
  );
}
```
