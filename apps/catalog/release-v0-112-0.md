# v0.112.0

The last motion effects — cost segments as bars, a native quick look from a card, a tilted hero image that settles, a ring on the hovered avatar, and a Write button that grows into its dialog.

## Added

- `CostMeter`: `segmentsLayout="bars"` gives each segment a bar — the largest fills its bar, the others in proportion — and the bars fill one after another when the meter appears. The amounts stay written beside them. Without it, the list as before (web).
- `Dialog` (native): `origin`, the same name as on the web. Pass the ref of a `View` around a `Card`: the dialog grows out of it and goes back into it when it closes. With reduced motion, it opens as usual.
- `Sidebar`: a new example — the app's Write button in the `header`, and a `Dialog` whose `origin` is that button, so the composer grows out of it (web).

## Changed

- `Section variant="hero"` with `reveal`: the media now settles from a slight 3D tilt as it rises (web).
- `AvatarGroup`: the avatar under the pointer also gets a ring in the brand colour (web).

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.112.0 @aurea-uds/core@0.112.0 @aurea-uds/fonts@0.112.0 @aurea-uds/icons@0.112.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.112.0
```
