import { AnyAction } from "redux";
import { Reminder, ReminderOccurrence } from "../../_models/Reminder.model";
import { getRecurringEvents } from "../../helper/recurrence";
import {
  FETCHED_USER,
  ADD_REMINDER,
  UPDATE_REMINDER,
  DELETE_REMINDER,
  DELETE_CONTACT,
  LOGOUT_USER,
  NOTIFY_REMINDERS,
  SET_PRIORITY_FILTER,
  SET_FEATURED_REMINDER,
} from "../types";

const remindersReducer = (state: Reminder[] = [], action: AnyAction): Reminder[] => {
  switch (action.type) {
    case FETCHED_USER:
      return action.payload.reminders;
    case ADD_REMINDER:
      return [...state, action.reminder];
    case UPDATE_REMINDER:
      return state.map((r) => (r.id === action.reminder.id ? action.reminder : r));
    case NOTIFY_REMINDERS:
      return state.map((r) => (r.id === action.reminder.id ? { ...r, notified: true } : r));
    case DELETE_REMINDER:
      return state.filter((r) => r.id !== action.reminder.id);
    case DELETE_CONTACT:
      return state.filter((r) => r.contact_id !== action.contact.id);
    case LOGOUT_USER:
      return [];
    default:
      return state;
  }
};

// Every reminder expanded into its dated copies, for the dashboard and calendar.
const recurringRemindersReducer = (state: ReminderOccurrence[] = [], action: AnyAction): ReminderOccurrence[] => {
  switch (action.type) {
    case FETCHED_USER: {
      const rec: ReminderOccurrence[] = [];
      action.payload.reminders.forEach((r: Reminder) => {
        rec.push(...getRecurringEvents(r));
      });
      return rec;
    }
    case ADD_REMINDER:
      return [...state, ...getRecurringEvents(action.reminder)];
    case UPDATE_REMINDER:
      return [...state.filter((r) => r.id !== action.reminder.id), ...getRecurringEvents(action.reminder)];
    case DELETE_REMINDER:
      return state.filter((r) => r.id !== action.reminder.id);
    case DELETE_CONTACT:
      return state.filter((r) => r.contact_id !== action.contact.id);
    case LOGOUT_USER:
      return [];
    default:
      return state;
  }
};

// The calendar's priority filter: a priority from 1 to 4, or "" for all.
export type CalendarFilter = number | "";

const calendarFilterReducer = (state: CalendarFilter = "", action: AnyAction): CalendarFilter => {
  switch (action.type) {
    case SET_PRIORITY_FILTER:
      return action.term;
    default:
      return state;
  }
};

// The reminder whose snooze dialog is open; {} when none is.
const featuredReminderReducer = (state: Partial<Reminder> = {}, action: AnyAction): Partial<Reminder> => {
  switch (action.type) {
    case SET_FEATURED_REMINDER:
      return action.reminder;
    default:
      return state;
  }
};

export { remindersReducer, recurringRemindersReducer, calendarFilterReducer, featuredReminderReducer };
