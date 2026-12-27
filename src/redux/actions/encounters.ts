import { AnyAction } from "redux";
import { ThunkAction } from "redux-thunk";
import { Encounter, EncounterParams } from "../../_models/Encounter.model";
import { CREATE_ENCOUNTER, DELETE_ENCOUNTER } from "../types";
import { appFetch, Refusal, REQUEST_TIMEOUT_MS } from "../../helper/fetch";
import { ifRecord, toastRefusal } from "../../helper/refusal";
import type { RootState } from "../reducers";

// How a save ended. "refused": the API answered with an error, and reason is
// what it said, if anything. "failed": no usable answer (network error or
// timeout); appFetch has already shown its "couldn't reach the server" toast.
export type SaveResult = { status: "saved" } | { status: "refused"; reason?: string } | { status: "failed" };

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

// Removes the encounter from the Activity Feed only once the API has deleted
// it; a refusal says it wasn't deleted (#96).
const deletingEncounter =
  (encounter: Encounter): ThunkAction<Promise<void>, RootState, unknown, AnyAction> =>
  (dispatch, getState) => {
    const name = getState().contacts.find((c) => c.id === encounter.contact_id)?.first_name;
    const whatFailed = name ? `Your meeting with ${name} wasn't deleted.` : "Your meeting wasn't deleted.";
    const refused = (r: Refusal) => toastRefusal(whatFailed, r);
    return appFetch(
      {
        route: `encounters/${encounter.id}`,
        method: "DELETE",
        timeoutMs: REQUEST_TIMEOUT_MS,
        dispatch,
        onRefused: refused,
      },
      ifRecord((deleted: Encounter) => dispatch(deleteEncounter(deleted)), refused)
    );
  };

const deleteEncounter = (encounter: Encounter) => {
  return { type: DELETE_ENCOUNTER, encounter };
};

export { creatingEncounter, deletingEncounter };
