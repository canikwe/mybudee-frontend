"use client";

import React, { useState } from "react";
import moment from "moment";
import { Loader, Segment, Dimmer, Divider, Checkbox } from "semantic-ui-react";
import RemindersSubList from "./RemindersSubList";
import ReminderSnooze from "./ReminderSnooze";
import { useAppSelector } from "../redux/hooks";
import { ReminderOccurrence } from "../_models/Reminder.model";

// Sorts the reminder copies into the dashboard's groups, relative to now.
const groupReminders = (recurringReminders: ReminderOccurrence[]) => {
  const todaysReminders: ReminderOccurrence[] = [];
  const thisWeeksReminders: ReminderOccurrence[] = [];
  const nextWeeksReminders: ReminderOccurrence[] = [];
  const upComingReminders: ReminderOccurrence[] = [];
  const today = moment();
  const weekFromToday = moment(new Date()).add(1, "weeks");
  const monthFromToday = moment(new Date()).add(1, "months");

  recurringReminders.forEach((r) => {
    const reminderDate = moment(r.start, "YYYYMMDD");
    if (today.isSame(reminderDate, "day")) {
      todaysReminders.push(r);
    } else if (reminderDate.isAfter(today, "day") && today.isSame(reminderDate, "week")) {
      thisWeeksReminders.push(r);
    } else if (reminderDate.isAfter(today, "week") && reminderDate.isSame(weekFromToday, "week")) {
      nextWeeksReminders.push(r);
    } else if (reminderDate.isAfter(today, "week") && reminderDate.isBefore(monthFromToday)) {
      upComingReminders.push(r);
    }
  });

  return { todaysReminders, thisWeeksReminders, nextWeeksReminders, upComingReminders };
};

const RemindersList = () => {
  const [prioritySort, updatePrioritySort] = useState(false);
  const recurringReminders = useAppSelector((state) => state.recurringReminders);
  const contacts = useAppSelector((state) => state.contacts);
  const featuredReminder = useAppSelector((state) => state.featuredReminder);
  const { todaysReminders, thisWeeksReminders, nextWeeksReminders, upComingReminders } =
    groupReminders(recurringReminders);

  // Snoozed last, then by priority if asked, then by date.
  const renderReminders = (reminders: ReminderOccurrence[]) => {
    if (prioritySort) {
      return [...reminders].sort(
        (a, b) => Number(a.snoozed) - Number(b.snoozed) || a.priority - b.priority || +a.start - +b.start
      );
    }
    return [...reminders].sort((a, b) => Number(a.snoozed) - Number(b.snoozed) || +a.start - +b.start);
  };

  // Never true now that the groups are always arrays; kept from the old app.
  if (!todaysReminders) {
    return (
      <Segment>
        <Dimmer active inverted>
          <Loader>Loading</Loader>
        </Dimmer>
      </Segment>
    );
  }

  return (
    <div className="reminders-container">
      <div className="reminders">
        <RemindersSubList reminders={renderReminders(todaysReminders)} contacts={contacts} title="Today's Reminders:" />

        <Divider />
        {thisWeeksReminders.length ? (
          <RemindersSubList
            reminders={renderReminders(thisWeeksReminders)}
            contacts={contacts}
            title="This Week's Reminders:"
          />
        ) : (
          <RemindersSubList
            reminders={renderReminders(nextWeeksReminders)}
            contacts={contacts}
            title="Next Week's Reminders:"
          />
        )}

        <Divider />

        <RemindersSubList
          reminders={renderReminders(upComingReminders)}
          contacts={contacts}
          title="Upcoming Reminders:"
        />
      </div>

      {!!featuredReminder.id ? <ReminderSnooze /> : null}
      <Checkbox
        slider
        label="Sort By Priority"
        checked={prioritySort}
        onChange={() => updatePrioritySort(!prioritySort)}
      />
    </div>
  );
};

export default RemindersList;
