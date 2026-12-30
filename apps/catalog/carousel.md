# Carousel

Slides that snap, with arrows and dots. The scroll container is the engine.

## Usage

```tsx
import {Carousel} from "@aurea-uds/react";
```

```tsx
import {type CSSProperties} from "react";
import {Card, Carousel} from "@aurea-uds/react";

export function Example() {
  return (
    <Carousel label="Product photos" style={{"--carousel-slide": "50%"} as CSSProperties}>
      <Card>Front</Card>
      <Card>Back</Card>
      <Card>In use</Card>
      <Card>Packaging</Card>
    </Carousel>
  );
}
```

## Examples

### Rotation

autoplay moves to the next slide on its own — true is 6 s a slide, a number is the milliseconds. The current dot drains with the time left. It stops under the pointer, with the keyboard on the dots, off screen and with the Pause button. With reduced motion it does not rotate.

```tsx
import {Card, Carousel} from "@aurea-uds/react";

export function Example() {
  return (
    <Carousel label="Product photos" autoplay={5000}>
      <Card>Front</Card>
      <Card>Back</Card>
      <Card>In use</Card>
    </Carousel>
  );
}
```

### Without arrows or dots

controls={false} takes the arrows away and indicators={false} the dots: the slides still scroll with a swipe, the wheel and the arrow keys on the track. autoplay rotates every 6 s — only while the dots are there, because the pause lives beside them. Try each switch.

```tsx
import {useState} from "react";
import {Card, Carousel, Switch} from "@aurea-uds/react";

export function Example() {
  const [arrows, setArrows] = useState(false);
  const [dots, setDots] = useState(false);
  const [rotating, setRotating] = useState(false);

  return (
    <>
      <Carousel label="Product photos, swipe" controls={arrows} indicators={dots} autoplay={rotating}>
        <Card>Front</Card>
        <Card>Back</Card>
        <Card>In use</Card>
        <Card>Packaging</Card>
      </Carousel>
      <Switch label="Arrows" checked={arrows} onCheckedChange={setArrows} />
      <Switch label="Dots" checked={dots} onCheckedChange={setDots} />
      <Switch label="Rotate" checked={rotating} onCheckedChange={setRotating} />
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` | — | One node per slide. Each child is wrapped in a group with aria-roledescription="slide" and the label "Slide 3 of 8", so the count is never the consumer's job to keep in sync. |
| `label` | `string` | Carousel | Accessible name of the region. Give it a real one — "Product photos" — because a page with two carousels announces two identical regions otherwise. |
| `controls` | `boolean` | true | Previous/next arrows, beside the slide and centered on its height, with the dots below. They disable themselves at each end, measured from the scroll position — not from the slide index, which would be wrong whenever more than one slide fits. |
| `indicators` | `boolean` | true | The row of dots. Each is a 24x24 target (WCAG 2.2 AA 2.5.8) with an 8px mark drawn in ::before. |
| `autoplay` | `boolean \| number` | false | Rotation: moves to the next slide on its own (after the last, back to the first). true gives 6 s a slide; a number, the milliseconds. The current dot becomes a pill that drains with the time left. It stops under the pointer, while the keyboard focus is on the track or the dots, off screen and in a hidden tab; a Pause button (WCAG 2.2.2) stops and restarts it. Needs indicators. Does not run with reduced motion. |
| `--carousel-slide` | `CSS custom property` | 100% | How wide a slide is, and therefore how many are visible at once. It is CSS and not a prop because that is a layout decision of the page: set it to 50% for two at a time. Same escape valve as --qr-size and --media-h. |
