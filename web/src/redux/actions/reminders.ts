import { Dispatch } from "redux";
import { Reminder, ReminderParams, ReminderSnoozeParams } from "../../_models/Reminder.model";
import type { CalendarFilter } from "../reducers/reminders";
import {
  ADD_REMINDER,
  UPDATE_REMINDER,
  DELETE_REMINDER,
  NOTIFY_REMINDERS,
  SET_PRIORITY_FILTER,
  SET_FEATURED_REMINDER,
  authHeaders,
  BASE_URL,
} from "../types";

// The API takes the reminder's fields at the top level (wrap_parameters).
const addingReminder = (newReminderData: ReminderParams) => {
  return (dispatch: Dispatch) => {
    fetch(`${BASE_URL()}/reminders`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(newReminderData),
    })
      .then((res) => res.json())
      .then((newReminderObject: Reminder) => dispatch(addReminder(newReminderObject)));
  };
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

const updatingReminder = (reminder: ReminderParams | ReminderSnoozeParams) => {
  return (dispatch: Dispatch) => {
    fetch(`${BASE_URL()}/reminders/${reminder.id}`, {
      method: "PATCH",
      headers: authHeaders(),
      body: JSON.stringify(reminder),
    })
      .then((res) => res.json())
      .then((reminderObj: Reminder) => dispatch(updateReminder(reminderObj)));
  };
};

const deleteReminder = (reminderObj: Reminder) => {
  return { type: DELETE_REMINDER, reminder: reminderObj };
};

const deletingReminder = (reminder: Reminder) => {
  return (dispatch: Dispatch) => {
    fetch(`${BASE_URL()}/reminders/${reminder.id}`, {
      method: "DELETE",
      headers: authHeaders(),
    })
      .then((res) => res.json())
      .then((reminderObj: Reminder) => dispatch(deleteReminder(reminderObj)));
  };
};

const filterCalendar = (term: CalendarFilter) => {
  return { type: SET_PRIORITY_FILTER, term };
};

// {} closes the snooze dialog.
const setFeaturedReminder = (reminder: Partial<Reminder>) => {
  return { type: SET_FEATURED_REMINDER, reminder };
};

export { addingReminder, notifyReminders, updatingReminder, deletingReminder, filterCalendar, setFeaturedReminder };
