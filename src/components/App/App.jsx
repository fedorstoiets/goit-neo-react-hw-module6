import { useSelector } from 'react-redux';
import ContactsForm from '../ContactsForm/ContactsForm.jsx';
import ContactList from '../ContactList/ContactList.jsx';
import SearchBox from '../SearchBox/SearchBox.jsx';
import { selectContacts, selectVisibleContacts } from '../../redux/contactsSlice.js';
import css from './App.module.css';

export default function App() {
  const contacts = useSelector(selectContacts);
  const visibleContacts = useSelector(selectVisibleContacts);

  return (
    <main className={css.page}>
      <header className={css.header}>
        <h1>Phonebook</h1>
      </header>

      <div className={css.layout}>
        <ContactsForm />
        <section className={css.contacts} aria-labelledby="contacts-title">
          <div className={css.sectionHeader}>
            <h2 id="contacts-title">Contacts</h2>
            <span className={css.count} role="status">
              {visibleContacts.length} of {contacts.length}
            </span>
          </div>
          <SearchBox />
          <ContactList />
        </section>
      </div>
    </main>
  );
}
