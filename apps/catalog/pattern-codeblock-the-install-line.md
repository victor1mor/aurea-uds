# The install line

The shortest useful block: one command, one button. `copyable` is what makes it a block instead of a paragraph — a reader who has to select the text by hand will select the prompt with it.

## Usage

```tsx
import {CodeBlock} from "@aurea-uds/react";
```

```tsx
import {CodeBlock} from "@aurea-uds/react";

export function Example() {
  return <CodeBlock language="bash" copyable>pnpm add @aurea-uds/react @aurea-uds/core</CodeBlock>;
}
```
