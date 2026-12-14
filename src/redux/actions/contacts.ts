import { Dispatch } from "redux";
import { Contact, ContactParams } from "../../_models/Contact.model";
import { ADD_CONTACT, DELETE_CONTACT, UPDATE_CONTACT, UPDATE_SEARCH_TERM, authHeaders, BASE_URL } from "../types";

const addContact = (newContactObj: Contact) => {
  return { type: ADD_CONTACT, contact: newContactObj };
};

const addingContact = (contact: ContactParams) => {
  return (dispatch: Dispatch) => {
    fetch(`${BASE_URL()}/contacts`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(contact),
    })
      .then((res) => res.json())
      .then((newContactObj) => dispatch(addContact(newContactObj)));
  };
};

const updateContact = (contact: Contact) => {
  return { type: UPDATE_CONTACT, contact: contact };
};

const updatingContact = (id: number, contact: ContactParams) => {
  return (dispatch: Dispatch) => {
    fetch(`${BASE_URL()}/contacts/${id}`, {
      method: "PATCH",
      headers: authHeaders(),
      body: JSON.stringify(contact),
    })
      .then((res) => res.json())
      .then((updatedContact) => dispatch(updateContact(updatedContact)));
  };
};

const deleteContact = (contact: Contact) => {
  return { type: DELETE_CONTACT, contact: contact };
};

const deletingContact = (contact: Contact) => {
  return (dispatch: Dispatch) => {
    fetch(`${BASE_URL()}/contacts/${contact.id}`, {
      method: "DELETE",
      headers: authHeaders(),
    })
      .then((res) => res.json())
      .then((contactObj) => {
        console.log(contactObj);
        dispatch(deleteContact(contactObj));
      });
  };
};

const updateSearchTerm = (searchTerm: string) => {
  return { type: UPDATE_SEARCH_TERM, searchTerm };
};

export { addingContact, deletingContact, updatingContact, updateSearchTerm };
