// @vitest-environment jsdom
// Ported from the old app's App.spec.tsx and App.status.spec.tsx (#56). Next.js
// renders the page as App's children, so each test passes the page in.
import React from "react";
import { Provider } from "react-redux";
import { applyMiddleware, createStore } from "redux";
import thunk from "redux-thunk";
import { render, screen } from "@testing-library/react";
import rootReducer from "./redux/reducers";
import App from "./App";
import Status from "./views/Status/Status";

const nav = vi.hoisted(() => ({ pathname: "/" }));
vi.mock("next/navigation", () => ({
  usePathname: () => nav.pathname,
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

const originalEnv = process.env;

const renderApp = (page: React.ReactElement) => {
  const store = createStore(rootReducer, applyMiddleware(thunk));
  render(
    <Provider store={store}>
      <App>{page}</App>
    </Provider>
  );
  return store;
};

beforeEach(() => {
  process.env = { ...originalEnv, REACT_APP_BASE_URL: "https://api.example.com/api/v1" };
  // /status answers; the profile request never does, so a saved login stays
  // "being checked".
  vi.stubGlobal(
    "fetch",
    vi.fn((url: string) =>
      url.endsWith("/status")
        ? Promise.resolve({
            ok: true,
            json: () => Promise.resolve({ status: "ok", environment: "staging", commit: "abc1234", database: "up" }),
          })
        : new Promise(() => {})
    )
  );
});

afterEach(() => {
  process.env = originalEnv;
  localStorage.clear();
  vi.unstubAllGlobals();
});

it("renders welcome message", () => {
  nav.pathname = "/login";
  renderApp(<p>page</p>);
  expect(screen.getByText("myNetwork")).toBeInTheDocument();
});

it.each(["/status", "/status/", "/STATUS"])("shows %s while a saved login is still being checked", async (path) => {
  nav.pathname = path;
  localStorage.setItem("token", "saved-token");

  const store = renderApp(<Status />);

  expect(store.getState().loading).toBe(true);
  expect(screen.getByRole("heading", { name: "Status" })).toBeInTheDocument();
  expect(await screen.findByText("Up")).toBeInTheDocument();
});

it("shows the spinner, not the page, on other paths while a saved login is being checked", () => {
  nav.pathname = "/friends";
  localStorage.setItem("token", "saved-token");

  const store = renderApp(<p>friends page</p>);

  expect(store.getState().loading).toBe(true);
  expect(screen.queryByText("friends page")).not.toBeInTheDocument();
});
