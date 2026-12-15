"use client";

import React, { useState } from "react";
import {
  Modal,
  Button,
  Form,
  Input,
  TextArea,
  Rating,
  Message,
  InputOnChangeData,
  TextAreaProps,
} from "semantic-ui-react";
import moment from "moment";
import { toast } from "react-toastify";
import { creatingEncounter, setFeaturedReminder } from "../redux/actions";
import { API_UNREACHABLE_MESSAGE } from "../helper/fetch";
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

// Shown when the API refuses the save without saying why.
const FALLBACK_REASON = "Something went wrong on our end. Please try again.";

const EncounterForm = ({ open, handleOpen, contact, handleSnooze }: Props) => {
  const dispatch = useAppDispatch();
  const featuredReminder: Partial<Reminder> = useAppSelector((state) => state.featuredReminder);
  const [encounter, updateEncounter] = useState<FormState>(() => emptyEncounter(featuredReminder));
  const [saving, setSaving] = useState(false);
  // Why the last save failed, shown at the top of the form.
  const [refusal, setRefusal] = useState<string | null>(null);

  const notSaved = `Your meeting with ${contact.first_name} wasn't saved.`;

  const close = () => {
    setRefusal(null);
    handleOpen(false);
  };

  const handleAddEncounter = async (e: React.MouseEvent) => {
    if (handleSnooze) {
      handleSnooze(e);
    } else {
      dispatch(setFeaturedReminder({}));
    }
    const encounterObj: EncounterParams = { ...encounter, contact_id: contact.id };
    if (featuredReminder) {
      encounterObj.reminder_id = featuredReminder.id;
    }

    if (handleSnooze) {
      // Snoozing closes the reminder's dialog, and this form with it, at once,
      // so a refused save can only be told in a toast.
      handleOpen(false);
      const result = await dispatch(creatingEncounter(encounterObj));
      if (result.status === "refused") {
        toast(
          <div>
            <strong>{notSaved}</strong>
            <div>{result.reason ?? FALLBACK_REASON}</div>
          </div>,
          { type: "error" }
        );
      }
      return;
    }

    // On a friend's page the form stays open until the API answers, so a
    // refused save keeps what was typed and says why.
    setSaving(true);
    setRefusal(null);
    const result = await dispatch(creatingEncounter(encounterObj));
    setSaving(false);
    if (result.status === "saved") {
      close();
      updateEncounter(emptyEncounter(featuredReminder));
    } else if (result.status === "refused") {
      setRefusal(result.reason ?? FALLBACK_REASON);
    } else {
      // No usable answer: a network error, a timeout, or an error page the
      // browser won't let the app read (the test API's 500 has no CORS
      // headers). appFetch's toast shows too; the form says it wasn't saved.
      setRefusal(API_UNREACHABLE_MESSAGE);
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
      // While a save runs the form is locked, so nothing typed meanwhile is
      // lost when the save succeeds and clears it.
      onClose={() => !saving && close()}
      closeOnDimmerClick={!saving}
      closeOnEscape={!saving}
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
        {refusal && (
          <Message negative role="alert">
            <Message.Header>{notSaved}</Message.Header>
            <p>{refusal}</p>
          </Message>
        )}
        <div>
          On{" "}
          <input
            type="date"
            value={encounter.date}
            name="date"
            disabled={saving}
            onChange={(e) => updateEncounter({ ...encounter, date: e.target.value })}
          />{" "}
          I remembered to{" "}
          <Input
            transparent
            value={encounter.verb ?? ""}
            onChange={handleEncounterChange}
            name="verb"
            disabled={saving}
          />{" "}
          {contact.first_name}!
        </div>
        <div>
          <Rating
            icon="heart"
            maxRating={5}
            rating={encounter.rating}
            disabled={saving}
            onRate={(_e, { rating }) => updateEncounter({ ...encounter, rating: Number(rating) })}
          />
        </div>
        <Form>
          <p>Additional Details: </p>
          <TextArea
            placeholder="Tell us more"
            value={encounter.details}
            name="details"
            disabled={saving}
            onChange={handleEncounterChange}
          />
        </Form>
      </Modal.Content>
      <Modal.Actions>
        <Button
          icon="chevron left"
          content="Cancel"
          disabled={saving}
          onClick={() => {
            dispatch(setFeaturedReminder({}));
            close();
          }}
        />
        <Button icon="check" content="Submit" onClick={handleAddEncounter} loading={saving} disabled={saving} />
      </Modal.Actions>
    </Modal>
  );
};

export default EncounterForm;
