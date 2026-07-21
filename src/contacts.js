import localforage from "localforage";
import { matchSorter } from "match-sorter";
import sortBy from "sort-by";

export async function getContacts(query) {
  let contacts = await localforage.getItem("contacts");
  if (!contacts) contacts = [];

  if (query) {
    contacts = matchSorter(contacts, query, { keys: ["first", "last"] });
  }

  return contacts.sort(sortBy("last", "createdAt"));
}

export async function createContact() {
  let id = Math.random().toString(36).substring(2, 9);
  let contact = { id, createdAt: Date.now(), phones: [] };

  let contacts = await getContacts();
  contacts.unshift(contact);

  await set(contacts);
  return contact;
}

export async function importContacts(newContacts) {
  let existing = await getContacts();
  let withIds = newContacts.map((c) => ({
    id: Math.random().toString(36).substring(2, 9),
    createdAt: Date.now(),
    phones: [],
    ...c,
  }));
  await set([...withIds, ...existing]);
  return withIds.length;
}

export async function getContact(id) {
  let contacts = await localforage.getItem("contacts");
  if (!contacts) return null;

  let contact = contacts.find((contact) => contact.id === id);
  return contact ?? null;
}

export async function updateContact(id, updates) {
  let contacts = await localforage.getItem("contacts");
  if (!contacts) throw new Error("No contacts found");

  let contact = contacts.find((contact) => contact.id === id);
  if (!contact) throw new Error("No contact found for " + id);

  Object.assign(contact, updates);
  await set(contacts);

  return contact;
}

export async function deleteContact(id) {
  let contacts = await localforage.getItem("contacts");
  if (!contacts) return false;

  let index = contacts.findIndex((contact) => contact.id === id);
  if (index > -1) {
    contacts.splice(index, 1);
    await set(contacts);
    return true;
  }

  return false;
}

function set(contacts) {
  return localforage.setItem("contacts", contacts);
}
