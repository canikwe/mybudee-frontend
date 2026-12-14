// @vitest-environment jsdom
// Ported from the old app's Jest spec (#56).
import React from "react";
import { act, render, screen } from "@testing-library/react";
import Status, { STATUS_TIMEOUT_MS } from "./Status";

const originalEnv = process.env;
const fetchMock = vi.fn();

beforeEach(() => {
  process.env = { ...originalEnv, REACT_APP_BASE_URL: "https://api.example.com/api/v1", REACT_APP_ENV: "staging" };
  delete process.env.REACT_APP_COMMIT_REF;
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.useRealTimers();
});

afterAll(() => {
  process.env = originalEnv;
});

const respond = (ok: boolean, body: object = {}) =>
  fetchMock.mockResolvedValue({ ok, status: ok ? 200 : 503, json: () => Promise.resolve(body) });

describe("Status page", () => {
  it("shows this site's environment, commit and API address", async () => {
    respond(true, { status: "ok", environment: "staging", commit: "abc1234", database: "up" });
    process.env.REACT_APP_COMMIT_REF = "def5678";

    render(<Status />);

    expect(screen.getAllByText("staging")[0]).toBeInTheDocument();
    expect(screen.getByText("def5678")).toBeInTheDocument();
    expect(screen.getByText("https://api.example.com/api/v1")).toBeInTheDocument();
    await screen.findByText("Up");
  });

  it('shows "unknown" when the build has no commit', async () => {
    respond(true, { status: "ok", environment: "staging", commit: "abc1234", database: "up" });

    render(<Status />);

    expect(screen.getByText("unknown")).toBeInTheDocument();
    await screen.findByText("Up");
  });

  it("asks the API's /status at the server root, not under /api/v1", async () => {
    respond(true, { status: "ok", environment: "staging", commit: "abc1234", database: "up" });

    render(<Status />);

    await screen.findByText("Up");
    expect(fetchMock).toHaveBeenCalledWith("https://api.example.com/status", expect.anything());
  });

  it("shows the API as up, with its environment, commit and database, when /status returns 200", async () => {
    respond(true, { status: "ok", environment: "production", commit: "abc1234", database: "up" });

    render(<Status />);

    expect(await screen.findByText("Up")).toBeInTheDocument();
    expect(screen.getByText("production")).toBeInTheDocument();
    expect(screen.getByText("abc1234")).toBeInTheDocument();
    expect(screen.getByText("Database")).toBeInTheDocument();
  });

  it("shows the API as down when /status returns an error", async () => {
    respond(false, { status: "error", database: "down" });

    render(<Status />);

    expect(await screen.findByText("Down")).toBeInTheDocument();
    expect(screen.getByText("Couldn't reach the API at its /status address.")).toBeInTheDocument();
  });

  it("shows the API as down when it can't be reached", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));

    render(<Status />);

    expect(await screen.findByText("Down")).toBeInTheDocument();
  });

  it("resolves a relative API address against the site's own origin", async () => {
    respond(true, { status: "ok", environment: "staging", commit: "abc1234", database: "up" });
    process.env.REACT_APP_BASE_URL = "/api/v1";

    render(<Status />);

    await screen.findByText("Up");
    expect(fetchMock).toHaveBeenCalledWith(`${window.location.origin}/status`, expect.anything());
  });

  it("shows the API as down, without a request, when the API address is invalid", async () => {
    process.env.REACT_APP_BASE_URL = "http://";

    render(<Status />);

    expect(await screen.findByText("Down")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows the API as down when /status doesn't answer in time", async () => {
    // shouldAdvanceTime keeps findByText's polling running under fake timers.
    vi.useFakeTimers({ shouldAdvanceTime: true });
    fetchMock.mockImplementation(
      (_url: string, { signal }: { signal: AbortSignal }) =>
        new Promise((_resolve, reject) => signal.addEventListener("abort", () => reject(new Error("aborted"))))
    );

    render(<Status />);
    expect(screen.getByText("Checking")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(STATUS_TIMEOUT_MS);
    });

    expect(await screen.findByText("Down")).toBeInTheDocument();
  });

  it("shows the API as down, without a request, when no API address is set", async () => {
    delete process.env.REACT_APP_BASE_URL;

    render(<Status />);

    expect(await screen.findByText("Down")).toBeInTheDocument();
    expect(screen.getByText("not set")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
