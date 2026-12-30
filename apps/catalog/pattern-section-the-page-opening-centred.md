# The page opening, centered

align="center" puts everything on the middle line, with the image (if any) under the text. What comes inside the Section goes after the buttons: a short note, a link.

## Usage

```tsx
import {Badge, Button, Section} from "@aurea-uds/react";
```

```tsx
import {Badge, Button, Link, Section} from "@aurea-uds/react";

export function Example() {
  return (
    <Section
      variant="hero"
      align="center"
      eyebrow={<Badge tone="primary" emphasis="flat">Version 2.0 is out</Badge>}
      title="One design system. Web and native."
      description="The same look on both sides, with contrast you can measure."
      actions={<>
        <Button variant="primary" href="/start">Get started</Button>
        <Button variant="outline" href="/components">View components</Button>
      </>}
    >
      <Link href="/github">Open source on GitHub</Link>
    </Section>
  );
}
```
