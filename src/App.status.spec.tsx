import React from "react";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { applyMiddleware, createStore } from "redux";
import thunk from "redux-thunk";
import { render, screen } from "@testing-library/react";
import rootReducer from "./redux/reducers";
import App from "./App";

const originalEnv = process.env;

beforeEach(() => {
  process.env = { ...originalEnv, REACT_APP_BASE_URL: "https://api.example.com/api/v1" };
  localStorage.setItem("token", "saved-token");
  global.fetch = jest.fn((url: string) =>
    url.endsWith("/status")
      ? Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ status: "ok", environment: "staging", commit: "abc1234", database: "up" }),
        })
      : new Promise(() => {})
  ) as unknown as typeof fetch;
});

afterEach(() => {
  process.env = originalEnv;
  localStorage.clear();
  window.history.pushState({}, "", "/");
});

it.each(["/status", "/status/", "/STATUS"])("shows %s while a saved login is still being checked", async (path) => {
  window.history.pushState({}, "", path);
  const store = createStore(rootReducer, applyMiddleware(thunk));

  render(
    <BrowserRouter>
      <Provider store={store}>
        <App />
      </Provider>
    </BrowserRouter>
  );

  expect(store.getState().loading).toBe(true);
  expect(screen.getByRole("heading", { name: "Status" })).toBeInTheDocument();
  expect(await screen.findByText("Up")).toBeInTheDocument();
});
