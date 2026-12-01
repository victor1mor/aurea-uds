# Skeleton

Placeholder shown while content loads.

## Usage

```tsx
import {Skeleton} from "@aurea-uds/react";
```

```tsx
<Skeleton style={{height: "0.875rem", width: "70%"}} />
<Skeleton style={{height: "0.875rem", width: "90%"}} />
```

## Examples

### Animation

pulse breathes while loading; none stays still — and with reduced motion, pulse stays still too.

```tsx
<Skeleton style={{height: "0.875rem", width: "70%"}} animation="pulse" />
<Skeleton style={{height: "0.875rem", width: "70%"}} animation="none" />
```

### Size and corner as props

width, height and radius size the box without writing style — the numbers are pixels, and the corner also takes the name of an Aurea corner (control, the capsule; card). The same prop as the native package.

```tsx
<Skeleton width={48} height={48} radius="control" />
<Skeleton width="60%" height={14} />
<Skeleton height={96} radius="card" />
```

### The real content takes its place

isLoading={false} swaps the box for the children, in the same place. The same prop as the native package.

```tsx
<Skeleton isLoading={loading} width="60%" height={14}>
  <p>Twelve new messages since yesterday.</p>
</Skeleton>
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `animation` | `"pulse" \| "none"` | "pulse" | the reference library's pulse, or none. Its shimmer is a gradient, which Aurea does not have. With reduced motion requested by the system, it never pulses. |
| `className` | `string` | — | Where the shape comes from. There is no size prop on purpose: a skeleton stands in for one specific piece of content, and only the page knows how big that is. |
| `style` | `CSSProperties` | — | The usual way to give it width and height for a one-off. Every other div attribute passes through as well. |
| `width` | `number \| `${number}%`` | — | The width of the box, in pixels or as a percentage. Without it, the available width. The same prop as the native package. |
| `height` | `number` | — | The height of the box, in pixels. Without it, one line of text. The same prop as the native package. |
| `radius` | `number \| "control" \| "card"` | — | The corner of the box: pixels, or the name of an Aurea corner — control (the capsule) or card. Without it, the small corner. |
| `isLoading` | `boolean` | true | false swaps the box for the real content (children). The box and the content take turns in the same place. The same prop as the native package. |
