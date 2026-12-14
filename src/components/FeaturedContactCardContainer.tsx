import React from "react";
import { Card } from "semantic-ui-react";
import ContactCard from "./ContactCard";
import { Contact } from "../_models/Contact.model";

type Props = {
  contacts: Contact[];
  title: string;
  description: string;
};

const FeaturedContactCardContainer = ({ contacts, title, description }: Props) => {
  return (
    <div className="featured-contacts">
      <h3>{title}</h3>
      <p className="contact-container-desc">{description}</p>
      <Card.Group itemsPerRow={4} stackable>
        {contacts.map((c) => (
          <ContactCard key={c.id} contact={c} />
        ))}
      </Card.Group>
    </div>
  );
};

export default FeaturedContactCardContainer;
