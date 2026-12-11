import { Dispatch } from "redux";
import { Encounter, EncounterParams } from "../../_models/Encounter.model";
import { CREATE_ENCOUNTER, DELETE_ENCOUNTER, authHeaders, BASE_URL } from "../types";

const creatingEncounter = (encounter: EncounterParams) => {
  return (dispatch: Dispatch) => {
    fetch(`${BASE_URL()}/encounters`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ encounter }),
    })
      .then((res) => res.json())
      .then((encounter: Encounter) => dispatch(createEncounter(encounter)));
  };
};

const createEncounter = (encounter: Encounter) => {
  return { type: CREATE_ENCOUNTER, encounter };
};

const deletingEncounter = (encounter: Encounter) => {
  return (dispatch: Dispatch) => {
    fetch(`${BASE_URL()}/encounters/${encounter.id}`, {
      method: "DELETE",
      headers: authHeaders(),
    })
      .then((res) => res.json())
      .then((encounter: Encounter) => dispatch(deleteEncounter(encounter)));
  };
};

const deleteEncounter = (encounter: Encounter) => {
  return { type: DELETE_ENCOUNTER, encounter };
};

export { creatingEncounter, deletingEncounter };
