// Adding a friend with a reminder, and acting on a due reminder (frontend #48).
//
// Recorded from the current app, run by hand on 2026-12-01. Runs against the
// real backend loaded with spec/e2e/seed.rb, reset before each test, with the
// browser clock frozen at the seed's E2E_TODAY. The server's own "due today"
// logic (RULE-001, RULE-039) uses its real clock and is covered by the
// backend's request specs instead.

import { freezeClock, logIn, reminderList, resetData } from "../support/helpers";

const friendCard = (section: string) => cy.contains("h3", section).parent();

const UNREACHABLE = "Couldn't reach the server. Check your connection and try again.";
const toasts = () => cy.get(".Toastify");

const dueTodaySnooze = () => reminderList("Today's Reminders:").contains("button", "Snooze");

// Picks an option in a closed inline dropdown the way a user does: open it,
// then click the option. Force-clicking the hidden option instead leaves the
// menu open under React 18+ (#53): Cypress fires mousedown, focus and click in
// one task, so the dropdown's open-on-focus runs after the click has closed it.
const chooseOption = (option: string) => {
  cy.contains('[role="option"]', option).closest('[role="listbox"]').click();
  cy.contains('[role="option"]', option).click();
};

describe("Add a friend and set a recurring reminder", () => {
  beforeEach(() => {
    resetData();
    freezeClock();
    logIn();
  });

  it("RULE-025, RULE-031, RULE-005: shows a new friend's weekly reminder on their page and on the calendar", () => {
    cy.contains("RT").click();
    cy.contains('[role="option"]', "New Contact").click();
    cy.contains("label", "First Name:").next("input").type("Katherine");
    cy.contains("label", "Last Name:").next("input").type("Johnson");
    cy.contains("Select and option").click();
    cy.contains('[role="option"]', "Friend").click();
    cy.contains("button", "Submit").click();

    cy.location("pathname").should("eq", "/");
    friendCard("Water Me Please").should("contain.text", "Katherine Johnson");

    cy.contains("a", "Katherine Johnson").click();
    cy.location("pathname").should("match", /^\/friends\/\d+$/);

    cy.contains("button", "Add Reminder").click();
    cy.get('input[placeholder="call, text, etc..."]').type("text");
    chooseOption("every");
    chooseOption("week(s)");
    cy.get('input[type="date"]').last().type("2090-07-31");
    cy.contains("button", "Remind Me!").click();

    cy.contains("Current Reminders").parent().should("contain.text", "Text Katherine Johnson").and("contain.text", "every week");

    cy.get('a[href="/calendar"]').click();
    cy.contains("June 2090").should("be.visible");
    cy.contains("Text Katherine").should("be.visible");
  });
});

describe("Act on a due reminder", () => {
  beforeEach(() => {
    resetData();
    freezeClock();
    logIn();
  });

  it("RULE-005, RULE-007: shows the reminder due on the frozen date under Today's Reminders, with a Snooze button", () => {
    reminderList("Today's Reminders:").should("contain.text", "Call Ada");
    dueTodaySnooze().should("be.visible");
  });

  it("RULE-038: snoozing keeps the reminder in today's list without a Snooze button, and logs no meeting", () => {
    dueTodaySnooze().click();
    cy.contains("Did you remember to call Ada?").should("be.visible");
    cy.contains("button", "No, snooze anyway.").click();

    reminderList("Today's Reminders:").should("contain.text", "Call Ada").find("button").should("not.exist");
    friendCard("Flourishing Friends").should("contain.text", "Ada Lovelace").and("contain.text", "1 Meetings(s)");

    cy.reload();
    reminderList("Today's Reminders:").should("contain.text", "Call Ada").find("button").should("not.exist");
  });

  it("RULE-043, RULE-038: logging the reminder snoozes it and adds a meeting for the friend", () => {
    dueTodaySnooze().click();
    cy.contains("button", "Yes, log it!").click();
    cy.contains("Log Your Interaction").should("be.visible");
    cy.get('textarea[placeholder="Tell us more"]').type("Talked for an hour");
    cy.contains("button", "Submit").click();

    reminderList("Today's Reminders:").should("contain.text", "Call Ada").find("button").should("not.exist");
    friendCard("Flourishing Friends").should("contain.text", "Ada Lovelace").and("contain.text", "2 Meetings(s)");

    cy.reload();
    reminderList("Today's Reminders:").should("contain.text", "Call Ada").find("button").should("not.exist");
    friendCard("Flourishing Friends").should("contain.text", "2 Meetings(s)");
  });

  // #96: a snooze that can't reach the API shows the toast, and the reminder
  // is still due.
  it("shows the couldn't-reach toast when a snooze gets no answer, and keeps the reminder due", () => {
    cy.intercept("PATCH", "**/reminders/*", { forceNetworkError: true }).as("snooze");

    dueTodaySnooze().click();
    cy.contains("button", "No, snooze anyway.").click();
    cy.wait("@snooze");

    toasts().should("contain.text", UNREACHABLE);
    dueTodaySnooze().should("be.visible");
  });
});

describe("A reminder request the API refuses", () => {
  beforeEach(() => {
    resetData();
    freezeClock();
    logIn();
  });

  // #96: the reminder form closes on Submit, so a toast says it wasn't saved and why.
  it("says a new reminder wasn't saved, with the API's reason, and adds nothing", () => {
    cy.intercept("POST", "**/reminders", { statusCode: 422, body: { message: ["Contact must exist"] } }).as(
      "addReminder"
    );

    cy.get('a[href="/friends"]').click();
    cy.contains("a", "Ada Lovelace").click();
    cy.contains("Current Reminders").parent().invoke("text").as("remindersBefore");
    cy.contains("button", "Add Reminder").click();
    cy.get('input[placeholder="call, text, etc..."]').type("text");
    cy.contains("button", "Remind Me!").click();
    cy.wait("@addReminder");

    toasts().should("contain.text", "Your reminder wasn't saved.").and("contain.text", "Contact must exist");
    cy.get("@remindersBefore").then((before) => {
      cy.contains("Current Reminders").parent().invoke("text").should("eq", before);
    });
  });
});
