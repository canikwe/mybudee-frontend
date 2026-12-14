"use client";

import { useParams } from "next/navigation";
import { isEmpty } from "lodash";
import ContactShow from "@/src/components/ContactShow";
import { Paths, Redirect } from "@/src/routes/guards";
import { useAppSelector } from "@/src/redux/hooks";
import { Reminder } from "@/src/_models/Reminder.model";

// As in the old app, a logged-out visitor or a friend id that isn't in the
// store goes to the login page, which sends a logged-in user on to the dashboard.
export default function FriendDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { user, contacts, reminders } = useAppSelector((state) => state);
  const friendId = parseInt(id);
  const friend = contacts.find((c) => c.id === friendId);
  const filteredReminders = reminders.filter((r: Reminder) => r.contact_id === friendId);

  return !isEmpty(user) && friend ? (
    <div className="contact-details">
      <ContactShow contact={friend} reminders={filteredReminders} />
    </div>
  ) : (
    <Redirect to={Paths.LOGIN} />
  );
}
