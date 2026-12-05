import moment from "moment";
import { recurringRemindersReducer } from "./reminders";
import { ADD_REMINDER, DELETE_REMINDER, FETCHED_USER, UPDATE_REMINDER } from "../types";

// Characterization tests: they record how reminders are expanded into dated
// copies today (RULE-005 in BUSINESS_RULES.md). Not tested here: a reminder
// with no end date makes the expansion loop forever, so it can't run in a
// test. Today the API errors before such a reminder reaches the browser.

const reminder = (overrides: Record<string, unknown> = {}) => ({
  id: 1,
  msg: "call",
  contact_id: 1,
  interval: 1,
  period: "weekly",
  recurring: true,
  start_date: "2026-11-01",
  end_date: "2026-12-01",
  ...overrides,
});

const expand = (overrides: Record<string, unknown> = {}) =>
  recurringRemindersReducer([], { type: FETCHED_USER, payload: { reminders: [reminder(overrides)] } });

const dates = (copies: { start: Date }[]) => copies.map((c) => moment(c.start).format("YYYY-MM-DD"));

describe("recurringRemindersReducer", () => {
  it("RULE-005: expands a weekly reminder into one copy per interval from start to end, inclusive", () => {
    expect(dates(expand({ interval: 2 }))).toEqual(["2026-11-01", "2026-11-15", "2026-11-29"]);
  });

  it("RULE-005: each copy is the reminder plus a start Date and all_day", () => {
    const [first] = expand({ interval: 2 });

    expect(first).toEqual({ ...reminder({ interval: 2 }), start: expect.any(Date), all_day: true });
  });

  it("RULE-005: expands a daily reminder every interval days", () => {
    expect(dates(expand({ period: "daily", interval: 3, end_date: "2026-11-10" }))).toEqual([
      "2026-11-01",
      "2026-11-04",
      "2026-11-07",
      "2026-11-10",
    ]);
  });

  it("RULE-005: expands a monthly reminder, moving the 31st to the last day of shorter months", () => {
    expect(dates(expand({ period: "monthly", start_date: "2026-01-31", end_date: "2026-06-30" }))).toEqual([
      "2026-01-31",
      "2026-02-28",
      "2026-03-31",
      "2026-04-30",
      "2026-05-31",
      "2026-06-30",
    ]);
  });

  it("RULE-005: expands a yearly reminder, moving 29 February to the 28th in other years", () => {
    expect(dates(expand({ period: "yearly", start_date: "2024-02-29", end_date: "2028-03-01" }))).toEqual([
      "2024-02-29",
      "2025-02-28",
      "2026-02-28",
      "2027-02-28",
      "2028-02-29",
    ]);
  });

  it("RULE-005: gives a one-off reminder (end = start) a single copy, whatever its recurring flag", () => {
    expect(dates(expand({ recurring: false, start_date: "2026-11-22", end_date: "2026-11-22" }))).toEqual([
      "2026-11-22",
    ]);
  });

  it("RULE-005: turns an unknown period into a single empty object (legacy defect)", () => {
    expect(expand({ period: "fortnightly" })).toEqual([{}]);
  });

  it("RULE-005: throws when the start is after the end (legacy defect)", () => {
    expect(() => expand({ start_date: "2026-12-05", end_date: "2026-12-01" })).toThrow(
      "Start date cannot be later than end date."
    );
  });

  it("RULE-005: throws when the interval is 0 (legacy defect)", () => {
    expect(() => expand({ interval: 0 })).toThrow("Intervals must be greater than zero");
  });

  it("RULE-005: adds the copies of a new reminder to the existing ones", () => {
    const existing = expand({ id: 1, interval: 2 });
    const added = recurringRemindersReducer(existing, {
      type: ADD_REMINDER,
      reminder: reminder({ id: 2, period: "daily", start_date: "2026-11-30", end_date: "2026-12-01" }),
    });

    expect(added.map((c: { id: number }) => c.id)).toEqual([1, 1, 1, 2, 2]);
  });

  it("RULE-005: replaces an updated reminder's copies and moves them to the end", () => {
    const state = [...expand({ id: 1, interval: 2 }), ...expand({ id: 2, period: "daily", end_date: "2026-11-02" })];
    const updated = recurringRemindersReducer(state, {
      type: UPDATE_REMINDER,
      reminder: reminder({ id: 1, interval: 4 }),
    });

    expect(updated.map((c: { id: number }) => c.id)).toEqual([2, 2, 1, 1]);
    expect(dates(updated.filter((c: { id: number }) => c.id === 1))).toEqual(["2026-11-01", "2026-11-29"]);
  });

  it("RULE-005: removes a deleted reminder's copies", () => {
    const reminderTwo = expand({ id: 2 });
    const state = [...expand({ id: 1 }), ...reminderTwo];

    const remaining = recurringRemindersReducer(state, { type: DELETE_REMINDER, reminder: { id: 1 } });

    expect(remaining).toEqual(reminderTwo);
  });
});
