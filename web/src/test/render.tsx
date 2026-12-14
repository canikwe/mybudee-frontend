import React, { ReactElement } from "react";
import { Provider } from "react-redux";
import { createStore } from "redux";
import { render, RenderOptions } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import rootReducer from "../redux/reducers";

// Renders a component with a fresh store, plus a user-event instance: the old
// app's utils/test-utils, without react-router (#56). The store starts with
// `loading` true, as the app does while it checks a saved login; pass
// { loading: false } for a page that's ready.
export function renderWithStore(
  ui: ReactElement,
  { loading = true, ...options }: Omit<RenderOptions, "wrapper"> & { loading?: boolean } = {}
) {
  const store = createStore(rootReducer, { loading });
  const user = userEvent.setup();
  const Wrapper = ({ children }: { children: React.ReactNode }) => <Provider store={store}>{children}</Provider>;
  return { ...render(ui, { wrapper: Wrapper, ...options }), user, store };
}
