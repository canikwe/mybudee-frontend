import moment from "moment";
import "moment-recur";
import { Reminder, ReminderOccurrence } from "../_models/Reminder.model";

// Expands a reminder into one dated copy per occurrence, from its start date
// to its end date inclusive, every `interval` days, weeks, months or years
// (RULE-005). Moved unchanged from the old app's reminders reducer; the Jest
// specs from #49 pin what it does, defects included:
// - an unknown period gives a single empty object;
// - a start after the end, or an interval of 0, throws (moment-recur);
// - a reminder with no end date loops forever.
export const getRecurringEvents = (reminder: Reminder): ReminderOccurrence[] => {
  const start = moment(reminder.start_date);
  const end = moment(reminder.end_date);
  const copies = (dates: string[]): ReminderOccurrence[] =>
    dates.map((r) => ({ ...reminder, start: new Date(r), all_day: true }));

  switch (reminder.period) {
    case "daily":
      return copies(start.recur(end).every(reminder.interval).day().all("L"));
    case "weekly":
      return copies(start.recur(end).every(reminder.interval).weeks().all("L"));
    case "monthly":
      return copies(start.recur(end).every(reminder.interval).months().all("L"));
    case "yearly":
      return copies(start.recur(end).every(reminder.interval).years().all("L"));
    default:
      // The old code returned [{}] here; callers get an empty copy.
      return [{} as ReminderOccurrence];
  }
};
