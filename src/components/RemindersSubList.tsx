"use client";

import React from "react";
import moment from "moment";
import { List, Button, SemanticCOLORS } from "semantic-ui-react";
import { formatReminderToast } from "../helper/functions";
import { setFeaturedReminder } from "../redux/actions";
import { useAppDispatch } from "../redux/hooks";
import { Contact } from "../_models/Contact.model";
import { ReminderOccurrence } from "../_models/Reminder.model";

interface Props {
  reminders: ReminderOccurrence[];
  contacts: Contact[];
  // Such as "Today's Reminders:". Today's list gets the Snooze buttons.
  title: string;
}

const displayPriorityColor = (r: ReminderOccurrence): SemanticCOLORS => {
  switch (r.priority) {
    case 1:
      return "red";
    case 2:
      return "yellow";
    case 3:
      return "blue";
    case 4:
      return "grey";
    default:
      return "blue";
  }
};

const RemindersSubList = ({ reminders, contacts, title }: Props) => {
  const dispatch = useAppDispatch();

  return (
    <>
      <h4>{title}</h4>
      <List>
        {reminders.length === 0
          ? "None"
          : reminders.map((r, key) => (
              <List.Item key={key} disabled={r.snoozed ? true : false}>
                {!r.snoozed && title.includes("Today") ? (
                  <List.Content floated="right">
                    <Button onClick={() => dispatch(setFeaturedReminder(r))} color="yellow">
                      Snooze
                    </Button>
                  </List.Content>
                ) : null}
                <List.Icon
                  name={r.snoozed && title.includes("Today") ? "bell slash outline" : "bell outline"}
                  color={displayPriorityColor(r)}
                />
                <List.Content>
                  <List.Header>{formatReminderToast(r, contacts)} </List.Header>
                  <List.Description as="a">{moment(r.start).format("MMMM Do, YYYY")}</List.Description>
                </List.Content>
              </List.Item>
            ))}
      </List>
    </>
  );
};

export default RemindersSubList;
