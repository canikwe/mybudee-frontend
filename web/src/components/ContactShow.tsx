"use client";

import React, { useState } from "react";
import { Image, Header, List, Icon, Modal, Grid, Button } from "semantic-ui-react";
import moment from "moment";
import EditReminder from "./EditReminder";
import { formatReminder } from "../helper/functions";
import ReminderForm from "./ReminderForm";
import ContactForm from "./ContactForm";
import EncounterForm from "./EncounterForm";
import { deletingContact, deletingReminder, deletingEncounter } from "../redux/actions";
import { Contact } from "../_models/Contact.model";
import { Reminder } from "../_models/Reminder.model";
import { useAppDispatch } from "../redux/hooks";
import onlineConnection from "../helper/images/undraw_online_connection_6778.svg";

interface Props {
  contact: Contact;
  // This friend's reminders.
  reminders: Reminder[];
}

type ModalName = "newReminderModal" | "editContactModal" | "deleteContactModal";

const displayPriorityColor = (r: Reminder) => {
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

const displayPeriod = (r: Reminder) => {
  switch (r.period) {
    case "daily":
      return r.interval > 1 ? `every ${r.interval} days` : "every day";
    case "weekly":
      return r.interval > 1 ? `every ${r.interval} weeks` : "every week";
    case "monthly":
      return r.interval > 1 ? `every ${r.interval} months` : "every month";
    case "yearly":
      return r.interval > 1 ? `every ${r.interval} years` : "every year";
    default:
      break;
  }
};

const ContactShow = ({ contact, reminders }: Props) => {
  const dispatch = useAppDispatch();
  const [modals, setModals] = useState({
    newReminderModal: false,
    editContactModal: false,
    deleteContactModal: false,
  });
  const [editReminderModal, setEditReminderModal] = useState(false);
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const [newEncounterModal, setNewEncounterModal] = useState(false);

  const handleOpen = (modal: ModalName) => setModals((m) => ({ ...m, [modal]: true }));
  const handleClose = (modal: ModalName) => setModals((m) => ({ ...m, [modal]: false }));
  const handleEncounterModal = () => setNewEncounterModal(!newEncounterModal);

  const toggleEditReminderModal = (r?: Reminder) => {
    setEditReminderModal(!editReminderModal);
    setEditingReminder(r ?? null);
  };

  //Methods for Reminder CRUD Modals
  const createReminderBtn = () => {
    return (
      <Modal
        size="tiny"
        trigger={<Button onClick={() => handleOpen("newReminderModal")} content="Add Reminder" primary />}
        open={modals.newReminderModal}
        onClose={() => handleClose("newReminderModal")}
      >
        <ReminderForm
          contact={contact}
          title={"Create a new reminder!"}
          handleClose={() => handleClose("newReminderModal")}
        />
        <p />
      </Modal>
    );
  };

  // Methods for Contact CRUD Modals
  const editContactBtn = () => {
    return (
      <Modal
        size="tiny"
        trigger={<Button onClick={() => handleOpen("editContactModal")} content="Edit Friend" basic color="green" />}
        open={modals.editContactModal}
        onClose={() => handleClose("editContactModal")}
        closeIcon
      >
        <ContactForm contact={contact} handleClose={() => handleClose("editContactModal")} />
      </Modal>
    );
  };

  const deleteContactBtn = () => {
    return (
      <Modal
        size="mini"
        trigger={
          <Button onClick={() => handleOpen("deleteContactModal")} content="Remove Friend" basic color="red" />
        }
        open={modals.deleteContactModal}
        onClose={() => handleClose("deleteContactModal")}
      >
        <Header icon="trash" content="Delete this contact?" />
        <Modal.Content>
          <p>This is an irreversible action. Are you sure you want to proceed?</p>
        </Modal.Content>
        <Modal.Actions>
          <Button negative content="No" onClick={() => handleClose("deleteContactModal")} />
          <Button
            positive
            icon="checkmark"
            labelPosition="right"
            content="Yes"
            onClick={() => {
              dispatch(deletingContact(contact));
              handleClose("deleteContactModal");
            }}
          />
        </Modal.Actions>
      </Modal>
    );
  };

  // Methods for Encounter CRUD
  // No handleSnooze: here the form logs an encounter without snoozing a reminder.
  // EncounterForm is still JS (#52 converts it), so its props are all required to TypeScript.
  const newEncounterBtn = () => (
    <EncounterForm
      open={newEncounterModal}
      handleOpen={handleEncounterModal}
      contact={contact}
      handleSnooze={undefined}
    />
  );

  const { name, created_at, details, encounters, kind } = contact;
  return (
    <Grid columns="equal" padded stackable>
      <Grid.Row>
        <Grid.Column>
          <Header as="h2" dividing>
            <Header.Content>
              {name}
              <Header.Subheader>Friends since {moment(created_at).format("ll")}</Header.Subheader>
            </Header.Content>
          </Header>
        </Grid.Column>
      </Grid.Row>

      <Grid.Row>
        <Grid.Column>
          <div className="contact-details-splash">
            <Image src={onlineConnection.src} />
          </div>
        </Grid.Column>
      </Grid.Row>

      <Grid.Row columns={2}>
        <Grid.Column width={4}>
          <Button>{kind}</Button>
        </Grid.Column>
        <Grid.Column>
          <p>
            {details}
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc maximus, nulla ut commodo sagittis, sapien dui
            mattis dui, non pulvinar lorem felis nec erat
          </p>
        </Grid.Column>
      </Grid.Row>

      <Grid.Row columns={4}>
        <Grid.Column>{createReminderBtn()}</Grid.Column>
        <Grid.Column>{newEncounterBtn()}</Grid.Column>
        <Grid.Column>{editContactBtn()}</Grid.Column>
        <Grid.Column>{deleteContactBtn()}</Grid.Column>
      </Grid.Row>

      <Grid.Row columns={2}>
        <Grid.Column>
          <Header.Subheader>Current Reminders</Header.Subheader>
          <List verticalAlign="middle" divided>
            {reminders
              .filter((r) => !r.expired)
              .map((r) => {
                return (
                  <List.Item key={r.id}>
                    <List.Content floated="right">
                      <Icon name="trash alternate outline" onClick={() => dispatch(deletingReminder(r))} />
                    </List.Content>
                    <List.Icon name="bell outline" color={displayPriorityColor(r)} />
                    <List.Content>
                      <List.Header as="a" onClick={() => toggleEditReminderModal(r)}>
                        {formatReminder(r, null, name)}
                      </List.Header>
                      <List.Description>
                        {r.recurring ? `${displayPeriod(r)}` : `on ${moment(r.start_date).format("MMMM Do, YYYY")}`}
                      </List.Description>
                    </List.Content>
                  </List.Item>
                );
              })}
            <EditReminder
              modalOpen={editReminderModal}
              reminder={editingReminder}
              modalClose={toggleEditReminderModal}
              contact={contact}
            />
          </List>
        </Grid.Column>
        <Grid.Column>
          <Header.Subheader>Activity Feed</Header.Subheader>
          <List>
            {encounters.map((e) => (
              <List.Item key={e.id}>
                <List.Content floated="right">
                  <Icon name="trash alternate outline" onClick={() => dispatch(deletingEncounter(e))} />
                </List.Content>
                <List.Content>{`On ${moment(e.date).format("MMMM Do, YY")} you ${e.verb} ${name}`}</List.Content>
              </List.Item>
            ))}
          </List>
        </Grid.Column>
      </Grid.Row>
    </Grid>
  );
};

export default ContactShow;
