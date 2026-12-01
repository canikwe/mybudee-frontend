import React from "react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { applyMiddleware, createStore } from "redux";
import thunk from "redux-thunk";
import { fireEvent, render, screen, within } from "@testing-library/react";
import rootReducer from "../redux/reducers";
import { FETCHED_USER } from "../redux/types";
import RemindersList from "./RemindersList";
import Homepage from "../containers/Homepage";

// Characterization tests: they record how the dashboard groups, sorts, colours
// and ranks things today (RULE-007, RULE-009 and RULE-010 in BUSINESS_RULES.md).
// The logic lives inside connected components, so these render them with the
// real store rather than call the functions directly. "Today" is frozen.

const TODAY = new Date(2026, 10, 22, 10, 0, 0); // Sunday 22 November 2026, 10:00

type Encounter = { id: number };
const contact = (id: number, first_name: string, meetings = 0) => ({
  id,
  first_name,
  last_name: "Test",
  name: `${first_name} Test`,
  kind: "Friend",
  created_at: "2026-11-01T00:00:00Z",
  encounters: Array.from({ length: meetings }, (_, i): Encounter => ({ id: id * 100 + i })),
});

let nextId = 1;
const oneOff = (msg: string, date: string, extra: Record<string, unknown> = {}) => ({
  id: nextId++,
  msg,
  contact_id: 1,
  interval: 1,
  period: "daily",
  recurring: false,
  snoozed: false,
  priority: 2,
  start_date: date,
  end_date: date,
  ...extra,
});

const storeWith = (reminders: object[], contacts = [contact(1, "Ada", 1)]) => {
  const store = createStore(rootReducer, applyMiddleware(thunk));
  store.dispatch({ type: FETCHED_USER, payload: { user: { id: 1, first_name: "Robin" }, reminders, contacts } });
  return store;
};

const renderWith = (ui: React.ReactElement, store: ReturnType<typeof storeWith>) =>
  render(
    <Provider store={store}>
      <MemoryRouter>{ui}</MemoryRouter>
    </Provider>
  );

const listUnder = (heading: string) => within(screen.getByText(heading).nextElementSibling as HTMLElement);
const titlesUnder = (heading: string) =>
  listUnder(heading)
    .queryAllByRole("listitem")
    .map((item) => item.querySelector(".header")?.textContent?.trim());

beforeEach(() => {
  nextId = 1;
  jest.useFakeTimers("modern");
  jest.setSystemTime(TODAY);
});

afterEach(() => {
  jest.useRealTimers();
});

describe("Dashboard reminder groups", () => {
  it("RULE-007: puts copies into Today, This Week and Upcoming, and hides past, next-week and far-off ones", () => {
    const reminders = [
      oneOff("past", "2026-11-21"),
      oneOff("today", "2026-11-22"),
      oneOff("tuesday", "2026-11-24"),
      oneOff("next week", "2026-11-30"),
      oneOff("in december", "2026-12-10"),
      oneOff("too far", "2026-12-23"),
    ];

    renderWith(<RemindersList />, storeWith(reminders));

    expect(titlesUnder("Today's Reminders:")).toEqual(["Today Ada"]);
    expect(titlesUnder("This Week's Reminders:")).toEqual(["Tuesday Ada"]);
    expect(screen.queryByText("Next Week's Reminders:")).not.toBeInTheDocument();
    expect(titlesUnder("Upcoming Reminders:")).toEqual(["In december Ada"]);
    expect(screen.queryByText(/Past Ada|Next week Ada|Too far Ada/)).not.toBeInTheDocument();
  });

  it("RULE-007: shows Next Week instead of This Week when nothing else is due this week", () => {
    renderWith(<RemindersList />, storeWith([oneOff("next week", "2026-11-30")]));

    expect(screen.queryByText("This Week's Reminders:")).not.toBeInTheDocument();
    expect(titlesUnder("Next Week's Reminders:")).toEqual(["Next week Ada"]);
  });

  it('RULE-007: shows "None" for an empty group', () => {
    renderWith(<RemindersList />, storeWith([]));

    expect(screen.getByText("Today's Reminders:").nextElementSibling).toHaveTextContent("None");
  });
});

describe("Dashboard reminder sorting and colours", () => {
  const todays = () => [
    oneOff("low", "2026-11-22", { priority: 3 }),
    oneOff("snoozed", "2026-11-22", { priority: 1, snoozed: true }),
    oneOff("medium", "2026-11-22", { priority: 2 }),
  ];

  it("RULE-007: lists snoozed reminders last, otherwise in date order", () => {
    renderWith(<RemindersList />, storeWith(todays()));

    expect(titlesUnder("Today's Reminders:")).toEqual(["Low Ada", "Medium Ada", "Snoozed Ada"]);
  });

  it("RULE-007: sorts by priority after the snoozed split when Sort By Priority is on", () => {
    renderWith(<RemindersList />, storeWith(todays()));

    fireEvent.click(screen.getByRole("checkbox"));
    expect(screen.getByRole("checkbox")).toBeChecked();

    expect(titlesUnder("Today's Reminders:")).toEqual(["Medium Ada", "Low Ada", "Snoozed Ada"]);
  });

  it("RULE-007: gives a Snooze button only to today's reminders that aren't snoozed", () => {
    renderWith(<RemindersList />, storeWith(todays()));

    expect(listUnder("Today's Reminders:").getAllByRole("button", { name: "Snooze" })).toHaveLength(2);
  });

  it("colours the bell by priority: 1 red, 2 yellow, 3 blue, 4 grey, anything else blue", () => {
    const priorities = [1, 2, 3, 4, 9];
    renderWith(
      <RemindersList />,
      storeWith(priorities.map((p) => oneOff(`priority ${p}`, "2026-11-25", { priority: p })))
    );

    const colours = listUnder("This Week's Reminders:")
      .getAllByRole("listitem")
      .map((item) => {
        const icon = item.querySelector("i.icon") as HTMLElement;
        return ["red", "yellow", "blue", "grey"].find((c) => icon.classList.contains(c));
      });
    expect(colours).toEqual(["red", "yellow", "blue", "grey", "blue"]);
  });
});

describe("Dashboard friend rankings", () => {
  const counts: [string, number][] = [
    ["A", 5],
    ["B", 0],
    ["C", 2],
    ["D", 2],
    ["E", 1],
    ["F", 7],
  ];
  const ranked = counts.map(([name, meetings], i) => contact(i + 1, name, meetings));
  const namesUnder = (heading: string) =>
    Array.from((screen.getByText(heading).parentElement as HTMLElement).querySelectorAll(".header")).map((h) =>
      h.textContent?.replace(" Test", "")
    );

  it("RULE-009: Flourishing Friends shows the top 4 by meeting count, only friends with meetings", () => {
    renderWith(<Homepage />, storeWith([], ranked));

    expect(namesUnder("Flourishing Friends")).toEqual(["F", "A", "C", "D"]);
  });

  it("RULE-010: Water Me Please shows only friends with no meetings (legacy defect)", () => {
    renderWith(<Homepage />, storeWith([], ranked));

    expect(namesUnder("Water Me Please")).toEqual(["B"]);
  });

  it("RULE-010: Water Me Please is empty when no friend has any meetings (legacy defect)", () => {
    renderWith(<Homepage />, storeWith([], [contact(1, "A"), contact(2, "B")]));

    expect(namesUnder("Flourishing Friends")).toEqual([]);
    expect(namesUnder("Water Me Please")).toEqual([]);
  });
});
