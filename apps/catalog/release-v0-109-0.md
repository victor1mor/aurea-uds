# v0.109.0

The transparent border no longer pushes content in, 44px touch targets on native, the native Accordion gets the web props, and the web SearchField gets the native search props.

## ⚠ May break compilation

- **The web `Card variant="brand"` now requires `action`** and accepts neither `render` nor `onPress`, as on native. Pass the button the brand card should carry. The `fill="brand"` alias is unchanged.

## Changed

- **The transparent border no longer pushes content in**: buttons, cards, dialogs, drawers, toasts, tooltips, banners, the app content area, the sidebar, the top bar, pagination, QR code, code blocks, log streams, list, file and agent pieces and the dependency graph now subtract the 1px transparent border from their padding, so content starts exactly at the token (a medium button's label at 16px, was 17px; a dialog at 24px, was 25px). Native: `Button`, `Card`, `Table` rows, `Badge`, dialogs, `Toast`, floating and pill `Header` and the phone frame. The border stays (focus, error and Windows high contrast still draw on it). Fixed-height pieces keep their height; content-sized pieces get 2px smaller.
- **44px touch targets on native**: each option of a horizontal `SegmentedControl` is now a 44px target (was 29px) — the track grows to 44 and the selected capsule keeps the control height, like the capsule tabs; secondary `Tabs` tabs are 44px tall (were 36px).
- **The web brand card follows the native rule**: `Card variant="brand"` always carries a button (`action`, under the content, 12px below); the whole card is not pressable.
- **`Calendar` draws no surface of its own.** The standalone calendar no longer paints a background, a 22px corner or 12px of padding: the card, popover or page that holds it gives it one — no more card inside a card.

## Fixed

- **`MessageList`**: the top message stays in place when the scroll box itself moves on screen while messages arrive.

## Added

- **`SearchField`: the native search props.** `onSearchChange` runs once the typing pauses for `searchDelay` (250 ms by default, as in the native SearchField and Combobox); `clearable={false}` removes the clear button (Escape still clears); `onSubmit` runs on Enter with the text, and then Enter no longer submits a surrounding form. Without them, nothing changes.
- **Native `Accordion`: `indicator`, `size` and `orientation`**, with the same names and measures as on the web. `indicator="plus"` draws a plus in a 32 circle that turns 45° into a yellow × when the item opens; `size="lg"` is the 60-tall row with a semibold title, 22 from the edge; `orientation="horizontal"` stands the items side by side as cards — a closed one is 104 wide and the open one takes the rest of the row, one item is always open and tapping it does not close it. Give it a height through `style`; narrower than the `md` breakpoint (768), it becomes a stack of cards. Without these props, nothing changes.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.109.0 @aurea-uds/core@0.109.0 @aurea-uds/fonts@0.109.0 @aurea-uds/icons@0.109.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.109.0
```
