import { AnyAction } from "redux";
import { ThunkAction } from "redux-thunk";
import { Contact, ContactParams } from "../../_models/Contact.model";
import { ADD_CONTACT, DELETE_CONTACT, UPDATE_CONTACT, UPDATE_SEARCH_TERM } from "../types";
import { appFetch, Refusal, REQUEST_TIMEOUT_MS } from "../../helper/fetch";
import { ifRecord, toastRefusal } from "../../helper/refusal";
import type { RootState } from "../reducers";

type Thunk = ThunkAction<Promise<void>, RootState, unknown, AnyAction>;

// Each request changes the page only once the API has done it. A refusal shows
// a toast saying what didn't happen; a network error or timeout shows appFetch's
// "couldn't reach the server" toast (#96).

const addContact = (newContactObj: Contact) => {
  return { type: ADD_CONTACT, contact: newContactObj };
};

const addingContact =
  (contact: ContactParams): Thunk =>
  (dispatch) => {
    const refused = (r: Refusal) => toastRefusal(`${contact.contact.first_name} wasn't added.`, r);
    return appFetch(
      {
        route: "contacts",
        method: "POST",
        body: { ...contact },
        timeoutMs: REQUEST_TIMEOUT_MS,
        dispatch,
        onRefused: refused,
      },
      ifRecord((newContactObj: Contact) => dispatch(addContact(newContactObj)), refused)
    );
  };

const updateContact = (contact: Contact) => {
  return { type: UPDATE_CONTACT, contact: contact };
};

const updatingContact =
  (id: number, contact: ContactParams): Thunk =>
  (dispatch, getState) => {
    // The name the page shows now, not the edited one that wasn't saved.
    const name = getState().contacts.find((c) => c.id === id)?.first_name ?? contact.contact.first_name;
    const refused = (r: Refusal) => toastRefusal(`Your changes to ${name} weren't saved.`, r);
    return appFetch(
      {
        route: `contacts/${id}`,
        method: "PATCH",
        body: { ...contact },
        timeoutMs: REQUEST_TIMEOUT_MS,
        dispatch,
        onRefused: refused,
      },
      ifRecord((updatedContact: Contact) => dispatch(updateContact(updatedContact)), refused)
    );
  };

const deleteContact = (contact: Contact) => {
  return { type: DELETE_CONTACT, contact: contact };
};

const deletingContact =
  (contact: Contact): Thunk =>
  (dispatch) => {
    const refused = (r: Refusal) => toastRefusal(`${contact.first_name} wasn't removed.`, r);
    return appFetch(
      {
        route: `contacts/${contact.id}`,
        method: "DELETE",
        timeoutMs: REQUEST_TIMEOUT_MS,
        dispatch,
        onRefused: refused,
      },
      ifRecord((contactObj: Contact) => dispatch(deleteContact(contactObj)), refused)
    );
  };

const updateSearchTerm = (searchTerm: string) => {
  return { type: UPDATE_SEARCH_TERM, searchTerm };
};

export { addingContact, deletingContact, updatingContact, updateSearchTerm };
