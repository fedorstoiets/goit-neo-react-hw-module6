import { configureStore } from '@reduxjs/toolkit';
import {
  createTransform,
  FLUSH,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
  REHYDRATE,
  persistReducer,
  persistStore,
} from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import contactsReducer from './contactsSlice.js';
import filtersReducer from './filtersSlice.js';

// Recover safely if the saved items were corrupted or have an invalid shape.
const validateItems = createTransform(
  (items) => items,
  (items) =>
    Array.isArray(items) &&
    items.every(
      (contact) =>
        contact &&
        typeof contact.id === 'string' &&
        typeof contact.name === 'string' &&
        typeof contact.number === 'string',
    ) &&
    new Set(items.map(({ id }) => id)).size === items.length
      ? items
      : [],
  { whitelist: ['items'] },
);

export function createPhonebookStore(storageEngine = storage) {
  const contactsPersistConfig = {
    key: 'contacts',
    version: 1,
    storage: storageEngine,
    whitelist: ['items'],
    transforms: [validateItems],
  };

  const store = configureStore({
    reducer: {
      contacts: persistReducer(contactsPersistConfig, contactsReducer),
      filters: filtersReducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: {
          ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
        },
      }),
  });

  const persistor = persistStore(store);
  return { store, persistor };
}

export const { store, persistor } = createPhonebookStore();
