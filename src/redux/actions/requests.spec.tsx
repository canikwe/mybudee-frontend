// @vitest-environment jsdom
import type { Mock } from "vitest";
import { render } from "@testing-library/react";
import { toast } from "react-toastify";
import { addingContact, updatingContact, deletingContact } from "./contacts";
import { addingReminder, updatingReminder, deletingReminder } from "./reminders";
import { deletingEncounter } from "./encounters";
import { FALLBACK_REASON, NOT_FOUND_REASON } from "../../helper/refusal";
import {
  ADD_CONTACT,
  UPDATE_CONTACT,
  DELETE_CONTACT,
  ADD_REMINDER,
  UPDATE_REMINDER,
  DELETE_REMINDER,
  DELETE_ENCOUNTER,
} from "../types";

// Friend, reminder and encounter-delete requests (#96): each changes the page
// only once the API has done it. A refusal shows a toast saying what didn't
// happen and why; a network error or timeout shows the "couldn't reach the
// server" toast, and gives up after 30 seconds.

vi.mock("react-toastify", () => ({ toast: vi.fn() }));

const sam = { id: 3, first_name: "Sam", last_name: "Rivera", kind: "Friend", details: "", encounters: [] };
const contactParams = { contact: { first_name: "Sam", last_name: "Rivera", kind: "Friend", details: "" } };
const reminder = {
  id: 9,
  msg: "Call Sam",
  start_date: "2090-06-14",
  end_date: "2090-06-14",
  interval: 1,
  period: "daily",
  recurring: false,
  priority: 1,
  contact_id: 3,
};
const encounter = {
  id: 7,
  contact_id: 3,
  reminder_id: null,
  verb: "called",
  details: "",
  rating: 3,
  date: "2090-06-14",
};
const state = { contacts: [sam] };

type Thunk = (dispatch: Mock, getState: () => unknown, extra: unknown) => Promise<void>;

type Case = {
  name: string;
  thunk: () => unknown;
  method: string;
  route: RegExp;
  saved: { id: number };
  action: string;
  key: string;
  whatFailed: string;
};

const cases: Case[] = [
  {
    name: "addingContact",
    thunk: () => addingContact(contactParams),
    method: "POST",
    route: /\/contacts$/,
    saved: sam,
    action: ADD_CONTACT,
    key: "contact",
    whatFailed: "Sam wasn't added.",
  },
  {
    name: "updatingContact",
    // The edited name isn't saved yet, so the toast names the friend as shown.
    thunk: () => updatingContact(3, { contact: { ...contactParams.contact, first_name: "Samuel" } }),
    method: "PATCH",
    route: /\/contacts\/3$/,
    saved: sam,
    action: UPDATE_CONTACT,
    key: "contact",
    whatFailed: "Your changes to Sam weren't saved.",
  },
  {
    name: "deletingContact",
    thunk: () => deletingContact(sam as never),
    method: "DELETE",
    route: /\/contacts\/3$/,
    saved: sam,
    action: DELETE_CONTACT,
    key: "contact",
    whatFailed: "Sam wasn't removed.",
  },
  {
    name: "addingReminder",
    thunk: () => addingReminder({ ...reminder, id: null }),
    method: "POST",
    route: /\/reminders$/,
    saved: reminder,
    action: ADD_REMINDER,
    key: "reminder",
    whatFailed: "Your reminder wasn't saved.",
  },
  {
    name: "updatingReminder (edit)",
    thunk: () => updatingReminder(reminder),
    method: "PATCH",
    route: /\/reminders\/9$/,
    saved: reminder,
    action: UPDATE_REMINDER,
    key: "reminder",
    whatFailed: "Your changes to the reminder weren't saved.",
  },
  {
    name: "updatingReminder (snooze)",
    thunk: () => updatingReminder({ id: 9, snoozed: true, current: new Date("2090-06-14") }),
    method: "PATCH",
    route: /\/reminders\/9$/,
    saved: reminder,
    action: UPDATE_REMINDER,
    key: "reminder",
    whatFailed: "The reminder wasn't snoozed.",
  },
  {
    name: "deletingReminder",
    thunk: () => deletingReminder(reminder as never),
    method: "DELETE",
    route: /\/reminders\/9$/,
    saved: reminder,
    action: DELETE_REMINDER,
    key: "reminder",
    whatFailed: "The reminder wasn't deleted.",
  },
  {
    name: "deletingEncounter",
    thunk: () => deletingEncounter(encounter),
    method: "DELETE",
    route: /\/encounters\/7$/,
    saved: encounter,
    action: DELETE_ENCOUNTER,
    key: "encounter",
    whatFailed: "Your meeting with Sam wasn't deleted.",
  },
];

const answer = (status: number, body: unknown) =>
  Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) });

let fetchMock: Mock;

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("localStorage", { getItem: vi.fn(() => "token"), setItem: vi.fn() });
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.mocked(toast).mockClear();
});

const run = (c: Case) => {
  const dispatch = vi.fn();
  const pending = (c.thunk() as Thunk)(dispatch, () => state, undefined);
  return { dispatch, pending };
};

// Dispatches that change the page (appFetch's own error actions aside).
const changes = (dispatch: Mock, type: string) => dispatch.mock.calls.filter(([a]) => a?.type === type);

// The text of the refusal toast: its bold line, then the reason.
const toastText = () => {
  const { container } = render(<>{vi.mocked(toast).mock.calls[0][0] as React.ReactNode}</>);
  return {
    whatFailed: container.querySelector("strong")?.textContent,
    why: container.querySelector("strong + div")?.textContent,
  };
};

describe.each(cases)("$name", (c) => {
  it("sends the request and changes the page with the API's answer", async () => {
    fetchMock.mockImplementation(() => answer(202, c.saved));

    const { dispatch, pending } = run(c);
    await pending;

    expect(fetchMock.mock.calls[0][0]).toMatch(c.route);
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ method: c.method });
    expect(dispatch).toHaveBeenCalledWith({ type: c.action, [c.key]: c.saved });
    expect(toast).not.toHaveBeenCalled();
  });

  it("shows what didn't happen and the API's reason when it's refused, and changes nothing", async () => {
    fetchMock.mockImplementation(() => answer(422, { message: ["Contact must exist"] }));

    const { dispatch, pending } = run(c);
    await pending;

    expect(changes(dispatch, c.action)).toHaveLength(0);
    expect(toast).toHaveBeenCalledWith(expect.anything(), { type: "error" });
    expect(toastText()).toEqual({ whatFailed: c.whatFailed, why: "Contact must exist" });
  });

  it("says the page may be out of date on a 404", async () => {
    fetchMock.mockImplementation(() => answer(404, { message: "Not found" }));

    const { dispatch, pending } = run(c);
    await pending;

    expect(changes(dispatch, c.action)).toHaveLength(0);
    expect(toastText()).toEqual({ whatFailed: c.whatFailed, why: NOT_FOUND_REASON });
  });

  it("falls back to a general reason when the API gives none", async () => {
    fetchMock.mockImplementation(() => answer(500, { error: "Internal Server Error" }));

    const { pending } = run(c);
    await pending;

    expect(toastText()).toEqual({ whatFailed: c.whatFailed, why: FALLBACK_REASON });
  });

  it("treats a success answer with no record as refused", async () => {
    // contacts#create answers a failed save with 200 and a message.
    fetchMock.mockImplementation(() => answer(200, { message: "Ooop, dat ain't it" }));

    const { dispatch, pending } = run(c);
    await pending;

    expect(changes(dispatch, c.action)).toHaveLength(0);
    expect(toastText()).toEqual({ whatFailed: c.whatFailed, why: "Ooop, dat ain't it" });
  });

  it("shows the unreachable toast on a network error, and changes nothing", async () => {
    fetchMock.mockImplementation(() => Promise.reject(new TypeError("Failed to fetch")));

    const { dispatch, pending } = run(c);
    await pending;

    expect(changes(dispatch, c.action)).toHaveLength(0);
    expect(toast).toHaveBeenCalledTimes(1);
    expect(toast).toHaveBeenCalledWith(expect.stringMatching(/Couldn't reach the server/), {
      type: "error",
      toastId: "api-unreachable",
    });
  });

  it("gives up after 30 seconds with no answer and shows the unreachable toast", async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementation(
      (_url: string, init: RequestInit) =>
        new Promise((_resolve, reject) => {
          init.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
        })
    );

    const { dispatch, pending } = run(c);
    await vi.advanceTimersByTimeAsync(29_999);
    expect(toast).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    await pending;

    expect(changes(dispatch, c.action)).toHaveLength(0);
    expect(toast).toHaveBeenCalledWith(expect.stringMatching(/Couldn't reach the server/), {
      type: "error",
      toastId: "api-unreachable",
    });
  });
});

describe("deletingEncounter for a friend the page doesn't have", () => {
  it("says the meeting wasn't deleted without a name", async () => {
    fetchMock.mockImplementation(() => answer(404, { message: "Not found" }));

    await (deletingEncounter({ ...encounter, contact_id: 99 }) as unknown as Thunk)(vi.fn(), () => state, undefined);

    expect(toastText().whatFailed).toBe("Your meeting wasn't deleted.");
  });
});
