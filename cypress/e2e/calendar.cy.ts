// The calendar's priority filter, and editing and deleting a reminder from it
// (frontend #56).
//
// Runs against the real backend loaded with spec/e2e/seed.rb, reset before each
// test, with the browser clock frozen at the seed's E2E_TODAY (14 June 2090).
// The seed gives Ada a weekly "call" reminder at priority 1 (High); each test
// adds a daily "email" reminder for Grace at priority 3 (Low), so the filter
// has two priorities to tell apart.

import { freezeClock, logIn, resetData } from "../support/helpers";

// The old app's calendar crashes when a reminder is edited from it (#54), so
// that test runs only against the Next.js app until the old app is removed.
const OLD_APP = Cypress.config("baseUrl") === "http://localhost:3000";

const event = (title: string) => cy.contains(".rbc-month-view .rbc-event", title);

const chooseFilter = (option: string) => {
  cy.contains("Filter Reminders").click();
  cy.contains('[role="option"]', option).click();
};

describe("Calendar", () => {
  beforeEach(() => {
    resetData();
    freezeClock();

    // The API's address, read from the app's own login request.
    cy.intercept("POST", "**/login").as("login");
    logIn();
    cy.wait("@login").then(({ request, response }) => {
      const api = request.url.replace(/\/login$/, "");
      const headers = { Authorization: `Bearer ${response?.body.token}` };

      cy.request({ url: `${api}/profile`, headers }).then(({ body }) => {
        const grace = body.contacts.find((c: { first_name: string }) => c.first_name === "Grace");
        cy.request({
          method: "POST",
          url: `${api}/reminders`,
          headers,
          body: {
            reminder: {
              contact_id: grace.id,
              msg: "email",
              start_date: "2090-06-01",
              end_date: "2090-12-31",
              recurring: true,
              period: "daily",
              interval: 5,
              priority: 3,
            },
          },
        });
      });
    });

    // Load the calendar afresh, so the app fetches the new reminder too.
    cy.location("pathname").should("eq", "/");
    cy.visit("/calendar");
    cy.contains("June 2090").should("be.visible");
    event("Call Ada").should("be.visible");
    event("Email Grace").should("be.visible");
  });

  it("RULE-017: shows only the chosen priority's reminders, then all of them again", () => {
    chooseFilter("High");
    event("Call Ada").should("be.visible");
    event("Email Grace").should("not.exist");

    chooseFilter("Low");
    event("Email Grace").should("be.visible");
    event("Call Ada").should("not.exist");

    chooseFilter("Medium");
    cy.get(".rbc-month-view .rbc-event").should("not.exist");

    chooseFilter("All");
    event("Call Ada").should("be.visible");
    event("Email Grace").should("be.visible");
  });

  (OLD_APP ? it.skip : it)("edits a reminder from the calendar", () => {
    event("Call Ada").first().click();
    cy.contains("button", "Edit Reminder").click();
    cy.get('input[placeholder="call, text, etc..."]').clear().type("text");
    cy.contains("button", "Remind Me!").click();

    event("Text Ada").should("be.visible");
    event("Call Ada").should("not.exist");
  });

  it("deletes a reminder from the calendar", () => {
    event("Call Ada").first().click();
    cy.contains("button", "Delete Reminder").click();
    cy.contains("Delete this reminder?").should("be.visible");
    cy.contains("button", "Yes").click();

    event("Call Ada").should("not.exist");
    event("Email Grace").should("be.visible");
  });
});
