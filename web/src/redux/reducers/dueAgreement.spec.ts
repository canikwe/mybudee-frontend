import moment from "moment";
import { recurringRemindersReducer } from "./reminders";
import { FETCHED_USER } from "../types";

// RULE-006: the server and the browser each decide whether a reminder is due
// on a given day. This spec checks the browser's answer: a reminder is due on
// a day when one of its expanded copies falls on it. canikwe/mybudee-backend
// has the same case table in spec/models/reminder_due_agreement_spec.rb and
// checks the server's answer (Reminder#match), so a change on either side
// fails a test. Both sides keep their current behaviour during the migration;
// the two disagreements are marked "(legacy defect)".
//
// Keep DUE_AGREEMENT_CASES identical to the backend's table. `check` is the
// first and last day checked, inclusive.

type Case = {
  name: string;
  reminder: Record<string, unknown>;
  check: [string, string];
  serverDue: string[];
  browserDue: string[];
  legacyDefect?: boolean;
};

const DUE_AGREEMENT_CASES: Case[] = [
  {
    name: "daily, every 2 days, with an end date",
    reminder: { period: "daily", interval: 2, recurring: true, start_date: "2026-11-01", end_date: "2026-11-07" },
    check: ["2026-10-31", "2026-11-09"],
    serverDue: ["2026-11-01", "2026-11-03", "2026-11-05", "2026-11-07"],
    browserDue: ["2026-11-01", "2026-11-03", "2026-11-05", "2026-11-07"],
  },
  {
    name: "weekly, with an end date",
    reminder: { period: "weekly", interval: 1, recurring: true, start_date: "2026-11-02", end_date: "2026-11-23" },
    check: ["2026-11-01", "2026-11-30"],
    serverDue: ["2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23"],
    browserDue: ["2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23"],
  },
  {
    name: "monthly from the 31st, with an end date",
    reminder: { period: "monthly", interval: 1, recurring: true, start_date: "2026-01-31", end_date: "2026-04-30" },
    check: ["2026-01-30", "2026-05-01"],
    serverDue: ["2026-01-31", "2026-02-28", "2026-03-31", "2026-04-30"],
    browserDue: ["2026-01-31", "2026-02-28", "2026-03-31", "2026-04-30"],
  },
  {
    name: "one-off",
    reminder: { period: "daily", interval: 1, recurring: false, start_date: "2026-11-22", end_date: "2026-11-22" },
    check: ["2026-11-21", "2026-11-23"],
    serverDue: ["2026-11-22"],
    browserDue: ["2026-11-22"],
  },
  {
    name: "yearly from 29 February",
    reminder: { period: "yearly", interval: 1, recurring: true, start_date: "2024-02-29", end_date: "2028-12-31" },
    check: ["2028-02-27", "2028-03-01"],
    serverDue: ["2028-02-28"],
    browserDue: ["2028-02-29"],
    legacyDefect: true,
  },
  {
    name: "not recurring, with an end after the start",
    reminder: { period: "daily", interval: 1, recurring: false, start_date: "2026-11-01", end_date: "2026-11-05" },
    check: ["2026-10-31", "2026-11-06"],
    serverDue: ["2026-11-01"],
    browserDue: ["2026-11-01", "2026-11-02", "2026-11-03", "2026-11-04", "2026-11-05"],
    legacyDefect: true,
  },
];

const daysBetween = ([first, last]: [string, string]) => {
  const days: string[] = [];
  for (let day = moment(first); day.isSameOrBefore(last, "day"); day.add(1, "day")) {
    days.push(day.format("YYYY-MM-DD"));
  }
  return days;
};

const browserDueDays = (c: Case) => {
  const copies = recurringRemindersReducer([], {
    type: FETCHED_USER,
    payload: { reminders: [{ id: 1, msg: "call", contact_id: 1, ...c.reminder }] },
  });
  const copyDays = new Set(copies.map((copy: { start: Date }) => moment(copy.start).format("YYYY-MM-DD")));
  return daysBetween(c.check).filter((day) => copyDays.has(day));
};

describe.each(DUE_AGREEMENT_CASES)("$name", (c) => {
  if (c.legacyDefect) {
    it("RULE-006: the server and browser disagree on the due dates (legacy defect)", () => {
      expect(c.serverDue).not.toEqual(c.browserDue);
    });
  } else {
    it("RULE-006: the server and browser agree on the due dates", () => {
      expect(c.serverDue).toEqual(c.browserDue);
    });
  }

  it(`RULE-006: the browser says it's due on ${c.browserDue.join(", ")} and on no other checked day${
    c.legacyDefect ? " (legacy defect)" : ""
  }`, () => {
    expect(browserDueDays(c)).toEqual(c.browserDue);
  });
});
