"use client";

import React, { useState } from "react";
import { Modal, Button, Header } from "semantic-ui-react";
import { formatReminderToast } from "../helper/functions";
import { updatingReminder, setFeaturedReminder } from "../redux/actions";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { Reminder, ReminderSnoozeParams } from "../_models/Reminder.model";
import EncounterForm from "./EncounterForm";

// The dialog for a due reminder: log a meeting, or snooze it anyway. Both snooze it.
const ReminderSnooze = () => {
  const dispatch = useAppDispatch();
  const contacts = useAppSelector((state) => state.contacts);
  // Only rendered while a reminder is featured, so these fields are set.
  const featuredReminder = useAppSelector((state) => state.featuredReminder) as Reminder;
  const [encounterModal, updateEncounterModal] = useState(false);
  const snoozedReminder: ReminderSnoozeParams = { id: featuredReminder.id, snoozed: true, current: new Date() };
  const reminderAction = formatReminderToast(featuredReminder, contacts);

  const handleSnooze = (e: React.MouseEvent) => {
    e.stopPropagation();
    dispatch(setFeaturedReminder({}));
    dispatch(updatingReminder(snoozedReminder));
  };

  const getContact = () => {
    return contacts.find((c) => c.id === featuredReminder.contact_id)!;
  };

  return (
    <Modal basic closeIcon size="small" open={!!featuredReminder.id} onClose={() => dispatch(setFeaturedReminder({}))}>
      <Header icon="bell slash" content="Snooze Reminder" />
      <Modal.Content>
        <p>Did you remember to {reminderAction[0].toLowerCase() + reminderAction.slice(1)}?</p>
      </Modal.Content>
      <Modal.Actions>
        <EncounterForm
          open={encounterModal}
          handleOpen={updateEncounterModal}
          handleSnooze={handleSnooze}
          contact={getContact()}
        />

        <Button
          color="grey"
          icon="checkmark"
          labelPosition="left"
          content="No, snooze anyway."
          inverted
          onClick={handleSnooze}
        />
      </Modal.Actions>
    </Modal>
  );
};

export default ReminderSnooze;
