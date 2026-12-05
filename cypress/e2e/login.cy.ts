// Returning user logs in and lands on the dashboard (frontend #47).
//
// Runs against the real backend loaded with spec/e2e/seed.rb from
// canikwe/mybudee-backend, reset before each test.

import { freezeClock, logIn, resetData } from "../support/helpers";

// Test names start with the rule IDs from BUSINESS_RULES.md in
// canikwe/mybudee-modernization, like the backend's request specs.
describe("Log in", () => {
  beforeEach(() => {
    resetData();
    freezeClock();
  });

  it("RULE-029: sends a logged-out visitor from the dashboard to the login page", () => {
    cy.visit("/");

    cy.location("pathname").should("eq", "/login");
    cy.contains("h1", "Log In").should("be.visible");
  });

  it("RULE-035, RULE-029: logs a seeded user in, stores their token and lands them on the dashboard", () => {
    logIn("e2e-robin", "e2e-password-123");

    cy.location("pathname").should("eq", "/");
    cy.contains("h1", "Welome back, Robin").should("be.visible");
    cy.window().its("localStorage").invoke("getItem", "token").should("be.a", "string").and("not.be.empty");
  });

  it("RULE-035, RULE-007: shows the user's friends and today's reminder on the dashboard", () => {
    logIn("e2e-robin", "e2e-password-123");

    cy.contains("h3", "Flourishing Friends").parent().should("contain.text", "Ada Lovelace");
    cy.contains("h3", "Water Me Please").parent().should("contain.text", "Grace Hopper");

    cy.contains("h4", "Today's Reminders:").next().should("contain.text", "Call Ada");
  });

  it("RULE-021: shows the generic error and stays on the login page when the password is wrong", () => {
    logIn("e2e-robin", "not-the-password");

    cy.contains("Username and password do not match").should("be.visible");
    cy.location("pathname").should("eq", "/login");
    cy.contains("h1", "Log In").should("be.visible");
    cy.window().its("localStorage").invoke("getItem", "token").should("be.null");
  });
});
