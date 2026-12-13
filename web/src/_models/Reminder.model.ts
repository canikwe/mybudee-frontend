export interface Reminder {
  id?: number;
  msg: string;
  start_date: Date;
  interval: number;
  period: string;
  snoozed: boolean;
  current: Date;
  contact_id: number;
  created_at: Date;
  updated_at: Date;
  recurring: boolean;
  end_date: Date;
  priority: number;
  // Set by the API: due today, and past its end date.
  match?: boolean;
  expired?: boolean;
  contact_name?: string;
  // Set in the browser once its pop-up has been shown.
  notified?: boolean;
}

// One dated copy of a reminder, from getRecurringEvents (RULE-005).
export interface ReminderOccurrence extends Reminder {
  start: Date;
  all_day: true;
}

// What the reminder form sends to create or update a reminder. The form keeps
// interval as typed, so it's a string once the user has edited it.
export interface ReminderParams {
  id: number | null | undefined;
  msg: string;
  start_date: string;
  end_date: string;
  interval: number | string;
  period: string;
  recurring: boolean;
  priority: number;
  contact_id: number;
}

// What the snooze dialog sends.
export interface ReminderSnoozeParams {
  id: number | undefined;
  snoozed: true;
  current: Date;
}
