"use client";

import React, { useState } from "react";
import { Dropdown, Input, Button, Modal, DropdownProps, InputOnChangeData } from "semantic-ui-react";
import moment from "moment";
import { addingReminder, updatingReminder } from "../redux/actions";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { Contact } from "../_models/Contact.model";
import { Reminder, ReminderParams } from "../_models/Reminder.model";

interface Props {
  title: string;
  // The friend the new reminder is for. The calendar (#54) passes null when it
  // edits a reminder.
  contact: Contact | null;
  // Set when editing.
  reminder?: Reminder | null;
  // Called with the modal to close, a leftover of the old class component:
  // "newReminderModal" when cancelling, whether creating or editing.
  handleClose: (modal: "newReminderModal" | "editReminderModal") => void;
}

const periodDropdown = [
  { key: "daily", text: "day(s)", value: "daily" },
  { key: "weekly", text: "week(s)", value: "weekly" },
  { key: "monthly", text: "month(s)", value: "monthly" },
  { key: "yearly", text: "year(s)", value: "yearly" },
];

const recurringDropdown = [
  { key: "on", text: "on", value: false },
  { key: "every", text: "every", value: true },
];

const priorityDropdown = [
  { key: "high", text: "extremely important", value: 1 },
  { key: "medium", text: "important", value: 2 },
  { key: "low", text: "kind of important", value: 3 },
  { key: "none", text: "not at all important", value: 4 },
];

const initialState = (reminder: Reminder | null | undefined, contact: Contact | null): ReminderParams => ({
  id: reminder ? reminder.id : null,
  msg: reminder ? reminder.msg : "",
  start_date: reminder ? moment(reminder.start_date).format("YYYY-MM-DD") : moment().format("YYYY-MM-DD"),
  end_date: reminder ? moment(reminder.end_date).format("YYYY-MM-DD") : "",
  interval: reminder ? reminder.interval : 1,
  period: reminder ? reminder.period : "daily",
  recurring: reminder ? reminder.recurring : false,
  priority: reminder ? reminder.priority : 1,
  contact_id: reminder ? reminder.contact_id : contact!.id,
});

const ReminderForm = ({ title, contact, reminder, handleClose }: Props) => {
  const dispatch = useAppDispatch();
  const loading = useAppSelector((state) => state.loading);
  const [form, setForm] = useState<ReminderParams>(() => initialState(reminder, contact));

  const handleChange = (_e: React.ChangeEvent<HTMLInputElement>, { name, value }: InputOnChangeData) =>
    setForm((f) => ({ ...f, [name]: value }));

  const handlePeriodChange = (_e: React.SyntheticEvent, { value }: DropdownProps) =>
    setForm((f) => ({ ...f, period: value as string }));
  const handlePriorityChange = (_e: React.SyntheticEvent, { value }: DropdownProps) =>
    setForm((f) => ({ ...f, priority: parseInt(String(value)) }));
  // A first start date also fills in an empty end date.
  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const start_date = e.target.value;
    setForm((f) => (f.end_date === "" ? { ...f, start_date, end_date: start_date } : { ...f, start_date }));
  };
  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const end_date = e.target.value;
    setForm((f) => ({ ...f, end_date }));
  };
  const toggleRecurring = () => setForm((f) => ({ ...f, recurring: !f.recurring }));

  // As in the old form; it only shows if the form stays open after saving.
  const resetForm = () => setForm((f) => ({ ...f, msg: "", contact_id: 1 }));

  const handleSubmit = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newReminder = { ...form };
    if (!form.recurring) {
      newReminder.end_date = newReminder.start_date;
    }
    if (form.msg === "" || form.start_date === "") {
      alert("You are missing some values there, bud");
    } else if (reminder) {
      dispatch(updatingReminder(newReminder));
      handleClose("editReminderModal");
      resetForm();
    } else {
      dispatch(addingReminder(newReminder));
      handleClose("newReminderModal");
      resetForm();
    }
  };

  if (loading) {
    return <h2>Loading...</h2>;
  }

  return (
    <>
      <Modal.Header as="h2" attached="top">
        {title}
      </Modal.Header>

      <Modal.Content>
        <span>
          I want to{" "}
          <Input
            placeholder="call, text, etc..."
            transparent
            type="text"
            name="msg"
            value={form.msg}
            onChange={handleChange}
          />
          {contact?.name}{" "}
          <Dropdown
            name="recurring"
            options={recurringDropdown}
            onChange={toggleRecurring}
            value={form.recurring}
            inline
          />
          {form.recurring ? (
            <>
              <Input transparent type="number" name="interval" value={form.interval} onChange={handleChange} min="1" />

              <Dropdown
                name="period"
                options={periodDropdown}
                onChange={handlePeriodChange}
                value={form.period}
                inline
              />
              <br />
              <span>starting on</span>
            </>
          ) : null}
          <input
            type="date"
            className="date-picker"
            name="start_date"
            value={form.start_date}
            onChange={handleStartDateChange}
          />
          <span>
            {!form.recurring ? <br /> : null}
            This is{" "}
            <Dropdown
              name="priority"
              options={priorityDropdown}
              onChange={handlePriorityChange}
              value={form.priority}
              inline
            />
          </span>
          {form.recurring ? (
            <>
              and should end on
              <input
                type="date"
                className="date-picker"
                name="end_date"
                value={form.end_date}
                onChange={handleEndDateChange}
              />
            </>
          ) : null}
        </span>
      </Modal.Content>
      <Modal.Actions>
        <Button onClick={handleSubmit}>Remind Me!</Button>
        <Button
          onClick={(e) => {
            e.stopPropagation();
            handleClose("newReminderModal");
          }}
        >
          Nevermind
        </Button>
      </Modal.Actions>
    </>
  );
};

export default ReminderForm;
