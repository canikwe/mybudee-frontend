import moment from "moment";
import { Contact } from "../_models/Contact.model";

// The fields the reminder titles read, so a reminder or one of its dated copies fits.
interface ReminderText {
  msg: string;
  contact_id: number;
  start?: Date | string;
}

// "Call Grace": the message, capitalised, and the friend's first name. Throws a
// TypeError when the friend isn't in the list (legacy defect, pinned by #49).
export const formatReminderToast = (r: ReminderText, contacts: Pick<Contact, "id" | "first_name">[]) => {
  const text = r.msg[0].toUpperCase() + r.msg.slice(1, r.msg.length);

  const contact = contacts.find((c) => c.id === r.contact_id)!.first_name;
  return text + " " + contact;
};

// "Call Grace Hopper" when a name is given, otherwise "November 22nd, 2026 - Call Grace".
export const formatReminder = (
  r: ReminderText,
  contacts: Pick<Contact, "id" | "first_name">[] | null,
  contactName?: string
) => {
  const date = moment(r.start).format("MMMM Do, YYYY");
  if (contactName) {
    const text = r.msg[0].toUpperCase() + r.msg.slice(1, r.msg.length);

    return text + " " + contactName;
  }

  return date + " - " + formatReminderToast(r, contacts!);
};
