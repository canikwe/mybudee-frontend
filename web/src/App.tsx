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

// Matches /status, /status/ and /STATUS, like react-router's exact matchPath.
const STATUS_PATH = /^\/status\/?$/i;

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

  // /status is public and reports on the API, so it mustn't wait for the login check.
  if (loading && !STATUS_PATH.test(pathname)) {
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
        <ToastContainer />
        <main className="main-content">{children}</main>
        <Footer />
      </div>
    );
  }
}
