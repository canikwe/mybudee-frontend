import { AnyAction, Dispatch } from "redux";
import { ThunkAction } from "redux-thunk";
import { Encounter, EncounterParams } from "../../_models/Encounter.model";
import { CREATE_ENCOUNTER, DELETE_ENCOUNTER, authHeaders, BASE_URL } from "../types";
import { appFetch } from "../../helper/fetch";
import type { RootState } from "../reducers";

// How a save ended. "refused": the API answered with an error, and reason is
// what it said, if anything. "failed": no usable answer (network error or
// timeout); appFetch has already shown its "couldn't reach the server" toast.
export type SaveResult = { status: "saved" } | { status: "refused"; reason?: string } | { status: "failed" };

// Long enough for a sleeping API dyno to wake, as for login.
const REQUEST_TIMEOUT_MS = 30000;

// Adds the encounter to the friend's Activity Feed only once the API has saved
// it, and resolves with how the save ended, so the form can close or say why.
const creatingEncounter =
  (encounter: EncounterParams): ThunkAction<Promise<SaveResult>, RootState, unknown, AnyAction> =>
  (dispatch) => {
    let result: SaveResult = { status: "failed" };

    return appFetch(
      {
        route: "encounters",
        method: "POST",
        body: { encounter },
        timeoutMs: REQUEST_TIMEOUT_MS,
        dispatch,
        onRefused: ({ reason }) => {
          result = { status: "refused", reason };
        },
      },
      (data) => {
        const saved = data as Encounter | undefined;
        if (saved?.id) {
          dispatch(createEncounter(saved));
          result = { status: "saved" };
        } else {
          result = { status: "refused" };
        }
      }
    ).then(() => result);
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
