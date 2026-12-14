"use client";

import React from "react";
import { Provider } from "react-redux";
import store from "./redux/store";
import App from "./App";

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <App>{children}</App>
    </Provider>
  );
}
