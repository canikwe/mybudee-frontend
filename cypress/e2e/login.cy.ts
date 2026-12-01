// Returning user logs in and lands on the dashboard (frontend #47).
//
// Runs against the real backend loaded with spec/e2e/seed.rb from
// canikwe/mybudee-backend. The browser clock is frozen at the seed's
// E2E_TODAY so the dashboard's date buckets give the same result on any day.

const E2E_TODAY = new Date(2090, 5, 14, 12, 0, 0); // 14 June 2090, local noon

const fieldLabelled = (label: string) =>
  cy
    .contains("label", label)
    .invoke("attr", "for")
    .then((id) => cy.get(`#${id}`));

const logIn = (username: string, password: string) => {
  cy.visit("/login");
  fieldLabelled("Username").type(username);
  fieldLabelled("Password").type(password, { log: false });
  cy.contains("button", "Login").click();
};

describe("Log in", () => {
  beforeEach(() => {
    cy.clock(E2E_TODAY.getTime(), ["Date"]);
  });

  it("lands a seeded user on the dashboard with their friends and today's reminder", () => {
    logIn("e2e-robin", "e2e-password-123");

    cy.location("pathname").should("eq", "/");
    cy.contains("h1", "Welome back, Robin").should("be.visible");

    cy.contains("h3", "Flourishing Friends").parent().should("contain.text", "Ada Lovelace");
    cy.contains("h3", "Water Me Please").parent().should("contain.text", "Grace Hopper");

    cy.contains("h4", "Today's Reminders:").next().should("contain.text", "Call Ada");
  });

  it("shows an error and stays on the login page when the password is wrong", () => {
    logIn("e2e-robin", "not-the-password");

    cy.contains("Username and password do not match").should("be.visible");
    cy.location("pathname").should("eq", "/login");
    cy.contains("h1", "Log In").should("be.visible");
  });
});
