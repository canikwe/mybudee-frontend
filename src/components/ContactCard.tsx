"use client";

import React from "react";
import Link from "next/link";
import { Card, Icon, Image, Label } from "semantic-ui-react";
import moment from "moment";
import { Contact } from "../_models/Contact.model";
import { Reminder } from "../_models/Reminder.model";
import { useAppSelector } from "../redux/hooks";

const ContactCard = ({ contact }: { contact: Contact }) => {
  const reminders: Reminder[] = useAppSelector((state) => state.reminders);
  const contactReminders = reminders.filter((r) => r.contact_id === contact.id);

  return (
    <Card as={Link} href={`/friends/${contact.id}`} className="contact-card">
      <Card.Content>
        <Image floated="right" size="mini" src={contact.avatar} />
        <Card.Header>{contact.name}</Card.Header>
        <Card.Meta>
          <span className="date">Connected {moment(contact.created_at).fromNow()}</span>
        </Card.Meta>
        <Card.Description>
          <Label size="tiny">{contact.kind}</Label>
        </Card.Description>
      </Card.Content>
      <Card.Content extra>
        <Icon name="bell" />
        {contactReminders.length} Reminder(s)
        <br />
        <Icon name="comments outline" />
        {contact.encounters.length} Meetings(s)
      </Card.Content>
    </Card>
  );
};

export default ContactCard;
