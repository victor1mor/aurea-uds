# Form

Shows the error and collects the values. It does not decide what an error is.

## Usage

```tsx
import {Form, Field, Input, Button} from "@aurea-uds/react";
```

```tsx
import {Button, Field, Form, Input} from "@aurea-uds/react";

export function Example() {
  // What your schema or your API answered, by the name of the field.
  const errors = {email: "An account with this e-mail already exists"};

  return (
    <Form errors={errors} onSubmit={(values) => console.log(values)}>
      <Field label="E-mail" name="email"><Input name="email" type="email" defaultValue="team@acme.dev" /></Field>
      <Field label="Display name" name="nickname"><Input name="nickname" defaultValue="Analyst" /></Field>
      <Button type="submit" variant="primary">Save</Button>
    </Form>
  );
}
```

## API Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `errors` | `Record<string, string \| string[]>` | — | Errors you already decided, keyed by the Field's name. AUREA VALIDATES NOTHING: no schema, no rules, no resolver, no field state. Validate wherever it suits you — a schema on the client, a server action, the API's answer — and hand the result over. That is why no form library is a dependency here: marrying one would force every project using Aurea to adopt it, including those that already validate another way. Aurea never compares texts to hide a message: what shows follows this object, and changing a field clears its message until you pass a new one. A message that answered a submit does not block the next one: onSubmit is called and the message, if still on screen, stays until you change errors. One that was already there when the form appeared, or that you show as the person types or picks, from your own check, blocks the submit as usual. A check that answers late, after a debounce or a server call, counts as such an answer: repeat it in onSubmit when it must block. When messages answer a submit, focus goes to the first field on screen that has one, groups, date, time, file and prefixed fields included. Native too: each Field with that name shows its messages (one line each), the control turns invalid and the screen reader reads the message; changing the value clears it until you pass a new object. Nothing submits a form there, so focus does not move. |
| `onSubmit` | `(values) => void` | — | Fires with the values, keyed by each Field's name. The native submit is prevented for you. What each control inside a named Field delivers: Input, Textarea, PasswordField, SearchField, OTPField, ColorField, InputGroup (the text of its input) and ColorPicker (the color as hex) — text; NumberField, Slider and Range — always a number, touched or not (null for an empty NumberField; a two-thumb Slider gives a list of both); Select and Combobox — the chosen item's value, "" with nothing chosen; MultiCombobox — a list; Checkbox and Switch, also a native checkbox — true or false, never the value attribute; a lone Radio and RadioGroup — the chosen value, or null; CheckboxGroup — a list of the checked values, in the order they were chosen (screen order when your own component wraps the group); DateField and DatePicker — "yyyy-mm-dd" (a range: "yyyy-mm-dd/yyyy-mm-dd"); TimeField and DatePicker mode="time" — "hh:mm"; an empty date or time — "". As in HTML, a disabled control is left out, whether by its disabled prop or by a disabled fieldset around it: use readOnly, or keep the value yourself, when you still need it. FileInput delivers nothing here: read its files from onFilesChange. You may call form.requestSubmit(), with no argument, from a change handler (a filter that submits on choice): the submit waits for the change, so the new value goes. Web only: on React Native nothing submits a form — the app's button calls the app's own function. |
| `children` | `ReactNode` | — | Fields and the submit button. The form only stacks them with breathing room — arranging beyond that is Stack and Grid's job, not a third way of doing layout. |
| `className` | `string` | — | Added to the <form>. Every other form attribute passes through. |
