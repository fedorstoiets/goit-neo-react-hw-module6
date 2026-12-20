# React Homework — Module 6: Redux Fundamentals

GoIT Neoversity • Topic 12: Redux Fundamentals

**Phonebook — Redux** is a refactor of the
[Module 3 Phonebook](https://github.com/fedorstoiets/goit-neo-react-hw-module3).
It retains the contact-management interface, form validation, and responsive
CSS Modules while moving contact and search-filter state from React local
state into Redux Toolkit.

## Submission links

- [GitHub repository](https://github.com/fedorstoiets/goit-neo-react-hw-module6)
- [Live application on Vercel](https://goit-neo-react-hw-module6-hazel-eight.vercel.app/)
- [Download the latest repository ZIP](https://github.com/fedorstoiets/goit-neo-react-hw-module6/archive/refs/heads/main.zip)

## Implemented functionality

- Start with an empty contact collection on the first visit, as specified
  in Module 6.
- Add contacts using a Formik form with Yup validation, requiring both
  fields to have between 3 and 50 characters.
- Generate unique contact identifiers with nanoid, trim form values, and
  reset the form after submission.
- Delete a contact by its ID.
- Filter contacts by name using a controlled, case-insensitive search.
- Display matching and total contact counts, with appropriate empty-state
  messages.
- Restore contacts after reloading the page using Redux Persist.
- Reset the search filter on reload; only contacts are persisted.
- Recover safely from invalid persisted contact data.

## Redux architecture

The application state is organized into two slices:

```js
{
  contacts: { items: [] },
  filters: { name: '' }
}
```

Redux Persist manages its own additional persistence metadata.

### Contacts slice

`src/redux/contactsSlice.js` uses `createSlice` to define the contacts state
and exports the reducer and actions.

| Export                  | Purpose                                            |
| ----------------------- | -------------------------------------------------- |
| `addContact`            | Adds a new contact object to `items`               |
| `deleteContact`         | Removes a contact by its ID                        |
| `selectContacts`        | Returns the complete contacts array                |
| `selectVisibleContacts` | Returns a memoized, case-insensitive filtered list |

The filtered list is computed with `createSelector` from the contacts and
name-filter values. It is not duplicated in the Redux state.

### Filters slice

`src/redux/filtersSlice.js` uses `createSlice` to manage the filter field
`name`. The exported action `changeFilter` stores the current search text,
and the `selectNameFilter` selector reads it.

### Store and persistence

`src/redux/store.js` creates the store with `configureStore`, combining the
contacts and filters reducers. The contacts reducer is wrapped by
`persistReducer`; `persistStore` creates the persistor.

The persistence configuration uses the localStorage key `persist:contacts`
and whitelists only the `items` property. Redux Persist also manages its own
`_persist` metadata. A transform validates the restored data and rejects
malformed contacts or duplicate IDs. The filter is deliberately excluded
from persistence.

The store configures Redux Toolkit's serializable-state middleware to
ignore the specific internal Redux Persist actions. In `src/main.jsx`,
React Redux `Provider` supplies the store and `PersistGate` waits for
rehydration before rendering `App`.

## Component architecture

| Component      | Props     | Responsibility                                               |
| -------------- | --------- | ------------------------------------------------------------ |
| `App`          | None      | Layout and contact counters selected from Redux              |
| `ContactsForm` | None      | Formik/Yup form, nanoid ID creation, dispatches `addContact` |
| `SearchBox`    | None      | Selects the filter and dispatches `changeFilter`             |
| `ContactList`  | None      | Selects visible contacts and renders the list or empty state |
| `Contact`      | `contact` | Renders the contact and dispatches `deleteContact`           |

All components except `Contact` receive no props, as required by the
assignment. Components obtain their data with `useSelector` and dispatch
actions using `useDispatch`. Component files use default exports and
matching JSX and CSS Module files in separate directories.

## Technology stack

- React 19 and Vite 7 — UI and build tooling.
- Redux Toolkit — centralized state, slices, actions, selectors, and store.
- React Redux — Provider and hooks.
- Redux Persist — localStorage persistence and rehydration.
- Formik, Yup, and nanoid — forms, validation, and contact identifiers.
- CSS Modules — responsive component-scoped styling.
- ESLint and Prettier — code quality and formatting.
- Vitest and React Testing Library — automated testing.
- GitHub Actions — continuous integration.
- Vercel — production hosting.

No external backend, API key, or environment variables are needed.

## Project structure

```text
goit-neo-react-hw-module6/
├── .github/
│   └── workflows/
│       └── ci.yml
├── src/
│   ├── components/
│   │   ├── App/
│   │   │   ├── App.jsx
│   │   │   └── App.module.css
│   │   ├── Contact/
│   │   │   ├── Contact.jsx
│   │   │   └── Contact.module.css
│   │   ├── ContactList/
│   │   │   ├── ContactList.jsx
│   │   │   └── ContactList.module.css
│   │   ├── ContactsForm/
│   │   │   ├── ContactsForm.jsx
│   │   │   └── ContactsForm.module.css
│   │   └── SearchBox/
│   │       ├── SearchBox.jsx
│   │       └── SearchBox.module.css
│   ├── redux/
│   │   ├── contactsSlice.js
│   │   ├── filtersSlice.js
│   │   └── store.js
│   ├── index.css
│   └── main.jsx
├── tests/
│   ├── App.test.jsx
│   └── redux.test.js
├── .prettierrc.json
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── vercel.json
└── README.md
```

## Getting started

Use Node.js 22.12+ (or a compatible newer release) and npm.

```bash
git clone https://github.com/fedorstoiets/goit-neo-react-hw-module6.git
cd goit-neo-react-hw-module6
npm ci
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173/`).

## Quality checks

```bash
npm run format:check
npm run lint
npm test
npm run build
```

| Command                | Purpose                                   |
| ---------------------- | ----------------------------------------- |
| `npm run dev`          | Start Vite development server             |
| `npm run format`       | Apply Prettier formatting                 |
| `npm run format:check` | Verify formatting without modifying files |
| `npm run lint`         | Check JavaScript and JSX                  |
| `npm test`             | Run automated Vitest tests                |
| `npm run build`        | Generate the production build in `dist/`  |
| `npm run preview`      | Preview the production build              |

All 19 automated tests pass. They cover contacts and filters reducers,
memoized selectors, form validation, contact operations, UI behavior,
persistence in a fresh Redux store, and invalid storage recovery.

GitHub Actions runs installation, formatting checks, ESLint, tests,
and the production build on pushes to `main` and pull requests.

## Acceptance checklist

- [x] Repository is named `goit-neo-react-hw-module6`.
- [x] GitHub and Vercel URLs are provided.
- [x] Project uses Vite.
- [x] The live application was tested without browser console errors or warnings.
- [x] Each component has a matching folder, JSX file, and CSS Module.
- [x] Components use default exports.
- [x] JavaScript is clear and Prettier formatting is verified.
- [x] The application uses Redux Toolkit.
- [x] Component styles use CSS Modules.
- [x] Required Redux slices, actions, selectors, React Redux hooks, and
      Redux Persist configuration are implemented.

## Live browser verification

The production Vercel URL returned HTTP 200. A Chromium smoke test verified
the initial empty state, required and length validation, addition of two
contacts with unique IDs, form reset, case-insensitive name filtering,
restoration of contacts with a cleared filter after reload, deletion while
filtered, and persistence of the deleted and intentionally empty lists.
The layout fit a 360-pixel mobile viewport without horizontal overflow.
No console errors, warnings, or failed network requests were observed.

## Deployment

The application is deployed to Vercel with the Vite framework preset.
The `vercel.json` file specifies `npm run build` as the build command and
`dist` as the output directory. No environment variables are required.
