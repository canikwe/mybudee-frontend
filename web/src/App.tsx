"use client";

import React, { useCallback, useEffect } from "react";
import "./App.scss";
import { usePathname } from "next/navigation";
import { testAction, fetchingUser, notifyReminders, clearLoading } from "./redux/actions";
import NavBar from "./components/NavBar";
import { Icon } from "semantic-ui-react";
import { formatReminderToast } from "./helper/functions";
import Footer from "./components/Footer";
import { Reminder } from "./_models/Reminder.model";
import { ToastContainer, toast } from "react-toastify";
import { useAppDispatch, useAppSelector } from "./redux/hooks";

// Pages that stay on screen while the user loads: /status is public and reports
// on the API, so it mustn't wait for the login check, and the login and sign-up
// forms show their own progress. Matches /login, /login/ and /LOGIN, like
// react-router's exact matchPath.
const NO_SPINNER_PATHS = /^\/(status|login|signup)\/?$/i;

export default function App({ children }: { children: React.ReactNode }) {
  const { reminders, contacts, loading } = useAppSelector((state) => state);
  const dispatch = useAppDispatch();
  const pathname = usePathname();

  useEffect(loginUser, [dispatch]);

  function loginUser() {
    dispatch(testAction());
    const token = localStorage.getItem("token");
    if (token) {
      dispatch(fetchingUser());
    } else {
      dispatch(clearLoading());
    }
  }

  function sendReminderNotifications() {
    reminders.forEach(sendReminderNotification);
  }

  const alerts = useCallback(
    (reminder: Reminder) => {
      return reminder.match ? toast(formatReminderToast(reminder, contacts)) : null;
    },
    [contacts]
  );

  const sendReminderNotification = useCallback(
    (reminder: Reminder) => {
      if (reminder.match && !reminder.notified && !reminder.snoozed) {
        alerts(reminder);
        dispatch(notifyReminders(reminder));
      }
    },
    [dispatch, alerts]
  );

  useEffect(sendReminderNotifications, [reminders, dispatch, alerts, sendReminderNotification]);

  if (loading && !NO_SPINNER_PATHS.test(pathname)) {
    return (
      <div className="App">
        <NavBar />
        <div className="loading">
          <Icon name="spinner" loading size="massive" />
        </div>
      </div>
    );
  } else {
    return (
      <div className="App">
        <NavBar />
        {/* react-toastify 9, in the old app, closed a toast when clicked; 11 doesn't by default. */}
        <ToastContainer closeOnClick />
        <main className="main-content">{children}</main>
        <Footer />
      </div>
    );
  }
}
