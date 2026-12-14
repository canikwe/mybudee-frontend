"use client";

import ContactCardContainer from "@/src/containers/ContactCardContainer";
import { RequireUser } from "@/src/routes/guards";

export default function FriendsPage() {
  return (
    <RequireUser>
      <ContactCardContainer />
    </RequireUser>
  );
}
