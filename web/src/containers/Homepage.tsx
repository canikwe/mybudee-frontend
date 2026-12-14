"use client";

import React from "react";
import { Grid } from "semantic-ui-react";
import ContactPlaceholder from "../components/ContactPlaceholder";
import Feature from "../components/Feature";
import FeaturedContactCardContainer from "../components/FeaturedContactCardContainer";
import { Contact } from "../_models/Contact.model";
import { useAppSelector } from "../redux/hooks";

// Friends with at least one meeting, most meetings first.
const thrivingContacts = (contacts: Contact[]) =>
  contacts.filter((c) => c.encounters.length).sort((a, b) => b.encounters.length - a.encounters.length);

// The old app compared the encounters array itself with the average meeting
// count (`c.encounters <= average`). JavaScript turns an empty array into 0 and
// any other array of meetings into NaN, so only friends with no meetings
// passed, and none did when nobody had a meeting (the average was 0 / 0 = NaN).
// This keeps that result (RULE-010, a legacy defect), written out.
const wiltingContacts = (contacts: Contact[]) => {
  const thriving = thrivingContacts(contacts);
  if (!thriving.length) return [];
  return contacts.filter((c) => c.encounters.length === 0);
};

const Homepage = () => {
  const loading = useAppSelector((state) => state.loading);
  const user = useAppSelector((state) => state.user);
  const contacts: Contact[] = useAppSelector((state) => state.contacts);

  if (loading) {
    return <h1>Loading, please wait... </h1>;
  }

  return (
    <div className="wrapper">
      <Grid>
        <Grid.Row>
          <Grid.Column>
            {/* "Welome" is the old app's spelling; the E2E specs look for it. */}
            <h1>Welome back, {user.first_name} !</h1>
          </Grid.Column>
        </Grid.Row>

        <Grid.Row>
          <Grid.Column>
            <Feature />
          </Grid.Column>
        </Grid.Row>

        <Grid.Row>
          <Grid.Column>
            {contacts.length === 0 ? (
              <ContactPlaceholder />
            ) : (
              <>
                <FeaturedContactCardContainer
                  title="Flourishing Friends"
                  description="Thriving from all the love and attentions these days"
                  contacts={thrivingContacts(contacts).slice(0, 4)}
                />
                <FeaturedContactCardContainer
                  title="Water Me Please"
                  description="We could use some TLC. Why not try reaching out?"
                  contacts={wiltingContacts(contacts).slice(0, 4)}
                />
              </>
            )}
          </Grid.Column>
        </Grid.Row>
      </Grid>
    </div>
  );
};

export default Homepage;
