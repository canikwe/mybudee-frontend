"use client";

import React, { useState } from "react";
import ContactCard from "../components/ContactCard";
import { Checkbox, Input, Grid } from "semantic-ui-react";
import { updateSearchTerm } from "../redux/actions";
import { Contact } from "../_models/Contact.model";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import pleasantSurprise from "../helper/images/undraw_pleasant_surprise_5sjy.svg";

const byName = (a: Contact, b: Contact) => {
  const nameA = a.name;
  const nameB = b.name;

  if (nameA < nameB) {
    return -1;
  }
  if (nameA > nameB) {
    return 1;
  }
  return 0;
};

// Newest first.
const byCreated = (a: Contact, b: Contact) => {
  const createdA = new Date(a.created_at);
  const createdB = new Date(b.created_at);

  if (createdB < createdA) {
    return -1;
  }
  if (createdB > createdA) {
    return 1;
  }
  return 0;
};

const ContactCardContainer = () => {
  const [checked, setChecked] = useState(false);
  const dispatch = useAppDispatch();
  const contacts: Contact[] = useAppSelector((state) => state.contacts);
  const searchTerm = useAppSelector((state) => state.searchTerm);

  const toggle = () => setChecked(!checked);

  const filteredContacts = () => {
    return contacts.filter((c) => c.name.toLowerCase().includes(searchTerm.toLowerCase()));
  };

  return (
    <div className="wrapper">
      <h2>Contact Cards</h2>
      <Grid stackable>
        <Grid.Row>
          <Grid.Column width={8}>
            {/* CSS sticky in place of Semantic UI's <Sticky>, which in 3.0.0-beta.2 can
                crash on a scroll during navigation away (approved in #51). */}
            <div style={{ position: "sticky", top: 0 }}>
              <img className="full-width" src={pleasantSurprise.src} alt="pleasant surprise" />
            </div>
          </Grid.Column>

          <Grid.Column width={8}>
            <div>
              <Checkbox slider label="Sort By Name" checked={checked} onChange={toggle} />
              <Input
                icon="search"
                type="text"
                size="large"
                value={searchTerm}
                onChange={(e) => dispatch(updateSearchTerm(e.target.value))}
                name="filter"
                placeholder="Search Contacts..."
              ></Input>
              <p />
              <div className="ui two stackable cards">
                {filteredContacts()
                  .sort(checked ? byName : byCreated)
                  .map((c) => (
                    <ContactCard key={c.id} contact={c} />
                  ))}
              </div>
            </div>
          </Grid.Column>
        </Grid.Row>
      </Grid>
    </div>
  );
};

export default ContactCardContainer;
