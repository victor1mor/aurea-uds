# Date picker

In a form, DatePicker is this already. Underneath it is a trigger plus a popover plus this calendar: compose them yourself when the trigger is not a field, like this button.

## Usage

```tsx
import {Button, Popover} from "@aurea-uds/react";
import {Calendar} from "@aurea-uds/react/calendar";
```

```tsx
import {Button, Popover} from "@aurea-uds/react";
import {Calendar} from "@aurea-uds/react/calendar";

export function Example() {
  return (
    <Popover trigger={<Button variant="tertiary" leadingIcon="calendar">12 August 2026</Button>}>
      <Calendar mode="single" selected={date} onSelect={setDate} />
    </Popover>
  );
}
```
