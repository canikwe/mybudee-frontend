"use client";

import React, { useState } from "react";
import { addingContact, updatingContact } from "../redux/actions";
import { Button, Grid, Dropdown, DropdownProps } from "semantic-ui-react";
import { Contact, ContactParams } from "../_models/Contact.model";
import { User } from "../_models/User.model";
import { useAppDispatch, useAppSelector } from "../redux/hooks";

interface Props {
  // Editing an existing friend; without it the form adds a new one.
  contact?: Contact;
  // Closes the modal the form sits in. The /contacts/new page has none.
  handleClose?: (modal?: string) => void;
}

const DEFAULT_AVATAR = "https://ayogo.com/wp-content/uploads/2015/06/jp-avatar-placeholder.png";

const kindDropdown = [
  { key: "family", text: "Family", value: "Family" },
  { key: "friend", text: "Friend", value: "Friend" },
  { key: "colleague", text: "Colleague", value: "Colleague" },
  { key: "acquaintance", text: "Acquaintance", value: "Acquaintance" },
];

const ContactForm = ({ contact, handleClose }: Props) => {
  const dispatch = useAppDispatch();
  const userId = (useAppSelector((state) => state.user) as User).id;
  const [form, setForm] = useState({
    id: contact ? contact.id : "",
    first_name: contact ? contact.first_name : "",
    last_name: contact ? contact.last_name : "",
    kind: contact ? contact.kind : "",
    details: contact ? contact.details : "",
    avatar: contact ? contact.avatar : DEFAULT_AVATAR,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });
  const handleKindChange = (_e: React.SyntheticEvent, { value }: DropdownProps) =>
    setForm({ ...form, kind: value as string });

  const submitForm = () => {
    if (contact) {
      const updatedContact: ContactParams = {
        contact: {
          id: contact.id,
          first_name: form.first_name,
          last_name: form.last_name,
          kind: form.kind,
          details: form.details,
          user_id: userId,
        },
      };
      dispatch(updatingContact(contact.id, updatedContact));
      handleClose?.("editContactModal");
    } else {
      const newContact: ContactParams = {
        contact: {
          first_name: form.first_name,
          last_name: form.last_name,
          avatar: form.avatar,
          user_id: userId,
          kind: form.kind,
          details: form.details,
        },
      };
      dispatch(addingContact(newContact));
      handleClose?.();
    }
  };

  // The preview shows only web addresses: the box takes any text, and an image
  // address shouldn't run as anything else.
  const avatarPreview = /^https?:\/\//i.test(form.avatar) ? form.avatar : DEFAULT_AVATAR;

  return (
    <Grid padded columns={2}>
      <Grid.Row>{contact ? <h3>Edit {contact.name}</h3> : <h3>Add a new Contact!</h3>}</Grid.Row>
      <Grid.Row>
        <Grid.Column>
          <div className="ui form">
            <img className="ui small image" src={avatarPreview} alt="user_avatar" />
            <br />
            <input type="text" value={form.avatar} name="avatar" onChange={handleChange}></input>
            <br />
          </div>
        </Grid.Column>
        <Grid.Column>
          <div className="ui form">
            <label htmlFor="first_name">First Name:</label>
            <input type="text" value={form.first_name} name="first_name" onChange={handleChange}></input>
            <p />
            <label htmlFor="last_name">Last Name:</label>
            <input type="text" value={form.last_name} name="last_name" onChange={handleChange}></input>
            <p />
            <label htmlFor="avatar">Type:</label>
            <Dropdown
              name="kind"
              placeholder="Select and option"
              options={kindDropdown}
              onChange={handleKindChange}
              value={form.kind}
              selection
            />
            <p />

            <label htmlFor="first_name">Details: </label>
            <textarea name="details" rows={3} value={form.details} onChange={handleChange}></textarea>
            <p />
            <Button onClick={submitForm}>Submit</Button>
          </div>
        </Grid.Column>
      </Grid.Row>
    </Grid>
  );
};

export default ContactForm;
