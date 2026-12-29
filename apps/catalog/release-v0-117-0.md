# v0.117.0

Forms send what was chosen, dates can be typed on a phone, comboboxes match by value, and a loading button keeps its focus.

## Fixed

- `@aurea-uds/react`: a `Field` with a `name` now sends the value of the control inside it to the `Form`, whether that is a checkbox, number, date, list or color. Disabled controls are left out, focus goes to the first field with an error every time a submit is refused, and a message that came from the server no longer blocks the next submit.
- `@aurea-uds/react`: `Combobox` and `MultiCombobox` recognise the chosen option by its `value`, not by the object. With a list rebuilt on each render or returned by a search, nothing was shown as selected and the same option could become two chips. The field keeps its accessible name while the list is open, the text of a chip opens the list inside `Tabs`, `Table` and `DataGrid`, and Escape no longer clears the choices when the list is closed.
- `@aurea-uds/react`: on a phone, each part of `DateField`, `TimeField` and the time mode of `DatePicker` opens the screen keyboard, so dates and times can be typed. On iPhone and iPad each part is a text field that VoiceOver can reach.
- `@aurea-uds/react`: the year in `DateField` is the one on screen. Typing "26" used to become 1926, and the field jumped while a year was being typed.
- `@aurea-uds/react`: a double tap on the stop button of `MessageComposer` no longer sends the draft.
- `@aurea-uds/react` and `@aurea-uds/native`: `MediaPlayer`, `Image`, `Card.Media` and `Avatar` follow a new address. A player used to get stuck when its file changed, and an image that failed once never came back. `Card.Media` with `srcDark` used to show both images on the light theme; it now shows only the one for the theme, and the placeholder of a failed image is centered again.
- `@aurea-uds/react`: in `DataGrid`, what you type in a field inside a cell stays in the field, Enter goes to the control in the cell, and the arrow keys follow the order you see.
- `@aurea-uds/core`: the sticky header of a `DataGrid` with resizable columns stays whole; part of it used to scroll away with the rows.
- `@aurea-uds/react`: a `Button` or `IconButton` with `loading` keeps keyboard focus. It does nothing while it is busy.
- `@aurea-uds/react`: the queue of `FileInput` can be kept in your state without a React warning, with one call per change.
- `@aurea-uds/react`: two `EventStream` or `Sidebar` instances with the same item ids no longer swap names in a screen reader.
- `@aurea-uds/react` and `@aurea-uds/core/js`: with a larger browser font, the `AppShell` drawer opens in full and Ctrl+B opens it. The plain-HTML script now labels its dismiss and "More" buttons in the language of the page.

## Changed

- `DatePicker` accepts `null` in `value` and `defaultValue`, on web and native. If your code reads the type of these props, TypeScript may report TS18047, TS2322 or TS2345.
- `Button` and `IconButton` with `loading` use `aria-disabled` instead of `disabled`. Tests with `toBeDisabled()` and styles on `.btn:disabled` no longer match them, and your `onKeyDown` does not receive the keys that would activate the button.
- `MessageComposer`: `onStop` no longer receives the event, and a second press on the button counts only after half a second.
- A `Checkbox` with a `value` inside a `Field` with a `name` gives `true` or `false`.
- `EventStream` and `Sidebar` generate their HTML ids. Your own event id stays in `data-event-id`.

## Added

- `aria-labelledby` on `Combobox` and `MultiCombobox`.

## Site

- Three pattern pages no longer open covered by the command palette. It opens from a button or with Ctrl J.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.117.0 @aurea-uds/core@0.117.0 @aurea-uds/fonts@0.117.0 @aurea-uds/icons@0.117.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.117.0
```
