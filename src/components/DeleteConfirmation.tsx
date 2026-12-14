"use client";

import React, { useState } from "react";
import { Modal, Button, Header } from "semantic-ui-react";
import { deletingReminder } from "../redux/actions";
import { useAppDispatch } from "../redux/hooks";
import { Reminder } from "../_models/Reminder.model";

interface Props {
  reminder: Reminder;
  // Closes the calendar's reminder dialog once the reminder is deleted.
  handleClose: () => void;
}

const DeleteConfirmation = ({ reminder, handleClose }: Props) => {
  const dispatch = useAppDispatch();
  const [open, setOpen] = useState(false);

  return (
    <Modal
      trigger={<Button content="Delete Reminder" onClick={() => setOpen(true)} />}
      size="mini"
      open={open}
      onClose={() => setOpen(false)}
    >
      <Header icon="trash" content="Delete this reminder?" />
      <Modal.Content>
        <p>
          This will delete all recurrances and is an irreversible action. Are you sure you want to proceed?
        </p>
      </Modal.Content>
      <Modal.Actions>
        <Button negative content="No" onClick={() => setOpen(false)} />
        <Button
          positive
          icon="checkmark"
          labelPosition="right"
          content="Yes"
          onClick={() => {
            dispatch(deletingReminder(reminder));
            handleClose();
          }}
        />
      </Modal.Actions>
    </Modal>
  );
};

export default DeleteConfirmation;
