import { describe, expect, it } from 'vitest';
import contactsReducer, {
  addContact,
  deleteContact,
  selectContacts,
  selectVisibleContacts,
} from '../src/redux/contactsSlice.js';
import filtersReducer, { changeFilter, selectNameFilter } from '../src/redux/filtersSlice.js';

const alex = { id: 'a1', name: 'Alex Morgan', number: '555-12-34' };
const rosie = { id: 'r1', name: 'Rosie Simpson', number: '459-12-56' };

describe('Redux slices and selectors', () => {
  it('starts with the required empty state', () => {
    expect(contactsReducer(undefined, { type: 'init' })).toEqual({ items: [] });
    expect(filtersReducer(undefined, { type: 'init' })).toEqual({ name: '' });
  });

  it('adds contacts without mutating the preceding state', () => {
    const initialState = { items: [rosie] };
    const updated = contactsReducer(initialState, addContact(alex));
    expect(updated.items).toEqual([rosie, alex]);
    expect(initialState.items).toEqual([rosie]);
    expect(addContact.type).toBe('contacts/addContact');
  });

  it('deletes only the requested ID', () => {
    const state = { items: [rosie, alex] };
    expect(contactsReducer(state, deleteContact('r1')).items).toEqual([alex]);
    expect(contactsReducer(state, deleteContact('unknown')).items).toEqual([rosie, alex]);
    expect(deleteContact.type).toBe('contacts/deleteContact');
  });

  it('updates the name filter', () => {
    expect(filtersReducer({ name: '' }, changeFilter('alex'))).toEqual({ name: 'alex' });
    expect(changeFilter.type).toBe('filters/changeFilter');
  });

  it('selects the stored contacts and filter, and memoizes case-insensitive name matching', () => {
    const state = { contacts: { items: [rosie, alex] }, filters: { name: '  aLeX ' } };
    expect(selectContacts(state)).toEqual([rosie, alex]);
    expect(selectNameFilter(state)).toBe('  aLeX ');
    expect(selectVisibleContacts(state)).toEqual([alex]);
    expect(selectVisibleContacts(state)).toBe(selectVisibleContacts(state));
    const numberSearch = { ...state, filters: { name: '555' } };
    expect(selectVisibleContacts(numberSearch)).toEqual([]);
  });
});
