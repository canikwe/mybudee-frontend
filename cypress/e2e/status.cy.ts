// The public status page (frontend #56): it needs no login, and the old app's
// react-router matched its path whatever the case, so /STATUS still reaches it.

describe("Status page", () => {
  it("shows the status page to a logged-out visitor", () => {
    cy.visit("/status");
    cy.contains("h1", "Status").should("be.visible");
    cy.location("pathname").should("eq", "/status");
  });

  it("sends /STATUS to the status page", () => {
    cy.visit("/STATUS");
    cy.location("pathname").should("eq", "/status");
    cy.contains("This site").should("be.visible");
  });
});
