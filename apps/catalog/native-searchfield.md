# SearchField

Text field specialized for search, with clear affordance. With text in the field, an Aurea clear button (the same ghost icon button as Combobox, named "Clear search") replaces the browser's own, so it looks the same in every browser — Firefox draws none. It stays out of the Tab order, as in the reference library: from the keyboard, Escape clears. Clearing goes through the app's `onChange`, so a controlled field empties too, and the focus returns to the field.
