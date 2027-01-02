# @aurea-uds/native

The **React Native** target of Aurea UDS.

A **sibling** of `@aurea-uds/react`, not a wrapper around it: its own components on top of `View`, `Text` and
`Pressable`. The two share the tokens (`@aurea-uds/tokens`), so the look is one.

The component list **is not the web list with items missing**. It is its own, with its own installation. Do not
install the web packages in a React Native app.

## Installation

```sh
pnpm add @aurea-uds/native react-native-svg react-native-safe-area-context @aurea-uds/fonts
```

Required peers: `react` 19 or newer, `react-native` 0.82 or newer (the first version that runs only on the New
Architecture, where the Aurea shadows are drawn), `react-native-svg` 15 or newer (icons) and
`react-native-safe-area-context` 5 or newer (`Screen`). `react-navigation` and `expo-router` already bring the
last one. `@aurea-uds/fonts` has the Aurea fonts.

Three peers are **optional**: install only the one for the component you use.

| Component | Import from | Install with it |
|---|---|---|
| `DatePicker` | `@aurea-uds/native/system` | `@react-native-community/datetimepicker` |
| `PhotoInput` | `@aurea-uds/native/system` | `expo-image-picker` 55 or newer |
| `FileInput` | `@aurea-uds/native/system/file` | `expo-document-picker` 55 or newer |

`DatePicker`, `PhotoInput` and `FileInput` are not on the main entry point: a module nobody imports does not enter
the bundle.

## The provider

Wrap the app in `AureaProvider`. It resolves the theme (there is no cascade in React Native) and hands the tokens,
the strings and the icons to every component.

```tsx
import {AureaProvider, Button, Card, Cluster, Screen, Stack, Text, createIconRegistry} from "@aurea-uds/native";
import {AUREA_FONTS, FONT_FAMILIES} from "@aurea-uds/fonts/native";
import Plus from "@aurea-uds/native/icons/plus";
import {useFonts} from "expo-font";

const icons = createIconRegistry({plus: Plus});

export default function App() {
  const [loaded] = useFonts(AUREA_FONTS);
  if (!loaded) return null;
  return (
    <AureaProvider fontFamilies={FONT_FAMILIES} icons={icons}>
      <Screen scroll>
        <Card variant="raised">
          <Stack>
            <Text size="lg" weight={600}>Aurea</Text>
            <Text tone="muted">The card brings the radius, surface and shadow of the theme.</Text>
            <Cluster>
              <Button tone="brand" leadingIcon="plus" onPress={() => {}}>New</Button>
              <Button appearance="outline" onPress={() => {}}>Cancel</Button>
            </Cluster>
          </Stack>
        </Card>
      </Screen>
    </AureaProvider>
  );
}
```

| Prop | What it does |
|---|---|
| `theme`, `defaultTheme` | `dark` or `light`. Without them, the app follows the device |
| `density`, `defaultDensity` | `compact`, `comfortable` or `spacious` |
| `brand` | one of the other palettes; the same names as `data-brand` on the web |
| `highContrast`, `textSize` | the reading modes: stronger contrast, and larger text |
| `direction` | `ltr` or `rtl`; without it, the device decides |
| `strings` | the sentences components say on their own. The default is English; `strings={ptBR}` for Portuguese, or pass only the ones you change |
| `icons` | the icon registry |
| `fontFamilies` | `FONT_FAMILIES` from `@aurea-uds/fonts/native`, or your own |

A provider inside another keeps everything it does not say: `<AureaProvider theme="dark">` around one part of a
screen keeps the brand, the fonts, the sentences and the density of the app.

`useAureaTheme()` reads and changes the theme and density; `useAureaTokens()` returns the resolved values. Both
throw without a provider, so that the app is never drawn in the wrong theme without a word.

Your own styles go through `createStyles`, which keeps one stylesheet per theme and density instead of one per
instance:

```tsx
import {createStyles, useAureaTokens} from "@aurea-uds/native";
import {View} from "react-native";

const sheet = createStyles((t) => ({
  box: {backgroundColor: t.color.surface2, padding: t.size.space4},
}));

function Mine() {
  const s = sheet(useAureaTokens());
  return <View style={s.box} />;
}
```

## Icons

One module per glyph, with the Phosphor names, the same as the web sprite. Import them by their own path
(`@aurea-uds/native/icons/caret-down`) and register the ones your screens use:

```tsx
import {createIconRegistry} from "@aurea-uds/native";
import MagnifyingGlass from "@aurea-uds/native/icons/magnifying-glass";
import X from "@aurea-uds/native/icons/x";
import House from "@aurea-uds/native/icons/house";
import HouseFill from "@aurea-uds/native/icons/house-fill";

const icons = createIconRegistry({"magnifying-glass": MagnifyingGlass, x: X, house: House, "house-fill": HouseFill});
```

- Components ask for icons by name. A name that is not registered draws nothing and, in development, prints a
  warning with the import to add.
- The filled shape goes in with the `-fill` suffix. It is used for the selected item and for notices.
- The barrel `@aurea-uds/native/icons` exists, but it brings every icon into the bundle.
- Your own drawing (the app logo) comes from `createGlyph`, and its name is declared once. Give it the
  `viewBox` of your drawing; without it the box is 256 by 256, the size of the Aurea icons:

```tsx
import {createGlyph} from "@aurea-uds/native";

const Logo = createGlyph({viewBox: "0 0 32 32", fill: "none", stroke: "currentColor", strokeWidth: 2, paths: ["M4 4h16v16H4z"]});

declare module "@aurea-uds/native" {
  interface AureaIconNames { logo: true }
}
```

## Forms

`Field` gives the control its name, hint and error. React Native has no `id` and no `htmlFor`, so a field outside a
`Field` needs its own name: the `label` prop of `Input`, `NumberField`, `OTPField`,
`Slider` and `DatePicker`. The page of each component lists its props.

```tsx
<Field label="Seats" hint="Numbers only" error={errors.seats}>
  <Input keyboardType="numeric" value={seats} onChangeText={setSeats} />
</Field>
<Switch label="Renew every month" checked={renew} onChange={setRenew} />
```

## What is different from the web

- **Events are `onPress`.**
- **`Table` is not a grid.** Each row becomes a card, and each cell carries the column name. The API is `columns`
  and `rows`.
- **`Select` and `Combobox`** open a sheet. `Select` mounts every item; for long or remote lists use `Combobox`.
- **`Chart` draws by itself**, with `react-native-svg`: line, area and bar. There is no tooltip: tapping a label
  selects its values. With two or more series the legend stays on.
- **`DatePicker`** opens the system dialog on a phone, and the Aurea calendar in the browser.
- **Dialogs and sheets** use React Native's `Modal`: React Native does not map the dialog role on Android or iOS.
- **Toasts need a host**: wrap the app in `ToastHost`, inside the provider. `useToast()` without it throws.
- **Motion**: ask `useReduceMotion()` before animating your own views. It returns `null` until the system answers.
- **No routing and no framework.** `expo-router` or `react-navigation` is the app's choice.
- **Colors come out in hex**: React Native drops `oklch()` in styles.

## Components

Every component has a page with a live example, its props and its code:

[Accordion](https://aureauds.dev/native-accordion.html) · [Alert](https://aureauds.dev/native-alert.html) · [AureaProvider](https://aureauds.dev/native-aureaprovider.html) · [Avatar](https://aureauds.dev/native-avatar.html) · [Badge](https://aureauds.dev/native-badge.html) · [BottomNav](https://aureauds.dev/native-bottomnav.html) · [BottomNavProvider](https://aureauds.dev/native-bottomnavprovider.html) · [BottomSheet](https://aureauds.dev/native-bottomsheet.html) · [Button](https://aureauds.dev/native-button.html) · [Card](https://aureauds.dev/native-card.html) · [Chart](https://aureauds.dev/native-chart.html) · [ChartLegend](https://aureauds.dev/native-chartlegend.html) · [Checkbox](https://aureauds.dev/native-checkbox.html) · [Chip](https://aureauds.dev/native-chip.html) · [CloseButton](https://aureauds.dev/native-closebutton.html) · [Cluster](https://aureauds.dev/native-cluster.html) · [Code](https://aureauds.dev/native-code.html) · [Combobox](https://aureauds.dev/native-combobox.html) · [ConfirmDialog](https://aureauds.dev/native-confirmdialog.html) · [DataList](https://aureauds.dev/native-datalist.html) · [DataState](https://aureauds.dev/native-datastate.html) · [DatePicker](https://aureauds.dev/native-datepicker.html) · [Dialog](https://aureauds.dev/native-dialog.html) · [Drawer](https://aureauds.dev/native-drawer.html) · [DropdownMenu](https://aureauds.dev/native-dropdownmenu.html) · [EmptyState](https://aureauds.dev/native-emptystate.html) · [Field](https://aureauds.dev/native-field.html) · [FileInput](https://aureauds.dev/native-fileinput.html) · [Form](https://aureauds.dev/native-form.html) · [Gallery](https://aureauds.dev/native-gallery.html) · [Grid](https://aureauds.dev/native-grid.html) · [Header](https://aureauds.dev/native-header.html) · [Heading](https://aureauds.dev/native-heading.html) · [Icon](https://aureauds.dev/native-icon.html) · [IconButton](https://aureauds.dev/native-iconbutton.html) · [IconRegistryProvider](https://aureauds.dev/native-iconregistryprovider.html) · [Image](https://aureauds.dev/native-image.html) · [Input](https://aureauds.dev/native-input.html) · [InputGroup](https://aureauds.dev/native-inputgroup.html) · [InputGroupAddon](https://aureauds.dev/native-inputgroupaddon.html) · [KPI](https://aureauds.dev/native-kpi.html) · [KeyboardAvoiding](https://aureauds.dev/native-keyboardavoiding.html) · [Label](https://aureauds.dev/native-label.html) · [LinkButton](https://aureauds.dev/native-linkbutton.html) · [NavList](https://aureauds.dev/native-navlist.html) · [NumberField](https://aureauds.dev/native-numberfield.html) · [OTPField](https://aureauds.dev/native-otpfield.html) · [Paragraph](https://aureauds.dev/native-paragraph.html) · [PasswordField](https://aureauds.dev/native-passwordfield.html) · [PhotoInput](https://aureauds.dev/native-photoinput.html) · [Popover](https://aureauds.dev/native-popover.html) · [PressableFeedback](https://aureauds.dev/native-pressablefeedback.html) · [Progress](https://aureauds.dev/native-progress.html) · [Radio](https://aureauds.dev/native-radio.html) · [RadioGroup](https://aureauds.dev/native-radiogroup.html) · [Screen](https://aureauds.dev/native-screen.html) · [ScrollShadow](https://aureauds.dev/native-scrollshadow.html) · [SearchField](https://aureauds.dev/native-searchfield.html) · [SegmentedControl](https://aureauds.dev/native-segmentedcontrol.html) · [Select](https://aureauds.dev/native-select.html) · [Separator](https://aureauds.dev/native-separator.html) · [Skeleton](https://aureauds.dev/native-skeleton.html) · [SkeletonGroup](https://aureauds.dev/native-skeletongroup.html) · [Slider](https://aureauds.dev/native-slider.html) · [Spinner](https://aureauds.dev/native-spinner.html) · [Stack](https://aureauds.dev/native-stack.html) · [Status](https://aureauds.dev/native-status.html) · [Stepper](https://aureauds.dev/native-stepper.html) · [Switch](https://aureauds.dev/native-switch.html) · [Table](https://aureauds.dev/native-table.html) · [Tabs](https://aureauds.dev/native-tabs.html) · [TagGroup](https://aureauds.dev/native-taggroup.html) · [Text](https://aureauds.dev/native-text.html) · [Textarea](https://aureauds.dev/native-textarea.html) · [ThemeToggle](https://aureauds.dev/native-themetoggle.html) · [Timeline](https://aureauds.dev/native-timeline.html) · [Toast](https://aureauds.dev/native-toast.html) · [ToastHost](https://aureauds.dev/native-toasthost.html) · [Topbar](https://aureauds.dev/native-topbar.html)

## License

Apache-2.0. The glyphs are from `@phosphor-icons/core` (Phosphor Icons, MIT) — see `NOTICE`.
