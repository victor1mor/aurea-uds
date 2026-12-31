# Image

An image that reserves its box before the bytes arrive, and falls back when they never do.

## Usage

```tsx
import {Image} from "@aurea-uds/react";
```

```tsx
import {Image} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <Image src="/photo.jpg" alt="The product, from the front" ratio="16/9" />
      <div style={{background: "var(--surface-2)", borderRadius: "var(--radius-card)"}}>
        <Image src="/photo.jpg" alt="The same photo, uncropped" ratio="1/1" fit="contain" />
      </div>
      <Image src="/home.png" srcDark="/home-dark.png" alt="The app's home screen" frame="phone" />
    </>
  );
}
```

## Examples

### When the picture does not load

fallback is what shows in place of an image that did not load; fallbackIcon changes the drawing of the usual stand-in, or false leaves the box empty. The box keeps the alt as its name. The same prop as the native package.

```tsx
import {Image} from "@aurea-uds/react";

export function Example() {
  return (
    <>
      <figure>
        <Image src="/missing.jpg" alt="Team photo" ratio="4/3" fallbackIcon="users-three" />
        <figcaption>Own icon</figcaption>
      </figure>
      <figure>
        <Image src="/missing.jpg" alt="Team photo" ratio="4/3" fallback={<span>No photo yet</span>} />
        <figcaption>Own text</figcaption>
      </figure>
      <figure>
        <Image src="/missing.jpg" alt="Team photo" ratio="4/3" fallbackIcon={false} />
        <figcaption>Empty box</figcaption>
      </figure>
    </>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `src` | `string` | — | The image. Every <img> attribute is forwarded, srcset and sizes included — the point of this component is not to wrap them, it is to reserve the box around them. After a failure the stand-in stays while the address is the same, and also if you take the address away; a different address is loaded. To try the same address once more, give the image a new key. If your onError sets another address, stop after a few: each address that fails calls it again. |
| `source` | `string` | — | The picture with the React Native name: the same as src, and it wins when both are given. |
| `alt` | `string` | — | Accessible name. It survives the broken state: the fallback box keeps role="img" with this text, which is what the browser's broken-image glyph throws away. With alt="" the picture is decoration: the stand-in is not announced as an image, and what you put in fallback is still read. |
| `ratio` | `string` | auto | CSS aspect-ratio, as text: "16/9", "1/1", "4/5". This is the layout-shift fix — without a reserved box the image measures zero until it loads and the page jumps. Leave it off when you pass width and height, because then the browser already knows the intrinsic ratio. |
| `fit` | `cover \| contain` | cover | cover fills the reserved box and crops; contain shows the whole picture inside it and drops the background, which is what an enlarged photo wants. |
| `render` | `ReactElement` | — | Swap the <img> for someone else's — typically the framework's own optimised Image. Ours keeps the skin and the reserved box; theirs keeps the CDN, the srcset generation and the loader. Same render prop the engine uses elsewhere in this library. |
| `loading` | `lazy \| eager` | lazy | Defaulted, not forced. An image above the fold should be eager — a lazy hero delays the largest paint. |
| `frame` | `"phone"` | — | The capture inside a phone frame — GENERIC on purpose, with no island, notch or buttons: a manufacturer's marketing rules forbid simulating its device, and the Aurea carries no third-party marks. The frame follows the theme (card surface, border, medium shadow) and has the sheet's corner (--radius-sheet); the inner corner follows it. With a frame, className and style go to the FRAME (size and placement); ratio (default 9/19.5) goes to the capture. |
| `srcDark` | `string` | — | The capture for the dark theme. Under data-theme="dark" this one shows, and under data-theme="light" src does; with no data-theme on the page, the system theme decides. The hidden one is display:none, out of the accessibility tree, and lazy, so the browser does not fetch it. Each capture fails on its own: the stand-in shows only in the theme whose capture did not load, and when both fail there is a single stand-in. The dark capture does not take the srcSet of src. |
| `sourceDark` | `string` | — | The picture for the dark theme with the React Native name: the same as srcDark, and it wins when both are given. |
| `fallback` | `ReactNode` | — | What shows in place of an image that did not load. Without it, the image drawing over the reserved box. The box keeps the alt as its name for the screen reader. The same prop as the native package. |
| `fallbackIcon` | `AureaIcon \| false` | "image" | The drawing of the stand-in: a sprite name, the app's own drawing, or false for an empty box. The same prop as the native package. |
