# Phonebook — Redux

Neoversity React homework: Theme 12 (Redux fundamentals), Module 6.

This is a refactor of [Module 3](https://github.com/fedorstoiets/goit-neo-react-hw-module3). The existing Phonebook interface, Formik form, Yup validation, nanoid identifiers, and CSS Modules are retained. Redux Toolkit replaces local React contact and filter state.

## Run locally

Use Node.js 22.12+ (or a compatible newer release) and npm.

```bash
npm ci
npm run dev
```

Open the local address printed by Vite. No API key or additional configuration is required.

## Redux architecture

```js
{
  contacts: { items: [] },
  filters: { name: '' }
}
```

- `src/redux/contactsSlice.js`: `createSlice`, `addContact`, `deleteContact`, `selectContacts`, and memoized `selectVisibleContacts`.
- `src/redux/filtersSlice.js`: `createSlice`, `changeFilter`, and `selectNameFilter`.
- `src/redux/store.js`: `configureStore`, `persistReducer` on the contacts slice, and `persistStore`. The persistence whitelist contains only `items`; Redux Persist also manages its own `_persist` metadata. The filter is not persisted.
- `src/main.jsx`: React Redux `Provider` and Redux Persist `PersistGate`.

The app starts with an empty contact list, exactly as specified in Module 6. Add and delete contacts using Redux actions. Search is case-insensitive and does not modify the contact list. Reloading restores contacts while resetting the search field. Invalid saved contact data falls back to an empty list.

## Components

- `App` — page layout and contact counters selected from the Redux store.
- `ContactsForm` — Formik and Yup (required, 3–50 characters), dispatches `addContact`.
- `SearchBox` — controlled search input, selects the current filter and dispatches `changeFilter`.
- `ContactList` — selects the matching contacts and renders an empty state if appropriate.
- `Contact` — receives its contact as a prop and dispatches `deleteContact`.

All components except `Contact` receive no props. Every component has a matching JSX and CSS Module file and a default export.

## Quality checks

```bash
npm run format:check
npm run lint
npm test
npm run build
```

Tests cover reducers, selectors, UI interactions, form validation, persistence with a fresh Redux store, and recovery from invalid storage. Use `npm run format` to format source files.

## Deployment

Import this repository into Vercel with the Vite framework preset. The build output directory is `dist`. Deployment is pending.
