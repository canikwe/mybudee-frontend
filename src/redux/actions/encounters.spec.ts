import type { Mock } from "vitest";
import { toast } from "react-toastify";
import { creatingEncounter, SaveResult } from "./encounters";
import { reasonFrom } from "../../helper/fetch";
import { CREATE_ENCOUNTER } from "../types";

// Saving an encounter (#93): the Activity Feed gets the encounter only once the
// API has saved it, and a refused save resolves with the API's reason, if any,
// so the form can say why.

vi.mock("react-toastify", () => ({ toast: vi.fn() }));

const params = { contact_id: 1, verb: "call", details: "", rating: 3, date: "2090-06-14" };
const saved = { id: 7, contact_id: 1, reminder_id: null, verb: "called", details: "", rating: 3, date: "2090-06-14" };

// The thunk only uses dispatch. Cast it to that shape, so a spy can stand in.
type DispatchOnly = (dispatch: Mock) => Promise<SaveResult>;
const save = async () => {
  const dispatch = vi.fn();
  const result = await (creatingEncounter(params) as unknown as DispatchOnly)(dispatch);
  return { dispatch, result };
};

const answer = (status: number, body: unknown) =>
  Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) });
// Like the test API's 500: an HTML/plain-text page, so json() fails.
const notJson = (status: number) =>
  Promise.resolve({ ok: false, status, json: () => Promise.reject(new SyntaxError("Unexpected token <")) });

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

const added = (dispatch: Mock) => dispatch.mock.calls.filter(([a]) => a?.type === CREATE_ENCOUNTER);

describe("creatingEncounter", () => {
  it("posts the encounter and adds the saved one to the feed", async () => {
    fetchMock.mockImplementation(() => answer(201, saved));

    const { dispatch, result } = await save();

    expect(fetchMock.mock.calls[0][0]).toMatch(/\/encounters$/);
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ method: "POST", body: JSON.stringify({ encounter: params }) });
    expect(result).toEqual({ status: "saved" });
    expect(dispatch).toHaveBeenCalledWith({ type: CREATE_ENCOUNTER, encounter: saved });
  });

  it.each([
    ["a 422 (after backend #58)", 422, { message: ["Verb can't be blank"] }],
    ["today's 406 for a failed validation", 406, { message: ["Verb can't be blank"] }],
    ["an errors object", 422, { errors: { verb: ["can't be blank"] } }],
  ])("resolves refused with the API's reason for %s, and adds nothing", async (_name, status, body) => {
    fetchMock.mockImplementation(() => answer(status, body));

    const { dispatch, result } = await save();

    expect(result).toEqual({ status: "refused", reason: "Verb can't be blank" });
    expect(added(dispatch)).toHaveLength(0);
    expect(toast).not.toHaveBeenCalled();
  });

  it("resolves refused with no reason for today's 500 with a plain-text body, without the unreachable toast", async () => {
    fetchMock.mockImplementation(() => notJson(500));

    const { dispatch, result } = await save();

    expect(result).toEqual({ status: "refused", reason: undefined });
    expect(added(dispatch)).toHaveLength(0);
    expect(toast).not.toHaveBeenCalled();
  });

  it("resolves refused with no reason for a JSON error that gives none", async () => {
    fetchMock.mockImplementation(() => answer(500, { status: 500, error: "Internal Server Error" }));

    const { result } = await save();

    expect(result).toEqual({ status: "refused", reason: undefined });
  });

  it("resolves refused when a success answer holds no encounter", async () => {
    fetchMock.mockImplementation(() => answer(200, {}));

    const { dispatch, result } = await save();

    expect(result).toEqual({ status: "refused" });
    expect(added(dispatch)).toHaveLength(0);
  });

  it("resolves failed and shows the unreachable toast on a network error", async () => {
    fetchMock.mockImplementation(() => Promise.reject(new TypeError("Failed to fetch")));

    const { dispatch, result } = await save();

    expect(result).toEqual({ status: "failed" });
    expect(added(dispatch)).toHaveLength(0);
    expect(toast).toHaveBeenCalledWith(expect.stringMatching(/Couldn't reach the server/), {
      type: "error",
      toastId: "api-unreachable",
    });
  });

  it("gives up after 30 seconds with no answer", async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementation(
      (_url: string, init: RequestInit) =>
        new Promise((_resolve, reject) => {
          init.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
        })
    );
    const dispatch = vi.fn();
    const pending = (creatingEncounter(params) as unknown as DispatchOnly)(dispatch);

    await vi.advanceTimersByTimeAsync(29_999);
    expect(toast).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);

    expect(await pending).toEqual({ status: "failed" });
  });
});

describe("reasonFrom", () => {
  it.each([
    [{ message: "Please log in" }, "Please log in"],
    [{ message: ["Verb can't be blank", "Date can't be blank"] }, "Verb can't be blank. Date can't be blank"],
    [{ errors: ["Verb can't be blank"] }, "Verb can't be blank"],
    [{ errors: { verb: ["can't be blank"], contact_id: ["must exist"] } }, "Verb can't be blank. Contact must exist"],
    [{ message: [] }, undefined],
    [{ message: "  " }, undefined],
    [{ error: "Internal Server Error" }, undefined],
    [null, undefined],
    ["oops", undefined],
  ])("reads %j as %j", (body, reason) => {
    expect(reasonFrom(body)).toBe(reason);
  });
});
