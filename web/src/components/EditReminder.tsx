"use client";

import React from "react";
import { Modal } from "semantic-ui-react";
import ReminderForm from "./ReminderForm";
import { Contact } from "../_models/Contact.model";
import { Reminder } from "../_models/Reminder.model";

interface Props {
  modalOpen: boolean;
  modalClose: () => void;
  reminder: Reminder | null;
  contact: Contact;
}

const EditReminder = ({ modalOpen, modalClose, reminder, contact }: Props) => {
  return (
    <Modal open={modalOpen} onClose={() => modalClose()} size="tiny">
      <ReminderForm contact={contact} title={"Update reminder!"} reminder={reminder} handleClose={() => modalClose()} />
    </Modal>
  );
};

export default EditReminder;
