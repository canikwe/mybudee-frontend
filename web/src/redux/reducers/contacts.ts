import { AnyAction } from "redux";
import { Contact } from "../../_models/Contact.model";
import { Encounter } from "../../_models/Encounter.model";
import {
  FETCHED_USER,
  ADD_CONTACT,
  DELETE_CONTACT,
  UPDATE_CONTACT,
  UPDATE_SEARCH_TERM,
  LOGOUT_USER,
  CREATE_ENCOUNTER,
  DELETE_ENCOUNTER,
} from "../types";

const contactsReducer = (state: Contact[] = [], action: AnyAction): Contact[] => {
  switch (action.type) {
    case FETCHED_USER:
      return action.payload.contacts;
    case ADD_CONTACT:
      return [...state, action.contact];
    case UPDATE_CONTACT:
      return state.map((c) => (c.id === action.contact.id ? action.contact : c));
    case CREATE_ENCOUNTER:
      return state.map((c) =>
        c.id === action.encounter.contact_id ? { ...c, encounters: [...c.encounters, action.encounter] } : c
      );
    case DELETE_ENCOUNTER:
      return state.map((c) =>
        c.id === action.encounter.contact_id
          ? { ...c, encounters: c.encounters.filter((e: Encounter) => e.id !== action.encounter.id) }
          : c
      );
    case DELETE_CONTACT:
      return state.filter((c) => c.id !== action.contact.id);
    case LOGOUT_USER:
      return [];
    default:
      return state;
  }
};

const searchTermReducer = (state = "", action: AnyAction): string => {
  switch (action.type) {
    case UPDATE_SEARCH_TERM:
      return action.searchTerm;
    case LOGOUT_USER:
      return "";
    default:
      return state;
  }
};

export { contactsReducer, searchTermReducer };
