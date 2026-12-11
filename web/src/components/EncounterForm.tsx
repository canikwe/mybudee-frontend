"use client";

import React, { useState } from "react";
import { Modal, Button, Form, Input, TextArea, Rating, InputOnChangeData, TextAreaProps } from "semantic-ui-react";
import moment from "moment";
import { creatingEncounter, setFeaturedReminder } from "../redux/actions";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { Contact } from "../_models/Contact.model";
import { EncounterParams } from "../_models/Encounter.model";
import { Reminder } from "../_models/Reminder.model";

interface Props {
  open: boolean;
  handleOpen: (open: boolean) => void;
  contact: Contact;
  // Set when the form is opened from a due reminder's snooze dialog: logging the
  // encounter then snoozes the reminder. Unset on a friend's page.
  handleSnooze?: (e: React.MouseEvent) => void;
}

// The fields the form edits. verb starts undefined when there's no featured
// reminder, as in the old app, so an empty verb is left out of the request.
type FormState = Omit<EncounterParams, "contact_id" | "reminder_id">;

// featuredReminder is {} when no reminder is featured.
const emptyEncounter = (featuredReminder: Partial<Reminder>): FormState => ({
  verb: featuredReminder ? featuredReminder.msg : "",
  details: "",
  rating: 3,
  date: moment().format("YYYY-MM-DD"),
});

const EncounterForm = ({ open, handleOpen, contact, handleSnooze }: Props) => {
  const dispatch = useAppDispatch();
  const featuredReminder: Partial<Reminder> = useAppSelector((state) => state.featuredReminder);
  const [encounter, updateEncounter] = useState<FormState>(() => emptyEncounter(featuredReminder));

  const handleAddEncounter = (e: React.MouseEvent) => {
    if (handleSnooze) {
      handleSnooze(e);
    } else {
      dispatch(setFeaturedReminder({}));
    }
    const encounterObj: EncounterParams = { ...encounter, contact_id: contact.id };
    if (featuredReminder) {
      encounterObj.reminder_id = featuredReminder.id;
    }
    dispatch(creatingEncounter(encounterObj));
    handleOpen(false);

    if (!handleSnooze) {
      updateEncounter(emptyEncounter(featuredReminder));
    }
  };

  const handleEncounterChange = (
    _e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    { name, value }: InputOnChangeData | TextAreaProps
  ) => {
    updateEncounter({ ...encounter, [name]: value });
  };

  return (
    <Modal
      open={open}
      onOpen={() => handleOpen(true)}
      onClose={() => handleOpen(false)}
      size="tiny"
      trigger={
        handleSnooze ? (
          <Button color="green" inverted icon="checkmark" labelPosition="left" content="Yes, log it!" />
        ) : (
          <Button content="Log New Meeting" />
        )
      }
    >
      <Modal.Header>Log Your Interaction</Modal.Header>
      <Modal.Content>
        <div>
          On{" "}
          <input
            type="date"
            value={encounter.date}
            name="date"
            onChange={(e) => updateEncounter({ ...encounter, date: e.target.value })}
          />{" "}
          I remembered to{" "}
          <Input transparent value={encounter.verb ?? ""} onChange={handleEncounterChange} name="verb" />{" "}
          {contact.first_name}!
        </div>
        <div>
          <Rating
            icon="heart"
            maxRating={5}
            rating={encounter.rating}
            onRate={(_e, { rating }) => updateEncounter({ ...encounter, rating: Number(rating) })}
          />
        </div>
        <Form>
          <p>Additional Details: </p>
          <TextArea
            placeholder="Tell us more"
            value={encounter.details}
            name="details"
            onChange={handleEncounterChange}
          />
        </Form>
      </Modal.Content>
      <Modal.Actions>
        <Button
          icon="chevron left"
          content="Cancel"
          onClick={() => {
            dispatch(setFeaturedReminder({}));
            handleOpen(false);
          }}
        />
        <Button icon="check" content="Submit" onClick={handleAddEncounter} />
      </Modal.Actions>
    </Modal>
  );
};

export default EncounterForm;
