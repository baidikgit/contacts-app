import {
  Outlet,
  Link,
  useLoaderData,
  Form,
  redirect,
  NavLink,
  useNavigation,
  useSubmit,
  useRevalidator,
} from "react-router-dom";
import { useEffect, useRef } from "react";
import { getContacts, createContact, importContacts } from "../contacts";
import { contactsToCSV, downloadCSV, parseCSVFile } from "./csv-utils";
import CommandPalette from "./command-palette";

export async function action() {
  const contact = await createContact();
  return redirect(`/contacts/${contact.id}/edit`);
}

export async function loader({ request }) {
  const url = new URL(request.url);
  const q = url.searchParams.get("q");
  const contacts = await getContacts(q);
  return { contacts, q };
}

export default function Root() {
  const { contacts, q } = useLoaderData();
  const navigation = useNavigation();
  const submit = useSubmit();

  const searchTimeout = useRef(null);

  const searching =
    navigation.location &&
    new URLSearchParams(navigation.location.search).has("q");

  useEffect(() => {
    document.getElementById("q").value = q;
  }, [q]);

  const revalidator = useRevalidator();
  const fileInputRef = useRef(null);

  async function handleExport() {
    const all = await getContacts();
    downloadCSV(contactsToCSV(all), "contacts-export.csv");
  }

  async function handleImportFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    const parsed = await parseCSVFile(file);
    const count = await importContacts(parsed);
    e.target.value = ""; // reset so re-selecting the same file re-fires onChange
    revalidator.revalidate(); // re-run root loader, refresh sidebar without a navigation
    alert(`Imported ${count} contact(s).`);
  }

  return (
    <>
      <CommandPalette />
      <div id="sidebar">
        <h1>Contact List</h1>
        <div id="sidebar-actions">
          <Form id="search-form" role="search">
            <input
              id="q"
              className={searching ? "loading" : ""}
              aria-label="Search contacts"
              placeholder="Search"
              type="search"
              name="q"
              defaultValue={q}
              onChange={(event) => {
                const isFirstSearch = q == null;
                clearTimeout(searchTimeout.current);
                searchTimeout.current = setTimeout(() => {
                  submit(event.currentTarget.form, { replace: !isFirstSearch });
                }, 300);
              }}
            />
            <div id="search-spinner" aria-hidden hidden={!searching} />
            <div className="sr-only" aria-live="polite"></div>
          </Form>
          <Form method="post">
            <button type="submit">New</button>
          </Form>
          <button
            type="button"
            onClick={handleExport}
            title="Export contacts as CSV"
          >
            Export
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current.click()}
            title="Import from CSV"
          >
            Import
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            hidden
            onChange={handleImportFile}
          />
        </div>
        <nav>
          {contacts.length ? (
            <ul>
              {contacts.map((contact) => (
                <li key={contact.id}>
                  <NavLink
                    to={`contacts/${contact.id}`}
                    className={({ isActive, isPending }) =>
                      isActive ? "active" : isPending ? "pending" : ""
                    }
                  >
                    <img
                      className="avatar-thumb"
                      src={
                        contact.avatar ||
                        `https://robohash.org/${contact.id}.png?size=64x64`
                      }
                      alt=""
                    />
                    <span className="contact-name">
                      {contact.first || contact.last ? (
                        <>
                          {contact.first} {contact.last}
                        </>
                      ) : (
                        <i>No Name</i>
                      )}
                    </span>
                    {contact.favorite && <span className="fav-star">★</span>}
                  </NavLink>
                </li>
              ))}
            </ul>
          ) : (
            <p>
              <i>No contacts</i>
            </p>
          )}
        </nav>
      </div>
      <div
        id="detail"
        className={navigation.state === "loading" ? "loading" : ""}
      >
        <Outlet />
      </div>
    </>
  );
}
