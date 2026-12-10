import { AnyAction } from "redux";
import { User } from "../../_models/User.model";
import {
  FETCHED_USER,
  LOADING_USER,
  UPDATING_USER,
  THROW_ERROR,
  CLEAR_ERROR,
  LOGOUT_USER,
  CLEAR_LOADING,
} from "../types";

// Logged out is an empty object, as in the old app; callers check it with lodash's isEmpty.
type UserState = User | Record<string, never>;

const userReducer = (state: UserState = {}, action: AnyAction): UserState => {
  switch (action.type) {
    case FETCHED_USER:
      return action.payload.user;
    case UPDATING_USER:
      return action.data.user;
    case LOGOUT_USER:
      return {};
    default:
      return state;
  }
};

const loadingReducer = (state = true, action: AnyAction): boolean => {
  switch (action.type) {
    case LOADING_USER:
      return true;
    case FETCHED_USER:
      return false;
    case CLEAR_LOADING:
      return false;
    default:
      return state;
  }
};

// Kept as in the old app: an array of errors, or an object after a profile update.
type NotificationState = unknown[] | { message: unknown[] };

const notificationReducer = (state: NotificationState = [], action: AnyAction): NotificationState => {
  switch (action.type) {
    case THROW_ERROR:
      return [action.errors];
    case UPDATING_USER:
      return { message: [action.data.message] };
    case CLEAR_ERROR:
      return [];
    default:
      return state;
  }
};

export { userReducer, loadingReducer, notificationReducer };
