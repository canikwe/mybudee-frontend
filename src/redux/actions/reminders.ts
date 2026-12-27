import { AnyAction } from "redux";
import { ThunkAction } from "redux-thunk";
import { Reminder, ReminderParams, ReminderSnoozeParams } from "../../_models/Reminder.model";
import type { CalendarFilter } from "../reducers/reminders";
import type { RootState } from "../reducers";
import { appFetch, Refusal, REQUEST_TIMEOUT_MS } from "../../helper/fetch";
import { ifRecord, toastRefusal } from "../../helper/refusal";
import {
  ADD_REMINDER,
  UPDATE_REMINDER,
  DELETE_REMINDER,
  NOTIFY_REMINDERS,
  SET_PRIORITY_FILTER,
  SET_FEATURED_REMINDER,
} from "../types";

type Thunk = ThunkAction<Promise<void>, RootState, unknown, AnyAction>;

// Each request changes the page only once the API has done it. A refusal shows
// a toast saying what didn't happen; a network error or timeout shows appFetch's
// "couldn't reach the server" toast (#96).

// The API takes the reminder's fields at the top level (wrap_parameters).
const addingReminder =
  (newReminderData: ReminderParams): Thunk =>
  (dispatch) => {
    const refused = (r: Refusal) => toastRefusal("Your reminder wasn't saved.", r);
    return appFetch(
      {
        route: "reminders",
        method: "POST",
        body: { ...newReminderData },
        timeoutMs: REQUEST_TIMEOUT_MS,
        dispatch,
        onRefused: refused,
      },
      ifRecord((newReminderObject: Reminder) => dispatch(addReminder(newReminderObject)), refused)
    );
  };

const notifyReminders = (reminder: Reminder) => {
  return { type: NOTIFY_REMINDERS, reminder };
};

const addReminder = (newReminderObj: Reminder) => {
  return { type: ADD_REMINDER, reminder: newReminderObj };
};

const updateReminder = (reminderObj: Reminder) => {
  return { type: UPDATE_REMINDER, reminder: reminderObj };
};

// Edits a reminder, or snoozes it from the due reminder's dialog.
const updatingReminder =
  (reminder: ReminderParams | ReminderSnoozeParams): Thunk =>
  (dispatch) => {
    const whatFailed =
      "snoozed" in reminder ? "The reminder wasn't snoozed." : "Your changes to the reminder weren't saved.";
    const refused = (r: Refusal) => toastRefusal(whatFailed, r);
    return appFetch(
      {
        route: `reminders/${reminder.id}`,
        method: "PATCH",
        body: { ...reminder },
        timeoutMs: REQUEST_TIMEOUT_MS,
        dispatch,
        onRefused: refused,
      },
      ifRecord((reminderObj: Reminder) => dispatch(updateReminder(reminderObj)), refused)
    );
  };

const deleteReminder = (reminderObj: Reminder) => {
  return { type: DELETE_REMINDER, reminder: reminderObj };
};

const deletingReminder =
  (reminder: Reminder): Thunk =>
  (dispatch) => {
    const refused = (r: Refusal) => toastRefusal("The reminder wasn't deleted.", r);
    return appFetch(
      {
        route: `reminders/${reminder.id}`,
        method: "DELETE",
        timeoutMs: REQUEST_TIMEOUT_MS,
        dispatch,
        onRefused: refused,
      },
      ifRecord((reminderObj: Reminder) => dispatch(deleteReminder(reminderObj)), refused)
    );
  };

const filterCalendar = (term: CalendarFilter) => {
  return { type: SET_PRIORITY_FILTER, term };
};

// {} closes the snooze dialog.
const setFeaturedReminder = (reminder: Partial<Reminder>) => {
  return { type: SET_FEATURED_REMINDER, reminder };
};

export { addingReminder, notifyReminders, updatingReminder, deletingReminder, filterCalendar, setFeaturedReminder };
