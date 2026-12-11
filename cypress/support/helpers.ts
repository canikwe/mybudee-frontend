// Shared helpers for the E2E specs.
//
// The data comes from spec/e2e/seed.rb in canikwe/mybudee-backend. The browser
// clock is frozen at the seed's E2E_TODAY so date-based views give the same
// result on any day.

export const E2E_TODAY = new Date(2090, 5, 14, 12, 0, 0); // 14 June 2090, local noon

export const USERNAME = "e2e-robin";
export const PASSWORD = "e2e-password-123";

// Resets the E2E user and their data. In CI the command runs bin/e2e-seed in
// the backend's API image (docker exec api bin/e2e-seed); locally, set
// CYPRESS_SEED_COMMAND.
export const resetData = () => {
  const command = Cypress.env("SEED_COMMAND");
  if (!command) throw new Error("Set CYPRESS_SEED_COMMAND to the command that runs spec/e2e/seed.rb");
  cy.exec(command, { timeout: 60000 });
};

export const freezeClock = () => cy.clock(E2E_TODAY.getTime(), ["Date"]);

export const fieldLabelled = (label: string) =>
  cy
    .contains("label", label)
    .invoke("attr", "for")
    .then((id) => cy.get(`#${id}`));

export const logIn = (username = USERNAME, password = PASSWORD) => {
  cy.visit("/login");
  fieldLabelled("Username").type(username);
  fieldLabelled("Password").type(password, { log: false });
  cy.contains("button", "Login").click();
};

// The dashboard's list of reminders under a heading such as "Today's Reminders:".
export const reminderList = (heading: string) => cy.contains("h4", heading).next();
