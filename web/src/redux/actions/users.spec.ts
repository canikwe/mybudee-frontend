import type { Mock } from "vitest";
import { toast } from "react-toastify";
import { addingUser, authenticatingUser, fetchingUser } from "./users";
import { CLEAR_LOADING, LOADING_USER } from "../types";

// The user actions' loading state (#83): each request first dispatches
// LOADING_USER, which shows the spinner, and loading must clear when the
// request fails or never gets an answer, so the user can try again.

vi.mock("react-toastify", () => ({ toast: vi.fn() }));

// The thunks only use dispatch. Cast them to that shape, so a spy can stand in.
type DispatchOnly = (dispatch: Mock) => void;
const run = (thunk: unknown) => {
  const dispatch = vi.fn();
  (thunk as DispatchOnly)(dispatch);
  return dispatch;
};

const credentials = { user: { username: "ada", password: "secret" } };
const loading = { type: LOADING_USER };
const cleared = { type: CLEAR_LOADING };

let fetchMock: Mock;

// A fetch whose request never gets an answer: like the real one, it rejects
// only when its signal aborts.
const stalledFetch = (_url: string, init: RequestInit) =>
  new Promise((_resolve, reject) => {
    init.signal?.addEventListener("abort", () => reject(new DOMException("The request was aborted.", "AbortError")));
  });

const answer = (data: unknown) => Promise.resolve({ json: () => Promise.resolve(data) });

beforeEach(() => {
  fetchMock = vi.fn(() => answer({}));
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("localStorage", { getItem: vi.fn(), setItem: vi.fn() });
  // A failed request logs its error; keep the test output clean.
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.mocked(toast).mockClear();
});

describe("LOADING_USER before each request", () => {
  it.each([
    ["login", () => authenticatingUser(credentials), "/login"],
    ["sign-up", () => addingUser(credentials.user), "/users"],
    ["profile fetch", () => fetchingUser(), "/profile"],
  ])("%s dispatches LOADING_USER before its request", (_name, action, route) => {
    const dispatch = run(action());

    expect(dispatch).toHaveBeenNthCalledWith(1, loading);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toMatch(new RegExp(`${route}$`));
    expect(dispatch.mock.invocationCallOrder[0]).toBeLessThan(fetchMock.mock.invocationCallOrder[0]);
  });
});

describe("login clears loading when it fails", () => {
  it("clears loading and shows the unreachable toast when the request fails", async () => {
    fetchMock.mockImplementation(() => Promise.reject(new TypeError("Failed to fetch")));

    const dispatch = run(authenticatingUser(credentials));

    await vi.waitFor(() => expect(dispatch).toHaveBeenCalledWith(cleared));
    expect(toast).toHaveBeenCalledWith(expect.stringMatching(/Couldn't reach the server/), {
      type: "error",
      toastId: "api-unreachable",
    });
  });

  it("clears loading once the request has had no answer for 30 seconds", async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementation(stalledFetch);

    const dispatch = run(authenticatingUser(credentials));

    await vi.advanceTimersByTimeAsync(29_999);
    expect(dispatch).not.toHaveBeenCalledWith(cleared);

    await vi.advanceTimersByTimeAsync(1);
    expect(dispatch).toHaveBeenCalledWith(cleared);
    expect(toast).toHaveBeenCalledWith(expect.stringMatching(/Couldn't reach the server/), expect.anything());
  });

  it("clears loading when the API refuses the username or password", async () => {
    fetchMock.mockImplementation(() => answer({ authenticated: false, message: "Invalid username or password" }));

    const dispatch = run(authenticatingUser(credentials));

    await vi.waitFor(() => expect(dispatch).toHaveBeenCalledWith(cleared));
    expect(toast).toHaveBeenCalledWith("Invalid username or password", { type: "error" });
  });
});
