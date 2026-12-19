import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import App from '../src/components/App/App.jsx';
import { createPhonebookStore } from '../src/redux/store.js';
import { addContact } from '../src/redux/contactsSlice.js';

const STORAGE_KEY = 'persist:contacts';
const rosie = { id: 'r1', name: 'Rosie Simpson', number: '459-12-56' };
const hermione = { id: 'h1', name: 'Hermione Kline', number: '443-89-12' };
const instances = [];

function createMemoryStorage() {
  const data = new Map();
  return {
    getItem: async (key) => data.get(key) ?? null,
    setItem: async (key, value) => {
      data.set(key, value);
    },
    removeItem: async (key) => {
      data.delete(key);
    },
  };
}

async function renderPhonebook({ storage = createMemoryStorage(), contacts = [] } = {}) {
  const instance = createPhonebookStore(storage);
  instances.push(instance);
  const { store, persistor } = instance;
  await waitFor(() => expect(persistor.getState().bootstrapped).toBe(true));
  contacts.forEach((contact) => store.dispatch(addContact(contact)));
  const view = render(
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <App />
      </PersistGate>
    </Provider>,
  );
  return { ...view, ...instance, storage };
}

function fillForm(name, number) {
  fireEvent.change(screen.getByLabelText('Name', { exact: true }), { target: { value: name } });
  fireEvent.change(screen.getByLabelText('Number', { exact: true }), { target: { value: number } });
}

function submitForm() {
  fireEvent.click(screen.getByRole('button', { name: 'Add contact' }));
}

function search(value) {
  fireEvent.change(screen.getByRole('searchbox'), { target: { value } });
}

async function storedItems(storage) {
  const saved = JSON.parse(await storage.getItem(STORAGE_KEY));
  return JSON.parse(saved.items);
}

afterEach(async () => {
  cleanup();
  for (const { persistor } of instances.splice(0)) {
    await persistor.flush();
    persistor.pause();
  }
});

describe('Redux Phonebook', () => {
  it('renders an empty phonebook on the first visit', async () => {
    const { store } = await renderPhonebook();
    expect(screen.getByRole('heading', { name: 'Phonebook' })).toBeTruthy();
    expect(screen.getByText('No contacts yet. Add your first contact.')).toBeTruthy();
    expect(screen.queryByRole('listitem')).toBeNull();
    expect(store.getState().contacts.items).toEqual([]);
    expect(store.getState().filters.name).toBe('');
  });

  it('filters by name case-insensitively and restores the list when cleared', async () => {
    const { store } = await renderPhonebook({ contacts: [rosie, hermione] });
    search('hErMiOnE');
    expect(store.getState().filters.name).toBe('hErMiOnE');
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByText('Hermione Kline')).toBeTruthy();
    expect(screen.queryByText('Rosie Simpson')).toBeNull();
    search('443-89-12');
    expect(screen.getByText('No matching contacts.')).toBeTruthy();
    search('');
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('adds a trimmed contact with a unique ID through Redux and clears the form', async () => {
    const { store, storage, persistor } = await renderPhonebook({ contacts: [rosie] });
    fillForm('  Alex Morgan  ', ' 555-12-34 ');
    submitForm();
    expect(await screen.findByText('Alex Morgan')).toBeTruthy();
    expect(screen.getByText('555-12-34')).toBeTruthy();
    expect(screen.getByLabelText('Name', { exact: true }).value).toBe('');
    expect(screen.getByLabelText('Number', { exact: true }).value).toBe('');
    const contacts = store.getState().contacts.items;
    expect(contacts).toHaveLength(2);
    expect(contacts[1]).toEqual({
      id: expect.any(String),
      name: 'Alex Morgan',
      number: '555-12-34',
    });
    expect(new Set(contacts.map(({ id }) => id)).size).toBe(2);
    await persistor.flush();
    expect(await storedItems(storage)).toEqual(contacts);
  });

  it('shows required validation errors without inserting an empty contact', async () => {
    const { store } = await renderPhonebook();
    submitForm();
    expect(await screen.findByText('Name is required')).toBeTruthy();
    expect(await screen.findByText('Number is required')).toBeTruthy();
    expect(store.getState().contacts.items).toEqual([]);
  });

  it('validates the minimum length of both fields', async () => {
    const { store } = await renderPhonebook();
    fillForm('Al', '12');
    submitForm();
    expect(await screen.findByText('Name must be at least 3 characters')).toBeTruthy();
    expect(await screen.findByText('Number must be at least 3 characters')).toBeTruthy();
    expect(store.getState().contacts.items).toEqual([]);
  });

  it('validates the maximum length of both fields', async () => {
    const { store } = await renderPhonebook();
    fillForm('A'.repeat(51), '1'.repeat(51));
    submitForm();
    expect(await screen.findByText('Name must be at most 50 characters')).toBeTruthy();
    expect(await screen.findByText('Number must be at most 50 characters')).toBeTruthy();
    expect(store.getState().contacts.items).toEqual([]);
  });

  it('accepts inclusive 3 and 50 character boundaries', async () => {
    await renderPhonebook();
    fillForm('Ava', '1'.repeat(50));
    submitForm();
    expect(await screen.findByText('Ava')).toBeTruthy();
    fillForm('B'.repeat(50), '123');
    submitForm();
    expect(await screen.findByText('B'.repeat(50))).toBeTruthy();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('deletes the correct contact through Redux while filtered', async () => {
    const { store } = await renderPhonebook({ contacts: [rosie, hermione] });
    search('rosie');
    fireEvent.click(screen.getByRole('button', { name: 'Delete Rosie Simpson' }));
    expect(screen.getByText('No matching contacts.')).toBeTruthy();
    expect(store.getState().contacts.items).toEqual([hermione]);
    search('');
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.queryByText('Rosie Simpson')).toBeNull();
  });

  it('restores added contacts and remembers deletions while resetting the filter in a new store', async () => {
    const { unmount, persistor, storage } = await renderPhonebook({ contacts: [rosie, hermione] });
    fillForm('Alex Morgan', '555-12-34');
    submitForm();
    await screen.findByText('Alex Morgan');
    fireEvent.click(screen.getByRole('button', { name: 'Delete Rosie Simpson' }));
    search('alex');
    await persistor.flush();
    persistor.pause();
    unmount();
    const { store } = await renderPhonebook({ storage });
    expect(screen.getByText('Alex Morgan')).toBeTruthy();
    expect(screen.getByText('Hermione Kline')).toBeTruthy();
    expect(screen.queryByText('Rosie Simpson')).toBeNull();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('searchbox').value).toBe('');
    expect(store.getState().filters.name).toBe('');
    const persisted = JSON.parse(await storage.getItem(STORAGE_KEY));
    expect(Object.keys(persisted).sort()).toEqual(['_persist', 'items']);
    expect(await storage.getItem('persist:filters')).toBeNull();
  });

  it('persists an intentionally empty list', async () => {
    const { unmount, persistor, storage } = await renderPhonebook({ contacts: [rosie, hermione] });
    for (const button of screen.getAllByRole('button', { name: /^Delete / })) {
      fireEvent.click(button);
    }
    await persistor.flush();
    expect(await storedItems(storage)).toEqual([]);
    persistor.pause();
    unmount();
    await renderPhonebook({ storage });
    expect(screen.queryByRole('listitem')).toBeNull();
    expect(screen.getByText('No contacts yet. Add your first contact.')).toBeTruthy();
  });

  it.each([
    'not-json',
    JSON.stringify({ items: JSON.stringify({ name: 'not an array' }) }),
    JSON.stringify({ items: JSON.stringify([{ name: 'broken' }]) }),
    JSON.stringify({ items: JSON.stringify([rosie, rosie]) }),
  ])('recovers safely from invalid saved data: %s', async (saved) => {
    const storage = createMemoryStorage();
    await storage.setItem(STORAGE_KEY, saved);
    const { store, persistor } = await renderPhonebook({ storage });
    expect(store.getState().contacts.items).toEqual([]);
    expect(screen.getByText('No contacts yet. Add your first contact.')).toBeTruthy();
    await persistor.flush();
    expect(await storedItems(storage)).toEqual([]);
  });
});
