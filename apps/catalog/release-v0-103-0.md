# v0.103.0

Choice fields move with the spring tokens, DateField and TimeField arrive, and native catches up with the web on Checkbox, RadioGroup and SegmentedControl.

## Changed

On the web, only the change moves: at rest the HTML is the same as before, and with reduced motion nothing moves.

- `Checkbox` and `CheckboxGroup`: when checked, the check mark draws from left to right and grows in with the firm spring; when unchecked, it leaves faster. The indeterminate dash and the `pill` capsule do the same.
- `Radio` and `RadioGroup`: the dot of the new option comes in with the firm spring, and the old one shrinks away. In `variant="card"`, the chosen card rises a little.
- `Switch`: the knob travels with the firm spring. Pressing it does not change.
- `TagGroup`: a new tag grows in; when one is removed, the others slide to their new place.
- `Calendar`: the new month comes in from the side you moved to, the month name changes only in the letters that differ, the mark of the chosen day slides to the new day, and a pressed day sinks to 0.9 and springs back.
- `Calendar mode="range"` and `DatePicker range`: the days between the ends sit on one soft band, and the two ends close it. Before, the middle days looked the same as the ends.
- `DatePicker`: when another day is picked, the field text changes only in the parts that differ.
- `ColorArea` and `ColorPicker`: a click on a point takes the knob there with the firm spring, while dragging stays under the pointer. The color window is 248 wide (it was 240).
- `FileInput`: with a file over the drop area, its icon rises; the rows of the queue open and close their height with the spring.

On native, the same pieces move with the `t.spring` springs, and with reduced motion nothing moves.

- `Checkbox`, `Radio` and `RadioGroup`: the mark comes in with the firm spring.
- `Switch`: the knob travels with the firm spring.
- `TagGroup` and `PhotoInput`: a new tag or a new thumbnail grows in. What is there when the screen opens does not move.
- `FileInput`: a new row opens its height.
- **Native `Checkbox`, `Radio` and `Switch` sit at the top by default**: without `align`, the mark is centered on the first line of the label, as on the web (it was centered on the whole block). `align="center"` keeps the old look. This changes labels or descriptions of more than one line that did not pass `align`.

## Added

- **`DateField` and `TimeField`**: a date or a time typed in parts — day, month and year; hour, minute and AM/PM —, in the order of the language (`locale`). Each part is a spinbutton: the arrows step it (and the number rolls), typing fills it and moves on, Backspace erases, Home and End go to the ends. Inside a `Field`, the label and the error reach them on their own.
- **`DatePicker mode="time"`**: the time, typed in parts, with the value a `Date` — the same as native.
- **`icon` on `RadioGroup.Item`**: a picture before the name, filled when the option is chosen, as on native.
- **`value`, `onChange` and `max` on `FileInput`**: the files controlled from outside, and the most the field holds — extra files are cut, and when it is full the drop area hides until a file is removed.
- **Native catches up with the web**: `Checkbox variant="pill"` and `tone="success"`; `RadioGroup indicatorPlacement="none"` on cards; `SegmentedControl` with `size`, `icon` on items, `wrap` and `orientation="vertical"`.

## Update

On the web:

```bash
pnpm add @aurea-uds/react@0.103.0 @aurea-uds/core@0.103.0 @aurea-uds/fonts@0.103.0 @aurea-uds/icons@0.103.0
```

On React Native:

```bash
pnpm add @aurea-uds/native@0.103.0
```
