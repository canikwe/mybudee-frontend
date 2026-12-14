"use client";

import React from "react";
import { Header, Divider, Container } from "semantic-ui-react";
import moment from "moment";
import { ReminderOccurrence } from "../_models/Reminder.model";

interface Props {
  // A dated copy of a reminder, as the calendar (#54) shows it.
  reminder: ReminderOccurrence;
  handleClose?: () => void;
}

const ReminderShow = ({ reminder: { interval, msg, period, recurring, start, contact_name } }: Props) => {
  return (
    <React.Fragment>
      <Header as="h4" floated="left">
        {moment(start).format("ll")}
      </Header>
      <Header as="h2" floated="right">
        {" "}
        {msg}
      </Header>
      <Divider clearing />
      <Container>
        <p>{contact_name}</p>
        {recurring ? (
          <React.Fragment>
            <p>Recurring Event</p>
            <p>Interval (e.g. every 2 days, every 2 weeks): {interval}</p>
            <p>Period: {period}</p>
          </React.Fragment>
        ) : (
          <p>Non-Recurring Event</p>
        )}
      </Container>
    </React.Fragment>
  );
};

export default ReminderShow;
