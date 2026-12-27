import React from "react";
import Link from "next/link";
import { Button, Header, Icon, Segment } from "semantic-ui-react";

const ContactPlaceholder = () => (
  <Segment placeholder>
    <Header icon>
      <Icon name="user plus" />
      You don&apos;t have any contacts yet.
    </Header>
    <Button primary as={Link} href="/contacts/new" role="link">
      Add New Contact
    </Button>
  </Segment>
);

export default ContactPlaceholder;
