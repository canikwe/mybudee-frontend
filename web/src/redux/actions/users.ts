import { AnyAction } from "redux";
import { ThunkAction } from "redux-thunk";
import { toast } from "react-toastify";
import {
  FETCHED_USER,
  LOADING_USER,
  UPDATING_USER,
  THROW_ERROR,
  CLEAR_ERROR,
  LOGOUT_USER,
  CLEAR_LOADING,
} from "../types";
import { appFetch } from "../../helper/fetch";
import type { RootState } from "../reducers";

type Thunk = ThunkAction<void, RootState, unknown, AnyAction>;

// The API's responses are untyped JSON.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ApiData = any;

type Credentials = { user: { username: string; password: string } };

// Login and sign-up send no token, and give up after 30 seconds so the user
// can try again (long enough for a sleeping API dyno to wake).
const REQUEST_TIMEOUT_MS = 30000;
const FORM_REQUEST = { excludeAuth: true, timeoutMs: REQUEST_TIMEOUT_MS };

const fetchingUser = (): Thunk => {
  return (dispatch) => {
    dispatch(loadingUser());

    // The reload's profile request gives up after 30 seconds too, so a stalled
    // API doesn't keep the full-page spinner up. Loading clears with no user, so
    // the user lands on the login page, but their token stays: once the API
    // answers again, a reload logs them straight back in.
    appFetch({ route: "profile", timeoutMs: REQUEST_TIMEOUT_MS, dispatch }, (data: ApiData) => {
      // A refused token gets an answer with no user. Read it safely, so it
      // isn't handled as a request that failed.
      if (!!data.user?.id) {
        dispatch(fetchedUser(data));
      } else {
        dispatch(clearLoading());
      }
    });
  };
};

const addingUser = (user: unknown): Thunk => {
  return (dispatch) => {
    dispatch(loadingUser());

    appFetch({ route: "users", method: "POST", body: { user }, ...FORM_REQUEST, dispatch }, (data: ApiData) => {
      if (data.authenticated) {
        dispatch(fetchedUser(data));
        localStorage.setItem("token", data.token);
      } else {
        dispatch(displayError(data));
        dispatch(clearLoading());
      }
    });
  };
};

const authenticatingUser = (params: Credentials): Thunk => {
  return (dispatch) => {
    dispatch(loadingUser());

    appFetch({ route: "login", method: "POST", body: params, ...FORM_REQUEST, dispatch }, (data: ApiData) => {
      if (data.authenticated) {
        dispatch(fetchedUser(data));
        localStorage.setItem("token", data.token);
      } else {
        toast(data.message, { type: "error" });
        dispatch(clearLoading());
      }
    });
  };
};

const updatingUser = (user: { [key: string]: unknown }, id: number): Thunk => {
  return (dispatch) => {
    appFetch({ route: `users/${id}`, method: "PATCH", body: user, dispatch }, (data: ApiData) => {
      dispatch(updateUser(data));
    });
  };
};

const fetchedUser = (payload: ApiData) => {
  return { type: FETCHED_USER, payload };
};

const loadingUser = () => {
  return { type: LOADING_USER };
};

const clearLoading = () => {
  return { type: CLEAR_LOADING };
};

const displayError = (errors: unknown) => {
  return { type: THROW_ERROR, errors };
};

const clearError = () => {
  return { type: CLEAR_ERROR };
};

const updateUser = (data: ApiData) => {
  return { type: UPDATING_USER, data };
};

const logoutUser = () => {
  return { type: LOGOUT_USER };
};

export { logoutUser, updatingUser, clearError, authenticatingUser, addingUser, fetchingUser, clearLoading };
