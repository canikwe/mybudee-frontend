import { formatReminder, formatReminderToast } from "./functions";

// Characterization tests for the reminder title text used on the dashboard,
// in alerts and on a friend's page.

const contacts = [
  { id: 1, first_name: "Ada" },
  { id: 2, first_name: "Grace" },
];
const reminder = { msg: "call", contact_id: 2, start: new Date(2026, 10, 22) };

describe("reminder titles", () => {
  it("formatReminderToast capitalises the message and adds the friend's first name", () => {
    expect(formatReminderToast(reminder, contacts)).toBe("Call Grace");
  });

  it("formatReminder puts the date first when no name is given", () => {
    expect(formatReminder(reminder, contacts)).toBe("November 22nd, 2026 - Call Grace");
  });

  it("formatReminder uses the given name instead of the date", () => {
    expect(formatReminder(reminder, contacts, "Grace Hopper")).toBe("Call Grace Hopper");
  });

  it("formatReminderToast throws when the friend isn't in the list (legacy defect)", () => {
    expect(() => formatReminderToast({ ...reminder, contact_id: 99 }, contacts)).toThrow(TypeError);
  });
});
